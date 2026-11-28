// Small pictures for lesson cards (English, Science, Coding). SVG strings in theme colors, added to a card's HTML.

const svg = (w, h, label, body) => `<div class="viz-wrap lesson-pic"><svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg></div>`;
const t = (x, y, s, size = 13, weight = 700, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" style="fill:var(--ink)">${s}</text>`;
const ln = (x1, y1, x2, y2, w = 2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--ink);stroke-width:${w};${extra}"/>`;
const head = (x, y, dx, dy) => {
  const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = 9;
  return `<polygon points="${x},${y} ${x - ux * s - uy * s * 0.6},${y - uy * s + ux * s * 0.6} ${x - ux * s + uy * s * 0.6},${y - uy * s - ux * s * 0.6}" style="fill:var(--ink)"/>`;
};
const arrowLine = (x1, y1, x2, y2) => ln(x1, y1, x2, y2) + head(x2, y2, x2 - x1, y2 - y1);
const box = (x, y, w, h, label, rx = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2"/>` + t(x + w / 2, y + h / 2 + 5, label, 13);

// A wave with its wavelength and amplitude marked.
export const WAVE = (() => {
  let d = 'M 20 80';
  for (let x = 20; x <= 300; x += 4) d += ` L ${x} ${(80 - 40 * Math.sin(((x - 20) / 140) * 2 * Math.PI)).toFixed(1)}`;
  return svg(320, 150, 'a wave with wavelength and amplitude', `${ln(15, 80, 305, 80, 1, 'stroke-dasharray:4 4')}<path d="${d}" style="stroke:var(--brand);stroke-width:4;fill:none"/>`
    // crests at x = 55 and x = 195 (y = 40): wavelength is crest to crest, amplitude is the middle line to a crest
    + arrowLine(125, 22, 57, 22) + arrowLine(125, 22, 193, 22) + ln(55, 16, 55, 40, 1) + ln(195, 16, 195, 40, 1) + t(125, 14, 'wavelength')
    + arrowLine(205, 80, 205, 42) + t(212, 66, 'amplitude', 12, 700, 'start'));
})();

// The electromagnetic spectrum from long radio waves to short gamma rays.
export const SPECTRUM = (() => {
  const names = ['radio', 'micro', 'infrared', 'visible', 'UV', 'X-ray', 'gamma'];
  let b = '<defs><linearGradient id="rainbow" x1="0" x2="1"><stop offset="0" stop-color="#e5484d"/><stop offset=".25" stop-color="#ff9f1c"/><stop offset=".5" stop-color="#2ec27e"/><stop offset=".75" stop-color="#3584e4"/><stop offset="1" stop-color="#9141ac"/></linearGradient></defs>';
  names.forEach((n, i) => {
    const x = 10 + i * 44;
    b += `<rect x="${x}" y="30" width="42" height="34" rx="6" style="fill:${i === 3 ? 'url(#rainbow)' : `color-mix(in srgb, var(--brand) ${12 + i * 10}%, transparent)`};stroke:var(--ink);stroke-width:1.5"/>` + t(x + 21, 82, n, 10);
  });
  let d = 'M 12 18';
  for (let x = 12; x <= 314; x += 2) { const k = 0.02 + ((x - 12) / 302) ** 2 * 0.55; d += ` L ${x} ${(18 + 8 * Math.sin((x - 12) * k)).toFixed(1)}`; }
  b += `<path d="${d}" style="stroke:var(--ink);stroke-width:1.5;fill:none"/>`;
  b += arrowLine(160, 104, 40, 104) + t(100, 122, 'longer waves', 11) + arrowLine(170, 104, 300, 104) + t(240, 122, 'more energy', 11);
  return svg(320, 130, 'the electromagnetic spectrum from radio waves to gamma rays', b);
})();

// A food chain: sun, grass, rabbit, fox.
export const FOOD_CHAIN = svg(320, 90, 'a food chain: sun to grass to rabbit to fox',
  [['☀️', 'Sun'], ['🌿', 'grass'], ['🐇', 'rabbit'], ['🦊', 'fox']].map(([e, n], i) => {
    const x = 35 + i * 83;
    return `<text x="${x}" y="45" text-anchor="middle" font-size="32">${e}</text>` + t(x, 78, n, 12) + (i < 3 ? arrowLine(x + 22, 35, x + 60, 35) : '');
  }).join(''));

// Binary place values: 1011 = 8 + 2 + 1 = 11.
export const BINARY = svg(320, 110, 'binary 1011 equals 11', [8, 4, 2, 1].map((v, i) => {
  const x = 20 + i * 62, on = [1, 0, 1, 1][i];
  return t(x + 27, 20, v, 12, 700) + `<rect x="${x}" y="28" width="54" height="44" rx="10" style="fill:${on ? 'var(--brand)' : 'var(--card)'};stroke:var(--ink);stroke-width:2"/>` + `<text x="${x + 27}" y="59" text-anchor="middle" font-size="22" font-weight="800" style="fill:${on ? '#fff' : 'var(--ink)'}">${on}</text>`;
}).join('') + t(285, 56, '= 11', 18, 800) + t(140, 98, '8 + 2 + 1 = 11', 13, 600));

// A flowchart: start, a step, a yes/no decision, end.
export const FLOWCHART = svg(300, 250, 'a flowchart with start, a step, a decision and end',
  `<ellipse cx="150" cy="24" rx="50" ry="18" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2"/>${t(150, 29, 'Start')}`
  + arrowLine(150, 42, 150, 62) + box(90, 62, 120, 34, 'Feed the cat', 4) + arrowLine(150, 96, 150, 118)
  + `<polygon points="150,118 215,150 150,182 85,150" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2"/>${t(150, 155, 'Still hungry?', 12)}`
  + ln(215, 150, 260, 150) + ln(260, 150, 260, 79) + arrowLine(260, 79, 210, 79) + t(240, 143, 'yes', 12)
  + arrowLine(150, 182, 150, 208) + t(162, 198, 'no', 12, 700, 'start')
  + `<ellipse cx="150" cy="226" rx="44" ry="18" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2"/>${t(150, 231, 'End')}`);

// The plot roller coaster.
export const PLOT = svg(330, 170, 'the plot roller coaster: exposition, rising action, climax, falling action, resolution',
  '<path d="M 15 140 L 70 140 Q 140 120 175 40 Q 205 100 250 125 L 315 125" style="stroke:var(--brand);stroke-width:4;fill:none"/>'
  + `<circle cx="175" cy="40" r="6" style="fill:var(--brand)"/>`
  + t(42, 160, 'exposition', 11) + t(128, 92, 'rising action', 11, 700, 'end') + t(175, 26, 'climax', 12, 800)
  + t(205, 88, 'falling action', 11, 700, 'start') + t(282, 145, 'resolution', 11));
