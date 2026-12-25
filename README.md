# Brainy Quest

A free learning game for kids of about 6 to 11: math, English, spelling, science, coding and Scratch. No ads and no account needed.

**[Play it now](https://sharatthk.github.io/brainy-quest/)** | [Report a problem or share an idea](https://github.com/sharatthk/brainy-quest/issues/new/choose) | [Contribute](CONTRIBUTING.md)

It's an installable web app (PWA) with no build step and no dependencies. It runs on Windows, Mac, iPad, Android and iPhone, and works offline after the first visit.

## Run

```sh
cd brainy-quest
python3 -m http.server 8777
# open http://localhost:8777
```

To use it on a tablet or phone on the same Wi-Fi, run `python3 -m http.server 8777 --bind 0.0.0.0` and open `http://<this-computer-ip>:8777`.
Install it as an app with the browser's "Install app" or "Add to Home Screen". For a permanent link, deploy the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages).

Progress is saved in the browser (localStorage) per player. Use **Grown-ups → Download backup** to move it to another device, or turn on cloud sync.

## Cloud sync (optional, Firebase)

Sign in with Google on **Grown-ups → Cloud sync** (or on the player picker of a new device). Every player and imported word list is kept in sync on all devices signed in to the same account. The merge is three-way per player: whichever side changed wins, and if both changed, the copy with more XP wins. See `js/sync/merge.js`.

One-time setup:
1. In the [Firebase console](https://console.firebase.google.com), create a project (Google Analytics is not needed).
2. **Build → Authentication → Get started → Google → Enable.** Then go to **Settings → Authorized domains** and add your site's domain, e.g. `yourname.github.io`.
3. **Build → Firestore Database → Create database** (production mode). On the **Rules** tab, paste `firestore.rules` and publish.
4. **Project settings → Your apps → Web (`</>`)**: register an app, then copy the `firebaseConfig` object into `js/sync/firebase-config.js`.

With `firebaseConfig = null`, sync is off and the Firebase SDK is never loaded.

Word reports: the ⚑ button in Learn words flags a meaning or sentence. With sync on, each report (only the word, list id and day) is also added to the `reports` collection, which the app can create but never read; read them in the Firebase console under Firestore → `reports`, or with `node tools/reports.mjs --project <id> --token "$(gcloud auth print-access-token)"` (grouped by word, with the current meaning and sentence). `tools/sync-check.sh` tests sync end to end in the Firebase emulators. Deploy the updated `firestore.rules` (step above) before turning sync on.
To test locally without a real project: run `npx firebase-tools emulators:start --only auth,firestore --project demo-bq`, then set the config's `projectId` to `demo-bq`. Any `demo-*` project ID connects to the local emulators.

## Test

```sh
node --test tests/*.test.mjs
```

Browser regression suite (every flow at phone and desktop size, Python Playwright): see `tests/e2e/README.md`.

## What's inside

| Area | Highlights |
| --- | --- |
| Math | 119 skills. Every skill starts with a **Learn it** lesson (the big idea with a concrete example, how to do it with a memory trick where a classic one exists, like "5 or more, raise the score" or the 9s finger trick, and 2 worked examples), offered first on a skill the player has not tried. **Hoot the owl** greets and says the tip in a speech bubble, and some ideas have a picture that builds itself (tap to replay), like hands counting 5, 10, 15, 20 for **Times 5s**, cookies shared onto plates for division, 3 of 4 groups lit for a fraction of a number, and the rounding arrow. **Every times table from 2s to 11s** is its own skill before the full times tables, each with its trick (2s double; 3s double and one more; 4s double double; 5s half of the 10s; 6s the 5s plus one more group; 7s the 5s plus the 2s; 8s double three times; 9s times 10 take one away; 10s put a 0 on the end; 11s the digit twice), then mixed facts, missing factors and stories; the Times tables review draws half its facts from the tables a player has practised but not mastered.  from counting and facts to 20 (**Math Basics**), **Doubles & Halves** (doubles, near doubles, halves, doubling and halving big numbers), **Number Families** (fact families like 5, 4, 1 and 3, 4, 12, with a family-house picture, and a printable cheat sheet of every family from 1 to 20) up to 4-digit addition/subtraction, percents (including `20% of 500`), **Big Numbers** (millions and billions with K / M / B symbols: `3M + 2M`, `40 × 300K`, `3M × 5K`, `25% of 8M`; answers can be typed as `6M` or `6 million`) and **Algebra** (missing numbers, solve for x, two-step equations, expressions, In → Out rules). Middle school units: **Ratios & Rates** (ratios, unit rates and prices, proportions, unit conversions), **Percents & Money** (tax, tips, discounts, markups, simple interest, percent change), **Integers** (negative numbers, absolute value, + − × ÷), **Factors & Multiples** (GCF, LCM), **Exponents & Roots** (powers, order of operations, scientific notation, square and cube roots), **Geometry** (angles, area, circles, volume and surface area, the Pythagorean theorem, scale), **Statistics & Probability** and **Graphs & Functions** (quadrants, reflections, slope, y = mx + b), plus fraction and decimal × and ÷, like terms and inequalities. Also: types of numbers (rational and irrational), mixed numbers, commission, properties, equations with x on both sides and word problems, points, lines and angle types, classifying triangles and quadrilaterals, 3D figures and cross-sections, volume of pyramids, cones and spheres, parallel lines and transversals, statistical questions and samples, mode, IQR and MAD, dot plots, histograms and box plots (drawn in the question), compound probability, functions, systems of equations, linear vs nonlinear, shapes on a grid and transformations. Negative answers can be typed with a minus sign. **Start anywhere:** every skill and star tier is open; a ✨ Next badge suggests the path. **My grade** (1st to 8th, picked when the player is created, on the map or in Grown-ups settings) starts the suggestions at the player's grade, keeps the Daily Mix on grade, sizes the daily quests and picks "Next up" in English, Science and Coding. **Star tiers:** every skill has ★ Easy, ★★ Medium and ★★★ Hard problems of an exact shape (e.g. 3-digit, one carry: from the ones, from the tens, into the thousands). Get 8 of 10 right on the first try to earn that star; ★★ moves the suggestion on to the next skill. The Daily Mix and Gym serve each skill at the tier you are working on. Every + and − is written one number below the other (places and decimal points lined up); column problems have one answer box whose digits line up under the columns. **After a wrong answer:** what you answered, the right answer, a hint for the mistake when it is a known one (forgot to carry, wrong sign, wrong number of zeros, off by one), the step-by-step solution, and **2 more worked examples** of the same tier. Miss the same skill twice and the retry becomes a **walk-through**: the steps appear one at a time, the kid works out each step's result, then answers the whole problem (column skills get Coach mode instead). Carry/borrow boxes are optional (a toggle, remembered per player) and get filled in automatically after a wrong answer. Detects classic mistakes (forgot to carry, flipped subtraction, forgot to decrement, missing placeholder 0) and replays them in **Coach mode**, one column at a time. Also has a Daily Mix (weighted toward weak skills), a Carry & Borrow Gym, and **Speed Challenges**: 1, 2 or 3-minute rounds per topic at ★, ★★ or ★★★ difficulty, with points for difficulty and quick answers, a streak multiplier up to ×4, a paused clock while you read a missed answer, personal records and a family leaderboard. **Finger Math**: 7 tutorial cards with hand pictures (right hand ones: fingers 1, thumb 5; left hand tens: fingers 10, thumb 50; every five-friends and ten-friends swap for adding and taking away, both friends at once, a worked 10, +15, +22 chain and flash tips) and 12 levels: read the hands (0 to 9, 0 to 99), five and ten friends, and 8 **Flash Sums** levels where numbers appear one at a time and disappear (3 small numbers up to 5 fast two-digit numbers with minuses); type the total, and a miss shows the running total step by step. |
| English | 95 units in 13 sections (grammar, phrases and clauses, sentence types, vocabulary and roots, reading literature and informational text, and argument, narrative and informative writing), starting with **English Basics** (ABC order, rhymes, naming and doing words, plurals, first sentences, opposites) and **Word Sounds** (12 phonics units: short and long vowels, magic e, digraphs, blends, -ck/-tch/-dge and the floss rule, vowel teams, oi/ou/aw/oo, bossy r, soft c and g, silent letters, syllables and schwa, tricky spellings) and **Spelling Patterns** (19 units where example words light up their letter team: ai/ay and oi/oy, c or k, the jobs of silent e (come, done, love, dance), plurals (-s, -es, -ies, -ves), the three sounds of -ed, ea, igh/ough/augh, the many sounds of ough, ph/gh/ch, -le/-el/-al/-il, drop the e, double or not (1-1-1), y to i, -tion/-sion/-cian, -ture/-sure, ie/ei, eau and other French spellings, -able/-ible and -ful, -cious/-tious/-cial; suffix rules play as little animations, "make + ing → making" with the e fading out, and Magic E drops its e in; in both phonics sections, tap any example word to hear it; a lit-up word also says its team's sound, "bread. E A says eh."), then parts of speech (including verbals, verb moods and -self pronouns), sentences, punctuation, word power (with dictionary and thesaurus skills), figurative language, reading (types of fiction and nonfiction, summaries, poetry) and writing (research skills and the writing process). Each unit has short lesson cards (65 words at most, read aloud; a guide character for each subject, Bea the bee, Fizz the octopus, Bit the robot and Zip the fox, greets the kid and says the tip), a **Watch first** card with two worked examples to guess before any score counts, and then three star tiers: ★ Warm-up (6 questions, two choices, hints), ★★ Quiz (8 questions) and ★★★ Expert (every question, at most 1 miss). A miss shows the answer, why, and 2 solved examples from the same unit (never a question still to come). Missed questions come back through spaced repetition in "Fix my mistakes". |
| Science | **Science Lab**: 24 units in 7 sections (thinking like a scientist, matter and chemistry, forces, motion and energy, life science, the human body, Earth science, space). Same lesson cards and ★ Warm-up / ★★ Quiz / ★★★ Expert quizzes as English. |
| Coding | **Code Club**: 23 units in 7 sections (computing systems, binary and data, building software, algorithms, programming basics with block-style code, Python, and the web with HTML and CSS). Questions can show real code blocks, e.g. "What does this program print?". |
| Scratch | **Scratch Studio**: 28 units in 10 sections teaching every Scratch block category (Motion, Looks, Sound, Events, Control, Sensing, Operators, Variables, Lists, My Blocks, Pen and other extensions) plus making games, debugging and sharing safely. Lessons and questions show Scratch-style block scripts drawn in HTML and CSS (`js/scratch/blocks.js`), and "put the blocks in order" questions have kids build scripts (tap or drag). Each section ends with a "Make it in Scratch" project to build in the real editor. |
| Spelling | Every list has a **Learn words** page: one row per word with its meaning, an example sentence and 🔊 buttons to hear the word and the meaning (100 rows, then Show 100 more), a **Quiz me** meaning quiz on the words on screen ("which word means...?") where missed words come back (and **Tricky meanings** quizzes just those), plus a Hive tab that shows progress. The 450 School Study List words come with kid-friendly meanings and sentences written for the app (`js/spelling/wocMeanings.js`, `wocSentences.js`), and 3,497 of the 3,551 Champions words have meanings too (`champOne/Two/Three.js`, loaded when the list opens; with example sentences), so they work offline. Missed meanings show as a chip on the spelling home. Starter lists from beginner short words (Level 0) up, plus the official 2024 Words of the Champions (4,001 words, 3 levels). Hear the word, ask for its meaning, a sentence, a slow repeat or a paid hint, then type it. A letter-by-letter diff shows where you went wrong, and you type the word correctly once to lock it in. Leitner spaced repetition: a word is mastered after 3 spaced correct recalls. Each list splits into ★ easy, ★★ medium and ★★★ hard words (by length and tricky patterns); spell 10 right in a tier's **Bee Challenge** (3 lives) to earn its star. You can import any word list (paste or upload). Missing definitions are fetched from dictionaryapi.dev. |
| Game layer | **Daily quests** (3 a day, picked per player, including a Dress up quest once the buddy has things to wear, paid as soon as they are done, with a bonus and a sticker for all three), a **sticker book** (6 themed pages, 72 stickers, one new sticker per star earned, +100 coins per full page), coins, XP and levels, daily goal, day streaks, combos, 35 achievements, and a shop with 30 buddies, themes and 22 wearables (prices unit tested for a fair ladder). **Buddy pet:** your avatar hatches from an egg and grows (Egg, Baby at 3, Kid at 12, Hero at 30, Legend at 60 food; every star and finished session is food), has a name you can change, gets hungry if you skip a day, cheers you on during sessions and wears one item from each group at once: a hat, glasses, something at the neck, a clip and a thing to hold (tap a worn item to take it off), and up to 3 saved outfits go back on with one tap. **Mystery chest:** every finished session with 5+ answers ends with a chest: coins (60%), bonus XP (28%) or a rare gear item (12%). Confetti and sounds are generated in code, so there are no asset files. |
| Grown-ups | Behind a times-table gate: progress overview, **This week** (days played, questions and accuracy, XP, stars, what reached ★★, gaps with a **Practice the math gaps** button that starts a session on them, and English, Science and Coding units to review with links to their Quiz), **Grade path** (on grade / ahead / catching up per subject), trouble spots, per-skill and per-unit tables, settings (including the grade), backup and cloud sync. |

## Official spelling bee list

The Spelling Bee includes the **2024 Words of the Champions** from the Scripps National Spelling Bee: 4,001 words across One Bee, Two Bee and Three Bee. Each level is split into its 150-word School Study List and the rest of the list. Alternate spellings (e.g. `practice OR practise`) are accepted as correct, and meanings and example sentences are looked up on demand.

`js/spelling/woc2024.js` is generated. To rebuild it from a newer PDF:

```sh
python3 -m venv .venv && .venv/bin/pip install pypdf
.venv/bin/python tools/build-woc.py "path/to/Words of the Champions.pdf"
```

You can still add your own lists with **Spelling Bee → Import word list** (one word per line, optional `| definition | sentence`, alternates with `OR`).

## Contributing

Everyone is welcome, beginners too. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and a [good first issue](https://github.com/sharatthk/brainy-quest/issues?q=is%3Aopen+label%3A%22good+first+issue%22). Report security problems privately: see [SECURITY.md](SECURITY.md).

## Code map

How the big parts fit together:

```mermaid
flowchart TD
  Kid([Kid taps]) --> Router
  subgraph Browser[In the browser]
    Main[main.js] --> Router[router.js]
    Router --> Screens[Screens: views, mathApp, lessonApp, spellingApp]
    Screens --> Content[Lessons and questions]
    Screens --> Rules[Game rules: rewards, mastery, quests]
    Screens --> Helpers[Helpers: ui, sound, speech]
    Screens --> Store[store.js]
    Rules --> Store
    Store --> LS[(localStorage)]
    SW[sw.js] --> Cache[(Offline copy)]
  end
  Store <-. optional, off by default .-> Sync[sync.js]
  Sync <-. optional, off by default .-> Cloud[(Firebase)]
  GitHub[main branch] --> Pages[GitHub Pages] --> SW
```

- `js/math/skills.js`: skill tree, generators, worked solutions, misconception detection (pure, unit tested)
- `js/math/column.js`, `js/math/guided.js`: column workspace and coach mode
- `js/math/middle.js`, `js/math/middle2.js`: middle school skills and their star tiers (pure, unit tested); `js/math/geoviz.js`: geometry drawings (figures, line pairs, quadrilaterals, transversals)
- `js/math/tiers.js`: the three star tiers of every math skill (pure, unit tested). Tier pass rules live in `js/shared/mastery.js`; lesson-subject tiers (English, Science, Coding) in `js/lessons/tiers.js`, spelling tiers in `js/spelling/logic.js`. `js/lessons/lessonApp.js` is the shared lesson engine and `js/lessons/subjects.js` the subject registry
- `js/math/examples.js`, `js/lessons/examples.js`: worked examples after a miss (math: 2 more problems of the tier; lessons: 2 solved questions from the unit that are not coming up in the quiz); `js/math/grades.js`: the grade of every skill and the grade path rules (both pure, unit tested)
- `js/math/learn.js`: the Learn it lesson of every math skill (pictures in `js/math/learnviz.js`); `js/lessons/pics.js`: pictures on English, Science and Coding lesson cards; `js/math/early.js`: Doubles & Halves and Number Families
- `js/math/walk.js`: the walk-through retry after a 2nd miss (`stepBlank` splits a step at its `= result`)
- `js/math/question.js`: renders any problem's input (shared by practice and speed); `js/math/speed.js` + `scoring.js`: Speed Challenge; `js/math/finger.js` + `fingerLogic.js`: Finger Math (tutorial, read the hands, friends, Flash Sums)
- `js/english/content.js`: all lessons and questions (add units here)
- `js/spelling/words.js`: starter lists. `js/spelling/logic.js`: matching, diff and import parsing
- `js/sync/`: optional Firebase cloud sync (`merge.js` is the pure, tested merge logic; when two devices both changed a player, the one with more progress wins and the This week logs are added together)
- `js/shared/`: mastery and spaced repetition, rewards, achievements, speech, sound, confetti
- `js/shared/quests.js`, `js/shared/stickers.js`: daily quests and the sticker book (pure, unit tested); `js/views/progressCards.js` renders the home quests card and the results card, `js/views/stickers.js` the sticker book
- `js/store.js`: saves everything to localStorage; `js/shared/mergeState.js` combines the progress of two open tabs (pure, unit tested)
- `tools/content-review.mjs`: content checks (the `content-review` skill), including `tools/coverage.json`, the topic checklist each skill and unit maps to; `tools/release-check.sh`: unit tests, content review and the browser suite with one summary
- `js/shared/activity.js`: the per-day activity log (answers, XP, stars) and the grown-ups' This week summary
- `js/lessons/grades.js`: the grade of every lesson unit and the "Next up" rule; `js/shared/gradeReport.js`: on grade / ahead / catching up per subject for the Grown-ups corner
- `js/shared/buddy.js`, `js/shared/chest.js`: buddy stages, mood, reactions, gear and the chest roll (pure, unit tested); `js/views/buddy.js`, `js/views/chest.js` render them

## License

Copyright (C) 2026 sharatthk and the Brainy Quest contributors. Licensed under the [GNU AGPL-3.0](LICENSE): you may use, change and share it, but you must keep the copyright notice and share your source under the same license, also when you run a changed version as a website.

The official spelling bee list (`js/spelling/woc2024.js`) is not covered: see [NOTICE.md](NOTICE.md).
