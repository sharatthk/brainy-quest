---
name: content-review
description: Review Brainy Quest learning content before it reaches a kid - sample every math star tier, flag broken or trivial or repetitive questions and thin explanations, check lesson units and spelling lists, run Python snippets, and scan for text copied from a source book. Use after adding or changing math skills, lesson units or word lists, or when asked to review, audit or quality-check content.
---

# Content review

`tools/content-review.mjs` runs every check that used to be done by hand. ERROR lines are broken content (exit 1); WARN lines need a human look.

## Run

```sh
node tools/content-review.mjs                                  # everything (about 2 s)
node tools/content-review.mjs --skill big-muldiv --show 3      # one math skill: print 3 solved samples per tier
node tools/content-review.mjs --unit py-loops,py-func          # some lesson units (English, Science, Coding)
node tools/content-review.mjs --unit grammar-x --source ~/book.txt   # flag 8-word runs copied from a source
node tools/content-review.mjs --spelling                       # spelling lists only
node tools/content-review.mjs --sentences 30 --seed 2          # read 30 random meanings + sentences per list (new seed = new sample)
node tools/content-review.mjs --coverage                       # topic checklist only (tools/coverage.json)
node tools/content-review.mjs --audit 20 --seed 3              # 20 random lesson questions with choices, answer and why, to check by hand
node tools/content-review.mjs --audit-math 20 --seed 3         # 20 random math skill tiers: one problem each with choices, answer and steps
```

Other options: `--why` (list short multiple choice explanations that never mention the answer: a soft INFO count in every run; strengthen a few per session so the why ties the clue to the answer), `--samples N` (default 300 per tier), `--no-python`, `--strict` (list every lesson explanation under 25 characters), `--fail-on-warn` (exit 1 on any WARN: used by tools/release-check.sh and CI, so warnings stay at 0).

## Quality bar (what "good" means for a kid)

Learning should feel like a game: see it, try it with the answer one tap away, then play for stars.
1. **Correct.** Every answer is right, every wrong choice is really wrong, and only one answer fits. Check facts you are not sure of; run code.
2. **Concise.** A lesson card is one idea, one example, one tip, under 80 words (pictures, code and block scripts do not count). Explanations (`e`) say why in one or two short sentences.
3. **Crystal clear.** Short words, short sentences, no double negatives; the question says exactly what to do ("Tap the two verbs").
4. **Examples before the quiz.** Every card shows an example (`<i>`, a list, code or a picture), and the unit's "Watch first" card gives two worked examples to guess before any score counts.
5. **No giveaways.** Wrong choices are as long, as specific and as believable as the answer; the answer is not always the longest or most detailed one.
6. **Kind and fun.** Encouraging words, kid-world examples (pets, games, snacks), and a little humor; a miss shows the answer, the why and two more examples.

## Every session that touches lessons

- Run `--audit 20` (lessons) and, when math changed, `--audit-math 20`, with a new `--seed` (the date works), and read every item against the quality bar; fix what fails. This keeps a steady, small quality pass going instead of rare big ones.
- Report what the audit found in the task report, with at least one content idea, one process idea and one experience idea (see CLAUDE.md).

## What it checks

- **Math, per skill and tier**: generator errors, answer missing from choices, duplicate choices, NaN answers, missing steps, em dashes; WARN for single short explanations, problems with 0 or 1 operands, inline `a + b = ?` (use `stacked()`), Big Numbers × and ÷ with long digit strings (use `shortBig()` K / M / B), and low variety.
- **Lessons**: lesson cards over 80 words or with no example (WARN), units where the answer is often by far the longest choice and single questions where it is twice as long as every other choice (WARN, a giveaway; `LONG_BY_NATURE` lists the few that must be long, with the reason), math steps over 140 characters (WARN), fewer than 7 questions, duplicate questions, mc answer not in choices, tap answers that do not appear exactly once, fill without `___`, missing explanations, code lines over 32 characters, em dashes. Python units: runs each snippet with `python3 -I` and compares "What does this program print?" answers with the real output.
- **Spelling**: duplicate words, definitions containing the word, em dashes.
- **Source overlap** (`--source`): any 8 words in a row shared with the source book.
- **Coverage**: `tools/coverage.json` lists the middle school topics (names only) and the skills or units that teach each one. A topic with no skills is a WARN (a gap), an unknown id is an ERROR. When you add a skill or unit, add its id to the matching topic; for a new source book, add its topics in your own words.

## Then

1. Fix every ERROR. For each WARN, read the samples (`--show 3`) and fix it or decide it is fine (small fact domains like "sums to 5" are repetitive by nature).
2. Read at least 3 samples per new tier yourself: the tool cannot judge whether an explanation is kind and clear.
3. Run the unit tests and the `regression-test` skill (`--changed` for a quick pass).
