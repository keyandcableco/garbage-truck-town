'use strict';
// GARAGE: paint, wheels, number, sticker, horn, and a wash. Whatever he picks is kept everywhere.

const TABS = [['paint', 'PAINT', '#e8413c'], ['wheels', 'WHEELS', '#5b647a'], ['number', 'NUMBER', '#2f7fe0'], ['sticker', 'STICKER', '#ff7fb0'], ['horn', 'HORN', '#8a5bd6'], ['wash', 'WASH', '#1f9c9c']];
const TAB_ART = {
  paint: r => { rr(-r * .5, -r * .45, r * .8, r * .4, 4, '#fff'); line([[r * .3, -r * .25], [r * .5, -r * .25], [r * .5, r * .05], [0, r * .05], [0, r * .5]], '#fff', 5); },
  wheels: r => wheel(0, 0, r * .55, T * .8, me.wheel), number: r => text('123', 0, 2, r * .7, '#fff'), sticker: r => STICKERS.star(r * .55),
  horn: r => ICONS.horn(r * .42), wash: r => { circ(-r * .2, r * .1, r * .32, '#ffffffcc'); circ(r * .25, -r * .1, r * .25, '#ffffffcc'); circ(r * .1, r * .32, r * .18, '#ffffffcc'); },
};
scenes.garage = {
  tab: 'paint', hop: 0, clean: 0,
  enter() { this.tab = me.mud.some(m => m.a > .3) ? 'wash' : 'paint'; this.clean = 0; this.sc = 0; say('garagego', ...(this.tab === 'wash' ? ['scrub'] : [])); },
  layout() {
    const rows = V.w < 640 ? 2 : 1; this.cols = 6 / rows; this.tr = clamp((V.w - 20) / this.cols / 2 - 7, 34, 46); this.tabY = V.h - (this.tr * 2 + 14) * (rows - 1) - this.tr - 14;
    this.optY = this.tabY - this.tr - 58; this.ts = Math.min(V.w / 350, (this.optY - 110) / 235, 1.7); this.fy = this.optY - 54; if (V.tall) this.fy = Math.min(this.fy, V.h * .56); this.tx = V.w / 2;
  },
  choices() {
    if (this.tab === 'paint') return Object.keys(PAINTS).map(k => ({k, color: PAINTS[k], on: me.paint === k, set: () => { me.paint = k; say(k); sfx.splat(); }}));
    if (this.tab === 'wheels') return WHEELS.map((k, i) => ({k, color: '#ffffff', on: me.wheel === i, art: r => wheel(0, 0, r * .8, T, i), set: () => { me.wheel = i; sfx.clunk(); say('wheels'); }}));
    if (this.tab === 'number') return [-1, 1].map(d => ({k: d, color: '#2f7fe0', art: r => text(d < 0 ? '–' : '+', 0, 3, r * 1.5, '#fff'), set: () => { me.number = (me.number + d + 20) % 21; say(`n${me.number}`); sfx.pop(); }}));
    if (this.tab === 'sticker') return Object.keys(STICKERS).map(k => ({k, color: '#ffffff', on: me.sticker === k, art: r => STICKERS[k](r * .6), set: () => { me.sticker = k; say(k); sfx.pop(); }}));
    if (this.tab === 'horn') return HORNS.map((_, i) => ({k: i, color: ['#e8413c', '#ffb800', '#3fae52', '#2f7fe0'][i], on: me.horn === i, art: r => ICONS.horn(r * .5), set: () => { me.horn = i; hush(); sfx.horn(); }}));
    return [{k: 'mud', color: '#c99a6b', art: r => ICONS.mud(r * .62), set: () => { this.clean = 0; splashMud(6); sfx.splat(); say('mud'); const p = this.S(rnd(-100, 100), -90); burst(p.x, p.y, 14, {kind: 'puff', colors: ['#6b4423', '#845a35'], g: 500}); }}];
  },
  buttons() {
    const b = TABS.map(([id, label, color], i) => ({id: 'tab' + id, x: V.w / 2 + (i % this.cols - (this.cols - 1) / 2) * (this.tr * 2 + 14), y: this.tabY + (i / this.cols | 0) * (this.tr * 2 + 14), r: this.tr, color: this.tab === id ? color : shade6(color), label, art: r => { c.translate(0, -r * .06); TAB_ART[id](r * .8); }, down: () => { this.tab = id; say(id, ...(id === 'wash' && me.mud.length ? ['scrub'] : [])); sfx.tap(); }}));
    const o = this.choices(), n = o.length, r = Math.min(42, (V.w - 24) / n / 2 - 5), gap = this.tab === 'number' ? 190 : r * 2 + 12;
    o.forEach((q, i) => b.push({id: 'opt' + q.k, x: V.w / 2 + (i - (n - 1) / 2) * gap, y: this.optY, r: q.on ? r : r * .92, color: q.color, art: q.art, glow: q.on, down: () => { q.set(); this.hop = 1; save(); }}));
    return b;
  },
  S(x, y) { return {x: this.tx + x * this.ts, y: this.fy + y * this.ts}; },
  down(p) { if (petAt(p)) return; if (this.tab === 'wash') this.scrub(p); else if (Math.abs(p.x - this.tx) < 170 * this.ts && p.y < this.fy && p.y > this.fy - 200 * this.ts) { sfx.horn(); this.hop = 1; } },
  move(p) { if (this.tab === 'wash') this.scrub(p); },
  up() { save(); },
  scrub(p) {
    this.at = {x: p.x, y: p.y, t: .5}; if (Math.random() < .5) burst(p.x, p.y, 1, {kind: 'bubble', v: 60, vy: -40, g: -50, r: 13, life: 1.3}); if (T - this.sc > .11) { sfx.scrub(); this.sc = T; }
    const was = me.mud.length; for (const m of me.mud) { const q = this.S(m.x, m.y); if (Math.hypot(q.x - p.x, q.y - p.y) < 46 + m.r * this.ts) m.a -= .09; }
    me.mud = me.mud.filter(m => m.a > .05); if (was && !me.mud.length) { this.clean = 1; say('shiny'); sfx.chime(); save(); }
  },
  draw(dt) {
    const f = this.fy; this.hop = Math.max(0, this.hop - dt * 2.4);
    c.fillStyle = grad(0, f, '#e9705d', '#d8604f'); c.fillRect(0, 0, V.w, V.h); for (let y = 0; y < f; y += 26) for (let x = (y / 26 % 2) * 34 - 34; x < V.w; x += 68) rr(x + 2, y + 2, 64, 22, 2, '#ffffff0e');
    // workshop wall: pegboard, tools, hose, name
    const pw = Math.min(V.w - 40, 560), py = V.tall ? 118 : 92, ph = Math.max(50, Math.min(120, f - 200 * this.ts - py - 14)); if (V.tall && ph > 40) { rr(V.w / 2 - pw / 2, py, pw, ph, 6, '#ecd3a4'); for (let x = 16; x < pw; x += 22) for (let y = 14; y < ph; y += 22) circ(V.w / 2 - pw / 2 + x, py + y, 2, '#c7a873'); const tools = [() => { line([[0, 26], [0, -14]], '#8a93a0', 9); circ(0, -20, 12, '#8a93a0'); circ(0, -26, 6, '#ecd3a4'); }, () => { line([[0, 28], [0, -18]], '#a8764a', 9); rr(-20, -30, 40, 17, 4, '#5b647a'); }, () => { rr(-7, 0, 14, 28, 5, '#e8413c'); line([[0, 0], [0, -28]], '#8a93a0', 6); }, () => { rr(-4, -28, 8, 26, 2, '#a8764a'); rr(-14, -2, 28, 12, 2, '#5b647a'); rr(-14, 10, 28, 18, 2, '#ffc928'); }]; tools.forEach((g, i) => { c.save(); c.translate(V.w / 2 + (i - 1.5) * pw / 4.4, py + ph / 2); g(); c.restore(); }); }
    roadSign(`${NAME}'S GARAGE`, V.w / 2, 46, Math.min(310, V.w - 180), 52, '#2f6fb8');
    c.fillStyle = grad(f - 20, V.h, '#b9bccb', '#8f93a8'); c.fillRect(0, f - 22, V.w, V.h); rr(0, f - 22, V.w, 6, 0, '#7a7e94'); oval(this.tx, f + 4, 190 * this.ts, 20, this.tab === 'wash' ? '#8adaf2' : '#9da1b5');
    truck(this.tx, f, this.ts, {bob: Math.sin(this.hop * Math.PI) * 26, roll: 0, mud: me.mud});
    const roof = this.S(-88, -167), lifted = Math.sin(this.hop * Math.PI) * 26 * this.ts; cat(roof.x, roof.y - lifted, .85 * this.ts, {pose: this.hop > 0 ? 'sit' : 'sleep', shadow: false});
    if (this.clean > 0) { this.clean -= dt * .4; if (Math.random() < dt * 14) { const q = this.S(rnd(-150, 150), rnd(-170, -40)); burst(q.x, q.y, 1, {v: 20, r: 16, g: 0, colors: ['#fff', '#fff6bf']}); } }
    if (this.at && (this.at.t -= dt) > 0 && this.tab === 'wash') { c.save(); c.translate(this.at.x, this.at.y); c.rotate(Math.sin(T * 14) * .1); rr(-34, -22, 68, 44, 12, '#ffd23f'); rr(-34, 8, 68, 14, [0, 0, 12, 12], '#e0a91c'); for (const [a, b] of [[-18, -8], [4, -10], [18, 0], [-6, 2]]) circ(a, b, 4, '#e0a91c'); c.restore(); }
  },
  over() { if (this.tab === 'number') text(me.number, V.w / 2, this.optY + 5, 84, '#fff', {line: INK, lw: 12}); },
  hint() { if (this.tab === 'wash' && me.mud.length) return this.S(me.mud[0].x + Math.sin(T * 3) * 20, me.mud[0].y); const b = this.buttons()[6 + (T / 2 | 0) % this.choices().length]; return b && {x: b.x, y: b.y}; },
};
// a softened tab colour for the ones not in use
function shade6(hex) { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v * .55 + 130 * .45).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); }
