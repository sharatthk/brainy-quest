// Achievement definitions. Pure: each test reads only the profile.
import { SKILLS } from '../math/skills.js';
import { ENGLISH_UNITS } from '../english/content.js';
import { MASTERED_BOX } from './mastery.js';

const mathStars = p => Object.values(p.math.skills).reduce((s, r) => s + (r.stars || 0), 0);
const skillStars = (p, id) => p.math.skills[id]?.stars || 0;
const engDone = (p, min = 1) => ENGLISH_UNITS.filter(u => (p.english.units[u.id]?.stars || 0) >= min).length;
const spellMastered = p => Object.values(p.spelling.cards).filter(c => c.box >= MASTERED_BOX).length;
const spellRight = p => Object.values(p.spelling.cards).reduce((s, c) => s + c.right, 0);
// Speed Challenge records, optionally only for one timer length (keys look like "add-60").
const speedRuns = (p, secs) => Object.entries(p.math.speed || {}).filter(([k]) => !secs || k.endsWith(`-${secs}`)).map(([, r]) => r);
const levelOf = xp => {
  let n = 1;
  while (xp >= 25 * (n + 1) * n) n++;
  return n;
};

const A = (id, emoji, title, desc, test, coins = 20) => ({ id, emoji, title, desc, test, coins });
// A trophy for reaching a count: also reports progress ([have, goal]) for the trophy case and the Watch first card.
// unit: [one, many] for the home nudge ("2 more lessons for Sharp Eye"); null keeps it out of the nudge.
const C = (id, emoji, title, desc, count, goal, coins = 20, unit = null) => ({ id, emoji, title, desc, coins, unit, test: p => count(p) >= goal, progress: p => [Math.min(count(p), goal), goal] });

export const ACHIEVEMENTS = [
  A('first-steps', '👣', 'First Steps', 'Finish your first session', p => p.stats.sessions >= 1, 10),
  A('explorer', '🧭', 'Explorer', 'Play Math, English and Spelling', p => p.stats.mathSessions > 0 && p.stats.englishSessions > 0 && p.stats.spellingSessions > 0),
  A('perfect', '💎', 'Flawless', 'Get every answer right in a session', p => p.stats.perfectSessions >= 1),
  C('perfect-10', '👑', 'Perfection Pro', 'Have 10 perfect sessions', p => p.stats.perfectSessions || 0, 10, 50, ['perfect session', 'perfect sessions']),
  A('combo-10', '🔥', 'On Fire', '10 right answers in a row', p => p.stats.bestCombo >= 10),
  A('combo-25', '☄️', 'Unstoppable', '25 right answers in a row', p => p.stats.bestCombo >= 25, 50),
  C('answers-500', '🧠', 'Big Brain', 'Answer 500 questions', p => p.stats.answered || 0, 500, 50, ['answer', 'answers']),
  A('streak-3', '📅', 'Habit Builder', 'Play 3 days in a row', p => p.streak.best >= 3),
  C('streak-7', '🗓️', 'Week Warrior', 'Play 7 days in a row', p => p.streak.best || 0, 7, 50),
  C('streak-30', '🏆', 'Monthly Master', 'Play 30 days in a row', p => p.streak.best || 0, 30, 200),
  A('level-5', '⭐', 'Rising Star', 'Reach level 5', p => levelOf(p.xp) >= 5, 30),
  A('level-10', '🌟', 'Superstar', 'Reach level 10', p => levelOf(p.xp) >= 10, 100),
  A('shopper', '🛍️', 'Shopper', 'Buy something in the shop', p => p.stats.purchases >= 1, 10),

  A('carry-captain', '⚓', 'Carry Captain', 'Earn 2 stars on 3-digit addition with many carries', p => skillStars(p, 'add-3d-c2') >= 2, 30),
  A('borrow-boss', '🦉', 'Borrow Boss', 'Earn 2 stars on borrowing across zeros', p => skillStars(p, 'sub-3d-bz') >= 2, 40),
  A('times-titan', '⚡', 'Times Titan', 'Earn 3 stars on times tables', p => skillStars(p, 'mul-facts') >= 3, 40),
  A('long-mult', '🚀', 'Rocket Multiplier', 'Earn 2 stars on 2-digit × 2-digit', p => skillStars(p, 'mul-2x2') >= 2, 40),
  A('div-detective', '🔎', 'Division Detective', 'Earn 2 stars on remainders', p => skillStars(p, 'div-2x1r') >= 2, 30),
  A('fraction-fan', '🍕', 'Fraction Fan', 'Earn a star on any fraction skill', p => SKILLS.some(s => s.unit === 'frac' && skillStars(p, s.id) >= 1)),
  A('percent-pro', '💯', 'Percent Pro', 'Earn 2 stars on percent of a number', p => skillStars(p, 'pct-of') >= 2, 40),
  A('speed-first', '⏱️', 'Beat the Clock', 'Finish a Speed Challenge', p => speedRuns(p).some(r => r.plays >= 1), 10),
  A('speed-20', '💨', 'Lightning Fingers', 'Get 20 right in a 1-minute Sprint', p => speedRuns(p, 60).some(r => r.bestCorrect >= 20), 50),
  A('speed-500', '🚀', 'Point Rocket', 'Score 500 points in one Speed Challenge', p => speedRuns(p).some(r => r.best >= 500), 40),
  C('speed-records', '🥇', 'Record Breaker', 'Beat your own speed record 5 times', p => p.stats.speedRecords || 0, 5, 50, ['speed record', 'speed records']),
  C('math-25', '🧮', 'Star Collector', 'Collect 25 math stars', mathStars, 25, 50, ['math star', 'math stars']),
  A('math-all', '🏅', 'Math Legend', 'Collect every math star', p => mathStars(p) >= SKILLS.length * 3, 300),

  C('sharp-eye', '🎯', 'Sharp Eye', 'Guess every Watch first example right in 5 lessons', p => p.stats.sharpEye || 0, 5, 20, ['lesson', 'lessons']),
  C('eagle-eye', '🦅', 'Eagle Eye', 'Guess every Watch first example right in 25 lessons', p => p.stats.sharpEye || 0, 25, 50, ['lesson', 'lessons']),

  C('bookworm', '🐛', 'Bookworm', 'Pass 5 English units', p => engDone(p), 5, 30, ['English unit to pass', 'English units to pass']),
  C('grammar-guru', '📜', 'Grammar Guru', 'Get 3 stars on 5 English units', p => engDone(p, 3), 5, 40, ['English unit with 3 stars', 'English units with 3 stars']),
  A('word-wizard', '🧙', 'Word Wizard', 'Pass every English unit', p => engDone(p) >= ENGLISH_UNITS.length, 150),

  A('first-bee', '🐝', 'First Buzz', 'Spell your first word right', p => spellRight(p) >= 1, 10),
  C('spell-25', '🍯', 'Honey Collector', 'Master 25 spelling words', spellMastered, 25, 30, ['word to master', 'words to master']),
  C('spell-100', '🏵️', 'Hive Hero', 'Master 100 spelling words', spellMastered, 100, 80, ['word to master', 'words to master']),
  C('spell-500', '👑', 'Queen Bee', 'Master 500 spelling words', spellMastered, 500, 250, ['word to master', 'words to master']),
  A('bee-10', '🎤', 'Stage Ready', 'Spell 10 in a row in Bee Challenge', p => p.spelling.bestChallenge >= 10, 30),
  A('bee-25', '🏆', 'Champion Speller', 'Spell 25 in a row in Bee Challenge', p => p.spelling.bestChallenge >= 25, 80),
];

// The locked count trophy closest to unlocking (most of the way there, and started): { a, have, goal } or null.
export function nextTrophy(p) {
  let best = null;
  for (const a of ACHIEVEMENTS) {
    if (!a.unit || p.achievements[a.id]) continue;
    const [have, goal] = a.progress(p);
    if (have > 0 && (!best || have / goal > best.have / best.goal)) best = { a, have, goal };
  }
  return best;
}

// The closest trophy when it is nearly won (the last fifth of the way, at least the last 1): for "1 more lesson for
// Sharp Eye!" on the results screen.
export function nearTrophy(p) {
  const n = nextTrophy(p);
  return n && n.goal - n.have <= Math.max(1, Math.ceil(n.goal * 0.2)) ? n : null;
}

export function checkAchievements(p) {
  return ACHIEVEMENTS.filter(a => !p.achievements[a.id] && a.test(p));
}
