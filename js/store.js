// Persistent state in localStorage. Profiles hold per-kid progress; word lists are shared.
import { uid } from './shared/util.js';
import { ensureBuddy } from './shared/buddy.js';
import { mergeState, patchInPlace } from './shared/mergeState.js';

const KEY = 'brainyquest.v1';
const listeners = new Set();
const outsideListeners = new Set();
const saveProblemListeners = new Set();
let saveFailed = false;
let lastRaw = null; // the saved copy this tab last read or wrote
let state = load();

function defaults() {
  return {
    coins: 0,
    xp: 0,
    createdAt: Date.now(),
    streak: { count: 0, best: 0, lastDay: null },
    daily: { day: null, xp: 0 },
    owned: [],
    theme: 'sunny',
    achievements: {},
    stats: {
      answered: 0, correct: 0, sessions: 0, perfectSessions: 0, bestCombo: 0, coinsEarned: 0,
      purchases: 0, mathSessions: 0, englishSessions: 0, spellingSessions: 0, speedRecords: 0,
    },
    math: { skills: {}, speed: {} },
    english: { units: {}, review: {} },
    spelling: { cards: {}, bestChallenge: 0, stars: {} },
    buddy: {},
    chest: { session: 0, opened: 0 },
    settings: { voiceURI: '', rate: 0.85, sound: true, dailyGoal: 60, scratch: false, grade: 0 },
  };
}

export function migrate(p) {
  const d = defaults();
  for (const [k, v] of Object.entries(d)) {
    if (p[k] === undefined) p[k] = v;
    else if (v && typeof v === 'object' && !Array.isArray(v)) p[k] = { ...v, ...p[k] };
  }
  ensureBuddy(p);
  return p;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const s = parse(raw);
    if (s) {
      lastRaw = raw;
      return s;
    }
  } catch { /* fall through to fresh state */ }
  return emptyState();
}

function emptyState() {
  return { version: 1, profiles: [], currentId: null, lists: [], defs: {} };
}

// Saved text -> state, or null when it is not ours.
function parse(raw) {
  const s = JSON.parse(raw);
  if (!s || !Array.isArray(s.profiles)) return null;
  s.profiles.forEach(migrate);
  s.lists ||= [];
  s.defs ||= {};
  return s;
}

// Bring in what another tab saved since this one last looked. True when players or word lists changed here.
function absorb() {
  let theirs, raw;
  try {
    raw = localStorage.getItem(KEY);
    if (raw === null || raw === lastRaw) return false;
    theirs = parse(raw);
  } catch { /* unreadable: keep our copy */ }
  if (!theirs) return false;
  const content = () => JSON.stringify([state.profiles, state.lists, state.defs]);
  const before = content();
  patchInPlace(state, mergeState(lastRaw === null ? emptyState() : JSON.parse(lastRaw), state, theirs));
  lastRaw = raw;
  return content() !== before;
}

// False when the browser cannot save (storage full or blocked). The game goes on; the listeners hear about it once.
function write() {
  const raw = JSON.stringify(state);
  const failedBefore = saveFailed;
  try {
    localStorage.setItem(KEY, raw);
    lastRaw = raw;
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  listeners.forEach(f => f());
  if (saveFailed && !failedBefore) saveProblemListeners.forEach(f => f());
  return !saveFailed;
}

export function save() {
  absorb();
  write();
}

// Another tab saved, or this tab woke up after a long sleep: take in the new progress and tell the screens.
export function refreshFromStorage() {
  if (!absorb()) return;
  listeners.forEach(f => f());
  outsideListeners.forEach(f => f());
}
export const onOutsideChange = fn => outsideListeners.add(fn);
export const onSaveProblem = fn => saveProblemListeners.add(fn);

export const getState = () => state;
export const onChange = fn => listeners.add(fn);
export const profile = () => state.profiles.find(p => p.id === state.currentId) || null;

export function createProfile(name, avatar, grade = 0) {
  const p = migrate({ id: uid(), name, avatar });
  p.settings.grade = grade;
  state.profiles.push(p);
  state.currentId = p.id;
  save();
  return p;
}

export function switchProfile(id) {
  state.currentId = id;
  save();
}

export function deleteProfile(id) {
  state.profiles = state.profiles.filter(p => p.id !== id);
  if (state.currentId === id) state.currentId = state.profiles[0]?.id || null;
  save();
}

export const exportData = () => JSON.stringify(state, null, 2);

// Check a backup file without changing anything. Returns its state, or throws a message for the parent.
export function readBackup(json) {
  let s = null;
  try {
    s = parse(json);
  } catch { /* not JSON, or players that are not objects */ }
  if (!s || !s.profiles.every(p => p.id && p.name)) throw new Error('This file is not a Brainy Quest backup.');
  if (!s.profiles.length) throw new Error('This backup has no players in it, so nothing was changed.');
  return s;
}

// Put a checked backup in place of everything here: nothing is merged in.
export function restoreBackup(backup) {
  const before = state;
  state = backup;
  if (write()) return;
  state = before;
  listeners.forEach(f => f());
  throw new Error('This browser cannot save right now, so nothing was restored.');
}
