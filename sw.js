// Network-first service worker: always fresh when online, works offline after the first visit.
const CACHE = 'brainy-quest-v1';

// Everything the app needs to open offline, saved on the first visit. The page loads before this worker is in charge, so
// waiting for its requests would save nothing. New file? Add it here: a unit test compares these lists with the disk.
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/styles.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'js/coding/content.js',
  'js/english/content.js',
  'js/lessons/examples.js',
  'js/lessons/grades.js',
  'js/lessons/ids.js',
  'js/lessons/lessonApp.js',
  'js/lessons/pics.js',
  'js/lessons/subjects.js',
  'js/lessons/tiers.js',
  'js/main.js',
  'js/math/column.js',
  'js/math/early.js',
  'js/math/examples.js',
  'js/math/familiesSheet.js',
  'js/math/finger.js',
  'js/math/fingerLogic.js',
  'js/math/geoviz.js',
  'js/math/grades.js',
  'js/math/guided.js',
  'js/math/learn.js',
  'js/math/learnviz.js',
  'js/math/mathApp.js',
  'js/math/middle.js',
  'js/math/middle2.js',
  'js/math/question.js',
  'js/math/scoring.js',
  'js/math/skills.js',
  'js/math/speed.js',
  'js/math/tiers.js',
  'js/math/walk.js',
  'js/router.js',
  'js/science/content.js',
  'js/scratch/blocks.js',
  'js/scratch/content.js',
  'js/shared/achievements.js',
  'js/shared/activity.js',
  'js/shared/buddy.js',
  'js/shared/chest.js',
  'js/shared/confetti.js',
  'js/shared/gradeReport.js',
  'js/shared/mastery.js',
  'js/shared/mergeState.js',
  'js/shared/quests.js',
  'js/shared/rewards.js',
  'js/shared/shop.js',
  'js/shared/sound.js',
  'js/shared/speech.js',
  'js/shared/stickers.js',
  'js/shared/teach.js',
  'js/shared/util.js',
  'js/spelling/logic.js',
  'js/spelling/spellingApp.js',
  'js/spelling/woc2024.js',
  'js/spelling/wocMeanings.js',
  'js/spelling/wocSentences.js',
  'js/spelling/words.js',
  'js/store.js',
  'js/sync/firebase-config.js',
  'js/sync/merge.js',
  'js/sync/reports.js',
  'js/sync/sync.js',
  'js/ui.js',
  'js/views/buddy.js',
  'js/views/chest.js',
  'js/views/common.js',
  'js/views/home.js',
  'js/views/parent.js',
  'js/views/progressCards.js',
  'js/views/shop.js',
  'js/views/stickers.js',
  'js/views/syncCard.js',
];
// Big and only for some players: saved when they are first opened. Without them the list still works, but without meanings.
const LATER = [
  'js/spelling/champOne.js',
  'js/spelling/champOneSentences.js',
  'js/spelling/champThree.js',
  'js/spelling/champThreeSentences.js',
  'js/spelling/champTwo.js',
  'js/spelling/champTwoSentences.js',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  // 'reload' skips the browser's own cache, so an old copy is never saved next to new files.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))),
  );
});
