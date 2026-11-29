# Improvements backlog

Proposals from the end of each working session (see CLAUDE.md). Pick one with "do #N"; when it ships, move it to Done with the commit.

## Pending

1. **Fix reported words from the report view.** `tools/reports.mjs` shows each reported word with its current meaning and sentence; a `--file` hint (which js/spelling file and line holds it) would make the fix one jump away.
   - Proposed: 2026-11-28.
2. **Order questions in English.** The steps kind fits English too: putting sentences of a short story or the writing-process steps in order.
   - Proposed: 2026-11-28.
3. **(Experience) Hear the sounds in Word Sounds.** Phonics is about sounds: a 🔊 on each example word (speech synthesis, already used for lesson cards) would let kids hear "ship" vs "chip" instead of only reading them.
   - Proposed: 2026-11-29, after Word Sounds.
4. **(Experience) Flash Sums with hands on screen.** Beginners could tap on-screen hands to keep the running total while numbers flash (and see it checked at the end), before moving to real hands only.
   - Proposed: 2026-11-29, after Finger Math.
5. **(Content) Keep strengthening the "why".** 135 short multiple choice explanations still never mention their answer (`content-review --why`); fixing about 20 per session ties each clue to its answer.
   - Proposed: 2026-11-29, after 41 were strengthened.
6. **(Process) Open an issue when the weekly check fails.** The weekly full check uploads screenshots on failure; opening a GitHub issue with the failing flows would make sure nobody misses it.
   - Proposed: 2026-11-29, after the weekly workflow.

## Done

- **Word Sounds (user request: vowel combinations, digraphs and the tricky sound rules)**: a new English section with 12 phonics units (grades 1 to 4): short and long vowels, magic e, digraphs, blends (two- and three-letter, endings), -ck/-tch/-dge and the floss rule, vowel teams, oi/ou/aw/oo, bossy r, soft c and g and y as a vowel, silent letters, syllables and schwa, and tricky spellings (ea, ch, ou, ough, -tion, -ture, gh as f, the 3 sounds of -ed). Shipped in the "Word Sounds, Finger Math, near-trophy cheer, weekly check" commit.
- **Finger Math (user request: finger math tutorials, every combination, rolling sums with levels)**: `#/math/finger` with 7 tutorial cards (hands to 99, every five and ten friends swap, both friends at once, a 10, +15, +22 chain, flash tips) and 12 levels: read the hands, five and ten friends, and 8 Flash Sums levels where numbers appear one at a time and disappear, then the kid types the total; a miss shows the running total and waits for Got it. Same commit.

- **Near trophy on the results screen**: when a trophy is in its last fifth ("Almost there! 14 more answers for Big Brain"), the results card cheers it once per step it moves (`nearTrophy` in `js/shared/achievements.js`). Shipped in the "Word Sounds, Finger Math, near-trophy cheer, weekly check" commit.
- **Stronger explanations**: 41 short explanations now tie the clue to the answer ("She had not eaten all day, so famished means very hungry."); content review counts the rest as a soft INFO line and `--why` lists them. Same commit.
- **Weekly full check**: `.github/workflows/weekly.yml` runs the whole browser suite against the live site every Monday (and by hand), keeping screenshots on failure. Same commit.

- **Closest trophy on the home screen**: under today's quests, a card shows the started count trophy closest to unlocking ("🎯 20 more lessons for Eagle Eye", with a bar) and opens the trophy case; streak trophies are left out (a best streak cannot say how many more days in a row). Shipped in the "Home trophy nudge, per-question giveaways, warnings fail checks" commit.
- **Per-question giveaways**: content review warns when one answer is twice as long as every other choice; it found 14, 11 were rewritten and 3 are long by nature (a URL, the strongest password, "compound-complex"), listed with reasons. Same commit.
- **Warnings fail the checks**: `content-review --fail-on-warn` exits 1 on any WARN, used by tools/release-check.sh and the Checks workflow, so the quality bar cannot slip unnoticed. Same commit.

- **Trophy progress**: count trophies (Sharp Eye, Eagle Eye, Big Brain, Star Collector, Honey Collector and 8 more) show a "3 / 5" bar in the trophy case while locked, and the Watch first card shows the next eye trophy ("🎯 Sharp Eye trophy: 4 of 5 lessons with every guess right"). Shipped in the "Trophy progress, short math steps, audit in CI" commit.
- **Short math steps**: content review warns on a math step over 140 characters (about 3 phone lines); the 4 it found (shape families, number families, properties, comparing fractions, transversal angles) were split or shortened. Step counts per ★ tier were measured too (at most 6, one per digit in column work), so no count rule was needed. Same commit.
- **Audit samples in CI**: every Checks run prints 5 random lesson questions and 5 math problems (seeded by the run number) to read in the log. Same commit.

- **Sharp Eye trophies**: guessing every multiple choice Watch first example right shows "🎯 Sharp eye!"; doing it in 5 lessons unlocks the Sharp Eye trophy (+20 coins, once) and in 25 the Eagle Eye trophy (+50); each lesson counts once. Shipped in the "Sharp Eye trophies, example check, math audit" commit.
- **Every lesson card shows an example**: content review warns on cards with no example; the 10 it found got one (guide words, matter and not matter, weather vs climate, a paragraph sandwich, ...). Same commit.
- **Flaky shop test fixed**: the buddy gear flow failed about 1 run in 20 because its mystery chest can give the cap the test then "buys" (owned, so no coins spent); the test now starts the shop part with no gear owned. Same commit.
- **Math audit**: `content-review --audit-math N --seed S` prints one problem per random skill tier with choices, answer and steps. The first audit (20 tiers) found every answer right; 10%, 20%, 25% and 50% of millions now divide directly instead of going through 1%, and the last step no longer just repeats a plain answer. Same commit.

- **Watch first (user request: enough examples before the quiz)**: after the lesson cards, every unit shows two worked examples to guess (tap a choice or "Show me") with the answer and why, before any score counts; they stay out of the Warm-up and Quiz when the unit has enough questions (`watchFirst` in `js/lessons/examples.js`). Shipped in the "Watch first examples, answer audit, theme and class checks" commit.
- **Answer audit of every lesson question (user request)**: all 1,343 English, Science, Coding and Scratch questions were read: no wrong answers found. About 100 questions in 30 units let a kid win by picking the longest choice; their wrong choices were rewritten to match. Content review now warns on such giveaways and on lesson cards over 80 words (10 cards trimmed, 5 cards got an example), and `--audit N --seed S` prints a random sample to check by hand. Same commit.
- **Quality bar and process (user request)**: the content-review skill lists what good content means (correct, concise, clear, examples first, no giveaways, kind and fun) and asks for a fresh `--audit 20` every session that touches lessons; CLAUDE.md asks every task report for content, process and experience ideas. Same commit.
- **Space theme in the smoke check**: every main screen is also checked in the dark "space" theme, and both themes now fail on text too faint to read (contrast under 3:1). It found white text on the light orange (now a deeper orange, `#e87500`), orange text on cards (now `--brand-text`) and the coach line in space (lighter purple). Same commit.
- **Unstyled classes**: `tools/css-check.mjs` also lists classes set in JS with no CSS rule and no lookup (found a leftover `chips`). Same commit.
- **Sync check in CI**: `.github/workflows/checks.yml` runs the unit tests, content review and the Firebase emulator sync check on every push and pull request. Same commit.

- **CSS class clash check**: `tools/css-check.mjs` (run by `tests/css.test.mjs`, so by every release check) flags a class that is both a variant of one component and styled on its own; each allowed case is listed with its reason. It found one more clash (`.btn.ghost` vs the hidden `.ghost` placeholders), renamed to `.btn.outline`. Shipped in the "CSS clash check, squashed-card smoke check, Scratch card color" commit.
- **Squashed cards in the smoke check**: every main screen now checks that cards of one kind in a grid are about the same size (it reports the Scratch card bug when the old class is put back). Same commit.
- **Scratch Studio color**: pink on the home page, so it no longer looks like Spelling Bee. Same commit.

- **Bug: Scratch Studio card squashed on the home page (user report)**: its class `scratch` clashed with the math column's `.scratch` boxes (30px wide, dashed). The card class is now `studio`, and the browser suite checks every home subject card has the full card size. Shipped in the "Fix the Scratch Studio card on the home page" commit.

- **Bug: leaving a quiz could finish it in the background**: after the last right answer, the short pause before the results kept running when you left, so the session (and its bonus or trophy coins) landed later on another screen. Found by a live test run; every quiz screen now checks it is still open. Shipped in the "Leaving a quiz no longer finishes it in the background" commit.

- **Sync check in the emulators**: `tools/sync-check.sh` (also `tools/release-check.sh --sync`) runs two browser devices against the Firebase Auth and Firestore emulators (`tests/e2e/sync_emulator.py`, `firebase.json`): sign-in, the player saved to the cloud, a ⚑ report sent exactly once with only word, list and day, and the second device getting both. It found a stale "saved in this browser only" note on the Data card while signed in (now follows sign-in). Shipped in the "Sync emulator check, report view, more order questions" commit.
- **A maintainer view for reports**: `node tools/reports.mjs --project <id> --token "$(gcloud auth print-access-token)"` (or `--emulator`) lists reported words grouped and counted, with their current meaning and sentence; no packages needed. Same commit.
- **More order questions**: HTML and CSS lines, and plain algorithm steps (`kind: 'steps'`) in Algorithms, Computational Thinking and Debugging. Same commit.

- **Share a made Scratch project**: after ticking "I made it!", kids can paste the project's scratch.mit.edu link (cleaned and checked by `scratchLink` in `js/scratch/blocks.js`; editor and fullscreen links are accepted, other sites refused). Grown-ups open it from This week. Shipped in the "Scratch project links, shared word reports, Python order questions" commit.
- **Reports reach the maintainer**: with cloud sync on, each ⚑ report (just the word, list and day) is added once to a create-only `reports` collection (`js/sync/reports.js`, `firestore.rules`; rules checked in the Firestore emulator). Grown-ups see "sent ✓". Sync is off on the live site until a Firebase config is added. Same commit.
- **Order questions for Code Club**: the order type also takes lines of code; each Python unit has one ("put the lines in order so it prints 6"), and content review runs the right order in Python to check the promised output. Same commit.

- **Make it in Scratch**: every Scratch Studio section ends with a challenge card (goal, loose blocks to use, a hint) and an "I made it!" checkbox (25 coins the first time); grown-ups see made projects in This week. Shipped in the "Make it in Scratch, drag blocks, sentence spot-checks" commit.
- **Drag to reorder blocks**: order questions also work by dragging (mouse or touch) into the script or back to the pile, and arrow keys move a placed block. Same commit.
- **Spot-check sentences**: `content-review --sentences [N] [--seed S]` prints a random sample per list to read; review warns on sentences without end punctuation or too long to follow aloud. Learn words rows have a ⚑ report button; grown-ups see reported words with Copy and Clear. Same commit.

- **Put the blocks in order**: a new `order` question type for Scratch Studio (tap blocks from a pile to build the script; the Warm-up places the first block; a miss shows the right script), with 16 order questions across the units. Shipped in the "Order-the-blocks questions, Champions sentences, Scratch quest" commit.
- **Sentences for Two Bee and Three Bee Champions**: every Champions word with a meaning (all three lists) now has an example sentence (`champTwoSentences.js`, `champThreeSentences.js`), loaded with the list. Same commit.
- **A Scratch quest**: "Get N Scratch answers right" joins the daily quests. Same commit.

- **Scratch Studio (user request)**: a new subject teaching every Scratch block category in 28 units and 10 sections (Getting Started, Motion, Looks & Sound, Events, Control, Sensing, Operators, Variables/Lists/My Blocks, Pen & Extensions, Making Projects), with Scratch-style block pictures drawn in HTML and CSS (`js/scratch/blocks.js`) in lessons and questions. Shipped in the "Scratch Studio, One Bee sentences, tricky meanings chip" commit.
- **The last Champions meanings**: the 85 words were looked up in two online dictionaries; only 5 were found there. Those 5 and 23 more that could be explained with confidence were added (3,494 of 3,551 now); 57 very rare words still look up online. Same commit.
- **Sentences for One Bee Champions**: all 915 words have an example sentence (`js/spelling/champOneSentences.js`, loaded with the list's meanings). Same commit.
- **Tricky meanings on the spelling home**: a "🔁 N tricky meanings" chip per list on the spelling home, and a Tricky word meanings line in This week for grown-ups. Same commit.

- **Meanings for the full Champions lists**: 3,466 of the 3,551 Words of the Champions now have meanings written for the app (`js/spelling/champOne.js`, `champTwo.js`, `champThree.js`), loaded only when that list opens; uncertain words are left to the online lookup. Content review now really checks that meanings do not use their own word (it read the wrong field before). Shipped in the "Champions meanings, tricky meanings, sentences in Learn words" commit.
- **Missed meanings come back**: words missed in a meaning quiz are saved per list; up to 3 come first in the next quiz, with a "Missed before" tag, and "🔁 Tricky meanings (N)" on the Learn tab quizzes just those until they are right. Same commit.
- **Sentences in Learn words**: example sentences for all 450 School Study List words (`js/spelling/wocSentences.js`), shown under each meaning (starter lists and looked-up words too) and read by the meaning 🔊. Same commit.

- **Science against its own book**: dropped, no Science study guide is available (2026-11-28).
- **Learn words offline**: kid-friendly meanings for all 450 School Study List words in `js/spelling/wocMeanings.js` (written for the app, unit tested: none uses its own word). Shipped in the "Offline study meanings, meaning quiz" commit.
- **Word quiz from the Learn list**: "Quiz me on words 1 to 100" (then 101 to 200, ...) asks 10 "which word means...?" questions on the block on screen, with coins and a Got it on misses. Same commit.
- **Number families cheat sheet (user request)**: every family from 1 to 20 at `#/math/families`, with family houses and facts per number; printable. Shipped in the "Number families cheat sheet for 1 to 20" commit.
- **Learn words for spelling (user request)**: a Learn tab on every word list with word, meaning and 🔊 for each, 100 rows at a time. Shipped in the "Learn words, more drawings, lesson pictures" commit.
- **Drawings for more geometry**: angle pairs, triangle angles, area shapes with measurements, circles with radius or diameter, and 3D solids, used in Angles, Area, Circles, Volume, 3D figures and Pyramids, cones & spheres. Same commit.
- **Lesson cards with pictures**: a wave, the spectrum, a food chain, binary place values, a flowchart and the plot roller coaster on their lesson cards (`js/lessons/pics.js`); read aloud skips picture labels. Same commit.
- **Pictures in Learn it**: place value chart, rounding number line, halves and doubles, fraction bars, a percent grid, number lines, family houses and geometry on the big-idea card (`js/math/learnviz.js`). Same commit.
- **Concept teaching before practice (user request)**: every math skill has a Learn it lesson (`js/math/learn.js`): the idea, steps, a tip and 2 generated worked examples; the skill sheet offers it first on a new skill. Shipped in the "Learn it lessons, Doubles & Halves, Number Families" commit.
- **Doubles & Halves and Number Families units (user request)**: 6 new skills in `js/math/early.js`, with a family-house picture for fact families. Same commit.
- **Science book check**: no Science book was available, so Science Lab was checked against a topic list; the one gap (the electromagnetic spectrum) is now a unit. Proposed 2026-11-28. Shipped in the "Geometry drawings, topic checklist, spectrum unit" commit.
- **Coverage check as a tool**: `tools/coverage.json` (topic names only) maps 144 checklist topics to the skills and units that teach them; `content-review --coverage` and a unit test flag gaps and stale ids. Same commit.
- **Pictures for geometry words**: `js/math/geoviz.js` draws points, segments, rays, lines, planes, line pairs, quadrilaterals with tick and right-angle marks, and transversals with numbered angles; used in Points, lines & angles, Triangles & quadrilaterals and Parallel lines & transversals. Same commit.
- **Math book gaps**: 20 new skills in `js/math/middle2.js` (types of numbers, mixed numbers, commission, properties, x on both sides, equation word problems, geometry basics, triangles and quadrilaterals, 3D figures, pyramids, cones and spheres, transversals, samples, mode, IQR and MAD, dot plots, histograms and box plots, compound probability, functions, systems, nonlinear functions, shapes on a grid, transformations). Proposed 2026-11-28. Shipped in the "Cover the full middle school checklist" commit.
- **English book gaps**: 10 new units (subject, object and -self pronouns, verbals, verb moods, dictionary and thesaurus, types of fiction, objective summaries, poetry, types of nonfiction, research skills, the writing process). Same commit.
- **Weekly view across devices**: when two devices both changed a player, sync keeps the one with more progress but adds the This week logs together (`mergeDays`, `combineProfile` in `js/sync/merge.js`). Proposed 2026-11-28. Shipped in the "Sync keeps both devices' activity, lesson gaps, live smoke action" commit.
- **Lesson gaps too**: This week lists English, Science and Coding units to review (earlier-grade units not at ★★, or low quiz scores), each linking to its Quiz. Same commit.
- **Smoke check in CI**: `.github/workflows/live-smoke.yml` runs `--smoke` against the live site after every Pages build. Same commit.
- **Weekly note for grown-ups**: a per-day activity log (`js/shared/activity.js`, last 35 days) feeds a This week card: days played, questions and accuracy, XP, stars, what reached ★★. Proposed 2026-11-28. Shipped in the "This week for grown-ups, practice the gaps, smoke check" commit.
- **Close the gaps from the grade card**: Practice the gaps (`#/math/gaps`) runs a session on earlier-grade skills tried but not at ★★ (or weak skills when no grade is set). Same commit.
- **Live check in the release script**: `--smoke` loads every main screen and checks for errors in about 6 seconds; the `deploy-pages` skill uses it after each deploy. Same commit.
- **Pushes need a human**: `Bash(git push origin main)` is allowed in `.claude/settings.local.json` (local, not committed); the `deploy-pages` skill notes it. Proposed 2026-11-27. Done 2026-11-28 (no commit: local settings).
- **Picture questions in the walk-through**: steps can mark the number to ask as `[[n]]` (stripped from shown steps by `genAt`); fraction pictures, ratios, number cubes, median, reflections, slope and more now ask. Tiers with nothing to ask: 18 to 5 (yes/no, compare and pick-a-quadrant). Shipped in the "Grade report for grown-ups, more walk-through questions" commit.
- **Parent view of the grade path**: a Grade path card in the Grown-ups corner shows on grade / ahead / catching up per subject (`js/shared/gradeReport.js`). Same commit.
- **Walk-through for reading questions**: the walk-through also asks for a worked-out number when a step has no `= result` (the last number in the step that is not in the problem). Tiers with nothing to ask went from 48 to 18. Proposed 2026-11-27. Shipped in the "Grade-aware lessons, smarter walk-through, release check" commit.
- **Grade-aware lessons**: every English, Science and Coding unit has a grade (`js/lessons/grades.js`); "Next up" and the ✨ Next badge follow the player's grade. Same commit.
- **One command for the release checks**: `tools/release-check.sh` runs unit tests, content review and the browser suite with one summary; the `deploy-pages` skill uses it. Same commit.
- **Speed Challenge test in seconds**: Playwright fake clock for the speed flow (fast-forwards the paused-clock check and the end of the round, keeps one real-time tick check). 78 s to 21 s. Proposed 2026-11-27. Shipped in the "Walk-through retries, grade at sign-up" commit.
- **Explain-it-back for repeat misses**: a 2nd miss on the same skill turns the retry into a walk-through (`js/math/walk.js`); column skills get Coach mode. Same commit.
- **Grade on the profile picker**: optional grade chips when creating a player. Same commit.
- **Speed up the slowest browser flows**: the oracle was not the cost; waiting was. Shortened the after-right-answer pause in tests (`advanceDelay`, `--real-delays` to keep it) and stopped waiting on the buddy's animations. Full suite 17 to about 9.5 min. Proposed 2026-11-27. Shipped in the "Faster tests, better explanations, lesson examples" commit.
- **Content-review fixes**: wider pools (Pythagorean triples and their multiples, circles, number cube events, powers, roots, LCM), no ±1 or 0 operands in integer × ÷ and y = mx + b, and all 129 short lesson explanations rewritten to say why. `content-review`: 0 errors, 0 warnings. Same commit.
- **Worked examples for lessons**: a miss shows 2 solved questions from the same unit, never one still to come in the quiz (`js/lessons/examples.js`). Same commit.
- **Faster test loop**: `bq_regression.py --changed [REF]` runs only the flows covering changed files (`AFFECTS` map). Proposed 2026-11-27. Shipped in the "Stacked sums, K/M symbols, worked examples, grade paths" commit.
- **`content-review` skill**: `tools/content-review.mjs` samples every math tier, checks lessons, runs Python snippets, checks spelling lists and flags text copied from a source. Same commit.
- **Grade-level paths**: "My grade" (1st to 8th) on the math map and in Grown-ups settings; moves ✨ Next, Daily Mix and quest sizes. Same commit.
