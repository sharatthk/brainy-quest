// Friendly helpers for tutorial cards: a guide character per subject who says the tip in a speech bubble,
// and small animations (letter teams that light up, pictures that build step by step and replay on tap).
import { h } from '../ui.js';
import { speak, speechSupported } from './speech.js';

export const GUIDES = {
  math: { name: 'Hoot', face: '🦉', hello: 'Hi, I am Hoot the owl!' },
  english: { name: 'Bea', face: '🐝', hello: 'Hi, I am Bea the spelling bee!' },
  science: { name: 'Fizz', face: '🐙', hello: 'Hi, I am Fizz the science octopus!' },
  coding: { name: 'Bit', face: '🤖', hello: 'Beep boop, I am Bit the robot!' },
  scratch: { name: 'Zip', face: '🦊', hello: 'Hi, I am Zip the fox!' },
};
export const guideFor = id => GUIDES[id] || GUIDES.math;

// The guide's face next to a speech bubble holding `content` (nodes or text).
export function guideSays(id, content, cls = '') {
  const g = guideFor(id);
  return h('div', { class: `guide ${cls}`.trim() },
    h('span', { class: 'guide-face', 'aria-hidden': 'true' }, g.face),
    h('div', { class: 'guide-bubble' }, h('b', { class: 'guide-name' }, `${g.name}: `), content));
}

// First card greeting: "Hi, I am Bea the spelling bee! Let's learn Vowel Teams!" plus an optional extra line.
export const guideHello = (id, topic, extra = '') => guideSays(id, `${guideFor(id).hello} Let's learn ${topic.replace(/[.?!]+$/, '')}! ${extra}`.trim(), 'hello');

// Every tip box in `root` becomes the guide saying it.
export function tipsToGuide(root, id) {
  root.querySelectorAll('.tip').forEach(t => t.replaceWith(guideSays(id, [...t.childNodes])));
}

// <b class="team-word" data-team="ea">bread</b> becomes a word pill that pops in, then its letter team glows and hops.
// The pieces have no spaces between them, so reading aloud still says "bread".
export function animateTeams(root) {
  root.querySelectorAll('.team-word').forEach((el, w) => {
    const word = el.textContent, team = el.dataset.team || '', at = team ? word.toLowerCase().indexOf(team.toLowerCase()) : -1;
    const parts = at < 0 ? [[word]] : [[word.slice(0, at)], [word.slice(at, at + team.length), 'lt-team'], [word.slice(at + team.length)]];
    el.replaceChildren(...parts.filter(([t]) => t).map(([t, cls]) => (cls ? h('span', { class: cls }, t) : t)));
    el.classList.add('tiles');
    el.style.setProperty('--k', w);
    const sound = el.dataset.sound;
    hearable(el, word, team && sound ? `${word}. ${team.toUpperCase().split('').join(' ')} says ${SPOKEN[sound] || sound}.` : word, team && sound ? `${team} says ${sound}` : '');
  });
}

// How to spell a sound so speech voices say it as a sound, not as letter names (k would be "kay").
const SPOKEN = { ee: 'eee', oo: 'ooo', f: 'fff', k: 'kuh', g: 'guh', sh: 'shh', ul: 'ull' };

// Tap (or Enter on) a word to hear it said, and see it hop. Does nothing without speech.
// `text` is what is said (the word, or the word and its team's sound); `note` is added to the tooltip.
export function hearable(el, word, text = word, note = '') {
  if (!speechSupported()) return el;
  const say = () => {
    speak(text, { rate: 0.8 });
    el.classList.remove('heard');
    void el.offsetWidth; // restart the hop
    el.classList.add('heard');
  };
  Object.assign(el, { tabIndex: 0, title: `Hear "${word}"${note ? `: ${note}` : ''}` });
  el.setAttribute('role', 'button');
  el.addEventListener('click', say);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      say();
    }
  });
  return el;
}

// Plain example words in a phonics card (<i>city, cent, cycle</i>) become words you can tap to hear.
export function hearExamples(root) {
  if (!speechSupported()) return 0;
  let n = 0;
  root.querySelectorAll('i').forEach(el => {
    if (el.children.length || !/^[a-z' ,-]+$/i.test(el.textContent)) return;
    const bits = el.textContent.split(/(,\s*)/);
    el.replaceChildren(...bits.map(b => (/^,/.test(b) || !b ? b : hearable(h('span', { class: 'hear-word' }, b), b))));
    n += bits.filter(b => b && !/^,/.test(b)).length;
  });
  return n + root.querySelectorAll('.tiles[role="button"]').length;
}

// Tap a picture to play its animation again.
export function replayable(el) {
  const play = () => {
    el.classList.remove('play');
    void el.offsetWidth; // restart the CSS animation
    el.classList.add('play');
  };
  if (!el.classList.contains('replay')) {
    el.addEventListener('click', play);
    el.classList.add('replay');
    el.title = 'Tap to play again';
  }
  play();
  return el;
}
