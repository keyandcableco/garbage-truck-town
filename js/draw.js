'use strict';
// Shapes, signs, buttons, and the things in the world: trash, bins, the kid, houses, trees.
// Light comes from the upper left, so shade sits low and to the right.

const INK = '#2b3450';
const PAINTS = {red: '#e8413c', orange: '#ff8a1f', yellow: '#ffc928', green: '#3fae52', blue: '#2f7fe0', purple: '#8a5bd6', pink: '#ff7fb0'};

function shade(hex, k) {         // k below 0 darkens, above 0 lightens
  const n = parseInt(hex.slice(1, 7), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
function rr(x, y, w, h, r, fill, line, lw = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); }
}
function circ(x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); }
function ring(x, y, r, color, lw) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
function oval(x, y, a, b, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, TAU); c.fillStyle = fill; c.fill(); }
function poly(pts, fill, line, lw = 3) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
function line(pts, color, lw) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
function star(x, y, r, fill, rot = 0) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); c.fillStyle = fill; c.fill();
}
const SIGN = 'Overpass, "Arial Black", sans-serif', BOOK = 'Andika, "Comic Sans MS", sans-serif';
// The grown-ups' menu can turn every word into capitals or lowercase. raw leaves a word (or maths) as written.
const cased = s => { s = String(s); return me.letters === 'caps' ? s.toUpperCase() : me.letters === 'lower' ? s.toLowerCase().replace(NAME.toLowerCase(), NAME[0] + NAME.slice(1).toLowerCase()) : s; };
function text(s, x, y, size, fill, {font = SIGN, max = 1e4, align = 'center', line: ln, lw = 6, raw = false} = {}) {
  if (!raw) { s = cased(s); if (me.letters === 'lower' && /[a-z]/.test(s)) font = BOOK; }       // Andika's letters look the way kids write them
  c.font = `${font === BOOK ? 700 : 900} ${size}px ${font}`;
  const w = c.measureText(s).width;
  if (w > max) c.font = `${font === BOOK ? 700 : 900} ${size * max / w}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle';
  if (ln) { c.strokeStyle = ln; c.lineWidth = lw; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
function grad(y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }

function splat(x, y, r, seed, fill) {     // a flat splash of mud with a few drops thrown off it
  c.beginPath(); const n = 9, at = (k, q) => [x + Math.cos(k / n * TAU) * q, y + Math.sin(k / n * TAU) * q];
  c.moveTo(...at(0, r * .7)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...at(i + .5, r * (1.05 + hash(seed + i) * .6)), ...at(i + 1, r * .7));
  c.fillStyle = fill; c.fill(); for (let i = 0; i < 4; i++) { const a = hash(seed + 20 + i) * TAU, d = r * (1.25 + hash(seed + 30 + i) * .5); circ(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.1 + hash(seed + 40 + i) * .12), fill); }
}

// ---------- signs and buttons
function roadSign(s, x, y, w, h = 44, bg = '#1f7a4d') {   // green street sign
  rr(x - w / 2, y - h / 2 + 4, w, h, 8, '#0003'); rr(x - w / 2, y - h / 2, w, h, 8, bg); rr(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 5, null, '#ffffffcc', 2);
  text(s, x, y + h * .05, h * .58, '#fff', {max: w - 22});
}
function wordCard(s, x, y, say) {        // a thing's name, first letter coloured, for reading along
  s = cased(s); c.font = `700 46px ${BOOK}`; const w = Math.max(110, c.measureText(s).width + 56);
  rr(x - w / 2, y - 34 + 5, w, 68, 18, '#0002'); rr(x - w / 2, y - 34, w, 68, 18, '#fff');
  const f = c.measureText(s[0]).width, all = c.measureText(s).width;
  text(s[0], x - all / 2, y + 2, 46, '#e8413c', {font: BOOK, align: 'left', raw: true}); text(s.slice(1), x - all / 2 + f, y + 2, 46, INK, {font: BOOK, align: 'left', raw: true});
}
const ICONS = {
  gear(r) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line([[Math.cos(a) * r * .6, Math.sin(a) * r * .6], [Math.cos(a) * r, Math.sin(a) * r]], '#fff', r * .38); } circ(0, 0, r * .74, '#fff'); circ(0, 0, r * .32, '#8a93a0'); },
  hear(r) { poly([[-r * .9, -r * .35], [-r * .4, -r * .35], [r * .1, -r * .85], [r * .1, r * .85], [-r * .4, r * .35], [-r * .9, r * .35]], '#fff', '#fff', 3); for (const k of [.5, .9]) { c.beginPath(); c.arc(r * .15, 0, r * k, -.8, .8); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); } },
  house(r) { poly([[-r, 0], [0, -r], [r, 0]], INK); rr(-r * .7, -r * .1, r * 1.4, r * .95, 3, INK); rr(-r * .2, r * .25, r * .4, r * .6, 2, '#fff'); },
  go(r) { poly([[-r * .7, -r * .9], [r, 0], [-r * .7, r * .9]], '#fff', '#fff', 6); },
  horn(r) { poly([[-r * .3, -r * .3], [r * .5, -r * .8], [r * .5, r * .8], [-r * .3, r * .3]], '#fff', '#fff', 5); rr(-r * .9, -r * .3, r * .6, r * .6, 4, '#fff'); for (const k of [.8, 1.1]) { c.beginPath(); c.arc(r * .3, 0, r * k, -.6, .6); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); } },
  grab(r) { line([[0, -r], [0, -r * .3]], '#fff', 9); line([[0, -r * .3], [-r * .75, r * .1], [-r * .4, r * .9]], '#fff', 9); line([[0, -r * .3], [r * .75, r * .1], [r * .4, r * .9]], '#fff', 9); },
  crush(r) { rr(-r, -r * .7, r * .4, r * 1.4, 4, '#fff'); rr(r * .6, -r * .7, r * .4, r * 1.4, 4, '#fff'); for (const k of [-1, 1]) poly([[k * r * .45, -r * .3], [k * r * .1, 0], [k * r * .45, r * .3]], '#fff', '#fff', 3); },
  dump(r) { poly([[-r * .9, -r * .1], [r * .7, -r * .9], [r, -r * .3], [-r * .6, r * .5]], '#fff', '#fff', 4); circ(-r * .5, r * .8, r * .2, '#fff'); circ(-r * .95, r * .75, r * .15, '#fff'); circ(-r * .75, r * .45, r * .17, '#fff'); },
  again(r) { c.beginPath(); c.arc(0, 0, r * .75, .5, 5.4); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); poly([[r * .2, -r * .75], [r * 1.05, -r * .95], [r * .8, -r * .1]], '#fff', '#fff', 3); },
  check(r) { line([[-r * .8, r * .05], [-r * .25, r * .65], [r * .85, -r * .6]], '#fff', r * .42); },
  wind(r) { for (const [y, l] of [[-.5, .5], [0, 1], [.5, .6]]) line([[-r, y * r], [l * r, y * r]], '#fff', 8); },
  moon(r) { c.beginPath(); c.arc(0, 0, r, .6, 5.2); c.arc(r * .5, -r * .15, r * .8, 4.6, 1.1, true); c.closePath(); c.fillStyle = '#ffe9a0'; c.fill(); },
  sun(r) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line([[Math.cos(a) * r * .8, Math.sin(a) * r * .8], [Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1]], '#fff', 6); } circ(0, 0, r * .6, '#fff'); },
  truck(r) { truck(0, r * .75, r / 125, {paint: PAINTS[me.paint], plain: true}); },
  mud(r) { splat(0, 0, r * .95, 3, '#7a5636'); },
};
function drawButton(b) {
  const on = held(b.id), r = b.r, y = b.y + (on ? 5 : 0), pulse = b.glow && !on ? 1 + Math.sin(T * 5) * .04 : 1, col = b.color;
  if (b.glow) circ(b.x, b.y, r * (1.18 + Math.sin(T * 5) * .06), '#ffffff77');
  circ(b.x, b.y + 8, r, '#0003'); circ(b.x, b.y + 6, r * pulse, shade(col, -.3)); circ(b.x, y, r * pulse, col);
  c.beginPath(); c.arc(b.x, y, r * .86, 3.5, 5.1); c.strokeStyle = '#ffffff88'; c.lineWidth = r * .08; c.lineCap = 'round'; c.stroke();
  c.save(); c.translate(b.x, y - (b.label ? r * .2 : 0)); ICONS[b.icon]?.(r * (b.label ? .38 : .5)); b.art?.(r); c.restore();
  if (b.label) text(b.label, b.x, y + r * .52, r * .4, b.ink || '#fff', {max: r * 1.5});
}
function hand(x, y) {            // points at what to touch when nobody has touched anything for a while
  const k = (Math.sin(T * 4) + 1) / 2;
  ring(x, y, 20 + k * 16, `rgba(255,255,255,${.9 - k * .6})`, 6);
  c.save(); c.translate(x + 8 + k * 6, y + 12 + k * 10); c.rotate(-.35);
  const hp = () => { c.beginPath(); c.roundRect(-9, 0, 18, 44, 9); c.roundRect(-9, 28, 46, 38, 14); };
  hp(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); hp(); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
function tenFrame(n, total, x, y, art) {     // five to a row, the way kids learn to see 5 and 10
  const cell = 34, rows = Math.ceil(total / 5), w = 5 * cell + 84, h = rows * cell + 16;
  rr(x - w / 2, y + 4, w, h, 16, '#0002'); rr(x - w / 2, y, w, h, 16, '#fff');
  for (let i = 0; i < total; i++) {
    const cx = x - w / 2 + 10 + (i % 5 + .5) * cell, cy = y + 8 + ((i / 5 | 0) + .5) * cell;
    rr(cx - 14, cy - 14, 28, 28, 7, '#e6edf2'); if (i < n) art(cx, cy);
  }
  text(n, x + w / 2 - 37, y + h / 2 + 3, 42, INK, {max: 58});
}

// ---------- trash. Each is drawn about 50 across, centred.
const T_ = {
  bag(k) { const p = k || '#4a4f66'; c.beginPath(); c.moveTo(-6, -16); c.bezierCurveTo(-34, -6, -28, 24, -14, 24); c.lineTo(14, 24); c.bezierCurveTo(28, 24, 34, -6, 6, -16); c.closePath(); c.fillStyle = p; c.fill(); poly([[-6, -14], [-13, -26], [0, -21], [13, -26], [6, -14]], shade(p, -.2)); c.beginPath(); c.ellipse(-12, 2, 4, 10, .4, 0, TAU); c.fillStyle = '#ffffff40'; c.fill(); },
  can() { rr(-14, -22, 28, 44, 5, '#d5dbe2'); rr(-14, -13, 28, 26, 0, '#e8413c'); rr(5, -22, 9, 44, 4, '#0002'); oval(0, -21, 14, 4, '#f2f5f7'); oval(0, -21, 5, 1.8, '#8a93a0'); c.beginPath(); c.moveTo(-14, 5); c.quadraticCurveTo(0, -8, 14, 4); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); },
  cup() { poly([[-15, -14], [15, -14], [10, 24], [-10, 24]], '#fff'); poly([[-13, -1], [13, -1], [11.4, 13], [-11.4, 13]], '#33b3a6'); poly([[5, -14], [15, -14], [10, 24], [3, 24]], '#0001'); rr(-17, -19, 34, 7, 3, '#e3e8ec'); line([[3, -19], [9, -36], [16, -38]], '#ff7fb0', 4); },
  box() { poly([[-24, -8], [4, -2], [4, 24], [-24, 16]], '#d9a566'); poly([[4, -2], [25, -10], [25, 14], [4, 24]], '#b98246'); poly([[-24, -8], [-4, -17], [25, -10], [4, -2]], '#8d5f2f'); poly([[-24, -8], [4, -2], [-3, -14], [-31, -19]], '#e8bb80'); poly([[25, -10], [4, -2], [12, -14], [32, -21]], '#cf9756'); },
  lid() { oval(0, 6, 25, 11, '#8d99a8'); oval(0, 2, 25, 11, '#b9c4d0'); oval(-3, 0, 17, 6, '#d5dde5'); rr(-7, -10, 14, 9, 4, null, '#6f7b8a', 4); },
  jug() { rr(-16, -10, 32, 34, 7, '#fbfbf6'); poly([[-16, -4], [-7, -20], [7, -20], [16, -4]], '#fbfbf6'); rr(-7, -27, 14, 9, 3, '#2f7fe0'); rr(6, -8, 10, 32, 5, '#0001'); rr(7, -9, 13, 20, 8, null, '#dfe3da', 5); rr(-12, 3, 20, 12, 2, '#9ed0f5'); },
  sock() { c.beginPath(); c.moveTo(-10, -24); c.lineTo(9, -24); c.lineTo(9, 4); c.quadraticCurveTo(26, 8, 25, 18); c.quadraticCurveTo(22, 25, 6, 24); c.quadraticCurveTo(-10, 23, -10, 8); c.closePath(); c.save(); c.fillStyle = '#ff7fb0'; c.fill(); c.clip(); for (const y of [-14, -4]) rr(-14, y, 30, 5, 0, '#fff'); circ(-4, 21, 9, '#8a5bd6'); circ(25, 15, 9, '#8a5bd6'); c.restore(); rr(-12, -27, 23, 8, 3, '#8a5bd6'); },
  peel() { const p = (a, b, q, w) => { c.beginPath(); c.moveTo(-5, -12); c.quadraticCurveTo(a, b, q, w); c.quadraticCurveTo(a * .4, b + 14, 5, -8); c.closePath(); }; for (const [f, a] of [['#e0a91c', [18, -4, 28, 18]], ['#ffd23f', [-22, -8, -28, 18]], ['#fff0a8', [-2, 6, 2, 26]]]) { p(...a); c.fillStyle = f; c.fill(); } rr(-5, -26, 9, 17, 3, '#ffd23f'); rr(-4, -28, 7, 6, 2, '#7a5a1e'); },
  core() { c.beginPath(); c.moveTo(-17, -15); c.quadraticCurveTo(0, -22, 17, -15); c.quadraticCurveTo(2, 0, 15, 17); c.quadraticCurveTo(0, 25, -15, 17); c.quadraticCurveTo(-2, 0, -17, -15); c.fillStyle = '#fff3d1'; c.fill(); for (const [y, s] of [[-15, 1], [17, -1]]) { c.beginPath(); c.moveTo(-18, y); c.quadraticCurveTo(0, y - 10 * s, 18, y); c.quadraticCurveTo(0, y + 5 * s, -18, y); c.fillStyle = '#e8413c'; c.fill(); } oval(-3, -1, 2, 4, '#6b4423'); oval(4, 2, 2, 4, '#6b4423'); line([[0, -18], [4, -28]], '#6b4423', 3); },
  bottle() { rr(-11, -8, 22, 33, 6, '#7fd0ee'); poly([[-11, -3], [-5, -18], [5, -18], [11, -3]], '#7fd0ee'); rr(-6, -26, 12, 9, 3, '#2f7fe0'); rr(-11, 3, 22, 11, 0, '#fff'); rr(-8, -4, 4, 26, 2, '#ffffff99'); },
  newspaper() { c.save(); c.rotate(-.1); rr(-23, -20, 46, 40, 3, '#cfd3d6'); rr(-25, -22, 46, 40, 3, '#f7f7f2'); rr(-21, -18, 38, 7, 1, INK); rr(-21, -7, 17, 14, 1, '#9fb4c4'); for (let i = 0; i < 4; i++) rr(0, -7 + i * 5, 17, 2.5, 1, '#a5abb3'); rr(-21, 11, 38, 2.5, 1, '#a5abb3'); c.restore(); },
  jar() { rr(-16, -13, 32, 37, 9, '#cdeedd'); rr(-13, 0, 26, 21, 7, '#c8393f'); rr(-13, -23, 26, 10, 3, '#ffc928'); rr(-11, -8, 5, 26, 3, '#ffffffaa'); },
  diaper() { c.beginPath(); c.moveTo(-26, -14); c.quadraticCurveTo(0, -6, 26, -14); c.lineTo(26, -2); c.quadraticCurveTo(10, 4, 9, 20); c.quadraticCurveTo(0, 26, -9, 20); c.quadraticCurveTo(-10, 4, -26, -2); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#c9d6df'; c.lineWidth = 2.5; c.stroke(); rr(-25, -12, 9, 8, 2, '#7fd0ee'); rr(16, -12, 9, 8, 2, '#7fd0ee'); for (const x of [-12, 2, 15]) { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(x + Math.sin(i * 1.2 + T * 4) * 3, -20 - i * 2.4); c.strokeStyle = '#8cae3c'; c.lineWidth = 3; c.stroke(); } },
  chips() { poly([[-19, -24], [19, -24], [16, -18], [18, 18], [20, 24], [-20, 24], [-18, 18], [-16, -18]], '#8a5bd6'); rr(-19, -26, 38, 6, 1, '#6b43b3'); rr(-20, 20, 40, 6, 1, '#6b43b3'); oval(0, 0, 13, 9, '#ffc928', -.3); oval(0, -1, 8, 5, '#ffe28a', -.3); rr(8, -20, 8, 40, 3, '#0001'); },
  leaf() { c.beginPath(); c.moveTo(-22, 20); c.quadraticCurveTo(-26, -20, 22, -22); c.quadraticCurveTo(24, 20, -22, 20); c.fillStyle = '#d9772b'; c.fill(); line([[-28, 26], [14, -14]], '#8d4a17', 3); line([[-10, 9], [-12, -6]], '#8d4a17', 2); line([[0, -1], [14, 2]], '#8d4a17', 2); },
};
const COLORSH = {circle: ['#e8413c'], square: ['#2f7fe0'], triangle: ['#ffc928']};
function shapeOf(k, r, fill) {
  if (k === 'circle') circ(0, 0, r, fill); else if (k === 'square') rr(-r * .9, -r * .9, r * 1.8, r * 1.8, 4, fill);
  else poly([[0, -r], [r * 1.05, r * .8], [-r * 1.05, r * .8]], fill, fill, 5);
}
function thing(kind, x, y, s = 1, rot = 0, tint) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (kind in COLORSH) { shapeOf(kind, 25, shade(tint || COLORSH[kind][0], -.25)); c.translate(-2, -3); shapeOf(kind, 23, tint || COLORSH[kind][0]); circ(-7, -2, 3, INK); circ(7, -2, 3, INK); c.beginPath(); c.arc(0, 3, 6, .3, 2.8); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  else T_[kind](tint);
  c.restore();
}

// ---------- the rolling can at the curb. Origin is the middle of its foot; it stands 82 tall.
function curbCan(x, y, s, {color = '#2f6fb8', num, lid = 0, rot = 0, full = false} = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -45); c.rotate(rot); c.translate(0, 45);
  if (full) { thing('bag', -9, -84, .6, -.2); thing('cup', 11, -86, .5, .3); }
  circ(-17, -5, 8, '#22263a'); circ(-17, -5, 3, '#8a93a0');
  poly([[-27, -72], [27, -72], [21, 0], [-21, 0]], color); poly([[10, -72], [27, -72], [21, 0], [8, 0]], shade(color, -.22)); poly([[-27, -72], [-20, -72], [-16, 0], [-21, 0]], shade(color, .22));
  rr(-30, -76, 60, 8, 3, shade(color, -.12));
  c.save(); c.translate(-29, -76); c.rotate(-lid * 2.1 - (full ? .35 : 0)); rr(0, -8, 60, 9, 4, shade(color, .12)); rr(48, -11, 9, 5, 2, shade(color, -.1)); c.restore();
  if (num != null) { circ(0, -40, 17, '#fff'); text(num, 0, -38, 24, INK, {max: 26}); }
  c.restore();
}

// ---------- the kid: hard hat and safety vest. Origin is between the feet; stands about 130 tall.
function kid(x, y, s, {walk = 0, dir = 1, reach = 0, bag = 0, wave = false, hold, free = false, both = false, roll} = {}) {     // free: nothing in his hands
  c.save(); c.translate(x, y); oval(0, 0, 34 * s, 9 * s, '#0002'); c.scale(s * dir, s);
  const a = Math.sin(walk) * 11, bob = Math.abs(Math.cos(walk)) * 3 * (walk ? 1 : 0), skin = '#a86b42', vest = '#ff8a1f';
  for (const k of [-1, 1]) { line([[k * 8, -38], [k * 8 + a * k, -8]], '#345a9c', 14); rr(k * 8 + a * k - 9, -11, 24, 11, 5, '#5a3a22'); }
  c.translate(0, -bob); c.rotate(reach * .18);
  if (bag) { const r = 13 + bag * 3; line([[-14, -72], [-30, -56]], '#4a4f66', 6); oval(-34, -46 + r * .3, r, r * 1.12, '#4a4f66'); oval(-38, -52, r * .22, r * .5, '#ffffff33', .4); }
  rr(-20, -82, 40, 48, 12, '#4bb4d8'); rr(-20, -82, 40, 46, 12, vest); rr(-20, -58, 40, 7, 0, '#fff27a'); rr(-14, -82, 7, 46, 2, '#fff27a'); rr(7, -82, 7, 46, 2, '#fff27a'); rr(-3, -82, 6, 46, 0, '#4bb4d8');
  const limb = (...p) => { line(p, '#4bb4d8', 11); circ(...p[p.length - 1], 8, skin); };
  if (roll != null) for (const k of [1, -1]) limb([k * 17, -72], [k * 27, -54], [k * 6 + Math.cos(roll) * 9 * k, -58 + Math.sin(roll) * 11 * k]);
  else if (both) for (const k of [1, -1]) limb([k * 17, -74], [k * 33, -94], [k * 33, -120 + Math.sin(T * 6) * 3]);
  else if (free && !wave) for (const k of [1, -1]) limb([k * 17, -72], [k * 31, -58 + a * .4 * k], [k * 30, -42 + a * k * .7]);
  else if (wave) { line([[17, -74], [34, -92 + Math.sin(T * 9) * 3], [36 + Math.sin(T * 9) * 7, -116]], '#4bb4d8', 10); circ(36 + Math.sin(T * 9) * 7, -120, 8, skin); }
  else { const hx = 34 + reach * 8, hy = -56 + reach * 26; line([[17, -72], [hx, hy]], '#4bb4d8', 11); line([[hx, hy], [hx + 22, hy + 26 + reach * 6]], '#8a93a0', 5); line([[hx + 16, hy + 32 + reach * 6], [hx + 22, hy + 26 + reach * 6], [hx + 30, hy + 30 + reach * 6]], '#e8413c', 5); circ(hx, hy, 8, skin); if (hold) thing(hold, hx + 24, hy + 44 + reach * 6, .6); }
  circ(0, -102, 23, skin); circ(-21, -101, 5, skin); oval(2, -112, 23, 14, '#2a1a14');
  circ(2, -101, 22, skin); circ(9, -103, 3.4, INK); circ(-6, -103, 3.4, INK); c.beginPath(); c.arc(2, -97, 8, .25, 2.9); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); circ(15, -95, 4, '#d4835a88'); circ(-12, -95, 4, '#d4835a88');
  c.beginPath(); c.arc(1, -110, 25, Math.PI, 0); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); rr(-5, -137, 12, 27, 5, '#ffe27a'); rr(-26, -113, 60, 7, 3, '#eab61c');
  c.restore();
}

// ---------- scenery
function sky(h, a = '#4fb9e6', b = '#d4f1f7') { c.fillStyle = grad(0, h, a, b); c.fillRect(0, 0, V.w, h + 2); }
function cloud(x, y, s) { c.fillStyle = '#f4fbff'; c.beginPath(); for (const [a, b, r] of [[-34, 4, 20], [-8, -8, 28], [24, 0, 22], [44, 8, 14]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.fill(); rr(x - 54 * s, y + 6 * s, 112 * s, 18 * s, 9 * s, '#f4fbff'); }
function clouds(shift = 0) { for (let i = 0; i < 4; i++) { const w = V.w + 260, x = ((i * w / 4 + T * 6 - shift) % w + w) % w - 130; cloud(x, 70 + (i * 47) % 90 + (V.tall ? 60 : 0), .7 + (i % 3) * .2); } }
function hills(y, color, amp, shift, len) { c.beginPath(); c.moveTo(0, V.h); for (let x = 0; x <= V.w + 20; x += 20) c.lineTo(x, y - amp * (.5 + .5 * Math.sin((x + shift) / len) * Math.cos((x + shift) / len / 2.7))); c.lineTo(V.w + 20, V.h); c.fillStyle = color; c.fill(); }
function tree(x, y, s, col = '#3f9a4b') {
  oval(x, y, 34 * s, 7 * s, '#0002'); rr(x - 7 * s, y - 52 * s, 14 * s, 54 * s, 5 * s, '#8a5a34');
  for (const [a, b, r] of [[-22, -66, 26], [20, -64, 27], [0, -92, 32]]) circ(x + a * s, y + b * s, r * s, shade(col, -.13));
  for (const [a, b, r] of [[-26, -71, 21], [14, -70, 21], [-6, -98, 26]]) circ(x + a * s, y + b * s, r * s, col); circ(x - 14 * s, y - 106 * s, 9 * s, shade(col, .18));
}
function flower(x, y, s, col) { line([[x, y], [x, y - 20 * s]], '#2f8a43', 4 * s); oval(x + 6 * s, y - 7 * s, 6 * s, 3 * s, '#2f8a43', -.5); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3; circ(x + Math.cos(a) * 7 * s, y - 24 * s + Math.sin(a) * 7 * s, 5.5 * s, col); } circ(x, y - 24 * s, 4.5 * s, '#ffd23f'); }
function mailbox(x, y, s, num) { oval(x, y, 14 * s, 4 * s, '#0002'); rr(x - 5 * s, y - 62 * s, 10 * s, 62 * s, 3, '#a8764a'); rr(x - 24 * s, y - 98 * s, 48 * s, 38 * s, [19 * s, 19 * s, 4, 4], '#f4f6f8'); rr(x + 8 * s, y - 98 * s, 16 * s, 38 * s, [4, 19 * s, 4, 4], '#0001'); rr(x + 24 * s, y - 96 * s, 5 * s, 22 * s, 2, '#e8413c'); rr(x + 24 * s, y - 100 * s, 14 * s, 10 * s, 2, '#e8413c'); text(num, x, y - 77 * s, 27 * s, INK, {max: 40 * s}); }
const WALLS = ['#f7c98b', '#f2a0a0', '#a9d5e8', '#f5e08a', '#c9b6e4', '#b9e0b0'], ROOFS = ['#a5463c', '#5b5f86', '#8a5a34', '#3d6f78'];
function house(x, y, s, i, num, happy) {       // origin: middle of the front step
  const w = 190 * s, h = 112 * s, wall = WALLS[i % 6], roof = ROOFS[i % 4];
  oval(x, y, w * .56, 9 * s, '#0002'); rr(x + 40 * s, y - h - 74 * s, 22 * s, 50 * s, 2, '#9b5a4a');
  rr(x - w / 2, y - h, w, h, 3, wall); rr(x + w * .22, y - h, w * .28, h, 3, '#0000000f');
  poly([[x - w * .57, y - h + 6 * s], [x - w * .3, y - h - 62 * s], [x + w * .3, y - h - 62 * s], [x + w * .57, y - h + 6 * s]], roof); rr(x - w * .57, y - h + 1 * s, w * 1.14, 9 * s, 3, shade(roof, -.25));
  rr(x - 18 * s, y - 68 * s, 36 * s, 68 * s, [18 * s, 18 * s, 0, 0], shade(roof, .1)); circ(x + 9 * s, y - 32 * s, 3 * s, '#ffd23f');
  for (const k of [-1, 1]) { const wx = x + k * 62 * s, wy = y - 60 * s; rr(wx - 22 * s, wy - 24 * s, 44 * s, 46 * s, 4, '#fff'); rr(wx - 18 * s, wy - 20 * s, 36 * s, 38 * s, 2, '#5c86a8');
    if (happy && k < 0) { const b = Math.sin(T * 8) * 3 * s; c.save(); c.beginPath(); c.rect(wx - 18 * s, wy - 20 * s, 36 * s, 38 * s); c.clip(); circ(wx - 3 * s, wy + 4 * s, 11 * s, ['#f0c09a', '#8f5a3a', '#d99b6c'][i % 3]); oval(wx - 3 * s, wy - 4 * s, 11 * s, 6 * s, ['#7a4a22', '#22181a', '#c9c3bb'][i % 3]); circ(wx - 7 * s, wy + 4 * s, 1.6 * s, INK); circ(wx + 1 * s, wy + 4 * s, 1.6 * s, INK); c.beginPath(); c.arc(wx - 3 * s, wy + 7 * s, 4 * s, .2, 2.9); c.strokeStyle = INK; c.lineWidth = 1.6 * s; c.stroke(); rr(wx - 14 * s, wy + 15 * s, 22 * s, 9 * s, 4, '#ff7fb0'); line([[wx + 9 * s, wy + 16 * s], [wx + 12 * s + b, wy + 2 * s]], ['#f0c09a', '#8f5a3a', '#d99b6c'][i % 3], 5 * s); c.restore(); }
    rr(wx - 25 * s, wy + 20 * s, 50 * s, 8 * s, 2, '#a8764a'); for (let q = 0; q < 4; q++) circ(wx - 18 * s + q * 12 * s, wy + 18 * s, 5 * s, ['#ff7fb0', '#ffd23f', '#e8413c', '#fff'][(q + i) % 4]); }
  if (num != null) { rr(x - 17 * s, y - 100 * s, 34 * s, 26 * s, 5, '#fff'); text(num, x, y - 86 * s, 20 * s, INK); }
}
