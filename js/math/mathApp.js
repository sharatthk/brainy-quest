// Math Quest: skill map and practice sessions.
import { h, modal, toast, advanceDelay } from '../ui.js';
import { screen, stars, sessionFrame, resultsView, cheer, praise, tierList, TIER_NAMES, starText } from '../views/common.js';
import { profile, save } from '../store.js';
import { SKILLS, UNITS, skillById, isReached, suggestedSkill, gapSkills, diagnose, checkAnswer, answerText, weakTables } from './skills.js';
import { GRADES, gradeName, playerGrade, belowGrade } from './grades.js';
import { emptyRec, record, recentAccuracy, currentTier, passed, needToPass } from '../shared/mastery.js';
import { buildQuestion, isEmptyAnswer } from './question.js';
import { genAt, tiersOf, tierLabel } from './tiers.js';
import { runGuided } from './guided.js';
import { runWalk } from './walk.js';
import { recordAnswer, finishSession, starUp } from '../shared/rewards.js';
import { sfx } from '../shared/sound.js';
import { render as rerender } from '../router.js';
import { pick, seeded } from '../shared/util.js';
import { workedExamples, givenText } from './examples.js';
import { learnFor, TRICKS } from './learn.js';
import { learnPic, mirrorDouble, MIRROR_STEPS } from './learnviz.js';
import { guideSays, guideHello, replayable } from '../shared/teach.js';
import { speak, speechSupported, stopSpeaking } from '../shared/speech.js';

const rec = id => (profile().math.skills[id] ||= emptyRec());

// ---------------- Map ----------------

export function viewMap() {
  const p = profile();
  const totalStars = SKILLS.reduce((s, k) => s + (p.math.skills[k.id]?.stars || 0), 0);
  const main = screen({ title: 'Math Quest', back: '#/' });
  main.append(
    h('div', { class: 'quest-head' },
      h('div', {}, h('h2', {}, 'Pick your challenge'), h('p', { class: 'muted' }, `${totalStars} of ${SKILLS.length * 3} stars collected. Start anywhere: ✨ marks the suggested next skill.`)),
      gradePicker(p)),
    h('div', { class: 'quick-row' },
      h('a', { class: 'quick mix', href: '#/math/mix' }, h('span', { class: 'quick-emoji' }, '🎲'), h('span', {}, h('b', {}, 'Daily Mix'), h('small', {}, 'A smart mix of new and tricky skills'))),
      h('a', { class: 'quick gym', href: '#/math/gym' }, h('span', { class: 'quick-emoji' }, '🏋️'), h('span', {}, h('b', {}, 'Carry & Borrow Gym'), h('small', {}, 'Coach-guided column practice'))),
      h('a', { class: 'quick speed', href: '#/math/speed' }, h('span', { class: 'quick-emoji' }, '⏱️'), h('span', {}, h('b', {}, 'Speed Challenge'), h('small', {}, 'Race the clock for big points'))),
      h('a', { class: 'quick finger', href: '#/math/finger' }, h('span', { class: 'quick-emoji' }, '🖐️'), h('span', {}, h('b', {}, 'Finger Math'), h('small', {}, 'Count on your hands, then Flash Sums')))));

  for (const u of UNITS) {
    const list = SKILLS.filter(s => s.unit === u.id);
    const got = list.reduce((s, k) => s + (p.math.skills[k.id]?.stars || 0), 0);
    // Suggested next: the first skill on the path that doesn't have ★★ yet.
    const next = suggestedSkill(list, p);
    main.append(h('section', { class: 'unit' },
      h('h3', { class: 'unit-title' }, `${u.emoji} ${u.title}`, h('span', { class: 'unit-stars' }, `${got}/${list.length * 3} ★`)),
      u.id === 'fam' ? h('a', { class: 'unit-link', href: '#/math/families' }, '📋 Cheat sheet: families from 1 to 20 ›') : null,
      h('div', { class: 'skill-grid' }, list.map(s => skillNode(s, p, s === next)))));
  }
}

// "My grade": moves the suggested starting skills, Daily Mix and quests to the player's school grade.
export function gradePicker(p, onChange = () => rerender()) {
  const sel = h('select', { 'aria-label': 'My grade', onchange: e => {
    p.settings.grade = Number(e.target.value);
    save();
    onChange();
  } }, [0, ...GRADES].map(g => h('option', { value: g, selected: g === playerGrade(p) ? true : null }, g ? gradeName(g) : 'Pick a grade')));
  return h('label', { class: 'grade-pick' }, h('span', {}, '🎒 My grade'), sel);
}

function skillNode(s, p, suggested) {
  const r = p.math.skills[s.id];
  return h('button', { class: `skill ${suggested ? 'suggested' : ''} ${r?.stars === 3 ? 'gold' : ''}`, onclick: () => skillSheet(s) },
    suggested ? h('span', { class: 'next-badge' }, '✨ Next') : null,
    h('span', { class: 'skill-emoji' }, s.emoji),
    h('span', { class: 'skill-title' }, s.title),
    stars(r?.stars || 0));
}

function skillSheet(s) {
  const r = profile().math.skills[s.id];
  const acc = recentAccuracy(r);
  const got = r?.stars || 0;
  let close;
  const goTo = path => {
    close();
    location.hash = path;
  };
  const fresh = !r?.attempts && !r?.learnSeen;
  const learn = h('button', { class: fresh ? 'btn learn-first' : 'link-btn', onclick: () => goTo(`/math/learn/${s.id}`) }, fresh ? '📖 Learn it first' : '📖 Learn it again');
  close = modal(
    h('div', { class: 'sheet-emoji' }, s.emoji),
    h('h2', {}, s.title),
    h('p', { class: 'muted' }, s.desc),
    stars(got),
    acc != null ? h('p', { class: 'muted small' }, `Recent accuracy: ${Math.round(acc * 100)}%`) : null,
    fresh ? learn : null,
    h('div', { class: 'stack' },
        tierList({ tiers: tiersOf(s), got, onPick: tier => goTo(`/math/play/practice/${s.id}/${tier}`) }),
        h('p', { class: 'muted small' }, `Get ${needToPass(10)} of 10 right on the first try to earn a star.`),
        s.guided ? h('button', { class: 'btn alt', onclick: () => goTo(`/math/play/coach/${s.id}`) }, '🦉 Coach me step by step') : null,
        s.unit === 'fam' ? h('button', { class: 'link-btn', onclick: () => goTo('/math/families') }, '📋 Families cheat sheet') : null,
        fresh ? null : learn),
    h('button', { class: 'link-btn', onclick: () => close() }, 'Close'));
}

// One solved example: the problem with its answer filled in, the picture or choices, and the steps.
function workedExampleEl(ex, i) {
  return h('div', { class: 'worked-ex' },
    h('p', { class: 'ex-label' }, `Example ${i + 1}`),
    h('div', { class: 'ex-prompt', html: ex.html }),
    ex.problem.visual ? h('div', { class: 'viz-wrap small', html: ex.problem.visual }) : null,
    ex.problem.kind === 'choice' ? h('p', { class: 'ex-choices' }, ex.problem.choices.map(c => h('span', { class: `ex-chip ${c === ex.problem.answer ? 'ok' : ''}` }, c))) : null,
    ex.filled && ex.problem.kind !== 'choice' ? null : h('p', { class: 'ex-answer' }, 'Answer: ', h('b', {}, ex.answer)),
    h('ol', { class: 'ex-steps' }, ex.steps.map(st => h('li', {}, st))));
}

// The mirror picture for Doubles: ‹ and › (or the arrow keys) move through its steps, and a button changes the number.
// Returns { el, key }, where key handles a keydown while the picture is on screen.
function mirrorStepper() {
  let n = 6, step = 0;
  const pic = h('div', { class: 'viz-wrap learn-pic' });
  const say = h('p', { class: 'mirror-say', 'aria-live': 'polite' });
  const count = h('span', { class: 'mirror-count' });
  const back = h('button', { class: 'btn alt', 'aria-label': 'Step back', onclick: () => move(-1) }, '←');
  const on = h('button', { class: 'btn alt', 'aria-label': 'Step forward', onclick: () => move(1) }, '→');
  const draw = () => {
    const m = mirrorDouble(n, step);
    pic.innerHTML = m.svg;
    say.textContent = m.say;
    count.textContent = `Step ${step + 1} of ${MIRROR_STEPS}`;
    // Not `disabled`: the button a kid just pressed would lose keyboard focus at the first and last step.
    back.setAttribute('aria-disabled', step === 0);
    on.setAttribute('aria-disabled', step === MIRROR_STEPS - 1);
  };
  const move = by => {
    const to = Math.min(MIRROR_STEPS - 1, Math.max(0, step + by));
    if (to === step) return;
    step = to;
    draw();
  };
  const another = () => {
    n = pick(Array.from({ length: 10 }, (_, i) => i + 1).filter(x => x !== n));
    step = 0;
    draw();
  };
  draw();
  const el = h('div', { class: 'mirror' }, pic, say,
    h('div', { class: 'mirror-row' }, back, count, on),
    h('button', { class: 'link-btn', onclick: another }, '🎲 Another number'));
  const key = e => {
    if (!el.isConnected || document.querySelector('.modal-back') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  };
  return { el, key };
}

// ---------------- Learn it: the idea, how to do it, two worked examples ----------------

export function viewLearn({ skill: skillId }) {
  const s = skillById(skillId);
  if (!s) {
    location.hash = '/math';
    return;
  }
  const r = rec(s.id);
  r.learnSeen = true;
  save();
  const L = learnFor(s), trick = TRICKS[s.id] || '';
  const exs = workedExamples(s, 1, { kind: 'none' }, seeded((Date.now() >>> 0) || 1));
  const mirror = ['dbl-facts', 'dbl-near'].includes(s.id) ? mirrorStepper() : null;
  const cards = [
    { title: `${s.emoji} The big idea`, body: [guideHello('math', s.title), h('p', {}, L.idea), mirror ? mirror.el : learnPic(s.id) ? h('div', { class: 'viz-wrap learn-pic', html: learnPic(s.id) }) : null, L.tip ? guideSays('math', L.tip) : null], say: `${L.idea} ${L.tip}` },
    ...(L.steps.length ? [{ title: '🪜 How to do it', body: [h('ol', {}, L.steps.map(st => h('li', {}, st))), trick ? guideSays('math', ['🪄 ', /trick:/i.test(trick) ? null : h('b', {}, 'Trick: '), trick], 'trick') : null], say: `${L.steps.join(' ')} ${trick}` }] : []),
    { title: '👀 Watch me do it', body: [h('div', { class: 'worked' }, exs.map(workedExampleEl))], say: '' },
  ];
  let i = 0;
  const main = screen({ title: `Learn: ${s.title}`, back: '#/math' });
  const body = h('div', { class: 'lesson card learn' });
  main.append(body);
  const show = () => {
    const c = cards[i], last = i === cards.length - 1;
    body.replaceChildren(
      h('div', { class: 'lesson-top' }, h('span', { class: 'lesson-count' }, `Card ${i + 1} of ${cards.length}`),
        speechSupported() && c.say ? h('button', { class: 'icon-btn', title: 'Read aloud', 'aria-label': 'Read aloud', onclick: () => speak(c.say, { rate: 0.95 }) }, '🔊') : null),
      h('h2', {}, c.title),
      h('div', { class: 'lesson-body' }, c.body),
      h('div', { class: 'row spread' },
        h('button', { class: 'btn alt', disabled: i === 0, onclick: () => { i--; stopSpeaking(); show(); } }, '‹ Back'),
        last ? h('a', { class: 'btn', href: `#/math/play/practice/${s.id}/1` }, `Practice ${starText(1)} ›`) : h('button', { class: 'btn', onclick: () => { i++; stopSpeaking(); show(); } }, 'Next ›')));
    body.querySelectorAll('.anim').forEach(replayable);
  };
  show();
  if (mirror) document.addEventListener('keydown', mirror.key);
  return () => {
    stopSpeaking();
    if (mirror) document.removeEventListener('keydown', mirror.key);
  };
}

// ---------------- Sessions ----------------

const GYM = SKILLS.filter(s => s.gym);

function mixPicker(p) {
  // Untouched skills far below the player's grade stay out of the mix (practiced ones still come back for review).
  const reached = SKILLS.filter(s => isReached(s, p));
  const open = reached.filter(s => !belowGrade(s, p) || p.math.skills[s.id]?.attempts);
  if (!open.length) open.push(...reached);
  const weights = open.map(s => {
    const r = p.math.skills[s.id];
    if (!r || !r.attempts) return 4; // new frontier skill
    const acc = recentAccuracy(r) ?? 0.5;
    const days = (Date.now() - r.last) / 864e5;
    return 1 + (3 - (r.stars || 0)) * 1.5 + (1 - acc) * 4 + Math.min(days, 7) * 0.3;
  });
  return () => {
    let x = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < open.length; i++) {
      x -= weights[i];
      if (x <= 0) return open[i];
    }
    return open[open.length - 1];
  };
}

export function viewPlay({ mode, skill: skillId, tier: tierParam }) {
  const p = profile();
  const skill = skillId ? skillById(skillId) : null;
  // Practice plays one star tier (the next one to earn unless the URL picks an open one); the unlock challenge uses ★★.
  const tier = !skill ? null : Math.min(3, Math.max(1, Number(tierParam) || currentTier(rec(skill.id).stars)));
  if (skillId && !skill) {
    location.hash = '/math';
    return;
  }
  const gaps = mode === 'gaps' ? gapSkills(p).slice(0, 6) : []; // fixed for the session: a gap may close while playing
  const cfg = {
    practice: { length: 10, title: `${skill?.title} ${starText(tier)}`, pickSkill: () => skill },
    coach: { length: 3, title: `Coach: ${skill?.title}`, pickSkill: () => skill, guided: true },
    mix: { length: 12, title: 'Daily Mix', pickSkill: mixPicker(p) },
    gaps: { length: 10, title: 'Practice the gaps', pickSkill: () => pick(gaps) },
    gym: { length: 8, title: 'Carry & Borrow Gym', pickSkill: () => pick(GYM.filter(s => isReached(s, p)).length >= 2 ? GYM.filter(s => isReached(s, p)) : [skillById('add-2d-c'), skillById('sub-2d-b')]) },
  }[mode];
  if (!cfg || (mode === 'gaps' && !gaps.length)) {
    location.hash = '/math';
    return;
  }

  const f = sessionFrame({ title: cfg.title, back: '#/math' });
  const starsBefore = skill ? rec(skill.id).stars : 0;
  let planned = cfg.length, answered = 0, correct = 0, firstTry = 0, combo = 0, coins = 0, xp = 0, requeues = 0;
  const misses = {}; // skill id -> misses this session
  const queue = [];
  let onKey = null;

  // Each problem comes from a star tier: the session's tier, or (Mix, Gym, Coach) the tier the player is working on.
  const makeItem = (s, guided = false, t = tier ?? currentTier(rec(s.id).stars), retry = false) =>
    ({ skill: s, tier: t, problem: genAt(s, t, Math.random, { weak: weakTables(profile().math.skills) }), guided, retry });

  function next() {
    onKey = null;
    f.setProgress(answered, planned);
    if (answered >= planned) return finish();
    let item = queue.shift();
    if (!item) {
      const s = cfg.pickSkill();
      item = makeItem(s, !!cfg.guided);
      if (mode === 'gym' && answered < 2 && item.skill.guided) item.guided = true;
    }
    renderItem(item);
  }

  function renderItem(item) {
    const { problem: pr, skill: s } = item;
    const stage = f.stage;
    let advanced = false;
    const go = () => {
      if (advanced || !f.stage.isConnected) return; // left the session: never finish it in the background
      advanced = true;
      next();
    };
    stage.replaceChildren();
    const tag = h('div', { class: 'q-tag' }, `${s.emoji} ${mode === 'practice' ? tierLabel(s, item.tier) : s.title}`,
      h('span', { class: 'tier-chip', title: `${TIER_NAMES[item.tier - 1]}: ${tierLabel(s, item.tier)}` }, starText(item.tier)));
    const card = h('div', { class: 'q-card card' }, tag);
    stage.append(card);

    if (item.guided && pr.kind === 'column' && s.guided) {
      runGuided(card, pr, ({ mistakes }) => {
        const ok = mistakes <= 1;
        settle(item, ok, null, true, card);
        const btn = h('button', { class: 'btn big', onclick: go }, 'Next ›');
        card.append(h('div', { class: 'row center' }, btn));
        btn.focus();
        onKey = e => e.key === 'Enter' && go();
      });
      return;
    }

    const fb = h('div', { class: 'feedback' });
    let done = false;
    const body = h('div', { class: 'q-body' });
    card.append(body);
    const qn = buildQuestion(body, pr, { onSubmit: submit });
    card.append(fb);
    if (item.walk && pr.kind !== 'column') {
      // Second miss on this skill: work through the steps first, then answer the whole problem.
      body.classList.add('walking');
      const holder = h('div', { class: 'walk-holder' });
      body.insertBefore(holder, [...body.children].find(el => !el.matches('.q-prompt, .viz-wrap')) || null);
      runWalk(holder, pr, () => {
        body.classList.remove('walking');
        holder.append(h('p', { class: 'walk-now' }, '✨ Now you try the whole problem.'));
        qn.focus();
        onKey = qn.onKey;
      });
    } else {
      qn.focus();
      onKey = qn.onKey;
    }

    function submit(val, choiceBtn) {
      if (done) return;
      if (isEmptyAnswer(val)) {
        fb.replaceChildren(h('p', { class: 'muted' }, 'Type your answer first.'));
        return;
      }
      done = true;
      qn.lock();
      qn.checkBtn?.remove();
      const ok = checkAnswer(pr, val);
      const diag = ok ? null : diagnose(pr, val);
      qn.reveal(choiceBtn);
      settle(item, ok, diag, false, choiceBtn || card);
      if (ok) {
        fb.replaceChildren(h('div', { class: 'fb good' }, `✅ ${praise()}`));
        onKey = null;
        setTimeout(go, advanceDelay(1000));
        return;
      }
      const nextBtn = h('button', { class: 'btn big', onclick: go }, 'Got it ›');
      fb.replaceChildren(h('div', { class: 'fb bad' },
        h('p', { class: 'fb-title' }, `Not quite. The answer is ${answerText(pr)}.`),
        h('p', { class: 'fb-given' }, `You answered ${givenText(pr, val)}. Let's see how to get ${answerText(pr)}.`),
        diag ? h('p', { class: 'fb-hint' }, `💡 ${diag.hint}`) : null,
        h('details', { class: 'how', open: true }, h('summary', {}, 'How to solve it'), h('ol', {}, pr.steps.map(st => h('li', {}, st)))),
        pr.visualAfter ? h('div', { class: 'viz-wrap', html: pr.visualAfter }) : null,
        examplesBlock(item, pr),
        h('div', { class: 'row center' }, nextBtn)));
      nextBtn.focus();
      onKey = e => e.key === 'Enter' && go();
    }
  }

  // Two more problems of the same skill and tier, solved step by step.
  function examplesBlock(item, pr) {
    const exs = workedExamples(item.skill, item.tier, pr, seeded((Date.now() + answered * 7919) >>> 0));
    if (!exs.length) return null;
    return h('div', { class: 'worked' },
      h('p', { class: 'ex-title' }, `👀 ${exs.length === 1 ? 'One more example' : `${exs.length} more examples`} like this one`),
      exs.map(workedExampleEl));
  }

  function settle(item, ok, diag, wasGuided, anchor) {
    answered++;
    const r = rec(item.skill.id);
    if (!wasGuided) record(r, ok, diag?.tag);
    if (ok) {
      correct++;
      if (!item.retry) firstTry++;
      combo++;
      const c = 1 + (combo % 5 === 0 ? 2 : 0);
      coins += c;
      xp += 2;
      recordAnswer(true, combo, { coins: c, xp: 2 });
      cheer(anchor, c, combo);
    } else {
      combo = 0;
      recordAnswer(false, combo);
      sfx.wrong();
      if (requeues < 3) {
        requeues++;
        planned++;
        // A known slip on a column skill gets Coach mode; a second miss on any skill gets the walk-through.
        const twice = (misses[item.skill.id] = (misses[item.skill.id] || 0) + 1) >= 2;
        const retry = makeItem(item.skill, (!!diag || twice) && !!item.skill.guided, item.tier, true);
        retry.walk = twice && !item.skill.guided;
        queue.push(retry);
      }
    }
    f.setCombo(combo);
    f.react(ok, combo);
    f.setProgress(answered, planned);
  }

  function finish() {
    const extra = [];
    const res = finishSession({ subject: 'math', correct, total: answered });
    if (skill && mode === 'practice') extra.push(tierResult());
    resultsView(f.stage, {
      correct, total: answered, coins: coins + res.bonusCoins, xp: xp + res.bonusXp, perfect: res.perfect, unlocked: res.unlocked, extra,
      again: () => rerender(), backHref: '#/math', backLabel: 'Skill map',
    });
  }

  // Star tier outcome: first-try answers count, so a retried miss doesn't turn into a pass.
  function tierResult() {
    const r = rec(skill.id), need = needToPass(cfg.length);
    if (!passed(firstTry, cfg.length)) {
      return h('div', { class: 'star-up miss' }, h('p', {}, `Get ${need} of ${cfg.length} right on the first try to earn ${starText(tier)}. You got ${firstTry}.`), stars(r.stars));
    }
    r.stars = Math.max(r.stars || 0, tier);
    save();
    starUp('math', skill.id, starsBefore, r.stars);
    const fresh = r.stars > starsBefore;
    const msg = !fresh ? `You passed ${starText(tier)} again!`
      : tier === 2 && starsBefore < 2 ? `${starText(tier)} earned! You're ready for the next skill.`
        : `${starText(tier)} earned!`;
    if (fresh) sfx.levelUp();
    return h('div', { class: 'star-up' }, h('p', {}, msg), stars(r.stars),
      tier < 3 ? h('a', { class: 'btn alt', href: `#/math/play/practice/${skill.id}/${tier + 1}` }, `Try ${starText(tier + 1)} ${TIER_NAMES[tier]} ›`) : null);
  }

  const keyHandler = e => {
    if (!onKey || e.target instanceof HTMLInputElement) return;
    if (e.key === 'Enter' && e.target instanceof HTMLButtonElement) return; // native click handles it
    onKey(e);
  };
  document.addEventListener('keydown', keyHandler);
  next();
  return () => document.removeEventListener('keydown', keyHandler);
}
