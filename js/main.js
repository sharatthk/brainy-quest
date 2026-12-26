import { viewStickers } from './views/stickers.js';
import { route, render, go, refreshMenu } from './router.js';
import { profile, onChange, onOutsideChange, refreshFromStorage } from './store.js';
import { currentStreak } from './shared/rewards.js';
import { viewHome, viewProfiles } from './views/home.js';
import { viewShop, viewTrophies } from './views/shop.js';
import { viewParent } from './views/parent.js';
import { viewMap, viewPlay, viewLearn } from './math/mathApp.js';
import { viewFamilies } from './math/familiesSheet.js';
import { viewSpeedPicker, viewSpeedPlay } from './math/speed.js';
import { viewFingerHome, viewFingerLearn, viewFingerPlay } from './math/finger.js';
import { lessonViews } from './lessons/lessonApp.js';
import { SUBJECTS } from './lessons/subjects.js';
import { initSync } from './sync/sync.js';
import { viewSpellingHome, viewPractice, viewChallenge, viewWords, viewImport, viewMeaningQuiz } from './spelling/spellingApp.js';

const needProfile = fn => params => {
  if (!profile()) {
    location.hash = '/profiles';
    return;
  }
  return fn(params);
};

// { menu: true }: may be drawn again when progress arrives from another tab or device.
route('/', needProfile(viewHome), { menu: true });
route('/profiles', viewProfiles, { menu: true });
route('/math', needProfile(viewMap), { menu: true });
route('/math/mix', needProfile(() => viewPlay({ mode: 'mix' })));
route('/math/gym', needProfile(() => viewPlay({ mode: 'gym' })));
route('/math/gaps', needProfile(() => viewPlay({ mode: 'gaps' })));
route('/math/learn/:skill', needProfile(viewLearn));
route('/math/families', needProfile(viewFamilies));
route('/math/families/:n', needProfile(viewFamilies));
route('/math/play/:mode/:skill', needProfile(viewPlay));
route('/math/play/:mode/:skill/:tier', needProfile(viewPlay));
route('/math/finger', needProfile(viewFingerHome), { menu: true });
route('/math/finger/learn', needProfile(viewFingerLearn));
route('/math/finger/play/:level', needProfile(viewFingerPlay));
route('/math/speed', needProfile(viewSpeedPicker));
route('/math/speed/:topic/:secs', needProfile(viewSpeedPlay));
route('/math/speed/:topic/:secs/:tier', needProfile(viewSpeedPlay));
for (const subj of SUBJECTS) {
  const v = lessonViews(subj), b = `/${subj.id}`;
  route(b, needProfile(v.viewHome), { menu: true });
  route(`${b}/unit/:id`, needProfile(v.viewLesson));
  route(`${b}/quiz/:id`, needProfile(v.viewQuiz));
  route(`${b}/quiz/:id/:tier`, needProfile(v.viewQuiz));
  route(`${b}/review`, needProfile(v.viewReview));
}
route('/spelling', needProfile(viewSpellingHome), { menu: true });
route('/spelling/practice/:list', needProfile(viewPractice));
route('/spelling/practice/:list/:tier', needProfile(viewPractice));
route('/spelling/challenge/:list', needProfile(viewChallenge));
route('/spelling/challenge/:list/:tier', needProfile(viewChallenge));
route('/spelling/words/:list', needProfile(viewWords));
route('/spelling/words/:list/hive', needProfile(params => viewWords({ ...params, tab: 'hive' })));
route('/spelling/import', needProfile(viewImport));
route('/spelling/meanings/:list/:start', needProfile(viewMeaningQuiz));
route('/shop', needProfile(viewShop), { menu: true });
route('/trophies', needProfile(viewTrophies), { menu: true });
route('/stickers', needProfile(viewStickers), { menu: true });
route('/parent', needProfile(viewParent), { menu: true });

let lastCoins = null;
let lastTheme = null;
function syncChrome() {
  const p = profile();
  const theme = p?.theme || 'sunny';
  if (theme !== lastTheme) {
    const root = document.documentElement;
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--browser-bar').trim();
    lastTheme = theme;
  }
  const el = document.getElementById('coin-count');
  if (el && p && lastCoins !== p.coins) {
    el.textContent = p.coins;
    el.parentElement.classList.remove('bump');
    void el.offsetWidth;
    el.parentElement.classList.add('bump');
  }
  const st = document.getElementById('streak-count');
  if (st && p) st.textContent = currentStreak(p);
  lastCoins = p?.coins ?? null;
}
onChange(syncChrome);
syncChrome();
render();

// Two open tabs: take in what the other one saves. If it removed this tab's player, leave their screen.
let playerId = profile()?.id;
onChange(() => { playerId = profile()?.id; });
onOutsideChange(refreshMenu);
window.addEventListener('storage', e => {
  if (e.key !== 'brainyquest.v1') return;
  const was = playerId;
  refreshFromStorage();
  if (was && profile()?.id !== was) go('/profiles');
});
window.addEventListener('pageshow', e => e.persisted && refreshFromStorage());
initSync();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
