import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, UNITS, skillById, checkAnswer, diagnose, guidedPlan, countCarries, countBorrows, borrowsAcrossZero, makeAdd, makeSub, makeMul, addSolution, subSolution, dls, TABLES, weakTables, genMulFacts } from '../js/math/skills.js';
import { seeded } from '../js/shared/util.js';
import { TIERS, genAt, freshProblems, sumKey } from '../js/math/tiers.js';
import { currentTier, passed, needToPass } from '../js/shared/mastery.js';

const rng = seeded(42);

test('every skill and every star tier generates valid problems', () => {
  for (const s of SKILLS) {
    const gens = [s.gen, ...[1, 2, 3].map(t => r => genAt(s, t, r))];
    for (let i = 0; i < 600; i++) {
      const p = gens[i % 4](rng);
      assert.ok(['column', 'input', 'choice', 'division', 'fraction'].includes(p.kind), s.id);
      assert.ok(Array.isArray(p.steps) && p.steps.length > 0, `${s.id} has steps`);
      if (p.kind === 'choice') {
        assert.ok(p.choices.includes(p.answer), `${s.id} answer in choices`);
        assert.equal(new Set(p.choices).size, p.choices.length, `${s.id} unique choices`);
        if (p.fracChoices) {
          const v = c => c.split('/').reduce((x, y) => x / y);
          assert.equal(p.choices.filter(c => Math.abs(v(c) - v(p.answer)) < 1e-9).length, 1, `${s.id} only one equivalent choice: ${p.choices}`);
        }
      }
      if (p.kind === 'column') {
        assert.ok(String(p.answer).length <= p.cells, `${s.id} answer fits cells`);
        const expected = { '+': p.a + p.b, '−': p.a - p.b, '×': p.a * p.b }[p.op];
        assert.equal(p.answer, expected);
        assert.ok(checkAnswer(p, String(p.answer)));
      }
      if (p.kind === 'division') {
        assert.equal(p.q * p.b + p.r, p.a);
        assert.ok(p.r < p.b);
        assert.ok(checkAnswer(p, { q: String(p.q), r: p.r ? String(p.r) : '' }));
      }
      if (p.kind === 'input') {
        assert.ok(checkAnswer(p, p.answerText?.replace('%', '') ?? String(p.answer)), `${s.id} accepts its own answer`);
        assert.ok(!checkAnswer(p, String(Number(p.answer) + 1)), `${s.id} rejects wrong`);
      }
      if (p.kind === 'fraction') assert.ok(checkAnswer(p, { n: String(p.answer.n), d: String(p.answer.d) }));
    }
  }
});

test('skill constraints hold', () => {
  for (let i = 0; i < 300; i++) {
    let p = skillById('add-2d-nc').gen(rng);
    assert.equal(countCarries(p.a, p.b), 0);
    p = skillById('add-3d-c2').gen(rng);
    assert.ok(countCarries(p.a, p.b) >= 2);
    p = skillById('sub-2d-b').gen(rng);
    assert.equal(countBorrows(p.a, p.b), 1);
    p = skillById('sub-3d-b2').gen(rng);
    assert.equal(countBorrows(p.a, p.b), 2);
    assert.ok(!borrowsAcrossZero(p.a, p.b));
    p = skillById('sub-3d-bz').gen(rng);
    assert.ok(borrowsAcrossZero(p.a, p.b), `${p.a}-${p.b}`);
    assert.ok(p.a > p.b);
  }
});

test('requires reference real skills and units', () => {
  for (const s of SKILLS) {
    assert.ok(UNITS.some(u => u.id === s.unit), s.id);
    for (const r of s.requires) assert.ok(skillById(r), `${s.id} requires ${r}`);
  }
});

test('addition carries and steps', () => {
  const { carries, steps } = addSolution(987, 365);
  assert.deepEqual(carries, [0, 1, 1, 1]);
  assert.equal(steps.length, 4);
  assert.match(steps[0], /Ones: 7 \+ 5 = 12\. Write 2 and carry 1/);
});

test('subtraction borrowing across zeros', () => {
  const s = subSolution(403, 178);
  assert.deepEqual(s.newTop, [13, 9, 3]);
  assert.match(s.steps[0], /tens digit is 0/);
  const s2 = subSolution(5000, 1);
  assert.deepEqual(s2.newTop, [10, 9, 9, 4]);
});

test('diagnose typed mistakes: wrong sign, zeros, off by one', () => {
  const r = seeded(3);
  const add = genAt(skillById('basic-add'), 3, r), [a, b] = add.nums;
  if (a !== b) assert.equal(diagnose(add, String(a - b))?.tag, a - b === add.answer - 1 || a - b === add.answer + 1 ? 'off-by-one' : 'wrong-sign');
  const sub = genAt(skillById('basic-sub'), 2, r);
  assert.equal(diagnose(sub, String(sub.nums[0] + sub.nums[1])).tag, 'wrong-sign');
  assert.equal(diagnose(sub, String(sub.answer + 1)).tag, 'off-by-one');
  const big = genAt(skillById('big-muldiv'), 1, r);
  assert.equal(diagnose(big, String(big.answer / 1000)).tag, 'zeros');
  assert.equal(diagnose(big, `${big.answer / 1e6}M`), null, '5M is right, not a mistake');
});

test('diagnose classic misconceptions', () => {
  assert.equal(diagnose(makeAdd(58, 67), '115').tag, 'forgot-carry');
  assert.equal(diagnose(makeSub(52, 27), '35').tag, 'flip-subtract');
  assert.equal(diagnose(makeSub(543, 278), '375').tag, 'forgot-decrement');
  assert.equal(diagnose(makeMul(47, 6), '242').tag, 'forgot-carry');
  assert.equal(diagnose(makeMul(34, 27), String(34 * 7 + 34 * 2)).tag, 'forgot-zero');
  assert.equal(diagnose(makeAdd(58, 67), '125'), null);
});

test('guided plan reproduces the answer', () => {
  for (let i = 0; i < 300; i++) {
    for (const id of ['add-3d-c2', 'sub-3d-bz', 'sub-3d-b2', 'add-2d-c']) {
      const p = skillById(id).gen(rng);
      const written = [];
      for (const st of guidedPlan(p)) if (st.write !== undefined) written[st.col] = st.write;
      const got = Number(written.map(d => d ?? 0).reverse().join(''));
      assert.equal(got, p.answer, `${id} ${p.a}${p.op}${p.b}`);
    }
  }
});

test('answer checking edge cases', () => {
  const dec = { kind: 'input', answerType: 'decimal', answer: 3.75 };
  assert.ok(checkAnswer(dec, '3.75'));
  assert.ok(checkAnswer(dec, '3.750'));
  assert.ok(!checkAnswer(dec, '3.7'));
  assert.ok(!checkAnswer(dec, 'abc'));
  const fr = { kind: 'fraction', answer: { n: 4, d: 8 } };
  assert.ok(checkAnswer(fr, { n: '1', d: '2' }));
  assert.ok(!checkAnswer(fr, { n: '1', d: '0' }));
  const int = { kind: 'input', answer: 1200 };
  assert.ok(checkAnswer(int, '1,200'));
  assert.ok(!checkAnswer(int, '12.00'));
  const div = { kind: 'division', q: 9, r: 2 };
  assert.ok(checkAnswer(div, { q: '9', r: '2' }));
  assert.ok(!checkAnswer(div, { q: '9', r: '' }));
  assert.deepEqual(dls(305), [5, 0, 3]);
});

test('speed challenge scoring', async () => {
  const { pointsFor, multiplier, coinsFor } = await import('../js/math/scoring.js');
  assert.equal(multiplier(1), 1);
  assert.equal(multiplier(5), 2);
  assert.equal(multiplier(10), 3);
  assert.equal(multiplier(99), 4);
  assert.deepEqual(pointsFor({ tier: 1, seconds: 2, kind: 'input', streak: 1 }), { points: 15, quick: true });
  assert.deepEqual(pointsFor({ tier: 3, seconds: 6, kind: 'column', streak: 5 }), { points: 70, quick: true });
  assert.deepEqual(pointsFor({ tier: 2, seconds: 9, kind: 'column', streak: 0 }), { points: 20, quick: false });
  assert.equal(coinsFor(410), 21);
});

test('star tiers generate exactly the shape each tier promises', () => {
  const rng = seeded(7);
  const sample = (id, t, n = 60) => Array.from({ length: n }, () => genAt(skillById(id), t, rng));
  const carryCols = p => p.carries.map((c, i) => (c ? i - 1 : null)).filter(x => x != null);
  const expectAdd = { 'add-2d-nc': [0, 0, 0], 'add-2d-c': [1, 1, 2], 'add-3d-nc': [0, 0, 0], 'add-3d-c1': [1, 1, 1], 'add-3d-c2': [2, 2, 3] };
  for (const [id, carries] of Object.entries(expectAdd)) {
    carries.forEach((c, k) => sample(id, k + 1).forEach(p => assert.equal(countCarries(p.a, p.b), c, `${id} ★${k + 1}: ${p.a}+${p.b}`)));
  }
  assert.ok(sample('add-3d-c1', 1).every(p => carryCols(p).join() === '0'), 'carry from the ones');
  assert.ok(sample('add-3d-c1', 2).every(p => carryCols(p).join() === '1'), 'carry from the tens');
  assert.ok(sample('add-3d-c1', 3).every(p => p.answer >= 1000), 'carry into the thousands');
  assert.ok(sample('add-3d-c2', 1).every(p => p.answer < 1000) && sample('add-3d-c2', 2).every(p => p.answer >= 1000));
  assert.ok(sample('add-2d-nc', 1).every(p => p.b < 10) && sample('sub-2d-b', 1).every(p => p.b < 10), '★ uses a 1-digit number');
  assert.ok(sample('add-4d', 3).every(p => countCarries(p.a, p.b) >= 3));
  [0, 1].forEach(b => assert.ok(sample('sub-2d-nb', 2).concat(sample('sub-2d-b', 2)).some(p => countBorrows(p.a, p.b) === b)));
  assert.ok(sample('sub-2d-b', 3).every(p => p.a % 10 === 0 && countBorrows(p.a, p.b) === 1), 'borrow from a zero');
  assert.ok(sample('sub-3d-b2', 3).every(p => countBorrows(p.a, p.b) === 2 && p.answer < 100));
  for (const t of [1, 2, 3]) assert.ok(sample('sub-3d-bz', t).every(p => borrowsAcrossZero(p.a, p.b)), `across zero ★${t}`);
  assert.ok(sample('mul-facts', 1).every(p => /\b(2|5|10)\b/.test(p.prompt)), '2s, 5s and 10s');
  for (const n of TABLES) {
    const id = `mul-${n}s`, nums = p => p.prompt.replace(/<[^>]+>/g, ' ').match(/\d+/g).map(Number);
    assert.ok(sample(id, 1).every(p => p.prompt.includes(`>${n} × `) && p.answer % n === 0 && p.answer <= 10 * n), `${id} ★ is the table in order`);
    assert.ok(sample(id, 2).every(p => nums(p).includes(n) && !p.prompt.includes('qbox')), `${id} ★★ multiplies by ${n}`);
    if (n === 10) assert.ok(sample(id, 2).every(p => p.answer >= 110), '★★ 2-digit numbers × 10');
    assert.ok(sample(id, 3).some(p => p.prompt.includes('qbox')) && sample(id, 3).some(p => /Each/.test(p.prompt)), `${id} ★★★ missing numbers and stories`);
  }
  assert.ok(sample('mul-3x1', 3).every(p => Math.floor(p.a / 10) % 10 === 0 && p.b >= 6), 'zero in the middle');
  assert.ok(sample('div-3x1', 1).every(p => p.r === 0) && sample('div-3x1', 3).every(p => String(p.q).includes('0')));
  assert.ok(sample('div-3x2', 3).every(p => p.b >= 26));
  assert.ok(sample('num-place', 3).every(p => /\d{2,3},\d{3}/.test(p.prompt.replace(/<[^>]+>/g, ''))), 'up to 6 digits');
  assert.ok(sample('word-add-sub', 1).every(p => p.answer < 200) && sample('word-add-sub', 3).every(p => p.answer >= 100));
  for (const s of SKILLS) assert.equal(TIERS[s.id].length, 3, s.id);
});

test('star tier rules', () => {
  assert.equal(currentTier(0), 1);
  assert.equal(currentTier(2), 3);
  assert.equal(currentTier(3), 3, 'stays on ★★★ once everything is passed');
  assert.equal(currentTier(undefined), 1);
  assert.equal(needToPass(10), 8);
  assert.equal(needToPass(6), 5);
  assert.ok(passed(8, 10) && !passed(7, 10) && !passed(0, 0));
});

test('math basics tiers', () => {
  const rng = seeded(11);
  const sample = (id, t, n = 80) => Array.from({ length: n }, () => genAt(skillById(id), t, rng));
  const nums = p => p.prompt.replace(/<[^>]+>/g, ' ').match(/\d+/g).map(Number);
  assert.ok(sample('basic-count', 1).every(p => p.answer >= 3 && p.answer <= 10 && (p.prompt.match(/\p{Extended_Pictographic}/gu) || []).length === p.answer), 'count the pictures');
  assert.ok(sample('basic-add', 1).every(p => p.answer <= 5) && sample('basic-add', 2).every(p => p.answer <= 10));
  assert.ok(sample('basic-add', 3).every(p => p.answer > 10 && p.answer <= 18 && nums(p).every(n => n <= 9 || n === p.answer)), 'two 1-digit numbers crossing 10');
  assert.ok(sample('basic-sub', 3).every(p => { const [a, b] = nums(p); return a > 10 && a - b < 10 && b <= 9; }), 'subtract across 10');
  for (const [t, whole] of [[1, 5], [2, 10], [3, 20]]) assert.ok(sample('basic-bonds', t).every(p => nums(p).includes(whole) && p.answer > 0 && p.answer < whole));
  assert.ok(sample('basic-skip', 1).every(p => /by <b>2s/.test(p.prompt)) && sample('basic-skip', 3).every(p => /by <b>[34]s/.test(p.prompt)));
  assert.equal(UNITS[0].id, 'basic', 'basics come first on the map');
});

test('every skill is playable; reached skills follow the suggested path', async () => {
  const { isReached } = await import('../js/math/skills.js');
  const p = { math: { skills: {} } };
  assert.ok(isReached(skillById('basic-count'), p), 'no prerequisites');
  assert.ok(!isReached(skillById('basic-add'), p));
  p.math.skills['basic-count'] = { stars: 2 };
  assert.ok(isReached(skillById('basic-add'), p), '★★ on the prerequisite');
  assert.ok(!isReached(skillById('div-3x2'), p));
  p.math.skills['div-3x2'] = { attempts: 1, stars: 0 };
  assert.ok(isReached(skillById('div-3x2'), p), 'a skill the player jumped to counts as reached');
});

test('big numbers, big percents and algebra tiers', async () => {
  const S = await import('../js/math/skills.js');
  const { parseBigNumber, bigWords } = S;
  for (const [s, v] of [['6000000', 6e6], ['6,000,000', 6e6], ['6M', 6e6], ['6 million', 6e6], ['2.5 million', 2.5e6], ['300k', 3e5], ['56 billion', 56e9], ['6T', 6e12], ['abc', null], ['6 apples', null]]) assert.equal(parseBigNumber(s), v, s);
  assert.equal(bigWords(2.5e6), '2.5 million');
  assert.equal(bigWords(4750000), '4.75 million');
  assert.equal(bigWords(300000), '300,000');
  const rng = seeded(21);
  const sample = (id, t, n = 80) => Array.from({ length: n }, () => genAt(skillById(id), t, rng));
  const nums = p => p.prompt.replace(/<[^>]+>/g, ' ').replace(/,/g, '').match(/\d+(\.\d+)?/g).map(Number);
  for (const p of sample('pct-big', 2)) { const [pc, N] = nums(p); assert.ok([20, 25, 5].includes(pc) && N >= 200 && p.answer === (pc * N) / 100); }
  assert.ok(sample('pct-big', 3).every(p => nums(p)[1] >= 1000 && Number.isInteger(p.answer)));
  assert.ok(sample('big-addsub', 1).every(p => p.answer % 1e6 === 0 && checkAnswer(p, `${p.answer / 1e6}M`)), 'accepts 5M');
  const zeros = sample('big-muldiv', 3);
  assert.ok(zeros.every(p => p.kind === 'choice' && /million|trillion|billion/.test(p.answer) && new Set(p.choices).size === 4 && p.choices.includes(p.answer)));
  const plain = p => p.prompt.replace(/<span class="q-hint[^]*$/, '').replace(/<[^>]+>/g, '');
  assert.ok(zeros.some(p => /\dM × \d+M/.test(plain(p)) && p.answer.endsWith('trillion')), '3M × 2M is trillions');
  assert.ok(zeros.some(p => /\dK × \d+K/.test(plain(p)) && p.answer.endsWith('million')), '3K × 5K is millions');
  assert.ok(zeros.some(p => /\dM × \d+K|\dK × \d+M/.test(plain(p)) && p.answer.endsWith('billion')), '3M × 5K is billions');
  // big × and ÷ use K / M symbols, never long digit strings
  for (const t of [1, 2]) assert.ok(sample('big-muldiv', t).every(p => /\d(K|M)\b/.test(plain(p)) && !/\d,\d{3}/.test(plain(p))), `big-muldiv ★${t} uses K/M`);
  assert.equal(S.shortBig(3000), '3K');
  assert.equal(S.shortBig(2.5e6), '2.5M');
  assert.equal(S.shortBig(12e6), '12M');
  assert.ok(sample('big-read', 3).every(p => p.answer >= 1000));
  assert.ok(sample('big-pct', 3).every(p => p.answer >= 100000 && Number.isInteger(p.answer)));
  // every algebra answer really solves its equation
  for (const p of sample('alg-one', 3).concat(sample('alg-two', 3), sample('alg-two', 2))) {
    const eq = p.prompt.replace(/<[^>]+>/g, '').replace('Solve: ', '').replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    const [lhs, rhs] = eq.split('=');
    assert.equal(Function('x', `return ${lhs}`)(p.answer), Number(rhs), eq);
  }
  assert.ok(sample('alg-rule', 3).every(p => p.prompt.includes('io-table') && Number.isInteger(p.answer)));
});

test('+ and − are written one number below the other, decimal points lined up', async () => {
  const { stacked } = await import('../js/math/skills.js');
  const r = seeded(5);
  for (const [id, t] of [['basic-add', 1], ['basic-add', 3], ['basic-sub', 3], ['dec-add', 1], ['dec-add', 3], ['big-addsub', 1], ['big-addsub', 2], ['big-addsub', 3]]) {
    for (let i = 0; i < 40; i++) {
      const p = genAt(skillById(id), t, r);
      assert.ok(p.prompt.includes('class="stack-sum"'), `${id}★${t} is stacked`);
      assert.ok(!/\d\s*[+−]\s*\d[^]*= \?/.test(p.prompt.replace(/<[^>]+>/g, '')), `${id}★${t} is not inline`);
    }
  }
  // 3.5 + 12.25: 3.5 gets a hidden 0 so the points line up
  const html = stacked('3.5', '12.25', '+');
  assert.match(html, /3\.5<span class="ghost">0<\/span>/);
  assert.match(stacked(47, 8, '+', 55), /sa">55</);
});

test('a wrong answer comes with two different worked examples of the same tier', async () => {
  const { workedExamples, solvedPrompt, givenText } = await import('../js/math/examples.js');
  const r = seeded(9);
  for (const s of SKILLS) {
    for (const t of [1, 2, 3]) {
      const pr = genAt(s, t, r);
      const exs = workedExamples(s, t, pr, r);
      assert.equal(exs.length, 2, `${s.id}★${t} has 2 examples`);
      assert.notEqual(exs[0].html + exs[0].answer, exs[1].html + exs[1].answer, `${s.id}★${t} examples differ`);
      for (const ex of exs) assert.ok(ex.steps.length && ex.answer, `${s.id}★${t} example is worked`);
    }
  }
  const col = makeAdd(47, 38);
  assert.ok(solvedPrompt(col).html.includes('>85<'));
  assert.equal(givenText({ kind: 'division' }, { q: '12', r: '3' }), '12 R 3');
  assert.equal(givenText({ kind: 'fraction' }, { n: '3', d: '4' }), '3/4');
});

test('grade paths: every skill has a grade; the grade moves suggestions and reach', async () => {
  const { SKILL_GRADE, gradeOf, gradeName } = await import('../js/math/grades.js');
  const { isReached, suggestedSkill } = await import('../js/math/skills.js');
  for (const s of SKILLS) assert.ok(SKILL_GRADE[s.id] >= 1 && SKILL_GRADE[s.id] <= 8, `${s.id} has a grade`);
  assert.equal(Object.keys(SKILL_GRADE).length, SKILLS.length, 'no stale grade entries');
  assert.equal(gradeName(3), '3rd grade');
  const kid = grade => ({ math: { skills: {} }, settings: { grade } });
  const add = SKILLS.filter(s => s.unit === 'add');
  assert.equal(suggestedSkill(add, kid(0)), undefined, 'no grade: Addition waits for Math Basics');
  const k0 = kid(0);
  k0.math.skills['basic-add'] = { stars: 2 };
  assert.equal(suggestedSkill(add, k0).id, 'add-2d-nc', 'no grade: start at the beginning');
  assert.equal(gradeOf(suggestedSkill(add, kid(4))), 3, '4th grade: start at the 3rd grade skills, not the 1st grade ones');
  assert.equal(suggestedSkill(SKILLS.filter(s => s.unit === 'basic'), kid(5)), undefined, '5th grade: no ✨ in Math Basics');
  assert.ok(isReached(skillById('mul-2x2'), kid(4)) && !isReached(skillById('mul-2x2'), kid(0)));
  assert.ok(!isReached(skillById('geo-pythag'), kid(4)));
  const started = kid(5);
  started.math.skills['basic-add'] = { attempts: 3, stars: 0 };
  assert.equal(suggestedSkill(SKILLS.filter(s => s.unit === 'basic'), started).id, 'basic-add', 'a started skill below grade is still suggested');
});

test('walk-through: each step is split at the result after its last "="', async () => {
  const { stepBlank, sameNumber } = await import('../js/math/walk.js');
  assert.deepEqual(stepBlank('Multiply the front digits: 4 × 3 = 12.'), { before: 'Multiply the front digits: 4 × 3 = ', expect: '12', after: '.' });
  assert.equal(stepBlank('Miles ÷ hours = 120 ÷ 4 = 30.').expect, '30');
  assert.equal(stepBlank('6 − 20 = −14, so it is negative.').expect, '−14');
  assert.equal(stepBlank('So 1,200 people came = 1,200.').expect, '1,200');
  assert.equal(stepBlank('Start at the bigger number.'), null);
  const { givenNumbers } = await import('../js/math/walk.js');
  const cmp = { prompt: 'Which number is <b>bigger</b>?', choices: ['51', '44'] };
  assert.equal(stepBlank('Look at the tens first: 51 has 5 tens and 44 has 4 tens.', givenNumbers(cmp)).expect, '4', 'no "=": the last number not in the problem');
  assert.equal(stepBlank('Both 51 and 44 are 2-digit numbers.', givenNumbers(cmp)), null, 'only problem numbers and tiny counts: nothing to ask');
  assert.ok(givenNumbers({ prompt: 'Is <b>14</b> a solution of <span>x < 12</span>?' }).has(12), 'a raw < is not a tag');
  assert.deepEqual(stepBlank('Count the shaded parts: [[3]] are shaded, out of [[4]].'), { before: 'Count the shaded parts: ', expect: '3', after: ' are shaded, out of 4.' }, 'a [[mark]] picks what to ask');
  const fr = genAt(skillById('frac-id'), 1, seeded(1));
  assert.ok(fr.walkSteps.some(st => st.includes('[[')) && fr.steps.every(st => !st.includes('[[')), 'shown steps never contain [[marks]]');
  assert.ok(sameNumber('1200', '1,200') && sameNumber('-5', '−5') && sameNumber('2.5', '$2.50') && !sameNumber('', '0') && !sameNumber('13', '12'));
  // Every step of every tier renders as plain text (no HTML), so the walk-through can show it.
  const r = seeded(12);
  for (const s of SKILLS) for (const t of [1, 2, 3]) for (const st of genAt(s, t, r).steps) assert.ok(!/<[a-z/]/i.test(st), `${s.id}★${t}: ${st}`);
});

test('transversal drawing: angle names match the angle values', async () => {
  const { angleRelation, ACUTE_ANGLES, transversal } = await import('../js/math/geoviz.js');
  const val = k => (ACUTE_ANGLES.includes(k) ? 50 : 130);
  for (let a = 1; a <= 8; a++) {
    for (let b = a + 1; b <= 8; b++) {
      const rel = angleRelation(a, b);
      if (!rel) continue;
      const equal = ['corresponding', 'vertical', 'alternate interior', 'alternate exterior'].includes(rel);
      if (equal) assert.equal(val(a), val(b), `${a}-${b} ${rel} must be equal`);
      else assert.equal(val(a) + val(b), 180, `${a}-${b} ${rel} must add to 180`);
    }
  }
  const svg = transversal(55, [2, 6]);
  for (let k = 1; k <= 8; k++) assert.ok(svg.includes(`>${k}</text>`), `angle ${k} is labeled`);
});

test('every math skill has a Learn it lesson with an idea and steps', async () => {
  const { LEARN } = await import('../js/math/learn.js');
  const { learnPic } = await import('../js/math/learnviz.js');
  for (const s of SKILLS) {
    const l = LEARN[s.id];
    assert.ok(l && l.idea.length > 30 && l.steps.length >= 1, `${s.id} has a lesson`);
    assert.ok(![l.idea, l.tip, ...l.steps].some(t => /—/.test(t)), `${s.id} lesson has no em dash`);
    // Short enough for a small attention span, and the big idea card shows a concrete example.
    const words = t => t.split(/\s+/).filter(Boolean).length;
    assert.ok(words(l.idea) <= 40, `${s.id}: big idea has ${words(l.idea)} words (keep it to 40)`);
    assert.ok(words([l.idea, l.tip, ...l.steps].join(' ')) <= 85, `${s.id}: lesson is longer than 85 words`);
    assert.ok(learnPic(s.id) || /\d|"/.test(`${l.idea} ${l.tip}`), `${s.id}: the big idea card needs an example or a picture`);
  }
  assert.equal(Object.keys(LEARN).length, SKILLS.length, 'no lessons for skills that do not exist');
});

test('number families: the facts shown really belong to the family', async () => {
  const r = seeded(17);
  for (const [id, t] of [['fam-add', 1], ['fam-add', 2], ['fam-add', 3], ['fam-mul', 1], ['fam-mul', 2], ['fam-mul', 3]]) {
    for (let i = 0; i < 200; i++) {
      const p = genAt(skillById(id), t, r);
      assert.ok(p.visual.includes('<svg'), `${id}★${t} shows the family house`);
      const plain = p.prompt.replace(/<span class="qbox">\?<\/span>/, String(p.answer)).replace(/<[^>]+>/g, '');
      const eq = plain.match(/(\d+) ([+−×÷]) (\d+) = (\d+)/);
      if (p.kind === 'input' && eq) {
        const [, x, op, y, z] = eq, [a, b, c] = [x, y, z].map(Number);
        const ok = { '+': a + b === c, '−': a - b === c, '×': a * b === c, '÷': a / b === c }[op];
        assert.ok(ok, `${id}★${t}: ${eq[0]} is true`);
      }
      if (p.kind === 'choice') assert.ok(p.choices.includes(p.answer) && new Set(p.choices).size === p.choices.length);
    }
  }
  for (const t of [1, 2, 3]) for (let i = 0; i < 100; i++) { const p = genAt(skillById('dbl-halves'), t, r); assert.ok(Number.isInteger(p.answer) && p.answer > 0); }
});

test('number families cheat sheet: every family of 1 to 20 adds up', async () => {
  const { familiesOf, familyFacts } = await import('../js/math/early.js');
  assert.deepEqual(familiesOf(5), [[5, 5, 0], [5, 4, 1], [5, 3, 2]]);
  assert.deepEqual(familiesOf(1), [[1, 1, 0]]);
  assert.equal(familiesOf(20).length, 11);
  for (let n = 1; n <= 20; n++) for (const f of familiesOf(n)) {
    assert.equal(f[1] + f[2], n);
    for (const t of familyFacts(f)) {
      const [, x, op, y, z] = t.match(/(\d+) ([+−]) (\d+) = (\d+)/).map((v, i) => (i === 2 ? v : Number(v)));
      assert.equal(op === '+' ? x + y : x - y, z, t);
    }
  }
  assert.deepEqual(familyFacts([5, 4, 1]), ['4 + 1 = 5', '1 + 4 = 5', '5 − 4 = 1', '5 − 1 = 4']);
});

test('lesson and Learn it pictures render as SVG', async () => {
  const { learnPic } = await import('../js/math/learnviz.js');
  const P = await import('../js/lessons/pics.js');
  for (const id of ['num-place', 'num-round', 'dbl-halves', 'fam-add', 'frac-equiv', 'pct-intro', 'int-line', 'geo-area', 'geo-3d']) assert.match(learnPic(id), /<svg[^]*<\/svg>/, id);
  assert.equal(learnPic('alg-one'), null);
  for (const [k, v] of Object.entries(P)) assert.match(v, /<svg[^]*<\/svg>/, k);
  const G = await import('../js/math/geoviz.js');
  for (const k of ['box', 'cube', 'triangular prism', 'square pyramid', 'triangular pyramid', 'cylinder', 'cone']) assert.match(G.solid(k, { h: '5 cm', r: '2 cm' }), /<svg/, k);
});

test('Times tables leans on the tables a player has not mastered', () => {
  const r = (stars, recent) => ({ attempts: recent.length, correct: 0, recent, stars, last: 0, errors: {} });
  assert.deepEqual(weakTables({}), [], 'no practice yet, no focus');
  const recs = { 'mul-7s': r(0, [0, 1, 0]), 'mul-8s': r(1, [1, 1, 0]), 'mul-2s': r(3, [1, 1, 1, 1]), 'mul-6s': r(3, [0, 0, 1, 0]), 'mul-9s': r(2, [1, 1]) };
  assert.deepEqual(weakTables(recs), [7, 8, 9], 'fewest stars first, at most 3');
  assert.ok(!weakTables(recs).includes(2), 'a mastered table is left out');
  assert.deepEqual(weakTables({ 'mul-6s': recs['mul-6s'] }), [6], '3 stars but missing lately still counts');
  const rng = seeded(5);
  const ps = Array.from({ length: 400 }, () => genMulFacts(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10], [7]));
  const sevens = ps.filter(p => /\b7 ×|× 7 /.test(p.prompt)).length / ps.length;
  assert.ok(sevens > 0.45, `about half the facts use the weak table (got ${sevens})`);
  assert.ok(ps.every(p => p.answer >= 4), 'still valid facts');
  const tricky = Array.from({ length: 50 }, () => genMulFacts(rng, [6, 7, 8, 9, 10, 11, 12], [6, 7, 8, 9, 10, 11, 12], [2]));
  assert.ok(tricky.every(p => !/\b2 ×|× 2 /.test(p.prompt)), 'a weak table outside the tier is not forced in');
});

test('math tricks: each belongs to a skill with steps (shown on its "How to do it" card) and is short', async () => {
  const { LEARN, TRICKS } = await import('../js/math/learn.js');
  assert.ok(Object.keys(TRICKS).length >= 25);
  for (const [id, t] of Object.entries(TRICKS)) {
    assert.ok(skillById(id), `${id} is a skill`);
    assert.ok(LEARN[id]?.steps.length, `${id} has a How to do it card to show the trick on`);
    assert.ok(t.split(/\s+/).length <= 25, `${id}: trick under 25 words`);
    assert.ok(!t.includes('—'), id);
  }
});

test('a session never asks the same sum twice in a row, and a small tier uses every sum before one comes back', () => {
  // Doubles to 5 + 5 has five sums, small near doubles five (3 + 4 and 4 + 3 are one sum), the 2 times table nine.
  for (const [id, sums] of [['dbl-facts', 5], ['dbl-near', 5], ['mul-2s', 9]]) {
    for (let seed = 1; seed <= 40; seed++) {
      const next = freshProblems(), rng = seeded(seed), s = skillById(id);
      const keys = Array.from({ length: 20 }, () => sumKey(s, next(s, 1, rng)));
      for (let i = 0; i < keys.length; i++) {
        const before = keys.slice(Math.max(0, i - sums + 1), i);
        assert.ok(!before.includes(keys[i]), `${id}, seed ${seed}: question ${i + 1} came back after ${before.length - before.lastIndexOf(keys[i])}`);
      }
    }
  }
});

test('no tier repeats a sum in a row, and a tier with one sum still gives a problem', () => {
  const rng = seeded(5);
  for (const s of SKILLS) for (const t of [1, 2, 3]) {
    const next = freshProblems();
    let last = '';
    for (let i = 0; i < 12; i++) {
      const key = sumKey(s, next(s, t, rng));
      assert.notEqual(key, last, `${s.id} tier ${t}, question ${i + 1}`);
      last = key;
    }
  }
  const one = freshProblems(), always = () => 0; // this rng can only make one sum
  const s = skillById('dbl-facts');
  assert.equal(sumKey(s, one(s, 1, always)), sumKey(s, one(s, 1, always)));
});

test('the same sum written the other way round counts as the same, a different sum does not', () => {
  const s = skillById('basic-add'), sum = (a, b, op, answer) => sumKey(s, { kind: 'input', nums: [a, b], op, answer });
  assert.equal(sum(3, 4, '+', 7), sum(4, 3, '+', 7));
  assert.notEqual(sum(3, 4, '+', 7), sum(2, 5, '+', 7));
  assert.notEqual(sum(9, 4, '−', 5), sum(9, 5, '−', 4));
});
