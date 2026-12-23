'use strict';
// MATH: a big trash can with a window in its front, so every bag inside can be counted.
// He moves the bags himself, then picks one of three numbers; the equation fills in as he goes.
// A miss is never a loss: the can opens, the bags are counted together, and he tries again.
//
// The twelve steps go from counting to n + 3 = 7. A step opens once the ones it builds on are known
// (or switched off in the grown-ups' menu). Known means every one right first try in a round of five,
// or all but one in two rounds.

const NEEDS = [[], [0], [1], [2], [3], [3], [3], [3], [5], [8], [6], [10]];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const PROBLEM = [
  hard => { const c_ = hard ? ri(3, 5) : ri(1, 4); return {kind: 'count', c: c_, ans: c_}; },
  () => { const c_ = ri(2, 5), b = ri(1, c_ - 1); return {kind: 'put', a: c_ - b, b, c: c_, ans: c_}; },
  () => { const a = ri(2, 5), b = ri(1, a - 1); return {kind: 'take', a, b, c: a - b, ans: a - b}; },
  () => { if (Math.random() < .5) { const c_ = ri(6, 10), b = ri(1, 5); return {kind: 'put', a: c_ - b, b, c: c_, ans: c_}; } const a = ri(6, 10), b = ri(1, 5); return {kind: 'take', a, b, c: a - b, ans: a - b}; },
  hard => ({kind: 'split', n: hard ? ri(6, 10) : ri(4, 6), k: 2}),
  hard => { const [n, k] = pick(hard ? [[8, 2], [10, 2], [12, 2], [9, 3], [12, 3]] : [[4, 2], [6, 2], [8, 2], [6, 3]]); return {kind: 'share', n, k, ans: n / k}; },
  hard => { const c_ = hard ? ri(5, 10) : ri(3, 5), a = ri(1, c_ - 1); return hard && Math.random() < .4 ? {kind: 'gone', a: c_, c: a, ans: c_ - a} : {kind: 'more', a, c: c_, ans: c_ - a}; },
  hard => { if (hard && Math.random() < .5) { const a = ri(11, 18), b = ri(2, 8); return {kind: 'take', a, b, c: a - b, ans: a - b}; } const c_ = ri(11, hard ? 18 : 15), b = ri(2, Math.min(9, c_ - 6)); return {kind: 'put', a: c_ - b, b, c: c_, ans: c_}; },
  hard => { const k = ri(2, hard ? 5 : 3), m = ri(2, 3); return {kind: 'fill', k, m, ans: k * m}; },
  () => { const [n, d] = pick([[4, 2], [6, 2], [8, 2], [10, 2], [6, 3], [9, 3], [12, 3]]); return Math.random() < .5 ? {kind: 'share', sign: true, n, k: d, ans: n / d} : {kind: 'pack', n, m: d, k: Math.min(5, n / d + 1), ans: n / d}; },
  hard => { const c_ = hard ? ri(5, 10) : ri(3, 6), b = ri(1, Math.min(5, c_ - 1)); return {kind: 'start', b, c: c_, ans: c_ - b}; },
  hard => { const c_ = hard ? ri(6, 10) : ri(3, 7), b = ri(1, Math.min(5, c_ - 1)); return {kind: 'letter', b, c: c_, k: 2, flip: Math.random() < .4, ans: c_ - b}; },
];
const Q = {               // what is asked once the bags have been moved
  count: () => ['howmany'], put: () => ['hownow'], take: () => ['howleft'], share: () => ['howeach'], fill: () => ['howall'], pack: () => ['howcans'],
  more: p => [`now${p.c}`, 'howin'], gone: p => [`now${p.c}`, 'howout'], start: p => [`now${p.c}`, 'howhid'], letter: p => ['letter', `eq${p.b}_${p.c}`, 'whatn'],
};
const FIRST = {           // what is said while there are bags to move
  put: p => [`have${p.a}`, `put${p.b}`], take: p => [`have${p.a}`, `take${p.b}`], split: p => [`bags${p.n}`, 'splitup'], share: p => [`bags${p.n}`, 'shareup'],
  fill: p => [`cans${p.k}`, `each${p.m}`], pack: p => [`bags${p.n}`, `fit${p.m}`], more: p => [`have${p.a}`, 'somein'], gone: p => [`have${p.a}`, 'someout'], start: p => ['hiding', `put${p.b}`],
};
const FACT = p => ({put: `add${p.a}_${p.b}`, take: `sub${p.a}_${p.b}`, share: `div${p.n}_${p.k}`, pack: `pack${p.n}_${p.m}`, fill: `mul${p.k}_${p.m}`, more: `add${p.a}_${p.ans}`, gone: `sub${p.a}_${p.ans}`, start: `add${p.ans}_${p.b}`, letter: `nis${p.ans}`}[p.kind]);

function equation(p) {    // tokens to show; '?' is the number to find
  const {a, b, c: c_, n, k, m} = p;
  return {count: () => ['?'], put: () => [a, '+', b, '=', '?'], take: () => [a, '−', b, '=', '?'], split: () => [n, '=', p.x ?? '?', '+', p.y ?? '?'],
    share: () => p.sign ? [n, '÷', k, '=', '?'] : [n, '=', ...Array.from({length: k}, (_, i) => i ? ['+', '?'] : ['?']).flat()],
    more: () => [a, '+', '?', '=', c_], gone: () => [a, '−', '?', '=', c_], fill: () => p.short ? [k, '×', m, '=', '?'] : [...Array.from({length: k}, (_, i) => i ? ['+', m] : [m]).flat(), '=', '?'],
    pack: () => [n, '÷', m, '=', '?'], start: () => ['?', '+', b, '=', c_], letter: () => p.short ? ['n', '=', '?'] : p.flip ? [c_, '=', 'n', '+', b] : ['n', '+', b, '=', c_]}[p.kind]();
}
function openStep(inUse, know, seen, needs) {      // which step this round is about (spelling uses this and graded() too)
  const on = inUse.map((v, i) => v ? i : -1).filter(i => i >= 0), known = i => !inUse[i] || know[i] >= 2;
  let open = me.order === 'mix' ? on : on.filter(i => know[i] < 2 && needs[i].every(known));
  if (!open.length) open = on.filter(i => know[i] < 2); if (!open.length) open = on;
  const least = Math.min(...open.map(i => seen[i])); return pick(open.filter(i => seen[i] === least));
}
function graded(know, s, good, own, day) {     // good of his own were right first try; day: when each step was learned
  const was = know[s]; if (good === own) know[s] = 2; else if (good >= own - 1) know[s] = Math.min(2, was + 1); else if (good * 2 < own && was < 2) know[s] = 0;
  if (was < 2 && know[s] === 2) day[s] = today();
}
function answers(p) {     // the right number and two near misses, in any order
  const near = shuffle([p.ans - 1, p.ans + 1, p.ans + 2, p.ans - 2, p.c, p.a, p.b, p.m].filter(v => v != null && v > 0 && v <= 20 && v !== p.ans && Math.abs(v - p.ans) < 6));
  return shuffle([p.ans, ...new Set(near)].slice(0, 3));
}

scenes.math = {
  enter() { this.x = 0; this.begin(); say('mathgo', ...this.lines); },
  begin() {
    const s = this.step = openStep(me.on, me.know, me.seen, NEEDS); me.seen[s] = Math.max(...me.seen) + 1; save();
    const known = me.know.map((v, i) => v >= 2 && me.on[i] && i !== s ? i : -1).filter(i => i >= 0);
    this.plan = [s, s, s, s, s]; if (known.length) this.plan[2] = pick(known);       // one old friend in each round
    this.n = 0; this.own = 0; this.good = 0; this.misses = 0; this.bye = 0; this.deal();
  },
  deal() {
    const step = this.plan[this.n]; let p, tries = 0;
    do p = PROBLEM[step](me.know[step] >= 1 && this.misses < 2); while (JSON.stringify(p) === this.before && tries++ < 6);
    this.before = JSON.stringify(p); this.p = p; p.step = step; p.k = p.k || 1; p.miss = p.wrong = 0;
    this.bags = []; this.cards = []; this.tell = false; this.t = 0; this.cover = this.shut = 0; this.seq = null; this.lines = FIRST[p.kind]?.(p) || []; this.left = 0; this.pays = this.solved = false; this.sneak = 0; this.layout();
    const put = (n, at, col) => { for (let i = 0; i < n; i++) this.bags.push({at, col, t: 1, wait: 0}); };
    const A = '#2f7fe0', B = '#ff8a1f';
    if (p.kind === 'count') { put(p.c, 'loose', A); this.bags.forEach((b, i) => this.send(b, 0, .3 + i * .22)); }
    if (p.kind === 'put') { put(p.a, 0, A); put(p.b, 'loose', B); this.left = p.b; }
    if (p.kind === 'take') { put(p.a, 0, A); this.left = p.b; }
    if (['split', 'share', 'pack'].includes(p.kind)) { put(p.n, 'loose', A); this.left = p.n; }
    if (p.kind === 'fill') { put(p.k * p.m, 'loose', A); this.left = p.k; }
    if (p.kind === 'more' || p.kind === 'gone') put(p.a, 0, A);
    if (p.kind === 'start') { put(p.ans, 0, B); put(p.b, 'loose', A); this.left = p.b; this.cover = this.shut = 1; }
    if (p.kind === 'letter') { put(p.b, 0, A); put(p.c, 1, A); }
    this.ph = this.left ? 'do' : 'watch';
    if (!this.left && p.kind !== 'letter' && p.kind !== 'count') this.shut = 0;
  },
  // ---------- where things are; everything is worked out from the screen, so turning the tablet is fine
  layout() {
    const p = this.p; if (!p) return; const t = V.tall, k = p.k;
    this.barY = t ? 96 : 14; this.base = t ? Math.max(438, V.h * .55) : 412; this.sy = this.base + 34; this.sh = V.h - this.sy - (t ? 34 : 18);
    const w = k === 1 ? 236 : Math.min(172, (V.w - 20) / k - 10), h = k === 1 ? 236 : k > 3 ? 168 : 196, cols = k === 1 ? 5 : k <= 3 ? 3 : 2, cell = Math.min(k === 1 ? 42 : 44, (w - 22) / cols);
    const mid = k === 1 ? (t ? Math.max(140, V.w * .34) : V.w * .4) : V.w / 2;
    this.cans = Array.from({length: k}, (_, j) => ({x: mid + (j - (k - 1) / 2) * (w + 10), w, h, cols, cell}));
    for (const b of this.bags) if (b.t) b.t = 1;            // the ones not yet off the ground still get to fly
  },
  inside(j) { return this.bags.filter(b => b.at === j); },
  get loose() { return this.bags.filter(b => b.at === 'loose'); },
  spot(b) {
    if (typeof b.at === 'number') { const q = this.cans[b.at], i = this.inside(b.at).indexOf(b); return {x: q.x + (i % q.cols - (q.cols - 1) / 2) * q.cell, y: this.base - 22 - ((i / q.cols | 0) + .5) * Math.min(q.cell, (q.h - 40) / Math.ceil(Math.max(this.inside(b.at).length, 1) / q.cols)), s: q.cell / 58}; }
    if (b.at === 'loose') { const L = this.loose, i = L.indexOf(b), per = V.tall ? 5 : 10, rows = Math.ceil(L.length / per), inRow = Math.min(per, L.length - (i / per | 0) * per), cell = Math.min(66, (V.w - 30) / per, this.sh / rows); return {x: V.w / 2 + (i % per - (inRow - 1) / 2) * cell, y: this.sy + this.sh / 2 + ((i / per | 0) - (rows - 1) / 2) * cell, s: cell / 58}; }
    if (b.at === 'truck') return {x: this.truckX + 16, y: this.base - 88, s: .4};
    return {x: V.w / 2, y: -60, s: .5};
  },
  get truckX() { return V.w - (V.tall ? 88 : 116); },
  send(b, at, wait = 0, f = this.spot(b)) { b.fx = f.x; b.fy = f.y; b.fs = f.s; b.at = at; b.t = 0; b.wait = wait; },
  buttons() {
    const b = [{id: 'hear', x: V.w - 50, y: 50, r: 34, icon: 'hear', color: '#2f7fe0', down: () => { if (this.lines.length && this.ph !== 'count' && this.ph !== 'right') say(...this.lines); }}];
    if (this.ph === 'end' && this.bye > 2.2) return [{id: 'main', main: true, x: V.w / 2, y: this.sy + this.sh / 2, r: 62, icon: 'again', label: 'MORE', color: '#2fa84f', glow: true, down: () => { sfx.tap(); this.begin(); say(...this.lines); }}];
    return this.ph === 'end' ? [] : b;
  },
  // ---------- touches
  down(p) {
    if (this.ph === 'ask') { const k = this.cardAt(p); if (k >= 0) { this.choose(this.cards[k]); return; } }
    if (this.p.k > 1 && this.ph !== 'end' && p.y < this.base && petAt(p)) return;       // she sits on a can: a pat is not a tap on it
    if (this.ph === 'do' && this.act(p)) return;
    if (petAt(p)) return;
    sfx.pop(); burst(p.x, p.y, 3);
  },
  canAt(p) { return this.cans.findIndex(q => Math.abs(p.x - q.x) < q.w / 2 + 5 && p.y > this.base - q.h - 24 && p.y < this.base + 14); },
  act(p) {
    const P = this.p, j = this.canAt(p), L = this.loose;
    if (P.kind === 'put' || P.kind === 'start') {
      const b = L.map(q => ({q, s: this.spot(q)})).filter(o => Math.hypot(p.x - o.s.x, p.y - o.s.y) < 46).sort((a, b_) => Math.hypot(p.x - a.s.x, p.y - a.s.y) - Math.hypot(p.x - b_.s.x, p.y - b_.s.y))[0]?.q || (j >= 0 ? L[0] : null);
      if (!b) return false; const f = this.spot(b); this.bags.splice(this.bags.indexOf(b), 1); this.bags.push(b);      // newest on top
      this.send(b, 0, 0, f); sfx.tap(); this.moved(); return true;
    }
    if (P.kind === 'take') { if (j < 0) return false; const b = this.inside(0).pop(); this.send(b, 'truck'); sfx.tap(); this.moved(); return true; }
    if (j < 0) { if (p.y > this.base + 14) { this.nudge = .8; sfx.tap(); return true; } return false; }
    if (P.kind === 'fill') { if (this.inside(j).length) { sfx.boing(); return true; } L.slice(0, P.m).forEach((b, i) => this.send(b, j, i * .1)); sfx.tap(); this.moved(); return true; }
    if (P.kind === 'pack') { if (this.inside(j).length) { sfx.boing(); return true; } L.slice(0, P.m).forEach((b, i) => this.send(b, j, i * .1)); sfx.tap(); this.left -= P.m - 1; this.moved(); return true; }
    if (P.kind === 'share' && P.miss && this.inside(j).length >= P.n / P.k) {      // he has seen it bounce once; now the cans that need more wave
      sfx.boing(); this.wave = 1; return true;
    }
    if (P.kind === 'split' && L.length === 1 && !this.inside(1 - j).length) { sfx.boing(); this.nudge = .8; return true; }       // each can needs at least one
    this.send(L[0], j); sfx.tap(); this.moved(); return true;
  },
  moved() { this.left--; if (this.left <= 0) { this.ph = 'settle'; this.t = 0; } },
  // ---------- the course of one problem
  settled() {
    const P = this.p;
    if (P.kind === 'share') {
      const want = P.n / P.k, over = this.cans.flatMap((_, j) => this.inside(j).slice(want));
      if (over.length) { P.miss++; over.forEach((b, i) => this.send(b, 'loose', i * .08)); this.left = over.length; this.ph = 'do'; sfx.boing(); this.lines = ['notsame']; say('notsame'); return; }
    }
    if (P.kind === 'split') { P.x = this.inside(0).length; P.y = this.inside(1).length; this.right(`split${P.n}_${P.x}`); return; }
    this.ask();
  },
  ask() {
    const P = this.p, hide = ['more', 'gone', 'start'].includes(P.kind) || me.know[P.step] >= 1 && ['put', 'take'].includes(P.kind);
    if (!this.cards.length) this.cards = answers(P);
    this.shut = hide && !P.miss ? 1 : 0; this.ph = 'ask'; this.t = 0; this.lines = Q[P.kind](P); say(...this.lines);
  },
  cardBox(i) { const w = Math.min(170, (V.w - 44) / 3), h = Math.min(this.sh, 150); return {x: V.w / 2 + (i - 1) * (w + 10), y: this.sy + this.sh / 2, w, h}; },
  cardAt(p) { return this.cards.findIndex((_, i) => { const b = this.cardBox(i); return Math.abs(p.x - b.x) < b.w / 2 + 4 && Math.abs(p.y - b.y) < b.h / 2 + 8; }); },
  choose(v) {
    const P = this.p; if (this.t < .3) return;                       // a finger still on its way from the last thing
    if (v === P.ans) { this.right(FACT(P)); return; }
    P.miss++; P.wrong++; sfx.boing(); this.bad = v; this.badT = .5; this.ph = 'count'; this.t = 0; this.shut = 0;
    for (const o of [...this.bags, ...this.cans]) o.mark = 0;
    const all = j => this.inside(j); let list = [];
    if (['count', 'put', 'take'].includes(P.kind)) list = all(0); if (P.kind === 'share') list = all(0); if (P.kind === 'fill') list = this.cans.flatMap((_, j) => all(j));
    if (P.kind === 'more' || P.kind === 'gone') list = P.kind === 'more' ? all(0).slice(P.a) : this.bags.filter(b => b.at === 'truck'); if (P.kind === 'start') list = all(0).slice(0, P.ans);
    this.seq = {i: 0, at: 1.5, list, by: 'bag'};
    if (P.kind === 'pack') this.seq = {i: 0, at: 1.5, by: 'can', list: this.cans.filter((_, j) => all(j).length)};
    if (P.kind === 'letter') this.seq = {i: 0, at: 1.5, by: 'both', list: []};
    say(P.kind === 'letter' && all(0).length ? 'bothsides' : 'letscount');
  },
  counting(dt) {
    const S = this.seq, P = this.p; this.t += dt; if (this.t < S.at) return;
    if (S.by === 'both') {                                           // the same from both sides, and the letter is alone
      const l = this.inside(0), r = this.inside(1);
      if (l.length) { this.send(l.pop(), 'gone'); this.send(r.pop(), 'gone'); sfx.pop(); S.at = this.t + .5; return; }
      S.by = 'bag'; S.list = this.inside(1); S.at = this.t + .5; return;
    }
    if (S.i < S.list.length) {
      const jump = !S.i && S.by === 'bag' && S.list.length > 10 ? 10 : 1;         // a full ten is seen at once
      for (let q = 0; q < jump; q++) S.list[S.i++].mark = S.i;
      say(`n${S.i}`); sfx.tap(); S.at = this.t + .85; return;
    }
    if (this.t < S.at + .3) return;
    this.tell = P.wrong > 1; this.ph = 'ask'; this.t = 0; this.lines = Q[P.kind](P).slice(-1); say(...(this.tell ? [`itis${P.ans}`] : this.lines));
  },
  right(fact) {
    const P = this.p; this.ph = 'right'; this.t = 0; this.shut = 0; this.solved = true; sfx.chime(); burst(V.w / 2, this.barY + 40, 18, {v: 260}); Star.joy = Math.max(Star.joy, 1.1); jot(me.mathLog, P.step, !P.miss);
    if (P.step === this.step) { this.own++; if (!P.miss) this.good++; } this.misses = P.miss ? this.misses + 1 : 0;
    const have = VOICE.at[fact] ? [fact] : [`n${P.ans}`]; say(...(P.miss ? [] : [`yes${ri(1, 4)}`]), ...have);
  },
  next() {
    this.solved = false; this.n++;
    if (this.n < 5) { this.deal(); say(...this.lines); return; }
    graded(me.know, this.step, this.good, this.own, me.mathDay); save(); this.ph = 'end'; this.bye = 0; this.lines = []; say('mathdone'); sfx.chime(); burst(V.w / 2, V.h * .4, 40, {v: 340});
  },
  run(dt) {
    this.t += this.ph === 'count' ? 0 : dt; this.cover += clamp(this.shut - this.cover, -dt * 2.6, dt * 2.6); this.nudge = Math.max(0, (this.nudge || 0) - dt); this.badT = Math.max(0, (this.badT || 0) - dt); this.wave = Math.max(0, (this.wave || 0) - dt);
    const P = this.p, flying = this.bags.some(b => b.t < 1);
    if (this.ph === 'watch' && (P.kind === 'count' || P.kind === 'letter')) { if (!flying && this.t > .5 && !(talking() && this.t < 5)) this.ask(); }
    else if (this.ph === 'watch' && (P.kind === 'more' || P.kind === 'gone')) {      // the lid comes down, and some go in or out unseen
      if (this.t > 1.6) this.shut = 1;
      if (this.t > 2.6 && !this.pays && !(talking() && this.t < 6)) { this.pays = true; if (P.kind === 'more') { for (let i = 0; i < P.ans; i++) this.bags.push({at: 0, col: '#ff8a1f', t: 1, wait: 0}); } else this.inside(0).slice(P.c).forEach(b => { b.at = 'truck'; b.col = '#ff8a1f'; }); this.sneak = 1; sfx.rustle(); }
      if (this.pays && (this.sneak -= dt) <= 0) this.ask();
    } else if (this.ph === 'settle' && !flying && this.t > .45) this.settled();
    else if (this.ph === 'count') this.counting(dt);
    else if (this.ph === 'right') { if (this.t > 1.3 && P.kind === 'fill') P.short = true; if (P.kind === 'letter' && this.t > 1.3) P.short = true; if (this.t > (P.short ? 3.4 : 2.2) && !(talking() && this.t < 7)) this.next(); }
    else if (this.ph === 'end') this.bye += dt;
  },
  draw(dt) {
    this.run(dt); const P = this.p, y = this.base;
    sky(y - 40); clouds(); hills(y - 66, '#9ed8a8', 70, 120, 150); hills(y - 46, '#7cc65a', 40, 420, 100);
    c.fillStyle = '#8ad168'; c.fillRect(0, y - 48, V.w, 40); rr(0, y - 14, V.w, 40, 0, '#dcd6c8'); rr(0, y + 20, V.w, 8, 0, '#b9b3a6'); c.fillStyle = grad(y + 28, V.h, '#7cc65a', '#5aa546'); c.fillRect(0, y + 28, V.w, V.h);
    // the truck waits on the right and carries the trash off at the end of a round
    const off = this.ph === 'end' ? Math.max(0, this.bye - .4) ** 2 * 160 : 0, one = P.k === 1; if (this.ph === 'end') motor(off < V.w ? .6 : 0);
    if (one || this.ph === 'end') truck(this.truckX + off, y + 2, V.tall ? .46 : .6, {roll: off / 17, bob: Math.sin(T * 30) * .5, mud: me.mud});
    if (this.ph !== 'end') {
      this.cans.forEach((q, j) => this.can(q, j)); if (P.kind === 'letter') this.sack(this.cans[0]);
      for (const b of this.bags) if (b.t < 1) { if (b.wait > 0) { b.wait -= dt; this.bag(b, b.fx, b.fy, b.fs); continue; } b.t = Math.min(1, b.t + dt * 2.4); const e = this.spot(b), t = ease(b.t); this.bag(b, lerp(b.fx, e.x, t), lerp(b.fy, e.y, t) - Math.sin(t * Math.PI) * 70, lerp(b.fs, e.s, t)); if (b.t >= 1) sfx.thud(); }
        else if (b.at === 'loose') { const e = this.spot(b); this.bag(b, e.x, e.y - Math.abs(Math.sin(T * 5 + e.x)) * 7 * (this.nudge > 0 ? 1 : 0), e.s); }
      if (P.kind === 'gone' && this.ph !== 'ask' || P.kind === 'take') { const out = this.bags.filter(b => b.at === 'truck' && b.t >= 1); if (this.ph !== 'watch') out.forEach((b, i) => { const x = this.truckX - 62 + (i % 5) * 26, yy = y - (V.tall ? 98 : 124) - (i / 5 | 0) * 24; this.bag(b, x, yy, .44); }); }
    }
    const first = this.cans[0], last = this.cans[P.k - 1], pat = this.ph === 'count' && this.seq.list.length; cat(one ? first.x + first.w / 2 + 36 : last.x, one ? y + 14 : y - last.h - 6, one ? .95 : .8, {pose: pat ? 'pat' : 'sit', dir: -1, look: -.8, shadow: one});
  },
  bag(b, x, y, s) { thing('bag', x, y, s * (b.mark ? 1.1 : 1), 0, b.col); if (b.mark) { circ(x, y + 3 * s, 14 * s + 2, '#fff'); text(b.mark, x, y + 4 * s, 20 * s + 3, INK, {raw: true}); } },
  can(q, j) {
    const needs = this.wave > 0 && this.inside(j).length < this.p.n / this.p.k, y = this.base - (needs ? Math.abs(Math.sin(T * 9)) * 12 : 0), w = q.w, h = q.h, col = ['#1f9c9c', '#8a5bd6', '#2f6fb8', '#c0504a', '#3a8a4a'][j], P = this.p;
    oval(q.x, y + 3, w * .54, 9, '#0002'); poly([[q.x - w / 2, y - h], [q.x + w / 2, y - h], [q.x + w * .46, y], [q.x - w * .46, y]], col, col, 6); rr(q.x - w / 2 - 6, y - h - 12, w + 12, 16, 7, shade(col, -.25));
    const L = q.x - w / 2 + 9, W = w - 18, top = y - h + 14, H = h - 28; c.save(); c.beginPath(); c.roundRect(L, top, W, H, 9); c.clip(); c.fillStyle = '#eef6f8'; c.fill();
    for (const b of this.inside(j)) if (b.t >= 1) { const e = this.spot(b); this.bag(b, e.x, e.y, e.s); }
    const lid = this.cover; if (lid > 0) { const hh = H * lid; rr(L, top, W, hh, 0, '#b9c4d0'); for (let i = 0; i * 24 < hh; i++) rr(L, top + i * 24, W, 3, 0, '#8a93a0'); }
    c.restore(); rr(L, top, W, H, 9, null, shade(col, -.25), 4);
    const total = ['more', 'gone', 'start'].includes(P.kind) && (this.ph === 'ask' || this.ph === 'count' || this.ph === 'right'), shake = this.sneak > 0 ? Math.sin(T * 40) * 3 : 0;
    if (lid > .8 && !total) text('?', q.x + shake, y - h / 2, 74, '#fff', {raw: true, line: INK, lw: 8});
    if (lid > .8 && total) { circ(q.x, y - h / 2, 46, '#fff'); text(P.c, q.x, y - h / 2 + 4, 58, INK, {raw: true}); }
    if (this.seq?.by === 'can' && q.mark) { circ(q.x, y - h - 4, 24, '#fff'); text(q.mark, q.x, y - h - 2, 32, INK, {raw: true}); }
  },
  sack(q) {               // the letter hides a number of bags in this one
    const y = this.base - q.h + 56, open = this.solved && this.p.short; thing('bag', q.x, y, 1.35, 0, '#8a5bd6'); text(open ? this.p.ans : 'n', q.x, y + 5, 40, '#fff', {font: BOOK, raw: true});
    const m = V.w / 2, b = this.base + 16; poly([[m, b], [m + 16, b + 20], [m - 16, b + 20]], '#ff8a1f'); rr(q.x - 40, b - 5, (m - q.x) * 2 + 80, 8, 4, '#5b647a');
  },
  over() {
    if (this.ph === 'end') { this.stars(V.w / 2, 50, 1.4); return; }
    this.stars(V.w / 2, V.tall ? 50 : 112, 1);
    const P = this.p, E = equation(P), done = this.solved, asked = ['ask', 'count', 'right'].includes(this.ph);
    const show = P.kind === 'count' ? 1 : asked ? E.length : this.ph === 'settle' ? (['put', 'take'].includes(P.kind) ? 3 : 1) : P.kind === 'start' || P.kind === 'letter' || P.kind === 'fill' ? 0 : 1;
    const tokens = E.slice(0, show); if (!tokens.length) return;
    const max = V.tall ? V.w - 36 : V.w - 210; let z = 50; c.font = `700 ${z}px ${BOOK}`; const wide = s => s === '?' ? 46 : c.measureText(s).width + 16; const tot = tokens.reduce((s, q) => s + wide(q), 0); const f = Math.min(1, (max - 40) / tot);
    const bw = Math.max(110, tot * f + 40), y = this.barY; rr(V.w / 2 - bw / 2, y + 4, bw, 72, 16, '#0002'); rr(V.w / 2 - bw / 2, y, bw, 72, 16, '#fff'); let x = V.w / 2 - tot * f / 2;
    for (const q of tokens) {
      const w = wide(q) * f, m = x + w / 2, yy = y + 37;
      if (q === '?' && !done) { rr(m - 19 * f, yy - 23 * f, 38 * f, 46 * f, 8, '#fff3c4', '#ffb02e', 3); text('?', m, yy + 2, 32 * f, '#c97a00', {raw: true}); }
      else text(q === '?' ? P.ans : q, m, yy + 3, z * f, q === '?' ? '#1f7a4d' : q === 'n' ? '#8a5bd6' : INK, {font: BOOK, raw: true});
      c.font = `700 ${z}px ${BOOK}`; x += w;
    }
    if (this.ph === 'ask' || this.ph === 'count') this.cards.forEach((v, i) => {
      const b = this.cardBox(i), glow = this.tell && v === P.ans, sh = this.bad === v && this.badT > 0 ? Math.sin(T * 40) * 7 : 0, X = b.x + sh; c.globalAlpha = this.ph === 'count' ? .45 : 1;
      if (glow) rr(X - b.w / 2 - 7, b.y - b.h / 2 - 7, b.w + 14, b.h + 14, 24, '#ffd23f'); rr(X - b.w / 2, b.y - b.h / 2 + 5, b.w, b.h, 18, '#0002'); rr(X - b.w / 2, b.y - b.h / 2, b.w, b.h, 18, '#fff');
      text(v, X, b.y - b.h * .13, b.h * .46, INK, {raw: true}); const per = v > 10 ? 10 : Math.min(5, v), d = Math.min(18, (b.w - 20) / per), rows = Math.ceil(v / per); for (let q = 0; q < v; q++) circ(X + (q % per - (per - 1) / 2) * d, b.y + b.h * .28 + ((q / per | 0) - (rows - 1) / 2) * d, d * .36, '#ff8a1f'); c.globalAlpha = 1;
    });
  },
  stars(x, y, s) { for (let i = 0; i < 5; i++) star(x + (i - 2) * 30 * s, y, 12 * s, i < this.n + (this.solved ? 1 : 0) ? '#ffb800' : '#ffffffaa'); },
  hint() {
    if (this.ph === 'end') return this.bye > 2.2 ? {x: V.w / 2, y: this.sy + this.sh / 2} : null;
    if (this.ph !== 'do') return null; const P = this.p;
    if (P.kind === 'put' || P.kind === 'start') return this.loose[0] ? this.spot(this.loose[0]) : null;
    const j = P.kind === 'take' ? 0 : Math.max(0, this.cans.findIndex((_, i) => this.inside(i).length < (P.kind === 'share' ? P.n / P.k : 1))); return {x: this.cans[j].x, y: this.base - this.cans[j].h / 2};
  },
};
