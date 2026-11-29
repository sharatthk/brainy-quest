// Worked examples after a missed lesson question: other questions from the same unit, shown solved.
// Never one the player is still going to be asked in this quiz. Pure (no DOM), unit tested.
import { shuffle, seeded } from '../shared/util.js';
import { isScript } from '../scratch/blocks.js';

// unit: the missed question's unit. idx: its index. skip: indexes still coming up in this quiz.
// Prefers the same question type and questions without a reading passage (short to read).
export function lessonExamples(unit, idx, skip = [], rng = Math.random, n = 2) {
  const miss = unit.questions[idx];
  const pool = unit.questions.map((q, i) => ({ q, i })).filter(({ i }) => i !== idx && !skip.includes(i));
  const score = ({ q }) => (q.t === miss.t ? 2 : 0) + (q.p ? 0 : 1);
  return shuffle(pool, rng).sort((a, b) => score(b) - score(a)).slice(0, n).map(({ q, i }) => ({ idx: i, ...solved(q) }));
}

// "Watch first": the worked examples shown after the lesson cards, before any quiz. The same ones every visit (seeded
// by the unit id), short ones without a reading passage, different question types where the unit has them.
// tiers.js keeps them out of the Warm-up and Quiz when the unit has enough other questions.
export function watchFirst(unit, n = 2) {
  let seed = 7;
  for (const ch of unit.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = shuffle(unit.questions.map((q, i) => ({ q, i })), seeded(seed)).filter(({ q }) => !q.p);
  const out = [];
  for (const x of pool) if (out.length < n && !out.some(o => o.q.t === x.q.t)) out.push(x);
  for (const x of pool) if (out.length < n && !out.includes(x)) out.push(x);
  return out.map(({ q, i }) => ({ idx: i, t: q.t, choices: q.t === 'mc' ? q.c : null, ...solved(q) }));
}

// One question with its answer worked in: { prompt, sentence?, code?, answer, why }.
// sentence is plain text with the answer marked as [[word]] so the view can bold it safely.
export function solved(q) {
  const ans = Array.isArray(q.a) ? q.a : [q.a];
  const out = { prompt: q.q, code: q.code || null, blocks: q.blocks || null, answer: q.t === 'fill' ? ans[0] : ans.join(', '), why: q.e || '' };
  if (q.t === 'order') Object.assign(out, q.kind === 'steps' ? { answer: q.a.join(' → ') } : isScript(q.a) ? { blocks: q.a, answer: `these ${q.a.length} blocks, in this order` } : { code: q.a.join('\n'), answer: `these ${q.a.length} lines, in this order` });
  if (q.t === 'fill') out.sentence = q.s.replace('___', `[[${ans[0]}]]`);
  if (q.t === 'tap') {
    const want = new Set(ans.map(w => w.toLowerCase()));
    out.sentence = q.s.split(/\s+/).map(w => (want.has(w.replace(/[^\w'-]/g, '').toLowerCase()) ? `[[${w}]]` : w)).join(' ');
  }
  return out;
}
