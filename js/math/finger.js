// Finger Math: a tutorial (counting to 99 on two hands and every friends combination) and levels to practice:
// read the hands, pick the friends swap, and Flash Sums (numbers appear one at a time, then disappear; type the total).
// Logic in fingerLogic.js. Best stars per level live in p.math.finger[levelId] (missing on older profiles: default {}).
import { h, onEnter, advanceDelay } from '../ui.js';
import { screen, sessionFrame, resultsView, cheer, starText } from '../views/common.js';
import { profile, save } from '../store.js';
import { award, recordAnswer, finishSession } from '../shared/rewards.js';
import { sfx } from '../shared/sound.js';
import { go } from '../router.js';
import { FINGER_LEVELS, fingerLevel, ROUNDS, handsOf, FIVE_FRIENDS, TEN_FRIENDS, friendMove, genFlash, genRead, genFriend, starsFor, flashSteps } from './fingerLogic.js';

const fingerBook = p => (p.math.finger ||= {});

// ---------------- Hands picture ----------------

// One hand: a thumb (worth 5, or 50 on the tens hand) and 4 fingers (1 each, or 10). Up = colored and tall.
function handEl(hand, side, label) {
  const fingers = [0, 1, 2, 3].map(k => h('span', { class: `fg ${k < hand.fingers ? 'up' : ''}` }));
  const thumb = h('span', { class: `fg thumb ${hand.thumb ? 'up' : ''}` });
  // Thumbs face each other in the middle, like two hands on a table, palms down.
  return h('div', { class: `hand ${side}` }, h('div', { class: 'hand-fingers' }, ...(side === 'left' ? [...fingers.reverse(), thumb] : [thumb, ...fingers])), h('small', {}, label));
}
export function handsEl(n, { onesOnly = false } = {}) {
  const { tens, ones } = handsOf(n);
  return h('div', { class: 'hands', role: 'img', 'aria-label': `${n} shown on ${onesOnly ? 'one hand' : 'two hands'}` },
    onesOnly ? null : handEl(tens, 'left', 'tens'), handEl(ones, 'right', 'ones'));
}
const example = (n, text, opts) => h('div', { class: 'hand-example' }, handsEl(n, opts), h('p', {}, h('b', {}, n), ` ${text}`));

// ---------------- Home: tutorial link and levels ----------------

export function viewFingerHome() {
  const p = profile(), stars = fingerBook(p);
  const main = screen({ title: 'Finger Math', back: '#/math' });
  const group = (title, kind) => h('section', { class: 'unit' }, h('h3', { class: 'unit-title' }, title),
    h('div', { class: 'finger-levels' }, FINGER_LEVELS.filter(l => l.kind === kind).map(l => h('a', { class: `finger-level ${stars[l.id] ? 'done' : ''}`, href: `#/math/finger/play/${l.id}` },
      h('span', { class: 'fl-emoji' }, l.emoji), h('span', { class: 'fl-text' }, h('b', {}, l.title), h('small', {}, l.blurb)),
      h('span', { class: 'tier-stars' }, stars[l.id] ? starText(stars[l.id]) : '☆')))));
  main.append(
    h('div', { class: 'quest-head' }, h('div', {}, h('h2', {}, 'Count on your hands 🖐️'),
      h('p', { class: 'muted' }, 'Your right hand shows ones, your left hand shows tens. Learn the friends, then flash!'))),
    h('a', { class: 'btn big finger-learn', href: '#/math/finger/learn' }, '📖 Learn finger math'),
    group('1. Read the hands', 'read'),
    group('2. Friends: the swaps', 'friends'),
    group('3. Flash Sums: watch, add, answer', 'flash'));
}

// ---------------- Tutorial ----------------

const friendsTable = (list, make) => h('table', { class: 'friends-table' },
  h('thead', {}, h('tr', {}, h('th', {}, 'To do'), h('th', {}, 'Do this'), h('th', {}, 'To do'), h('th', {}, 'Do this'))),
  h('tbody', {}, list.map(({ n }) => h('tr', {}, h('td', {}, `+${n}`), h('td', {}, friendMove(n, '+', make)), h('td', {}, `−${n}`), h('td', {}, friendMove(n, '−', make))))));

const LESSONS = [
  {
    title: 'Ones on your right hand',
    body: () => [h('p', {}, 'Put both hands flat on the table. On your ', h('b', {}, 'right'), ' hand, each finger is worth ', h('b', {}, '1'), ' and the thumb is worth ', h('b', {}, '5'), '.'),
      h('div', { class: 'hand-row' }, example(3, '= 3 fingers', { onesOnly: true }), example(5, '= the thumb', { onesOnly: true }), example(8, '= thumb + 3 fingers', { onesOnly: true })),
      h('p', { class: 'tip' }, 'Press a finger down to count it. Lift it up to take it away.')],
  },
  {
    title: 'Tens on your left hand',
    body: () => [h('p', {}, 'Your ', h('b', {}, 'left'), ' hand counts tens: each finger is ', h('b', {}, '10'), ' and the thumb is ', h('b', {}, '50'), '. Together your hands show any number up to 99.'),
      h('div', { class: 'hand-row' }, example(20, '= 2 left fingers'), example(57, '= 50 + 5 + 2'), example(99, '= everything down!'))],
  },
  {
    title: 'Five friends',
    body: () => [h('p', {}, 'Pairs that make ', h('b', {}, '5'), ' are five friends: 1 and 4, 2 and 3. When the fingers have no room, swap with the thumb.'),
      h('p', {}, h('i', {}, '3 + 4: no room for 4 fingers, so thumb down (+5), one finger up (−1). 3 + 5 − 1 = 7.')),
      friendsTable(FIVE_FRIENDS, 5)],
  },
  {
    title: 'Ten friends',
    body: () => [h('p', {}, 'Pairs that make ', h('b', {}, '10'), ' are ten friends: 1 and 9, 2 and 8, 3 and 7, 4 and 6, 5 and 5. When the ones hand is full, add a ten finger and take away the friend.'),
      h('p', {}, h('i', {}, '8 + 7: add 10 on the left hand, take 3 away on the right. 8 + 10 − 3 = 15.')),
      friendsTable(TEN_FRIENDS, 10)],
  },
  {
    title: 'Both friends at once',
    body: () => [h('p', {}, 'Sometimes a ten friend needs a five friend too.'),
      h('p', {}, h('i', {}, '6 + 6: ten friends say +10 −4. But 6 is a thumb and 1 finger: to take 4 away, use five friends: −5 +1.')),
      h('div', { class: 'hand-row' }, example(6, 'start'), example(16, '+10'), example(12, '−5 +1 = 12')),
      h('p', { class: 'tip' }, 'Go slowly: one swap at a time, and say the new number out loud.')],
  },
  {
    title: 'Adding a chain: 10, +15, +22',
    body: () => [h('p', {}, 'In Flash Sums, numbers appear one at a time. Keep a ', h('b', {}, 'running total'), ' on your hands.'),
      h('div', { class: 'hand-row' }, example(10, 'start'), example(25, '+15 (1 ten, then 5 ones)'), example(47, '+22 (2 tens, then 2 ones)')),
      h('p', { class: 'tip' }, 'Tens first, then ones. The answer is 47.')],
  },
  {
    title: 'Flash tips',
    body: () => [h('ul', {},
      h('li', {}, 'Move your fingers as each number flashes. Do not wait for the end.'),
      h('li', {}, 'Say the running total in your head: 10... 25... 47.'),
      h('li', {}, 'A minus number means lift fingers up. Use a friend when there are not enough.'),
      h('li', {}, 'Missed one? Breathe, keep going, and check the steps after.')),
      h('p', { class: 'tip' }, 'Start with First flash. Get ★★★, then try the next level.')],
  },
];

export function viewFingerLearn() {
  const main = screen({ title: 'Learn finger math', back: '#/math/finger' });
  const card = h('div', { class: 'lesson card' });
  main.append(card);
  let i = 0;
  const show = () => {
    const l = LESSONS[i], last = i === LESSONS.length - 1;
    card.replaceChildren(
      h('div', { class: 'lesson-top' }, h('span', { class: 'lesson-count' }, `🖐️ Card ${i + 1} of ${LESSONS.length}`)),
      h('h2', {}, l.title), h('div', { class: 'lesson-body' }, ...l.body()),
      h('div', { class: 'row spread' },
        h('button', { class: 'btn alt', disabled: i === 0, onclick: () => { i--; show(); } }, '‹ Back'),
        last ? h('a', { class: 'btn', href: '#/math/finger/play/r1' }, 'Start practicing ›') : h('button', { class: 'btn', onclick: () => { i++; show(); } }, 'Next ›')));
  };
  show();
}

// ---------------- Play a level ----------------

export function viewFingerPlay({ level: id }) {
  const level = fingerLevel(id);
  if (!level) return go('/math/finger');
  const f = sessionFrame({ title: `${level.emoji} ${level.title}`, back: '#/math/finger' });
  let round = 0, correct = 0, combo = 0, coins = 0, xp = 0, lastRead = -1, alive = true;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(() => { if (alive && f.stage.isConnected) fn(); }, ms));

  function next() {
    f.setProgress(round, ROUNDS);
    if (round >= ROUNDS) return finish();
    if (level.kind === 'flash') flashRound();
    else if (level.kind === 'read') readRound();
    else friendsRound();
  }

  // Right: coins and on to the next. Wrong: the answer and the steps, and wait for Got it.
  function settle(card, ok, answerText, steps) {
    recordAnswer(ok, ok ? combo + 1 : 0);
    if (ok) {
      correct++;
      combo++;
      const c = 2 + (combo % 5 === 0 ? 2 : 0);
      coins += c;
      xp += 3;
      award({ coins: c, xp: 3 });
      f.setCombo(combo);
      f.react(true, combo);
      cheer(card, c, combo);
      card.append(h('div', { class: 'fb good' }, '🎉 Right!'));
      round++;
      later(next, advanceDelay(900));
    } else {
      combo = 0;
      f.setCombo(0);
      f.react(false, 0);
      sfx.wrong();
      const btn = h('button', { class: 'btn', onclick: () => { round++; next(); } }, 'Got it ›');
      card.append(h('div', { class: 'fb bad' }, h('p', { class: 'fb-title' }, `The answer is ${answerText}.`),
        steps.length ? h('ol', { class: 'ex-steps' }, steps.map(s => h('li', {}, s))) : null, h('div', { class: 'row center' }, btn)));
      btn.focus();
    }
    save();
  }

  function numberInput(card, want, steps, label) {
    const input = h('input', { class: 'answer-input', inputmode: 'numeric', autocomplete: 'off', 'aria-label': label });
    const check = h('button', { class: 'btn', onclick: () => submit() }, 'Check');
    const submit = () => {
      const v = input.value.trim();
      if (!/^-?\d+$/.test(v)) return input.focus();
      input.disabled = check.disabled = true;
      settle(card, Number(v) === want, String(want), steps);
    };
    onEnter(input, submit);
    card.append(h('div', { class: 'row center' }, input, check));
    input.focus();
  }

  function flashRound() {
    const q = genFlash(level);
    const card = h('div', { class: 'q-card card flash-card' });
    f.stage.replaceChildren(card);
    const screenEl = h('div', { class: 'flash-num', 'aria-live': 'assertive' }, '');
    card.append(h('p', { class: 'q-tag' }, `Round ${round + 1} of ${ROUNDS} · ${q.nums.length} numbers`), screenEl);
    const start = h('button', { class: 'btn big', onclick: () => { start.remove(); countdown(3); } }, '▶ Watch the numbers');
    card.append(h('div', { class: 'row center' }, start));
    start.focus();
    const countdown = k => {
      screenEl.className = 'flash-num count';
      screenEl.textContent = k ? k : '';
      if (k) later(() => countdown(k - 1), advanceDelay(550));
      else later(() => flash(0), advanceDelay(200));
    };
    const flash = k => {
      if (k >= q.nums.length) {
        screenEl.className = 'flash-num ask';
        screenEl.textContent = '?';
        card.append(h('p', { class: 'q-prompt' }, 'What is the total?'));
        return numberInput(card, q.total, flashSteps(q), 'total');
      }
      const v = q.nums[k];
      screenEl.className = `flash-num show ${v < 0 ? 'minus' : ''}`;
      screenEl.textContent = k === 0 ? String(v) : `${v < 0 ? '−' : '+'}${Math.abs(v)}`;
      sfx.tick();
      later(() => { screenEl.className = 'flash-num'; screenEl.textContent = ''; later(() => flash(k + 1), advanceDelay(250)); }, advanceDelay(level.ms));
    };
  }

  function readRound() {
    const r = genRead(level, Math.random, lastRead);
    lastRead = r.n;
    const card = h('div', { class: 'q-card card' }, h('p', { class: 'q-prompt' }, 'What number do the hands show?'), handsEl(r.n, { onesOnly: level.max <= 9 }));
    f.stage.replaceChildren(card);
    const { tens, ones } = handsOf(r.n);
    const part = (hd, unit, five) => [hd.thumb ? `thumb ${five}` : null, hd.fingers ? `${hd.fingers} finger${hd.fingers > 1 ? 's' : ''} × ${unit}` : null].filter(Boolean).join(' + ');
    const steps = [
      level.max > 9 ? `Left hand (tens): ${part(tens, 10, 50) || 'nothing'} = ${Math.floor(r.n / 10) * 10}.` : null,
      `Right hand (ones): ${part(ones, 1, 5) || 'nothing'} = ${r.n % 10}.`,
    ].filter(Boolean);
    numberInput(card, r.n, steps, 'number');
  }

  function friendsRound() {
    const q = genFriend(level);
    const card = h('div', { class: 'q-card card' }, h('p', { class: 'q-prompt' }, q.prompt));
    f.stage.replaceChildren(card);
    const buttons = q.choices.map(c => h('button', {
      class: 'choice', onclick: () => {
        buttons.forEach(b => { b.disabled = true; if (b.textContent === q.answer) b.classList.add('ok'); });
        if (c !== q.answer) buttons.find(b => b.textContent === c).classList.add('bad');
        settle(card, c === q.answer, q.answer, [q.why]);
      },
    }, c));
    card.append(h('div', { class: 'choices' }, buttons));
  }

  function finish() {
    const p = profile(), book = fingerBook(p), got = starsFor(correct);
    const before = book[level.id] || 0;
    if (got > before) book[level.id] = got;
    save();
    const res = finishSession({ subject: 'math', correct, total: ROUNDS });
    const idx = FINGER_LEVELS.indexOf(level), nextLevel = FINGER_LEVELS[idx + 1];
    resultsView(f.stage, {
      correct, total: ROUNDS, coins: coins + res.bonusCoins, xp: xp + res.bonusXp, perfect: res.perfect, unlocked: res.unlocked,
      extra: [h('div', { class: 'tier-result' },
        h('p', {}, got ? `${starText(got)} ${got > before ? 'earned!' : `(your best: ${starText(Math.max(got, before))})`}` : 'Get 3 of 5 right for a ★. You can do it!'),
        got >= 2 && nextLevel ? h('a', { class: 'btn alt', href: `#/math/finger/play/${nextLevel.id}` }, `Next: ${nextLevel.emoji} ${nextLevel.title} ›`) : null)],
      again: () => go(`/math/finger/play/${level.id}`), backHref: '#/math/finger', backLabel: 'All levels',
    });
  }

  next();
  return () => { alive = false; timers.forEach(clearTimeout); };
}
