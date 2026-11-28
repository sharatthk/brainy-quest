// Small geometry drawings (SVG strings) for questions: points, lines, rays, segments, planes, line pairs,
// quadrilaterals with tick and right-angle marks, and parallel lines cut by a transversal with numbered angles.
// Pure (no DOM); colors come from the theme's CSS variables so they work in light and dark.

const ink = 'stroke:var(--ink);stroke-width:3;fill:none;stroke-linecap:round';
const svg = (w, h, label, body) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" style="fill:var(--brand)"/>`;
const label = (x, y, s, size = 15) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" style="fill:var(--ink)">${s}</text>`;
const seg = (x1, y1, x2, y2, style = ink) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="${style}"/>`;
// An arrowhead at (x, y) pointing in direction (dx, dy).
function arrow(x, y, dx, dy) {
  const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = 11;
  const p = (a, b) => `${(x - ux * s + a * -uy * s * 0.6).toFixed(1)},${(y - uy * s + a * ux * s * 0.6).toFixed(1)}`;
  return `<polygon points="${x},${y} ${p(1)} ${p(-1)}" style="fill:var(--ink)"/>`;
}
const rot = (x, y, cx, cy, deg) => {
  const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

// 'point' | 'segment' | 'ray' | 'line' | 'plane', tilted by `tilt` degrees.
export function figure(kind, tilt = 0) {
  const W = 260, H = 110, cx = W / 2, cy = H / 2;
  const [ax, ay] = rot(50, cy, cx, cy, tilt), [bx, by] = rot(210, cy, cx, cy, tilt);
  let body = '';
  if (kind === 'point') body = dot(cx, cy) + label(cx + 14, cy - 10, 'A');
  if (kind === 'segment') body = seg(ax, ay, bx, by) + dot(ax, ay) + dot(bx, by) + label(ax, ay - 14, 'A') + label(bx, by - 14, 'B');
  if (kind === 'ray') {
    const [ex, ey] = rot(240, cy, cx, cy, tilt);
    body = seg(ax, ay, ex, ey) + arrow(ex, ey, ex - ax, ey - ay) + dot(ax, ay) + label(ax, ay - 14, 'A') + dot(bx - 40, by + (ay - by) * 0.25) + label(bx - 40, by + (ay - by) * 0.25 - 14, 'B');
  }
  if (kind === 'line') {
    const [sx, sy] = rot(20, cy, cx, cy, tilt), [ex, ey] = rot(240, cy, cx, cy, tilt);
    body = seg(sx, sy, ex, ey) + arrow(ex, ey, ex - sx, ey - sy) + arrow(sx, sy, sx - ex, sy - ey) + dot(ax + 20, ay + (by - ay) * 0.12) + label(ax + 20, ay + (by - ay) * 0.12 - 14, 'A') + dot(bx - 20, by - (by - ay) * 0.12) + label(bx - 20, by - (by - ay) * 0.12 - 14, 'B');
  }
  if (kind === 'plane') body = `<polygon points="60,85 110,25 230,25 180,85" style="fill:color-mix(in srgb, var(--brand) 22%, transparent);stroke:var(--ink);stroke-width:2.5"/>` + label(145, 62, 'P');
  return svg(W, H, `a ${kind}`, body);
}

// Two lines: 'parallel' | 'perpendicular' | 'intersecting', turned by `tilt` degrees.
export function linePair(kind, tilt = 0) {
  const W = 240, H = 170, cx = W / 2, cy = H / 2;
  const L = (x1, y1, x2, y2) => {
    const [a, b] = rot(x1, y1, cx, cy, tilt), [c, d] = rot(x2, y2, cx, cy, tilt);
    return seg(a, b, c, d) + arrow(c, d, c - a, d - b) + arrow(a, b, a - c, b - d);
  };
  let body = '';
  if (kind === 'parallel') body = L(30, cy - 30, 210, cy - 30) + L(30, cy + 30, 210, cy + 30);
  if (kind === 'perpendicular') {
    const [p1, p2] = rot(cx + 14, cy, cx, cy, tilt), [q1, q2] = rot(cx + 14, cy - 14, cx, cy, tilt), [r1, r2] = rot(cx, cy - 14, cx, cy, tilt);
    body = L(30, cy, 210, cy) + L(cx, 15, cx, H - 15) + `<polyline points="${p1},${p2} ${q1},${q2} ${r1},${r2}" style="stroke:var(--ink);stroke-width:2;fill:none"/>`;
  }
  if (kind === 'intersecting') body = L(30, cy - 45, 210, cy + 45) + L(40, cy + 55, 200, cy - 55);
  return svg(W, H, `two ${kind} lines`, body);
}

// Quadrilaterals with equal-side ticks and right-angle marks. size: [a, b] in px-ish units for variety.
export function quad(kind, [a, b] = [90, 60]) {
  const W = 240, H = 150, x0 = (W - a) / 2, y0 = (H - b) / 2;
  let pts;
  if (kind === 'square') { const q = Math.max(b, 75), sx = (W - q) / 2, sy = (H - q) / 2; pts = [[sx, sy], [sx + q, sy], [sx + q, sy + q], [sx, sy + q]]; }
  if (kind === 'rectangle') pts = [[x0, y0], [x0 + a, y0], [x0 + a, y0 + b], [x0, y0 + b]];
  if (kind === 'parallelogram') pts = [[x0 + 25, y0], [x0 + a + 25, y0], [x0 + a - 15, y0 + b], [x0 - 15, y0 + b]];
  if (kind === 'rhombus') { const side = 84, h = 62, d = Math.sqrt(side * side - h * h), sx = (W - side - d) / 2, sy = (H - h) / 2; pts = [[sx + d, sy], [sx + d + side, sy], [sx + side, sy + h], [sx, sy + h]]; } // leaning, all sides equal
  if (kind === 'trapezoid') pts = [[x0 + 25, y0], [x0 + a - 15, y0], [x0 + a + 15, y0 + b], [x0 - 15, y0 + b]];
  const poly = `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:3"/>`;
  // Tick marks: same count of ticks on sides of equal length.
  const tick = (i, n) => {
    const [p, q] = [pts[i], pts[(i + 1) % 4]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
    const ux = dx / l, uy = dy / l;
    let t = '';
    for (let k = 0; k < n; k++) {
      const o = (k - (n - 1) / 2) * 6, x = mx + ux * o, y = my + uy * o;
      t += seg(x - uy * 7, y + ux * 7, x + uy * 7, y - ux * 7, 'stroke:var(--ink);stroke-width:2');
    }
    return t;
  };
  const right = i => {
    const p = pts[i], q = pts[(i + 1) % 4], r = pts[(i + 3) % 4], s = 12;
    const u = [(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1])];
    const v = [(r[0] - p[0]) / Math.hypot(r[0] - p[0], r[1] - p[1]), (r[1] - p[1]) / Math.hypot(r[0] - p[0], r[1] - p[1])];
    return `<polyline points="${p[0] + u[0] * s},${p[1] + u[1] * s} ${p[0] + (u[0] + v[0]) * s},${p[1] + (u[1] + v[1]) * s} ${p[0] + v[0] * s},${p[1] + v[1] * s}" style="stroke:var(--ink);stroke-width:2;fill:none"/>`;
  };
  let marks = '';
  if (kind === 'square') marks = [0, 1, 2, 3].map(i => tick(i, 1) + right(i)).join('');
  if (kind === 'rectangle') marks = tick(0, 1) + tick(2, 1) + tick(1, 2) + tick(3, 2) + [0, 1, 2, 3].map(right).join('');
  if (kind === 'rhombus') marks = [0, 1, 2, 3].map(i => tick(i, 1)).join('');
  if (kind === 'parallelogram') marks = tick(0, 1) + tick(2, 1) + tick(1, 2) + tick(3, 2);
  return svg(W, H, `a four-sided shape`, poly + marks);
}

// Two parallel lines cut by a transversal at `theta` degrees (acute, 35 to 80). Angles are numbered:
// upper crossing 1 (top left), 2 (top right), 3 (bottom left), 4 (bottom right); lower crossing 5 to 8 the same way.
// Angles 2, 3, 6, 7 equal theta; 1, 4, 5, 8 equal 180 - theta.
export function transversal(theta, marked = []) {
  const W = 280, H = 200, y1 = 65, y2 = 140, t = (theta * Math.PI) / 180;
  const dx = (y2 - y1) / Math.tan(t), xA = 140 - dx / 2, xB = 140 + dx / 2; // upper crossing is to the right (line goes up-right)
  const [X1, X2] = [xB, xA];
  const ext = 52, ux = Math.cos(t), uy = -Math.sin(t);
  let body = '';
  for (const y of [y1, y2]) body += seg(15, y, W - 15, y) + arrow(W - 15, y, 1, 0) + arrow(15, y, -1, 0);
  const sx = X2 - ux * ext, sy = y2 - uy * ext, ex = X1 + ux * ext, ey = y1 + uy * ext;
  body += seg(sx, sy, ex, ey) + arrow(ex, ey, ux, uy) + arrow(sx, sy, -ux, -uy);
  // parallel marks (arrows on the lines) so kids see they are parallel
  for (const y of [y1, y2]) body += `<polyline points="${W - 70},${y - 6} ${W - 62},${y} ${W - 70},${y + 6}" style="stroke:var(--ink);stroke-width:2;fill:none"/>`;
  // Each number sits on the bisector of its angle: narrow (acute) angles get a little more room.
  const at = (x, y, deg, acute) => {
    const b = (deg * Math.PI) / 180, d = acute ? 30 : 22;
    return [x + Math.cos(b) * d, y - Math.sin(b) * d + 5];
  };
  const spots = (x, y) => [
    at(x, y, (theta + 180) / 2, false), // 1 top left
    at(x, y, theta / 2, true), // 2 top right
    at(x, y, 180 + theta / 2, true), // 3 bottom left
    at(x, y, (180 + theta + 360) / 2, false), // 4 bottom right
  ];
  [...spots(X1, y1), ...spots(X2, y2)].forEach(([x, y], i) => {
    const on = marked.includes(i + 1);
    body += on ? `<circle cx="${x}" cy="${y - 5}" r="11" style="fill:color-mix(in srgb, var(--brand) 30%, transparent)"/>` : '';
    body += label(x, y, i + 1, 14);
  });
  return svg(W, H, 'two parallel lines crossed by a transversal, with angles numbered 1 to 8', body);
}

// Which equal/supplementary relation two numbered angles have (for steps).
export function angleRelation(a, b) {
  const pair = [a, b].sort((p, q) => p - q).join('-');
  const names = {
    '1-5': 'corresponding', '2-6': 'corresponding', '3-7': 'corresponding', '4-8': 'corresponding',
    '3-6': 'alternate interior', '4-5': 'alternate interior', '1-8': 'alternate exterior', '2-7': 'alternate exterior',
    '3-5': 'same-side interior', '4-6': 'same-side interior', '1-7': 'same-side exterior', '2-8': 'same-side exterior',
    '1-4': 'vertical', '2-3': 'vertical', '5-8': 'vertical', '6-7': 'vertical',
    '1-2': 'a linear pair', '1-3': 'a linear pair', '2-4': 'a linear pair', '3-4': 'a linear pair',
    '5-6': 'a linear pair', '5-7': 'a linear pair', '6-8': 'a linear pair', '7-8': 'a linear pair',
  };
  return names[pair] || null;
}
export const ACUTE_ANGLES = [2, 3, 6, 7];

// ---------------- Angles, area, circles, solids ----------------

const thin = 'stroke:var(--ink);stroke-width:2;fill:none';
const dash = 'stroke:var(--ink);stroke-width:2;fill:none;stroke-dasharray:5 4';
const fillShape = 'fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:3';
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
const arc = (cx, cy, r, from, to) => {
  const [x1, y1] = polar(cx, cy, r, from), [x2, y2] = polar(cx, cy, r, to);
  return `<path d="M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${x2} ${y2}" style="${thin}"/>`;
};

// Two angles side by side that make a right angle (total 90) or a straight line (total 180).
// `known` is drawn and labeled with its degrees, the other gets "?".
export function anglePair(known, total) {
  const W = 260, H = total === 90 ? 190 : 150, cx = total === 90 ? 50 : 130, cy = H - 30;
  const R = total === 90 ? 150 : 110;
  let body = '';
  const ray = deg => { const [x, y] = polar(cx, cy, R, deg); return seg(cx, cy, x, y) + arrow(x, y, x - cx, y - cy); };
  body += ray(0) + ray(total) + ray(known);
  if (total === 180) body = seg(cx - R, cy, cx + R, cy) + arrow(cx + R, cy, 1, 0) + arrow(cx - R, cy, -1, 0) + ray(known);
  body += arc(cx, cy, 34, 0, known) + arc(cx, cy, 46, known, total);
  const [lx, ly] = polar(cx, cy, 62, known / 2), [qx, qy] = polar(cx, cy, 70, (known + total) / 2);
  body += label(lx + 4, ly + 5, `${known}°`, 14) + label(qx, qy + 5, '?', 16);
  if (total === 90) body += label(cx + R * 0.55, cy + 20, 'together: 90°', 12);
  else body += label(cx, cy + 22, 'a straight line: 180°', 12);
  return svg(W, H, total === 90 ? 'a right angle split into two angles' : 'a straight line split into two angles', body);
}

// A triangle with its angles labeled; one is "?".
export function triangleAngles(a, b) {
  const W = 240, H = 160;
  const pts = [[30, 135], [210, 135], [95, 25]];
  let body = `<polygon points="${pts.map(p => p.join(',')).join(' ')}" style="${fillShape}"/>`;
  body += label(62, 125, `${a}°`, 13) + label(178, 125, `${b}°`, 13) + label(98, 55, '?', 16);
  return svg(W, H, 'a triangle with two angles labeled', body);
}

// Rectangle, triangle (with dashed height), parallelogram or trapezoid with labeled measurements.
export function areaShape(kind, dims, unit = '') {
  const W = 250, H = 170;
  const u = v => `${v}${unit ? ` ${unit}` : ''}`;
  let body = '';
  if (kind === 'rectangle') {
    body = `<rect x="45" y="35" width="160" height="95" style="${fillShape}"/>` + label(125, 152, u(dims.l), 14) + label(25, 88, u(dims.w), 14);
  }
  if (kind === 'triangle') {
    body = `<polygon points="35,135 215,135 140,30" style="${fillShape}"/>` + seg(140, 30, 140, 135, dash) + `<polyline points="140,123 152,123 152,135" style="${thin}"/>` + label(125, 156, u(dims.b), 14) + label(118, 100, u(dims.h), 14);
  }
  if (kind === 'parallelogram') {
    body = `<polygon points="70,35 225,35 180,130 25,130" style="${fillShape}"/>` + seg(70, 35, 70, 130, dash) + `<polyline points="70,118 82,118 82,130" style="${thin}"/>` + label(102, 152, u(dims.b), 14) + label(96, 92, u(dims.h), 14);
  }
  if (kind === 'trapezoid') {
    body = `<polygon points="80,40 170,40 220,130 30,130" style="${fillShape}"/>` + seg(80, 40, 80, 130, dash) + `<polyline points="80,118 92,118 92,130" style="${thin}"/>` + label(125, 30, u(dims.top), 14) + label(125, 152, u(dims.bottom), 14) + label(106, 94, u(dims.h), 14);
  }
  return svg(W, H, `a ${kind} with its measurements`, body);
}

// A circle with its radius or diameter drawn and labeled.
export function circleFig(show, value, unit = '') {
  const W = 200, H = 180, cx = 100, cy = 90, r = 70;
  let body = `<circle cx="${cx}" cy="${cy}" r="${r}" style="${fillShape}"/>` + `<circle cx="${cx}" cy="${cy}" r="3.5" style="fill:var(--ink)"/>`;
  if (show === 'radius') body += seg(cx, cy, cx + r, cy) + label(cx + r / 2, cy - 8, `r = ${value}${unit ? ` ${unit}` : ''}`, 13);
  else body += seg(cx - r, cy, cx + r, cy) + label(cx, cy - 8, `d = ${value}${unit ? ` ${unit}` : ''}`, 13);
  return svg(W, H, `a circle with its ${show} labeled`, body);
}

// Simple 3D sketches (front face plus a slanted back): box, cube, triangular prism, square pyramid,
// triangular pyramid, cylinder, cone. Optional labels for length, width, height or radius.
export function solid(kind, dims = {}) {
  const W = 230, H = 195, dx = 36, dy = -26;
  const back = 'stroke:var(--ink);stroke-width:2;fill:none;stroke-dasharray:4 4';
  const face = 'fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2.5';
  let body = '';
  if (kind === 'box' || kind === 'cube') {
    const w = kind === 'cube' ? 95 : 120, h = 95, x = 48, y = 60;
    body += `<polygon points="${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}" style="${face}"/>`;
    body += `<polygon points="${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" style="${face}"/>`;
    body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="${face}"/>`;
    body += seg(x, y + h, x + dx, y + h + dy, back) + seg(x + dx, y + h + dy, x + w + dx, y + h + dy, back) + seg(x + dx, y + dy, x + dx, y + h + dy, back);
    if (dims.l) body += label(x + w / 2, y + h + 20, dims.l, 13);
    if (dims.h) body += label(x - 24, y + h / 2 + 4, dims.h, 13);
    if (dims.w) body += label(x + w + dx / 2 + 16, y + h + dy / 2 + 6, dims.w, 13);
  }
  if (kind === 'triangular prism') {
    // front triangle A B C, back triangle shifted up and to the right
    const A = [30, 150], B = [110, 150], C = [70, 80], o = [90, -40], P = q => [q[0] + o[0], q[1] + o[1]];
    const [A2, B2, C2] = [P(A), P(B), P(C)];
    body += `<polygon points="${C.join(',')} ${C2.join(',')} ${B2.join(',')} ${B.join(',')}" style="${face}"/>`;
    body += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" style="${face}"/>`;
    body += seg(...A, ...A2, back) + seg(...A2, ...B2, back) + seg(...A2, ...C2, back);
  }
  if (kind === 'square pyramid' || kind === 'triangular pyramid') {
    const top = [115, 25];
    const base = kind === 'square pyramid' ? [[40, 140], [160, 140], [195, 112], [75, 112]] : [[45, 145], [175, 145], [120, 112]];
    body += `<polygon points="${top.join(',')} ${base[0].join(',')} ${base[1].join(',')}" style="${face}"/>`;
    body += `<polygon points="${top.join(',')} ${base[1].join(',')} ${base[2].join(',')}" style="${face}"/>`;
    for (let i = 2; i < base.length; i++) body += seg(...top, ...base[i], back);
    body += seg(...base[base.length - 1], ...base[0], back) + (base.length === 4 ? seg(...base[2], ...base[3], back) : '');
    if (dims.h) body += seg(top[0], top[1], top[0], 128, back) + label(178, 62, `h = ${dims.h}`, 13);
  }
  if (kind === 'cylinder' || kind === 'cone') {
    const cx = 115, top = 35, bot = 140, rx = 65, ry = 17;
    body += `<ellipse cx="${cx}" cy="${bot}" rx="${rx}" ry="${ry}" style="${face}"/>`;
    if (kind === 'cylinder') body += `<rect x="${cx - rx}" y="${top}" width="${2 * rx}" height="${bot - top}" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:none"/>` + seg(cx - rx, top, cx - rx, bot) + seg(cx + rx, top, cx + rx, bot) + `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" style="${face}"/>`;
    else body += `<polygon points="${cx},${top - 10} ${cx - rx},${bot} ${cx + rx},${bot}" style="fill:color-mix(in srgb, var(--brand) 18%, transparent);stroke:var(--ink);stroke-width:2.5"/>` + seg(cx, top - 10, cx, bot, back);
    if (dims.r) body += seg(cx, bot, cx + rx, bot, 'stroke:var(--ink);stroke-width:2') + label(cx + rx / 2, bot + ry + 15, `r = ${dims.r}`, 13);
    if (dims.h) body += label(cx + rx + 18, (top + bot) / 2 + 4, dims.h, 13);
  }
  return svg(W, H, `a ${kind}`, body);
}
