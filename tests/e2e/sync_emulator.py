#!/usr/bin/env python3
"""Cloud sync, end to end, against the Firebase Auth and Firestore emulators (no real Firebase project).

Two browser "devices" share one Google account (the Auth emulator's fake sign-in):
  device A: new player, signs in, flags a word in Learn words (⚑)
  check:    the player is in users/{uid}/profiles, and the report reached the create-only `reports`
            collection exactly once, holding only kind, word, list, day and time
  device B: signs in with the same account, gets the player and the report (marked sent), and nothing is sent twice

Run (from the repo root, with the app served on :8777):
  tools/sync-check.sh
which wraps:
  npx -y firebase-tools@13 emulators:exec --only auth,firestore --project demo-bq "python3 tests/e2e/sync_emulator.py"
The app talks to the emulators because the injected config's projectId starts with "demo-" (js/sync/sync.js).
"""
import argparse, json, pathlib, sys, time, urllib.request
from playwright.sync_api import sync_playwright

CONFIG = ("export const firebaseConfig = { apiKey: 'demo-key', authDomain: 'demo-bq.firebaseapp.com', "
          "projectId: 'demo-bq', appId: '1:1:web:1' };")
FS = 'http://127.0.0.1:8080/v1/projects/demo-bq/databases/(default)/documents'
HERE = pathlib.Path(__file__).resolve().parent


def fs_get(path):
    """Read Firestore as the emulator owner (bypasses the rules, like the Firebase console)."""
    req = urllib.request.Request(f'{FS}/{path}', headers={'Authorization': 'Bearer owner'})
    try:
        with urllib.request.urlopen(req) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return {}
        raise


def device(browser, name, errors):
    ctx = browser.new_context(service_workers='block', viewport={'width': 390, 'height': 844})
    ctx.add_init_script('window.__bqFastAdvance = true;')
    ctx.route('**/js/sync/firebase-config.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=CONFIG))
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(f'{name} pageerror: {e}'))
    page.on('console', lambda m: m.type == 'error' and 'firestore' not in m.text.lower() and errors.append(f'{name} console.error: {m.text}'))
    page.on('dialog', lambda d: d.accept())
    return page


# A fake Google ID token for one test account: the Auth emulator accepts unsigned tokens, and the same "sub"
# signs in as the same user on every device.
FAKE_TOKEN = json.dumps({'sub': 'kid-account-1', 'email': 'family@example.com', 'email_verified': True})


def sign_in(page):
    """Click "Sign in with Google": it must open the Auth emulator's Google sign-in page. The emulator's popup
    cannot hand its result back in headless Chromium, so the test then signs in with a fake Google credential
    through the app's own Firebase instance (same app, same auth, same sync code from there on)."""
    with page.expect_popup() as pop:
        page.get_by_role('button', name='Sign in with Google').click()
    popup = pop.value
    popup.wait_for_load_state()
    opened = '/emulator/auth/handler' in popup.url and 'google.com' in popup.url
    popup.close()
    page.evaluate("""async token => {
      const CDN = 'https://www.gstatic.com/firebasejs/12.6.0';
      const appMod = await import(`${CDN}/firebase-app.js`), authMod = await import(`${CDN}/firebase-auth.js`);
      const auth = authMod.getAuth(appMod.getApp());
      await authMod.signInWithCredential(auth, authMod.GoogleAuthProvider.credential(token));
    }""", FAKE_TOKEN)
    return opened


def wait_for(page, js, what, timeout=20000):
    try:
        page.wait_for_function(js, timeout=timeout)
    except Exception:
        raise AssertionError(f'timed out waiting for {what}')


def state(page):
    return page.evaluate("JSON.parse(localStorage.getItem('brainyquest.v1'))")


def solve_gate(page):
    import re
    page.wait_for_timeout(300)
    m = re.search(r'solve: (\d+) × (\d+)', page.inner_text('body'))
    if not m:  # already unlocked in this visit
        return
    page.get_by_label('answer').fill(str(int(m[1]) * int(m[2])))
    page.get_by_role('button', name='Enter').click()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://localhost:8777/')
    ap.add_argument('--headed', action='store_true')
    args = ap.parse_args()
    shots = HERE / 'shots' / 'sync'
    shots.mkdir(parents=True, exist_ok=True)
    errors, checks = [], []

    def check(ok, msg):
        checks.append((bool(ok), msg))
        print(('PASS ' if ok else 'FAIL ') + msg, flush=True)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=not args.headed)
        # ---- Device A: new player, sign in, flag a word
        a = device(browser, 'A', errors)
        a.goto(args.base + '#/profiles')
        a.get_by_placeholder('Your name').fill('Max')
        a.locator('.avatar-pick button').first.click()
        a.get_by_role('button', name="Let's go").click()
        a.wait_for_selector('.hero')
        a.goto(args.base + '#/parent')
        solve_gate(a)
        a.wait_for_selector('.sync-card')
        check(sign_in(a), 'Sign in with Google opens the Google sign-in page (Auth emulator)')
        wait_for(a, "() => /Synced/.test(document.querySelector('.sync-card')?.textContent || '')", 'device A to sync')
        check('Signed in as' in a.inner_text('.sync-card'), 'device A is signed in')
        check('saved in this browser and in the cloud' in a.inner_text('body'), 'the Data card says progress is also in the cloud')
        a.screenshot(path=str(shots / '1-device-a-synced.png'))
        a.goto(args.base + '#/spelling/words/woc24-one-study')
        sky = a.locator('.lw-row', has_text='sky').first
        sky.get_by_role('button', name='Report a problem with sky').click()
        wait_for(a, """() => { const s = JSON.parse(localStorage.getItem('brainyquest.v1'));
            const p = s.profiles.find(x => x.id === s.currentId);
            return Object.values(p.spelling.reports || {}).some(r => r.w === 'sky' && r.shared); }""", 'the report to be marked sent')
        uid = a.evaluate("async () => { const CDN = 'https://www.gstatic.com/firebasejs/12.6.0'; const appMod = await import(`${CDN}/firebase-app.js`), authMod = await import(`${CDN}/firebase-auth.js`); return authMod.getAuth(appMod.getApp()).currentUser?.uid; }")
        check(uid, 'device A has a signed-in user id')
        time.sleep(2)  # let the follow-up sync (profile with report.shared) finish
        profiles = fs_get(f'users/{uid}/profiles').get('documents', [])
        check(any('"name":"Max"' in d['fields']['json']['stringValue'] for d in profiles), 'the player was saved to users/{uid}/profiles')
        reports = fs_get('reports').get('documents', [])
        check(len(reports) == 1, f'exactly one report in the shared collection (got {len(reports)})')
        if reports:
            f = reports[0]['fields']
            check(set(f) == {'kind', 'w', 'list', 'day', 'createdAt'}, f'the report holds only kind, word, list, day, time ({sorted(f)})')
            check(f['w']['stringValue'] == 'sky' and f['list']['stringValue'] == 'woc24-one-study', 'the report names the word and list')
            check('Max' not in json.dumps(f) and str(uid) not in json.dumps(f) and 'family@' not in json.dumps(f), 'the report holds no name, email or account id')
        # The grown-ups page shows it as sent
        a.goto(args.base + '#/parent')
        solve_gate(a)
        a.wait_for_selector('.reports')
        check('sent ✓' in a.inner_text('.reports'), 'grown-ups see the report as sent')
        a.screenshot(path=str(shots / '2-device-a-report-sent.png'), full_page=True)

        # ---- Device B: same account, gets the player and the report; nothing is sent twice
        b = device(browser, 'B', errors)
        b.goto(args.base)
        b.wait_for_selector('.sync-card')
        check(sign_in(b), 'device B: Sign in with Google opens the sign-in page')
        wait_for(b, "() => (JSON.parse(localStorage.getItem('brainyquest.v1') || '{}').profiles || []).some(p => p.name === 'Max')", 'device B to receive the player')
        pb = next(p for p in state(b)['profiles'] if p['name'] == 'Max')
        rep = next(iter((pb.get('spelling', {}).get('reports') or {}).values()), None)
        check(rep and rep['w'] == 'sky' and rep.get('shared'), 'device B has the report, already marked sent')
        b.screenshot(path=str(shots / '3-device-b-has-player.png'))
        time.sleep(3)
        check(len(fs_get('reports').get('documents', [])) == 1, 'no report was sent twice after device B synced')
        browser.close()

    for e in errors:
        print('ERROR ' + e)
    failed = sum(1 for ok, _ in checks if not ok) + len(errors)
    print(f'\n{len(checks) - sum(1 for ok, _ in checks if not ok)} of {len(checks)} checks passed, {len(errors)} page errors. Screenshots: {shots}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
