#!/usr/bin/env node
// Content review: the checks done by hand before new content reaches a kid.
//   node tools/content-review.mjs                     # everything: math tiers, lesson units, spelling lists
//   node tools/content-review.mjs --skill big-muldiv --show 3    # one skill, print 3 samples per tier to read
//   node tools/content-review.mjs --unit py-loops --source ~/book.txt   # one unit, flag text copied from a source
// Options: --skill a,b  --unit a,b  --spelling  --samples N (default 300)  --show K  --source FILE[,FILE]  --no-python
//          --strict (also list every lesson explanation shorter than 25 characters)
//          --coverage (only check tools/coverage.json: every checklist topic is taught by real skills or units)
//          --sentences [N] (spelling only: print N random words per list (default 30) with meaning and sentence, to read
//          or hear; --seed S picks a different sample)
//          --audit [N] (lessons only: print N random questions (default 20) with every choice, the answer and the why, to
//          check by hand that the answer is right and the why is clear; --seed S picks a different sample)
//          --why (lessons: list short multiple choice explanations that never mention the answer, to strengthen)
//          --audit-math [N] (math only: N random skill tiers (default 20), one generated problem each with its choices,
//          answer and steps, for the same hand check; --seed S as above)
// ERROR lines (broken content) exit 1. WARN lines are for a human to look at; --fail-on-warn makes them exit 1 too (CI).
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { SKILLS } from '../js/math/skills.js';
import { genAt, tierLabel } from '../js/math/tiers.js';
import { answerText } from '../js/math/skills.js';
import { seeded } from '../js/shared/util.js';
import { stepBlank, givenNumbers } from '../js/math/walk.js';
import { SUBJECTS } from '../js/lessons/subjects.js';
import { LESSON_TIERS } from '../js/lessons/tiers.js';
import { BUILTIN_LISTS, loadMeanings } from '../js/spelling/words.js';

const args = process.argv.slice(2);
const opt = (name, dflt = null) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? dflt : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
};
const list = v => (typeof v === 'string' ? v.split(',').map(x => x.trim()).filter(Boolean) : null);
const onlySkills = list(opt('skill')), onlyUnits = list(opt('unit'));
const sentencesOpt = opt('sentences');
const spellingOnly = !!opt('spelling') || !!sentencesOpt;
const SENTENCES = sentencesOpt ? (sentencesOpt === true ? 30 : Number(sentencesOpt)) : 0;
const SAMPLES = Number(opt('samples', 300)), SHOW = Number(opt('show', 0));
const runPython = !opt('no-python');
const strict = !!opt('strict');
const coverageOnly = !!opt('coverage');
const auditOpt = opt('audit');
const AUDIT = auditOpt ? (auditOpt === true ? 20 : Number(auditOpt)) : 0;
const auditMathOpt = opt('audit-math');
const AUDIT_MATH = auditMathOpt ? (auditMathOpt === true ? 20 : Number(auditMathOpt)) : 0;
const everything = !onlySkills && !onlyUnits && !spellingOnly && !coverageOnly && !AUDIT && !AUDIT_MATH;

let errors = 0, warns = 0;
const err = (where, msg) => { errors++; console.log(`ERROR ${where}: ${msg}`); };
const warn = (where, msg) => { warns++; console.log(`WARN  ${where}: ${msg}`); };
const plain = html => String(html ?? '').replace(/<span class="ghost">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const EMDASH = /—/;

// ---- Source overlap: any 8 words in a row shared with a source book ----
const SHINGLE = 8;
const words = s => plain(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
const shingles = s => {
  const w = words(s), out = [];
  for (let i = 0; i + SHINGLE <= w.length; i++) out.push(w.slice(i, i + SHINGLE).join(' '));
  return out;
};
const sourceSet = new Set((list(opt('source')) || []).flatMap(f => shingles(readFileSync(f.replace(/^~/, process.env.HOME), 'utf8'))));
const copied = (where, text) => {
  if (!sourceSet.size) return;
  const hit = shingles(text).find(s => sourceSet.has(s));
  if (hit) warn(where, `shares "${hit}" with the source: rewrite it in your own words`);
};

// ---- Math: every skill x tier ----
const STEP_CHARS = 140; // one explanation step should fit about 3 lines on a phone
function reviewMath() {
  const readOnlyWalk = []; // tiers where the walk-through finds nothing to ask (see stepBlank in js/math/walk.js)
  for (const s of SKILLS) {
    if (onlySkills && !onlySkills.includes(s.id)) continue;
    for (const t of [1, 2, 3]) {
      const where = `math ${s.id} ★${t} (${tierLabel(s, t)})`;
      const rng = seeded(1000 + t);
      const seen = new Set();
      let thin = 0, trivial = 0, inline = 0, longBig = 0, noResult = 0, longStep = '';
      const shown = [];
      for (let i = 0; i < SAMPLES; i++) {
        let p;
        try {
          p = genAt(s, t, rng);
        } catch (e) {
          err(where, `generator threw: ${e.message}`);
          break;
        }
        const txt = plain(p.prompt ?? `${p.a} ${p.op} ${p.b}`);
        seen.add(`${txt}|${answerText(p)}`);
        if (!p.steps?.length) err(where, `no steps for "${txt}"`);
        if ((p.steps || []).some(st => /<[a-z/]/i.test(st))) err(where, `HTML in steps (they are shown as plain text): "${p.steps.find(st => /<[a-z/]/i.test(st))}"`);
        else if (p.steps.length === 1 && p.steps[0].length < 60) thin++;
        if (p.kind === 'choice') {
          if (!p.choices.includes(p.answer)) err(where, `answer "${p.answer}" not in choices for "${txt}"`);
          if (new Set(p.choices).size !== p.choices.length) err(where, `duplicate choices ${JSON.stringify(p.choices)} for "${txt}"`);
        }
        if (p.kind === 'input' && typeof p.answer === 'number' && !Number.isFinite(p.answer)) err(where, `answer is ${p.answer} for "${txt}"`);
        if ([p.prompt, ...(p.steps || []), ...(p.choices || [])].some(x => EMDASH.test(String(x)))) err(where, `em dash in "${txt}"`);
        if (!String(p.prompt).includes('class="frac"') && /(^|[^\d.])[01] [×÷]|[×÷] \(?−?[01]\)?(?![\d.])|[+−] 0(?![\d.])/.test(txt)) trivial++;
        if (p.kind !== 'column' && !String(p.prompt).includes('stack-sum') && /^\d[\d,.]*\s*[+−]\s*\d[\d,.]*\s*= \?$/.test(txt)) inline++;
        if (s.unit === 'big' && /[×÷]/.test(txt) && /\d{1,3},\d{3},\d{3}/.test(txt)) longBig++;
        if (p.kind !== 'column' && !(p.walkSteps || p.steps || []).some(st => stepBlank(st, givenNumbers(p)))) noResult++;
        longStep = (p.steps || []).find(st => st.length > STEP_CHARS && st.length > longStep.length) || longStep;
        if (shown.length < SHOW) shown.push(p);
      }
      if (thin > SAMPLES * 0.5) warn(where, `${thin}/${SAMPLES} explanations are a single short step: add a why or a check step`);
      const ZERO_ONE_BY_NATURE = ['alg-props 1']; // the identity property is about + 0 and × 1
      if (trivial > SAMPLES * 0.05 && !ZERO_ONE_BY_NATURE.includes(`${s.id} ${t}`)) warn(where, `${trivial}/${SAMPLES} problems use 0 or 1 (too easy?)`);
      if (noResult > SAMPLES * 0.3) readOnlyWalk.push(`${s.id}★${t}`);
      if (longStep) warn(where, `a step of ${longStep.length} characters (over ${STEP_CHARS}, about 3 phone lines): split it or say it shorter: "${longStep}"`);
      if (inline) warn(where, `${inline} + or − problems are written inline: use stacked() so the numbers are one below the other`);
      if (longBig) warn(where, `${longBig} × or ÷ problems show millions as digits: use K / M / B symbols (shortBig)`);
      // Tiers whose topic only has a handful of problems (sums to 5, halves and thirds, √ of small squares, 2³).
      // ... and vocabulary tiers (name the shape, the line, the kind of question), where the choices vary but the wording repeats.
      const SMALL_BY_NATURE = ['basic-add 1', 'basic-sub 1', 'basic-bonds 1', 'frac-id 1', 'frac-equiv 1', 'expo-pow 1', 'expo-roots 1', 'geo-basics 1', 'geo-basics 2', 'geo-shapes 3', 'stats-sample 1', 'geo-volume2 3', 'dbl-facts 1', 'dbl-facts 2', 'dbl-near 1', 'dbl-near 2', 'dbl-near 3', 'dbl-halves 1', 'mul-10s 1', 'mul-5s 1', 'mul-2s 1', 'mul-9s 1', 'mul-11s 1', 'mul-3s 1', 'mul-4s 1', 'mul-6s 1', 'mul-7s 1', 'mul-8s 1'];
      if (seen.size < Math.min(15, SAMPLES / 4)) {
        if (SMALL_BY_NATURE.includes(`${s.id} ${t}`)) console.log(`INFO  ${where}: ${seen.size} different problems (a small topic by nature)`);
        else warn(where, `only ${seen.size} different problems in ${SAMPLES}: too repetitive`);
      }
      for (const p of shown) {
        console.log(`  · ${plain(p.prompt ?? `${p.a} ${p.op} ${p.b} = ?`)}${p.choices ? `  [${p.choices.join(' | ')}]` : ''}  ->  ${answerText(p)}`);
        for (const st of p.steps) console.log(`      ${st}`);
      }
    }
  }
  if (readOnlyWalk.length) console.log(`INFO  ${readOnlyWalk.length} tiers give the walk-through nothing to work out (steps are read, not typed): ${readOnlyWalk.join(', ')}.`);
}

// ---- Lessons: English, Science, Coding, Scratch ----
const CARD_WORDS = 65;
// A short "why" that never mentions the answer often states a rule without tying it to this answer ("She had not eaten
// all day." for famished = very hungry). Soft: an INFO count, and --why lists them.
const WHY_STOP = new Set("the a an and or of to in on is are it its was be by for with that this as at from not no yes so you your they them their what which when".split(' '));
const whyMentions = (a, e) => {
  const E = e.toLowerCase(), ws = a.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !WHY_STOP.has(w));
  return ws.length ? ws.some(w => E.includes(w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w)) : E.includes(a.toLowerCase());
};
const weakWhy = q => q.t === 'mc' && q.e && q.e.length < 45 && !whyMentions(q.a, q.e);
// Questions whose answer is long by nature, so the single-question giveaway check skips them.
const LONG_BY_NATURE = [
  'Which is the strongest password?', // long is the lesson
  'Which one is a URL?', // a URL has to look like one
  'What kind of sentence is "After the game ended, we cheered, and the coach smiled."?', // compound-complex is the term
];
// What counts as showing an example on a lesson card: italics, a list, code, a picture or block script, a worked
// arrow or equals sign, "for example / such as / like", quoted words, or a colon followed by a list (a: b, c).
const EXAMPLE = /<i>|<li>|<pre|<code|<table|<svg|lesson-pic|sb-script|→|=|e\.g\.|for example|such as|\blike |"[^"<]{2,}"|: [^.<:]+, [^.<]+/i;
function python(code) {
  try {
    return execFileSync('python3', ['-I', '-c', code], { timeout: 5000, maxBuffer: 1 << 20, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    return `ERROR: ${String(e.stderr || e.message).trim().split('\n').pop()}`;
  }
}

function reviewLessons() {
  let shortE = 0, weak = 0;
  // Too few questions: the Quiz asks all of them, so Expert is the same quiz with a stricter pass mark.
  const quizSize = LESSON_TIERS[1].count, small = SUBJECTS.flatMap(s => s.units).filter(u => (!onlyUnits || onlyUnits.includes(u.id)) && u.questions.length <= quizSize);
  if (small.length) console.log(`INFO  ${small.length} units have ${quizSize} questions or fewer, so Quiz and Expert ask the same ones (aim for 12): ${small.map(u => `${u.id} ${u.questions.length}`).join(', ')}.`);
  for (const subj of SUBJECTS) {
    for (const u of subj.units) {
      if (onlyUnits && !onlyUnits.includes(u.id)) continue;
      const where = `${subj.id} ${u.id}`;
      if (u.questions.length < 7) err(where, `${u.questions.length} questions, needs at least 7`);
      const qs = new Set();
      for (const l of u.lessons) {
        if (EMDASH.test(l.body)) err(where, `em dash in lesson "${l.title}"`);
        copied(`${where} lesson "${l.title}"`, l.body);
        // Short cards keep kids reading: pictures, code and block scripts do not count.
        const prose = plain(l.body.replace(/<svg[\s\S]*?<\/svg>|<pre[\s\S]*?<\/pre>|<div class="sb-script">[\s\S]*?<\/div><\/div>/g, ' ')).split(' ').length;
        if (prose > CARD_WORDS) warn(where, `lesson card "${l.title}" has ${prose} words (keep it under ${CARD_WORDS}: one idea, an example, a tip)`);
        if (!EXAMPLE.test(l.body)) warn(where, `lesson card "${l.title}" shows no example: add one in <i>, a list, code or a picture`);
      }
      // One question where the answer is twice as long as every other choice gives itself away.
      for (const q of u.questions.filter(q => q.t === 'mc' && q.c.length > 2 && !LONG_BY_NATURE.includes(q.q))) {
        const other = Math.max(...q.c.filter(c => c !== q.a).map(c => c.length));
        if (q.a.length >= 15 && q.a.length >= 2 * other) warn(`${where} "${q.q.slice(0, 50)}"`, `the answer is twice as long as every other choice (a giveaway): "${q.a}"`);
      }
      // A kid should not win by picking the longest choice: flag units where the answer often is much longer.
      const mcs = u.questions.filter(q => q.t === 'mc' && q.c.length > 2);
      const longest = mcs.filter(q => q.a.length >= 15 && q.a.length >= 1.3 * Math.max(...q.c.filter(c => c !== q.a).map(c => c.length)));
      if (longest.length >= 2 && longest.length >= mcs.length * 0.3) warn(where, `in ${longest.length} of ${mcs.length} multiple choice questions the answer is by far the longest choice (a giveaway): make the wrong choices as long and as believable (${longest.map(q => `"${q.q.slice(0, 30)}"`).join(', ')})`);
      for (const q of u.questions) {
        const qw = `${where} "${q.q.slice(0, 50)}"`;
        const key = JSON.stringify([q.q, q.s, q.code, q.p, q.c]);
        if (qs.has(key)) err(qw, 'duplicate question');
        qs.add(key);
        if (weakWhy(q)) {
          weak++;
          if (opt('why')) console.log(`WHY   ${qw}: answer "${q.a}", why "${q.e}"`);
        }
        if (!q.e) warn(qw, 'no explanation (e): a wrong answer shows only the answer');
        else if (q.e.length < 25) {
          shortE++;
          if (strict) warn(qw, `short explanation "${q.e}": say why`);
        }
        if (JSON.stringify(q).match(EMDASH)) err(qw, 'em dash');
        copied(qw, [q.q, q.s, q.p, q.e, ...(q.c || [])].filter(Boolean).join(' . '));
        if (q.t === 'mc') {
          if (!q.c.includes(q.a)) err(qw, `answer "${q.a}" not in choices`);
          if (new Set(q.c).size !== q.c.length) err(qw, 'duplicate choices');
        } else if (q.t === 'tap') {
          const ws = q.s.split(/\s+/).map(w => w.replace(/[^\w'-]/g, '').toLowerCase());
          for (const a of q.a) if (ws.filter(w => w === a.replace(/[^\w'-]/g, '').toLowerCase()).length !== 1) err(qw, `tap answer "${a}" must appear exactly once`);
        } else if (q.t === 'fill') {
          if (!q.s.includes('___') || !q.a?.length) err(qw, 'fill needs ___ and at least one answer');
        } else if (q.t === 'order') {
          if (q.a.length < 3 || new Set(q.a.map(l => l.trim())).size !== q.a.length) err(qw, 'order needs 3 or more different blocks');
          // Python order questions: the right order must print exactly what the question promises.
          if (runPython && u.section === 'python') {
            const got = python(q.a.join('\n'));
            if (got !== q.out) err(qw, `in the right order Python printed "${got.replace(/\n/g, ' / ')}", expected "${String(q.out).replace(/\n/g, ' / ')}"`);
          }
        }
        if (q.code) {
          const long = q.code.split('\n').filter(l => l.length > 32);
          if (long.length) warn(qw, `${long.length} code line(s) longer than 32 characters (phone width)`);
          if (runPython && u.section === 'python' && !/never stop|forever|infinite/i.test(q.q + q.a)) {
            const out = python(q.code);
            if (out.startsWith('ERROR') && !/error|bug|wrong|fix/i.test(q.q + q.a)) warn(qw, `Python raised ${out}`);
            else if (q.q === 'What does this program print?' && q.t === 'mc' && out.replace(/\s+/g, ' ') !== q.a.replace(/\s+/g, ' ') && !(/lines/.test(q.a) && out.split('\n').every(l => q.a.includes(l.trim())))) warn(qw, `Python printed "${out.replace(/\n/g, ' / ')}" but the answer is "${q.a}": check by hand`);
          }
        }
      }
    }
  }
  if (shortE && !strict) console.log(`INFO  ${shortE} lesson explanations are under 25 characters (--strict lists them).`);
  if (weak) console.log(`INFO  ${weak} short multiple choice explanations never mention the answer (--why lists them; strengthen a few each session).`);
}

// --audit: random lesson questions with every choice, the answer and the why, to check by hand (see the
// content-review skill: read a fresh sample every session that touches lessons).
function auditLessons() {
  const all = SUBJECTS.flatMap(subj => subj.units.filter(u => !onlyUnits || onlyUnits.includes(u.id)).flatMap(u => u.questions.map(q => ({ subj, u, q }))));
  const rng = seeded(Number(opt('seed', 1)) || 1);
  const sample = all.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).slice(0, AUDIT).map(([, x]) => x);
  console.log(`Audit: ${sample.length} of ${all.length} lesson questions. Check: is the answer right, is every wrong choice really wrong, is the why short and clear?\n`);
  for (const { subj, u, q } of sample) {
    console.log(`${subj.id} ${u.id}  [${q.t}] ${plain(q.q)}`);
    for (const [k, v] of [['passage', q.p], ['sentence', q.s], ['code', q.code], ['blocks', q.blocks && q.blocks.join(' / ')]]) if (v) console.log(`    ${k}: ${String(v).replace(/\n/g, ' / ')}`);
    if (q.c) console.log(`    choices: ${q.c.map(c => (c === q.a ? `[${c}]` : c)).join(' | ')}`);
    else console.log(`    answer: ${Array.isArray(q.a) ? q.a.join(q.t === 'order' ? ' → ' : ' | ') : q.a}`);
    console.log(`    why: ${q.e || '(none)'}\n`);
  }
}

// --audit-math: random skill tiers, one problem each, with choices, answer and the steps a kid sees after a miss.
function auditMath() {
  const tiers = SKILLS.filter(sk => !onlySkills || onlySkills.includes(sk.id)).flatMap(sk => [1, 2, 3].map(t => ({ sk, t })));
  const rng = seeded(Number(opt('seed', 1)) || 1);
  const sample = tiers.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).slice(0, AUDIT_MATH).map(([, x]) => x);
  console.log(`Math audit: ${sample.length} of ${tiers.length} skill tiers. Check: is the answer right, is every wrong choice really wrong, do the steps explain it clearly?\n`);
  for (const { sk, t } of sample) {
    const p = genAt(sk, t, rng);
    console.log(`math ${sk.id} ★${t} (${tierLabel(sk, t)})  ${plain(p.prompt ?? `${p.a} ${p.op} ${p.b} = ?`)}`);
    if (p.choices) console.log(`    choices: ${p.choices.map(c => (c === p.answer ? `[${c}]` : c)).join(' | ')}`);
    console.log(`    answer: ${answerText(p)}`);
    for (const st of p.steps || []) console.log(`    step: ${st}`);
    console.log('');
  }
}

// ---- Spelling lists ----
async function reviewSpelling() {
  for (const l of BUILTIN_LISTS) {
    await loadMeanings(l); // Champions lists keep their meanings in separate files
    const seen = new Set();
    let withDef = 0;
    for (const w of l.words) {
      const where = `spelling ${l.id} "${w.w}"`;
      if (seen.has(w.w.toLowerCase())) err(where, 'duplicate word');
      seen.add(w.w.toLowerCase());
      if (w.def) withDef++;
      if (w.def && new RegExp(`\\b${w.w}\\b`, 'i').test(w.def)) err(where, 'meaning contains the word');
      if (w.sent && !w.sent.toLowerCase().includes(w.w.toLowerCase())) err(where, 'example sentence does not use the word');
      if (w.sent && !/[.!?"\u201d]$/.test(w.sent.trim())) warn(where, `sentence does not end with . ! or ?: "${w.sent}"`);
      if (w.sent && w.sent.length > 110) warn(where, `long sentence (${w.sent.length} characters) is hard to follow when read aloud`);
      if (JSON.stringify(w).match(EMDASH)) err(where, 'em dash');
    }
    if (withDef < l.words.length) console.log(`INFO  spelling ${l.id}: ${withDef} of ${l.words.length} words have a built-in meaning (the rest are looked up online).`);
    // --sentences: a random sample to read through (or paste into a text-to-speech tool) for odd wording.
    if (SENTENCES) {
      const pool = l.words.filter(w => w.def && w.sent), rng = seeded(Number(opt('seed', 1)) || 1);
      const sample = pool.map(w => [rng(), w]).sort((a, b) => a[0] - b[0]).slice(0, SENTENCES).map(([, w]) => w);
      if (sample.length) console.log(`\n== ${l.name} (${sample.length} of ${pool.length}) ==`);
      for (const w of sample) console.log(`  ${w.w}: ${w.def}\n      "${w.sent}"`);
    }
  }
}

// ---- Coverage: tools/coverage.json maps checklist topics to the skills and units that teach them ----
function reviewCoverage() {
  const map = JSON.parse(readFileSync(new URL('./coverage.json', import.meta.url), 'utf8'));
  const ids = { math: new Set(SKILLS.map(s => s.id)), ...Object.fromEntries(SUBJECTS.map(s => [s.id, new Set(s.units.map(u => u.id))])) };
  for (const [subject, topics] of Object.entries(map)) {
    if (subject.startsWith('_')) continue;
    if (!ids[subject]) { err(`coverage ${subject}`, 'unknown subject'); continue; }
    const used = new Set();
    let covered = 0;
    for (const [topic, list] of Object.entries(topics)) {
      for (const id of list) {
        if (!ids[subject].has(id)) err(`coverage ${subject}`, `"${topic}" lists ${id}, which does not exist`);
        used.add(id);
      }
      if (list.some(id => ids[subject].has(id))) covered++;
      else warn(`coverage ${subject}`, `nothing teaches "${topic}" yet`);
    }
    const unlisted = [...ids[subject]].filter(id => !used.has(id));
    console.log(`INFO  coverage ${subject}: ${covered} of ${Object.keys(topics).length} checklist topics taught${unlisted.length ? `; ${unlisted.length} ${subject === 'math' ? 'skills' : 'units'} beyond the checklist (${unlisted.slice(0, 8).join(', ')}${unlisted.length > 8 ? ', ...' : ''})` : ''}.`);
  }
}

if (everything || coverageOnly) reviewCoverage();
if (everything || onlySkills) reviewMath();
if (everything || onlyUnits) reviewLessons();
if (everything || spellingOnly) await reviewSpelling();
if (AUDIT) auditLessons();
if (AUDIT_MATH) auditMath();
console.log(`\n${errors} error(s), ${warns} warning(s).`);
process.exit(errors || (opt('fail-on-warn') && warns) ? 1 : 0);
