'use strict';
// SORT: drag each thing off the belt into its bin. Rounds go by kind, then colour, then shape.
// A wrong bin giggles and gives it back; nothing is ever lost and the belt always waits.

const ROUNDS = [
  {say: 'sortkind', bins: [['trash', 'TRASH', '#4a4f66'], ['recycle', 'RECYCLE', '#2f7fe0'], ['compost', 'COMPOST', '#3fae52']],
    deck: () => [...shuffle(['diaper', 'sock', 'chips']).map(k => [k, 'trash']), ...shuffle(['can', 'bottle', 'box', 'newspaper']).map(k => [k, 'recycle']), ...shuffle(['peel', 'core', 'leaf']).map(k => [k, 'compost'])]},
  {say: 'sortcolor', bins: [['red', 'RED', '#e8413c'], ['yellow', 'YELLOW', '#f2b705'], ['blue', 'BLUE', '#2f7fe0']],
    deck: () => ['red', 'yellow', 'blue'].flatMap((k, i) => Array.from({length: i ? 3 : 4}, () => ['bag', k, {red: '#e8413c', yellow: '#ffc928', blue: '#2f7fe0'}[k]]))},
  {say: 'sortshape', bins: [['circle', 'CIRCLE', '#1f9c9c'], ['square', 'SQUARE', '#8a5bd6'], ['triangle', 'TRIANGLE', '#ff7a1a']], shapes: true,
    deck: () => ['circle', 'square', 'triangle'].flatMap((k, i) => Array.from({length: i ? 3 : 4}, () => [k, k, pick(Object.values(PAINTS))]))},
];
scenes.sort = {
  round: 0,
  enter() { this.deal(); },
  deal() { this.R = ROUNDS[this.round % 3]; this.q = shuffle(this.R.deck()).map(([kind, bin, tint]) => ({kind, bin, tint})); this.n = 0; this.cur = null; this.drag = null; this.done = false; this.mouths = [0, 0, 0]; this.no = [0, 0, 0]; this.wait = 1.8; this.belt = 0; this.card = null; this.drop = null; say(this.R.say); },
  layout() { this.y = V.tall ? clamp(V.h * .4, 250, 380) : 226; this.binY = V.h - (V.tall ? clamp(V.h * .09, 40, 100) : 30); this.bw = Math.min(210, V.w / 3 - 24); this.s = V.tall ? 1.7 : 1.75; if (this.cur && !this.drag) { this.cur.x = V.w / 2; this.cur.y = this.rest; } },
  get rest() { return this.y - 24 * this.s; },
  binX(i) { return V.w / 2 + (i - 1) * Math.min(V.w / 3 - 2, 270); },
  buttons() { return this.done ? [{id: 'main', main: true, x: V.w / 2, y: this.y - 34, r: 66, icon: 'again', label: 'MORE', color: '#2fa84f', glow: true, down: () => { sfx.tap(); this.round++; this.deal(); }}] : []; },
  down(p) {
    const k = this.cur; if (!(k && Math.hypot(p.x - k.x, p.y - k.y) < 86) && petAt(p)) return;
    if (!k || this.drop) { sfx.pop(); burst(p.x, p.y, 4); return; }
    if (Math.hypot(p.x - k.x, p.y - k.y) < 86) { this.drag = p.id; this.moved = false; sfx.tap(); return; }
    const i = this.over_(p); if (i >= 0) this.into(i); else { sfx.pop(); burst(p.x, p.y, 4); }      // tapping a bin works too
  },
  move(p) { if (this.drag !== p.id || !this.cur) return; this.cur.x = p.x; this.cur.y = p.y - 10; },
  over_(p) { if (p.y < this.binY - 190) return -1; return [0, 1, 2].findIndex(i => Math.abs(p.x - this.binX(i)) < this.bw / 2 + 12); },
  up(p) { if (this.drag !== p.id) return; this.drag = null; const i = this.over_(p); if (i >= 0) this.into(i); },
  cancel() { this.drag = null; },
  into(i) {
    if (!this.cur || this.drop) return; this.drag = null;
    const k = this.cur, right = k.bin === this.R.bins[i][0]; this.drop = {i, t: 0, x: k.x, y: k.y, right};
    if (right) { this.n++; this.mouths[i] = 1; say(this.R.bins[i][0], `n${this.n}`); } else { this.no[i] = 1; sfx.boing(); say('oops'); }
  },
  next(dt) {
    if (this.cur || this.done) return; if ((this.wait -= dt) > 0) return;
    const k = this.q[0]; if (!k) { this.done = true; say('sorted'); sfx.chime(); burst(V.w / 2, V.h * .4, 40, {v: 340}); return; }
    if (k.x == null) k.x = -60; k.y = this.rest; k.x += 420 * dt; this.belt += 420 * dt; motor(.15);
    if (k.x >= V.w / 2) { k.x = V.w / 2; this.cur = k; motor(0); const w = this.R.shapes || k.bin in PAINTS && k.kind === 'bag' ? k.bin : k.kind; this.card = {w}; sayIfQuiet(w); }
  },
  draw(dt) {
    this.next(dt); const y = this.y, s = this.s;
    c.fillStyle = '#f5b95f'; c.fillRect(0, 0, V.w, V.h); for (let x = 0; x < V.w; x += 80) rr(x, 0, 40, V.h, 0, '#f1ae4c');
    for (const i of [0, 2]) { const x = V.w * (i + .5) / 3; rr(x - 52, 96, 104, 52, 6, '#fff'); rr(x - 47, 101, 94, 42, 3, '#7fd0ee'); rr(x - 2, 101, 4, 42, 0, '#fff'); }
    const fl = this.binY - 40; c.fillStyle = '#8b6f8f'; c.fillRect(0, fl, V.w, V.h); c.fillStyle = '#7c6180'; c.fillRect(0, fl, V.w, 9);
    // belt
    for (const x of [.12, .5, .88]) rr(V.w * x - 8, y + 10, 16, 84, 3, '#5b647a'); rr(-20, y, V.w + 40, 30, 15, '#2b3450'); rr(-20, y, V.w + 40, 9, 4, '#454f72'); for (let x = -(60 - this.belt % 60); x < V.w; x += 60) rr(x, y, 6, 9, 0, '#6a7599'); for (let x = 24; x < V.w; x += 52) { circ(x, y + 18, 9, '#8a93a0'); line([[x, y + 18], [x + Math.cos(this.belt / 9) * 6, y + 18 + Math.sin(this.belt / 9) * 6]], '#2b3450', 3); }
    // bins with faces that open wide for what fits
    const hov = this.drag != null && this.cur ? this.over_(this.cur) : -1;
    this.R.bins.forEach(([id, label, col], i) => {
      this.no[i] = Math.max(0, this.no[i] - dt * 1.3); this.mouths[i] = Math.max(0, this.mouths[i] - dt * .9);
      const x = this.binX(i) + Math.sin(this.no[i] * 26) * 9 * this.no[i], w = this.bw, h = 150, by = this.binY, chew = this.mouths[i] > 0 && this.mouths[i] < .72 ? Math.abs(Math.sin(this.mouths[i] * 22)) : 0, open = clamp(hov === i ? 1 : this.mouths[i] >= .72 ? 1 : chew * .5 + .12);
      oval(x, by, w * .55, 12, '#0003'); poly([[x - w * .5, by - h], [x + w * .5, by - h], [x + w * .43, by], [x - w * .43, by]], col); poly([[x + w * .3, by - h], [x + w * .5, by - h], [x + w * .43, by], [x + w * .26, by]], shade(col, -.2)); rr(x - w * .54, by - h - 10, w * 1.08, 18, 7, shade(col, -.25)); rr(x - w * .5, by - h - 7, w * .7, 5, 2, shade(col, .25));
      const look = this.cur ? clamp((this.cur.x - x) / 200, -1, 1) * 5 : 0; for (const k of [-1, 1]) { circ(x + k * w * .17, by - h + 36, 15, '#fff'); circ(x + k * w * .17 + look, by - h + 34, 7, INK); circ(x + k * w * .17 + look + 2, by - h + 31, 2.4, '#fff'); }
      if (open < .2) { c.beginPath(); c.arc(x, by - h + 54, w * .15, .35, 2.8); c.strokeStyle = '#2a1a2e'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); } else rr(x - w * .22, by - h + 60, w * .44, 7 + open * 26, 4 + open * 12, '#2a1a2e'); if (open > .3) oval(x, by - h + 60 + open * 26, w * .12, open * 6, '#ff7f8f');
      rr(x - w * .4, by - 48, w * .8, 38, 7, '#fff'); if (this.R.shapes) { c.save(); c.translate(x - w * .28, by - 29); shapeOf(id, 12, col); c.restore(); text(label, x + w * .1, by - 27, 25, INK, {max: w * .52}); } else text(label, x, by - 27, 27, INK, {max: w * .72});
    });
    cat(V.w - (V.tall ? 52 : 90), y + 2, 1.05, {dir: -1, look: -1, shadow: false});
    const k = this.cur || this.q[0];
    if (k && k.x != null && !this.done) {
      if (this.drop) {
        const d = this.drop; d.t += dt * 2.4; const t = clamp(d.t), bx = this.binX(d.i), by = this.binY - 86;
        if (d.right) { k.x = lerp(d.x, bx, ease(t)); k.y = lerp(d.y, by, t) - Math.sin(t * Math.PI) * 60; thing(k.kind, k.x, k.y, s * (1 - t * .75), t * 5, k.tint); if (t >= 1) { this.q.shift(); this.cur = null; this.drop = null; this.card = null; this.wait = 1; sfx.yum(); burst(bx, by - 20, 10); } }
        else { const b = clamp(d.t / 1.6); k.x = lerp(d.x, V.w / 2, ease(b)); k.y = lerp(d.y, this.rest, b) - Math.sin(b * Math.PI) * 130; thing(k.kind, k.x, k.y, s, b * TAU, k.tint); if (b >= 1) { this.drop = null; k.x = V.w / 2; k.y = this.rest; } }
      } else {
        if (this.cur && this.drag == null) { k.x += (V.w / 2 - k.x) * Math.min(1, dt * 7); k.y += (this.rest - k.y) * Math.min(1, dt * 7); }
        if (this.drag != null) oval(k.x, k.y + 60, 40, 9, '#0002');
        thing(k.kind, k.x, k.y, s * (this.drag != null ? 1.15 : 1), this.cur && this.drag == null ? Math.sin(T * 3) * .06 : 0, k.tint);
      }
    }
  },
  over() {
    tenFrame(this.n, 10, V.w / 2 + (V.tall ? 34 : 0), 10, (x, y) => star(x, y, 13, '#ffb800'));
    if (this.card && !this.done && !this.drop) wordCard(this.card.w === 'chips' ? 'chip bag' : this.card.w, V.w / 2, this.y + 68);
  },
  hint() { if (this.done) return {x: V.w / 2, y: this.y - 34}; if (!this.cur || this.drag != null || this.drop) return null; const i = this.R.bins.findIndex(b => b[0] === this.cur.bin), t = ease(clamp((T % 2.4) / 1.6)); return {x: lerp(V.w / 2, this.binX(i), t), y: lerp(this.rest, this.binY - 90, t)}; },
};
