---
name: deploy-pages
description: Release Brainy Quest to GitHub Pages - test, commit to main, push, wait for the Pages build, and verify the live site. Use when the user asks to commit, deploy, publish, release, or for the live URL.
---

# Deploy Brainy Quest

Live site: https://sharatthk.github.io/brainy-quest/ (GitHub Pages, legacy build from `main`, root folder). There is no build step: what is on `main` is what is served.

1. **Test**: `tools/release-check.sh` (unit tests, content review and the full browser suite, about 10 minutes; run it in the background) must print PASS on all three lines. If `js/sync/` or `firestore.rules` changed, add `--sync` (cloud sync in the Firebase emulators via `tools/sync-check.sh`). Look at the screenshots of changed screens (the `regression-test` skill).
2. **Commit on `main`** (this repo commits straight to main; Pages publishes from it). Stage only app files (`README.md css js tests tools index.html sw.js manifest.webmanifest .claude/skills CLAUDE.md` as relevant), never `private/` or `.claude/worktrees/`. Message: a short title plus bullets of what changed for players. Do not add a co-author line.
3. **Push**: `git push origin main` (allowed for this repo in `.claude/settings.local.json`; if it is blocked on another machine, ask the user to run `! git push origin main`).
4. **Wait for the build** of that commit:
   ```sh
   sha=$(git rev-parse --short HEAD)
   for i in $(seq 1 30); do s=$(gh api repos/sharatthk/brainy-quest/pages/builds/latest -q '.status+" "+.commit'); case "$s" in built\ $sha*|errored*) echo "$s"; break;; esac; sleep 10; done
   ```
5. **Verify live**: `tools/release-check.sh --base https://sharatthk.github.io/brainy-quest/ --smoke` (seconds: every main screen loads with no errors), plus `--only <flows>` for the features you changed (drop `--smoke` for the full suite) (or at least load the changed screens with the Playwright CLI) and check there are no page errors. The service worker is network-first, so a normal refresh shows the new version.
6. The `Live smoke check` GitHub Action (`.github/workflows/live-smoke.yml`) also runs `--smoke` against the live site after every Pages build: `gh run list --workflow live-smoke.yml -L 1`.
7. Report the commit, the live URL, and what was verified.
