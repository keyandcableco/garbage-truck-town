'use strict';
// HUNT: five things to go and find around the house or yard, with a moving break or two in between.
// Tap a picture to hear it; the green button drops it in the truck. SWAP trades one that can't be found.
// Hunts are indoors unless a grown-up picks outdoors in the menu, and an outdoor hunt starts by fetching one.
// Nothing sharp, hot or breakable is on the lists, and litter is only for pointing at.

const two = (f, d) => { c.save(); c.translate(-d, 3); f(); c.restore(); c.save(); c.translate(d, -3); f(); c.restore(); };
const blob = col => splat(0, 0, 21, 5, col);
const stick = () => { line([[-24, 14], [22, -14]], '#8a5a34', 7); line([[0, 0], [10, 8]], '#8a5a34', 5); };
const crayon = (x, col) => { rr(x - 5, -14, 10, 38, 2, col); poly([[x - 5, -14], [x, -26], [x + 5, -14]], shade(col, -.2)); rr(x - 5, -6, 10, 4, 0, '#0003'); rr(x - 5, 14, 10, 4, 0, '#0003'); };
const shoe = () => { c.beginPath(); c.moveTo(-20, -14); c.lineTo(-4, -14); c.quadraticCurveTo(2, 0, 18, 2); c.quadraticCurveTo(25, 4, 24, 13); c.lineTo(-20, 13); c.closePath(); c.fillStyle = '#2f7fe0'; c.fill(); rr(-21, 11, 46, 6, 3, '#fff'); for (const q of [0, 1]) line([[-3 + q * 6, -8 + q * 6], [4 + q * 6, -12 + q * 6]], '#fff', 2.5); };
const rock = () => { poly([[-20, 14], [-15, -6], [0, -14], [16, -5], [21, 14]], '#8a93a0', '#8a93a0', 6); poly([[-12, -3], [0, -11], [4, -4], [-7, 3]], '#b9c4d0'); };
// key: [words on the card, picture]. The spoken lines are in tools/make-voice.py under the same keys.
const FINDS = {
  in: {
    sock: ['sock', () => T_.sock()], cup: ['plastic cup', () => T_.cup()], box: ['box', () => T_.box()], paper: ['paper', () => T_.newspaper()],
    spoon: ['spoon', () => { line([[-16, 20], [6, -6]], '#a7b2bf', 6); oval(12, -13, 9, 13, '#c3ccd6', .7); oval(10, -14, 5, 8, '#e6edf2', .7); }],
    shoes: ['2 shoes', () => two(shoe, 6)],
    book: ['book', () => { rr(-22, -24, 44, 48, 4, '#c0504a'); rr(-16, -24, 38, 44, 2, '#fff'); rr(-22, -26, 42, 46, 4, '#e8413c'); rr(-22, -26, 8, 46, 3, '#b8332f'); star(4, -5, 11, '#ffd23f'); }],
    trashcan: ['trash can', () => curbCan(0, 26, .62, {color: '#4a4f66'})], recyclebin: ['recycling bin', () => { curbCan(0, 26, .62, {color: '#2f7fe0'}); thing('bottle', 0, -26, .42, .3); }],
    crayons: ['3 crayons', () => { crayon(-15, '#e8413c'); crayon(0, '#3fae52'); crayon(15, '#8a5bd6'); }],
    red: ['red thing', () => blob('#e8413c')], blue: ['blue thing', () => blob('#2f7fe0')],
    round: ['round thing', () => { circ(0, 0, 24, '#ff8a1f'); c.save(); c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.clip(); rr(-26, -5, 52, 10, 0, '#fff'); c.restore(); circ(-9, -12, 5, '#ffffff88'); }],
    soft: ['soft thing', () => { poly([[-22, -14], [22, -14], [25, 15], [-25, 15]], '#b9a3e8', '#b9a3e8', 12); line([[-14, -8], [14, -8]], '#d8caf5', 5); }],
  },
  out: {
    leaf: ['leaf', () => T_.leaf()], sticks: ['3 sticks', () => { for (const [y, r] of [[-12, .15], [2, -.1], [15, .1]]) { c.save(); c.translate(0, y); c.rotate(r + .5); c.scale(.8, .8); stick(); c.restore(); } }],
    rocks: ['2 rocks', () => two(() => { c.scale(.8, .8); rock(); }, 13)], flower: ['flower', () => flower(0, 27, 1.5, '#ff7fb0')], tree: ['tree', () => tree(0, 28, .48)],
    bird: ['bird', () => { oval(0, 2, 19, 14, '#2f7fe0', .2); circ(14, -10, 10, '#2f7fe0'); poly([[22, -12], [32, -8], [22, -5]], '#ffb800'); circ(16, -12, 2.6, INK); poly([[-14, 0], [-32, -6], [-28, 8]], '#1f5fb0'); oval(-3, 3, 11, 7, '#7cb4f0', .4); for (const x of [-3, 5]) line([[x, 14], [x, 24]], '#c97a00', 3); }],
    cloud: ['cloud', () => { rr(-32, -26, 64, 52, 10, '#7fd0ee'); cloud(-2, 0, .55); }],
    bug: ['bug', () => { for (const y of [-6, 4, 14]) line([[-24, y - 2], [24, y - 2]], INK, 3); oval(0, 4, 17, 20, '#e8413c'); circ(0, -16, 9, INK); line([[0, -12], [0, 24]], INK, 3); for (const [x, y] of [[-8, -2], [8, -2], [-8, 11], [8, 11]]) circ(x, y, 3.4, INK); }],
    mailbox: ['mailbox', () => mailbox(0, 28, .56, '')], trashcan: ['trash can', () => curbCan(0, 26, .62, {color: '#2f6fb8'})],
    litter: ['litter', () => { thing('chips', -12, 4, .7, -.4); thing('cup', 14, 4, .75, .5); }],
    green: ['green thing', () => blob('#3fae52')], brown: ['brown thing', () => blob('#8a5a34')],
    shadow: ['your shadow', () => { c.save(); c.translate(10, 27); c.transform(1, 0, .55, .5, 0, 0); c.globalAlpha = .4; c.beginPath(); c.arc(0, -52, 13, 0, TAU); c.fillStyle = INK; c.fill(); rr(-12, -40, 24, 40, 6, INK); c.restore(); kid(10, 27, .4, {free: true}); }],
  },
};
// Moving breaks. The kid on screen does each one; `n` is counted out loud. t is seconds since it started.
const MOVES = {
  stomp: {word: 'STOMP!', pose: t => ({walk: t * 7, shake: Math.abs(Math.cos(t * 7)) < .15 ? 4 : 0})},
  hop: {word: 'HOP 5 TIMES!', n: 5, pose: (t, h) => ({up: h * 46})},
  jump: {word: 'JUMP 3 TIMES!', n: 3, pose: (t, h) => ({up: h * 74, tall: 1 + h * .08, both: h > .2})},
  squash: {word: 'SQUASH DOWN! POP UP!', pose: t => { const q = Math.sin(t * 2.2); return {tall: q < 0 ? 1 + q * .5 : 1 + q * .1, wide: q < 0 ? 1 - q * .25 : 1, both: q > .3}; }},
  arms: {word: 'REACH UP HIGH!', pose: t => ({both: true, tall: 1.05 + Math.sin(t * 3) * .05})},
  roll: {word: 'ROLL YOUR ARMS!', pose: t => ({roll: t * 7, wheels: true})},
  circle: {word: 'TURN AROUND! BEEP BEEP!', beep: true, pose: t => ({wide: Math.cos(t * 2.4), walk: t * 6})},
  tiptoe: {word: 'TIPTOE!', cat: true, pose: t => ({walk: t * 3, up: 5, tall: 1.05, side: Math.sin(t * .8) * 60, dir: Math.cos(t * .8) > 0 ? 1 : -1})},
  march: {word: 'MARCH... AND STOP!', pose: t => t % 5 < 3.4 ? {walk: t * 8} : {stop: true}},
  wiggle: {word: 'WIGGLE!', pose: t => ({lean: Math.sin(t * 11) * .16, side: Math.sin(t * 5.5) * 12})},
};
const inUse = where => Object.keys(FINDS[where]).filter(k => !me.huntSkip.includes(`${where}.${k}`));

// Going off to look takes longer than a tablet waits before it goes to sleep, so ask it to stay awake (ten minutes at most).
let awake = null, wantAwake = false, asking = false;
function stayAwake(on) {
  wantAwake = on; if (!on) { awake?.release().catch(() => {}); awake = null; return; }
  if (awake || asking || !navigator.wakeLock) return;            // older tablets just sleep
  asking = true;
  navigator.wakeLock.request('screen').then(w => {
    asking = false; if (!wantAwake) { w.release().catch(() => {}); return; }        // he left while it was being asked for
    awake = w; w.addEventListener('release', () => { if (awake === w) awake = null; });
  }).catch(() => { asking = false; });
}

scenes.hunt = {
  enter() { this.begin(true); stayAwake(true); },
  onLeave() { stayAwake(false); },
  begin(first) {
    this.where = me.huntWhere === 'out' || me.huntWhere === 'turns' && me.huntTurn === 1 ? 'out' : 'in'; motor(0);
    const all = shuffle(inUse(this.where)), old = this.before || [];
    this.list = [...all.filter(k => !old.includes(k)), ...all.filter(k => old.includes(k))].slice(0, 5).map(k => ({k, got: false})); this.before = this.list.map(q => q.k);
    this.moves = me.huntMoves ? shuffle(Object.keys(MOVES).filter(k => !MOVES[k].cat || me.star)).slice(0, 2) : [];
    this.sel = 0; this.fly = null; this.t = this.bye = 0; this.passed = [];
    if (this.where === 'out') { this.ph = 'fetch'; this.lines = ['huntout']; say('huntout'); } else { this.ph = 'look'; this.lines = this.line(); say(first ? 'huntgo' : 'huntmore', ...this.lines); }
  },
  line() { return [`find_${this.list[this.sel].k}_`]; },
  layout() {
    const t = V.tall; this.base = t ? Math.max(476, V.h * .7) : 420; this.sy = (this.base + 14 + V.h) / 2;
    const n = this.list.length, per = t ? Math.min(3, n) : n, rows = Math.ceil(n / per), top = 98; this.cw = Math.min(t ? 156 : 170, (V.w - 24) / per - 8); this.ch = Math.min(t ? 176 : 150, (this.base - (t ? 118 : 160) - top) / rows - 8);
    this.cards = this.list.map((_, i) => { const r = i / per | 0, len = Math.min(per, n - r * per); return {x: V.w / 2 + (i % per - (len - 1) / 2) * (this.cw + 8), y: top + (r + .5) * (this.ch + 8)}; });
  },
  buttons() {
    const hear = {id: 'hear', x: V.w - 50, y: 50, r: 34, icon: 'hear', color: '#2f7fe0', down: () => say(...this.lines)}, mid = {id: 'main', main: true, x: V.w / 2, y: this.sy, r: 62, color: '#2fa84f', glow: true};
    if (this.ph === 'fetch') return [hear, ...this.t > 1 ? [{...mid, icon: 'check', label: 'READY', down: () => { sfx.tap(); this.ph = 'look'; this.t = 0; this.lines = this.line(); say(...this.lines); }}] : []];
    if (this.ph === 'move') return [hear, ...this.t > 1.5 ? [{...mid, icon: 'check', label: 'DID IT', down: () => this.moved()}] : []];
    if (this.ph === 'end') return this.bye > 2.6 ? [{...mid, icon: 'again', label: 'MORE', down: () => { sfx.tap(); this.begin(); this.layout(); }}] : [];
    const spare = this.spare().length > 0;
    return [hear, ...this.fly || this.ph !== 'look' ? [] : [{...mid, x: V.w * (V.tall ? .66 : .68), r: V.tall ? 56 : 62, icon: 'check', label: 'FOUND', down: () => this.found()}, ...spare ? [{id: 'swap', x: V.w - (V.tall ? 48 : 74), y: this.sy + 12, r: V.tall ? 36 : 42, icon: 'again', label: 'SWAP', color: '#8a93a0', down: () => this.swap()}] : []]];
  },
  spare() { const now = this.list.map(q => q.k), all = inUse(this.where).filter(k => !now.includes(k)), fresh = all.filter(k => !this.passed.includes(k)); return fresh.length ? fresh : all; },
  swap() {
    if (this.t < .5) return; this.t = 0; const q = this.list[this.sel]; this.passed.push(q.k); q.k = pick(this.spare()); sfx.boing(); this.lines = this.line(); say('huntswap', ...this.lines);
  },
  found() {
    const q = this.list[this.sel]; if (this.fly || q.got || this.t < .5) return;        // a second tap of the same finger is not a second find
    q.got = true; this.fly = {i: this.sel, t: 0}; sfx.tap(); say(`got_${q.k}`);
  },
  landed() {
    this.fly = null; sfx.crunch(); Star.joy = Math.max(Star.joy, 1.3); const h = this.hopper; burst(h.x, h.y, 14, {v: 220}); this.t = 0; this.ph = 'glad';
  },
  after() {
    const n = this.list.filter(q => q.got).length;
    if (n === this.list.length) { me.huntTurn = this.where === 'in' ? 1 : 0; save(); this.ph = 'end'; this.bye = 0; this.lines = []; say('huntdone', ...this.where === 'out' ? ['huntwash'] : []); sfx.chime(); burst(V.w / 2, V.h * .4, 40, {v: 340}); return; }
    if ((n === 2 || n === 4) && this.moves.length) { this.stunt = this.moves.shift(); this.ph = 'move'; this.t = 0; this.count = 0; this.beat = -1; this.lines = [`move_${this.stunt}`]; say(...this.lines); return; }
    this.look();
  },
  look() { this.sel = this.list.findIndex(q => !q.got); this.ph = 'look'; this.t = 0; this.lines = this.line(); say(...this.lines); },
  moved() { sfx.chime(); burst(V.w / 2, this.base - 120, 24, {v: 280}); Star.joy = 1.3; this.ph = 'glad2'; this.t = 0; say(`moved${1 + (Math.random() * 3 | 0)}`); },
  down(p) {
    if (petAt(p)) return;
    if (this.ph === 'look' && !this.fly) {
      const i = this.cards.findIndex(q => Math.abs(p.x - q.x) < this.cw / 2 + 3 && Math.abs(p.y - q.y) < this.ch / 2 + 3);
      if (i >= 0 && !this.list[i].got) { this.sel = i; sfx.tap(); this.lines = this.line(); say(...this.lines); return; }
    }
    sfx.pop(); burst(p.x, p.y, 4);
  },
  get ts() { return V.tall ? .52 : .66; },
  get truckX() { return V.tall ? V.w * .42 : V.w * .46; },
  get hopper() { return {x: this.truckX + HOPPER.x * this.ts, y: this.base + HOPPER.y * this.ts}; },
  run(dt) {
    this.t += dt;
    if (awake && idle > 600) stayAwake(false); else if (!awake && idle < .1 && !this.asked) { this.asked = true; stayAwake(true); } if (idle > 1) this.asked = false;
    if (this.fly) { this.fly.t += dt * 1.5; if (this.fly.t >= 1) this.landed(); }
    else if (this.ph === 'glad' && this.t > 1.1 && !(talking() && this.t < 5)) this.after();
    else if (this.ph === 'glad2' && this.t > .9 && !(talking() && this.t < 4)) this.look();
    else if (this.ph === 'end') this.bye += dt;
    else if (this.ph === 'move') {
      const M = MOVES[this.stunt];
      if (M.n) {                       // once the asking is over, one hop to each number
        if (this.beat < 0) { if (this.t > 1 && !(talking() && this.t < 5)) this.beat = 0; }
        else if (this.count < M.n || this.beat < 1) { this.beat += dt * 1.15; if (this.count === 0 || this.beat >= 1) { if (this.count < M.n) { this.beat = 0; this.count++; say(`n${this.count}`); sfx.pop(); } } }
      } else if (M.beep && (this.t * 1.4 | 0) !== ((this.t - dt) * 1.4 | 0)) sfx.beep();
    }
  },
  place() {                // a room, or the yard
    const y = this.base;
    if (this.where === 'out') { sky(y - 40); clouds(); hills(y - 66, '#9ed8a8', 70, 200, 150); hills(y - 46, '#7cc65a', 40, 60, 100); if (!V.tall) { tree(V.w - 60, y - 34, .9); tree(54, y - 38, .75, '#57b356'); } c.fillStyle = grad(y - 40, V.h, '#7cc65a', '#5aa546'); c.fillRect(0, y - 40, V.w, V.h); return; }
    c.fillStyle = '#f7dfb8'; c.fillRect(0, 0, V.w, V.h); for (let x = 20; x < V.w; x += 80) rr(x, 0, 30, y, 0, '#f3d5a6');
    c.fillStyle = '#c98f58'; c.fillRect(0, y - 34, V.w, V.h); rr(0, y - 44, V.w, 12, 0, '#fff7e8'); for (let i = 0; i < 7; i++) rr(0, y - 6 + i * 44, V.w, 3, 0, '#b67d49'); oval(this.truckX, y + 6, V.w * .36, 26, '#5fa8c9'); oval(this.truckX, y + 6, V.w * .32, 20, '#8cc8e0');
  },
  draw(dt) {
    this.run(dt); const y = this.base; this.place();
    if (this.ph === 'move' || this.ph === 'glad2') { this.drawMove(); return; }
    if (this.ph === 'fetch') {         // a big one and a little one, off together
      const k = Math.min(2, (y - 190) / 150), x = V.w / 2; kid(x + 38 * k, y + 8, k * .8, {walk: T * 5, wave: true}); kid(x - 46 * k, y + 8, k * 1.18, {walk: T * 5 + 1, free: true}); cat(x + 118 * k * .8, y + 12, 1, {pose: 'walk', dir: 1, step: T * 60}); return;
    }
    const off = this.ph === 'end' ? Math.max(0, this.bye - .6) ** 2 * 130 : 0; motor(off && off < V.w ? .6 : 0);
    truck(this.truckX + off, y, this.ts, {roll: off / 17, bob: off ? Math.sin(T * 30) : 0, mud: me.mud, paint: PAINTS[me.paint]});
    cat(V.tall ? 44 : this.truckX - 190, y + 4, V.tall ? .8 : 1, {dir: 1, look: .5});
  },
  drawMove() {
    const y = this.base, M = MOVES[this.stunt], done = this.ph === 'glad2', h = M.n && this.beat >= 0 && this.count ? Math.sin(clamp(this.beat / .8) * Math.PI) : 0, q = done ? {both: true, up: Math.abs(Math.sin(this.t * 9)) * 24} : M.pose(this.t, h), k = Math.min(2.1, (y - 175) / 145), x = V.w / 2 + (q.side || 0);
    c.save(); c.translate(x, y + 6 + (q.shake || 0)); oval(0, 0, 40 * k, 10 * k, '#0002'); c.translate(0, -(q.up || 0)); c.rotate(q.lean || 0); const wide = q.wide ?? 1; c.scale(Math.abs(wide) < .12 ? .12 * (wide < 0 ? -1 : 1) : wide, q.tall || 1);
    kid(0, 0, k, {walk: q.walk || 0, free: true, both: q.both, roll: q.roll, dir: q.dir || 1}); c.restore();
    if (q.wheels) for (const s of [-1, 1]) { c.save(); c.translate(x + s * 84 * k, y - 104 * k); c.rotate(this.t * 5); circ(0, 0, 25 * k, INK); circ(0, 0, 14 * k, '#c3ccd6'); for (let i = 0; i < 5; i++) circ(Math.cos(i * TAU / 5) * 9 * k, Math.sin(i * TAU / 5) * 9 * k, 2.6 * k, INK); c.restore(); }
    if (q.stop) { const r = 38, sx = x + 78 * k, sy = y - 100 * k; rr(sx - 4, sy, 8, y - sy, 2, '#8a93a0'); poly(Array.from({length: 8}, (_, i) => [sx + Math.cos((i + .5) * TAU / 8) * r, sy + Math.sin((i + .5) * TAU / 8) * r]), '#e8413c', '#fff', 4); text('STOP', sx, sy + 2, 24, '#fff', {raw: true}); }
    if (M.n && this.count && !done) text(this.count, Math.min(x + 95 * k, V.w - 44), y - 90 * k - h * 12, 92, '#fff', {line: INK, lw: 9});
    cat(V.w / 2 - 105 * k, y + 8, 1.05, {pose: this.stunt === 'tiptoe' ? 'walk' : 'sit', dir: 1, step: this.t * 40, look: .6});
  },
  over() {
    if (this.ph === 'end') return;
    if (this.ph === 'move' || this.ph === 'glad2') { roadSign(MOVES[this.stunt].word, V.w / 2, 50, V.w - 190, 60, '#2f6fb8'); return; }
    if (this.ph === 'fetch') { roadSign('GET A GROWN-UP!', V.w / 2, 50, V.w - 190, 60, '#c0504a'); return; }
    roadSign(this.where === 'out' ? 'OUTSIDE HUNT' : 'INSIDE HUNT', V.w / 2, 46, Math.min(330, V.w - 190), 54, this.where === 'out' ? '#1f7a4d' : '#8a5bd6');
    this.list.forEach((q, i) => {
      const a = this.cards[i], F = FINDS[this.where][q.k], now = this.ph === 'look' && !this.fly && i === this.sel, w = this.cw, h = this.ch, up = now ? Math.sin(T * 4) * 2 : 0, x = a.x - w / 2, y = a.y - h / 2 - up;
      if (now) rr(x - 6, y - 6, w + 12, h + 12, 20, '#ffd23f'); rr(x, y + 4, w, h, 15, '#0002'); rr(x, y, w, h, 15, q.got ? '#dff3e3' : '#fffdf4');
      if (!(this.fly?.i === i)) { c.save(); c.globalAlpha = q.got ? .35 : 1; c.translate(a.x, y + h * .4); const s = Math.min(w / 80, h * .68 / 66); c.scale(s, s); F[1](); c.restore(); c.globalAlpha = 1; }
      text(F[0], a.x, y + h - 19, 25, q.got ? '#7a9a83' : INK, {font: BOOK, max: w - 14}); if (q.got) { circ(x + w - 18, y + 18, 17, '#2fa84f'); line([[x + w - 26, y + 18], [x + w - 20, y + 25], [x + w - 10, y + 11]], '#fff', 5); }
    });
    if (this.fly) { const a = this.cards[this.fly.i], h = this.hopper, t = ease(clamp(this.fly.t)), s = 1.4 - t; c.save(); c.translate(lerp(a.x, h.x, t), lerp(a.y, h.y, t) - Math.sin(t * Math.PI) * 60); c.rotate(t * 5); c.scale(s, s); FINDS[this.where][this.list[this.fly.i].k][1](); c.restore(); }
    if (this.ph === 'look' && !this.fly) {
      const F = FINDS[this.where][this.list[this.sel].k], w = V.tall ? 236 : Math.min(400, V.w * .46), x = V.tall ? 128 : V.w * .32, h = 104, y = this.sy; rr(x - w / 2, y - h / 2 + 5, w, h, 20, '#0002'); rr(x - w / 2, y - h / 2, w, h, 20, '#fff');
      text('FIND', x, y - 27, 22, '#8a93a0'); text(F[0], x, y + 17, 44, INK, {font: BOOK, max: w - 26});
    }
  },
  hint() {
    if (this.ph === 'end') return this.bye > 2.6 ? {x: V.w / 2, y: this.sy} : null;
    return null;           // no pointing hand while he is off looking
  },
};

// ---------- the grown-ups' page for it: where to hunt, and what is on the lists
scenes.huntset = {
  enter() { this.idle = 0; },
  chips() {
    const L = Math.max(14, V.w / 2 - 380), W = V.w - 2 * L, tall = V.w < 700, out = [], lab = tall ? 92 : 130, cols = tall ? 4 : 7;
    const row = (y, label, items) => { const w = (W - lab) / items.length; out.push({label, x: L, y}); items.forEach((o, i) => out.push({...o, x: L + lab + w * (i + .5), y, w: w - 8, h: 42, size: tall ? 18 : 22})); };
    const where = (v, t) => ({t, on: me.huntWhere === v, set: () => { me.huntWhere = v; }});
    row(108, 'Where', [where('in', 'Inside'), where('out', 'Outside'), where('turns', 'Take turns')]);
    row(158, 'Moves', [{t: me.huntMoves ? 'Moving challenges on' : 'Moving challenges off', on: me.huntMoves, set: () => { me.huntMoves = !me.huntMoves; }}]);
    const lines = Math.ceil(14 / cols) * 2, step = clamp((V.h - 208 - 40 - 66) / lines, 36, 56); let y = 194;
    for (const [p, name] of [['in', 'Inside list'], ['out', 'Outside list']]) {
      out.push({label: name, x: L, y, small: true}); y += 12 + step / 2;
      Object.keys(FINDS[p]).forEach((k, i) => { const id = `${p}.${k}`, on = !me.huntSkip.includes(id); out.push({t: FINDS[p][k][0], on, x: L + W / cols * (i % cols + .5), y: y + (i / cols | 0) * step, w: W / cols - 6, h: step - 6, size: 17, set: () => { if (!on) me.huntSkip = me.huntSkip.filter(q => q !== id); else if (inUse(p).length > 6) me.huntSkip.push(id); else this.low = 3; }}); });
      y += Math.ceil(14 / cols) * step - step / 2 + 12;
    }
    out.push({t: '‹ Back to settings', x: V.w / 2, y: V.h - 28, w: Math.min(W, 260), h: 38, size: 19, on: false, set: () => go('grown')});
    return out;
  },
  down(p) { this.idle = 0; const b = tapped(p, this.chips().filter(q => q.set)); if (!b) return; b.set(); save(); sfx.tap(); },
  draw(dt) {
    if ((this.idle += dt) > 90) { go('town'); return; } this.low = Math.max(0, (this.low || 0) - dt);
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h); plain('Scavenger hunt', V.w / 2, 50, 32, INK, {max: V.w - 200});
    this.chips().forEach(b => b.set ? chip(b) : plain(b.label, b.x, b.y + 2, b.small ? 18 : 23, b.small ? '#56617a' : INK, {align: 'left'}));
    plain(this.low ? 'Each list needs at least six.' : 'Green ones can come up.', V.w - Math.max(14, V.w / 2 - 380), 196, 17, this.low ? '#c0392b' : '#56617a', {align: 'right'});
  },
};
