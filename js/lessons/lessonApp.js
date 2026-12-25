// Lesson subjects (English, Science, Coding): lesson cards, star-tier quizzes and mistake review.
// One engine for every subject in js/lessons/subjects.js; each keeps its progress in p[subject.id].
import { script, block, scratchLink, isScript } from '../scratch/blocks.js';
import { h, onEnter, advanceDelay } from '../ui.js';
import { lessonExamples, watchFirst } from './examples.js';
import { suggestedUnit } from './grades.js';
import { playerGrade, gradeName } from '../math/grades.js';
import { screen, stars, sessionFrame, resultsView, cheer, praise, tierList, starText } from '../views/common.js';
import { profile, save } from '../store.js';
import { cleanWord, normalizeText } from '../english/content.js';
import { newCard, grade, isDue, currentTier } from '../shared/mastery.js';
import { LESSON_TIERS, quizItems, needFor, passedQuiz } from './tiers.js';
import { award, recordAnswer, finishSession, starUp, runAchievements } from '../shared/rewards.js';
import { ACHIEVEMENTS } from '../shared/achievements.js';
import { sfx } from '../shared/sound.js';
import { speak, speechSupported, stopSpeaking } from '../shared/speech.js';
import { tipsToGuide, animateTeams, hearExamples, guideHello, replayable } from '../shared/teach.js';
import { shuffle, dayKey } from '../shared/util.js';
import { render as rerender } from '../router.js';

// The words of a lesson card to read aloud, without the labels inside its pictures.
// Optional Scratch blocks (Scratch Studio): a script drawn as Scratch-style blocks.
function blocksEl(lines) {
  const el = h('div', { class: 'q-blocks' });
  el.innerHTML = script(lines);
  return el;
}

// What Read aloud says: the words on the card, without pictures, the guide, or letters that fade away (make + ing → making).
function spokenText(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll('svg, .lesson-pic, .guide.hello, .guide-name, .wc-drop').forEach(x => x.remove());
  return c.textContent.replace(/\s+/g, ' ').trim();
}

// Progress for one subject; older profiles and other devices may not have it yet.
export const book = (p, subj) => (p[subj.id] ||= { units: {}, review: {} });

export function lessonViews(subj) {
  const base = `/${subj.id}`;
  const unitById = id => subj.units.find(u => u.id === id);
  const unitRec = id => (book(profile(), subj).units[id] ||= { stars: 0, best: 0, attempts: 0, lessonSeen: false });

  function dueReviews(p) {
    const now = Date.now();
    return Object.entries(book(p, subj).review)
      .filter(([, c]) => isDue(c, now) && c.box < 3)
      .map(([key]) => {
        const [uid, idx] = key.split('#');
        const u = unitById(uid);
        return u && u.questions[+idx] ? { unit: u, idx: +idx, key } : null;
      })
      .filter(Boolean);
  }

  function viewHome() {
    const p = profile();
    const units = book(p, subj).units;
    const reviews = dueReviews(p);
    const passed = subj.units.filter(u => (units[u.id]?.stars || 0) > 0).length;
    const grade = playerGrade(p);
    const nextUp = suggestedUnit(subj.units, units, grade);
    const main = screen({ title: subj.title, back: '#/' });
    main.append(
      h('div', { class: 'quest-head' }, h('div', {}, h('h2', {}, 'Learn, then quiz yourself'), h('p', { class: 'muted' }, `${passed} of ${subj.units.length} units passed. Each unit has ★ Warm-up, ★★ Quiz and ★★★ Expert.`))),
      h('div', { class: 'quick-row' },
        nextUp ? h('a', { class: 'quick mix', href: `#${base}/unit/${nextUp.id}` }, h('span', { class: 'quick-emoji' }, nextUp.emoji), h('span', {}, h('b', {}, grade ? `Next up for ${gradeName(grade)}` : 'Next up'), h('small', {}, nextUp.title))) : null,
        h('a', { class: `quick gym ${reviews.length ? '' : 'dim'}`, href: reviews.length ? `#${base}/review` : null, 'aria-disabled': reviews.length ? null : 'true' },
          h('span', { class: 'quick-emoji' }, '🔁'), h('span', {}, h('b', {}, `Fix my mistakes (${reviews.length})`), h('small', {}, reviews.length ? 'Questions you missed, ready for another try' : 'Nothing to review right now')))));
    for (const sec of subj.sections) {
      const list = subj.units.filter(u => u.section === sec.id);
      if (!list.length) continue;
      main.append(h('section', { class: 'unit' },
        h('h3', { class: 'unit-title' }, `${sec.emoji} ${sec.title}`),
        h('div', { class: 'skill-grid' }, list.map(u => {
          const r = units[u.id];
          return h('a', { class: `skill eng ${r?.stars === 3 ? 'gold' : ''} ${u === nextUp ? 'suggested' : ''}`, href: `#${base}/unit/${u.id}` },
            u === nextUp ? h('span', { class: 'next-badge' }, '✨ Next') : null,
            h('span', { class: 'skill-emoji' }, u.emoji), h('span', { class: 'skill-title' }, u.title), stars(r?.stars || 0));
        })),
        sec.challenge ? challengeCard(p, sec) : null));
    }
  }

  // "Make it in Scratch": build the section's project in the real editor, then tick it off (coins the first time).
  function challengeCard(p, sec) {
    const ch = sec.challenge, b = book(p, subj);
    const made = () => (b.made ||= {})[sec.id];
    const pieces = h('div', { class: 'make-blocks' });
    pieces.innerHTML = ch.blocks.map(l => { const m = /^(\w+) (.*)$/.exec(l.trim()); return block(m[1], m[2]); }).join('');
    const box = h('input', { type: 'checkbox', checked: made() ? true : null, 'aria-label': `I made ${ch.title}` });
    const card = h('div', { class: `make-card card ${made() ? 'done' : ''}` },
      h('h4', {}, `🛠️ Make it in Scratch: ${ch.title}`),
      h('p', {}, ch.goal),
      h('p', { class: 'muted small' }, 'Blocks to use:'), pieces,
      h('details', {}, h('summary', {}, '💡 Hint'), h('p', {}, ch.hint)),
      h('label', { class: 'make-check' }, box, h('span', {}, made() ? `Made it on ${made()} ✅` : 'I made it!')));
    // Optional: the shared project's link, so a grown-up can open what was built. Only scratch.mit.edu project links.
    const link = h('input', { type: 'url', class: 'make-link', placeholder: 'https://scratch.mit.edu/projects/…', value: (b.madeLinks || {})[sec.id] || '', 'aria-label': `Link to your ${ch.title} project` });
    const linkMsg = h('span', { class: 'muted small' });
    const saveLink = () => {
      const url = scratchLink(link.value);
      if (link.value.trim() && !url) { linkMsg.textContent = 'Paste a link like https://scratch.mit.edu/projects/123456'; return; }
      if (url) (b.madeLinks ||= {})[sec.id] = url; else if (b.madeLinks) delete b.madeLinks[sec.id];
      link.value = url || '';
      linkMsg.textContent = url ? 'Saved! A grown-up can open it.' : '';
      save();
    };
    link.addEventListener('change', saveLink);
    const linkRow = h('div', { class: 'make-link-row' }, h('label', { class: 'muted small' }, 'Shared it? Paste the project link:', link), linkMsg);
    linkRow.hidden = !made();
    card.append(linkRow);
    box.addEventListener('change', () => {
      if (box.checked) {
        b.made[sec.id] = dayKey();
        if (!(b.madePaid ||= {})[sec.id]) {
          b.madePaid[sec.id] = true;
          award({ coins: 25, xp: 10 });
          cheer(card, 25, 0);
        }
      } else delete b.made[sec.id];
      save();
      card.classList.toggle('done', box.checked);
      linkRow.hidden = !box.checked;
      card.querySelector('.make-check span').textContent = box.checked ? `Made it on ${made()} ✅` : 'I made it!';
    });
    return card;
  }

  // "Watch first": solved examples to guess before any quiz. Multiple choice: tap your guess, then see the answer
  // and why. Other types: think first, then tap Show me. Nothing is scored; it is practice with the answer one tap away.
  // Guessing every multiple choice example right shows "Sharp eye!" and, the first time per unit, counts toward the
  // Sharp Eye and Eagle Eye trophies (p.stats.sharpEye: units guessed; trophies pay once, so nothing to farm).
  function watchCard(examples, u) {
    const marked = s => s.split(/\[\[(.+?)\]\]/).map((part, k) => (k % 2 ? h('b', { class: 'ex-ans' }, part) : part));
    const mcCount = examples.filter(ex => ex.choices).length, guesses = [];
    const sharp = h('p', { class: 'watch-sharp', 'aria-live': 'polite' });
    // The next eye trophy to chase: "🎯 Sharp Eye trophy: 3 of 5 lessons" (nothing once both are won).
    const goal = h('p', { class: 'watch-goal muted small' });
    const showGoal = () => {
      const p = profile(), next = ['sharp-eye', 'eagle-eye'].map(id => ACHIEVEMENTS.find(a => a.id === id)).find(a => !p.achievements[a.id]);
      if (!next) return goal.remove();
      const [have, need] = next.progress(p);
      goal.textContent = `${next.emoji} ${next.title} trophy: ${have} of ${need} lessons with every guess right`;
    };
    if (mcCount) showGoal();
    const guessed = right => {
      guesses.push(right);
      if (guesses.length < mcCount || guesses.includes(false)) return;
      sharp.textContent = mcCount > 1 ? '🎯 Sharp eye! You guessed every example.' : '🎯 Sharp eye! You guessed it.';
      const rec = unitRec(u.id), p = profile();
      if (rec.sharpEye) return;
      rec.sharpEye = dayKey();
      p.stats.sharpEye = (p.stats.sharpEye || 0) + 1;
      save();
      runAchievements({ announce: true });
      showGoal();
    };
    return h('div', { class: 'lesson-body watch' },
      h('p', { class: 'muted' }, 'Guess each one, then check. No points, just practice!'), mcCount ? goal : null,
      examples.map((ex, k) => {
        const reveal = h('div', { class: 'watch-reveal', hidden: true },
          ex.code && ex.t === 'order' ? h('pre', { class: 'code-block' }, h('code', {}, ex.code)) : null,
          ex.blocks && ex.t === 'order' ? blocksEl(ex.blocks) : null,
          ex.sentence ? h('p', { class: 'ex-sentence' }, marked(ex.sentence)) : null,
          ex.sentence || ex.t === 'mc' ? null : h('p', { class: 'ex-answer' }, 'Answer: ', h('b', { class: 'ex-ans' }, ex.answer)),
          ex.why ? h('p', { class: 'ex-why' }, `💡 ${ex.why}`) : null);
        const verdict = h('p', { class: 'watch-verdict', 'aria-live': 'polite' });
        const open = () => { reveal.hidden = false; showBtn?.remove(); };
        let showBtn = null;
        const chips = ex.choices ? h('div', { class: 'watch-choices' }, ex.choices.map(c => h('button', {
          class: 'ex-chip', onclick: e => {
            if (!reveal.hidden) return;
            const right = c === ex.answer;
            chips.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === ex.answer) b.classList.add('ok'); });
            if (!right) e.currentTarget.classList.add('no');
            verdict.textContent = right ? '🎉 You got it!' : `Good try! It is "${ex.answer}".`;
            if (right) sfx.correct();
            open();
            guessed(right);
          },
        }, c))) : null;
        if (!chips) showBtn = h('button', { class: 'btn alt small', onclick: open }, 'Show me 👀');
        return h('div', { class: 'worked-ex' },
          h('p', { class: 'ex-label' }, `Example ${k + 1}`),
          h('p', { class: 'ex-q' }, ex.prompt),
          ex.code && ex.t !== 'order' ? h('pre', { class: 'code-block' }, h('code', {}, ex.code)) : null,
          ex.blocks && ex.t !== 'order' ? blocksEl(ex.blocks) : null,
          ex.t === 'fill' || ex.t === 'tap' ? h('p', { class: 'ex-sentence' }, ex.sentence.replace(/\[\[(.+?)\]\]/g, ex.t === 'fill' ? '___' : '$1')) : null,
          chips, verdict, showBtn, reveal);
      }), sharp);
  }

  function viewLesson({ id }) {
    const u = unitById(id);
    if (!u) {
      location.hash = base;
      return;
    }
    let i = 0;
    const main = screen({ title: u.title, back: `#${base}` });
    const body = h('div', { class: 'lesson card' });
    main.append(body);
    const examples = watchFirst(u);
    const cards = u.lessons.length + (examples.length ? 1 : 0), last = cards - 1;
    const go = k => () => { i = k; stopSpeaking(); show(); };
    const show = () => {
      const watch = i === u.lessons.length;
      const l = watch ? { title: '👀 Watch first', body: '' } : u.lessons[i];
      const content = watch ? watchCard(examples, u) : h('div', { class: 'lesson-body', html: l.body });
      if (!watch) {
        tipsToGuide(content, subj.id);
        animateTeams(content);
        const sounds = ['phonics', 'patterns'].includes(u.section) && hearExamples(content);
        if (i === 0) content.prepend(guideHello(subj.id, u.title, sounds ? 'Tap a word to hear it.' : ''));
        content.querySelectorAll('.anim').forEach(replayable);
      }
      const p = profile(), r = book(p, subj).units[u.id];
      const startQuiz = tier => {
        unitRec(u.id).lessonSeen = true;
        save();
        stopSpeaking();
        location.hash = `${base}/quiz/${u.id}/${tier}`;
      };
      body.replaceChildren(
        h('div', { class: 'lesson-top' }, h('span', { class: 'lesson-count' }, `${u.emoji} Card ${i + 1} of ${cards}`),
          r?.lessonSeen && i < last ? h('button', { class: 'link-btn', onclick: go(last) }, 'Skip to quiz ›') : null,
          speechSupported() && !watch ? h('button', { class: 'icon-btn', title: 'Read aloud', 'aria-label': 'Read aloud', onclick: () => speak(`${l.title}. ${spokenText(content)}`, { rate: 0.95 }) }, '🔊') : null),
        h('h2', {}, l.title), content,
        h('div', { class: 'row spread' },
          h('button', { class: 'btn alt', disabled: i === 0, onclick: go(i - 1) }, '‹ Back'),
          i < last ? h('button', { class: 'btn', onclick: go(i + 1) }, i === last - 1 && examples.length ? 'Watch first ›' : 'Next ›') : null),
        i === last ? h('div', { class: 'stack quiz-pick' }, h('h3', {}, '🎯 Pick your quiz'),
          tierList({ tiers: LESSON_TIERS, got: r?.stars || 0, onPick: startQuiz })) : '');
    };
    show();
    return stopSpeaking;
  }

  function viewQuiz({ id, tier: tierParam }) {
    const u = unitById(id);
    if (!u) {
      location.hash = base;
      return;
    }
    const p = profile();
    const tier = Math.min(3, Math.max(1, Number(tierParam) || currentTier(book(p, subj).units[u.id]?.stars)));
    const items = quizItems(u, tier).map(it => ({ ...it, unit: u, key: `${u.id}#${it.idx}` }));
    return runQuiz({ title: `${LESSON_TIERS[tier - 1].name} ${starText(tier)}: ${u.title}`, back: `#${base}/unit/${u.id}`, items, unit: u, tier });
  }

  function viewReview() {
    const items = shuffle(dueReviews(profile())).slice(0, 10);
    if (!items.length) {
      location.hash = base;
      return;
    }
    return runQuiz({ title: 'Fix my mistakes', back: `#${base}`, items, review: true });
  }

  function runQuiz({ title, back, items, unit, tier, review = false }) {
    const f = sessionFrame({ title, back });
    let i = 0, correct = 0, combo = 0, coins = 0, xp = 0;
    let onKey = null;

    function next() {
      onKey = null;
      f.setProgress(i, items.length);
      if (i >= items.length) return finish();
      ask(items[i]);
    }

    function ask(item) {
      const q = item.unit.questions[item.idx];
      const card = h('div', { class: 'q-card card' }, h('div', { class: 'q-tag' }, `${item.unit.emoji} ${item.unit.title}`));
      f.stage.replaceChildren(card);
      if (q.p) card.append(h('blockquote', { class: 'passage' }, q.p));
      card.append(h('p', { class: 'q-prompt' }, q.q));
      // Optional code (Code Club): plain text in a monospace block that keeps indentation.
      if (q.code) card.append(h('pre', { class: 'code-block' }, h('code', {}, q.code)));
      if (q.blocks) card.append(blocksEl(q.blocks));
      const fb = h('div', { class: 'feedback' });
      let advanced = false;
      const go = () => {
        if (advanced || !f.stage.isConnected) return; // left the session: never finish it in the background
        advanced = true;
        i++;
        next();
      };
      let answered = false;
      const done = (ok, anchor) => {
        answered = true;
        settle(item, ok, anchor);
        if (ok) {
          fb.replaceChildren(h('div', { class: 'fb good' }, `✅ ${praise()}`, q.e ? h('p', { class: 'fb-hint' }, q.e) : null));
          setTimeout(go, advanceDelay(1500));
        } else {
          const btn = h('button', { class: 'btn big', onclick: go }, 'Got it ›');
          const answer = q.t === 'order' ? (q.kind === 'steps' ? [h('p', { class: 'fb-title' }, 'The answer: the steps go in this order'), h('ol', { class: 'fb-steps' }, q.a.map(x => h('li', {}, x)))]
            : isScript(q.a) ? [h('p', { class: 'fb-title' }, 'The answer: the blocks go in this order'), blocksEl(q.a)]
            : [h('p', { class: 'fb-title' }, 'The answer: the lines go in this order'), h('pre', { class: 'code-block' }, h('code', {}, q.a.join('\n')))])
            : [h('p', { class: 'fb-title' }, `The answer: ${Array.isArray(q.a) ? q.a.join(', ') : q.a}`)];
          fb.replaceChildren(h('div', { class: 'fb bad' }, ...answer, q.e ? h('p', { class: 'fb-hint' }, `💡 ${q.e}`) : null, examplesBlock(item), h('div', { class: 'row center' }, btn)));
          btn.focus();
          onKey = e => e.key === 'Enter' && go();
        }
      };

      if (q.t === 'mc') {
        const opts = item.choices || shuffle(q.c);
        const box = h('div', { class: `choices ${opts.length <= 3 ? 'few' : ''} ${opts.some(c => c.length > 22) ? 'wide' : ''}` });
        opts.forEach((c, k) => {
          const b = h('button', { class: 'choice', 'data-key': String(k + 1) }, c);
          b.addEventListener('click', () => {
            if (answered) return;
            box.querySelectorAll('button').forEach(x => {
              x.disabled = true;
              if (x.textContent === q.a) x.classList.add('ok');
            });
            const ok = c === q.a;
            if (!ok) b.classList.add('bad');
            done(ok, b);
          });
          box.append(b);
        });
        card.append(box);
        onKey = e => box.querySelector(`[data-key="${e.key}"]:not([disabled])`)?.click();
      } else if (q.t === 'order') {
        // Put the blocks in order (Scratch Studio): tap blocks from the pile to stack them into a script.
        const given = item.given || 0;
        // Scratch Studio orders blocks; Code Club orders lines of code (indented 4 spaces per level).
        // Code Club also orders plain steps of an algorithm (kind: 'steps').
        const isSteps = q.kind === 'steps', isCode = !isSteps && !isScript(q.a);
        const pieceOf = k => {
          if (isSteps) {
            const el = h('button', { class: 'order-piece step-piece', 'data-i': String(k), 'aria-label': `step ${q.a[k]}` }, q.a[k]);
            el.dataset.depth = '0';
            return el;
          }
          if (isCode) {
            const indent = q.a[k].match(/^ */)[0].length, text = q.a[k].trim();
            const el = h('button', { class: 'order-piece code-piece', 'data-i': String(k), 'aria-label': `line ${text}` }, h('code', {}, text));
            el.dataset.depth = String(indent / 2);
            return el;
          }
          const m = /^( *)(\w+) (.*)$/.exec(q.a[k]);
          const el = h('button', { class: 'order-piece', 'data-i': String(k), 'aria-label': `block ${m[3].replace(/\s*::\s*\w+/g, '').replace(/[()[\]<>]/g, '').replace(/ v\b/g, '')}` });
          el.innerHTML = block(m[2], m[3]);
          el.dataset.depth = String(m[1].length / 2);
          return el;
        };
        let checkBtn = null, skipClick = false;
        const what = isSteps ? ['steps', 'list', 'step'] : isCode ? ['lines', 'program', 'line'] : ['blocks', 'script', 'block'];
        const built = h('div', { class: `order-script ${isSteps ? 'steps' : ''}`, 'aria-label': `your ${what[1]}`, 'data-empty': `Your ${what[1]} goes here` });
        const pile = h('div', { class: 'order-pool' });
        // Indent placed blocks like the script, and allow Check once the pile is empty.
        const refresh = () => {
          for (const el of built.children) el.style.marginLeft = `${Number(el.dataset.depth) * (isCode ? 0.8 : 1.1)}rem`;
          for (const el of pile.children) el.style.marginLeft = '';
          if (checkBtn) checkBtn.disabled = pile.children.length > 0;
        };
        const place = el => { built.append(el); refresh(); };
        const unplace = el => { pile.append(el); refresh(); };
        // Drag (mouse or touch): drop on the script to insert at that spot, or on the pile to take it back.
        const dropAt = (el, x, y) => {
          const under = document.elementFromPoint(x, y);
          if (under && pile.contains(under) && !el.classList.contains('locked')) return unplace(el);
          if (!under || !(built.contains(under) || under === built)) return;
          const after = [...built.children].filter(c => c !== el).find(c => { const r = c.getBoundingClientRect(); return r.top + r.height / 2 > y; });
          const firstFree = [...built.children].find(c => !c.classList.contains('locked') && c !== el);
          built.insertBefore(el, after && after.classList.contains('locked') ? firstFree || null : after || null);
          refresh();
        };
        const draggable = el => {
          let start = null;
          el.addEventListener('pointerdown', e => {
            if (answered || el.classList.contains('locked') || e.button > 0) return;
            start = { x: e.clientX, y: e.clientY, moved: false };
            el.setPointerCapture(e.pointerId);
          });
          el.addEventListener('pointermove', e => {
            if (!start) return;
            const dx = e.clientX - start.x, dy = e.clientY - start.y;
            if (!start.moved && Math.hypot(dx, dy) < 8) return;
            start.moved = true;
            el.classList.add('dragging');
            el.style.transform = `translate(${dx}px, ${dy}px)`;
          });
          const end = e => {
            if (!start) return;
            const moved = start.moved;
            start = null;
            el.classList.remove('dragging');
            el.style.transform = '';
            if (moved && e.type === 'pointerup') { skipClick = true; setTimeout(() => { skipClick = false; }); dropAt(el, e.clientX, e.clientY); }
          };
          el.addEventListener('pointerup', end);
          el.addEventListener('pointercancel', end);
          // Keyboard: Enter or Space places or returns a block; arrow keys move a placed block up or down.
          el.addEventListener('keydown', e => {
            if (answered || el.parentNode !== built || !/^Arrow(Up|Down)$/.test(e.key)) return;
            e.preventDefault();
            const sib = e.key === 'ArrowUp' ? el.previousElementSibling : el.nextElementSibling;
            if (!sib || sib.classList.contains('locked')) return;
            if (e.key === 'ArrowUp') built.insertBefore(el, sib); else built.insertBefore(sib, el);
            refresh();
            el.focus();
          });
        };
        for (let k = 0; k < given; k++) { const el = pieceOf(k); el.disabled = true; el.classList.add('locked'); place(el); }
        shuffle(q.a.map((_, k) => k).slice(given)).forEach(k => {
          const el = pieceOf(k);
          draggable(el);
          el.addEventListener('click', () => {
            if (skipClick) { skipClick = false; return; }
            if (answered) return;
            if (el.parentNode === pile) place(el); else unplace(el);
          });
          pile.append(el);
        });
        checkBtn = h('button', { class: 'btn big', disabled: true, onclick: () => {
          if (answered || pile.children.length) return;
          const got = [...built.children].map(el => Number(el.dataset.i));
          const ok = got.every((k, pos) => k === pos);
          [...built.children].forEach((el, pos) => { el.disabled = true; el.classList.add(Number(el.dataset.i) === pos ? 'ok' : 'bad'); });
          checkBtn.remove();
          done(ok, built);
        } }, 'Check ✓');
        card.append(h('p', { class: 'q-hint' }, item.hint || `Tap or drag the ${what[0]} in order to build the ${what[1]}, then press Check. Tap a ${what[2]} again to take it back.`),
          built, pile, h('div', { class: 'row center' }, checkBtn));
      } else if (q.t === 'tap') {
        const want = new Set(q.a.map(w => cleanWord(w).toLowerCase()));
        const words = q.s.split(/\s+/);
        const sentence = h('div', { class: 'tap-sentence' }, words.map(w => h('button', { class: 'tap-word', onclick: e => !answered && e.currentTarget.classList.toggle('picked') }, w)));
        const check = h('button', { class: 'btn big', onclick: () => {
          if (answered) return;
          const btns = [...sentence.children];
          if (!btns.some(b => b.classList.contains('picked'))) {
            fb.replaceChildren(h('p', { class: 'muted' }, 'Tap one or more words first.'));
            return;
          }
          let ok = true;
          btns.forEach(b => {
            const isAns = want.has(cleanWord(b.textContent).toLowerCase());
            const picked = b.classList.contains('picked');
            if (isAns !== picked) ok = false;
            b.classList.add(isAns ? (picked ? 'ok' : 'missed') : picked ? 'bad' : 'plain');
            b.disabled = true;
          });
          check.remove();
          done(ok, sentence);
        } }, 'Check ✓');
        card.append(h('p', { class: 'q-hint' }, item.hint || 'Tap the words, then press Check.'), sentence, h('div', { class: 'row center' }, check));
      } else {
        const parts = q.s.split('___');
        const inp = h('input', { class: 'answer-input text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'your answer' });
        const check = () => {
          if (answered || !inp.value.trim()) return;
          inp.disabled = true;
          const ok = q.a.some(a => normalizeText(a) === normalizeText(inp.value));
          inp.classList.add(ok ? 'ok' : 'bad');
          checkBtn.remove();
          done(ok, inp);
        };
        onEnter(inp, check);
        const checkBtn = h('button', { class: 'btn big', onclick: check }, 'Check ✓');
        card.append(item.hint ? h('p', { class: 'q-hint' }, `💡 ${item.hint}`) : null, h('p', { class: 'fill-sentence' }, parts[0], inp, parts[1] || ''), h('div', { class: 'row center' }, checkBtn));
        inp.focus();
      }
      card.append(fb);
    }

    // Two more questions from the unit, solved (never ones still to come in this quiz).
    function examplesBlock(item) {
      const coming = items.slice(i + 1).filter(it => it.unit === item.unit).map(it => it.idx);
      const exs = lessonExamples(item.unit, item.idx, coming);
      if (!exs.length) return null;
      const marked = s => s.split(/\[\[(.+?)\]\]/).map((part, k) => (k % 2 ? h('b', { class: 'ex-ans' }, part) : part));
      return h('div', { class: 'worked' },
        h('p', { class: 'ex-title' }, `👀 ${exs.length === 1 ? 'One more example' : `${exs.length} more examples`} like this one`),
        exs.map((ex, k) => h('div', { class: 'worked-ex' },
          h('p', { class: 'ex-label' }, `Example ${k + 1}`),
          h('p', { class: 'ex-q' }, ex.prompt),
          ex.code ? h('pre', { class: 'code-block' }, h('code', {}, ex.code)) : null,
          ex.blocks ? blocksEl(ex.blocks) : null,
          ex.sentence ? h('p', { class: 'ex-sentence' }, marked(ex.sentence)) : null,
          ex.sentence ? null : h('p', { class: 'ex-answer' }, 'Answer: ', h('b', { class: 'ex-ans' }, ex.answer)),
          ex.why ? h('p', { class: 'ex-why' }, ex.why) : null)));
    }

    function settle(item, ok, anchor) {
      const p = profile();
      const review = book(p, subj).review;
      const card = review[item.key];
      if (!ok) {
        review[item.key] = grade(card || newCard(), false);
      } else if (card) {
        grade(card, true);
        if (card.box >= 3) delete review[item.key];
      }
      save();
      if (ok) {
        correct++;
        combo++;
        const c = 1 + (combo % 5 === 0 ? 2 : 0);
        coins += c;
        xp += 3;
        award({ coins: c, xp: 3 });
        cheer(anchor, c, combo);
      } else {
        combo = 0;
        sfx.wrong();
      }
      recordAnswer(ok, combo);
      f.setCombo(combo);
      f.react(ok, combo);
    }

    function finish() {
      const extra = [];
      if (unit) {
        const r = unitRec(unit.id);
        const before = r.stars;
        const total = items.length;
        r.attempts++;
        r.best = Math.max(r.best, correct / total);
        if (passedQuiz(tier, correct, total)) {
          r.stars = Math.max(r.stars, tier);
          starUp(subj.id, unit.id, before, r.stars);
          const fresh = r.stars > before;
          if (fresh) sfx.levelUp();
          extra.push(h('div', { class: 'star-up' }, h('p', {}, fresh ? `${starText(tier)} earned!` : `You passed ${starText(tier)} again!`), stars(r.stars),
            tier < 3 ? h('a', { class: 'btn alt', href: `#${base}/quiz/${unit.id}/${tier + 1}` }, `Try ${starText(tier + 1)} ${LESSON_TIERS[tier].name} ›`) : null));
        } else {
          extra.push(h('div', { class: 'star-up miss' }, h('p', {}, `Get ${needFor(tier, total)} of ${total} right to earn ${starText(tier)}. You got ${correct}.`), stars(r.stars)));
        }
        save();
      }
      const res = finishSession({ subject: subj.id, correct, total: items.length });
      resultsView(f.stage, {
        correct, total: items.length, coins: coins + res.bonusCoins, xp: xp + res.bonusXp, perfect: res.perfect, unlocked: res.unlocked, extra,
        again: () => rerender(), backHref: `#${base}`, backLabel: 'All units',
      });
    }

    const keyHandler = e => {
      if (!onKey || e.target instanceof HTMLInputElement) return;
      if (e.key === 'Enter' && e.target instanceof HTMLButtonElement) return;
      onKey(e);
    };
    document.addEventListener('keydown', keyHandler);
    next();
    return () => document.removeEventListener('keydown', keyHandler);
  }

  return { viewHome, viewLesson, viewQuiz, viewReview };
}
