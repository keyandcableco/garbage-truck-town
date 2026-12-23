'use strict';
// GROWN-UPS: hold the grey gear for three seconds, then give a birth year (it isn't saved). A maths
// question would be no lock at all here: the child is learning to answer those.

const GROWN = {id: 'grown', x: 40, y: 40, r: 23, icon: 'gear', color: '#8a93a0', down: () => { scenes.town.hold = .001; }};
const LOCK_S = 3;
function growing(dt) {            // called by the map, and by the sleeping truck, while they draw
  const t = scenes.town; if (me.prize && !t.hold && sceneName === 'town') { circ(GROWN.x + 18, GROWN.y - 17, 9, '#fff'); circ(GROWN.x + 18, GROWN.y - 17, 6.5, '#ff8a1f'); }        // a coloring page is waiting to be printed
  if (!t.hold) return;
  if (!held('grown')) { if (t.hold < 1) say('grownups'); t.hold = 0; return; }
  t.hold += dt; c.beginPath(); c.arc(GROWN.x, GROWN.y, 33, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(t.hold / LOCK_S)); c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  if (t.hold >= LOCK_S) { t.hold = 0; go('gate'); }
}
const plain = (s, x, y, size, fill, o = {}) => text(s, x, y, size, fill, {font: BOOK, raw: true, ...o});
const tapped = (p, list) => list.find(b => Math.abs(p.x - b.x) <= b.w / 2 + 3 && Math.abs(p.y - b.y) <= b.h / 2 + 3);
function chip(b) {
  rr(b.x - b.w / 2, b.y - b.h / 2 + 3, b.w, b.h, 10, '#0002'); rr(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 10, b.on ? '#1f7a4d' : '#fff', b.on ? null : '#aab2bf', 2);
  plain(b.t, b.x, b.y + 2, b.size || 22, b.on ? '#fff' : INK, {max: b.w - 14});
}
scenes.gate = {
  enter() { this.typed = ''; },
  keys() {
    const w = Math.min(92, V.w / 5), h = Math.min(66, V.h / 9), y = V.h * .42;
    return [...'123456789', '', '0', '⌫'].map((t, i) => ({t, x: V.w / 2 + (i % 3 - 1) * (w + 12), y: y + (i / 3 | 0) * (h + 12), w, h, size: 32})).filter(b => b.t);
  },
  down(p) {
    const b = tapped(p, this.keys()); if (!b) return; sfx.tap();
    if (b.t === '⌫') { this.typed = this.typed.slice(0, -1); return; }
    this.typed += b.t; if (this.typed.length < 4) return;
    const age = new Date().getFullYear() - this.typed; go(age < 18 || age > 100 ? 'town' : resting() ? 'playset' : 'grown');      // while the truck rests, the page that can wake it
  },
  draw() {
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h);
    plain('For grown-ups', V.w / 2, V.h * .11, 34, INK, {max: V.w - 190}); plain('What year were you born? (This isn’t saved.)', V.w / 2, V.h * .19, 22, '#56617a', {max: V.w - 40});
    for (let i = 0; i < 4; i++) { const x = V.w / 2 + (i - 1.5) * 58; rr(x - 23, V.h * .285 - 30, 46, 60, 8, '#fff', '#aab2bf', 2); plain(this.typed[i] || '', x, V.h * .285 + 2, 36, INK); }
    this.keys().forEach(chip);
  },
};
const STEP_ART = ['1, 2, 3', '2 + 1', '4 − 1', '6 + 3', '5 = 2 + 3', 'share 6', '3 + ▢ = 5', '9 + 4', '3 × 2', '6 ÷ 2', '▢ + 2 = 6', 'n + 3 = 7'];
const SPELL_ART = ['match CAN', '▢AN', 'CA▢', 'CAN', 'CAN + 2', 'SOCK', 'TRASH', 'TRASH CAN'];
scenes.grown = {
  enter() { this.sure = 0; this.idle = 0; },
  chips() {
    const L = Math.max(14, V.w / 2 - 380), W = V.w - 2 * L, out = [], tall = V.w < 700;
    const row = (y, label, items, wide) => { const x0 = L + (wide ? 0 : tall ? 92 : 130), w = (W - (x0 - L)) / items.length; out.push({label, x: L, y}); items.forEach((o, i) => out.push({...o, x: x0 + w * (i + .5), y, w: w - 8, h: 44, size: tall ? 19 : 22})); };
    const pick = (k, v, t) => ({t, on: me[k] === v, set: () => { me[k] = v; }}), flip = (k, t) => ({t: `${t} ${me[k] ? 'on' : 'off'}`, on: me[k], set: () => { me[k] = !me[k]; if (!me.voice) hush(); }});
    const gap = clamp((V.h - 640) * .05 + 52, 52, 74); let y = 108;
    row(y, 'Letters', [pick('letters', 'caps', 'CAPITALS'), pick('letters', 'lower', 'lowercase'), pick('letters', 'mix', 'A mix')]);
    row(y += gap, 'Sound', [flip('voice', 'Voice'), flip('sounds', 'Sounds'), flip('star', 'Cat')]);
    row(y += gap, 'Steps', [pick('order', 'steps', 'Step by step'), pick('order', 'mix', 'Mix it up')]);
    const link = (t, name, on) => ({t: t + ' ›', on, set: () => go(name)});
    row(y += gap, '', [link('Play time', 'playset', false), link('Progress', 'progress', false), link('Coloring', 'paper', me.prize), link('Hunt', 'huntset', false)], true);
    this.tileY = y + 36; const step = clamp((V.h - this.tileY - 130) / (tall ? 5 : 3), 44, 60); y = this.tileY + 34;
    const tiles = (art, on, know, cols) => {
      art.forEach((t, i) => out.push({t: t + (know[i] >= 2 ? ' ✓' : ''), on: on[i], x: L + W / cols * (i % cols + .5), y: y + (i / cols | 0) * step, w: W / cols - 8, h: step - 7, size: 20, set: () => { on[i] = !on[i]; if (!on.some(Boolean)) on[i] = true; }}));
      y += Math.ceil(art.length / cols) * step + 7;
    };
    tiles(STEP_ART, me.on, me.know, tall ? 4 : 6); tiles(SPELL_ART, me.spellOn, me.spellKnow, tall ? 4 : 8);
    this.endY = y;
    out.push({t: this.sure ? 'Tap again to clear his progress' : 'Start math and spelling over', x: V.w / 2, y: this.endY, w: Math.min(W, 380), h: 38, size: 19, on: false, sure: true, set: () => { if (this.sure) { for (const k of ['know', 'seen', 'spellKnow', 'spellSeen', 'mathLog', 'spellLog', 'mathDay', 'spellDay']) me[k].fill(LISTS[k][1]); me.wordLog = {}; this.sure = 0; } else this.sure = 4; }});
    return out;
  },
  down(p) { this.idle = 0; const b = tapped(p, this.chips().filter(q => q.set)); if (!b) return; if (!b.sure) this.sure = 0; b.set(); save(); sfx.tap(); },
  draw(dt) {
    this.sure = Math.max(0, this.sure - dt); if ((this.idle += dt) > 90) { go('town'); return; }
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h); plain('For grown-ups', V.w / 2, 50, 32, INK, {max: V.w - 200});
    const all = this.chips(); all.forEach(b => b.set ? chip(b) : plain(b.label, b.x, b.y + 2, 23, INK, {align: 'left'}));
    plain(me.order === 'steps' ? 'Green steps are in use. ✓ means he knows it, and it opens the next.' : 'Green steps are in use, in any order.', V.w / 2, this.tileY, 17, '#56617a', {max: V.w - 28});
    const n = this.endY + 34; plain('The voices are made by a computer. Settings stay on this device.', V.w / 2, n, 16, '#56617a', {max: V.w - 28});
  },
};
