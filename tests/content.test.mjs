import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGLISH_UNITS, ENGLISH_SECTIONS, cleanWord } from '../js/english/content.js';
import { BUILTIN_LISTS } from '../js/spelling/words.js';
import { emptyRec, record, newCard, grade, isDue, cardStatus } from '../js/shared/mastery.js';
import { isCorrectSpelling, diffSpelling, parseWordList, blankWord, wordDifficulty, splitTiers, challengeGoal } from '../js/spelling/logic.js';
import { quizItems, passedQuiz, needFor, LESSON_TIERS } from '../js/lessons/tiers.js';
import { seeded } from '../js/shared/util.js';

test('lesson units (English, Science, Coding) are well formed', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  for (const subj of SUBJECTS) {
  const ids = new Set();
  for (const u of subj.units) {
    assert.ok(!ids.has(u.id), `duplicate ${u.id}`);
    ids.add(u.id);
    assert.ok(subj.sections.some(s => s.id === u.section), u.id);
    assert.ok(u.lessons.length >= 1 && u.questions.length >= 7, u.id);
    for (const q of u.questions) {
      if (q.t === 'mc') {
        assert.ok(q.c.includes(q.a), `${u.id}: "${q.q}" answer missing from choices`);
        assert.equal(new Set(q.c).size, q.c.length, `${u.id}: duplicate choices`);
      } else if (q.t === 'tap') {
        const words = q.s.split(/\s+/).map(w => cleanWord(w).toLowerCase());
        for (const a of q.a) assert.equal(words.filter(w => w === a.toLowerCase()).length, 1, `${u.id}: "${a}" must appear exactly once in "${q.s}"`);
      } else if (q.t === 'fill') {
        assert.ok(q.s.includes('___') && q.a.length, u.id);
      } else if (q.t === 'order') {
        assert.ok(subj.id === 'scratch' || subj.id === 'coding', `${u.id}: order questions are in Scratch Studio and Code Club`);
        assert.ok(q.a.length >= 3 && new Set(q.a.map(l => l.trim())).size === q.a.length, `${u.id}: "${q.q}" needs 3+ different blocks`);
      } else assert.fail(`unknown type ${q.t}`);
    }
  }
  }
});

test('lesson text has no em dash and fill-in marks match the Warm-up hint', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  for (const subj of SUBJECTS) {
    assert.ok(!JSON.stringify(subj.units).includes('\u2014'), `${subj.id}: em dash found`);
    for (const u of subj.units) {
      for (const q of u.questions.filter(x => x.t === 'fill' && /^[^\p{L}\p{N}]$/u.test(x.a[0]))) {
        assert.ok(q.a.every(m => '.?!'.includes(m)), `${u.id}: the Warm-up hint only offers . ? ! but "${q.q}" wants ${q.a}`);
      }
    }
  }
});

test('starter spelling lists are well formed', () => {
  for (const l of BUILTIN_LISTS.filter(x => x.id.startsWith('starter-'))) {
    const seen = new Set();
    for (const w of l.words) {
      assert.ok(w.w && w.def && w.sent, `${l.id} ${w.w}`);
      assert.ok(!seen.has(w.w.toLowerCase()), `dup ${w.w}`);
      seen.add(w.w.toLowerCase());
      assert.ok(!w.def.toLowerCase().includes(w.w.toLowerCase()), `definition gives away "${w.w}"`);
    }
  }
});

test('practice records and spaced repetition', () => {
  const r = emptyRec();
  for (let i = 0; i < 25; i++) record(r, true);
  record(r, false, 'forgot-carry');
  assert.equal(r.attempts, 26);
  assert.equal(r.recent.length, 20);
  assert.equal(r.errors['forgot-carry'], 1);
  assert.equal(r.stars, 0, 'accuracy alone never earns stars; passing a star tier does');

  const now = Date.now();
  const c = newCard();
  assert.equal(cardStatus(c), 'new');
  grade(c, true, { now });
  assert.equal(c.box, 1);
  assert.ok(!isDue(c, now));
  assert.ok(isDue(c, now + 2 * 864e5));
  grade(c, true, { now, hinted: true });
  assert.equal(c.box, 1, 'hints do not advance');
  grade(c, true, { now });
  grade(c, true, { now });
  assert.equal(cardStatus(c), 'mastered');
  grade(c, false, { now });
  assert.equal(c.box, 0);
  assert.ok(isDue(c, now));
});

test('spelling helpers', () => {
  assert.ok(isCorrectSpelling(' Beautiful ', 'beautiful'));
  assert.ok(isCorrectSpelling('cafe', 'café'));
  assert.ok(isCorrectSpelling("hors d’oeuvre", "hors d'oeuvre"));
  assert.ok(!isCorrectSpelling('beutiful', 'beautiful'));
  const d = diffSpelling('beutifull', 'beautiful');
  assert.equal(d.filter(x => x.op === 'ins').map(x => x.c).join(''), 'a');
  assert.equal(d.filter(x => x.op === 'del').length, 1);
  const words = parseWordList('1. apple\n2) banana | a yellow fruit | I ate a banana.\ncherry, date; elderberry\n\napple\n42\n• fig');
  assert.deepEqual(words.map(w => w.w), ['apple', 'banana', 'cherry', 'date', 'elderberry', 'fig']);
  assert.equal(words[1].def, 'a yellow fruit');
  assert.equal(blankWord('The garden is beautiful in spring.', 'beautiful'), 'The garden is _____ in spring.');
  assert.equal(blankWord('Use a knife to cut.', 'knife'), 'Use a _____ to cut.');
});

test('2024 Words of the Champions lists are complete and clean', async () => {
  const { WOC_2024 } = await import('../js/spelling/woc2024.js');
  const { normalizeSpelling } = await import('../js/spelling/logic.js');
  assert.equal(WOC_2024.length, 6);
  const all = WOC_2024.flatMap(l => l.words);
  assert.ok(all.length >= 4000, `expected about 4000 words, got ${all.length}`);
  for (const l of WOC_2024.filter(x => x.id.endsWith('-study'))) assert.equal(l.words.length, 150, l.name);
  assert.equal(new Set(all.map(w => normalizeSpelling(w.w))).size, all.length, 'no duplicate words');
  for (const w of all) assert.match(w.w, /^\p{L}[\p{L}' .-]*$/u, `bad entry: ${w.w}`);
  assert.ok(all.filter(w => w.alts).length >= 40, 'alternate spellings parsed');
  assert.ok(all.every(w => !w.def && !w.pos), 'no definitions from the official PDF: write our own in wocMeanings.js or champ*.js');
});

test('alternate spellings are parsed and accepted', async () => {
  const { parseWordList, matchesWord } = await import('../js/spelling/logic.js');
  const [w] = parseWordList('practice** OR practise | noun: repeated exercise.');
  assert.deepEqual([w.w, w.alts, w.def], ['practice', ['practise'], 'noun: repeated exercise.']);
  assert.ok(matchesWord('practise', w) && matchesWord('Practice', w) && !matchesWord('practis', w));
  assert.ok(matchesWord('deja vu', { w: 'déjà vu' }));
});

test('english star tiers', () => {
  const rng = seeded(3);
  for (const u of ENGLISH_UNITS) {
    const warm = quizItems(u, 1, rng), quiz = quizItems(u, 2, rng), expert = quizItems(u, 3, rng);
    assert.equal(warm.length, Math.min(6, u.questions.length), u.id);
    assert.equal(quiz.length, Math.min(8, u.questions.length), u.id);
    assert.equal(expert.length, u.questions.length, 'Expert asks every question');
    assert.equal(new Set(expert.map(x => x.idx)).size, u.questions.length);
    for (const it of warm) {
      const q = u.questions[it.idx];
      if (q.t === 'mc') {
        assert.equal(it.choices.length, 2);
        assert.ok(it.choices.includes(q.a) && new Set(it.choices).size === 2, `${u.id} warm-up choices`);
      } else assert.ok(it.hint, `${u.id} warm-up hint`);
    }
    assert.ok(quiz.every(x => !x.choices && !x.hint) && expert.every(x => !x.choices && !x.hint));
  }
  assert.ok(passedQuiz(3, 8, 9) && !passedQuiz(3, 7, 9), 'Expert allows one miss');
  assert.ok(passedQuiz(2, 7, 8) && !passedQuiz(2, 6, 8));
  assert.equal(needFor(1, 6), 5);
  assert.equal(LESSON_TIERS.length, 3);
});

test('spelling star tiers split lists by difficulty', () => {
  assert.ok(wordDifficulty('cat') < wordDifficulty('caught'));
  assert.ok(wordDifficulty('knight') > wordDifficulty('nights'), 'silent letters count');
  for (const list of BUILTIN_LISTS) {
    const [a, b, c] = splitTiers(list.words);
    assert.equal(a.length + b.length + c.length, list.words.length, list.id);
    assert.ok(a.length && b.length && c.length, `${list.id} has words in every tier`);
    const max = xs => Math.max(...xs.map(w => wordDifficulty(w.w))), min = xs => Math.min(...xs.map(w => wordDifficulty(w.w)));
    assert.ok(max(a) <= min(b) && max(b) <= min(c), `${list.id} tiers are ordered`);
  }
  assert.deepEqual(splitTiers([]), [[], [], []]);
  assert.equal(challengeGoal(150), 10);
  assert.equal(challengeGoal(5), 3, 'a tiny tier still leaves room for the 2 misses 3 lives allow');
  assert.equal(challengeGoal(1), 1);
});

test('coding questions with code are well formed', async () => {
  const { CODING_UNITS } = await import('../js/coding/content.js');
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  let withCode = 0;
  for (const subj of SUBJECTS) {
    for (const u of subj.units) {
      for (const q of u.questions) {
        if (q.code === undefined) continue;
        assert.equal(subj.id, 'coding', `${u.id}: only Code Club questions show code`);
        withCode++;
        const where = `${u.id}: "${q.q}"`;
        assert.equal(typeof q.code, 'string', where);
        assert.ok(q.code.trim(), `${where} has empty code`);
        assert.equal(q.code, q.code.replace(/^\n+|\n+$/g, ''), `${where} code starts or ends with a blank line`);
        assert.ok(!q.code.includes('\t'), `${where} code uses tabs; indent with spaces`);
        assert.ok(!/&(lt|gt|amp|quot);/.test(q.code), `${where} code is plain text, not HTML (write < not &lt;)`);
        for (const line of q.code.split('\n')) {
          assert.equal(line, line.trimEnd(), `${where} trailing spaces`);
          assert.equal(line.match(/^ */)[0].length % 2, 0, `${where} odd indentation: "${line}"`);
          assert.ok(line.length <= 32, `${where} line too long to fit a phone without scrolling: "${line}"`);
        }
      }
    }
  }
  assert.ok(withCode >= 40, `expected plenty of code questions, got ${withCode}`);
  for (const u of CODING_UNITS) {
    assert.ok(u.lessons.length >= 2 && u.lessons.length <= 3, `${u.id}: 2-3 lesson cards`);
    assert.ok(u.questions.length >= 9 && u.questions.length <= 13, `${u.id}: 9-13 questions`);
    const types = new Set(u.questions.map(q => q.t));
    types.delete('order');
    assert.deepEqual(types, new Set(['mc', 'tap', 'fill']), `${u.id} mixes mc, tap and fill`);
    for (const q of u.questions.filter(x => x.t === 'order')) {
      if (u.section === 'python') assert.ok(typeof q.out === 'string' && q.out, `${u.id}: Python order question states its output`);
      if (q.kind === 'steps') { for (const l of q.a) assert.ok(l.length <= 60 && l === l.trim(), `${u.id}: step "${l}"`); continue; }
      const step = u.section === 'python' ? 4 : 2;
      for (const l of q.a) assert.ok(l.length <= 32 && l.match(/^ */)[0].length % step === 0, `${u.id}: "${l}" fits a phone and indents by ${step}`);
    }
    for (const q of u.questions.filter(x => x.t === 'fill')) assert.ok(q.a[0].length > 1, `${u.id}: the Warm-up hint would give away "${q.a[0]}"`);
    for (const l of u.lessons) {
      for (const [, inner] of l.body.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)) assert.ok(!inner.includes('<'), `${u.id}: escape < inside <pre> in "${l.title}"`);
    }
  }
});

test('no em dashes in lesson content', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  for (const subj of SUBJECTS) assert.ok(!JSON.stringify(subj.units).includes('\u2014'), subj.id);
});

test('science lab covers every section and its warm-ups are valid', async () => {
  const { SCIENCE_UNITS, SCIENCE_SECTIONS } = await import('../js/science/content.js');
  assert.ok(SCIENCE_UNITS.length >= 18);
  for (const s of SCIENCE_SECTIONS) assert.ok(SCIENCE_UNITS.some(u => u.section === s.id), `section ${s.id} has units`);
  const rng = seeded(7);
  for (const u of SCIENCE_UNITS) {
    assert.ok(u.lessons.length >= 2 && u.questions.length >= 9, u.id);
    assert.ok(!JSON.stringify(u).includes('—'), `${u.id} has an em dash`);
    for (const it of quizItems(u, 1, rng)) {
      const q = u.questions[it.idx];
      if (q.t === 'mc') assert.ok(it.choices.length === 2 && it.choices.includes(q.a), u.id);
      else assert.ok(it.hint, u.id);
    }
  }
});

test('a missed lesson question gets 2 solved examples from its unit, never ones still to come', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const { lessonExamples, solved } = await import('../js/lessons/examples.js');
  const rng = seeded(8);
  for (const subj of SUBJECTS) {
    for (const u of subj.units) {
      const items = quizItems(u, 2, rng);
      items.forEach((it, k) => {
        const coming = items.slice(k + 1).map(x => x.idx);
        const exs = lessonExamples(u, it.idx, coming, rng);
        assert.ok(exs.length === Math.min(2, u.questions.length - 1 - coming.length), `${u.id}: ${exs.length} examples`);
        for (const ex of exs) {
          assert.ok(ex.idx !== it.idx && !coming.includes(ex.idx), `${u.id}: example gives away a coming question`);
          assert.ok(ex.answer && ex.prompt, `${u.id}: example is solved`);
          if (ex.sentence) assert.match(ex.sentence, /\[\[.+?\]\]/, `${u.id}: answer is marked in the sentence`);
        }
      });
    }
  }
  assert.deepEqual(solved({ t: 'fill', q: 'Q', s: 'Fish can ___ fast.', a: ['swim'] }).sentence, 'Fish can [[swim]] fast.');
  assert.equal(solved({ t: 'tap', q: 'Q', s: 'The frog jumps.', a: ['frog'] }).sentence, 'The [[frog]] jumps.');
});

test('lesson grade paths: every unit has a grade; Next up follows the player grade', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const { UNIT_GRADE, suggestedUnit, unitGrade } = await import('../js/lessons/grades.js');
  const all = SUBJECTS.flatMap(s => s.units);
  for (const u of all) assert.ok(UNIT_GRADE[u.id] >= 1 && UNIT_GRADE[u.id] <= 8, `${u.id} has a grade`);
  assert.equal(Object.keys(UNIT_GRADE).length, all.length, 'no stale unit grades');
  const eng = SUBJECTS.find(s => s.id === 'english').units;
  assert.equal(suggestedUnit(eng, {}).id, 'abc', 'no grade: the first unit');
  assert.equal(unitGrade(suggestedUnit(eng, {}, 5)), 5, '5th grade: a 5th grade unit');
  const recs = Object.fromEntries(eng.filter(u => unitGrade(u) === 8).map(u => [u.id, { stars: 2 }]));
  assert.equal(unitGrade(suggestedUnit(eng, recs, 8)), 7, '8th grade done: one grade down');
  for (const s of SUBJECTS) for (let g = 1; g <= 8; g++) assert.ok(suggestedUnit(s.units, {}, g), `${s.id} has a unit for grade ${g}`);
});

test('lesson gaps follow the grade, or low quiz scores without one', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const { unitGaps } = await import('../js/lessons/grades.js');
  const eng = SUBJECTS.find(s => s.id === 'english').units;
  const recs = { nouns: { attempts: 3, stars: 1, best: 0.5 }, phrases: { attempts: 2, stars: 0, best: 0.4 }, verbs: { attempts: 1, stars: 2, best: 1 } };
  assert.deepEqual(unitGaps(eng, recs, 5).map(u => u.id), ['nouns'], '5th grade: nouns (2nd grade) not at ★★; phrases is 6th grade');
  assert.deepEqual(unitGaps(eng, recs, 0).map(u => u.id), ['nouns', 'phrases'], 'no grade: low best scores');
});

test('the topic checklist (tools/coverage.json) only names real skills and units, and every topic is taught', async () => {
  const { readFileSync } = await import('node:fs');
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const { SKILLS } = await import('../js/math/skills.js');
  const map = JSON.parse(readFileSync(new URL('../tools/coverage.json', import.meta.url), 'utf8'));
  const ids = { math: new Set(SKILLS.map(s => s.id)), ...Object.fromEntries(SUBJECTS.map(s => [s.id, new Set(s.units.map(u => u.id))])) };
  for (const [subject, topics] of Object.entries(map)) {
    if (subject.startsWith('_')) continue;
    for (const [topic, list] of Object.entries(topics)) {
      assert.ok(list.length, `${subject}: nothing teaches "${topic}"`);
      for (const id of list) assert.ok(ids[subject].has(id), `${subject}: "${topic}" lists unknown ${id}`);
    }
  }
});

test('meaning quiz: one right word, three other words from the block, all with meanings', async () => {
  const { meaningQuiz } = await import('../js/spelling/logic.js');
  const words = [{ w: 'sky', def: 'up above' }, { w: 'hug', def: 'hold close' }, { w: 'nest', def: 'bird home' }, { w: 'vase', def: 'holds flowers' }, { w: 'tide', def: 'sea rises' }, { w: 'odd' }];
  const qs = meaningQuiz(words, seeded(4), 10);
  assert.equal(qs.length, 5, 'only words with meanings are asked');
  for (const q of qs) {
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.word) && !q.choices.includes('odd'));
    assert.equal(words.find(w => w.w === q.word).def, q.def);
  }
  assert.deepEqual(meaningQuiz(words.slice(0, 3)), [], 'fewer than 4 words: no quiz');
});

test('every School Study List word has a meaning (Learn words works offline)', () => {
  for (const l of BUILTIN_LISTS.filter(x => x.id.endsWith('-study'))) {
    for (const w of l.words) {
      assert.ok(w.def && w.def.length > 4, `${l.id}: ${w.w} has a meaning`);
      assert.ok(!new RegExp(`\\b${w.w}\\b`, 'i').test(w.def), `${w.w}: the meaning does not use the word`);
    }
  }
});

test('Champions lists load their meanings: nearly every word, none uses its own word, no stray keys', async () => {
  const { loadMeanings, meaningsReady } = await import('../js/spelling/words.js');
  for (const [id, file] of [['woc24-one-champions', 'champOne'], ['woc24-two-champions', 'champTwo'], ['woc24-three-champions', 'champThree']]) {
    const l = BUILTIN_LISTS.find(x => x.id === id);
    assert.ok(!meaningsReady(l) || l.words.every(w => w.def), `${id} loads lazily`);
    await loadMeanings(l);
    assert.ok(meaningsReady(l));
    const have = l.words.filter(w => w.def).length;
    assert.ok(have / l.words.length > 0.9, `${id}: ${have} of ${l.words.length} have meanings`);
    for (const w of l.words.filter(x => x.def)) assert.ok(!new RegExp(`\\b${w.w}\\b`, 'i').test(w.def), `${w.w}: the meaning does not use the word`);
    const words = new Set(l.words.map(w => w.w));
    const meanings = (await import(`../js/spelling/${file}.js`)).default;
    for (const k of Object.keys(meanings)) assert.ok(words.has(k), `${file}: "${k}" is not in ${id}`);
  }
});

test('every School Study List word has an example sentence that uses it', () => {
  for (const l of BUILTIN_LISTS.filter(x => x.id.endsWith('-study'))) {
    for (const w of l.words) assert.ok(w.sent && w.sent.toLowerCase().includes(w.w.toLowerCase()), `${l.id}: ${w.w} sentence`);
  }
});

test('meaning quiz: missed words come first, and "only" asks just those', async () => {
  const { meaningQuiz } = await import('../js/spelling/logic.js');
  const words = 'sky hug nest vase tide park bike rude'.split(' ').map(w => ({ w, def: `meaning of ${w.length}${w}`.replace(w, '') }));
  const qs = meaningQuiz(words, seeded(2), 5, { first: ['rude', 'Tide'] });
  assert.deepEqual(new Set(qs.slice(0, 2).map(q => q.word)), new Set(['rude', 'tide']));
  assert.equal(qs.length, 5);
  const only = meaningQuiz(words, seeded(2), 10, { first: ['rude'], only: true });
  assert.deepEqual(only.map(q => q.word), ['rude']);
  assert.equal(only[0].choices.length, 4, 'wrong choices still come from all the words');
});

test('Scratch Studio: every block picture draws, and every block category is taught', async () => {
  const { SCRATCH_UNITS, SCRATCH_SECTIONS } = await import('../js/scratch/content.js');
  const { script, CATEGORIES } = await import('../js/scratch/blocks.js');
  const used = new Set();
  const all = SCRATCH_UNITS.flatMap(u => u.lessons.map(l => l.body)).join('');
  for (const u of SCRATCH_UNITS) {
    assert.ok(SCRATCH_SECTIONS.some(s => s.id === u.section), `${u.id}: section`);
    for (const q of u.questions.filter(x => x.blocks)) {
      assert.ok(Array.isArray(q.blocks) && q.blocks.length, `${u.id}: "${q.q}" blocks`);
      assert.doesNotThrow(() => script(q.blocks), `${u.id}: "${q.q}"`);
      q.blocks.forEach(l => used.add(l.trim().split(' ')[0]));
    }
  }
  for (const cat of Object.keys(CATEGORIES)) assert.ok(all.includes(`sb-${cat}`) || used.has(cat), `no lesson shows ${cat} blocks`);
  assert.throws(() => script(['motion move (10 steps']), /unclosed/);
  assert.throws(() => script(['wiggle move (10) steps']), /unknown block category/);
  assert.throws(() => script(['motion move (10) steps', '  motion turn right (15) degrees']), /C-blocks/);
  const html = script(['control if <touching [edge v]? :: sensing> then', '  motion move (10) steps', 'control else', '  looks say [Hi]']);
  assert.match(html, /sb-bool sb-sensing/);
  assert.match(html, /sb-drop">edge ▾/);
  assert.match(html, /sb-else/);
});

test('Champions words with a meaning have an example sentence that uses the word', async () => {
  const { loadMeanings } = await import('../js/spelling/words.js');
  for (const id of ['woc24-one-champions', 'woc24-two-champions', 'woc24-three-champions']) {
    const l = BUILTIN_LISTS.find(x => x.id === id);
    await loadMeanings(l);
    for (const w of l.words.filter(x => x.def)) assert.ok(w.sent && w.sent.toLowerCase().includes(w.w.toLowerCase()), `${id} ${w.w}: ${w.sent}`);
  }
  for (const [file, id] of [['champTwoSentences', 'woc24-two-champions'], ['champThreeSentences', 'woc24-three-champions'], ['champOneSentences', 'woc24-one-champions']]) {
    const words = new Set(BUILTIN_LISTS.find(x => x.id === id).words.map(w => w.w));
    for (const k of Object.keys((await import(`../js/spelling/${file}.js`)).default)) assert.ok(words.has(k), `${file}: "${k}" is not in ${id}`);
  }
});

test('every Scratch Studio section ends with a "Make it in Scratch" challenge whose blocks draw', async () => {
  const { SCRATCH_SECTIONS } = await import('../js/scratch/content.js');
  const { block } = await import('../js/scratch/blocks.js');
  for (const s of SCRATCH_SECTIONS) {
    const c = s.challenge;
    assert.ok(c && c.title && c.goal.length > 20 && c.hint.length > 20 && c.blocks.length >= 2, `${s.id}: challenge`);
    for (const l of c.blocks) {
      const m = /^(\w+) (.*)$/.exec(l);
      assert.doesNotThrow(() => block(m[1], m[2]), `${s.id}: "${l}"`);
    }
  }
});

test('Scratch project links: only scratch.mit.edu projects, cleaned', async () => {
  const { scratchLink } = await import('../js/scratch/blocks.js');
  assert.equal(scratchLink('https://scratch.mit.edu/projects/123456'), 'https://scratch.mit.edu/projects/123456/');
  assert.equal(scratchLink(' scratch.mit.edu/projects/42/editor'), 'https://scratch.mit.edu/projects/42/');
  assert.equal(scratchLink('https://scratch.mit.edu/projects/42/remixes'), null);
  assert.equal(scratchLink('https://evil.example/scratch.mit.edu/projects/1'), null);
  assert.equal(scratchLink('javascript:alert(1)'), null);
  assert.equal(scratchLink('www.scratch.mit.edu/projects/7/#player'), 'https://scratch.mit.edu/projects/7/');
  assert.equal(scratchLink(''), null);
});

test('"Watch first" shows 2 solved examples per unit, kept out of the Warm-up and Quiz when the unit has enough questions', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const { watchFirst } = await import('../js/lessons/examples.js');
  const rng = seeded(11);
  for (const subj of SUBJECTS) {
    for (const u of subj.units) {
      const ex = watchFirst(u);
      assert.equal(ex.length, 2, `${u.id}: 2 examples`);
      assert.deepEqual(watchFirst(u).map(x => x.idx), ex.map(x => x.idx), `${u.id}: the same examples every visit`);
      for (const x of ex) {
        assert.ok(x.prompt && x.answer && !u.questions[x.idx].p, `${u.id}: a short solved example`);
        if (x.t === 'mc') assert.ok(x.choices.includes(x.answer), `${u.id}: the answer is one of the choices`);
      }
      if (new Set(u.questions.map(q => q.t)).size > 1) assert.notEqual(ex[0].t, ex[1].t, `${u.id}: two kinds of question`);
      for (const tier of [1, 2]) {
        const items = quizItems(u, tier, rng);
        if (u.questions.length - 2 >= LESSON_TIERS[tier - 1].count) assert.ok(items.every(it => !ex.some(x => x.idx === it.idx)), `${u.id} ★${tier} repeats a Watch first example`);
      }
    }
  }
});

test('Sharp Eye and Eagle Eye trophies count lessons with every Watch first example guessed right', async () => {
  const { ACHIEVEMENTS } = await import('../js/shared/achievements.js');
  const a = id => ACHIEVEMENTS.find(x => x.id === id);
  const p = n => ({ stats: { sharpEye: n } });
  assert.ok(!a('sharp-eye').test(p(4)) && a('sharp-eye').test(p(5)));
  assert.ok(!a('eagle-eye').test(p(24)) && a('eagle-eye').test(p(25)));
  assert.ok(!a('sharp-eye').test({ stats: {} }), 'an old profile without the count does not unlock it');
});

test('count trophies report progress toward their goal, capped at the goal', async () => {
  const { ACHIEVEMENTS } = await import('../js/shared/achievements.js');
  const a = id => ACHIEVEMENTS.find(x => x.id === id);
  assert.deepEqual(a('sharp-eye').progress({ stats: { sharpEye: 3 } }), [3, 5]);
  assert.deepEqual(a('sharp-eye').progress({ stats: { sharpEye: 9 } }), [5, 5]);
  assert.deepEqual(a('eagle-eye').progress({ stats: {} }), [0, 25]);
  for (const x of ACHIEVEMENTS.filter(x => x.progress)) {
    const [have, goal] = x.progress({ stats: {}, streak: {}, math: { skills: {} }, english: { units: {} }, spelling: { cards: {} } });
    assert.ok(have === 0 && goal > 0, `${x.id} progress on a new profile`);
  }
});

test('the home nudge picks the started count trophy closest to unlocking', async () => {
  const { nextTrophy } = await import('../js/shared/achievements.js');
  const base = { achievements: {}, stats: {}, streak: { best: 6 }, math: { skills: {} }, english: { units: {} }, spelling: { cards: {} } };
  assert.equal(nextTrophy(base), null, 'nothing started: no nudge (streaks never nudge)');
  const p = { ...base, stats: { sharpEye: 3, answered: 350 } };
  assert.equal(nextTrophy(p).a.id, 'answers-500', '350/500 beats 3/5');
  p.stats.sharpEye = 4;
  assert.deepEqual([nextTrophy(p).a.id, nextTrophy(p).have, nextTrophy(p).goal], ['sharp-eye', 4, 5]);
  p.achievements = { 'sharp-eye': 1 };
  assert.equal(nextTrophy(p).a.id, 'answers-500', 'an unlocked trophy is skipped');
});

test('a trophy is "near" in its last fifth (at least the last 1)', async () => {
  const { nearTrophy } = await import('../js/shared/achievements.js');
  const base = { achievements: {}, stats: {}, streak: {}, math: { skills: {} }, english: { units: {} }, spelling: { cards: {} } };
  assert.equal(nearTrophy({ ...base, stats: { sharpEye: 3 } }), null, '3 of 5 is not near yet');
  assert.equal(nearTrophy({ ...base, stats: { sharpEye: 4 } }).a.id, 'sharp-eye', '4 of 5 is near');
  assert.equal(nearTrophy({ ...base, stats: { answered: 399 } }), null, '399 of 500 is not near');
  assert.equal(nearTrophy({ ...base, stats: { answered: 400 } }).a.id, 'answers-500', '400 of 500 is near');
});

test('Spelling Patterns: every unit has 10+ questions, and every lit-up letter team is inside its word', () => {
  const units = ENGLISH_UNITS.filter(u => u.section === 'patterns');
  assert.ok(units.length >= 19);
  for (const u of units) {
    assert.ok(u.questions.length >= 10, `${u.id}: 10+ questions keep Watch first out of the quizzes`);
    for (const l of u.lessons) {
      const tiles = [...l.body.matchAll(/<b class="team-word" data-team="([^"]+)" data-sound="([a-z]+)">([^<]+)<\/b>/g)];
      const moving = (l.body.match(/class="(me|wc) anim"/g) || []).length; // animated magic e and word + ending
      assert.ok(tiles.length + moving >= 2, `${u.id} "${l.title}": shows lit-up or animated example words`);
      assert.equal(tiles.length, (l.body.match(/team-word/g) || []).length, `${u.id} "${l.title}": every lit-up word names its sound`);
      for (const [, team, , word] of tiles) assert.ok(word.toLowerCase().includes(team), `${u.id}: "${team}" is in "${word}"`);
    }
  }
});

test('lesson card bodies are template strings, so an apostrophe in the text can never end the string', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['english', 'science', 'coding', 'scratch']) {
    const src = readFileSync(new URL(`../js/${f}/content.js`, import.meta.url), 'utf8');
    const cards = src.split('\n').filter(l => /^\s*L\(/.test(l));
    assert.ok(cards.length > 10, f);
    for (const l of cards) assert.match(l, /^\s*L\(('(\\.|[^'\\])*'|"(\\.|[^"\\])*"), `/, `${f}: use a template string for the card body: ${l.trim().slice(0, 60)}`);
  }
});

test('WC shows each word + ending, and the finished word reads right', async () => {
  const { WC } = await import('../js/english/content.js');
  const read = html => html.replace(/^.*?→ /, '').replace(/<s class="wc-drop" aria-hidden="true">[^<]*<\/s>/g, '').replace(/<[^>]+>/g, '');
  for (const [b, x, w] of [['make', 'ing', 'making'], ['hope', 'ed', 'hoped'], ['hop', 'ing', 'hopping'], ['baby', 'es', 'babies'], ['knife', 's', 'knives'], ['help', 'ful', 'helpful']]) {
    assert.equal(read(WC(b, x, w)), w, `${b} + ${x}`);
  }
  assert.match(WC('hope', 'ed', 'hoped'), /<s class="wc-drop" aria-hidden="true">e<\/s>/, 'hope + ed drops the e');
  assert.match(WC('hop', 'ing', 'hopping'), /<b class="wc-add">p<\/b>/, 'hop + ing adds a p');
  assert.throws(() => WC('cat', 'ing', 'cats'));
});

test('every lesson unit has at least one tip or trick for the guide to say', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  for (const subj of SUBJECTS) for (const u of subj.units) {
    assert.ok(u.lessons.some(l => /class="tip"/.test(l.body)), `${subj.id}/${u.id} has no tip`);
  }
});

test('units kids meet first have 12 questions, and the units where Quiz and Expert are the same only get fewer', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const units = SUBJECTS.flatMap(s => s.units);
  for (const [subject, section] of [['english', 'basics'], ['scratch', 'start']]) {
    for (const u of SUBJECTS.find(s => s.id === subject).units.filter(x => x.section === section)) assert.ok(u.questions.length >= 12, `${u.id}: ${u.questions.length} questions`);
  }
  const same = units.filter(u => u.questions.length <= LESSON_TIERS[1].count).map(u => u.id);
  assert.ok(same.length <= 49, `${same.length} units ask the same questions in Quiz and Expert (was 49): give new units at least 12`);
});
