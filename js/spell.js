'use strict';
// SPELL: a picture on a billboard, a row of trash cans, and a pile of bags with letters on them.
// Tap a bag and it hops into the can where its letter goes. A wrong letter only says its name and
// bounces; after two of those the right one glows. Eight steps, from matching letters to GARBAGE TRUCK,
// opening the way the math steps do (openStep and graded are in math.js).

const SHORT = ['can', 'bag', 'bin', 'cup', 'box', 'lid', 'jug', 'jar', 'mud'];
const SPELL = [
  {words: SHORT, last: 'trash can', match: true},                       // the letters are already there, faintly
  {words: [...SHORT, 'sock', 'leaf', 'dump', 'junk'], gap: 'first'},
  {words: [...SHORT, 'sock', 'leaf', 'dump'], gap: 'last'},
  {words: SHORT},
  {words: SHORT, extra: 2},
  {words: ['sock', 'leaf', 'peel', 'core', 'dump', 'junk']},
  {words: ['trash', 'truck', 'chips', 'bottle', 'diaper', 'paper']},
  {words: ['trash can', 'trash bag', 'garbage', 'recycle', 'compost'], last: 'garbage truck'},
];
const OWN_WORDS = 3;         // from this step on he spells the whole word himself
const SPELL_NEEDS = SPELL.map((_, i) => i ? [i - 1] : []);
// letters that look or sound too much like each other to be a fair wrong choice
const ALIKE = ['bdpq', 'ckqsxz', 'gj', 'ilj', 'mnuw', 'uv', 'fv', 'ea', 'ie', 'pb', 'td', 'oc'];
const fairWrong = ch => shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(q => q !== ch && !ALIKE.some(g => g.includes(q) && g.includes(ch))));
const glyph = ch => me.letters === 'lower' ? ch : ch.toUpperCase();
const lineKey = w => w.replace(' ', '');
const pile = list => list.forEach(([x, y, k, f], i) => thing(k, x, y, .62, i, f));
const PICTURE = {              // drawn about 100 across; anything not here is one of the things from draw.js
  bin: () => curbCan(0, 46, 1.15), 'trash can': () => curbCan(0, 52, 1.1, {color: '#1f9c9c', full: true}), 'trash bag': () => thing('bag', 0, 0, 2),
  mud: () => splat(0, 0, 36, 3, '#7a5636'), truck: () => truck(0, 32, .36, {paint: PAINTS[me.paint], mud: me.mud}), 'garbage truck': () => truck(0, 32, .36, {paint: PAINTS[me.paint], mud: me.mud}),
  paper: () => thing('newspaper', 0, 0, 1.9), recycle: () => { curbCan(0, 52, 1.05, {color: '#2f7fe0'}); thing('bottle', -14, -42, .8, -.3); thing('can', 14, -40, .7, .3); },
  compost: () => { curbCan(0, 52, 1.05, {color: '#3fae52'}); thing('peel', -14, -40, .8, -.2); thing('core', 15, -40, .75, .3); },
  dump: () => { c.save(); c.scale(.68, .68); PLACES.dump.art(); c.restore(); },
  trash: () => pile([[-28, 22, 'bag', '#4a4f66'], [2, 24, 'box'], [32, 22, 'bag', '#2f7fe0'], [-14, -6, 'can'], [17, -8, 'peel'], [1, -34, 'cup']]),
  garbage: () => pile([[-30, 24, 'bag', '#3a8a4a'], [0, 24, 'diaper'], [30, 24, 'bag', '#4a4f66'], [-15, -5, 'bottle'], [16, -6, 'core'], [0, -32, 'sock']]),
  junk: () => pile([[-28, 22, 'box'], [4, 24, 'jug'], [30, 20, 'jar'], [-12, -8, 'lid'], [16, -10, 'sock']]),
};
const picture = w => PICTURE[w] ? PICTURE[w]() : thing(w, 0, 0, 2);

function letterCan(x, y, w, ch, col, {ghost = false, now = false, lift = 0} = {}) {      // y is its foot
  const h = w * 1.12; oval(x, y + 2, w * .46, w * .07, '#0002'); y -= lift;
  poly([[x - w * .45, y - h], [x + w * .45, y - h], [x + w * .38, y], [x - w * .38, y]], col, col, 4);
  c.save(); c.translate(x - w * .5, y - h); c.rotate(now ? -.22 - Math.sin(T * 5) * .05 : 0); rr(0, -w * .1, w, w * .12, w * .05, shade(col, -.22)); c.restore();
  const pw = w * .72, ph = h * .7; rr(x - pw / 2, y - h * .9, pw, ph, w * .1, '#fff', now ? '#ffb02e' : null, 3 + (now ? Math.sin(T * 5) + 1 : 0));
  if (ch) text(glyph(ch), x, y - h * .9 + ph * .53, w * .6, ghost ? '#b7c1cc' : INK, {font: BOOK, raw: true});
}

scenes.spell = {
  enter() { this.begin(); say('spellgo', ...this.lines); },
  begin() {
    const s = this.step = openStep(me.spellOn, me.spellKnow, me.spellSeen, SPELL_NEEDS); me.spellSeen[s] = Math.max(...me.spellSeen) + 1; save();
    const known = me.spellKnow.map((v, i) => v >= 2 && me.spellOn[i] && i !== s ? i : -1).filter(i => i >= 0);
    this.plan = [s, s, s, s, s]; if (known.length) this.plan[2] = pick(known);        // one old friend in each round
    this.used = []; this.n = this.own = this.good = 0; this.bye = 0; this.deal();
  },
  deal() {
    const step = this.plan[this.n], S = SPELL[step], left = S.words.filter(w => !this.used.includes(w));
    const word = this.n === 4 && S.last ? S.last : pick(left.length ? left : S.words); this.used.push(word);
    this.p = {step, word, miss: 0}; this.rows = word.split(' '); this.slip = 0; this.tell = false; this.t = 0; this.ph = 'do'; this.solved = this.rang = false;
    this.slots = this.rows.flatMap((r, row) => [...r].map((ch, i) => ({ch, row, i, on: S.gap === 'first' ? i > 0 : S.gap === 'last' ? i < r.length - 1 : false})));
    const need = this.slots.filter(q => !q.on).map(q => q.ch), extra = S.gap ? fairWrong(need[0]).slice(0, 2) : [];
    for (const ch of S.extra ? shuffle([...'abcdefghijklmnopqrstuvwxyz']) : []) if (extra.length < S.extra && need.every(n => fairWrong(n).includes(ch))) extra.push(ch);
    let mix, tries = 0; do mix = shuffle([...need, ...extra]); while (need.length > 2 && mix.join('').startsWith(need.join('')) && tries++ < 9);
    const cols = shuffle(['#2f6fb8', '#8a5bd6', '#c0504a', '#3a8a4a', '#4a4f66', '#c9601a']); this.bags = mix.map((ch, i) => ({ch, i, col: cols[i % 6], shake: 0}));
    const k = lineKey(word); this.lines = S.gap === 'first' ? [`start_${k}`] : S.gap === 'last' ? [`end_${k}`] : S.match && !this.n ? [`sp_${k}`, 'matchit'] : [`sp_${k}`];
    this.layout();
  },
  layout() {
    if (!this.p) return; const t = V.tall, most = Math.max(...this.rows.map(r => r.length)), two = this.rows.length > 1;
    this.base = t ? Math.max(456, V.h * .58) : 404; this.sy = this.base + 30; this.sh = V.h - this.sy - (t ? 24 : 14);
    this.card = t ? {x: V.w / 2, y: 204, w: 176, h: 148} : {x: 122, y: this.base - 158, w: 184, h: 160};
    const x0 = t ? 16 : 232, room = V.w - x0 - 16; this.cw = Math.min(two ? (t ? 62 : 104) : 118, room / most - 4); this.mid = x0 + room / 2;
    for (const b of this.bags) if (b.fly) b.fly.t = 1;
  },
  canAt(q) { const r = this.rows[q.row].length, up = (this.rows.length - 1 - q.row) * (this.cw * 1.12 + 16); return {x: this.mid + (q.i - (r - 1) / 2) * (this.cw + 4), y: this.base - up}; },
  bagAt(b) { const n = this.bags.length, most = V.tall ? 5 : 8, per = n > most ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per), cell = Math.min(104, (V.w - 24) / per, this.sh / rows), row = b.i / per | 0, len = Math.min(per, n - row * per); return {x: V.w / 2 + (b.i % per - (len - 1) / 2) * cell, y: this.sy + this.sh / 2 + (row - (rows - 1) / 2) * cell, cell}; },
  get now() { return this.slots.find(q => !q.on); },
  fits(ch) { return SPELL[this.p.step].match ? this.slots.find(q => !q.on && q.ch === ch) : this.now?.ch === ch ? this.now : null; },
  buttons() {
    if (this.ph === 'end') return this.bye > 2.2 ? [{id: 'main', main: true, x: V.w / 2, y: this.sy + this.sh / 2, r: 62, icon: 'again', label: 'MORE', color: '#2fa84f', glow: true, down: () => { sfx.tap(); this.begin(); say(...this.lines); }}] : [];
    return [{id: 'hear', x: V.w - 50, y: 50, r: 34, icon: 'hear', color: '#2f7fe0', down: () => { if (this.ph === 'do') say(...this.lines); }}];
  },
  down(p) {
    if (petAt(p)) return;
    if (this.ph === 'do') {
      const near = this.bags.filter(b => !b.fly).map(b => ({b, a: this.bagAt(b)})).map(o => ({...o, d: Math.hypot(p.x - o.a.x, p.y - o.a.y)})).sort((a, b) => a.d - b.d)[0];
      if (near && near.d < near.a.cell * .62) { this.choose(near.b, near.a); return; }
      const k = this.card; if (Math.abs(p.x - k.x) < k.w / 2 && Math.abs(p.y - k.y) < k.h / 2) { sfx.tap(); say(...this.lines); return; }
    }
    sfx.pop(); burst(p.x, p.y, 3);
  },
  choose(b, a) {
    const q = this.fits(b.ch);
    if (!q) {
      this.p.miss++; this.slip++; b.shake = .5; sfx.boing(); this.tell = this.slip > 1;
      say(this.tell ? `find_${this.now.ch}` : `not_${b.ch}`); return;
    }
    q.on = true; q.wait = true; b.fly = {x: a.x, y: a.y, s: a.cell / 58, q, t: 0}; this.slip = 0; this.tell = false; sfx.tap();
    if (this.now) say(`l_${b.ch}`); else this.right();
  },
  right() {
    const P = this.p, k = lineKey(P.word), gap = SPELL[P.step].gap; this.ph = 'right'; this.t = 0; this.solved = true; Star.joy = Math.max(Star.joy, 1.1);
    jot(me.spellLog, P.step, !P.miss); if (P.step >= OWN_WORDS) jot(me.wordLog, P.word, !P.miss);
    if (P.step === this.step) { this.own++; if (!P.miss) this.good++; }
    say(gap === 'first' ? `starts_${k}` : gap === 'last' ? `ends_${k}` : `did_${k}`);
  },
  next() {
    this.solved = false; this.n++;
    if (this.n < 5) { this.deal(); say(...this.lines); return; }
    graded(me.spellKnow, this.step, this.good, this.own, me.spellDay); save(); this.ph = 'end'; this.bye = 0; this.lines = []; say('spelldone'); sfx.chime(); burst(V.w / 2, V.h * .4, 40, {v: 340});
  },
  run(dt) {
    this.t += dt;
    for (const b of this.bags) { b.shake = Math.max(0, b.shake - dt); if (b.fly && b.fly.q.wait) { b.fly.t = Math.min(1, b.fly.t + dt * 2.6); if (b.fly.t >= 1) { b.fly.q.wait = false; sfx.thud(); } } }
    if (this.ph === 'right') {
      if (!this.rang && this.t > .45) { this.rang = true; sfx.chime(); burst(this.card.x, this.card.y, 16, {v: 230}); }
      if (this.t > 2.4 && !(talking() && this.t < 9)) { this.rang = false; this.next(); }
    } else if (this.ph === 'end') this.bye += dt;
  },
  draw(dt) {
    this.run(dt); const y = this.base, k = this.card, S = SPELL[this.p.step], end = this.ph === 'end';
    sky(y - 40); clouds(); hills(y - 66, '#9ed8a8', 70, 300, 140); hills(y - 46, '#7cc65a', 40, 90, 110);
    c.fillStyle = '#8ad168'; c.fillRect(0, y - 48, V.w, 40); rr(0, y - 14, V.w, 38, 0, '#dcd6c8'); rr(0, y + 18, V.w, 8, 0, '#b9b3a6'); c.fillStyle = grad(y + 26, V.h, '#7cc65a', '#5aa546'); c.fillRect(0, y + 26, V.w, V.h);
    // the billboard, with Star on top of it
    for (const q of [-1, 1]) rr(k.x + q * k.w * .3 - 6, k.y, 12, (V.tall ? k.h * .5 + 22 : y - k.y), 3, '#7a5a3a');
    rr(k.x - k.w / 2 - 7, k.y - k.h / 2 - 7, k.w + 14, k.h + 14, 14, '#8a6a48'); rr(k.x - k.w / 2, k.y - k.h / 2, k.w, k.h, 9, '#fffdf4');
    const hop = this.ph === 'right' ? Math.abs(Math.sin(this.t * 7)) * 8 * clamp(1.6 - this.t) : 0; c.save(); c.translate(k.x, k.y - hop); if (!end) picture(this.p.word); else star(0, 0, 48, '#ffb800', T); c.restore();
    cat(k.x + k.w * .28, k.y - k.h / 2 - 5, .8, {dir: -1, look: -.6, shadow: false});
    const cols = ['#1f9c9c', '#2f6fb8'], now = this.ph === 'do' ? this.now : null;
    if (!end) this.slots.forEach((q, i) => {
      const a = this.canAt(q), glad = this.ph === 'right' ? Math.max(0, Math.sin((this.t - .2 - i * .13) * 6)) * 14 * (this.t < 1 + i * .13 && this.t > .2 + i * .13 ? 1 : 0) : 0, shown = q.on && !q.wait;
      letterCan(a.x, a.y, this.cw, shown || S.match ? q.ch : '', cols[q.row], {ghost: !shown, now: !S.match && q === now, lift: glad});
    });
    if (end) { const x = -190 + this.bye ** 1.5 * 190; motor(x < V.w + 200 ? .6 : 0); if (x < V.w + 200) truck(x, y + 6, .8, {roll: x / 17, bob: Math.sin(T * 30), mud: me.mud}); }
  },
  over() {
    for (let i = 0; i < 5; i++) star((V.tall ? V.w / 2 : this.mid) + (i - 2) * 38, V.tall ? 40 : 50, 15, i < this.n + (this.solved ? 1 : 0) ? '#ffb800' : '#ffffffaa');
    if (this.ph === 'end') return;
    for (const b of this.bags) {
      if (b.fly && !b.fly.q.wait) continue; const a = this.bagAt(b); let x = a.x + Math.sin(b.shake * 44) * 8 * (b.shake > 0 ? 1 : 0), y = a.y, s = a.cell / 58;
      if (b.fly) { const e = this.canAt(b.fly.q), t = ease(b.fly.t); x = lerp(b.fly.x, e.x, t); y = lerp(b.fly.y, e.y - this.cw * .5, t) - Math.sin(t * Math.PI) * 70; s = lerp(b.fly.s, this.cw / 90, t); }
      else if (this.tell && b.ch === this.now?.ch) circ(x, y, a.cell * (.5 + Math.sin(T * 6) * .03), '#ffd23f');
      thing('bag', x, y, s, 0, b.col); text(glyph(b.ch), x, y + 5 * s, 33 * s, '#fff', {font: BOOK, raw: true});
    }
  },
  hint() {
    if (this.ph === 'end') return this.bye > 2.2 ? {x: V.w / 2, y: this.sy + this.sh / 2} : null;
    if (this.ph !== 'do') return null;
    if (SPELL[this.p.step].match || this.tell) { const b = this.bags.find(q => !q.fly && this.fits(q.ch)); return b ? this.bagAt(b) : null; }
    return {x: V.w - 50, y: 50};          // hear it again, rather than give the letter away
  },
};
