'use strict';
// The garbage truck, a side loader, seen from the curb. Origin is on the road under its middle.
// It is 330 long and 190 tall at scale 1, and faces right.

const ARM_X = -5;                // where along the truck the arm sits
const HOPPER = {x: 34, y: -170}; // where a can empties into the truck
const TAIL = {x: -152, y: -70};  // where the load slides out at the dump
const BAG_COLORS = ['#4a4f66', '#2f7fe0', '#e8413c', '#3fae52', '#8a5bd6', '#ffc928', '#fffaf0'];
const WHEELS = ['steel', 'star', 'flower', 'rainbow'];
const STICKERS = {
  star: r => star(0, 0, r, '#ffd23f'),
  heart: r => { c.beginPath(); c.moveTo(0, r * .9); c.bezierCurveTo(-r * 1.7, -r * .2, -r * .7, -r * 1.3, 0, -r * .35); c.bezierCurveTo(r * .7, -r * 1.3, r * 1.7, -r * .2, 0, r * .9); c.fillStyle = '#ff5c8a'; c.fill(); },
  bolt: r => poly([[r * .3, -r], [-r * .6, r * .15], [-r * .05, r * .15], [-r * .3, r], [r * .6, -r * .2], [r * .05, -r * .2]], '#ffe14d', '#b97b00', 2),
  dino: r => { c.save(); c.scale(r / 24, r / 24); c.fillStyle = '#57c26a'; c.beginPath(); c.ellipse(-2, 6, 15, 10, 0, 0, TAU); c.fill(); line([[8, 3], [15, -13]], '#57c26a', 9); oval(18, -16, 9, 6, '#57c26a'); line([[-14, 7], [-25, 14]], '#57c26a', 6); for (const x of [-9, 5]) rr(x - 3, 10, 7, 12, 2, '#3f9a4b'); for (const [x, y] of [[-12, -3], [-3, -5], [6, -5]]) poly([[x - 4, y + 2], [x, y - 7], [x + 4, y + 2]], '#ff8a1f'); circ(20, -18, 2, INK); c.restore(); },
  banana: r => { c.beginPath(); c.arc(-r * .1, -r * .5, r * 1.05, .15, 2.4); c.arc(-r * .15, -r * .85, r * 1.05, 2.1, .4, true); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#b97b00'; c.lineWidth = 2; c.stroke(); },
};

// What the truck is carrying: loose bags, and what has been squashed.
const newLoad = () => ({loose: [], packed: 0, blade: 0, squash: 0});
const WIN = {x: -139, y: -158, w: 142, h: 50};
function drawLoad(L) {
  c.save(); c.beginPath(); c.roundRect(WIN.x, WIN.y, WIN.w, WIN.h, 9); c.clip();
  c.fillStyle = '#26304a'; c.fill();
  const packW = Math.min(86, L.packed * 4), from = WIN.x + packW, full = 16;
  if (packW) { rr(WIN.x, WIN.y, packW, WIN.h, 0, '#3a4160'); for (let i = 0; i < packW * 1.1; i++) { const px = WIN.x + (i * 37 % 100) / 100 * packW, py = WIN.y + (i * 53 % 100) / 100 * WIN.h; rr(px - 7, py - 3.5, 14, 7, 2, BAG_COLORS[i % 7]); } }
  const bladeX = lerp(WIN.x + WIN.w + 6, from + 10, L.squash), room = bladeX - from;
  L.loose.slice(-16).forEach((b, i) => {
    const col = i / 2 | 0, row = i % 2, x = from + (col + .5) * 20 * clamp(room / Math.max(room, Math.ceil(Math.min(L.loose.length, full) / 2) * 20)), sq = clamp(room / 60, .3, 1);
    b.y += (0 - b.y) * .18; c.save(); c.translate(Math.min(x, bladeX - 6), WIN.y + WIN.h - 12 - row * 20 + b.y); c.scale(sq, 1); thing('bag', 0, 0, .52, b.r, b.c); c.restore();
  });
  if (L.squash > 0) { rr(bladeX, WIN.y - 4, 12, WIN.h + 8, 2, '#ffc928'); for (let i = 0; i < 6; i++) poly([[bladeX, WIN.y + i * 14], [bladeX + 12, WIN.y + i * 14 - 8], [bladeX + 12, WIN.y + i * 14 - 2], [bladeX, WIN.y + i * 14 + 6]], INK); rr(bladeX + 12, WIN.y + WIN.h / 2 - 5, 200, 10, 0, '#b9c4d0'); }
  poly([[WIN.x + 18, WIN.y], [WIN.x + 40, WIN.y], [WIN.x + 14, WIN.y + WIN.h], [WIN.x - 8, WIN.y + WIN.h]], '#ffffff1c');
  c.restore();
  rr(WIN.x, WIN.y, WIN.w, WIN.h, 9, null, '#ffffffcc', 4);
}
function wheel(x, y, r, rot, kind) {
  circ(x, y, r, '#22263a'); ring(x, y, r * .86, '#3b4058', r * .14);
  c.save(); c.translate(x, y); c.rotate(rot);
  const k = WHEELS[kind % 4], q = r * .58;
  if (k === 'steel') { circ(0, 0, q, '#d5dbe2'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; circ(Math.cos(a) * q * .66, Math.sin(a) * q * .66, q * .13, '#6f7b8a'); } circ(0, 0, q * .3, '#8a93a0'); }
  if (k === 'star') { circ(0, 0, q, '#e8413c'); star(0, 0, q * .92, '#fff'); }
  if (k === 'flower') { circ(0, 0, q, '#fff'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; circ(Math.cos(a) * q * .56, Math.sin(a) * q * .56, q * .34, '#ff7fb0'); } circ(0, 0, q * .36, '#ffd23f'); }
  if (k === 'rainbow') { ['#e8413c', '#ffc928', '#3fae52', '#2f7fe0', '#fff'].forEach((f, i) => circ(0, 0, q * (1 - i * .19), f)); poly([[0, 0], [q, -3], [q, 3]], '#ffffff90'); }
  c.restore();
}
// o: paint, wheel, number, sticker, roll (wheel turn), bob, tilt, gate, load, flip, driver, asleep, mud, plain
function truck(x, y, s, o = {}) {
  const p = o.paint || PAINTS[me.paint], dark = shade(p, -.22), light = shade(p, .25), flip = o.flip ? -1 : 1, bob = o.bob || 0;
  const words = (t, tx, ty, size, col, opt) => { c.save(); c.translate(tx, ty); c.scale(flip, 1); text(t, 0, 0, size, col, opt); c.restore(); };
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  if (!o.plain) oval(0, 2, 172, 13, '#0003');
  c.save(); c.translate(0, -bob);
  rr(-150, -56, 300, 20, 5, '#2b2f44'); rr(40, -40, 34, 18, 4, '#454b66');
  // the packer body, which tips up at the dump
  const tilt = o.tilt || 0;
  if (tilt > .02) { const X = 40, Y = -52, dx = X + 146, dy = Y + 50, cx = -146 + dx * Math.cos(-tilt) - dy * Math.sin(-tilt), cy = -50 + dx * Math.sin(-tilt) + dy * Math.cos(-tilt); line([[34, -46], [cx, cy]], '#8a93a0', 14); line([[34, -46], [(34 + cx) / 2, (-46 + cy) / 2]], '#5b647a', 20); }
  c.save(); c.translate(-146, -50); c.rotate(-tilt); c.translate(146, 50);
  rr(-150, -168, 212, 118, [14, 8, 4, 6], p); rr(-150, -74, 212, 24, [0, 0, 4, 6], dark); rr(-142, -168, 198, 5, 2, light);
  for (const rx of [10, 60]) rr(rx - 5, -165, 6, 112, 2, dark);
  rr(8, -174, 54, 12, 5, dark); rr(13, -174, 44, 7, 3, '#1d2236');
  if (o.load) drawLoad(o.load); else { rr(WIN.x, WIN.y, WIN.w, WIN.h, 9, '#26304a', '#ffffffcc', 4); poly([[-121, -155], [-99, -155], [-118, -109], [-137, -109], [-137, -122]], '#ffffff1c'); }
  if (!o.plain) { words(NAME, -82, -89, 30, '#fff', {max: 120}); if (o.sticker !== null) { c.save(); c.translate(35, -110); c.scale(flip, 1); STICKERS[o.sticker || me.sticker]?.(20); c.restore(); } }
  // tailgate swings open from the top
  c.save(); c.translate(-148, -164); c.rotate((o.gate || 0) * 1.5); c.translate(148, 164);
  c.beginPath(); c.moveTo(-146, -168); c.quadraticCurveTo(-176, -160, -170, -92); c.lineTo(-160, -50); c.lineTo(-146, -50); c.closePath(); c.fillStyle = dark; c.fill();
  rr(-162, -84, 9, 14, 3, '#ff5a4d'); rr(-164, -104, 9, 14, 3, '#ffd23f'); c.restore();
  c.restore();
  // cab
  c.beginPath(); c.moveTo(68, -50); c.lineTo(68, -140); c.quadraticCurveTo(68, -150, 78, -150); c.lineTo(132, -150); c.quadraticCurveTo(142, -150, 145, -138); c.lineTo(156, -88); c.lineTo(156, -40); c.lineTo(68, -40); c.closePath(); c.fillStyle = p; c.fill();
  rr(68, -64, 88, 24, [0, 0, 6, 4], dark); rr(76, -150, 56, 5, 2, light);
  poly([[84, -138], [124, -138], [134, -94], [84, -94]], '#bfe8f7', '#fff', 4);
  if (!o.plain) {
    c.save(); poly([[86, -136], [123, -136], [132, -96], [86, -96]]); c.clip();
    circ(106, -108, 15, '#a86b42'); if (o.asleep) { for (const e of [104, 114]) { c.beginPath(); c.arc(e, -108, 3, .2, 2.9); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } } else { circ(105, -108, 2.2, INK); circ(114, -108, 2.2, INK); c.beginPath(); c.arc(109, -105, 6, .3, 2.7); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    c.beginPath(); c.arc(106, -113, 17, Math.PI, 0); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); rr(90, -115, 42, 5, 2, '#eab61c'); rr(88, -97, 40, 10, 5, '#ff8a1f'); c.restore();
    poly([[90, -138], [99, -138], [92, -94], [84, -94], [84, -108]], '#ffffff66');
  }
  rr(80, -92, 58, 48, 5, null, dark, 3); circ(110, -79, 13.5, '#fff'); if (!o.plain) words(me.number, 110, -77.5, 20, INK, {max: 22}); rr(82, -80, 11, 5, 2, light);
  rr(146, -74, 11, 17, 4, o.asleep ? '#8a93a0' : '#fff6bf'); if (o.lights) { const g = c.createLinearGradient(156, 0, 260, 0); g.addColorStop(0, '#fff6bf99'); g.addColorStop(1, '#fff6bf00'); poly([[157, -70], [260, -92], [260, -20], [157, -60]], g); }
  rr(138, -46, 24, 12, 4, '#8a93a0'); line([[146, -132], [156, -132]], '#2b2f44', 4); rr(153, -138, 8, 26, 3, '#2b2f44');
  rr(62, -186, 7, 60, 3, '#8a93a0'); rr(60, -190, 11, 7, 2, '#5b647a');
  const blink = !o.asleep && Math.sin(T * 7) > 0; rr(94, -162, 24, 12, [8, 8, 0, 0], blink ? '#ffb02e' : '#d97a12'); if (blink && !o.plain) circ(106, -158, 17, '#ffcf6b55');
  if (o.mud) for (const m of o.mud) if (m.a > .02) { c.globalAlpha = Math.min(1, m.a * 1.3); splat(m.x, m.y, m.r, m.x, '#7a5636'); c.globalAlpha = 1; }
  c.restore();
  for (const wx of [-108, -46, 106]) { c.beginPath(); c.arc(wx, -30, 35, Math.PI, 0); c.fillStyle = '#1d2236'; c.fill(); wheel(wx, -28, 28, o.roll || 0, o.wheel ?? me.wheel); }
  c.restore();
}
// The arm. g is the height of its grip (0 is the road); hold draws what it carries between boom and claws.
function arm(x, y, s, g, shut, hold) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(ARM_X - 11, -152, 22, 96, 5, '#5b647a'); rr(ARM_X - 5, -148, 10, 88, 3, '#2b2f44');
  const top = Math.min(g, -100), bot = Math.max(g, -70); rr(ARM_X - 7, top, 14, bot - top, 4, '#ffc928'); rr(ARM_X + 1, top, 6, bot - top, 3, '#dba414');
  hold?.();
  const w = lerp(40, 29, shut); rr(ARM_X - w, g - 7, w * 2, 11, 5, '#8a93a0');
  for (const k of [-1, 1]) { rr(ARM_X + k * w - 6, g - 14, 12, 28, 5, '#5b647a'); rr(ARM_X + k * w - (k > 0 ? 14 : -2), g + 4, 12, 8, 4, '#ffc928'); }
  circ(ARM_X, g - 2, 7, '#2b2f44'); c.restore();
}
function splashMud(n) {
  for (let i = 0; i < n && me.mud.length < 15; i++) me.mud.push({x: Math.round(rnd(-138, 145)), y: Math.round(rnd(-128, -56)), r: Math.round(rnd(11, 21)), a: 1});
  save();
}
me.mud = me.mud.filter(m => m && [m.x, m.y, m.r, m.a].every(Number.isFinite));
