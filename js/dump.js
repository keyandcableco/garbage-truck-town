'use strict';
// DUMP: hold anywhere and the bulldozer drives there. Push trash into the hole; twenty fill it
// and a tree grows on top. The blade only pushes going right; backing up, it lifts over things.

const DUMP_KINDS = ['bag', 'bag', 'bag', 'box', 'can', 'jug', 'sock', 'peel', 'jar', 'newspaper', 'bottle', 'chips'];
scenes.dump = {
  enter() { this.bits = []; this.hole = []; this.n = 0; this.goal = null; this.dz = {x: 90, v: 0, roll: 0, lift: 0}; this.tr = null; this.grow = 0; this.trees = this.trees || 0; this.spoke = 0; this.late = false; this.layout(); this.scatter(9); say('dumpgo'); },
  scatter(n) {             // side by side, then in rows, so that nothing starts inside anything else
    const w = 42 * this.k, a = Math.max(this.L + 20, 70 + 52 * this.k), m = Math.max(1, Math.floor((this.R - 24 * this.k - a) / w)), cols = Math.min(m, n), gap = (this.R - 24 * this.k - a) / cols;
    for (let i = 0; i < n; i++) this.add(a + gap * (i % cols + .5) + rnd(-.5, .5) * (gap - w), this.base - 24 * this.k - Math.floor(i / cols) * w - rnd(0, 6));
  },
  layout() {
    const old = this.base, oR = this.R; this.base = V.h - (V.tall ? clamp(V.h * .3, 190, 330) : 200); this.k = V.tall ? .82 : 1; this.L = V.tall ? 150 : 210; this.R = V.w - (V.tall ? 150 : 205); this.pw = V.tall ? 118 : 150; this.deep = 118;
    if (old) for (const b of this.bits) { b.y += this.base - old; b.vx = b.vy = b.w = 0; b.x = clamp(b.x + (this.R - oR) * (b.x > this.R ? 1 : .5), this.minX(b), this.R - 20); }
    if (this.dz) this.dz.x = clamp(this.dz.x, 70, this.stopX);
  },
  minX(b) { return 68 + 32 * this.k + b.r; },          // nothing may lie further left than the blade can reach
  get stopX() { return this.R - 72 * this.k; },
  add(x, y, vx = 0) { const kind = pick(DUMP_KINDS), r = (kind === 'bag' ? 20 : 17) * this.k; this.bits.push({kind, c: kind === 'bag' ? pick(BAG_COLORS) : undefined, r, x, y, vx, vy: 0, w: 0, a: rnd(-1, 1)}); },
  get full() { return this.n >= 20; },
  buttons() {
    const b = [{id: 'horn', x: 74, y: V.h - 70, r: 48, icon: 'horn', color: '#2f7fe0', down: () => sfx.horn()}];
    if (this.full && this.grow > 1) b.push({id: 'main', main: true, x: V.w - 84, y: V.h - 80, r: 62, icon: 'again', label: 'MORE', color: '#2fa84f', glow: true, down: () => { sfx.tap(); this.trees++; this.late = false; this.hole = []; this.n = 0; this.grow = 0; if (!this.tr) this.call(); }});
    else if (!this.full) b.push({id: 'truck', x: 196, y: V.h - 76, r: 56, icon: 'truck', color: '#ffc928', glow: this.bits.length < 4 && !this.tr, down: () => this.call()});
    return b;
  },
  call() { if (this.tr || this.bits.length > 34) { sfx.horn(); return; } this.tr = {t: 0, n: 0, x: -200}; say('moretrash'); },
  down(p) { petAt(p); this.goal = {id: p.id, x: p.x}; }, move(p) { if (this.goal?.id === p.id) this.goal.x = p.x; }, up(p) { if (this.goal?.id === p.id) this.goal = null; }, cancel() { this.goal = null; },
  physics(dt) {
    const d = this.dz, B = this.bits, base = this.base, k = this.k, pitL = this.R, pitR = this.R + this.pw;
    const want = this.goal ? clamp(this.goal.x - (this.goal.x > d.x ? 40 * k : 0), 66, this.stopX) - d.x : 0, top = Math.abs(want) < 5 ? 0 : clamp(want * 3, -230, 170);
    d.v += clamp(top - d.v, -700 * dt, 700 * dt); if (!this.goal && Math.abs(d.v) < 6) d.v = 0; d.x = clamp(d.x + d.v * dt, 66, this.stopX); d.roll += d.v * dt; d.lift += ((d.v < -8 ? 1 : 0) - d.lift) * Math.min(1, dt * 9); motor(Math.abs(d.v) > 8 ? .55 : .12);
    if (d.v < -40 && T - (this.bp || 0) > .55) { this.bp = T; sfx.beep(); }
    for (let i = 0, n = Math.ceil(dt * 240); i < n; i++) this.settle(dt / n, d.v > 4 && d.lift < .5);
    for (let i = B.length; i--;) {
      const b = B[i]; const fill = this.n / 20 * this.deep;
      if (!this.full && b.x > pitL && b.y > base + Math.max(18, this.deep - fill - b.r)) {
        B.splice(i, 1); this.n++; this.hole.push({kind: b.kind, c: b.c, a: b.a, x: clamp((b.x - pitL) / this.pw, .14, .86), h: fill}); sfx.thud(); burst(b.x, base + 10, 4, {v: 90});
        if (this.full) { B.splice(0, B.length, ...B.filter(o => o.x < pitL || o.y < base)); this.late = false; say('n20', 'holefull'); sfx.chime(); burst(pitL + this.pw / 2, base - 60, 34, {v: 300}); } else if (T - this.spoke > .75) { this.spoke = T; say(`n${this.n}`); } else this.late = true;
      }
    }
    if (this.late && T - this.spoke > .75 && !this.full) { this.late = false; this.spoke = T; say(`n${this.n}`); }
  },
  // One short step for the trash. Speeds change only by gravity and by touching things, and trash does not bounce.
  // Overlaps are eased apart by moving the pieces, never by speeding them up: that is what used to send them flying.
  settle(h, push) {
    const B = this.bits, base = this.base, k = this.k, pitL = this.R, pitR = this.R + this.pw, bx = this.dz.x + 72 * k, bt = base - 74 * k, hits = [];
    const touch = (a, b, nx, ny, deep, grip, v = 0) => { if (deep > -1) hits.push({a, b, nx, ny, deep, grip, v, n: 0, t: 0}); };     // n points from a to b; without b, a is against something fixed
    for (const b of B) { b.vy = Math.min(b.vy + 1500 * h, 900); b.vx *= 1 - .4 * h; b.w *= 1 - 3 * h; }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .92, q = dx * dx + dy * dy; if (q < (m + 1) * (m + 1)) { const s = Math.sqrt(q); if (s > .1) touch(a, b, dx / s, dy / s, m - s, .7); else touch(a, b, i % 2 ? 1 : -1, 0, m, 0); } }
    for (const b of B) {
      if (push && b.y > bt && b.x > bx - 40 * k && b.x < bx + b.r) touch(b, null, -1, 0, bx + b.r - b.x, 0, this.dz.v);
      if (b.x < this.minX(b) + 1) touch(b, null, -1, 0, this.minX(b) - b.x, 0);
      if (b.x > pitR - b.r - 1 && b.y > base - 200) touch(b, null, 1, 0, b.x - pitR + b.r, 0);
      if (this.full || b.x <= pitL) { if (this.full || b.y < base + 4) touch(b, null, 0, 1, b.y + b.r - base, .8); else touch(b, null, -1, 0, pitL + b.r - b.x, 0); }
      else if (b.y > base) touch(b, null, -1, 0, pitL + b.r - b.x, 0);
      else { const dx = pitL - b.x, dy = base - b.y, s = Math.hypot(dx, dy) || 1; touch(b, null, dx / s, dy / s, b.r - s, .1); }          // tipping over the edge
    }
    for (let it = 0; it < 10; it++) for (const o of hits) {
      const {a, b, nx, ny} = o, m = b ? .5 : 1, tx = -ny, ty = nx;
      const vn = (a.vx - (b ? b.vx : 0)) * nx + (a.vy - (b ? b.vy : 0)) * ny + o.v, n = Math.max(0, o.n + (vn + Math.min(0, o.deep) / h) * m), dn = n - o.n; o.n = n;
      a.vx -= nx * dn; a.vy -= ny * dn; if (b) { b.vx += nx * dn; b.vy += ny * dn; }
      if (!o.grip) continue;
      const vt = (a.vx - (b ? b.vx : 0)) * tx + (a.vy - (b ? b.vy : 0)) * ty + a.w * a.r + (b ? b.w * b.r : 0), t = clamp(o.t + vt * m / 3, -o.grip * n, o.grip * n), dt = t - o.t; o.t = t;
      a.vx -= tx * dt; a.vy -= ty * dt; a.w -= 2 * dt / a.r; if (b) { b.vx += tx * dt; b.vy += ty * dt; b.w -= 2 * dt / b.r; }
    }
    for (const o of hits) if (o.n > 0) for (const b of [o.a, o.b]) if (b) b.w *= 1 - Math.min(1, 30 * h);       // lumpy things do not roll far
    for (const o of hits) if (o.n > 0) for (const b of [o.a, o.b]) if (b && Math.hypot(b.vx, b.vy) < 3) b.vx = b.vy = b.w = 0;      // nearly still is still
    for (const b of B) { b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; }
    for (const {a, b, nx, ny, deep} of hits) if (deep > .5) { const o = Math.min((deep - .5) * .2, 260 * h) * (b ? .5 : 1); a.x -= nx * o; a.y -= ny * o; if (b) { b.x += nx * o; b.y += ny * o; } }
    for (const b of B) b.x = Math.max(b.x, this.minX(b) - 1);
  },
  visit(dt) {              // the garbage truck backs in, tips out ten, and drives off
    const t = this.tr; if (!t) return; t.t += dt; const s = .82 * this.k, stop = this.L * .5 - 40, p = t.t;
    t.x = lerp(-190, stop, seg(p, 0, 2)) - (stop + 190) * seg(p, 6.2, 8); t.tilt = .66 * (seg(p, 2, 3) - seg(p, 5.2, 6.2)); t.gate = seg(p, 2.3, 3) - seg(p, 5.2, 6);
    if (p < 2 && p > (t.b || 0)) { t.b = p + .5; sfx.beep(); } if (p > 2 && !t.w) { t.w = 1; sfx.whirr(1); }
    while (t.n < 10 && p > 3 + t.n * .2) { t.n++; this.add(t.x + 158 * s + rnd(0, 14), this.base - 72 * s, rnd(90, 260)); if (t.n % 2) sfx.rustle(); }
    if (p > 8) this.tr = null;
  },
  dozer() {
    const d = this.dz, y = this.base; c.save(); c.translate(d.x, y); c.scale(this.k, this.k); oval(0, 0, 78, 9, '#0003'); c.translate(0, -Math.abs(Math.sin(d.roll / 9)) * 1.6);
    const Y = '#ffc21f', D = '#d99a0b';
    line([[-10, -24], [54, -22 - d.lift * 20]], D, 11);
    rr(-56, -78, 96, 48, [10, 6, 4, 4], Y); rr(-56, -46, 96, 16, 3, D); rr(4, -92, 40, 22, [5, 10, 0, 0], Y); for (let i = 0; i < 4; i++) rr(10 + i * 8, -74, 4, 22, 1, D); rr(24, -112, 8, 24, 3, '#5b647a');
    rr(-50, -130, 52, 58, [8, 10, 0, 0], null, INK, 6); rr(-50, -130, 52, 58, [8, 10, 0, 0], '#bfe8f799'); circ(-22, -92, 14, '#a86b42'); circ(-17, -92, 2.2, INK); circ(-26, -92, 2.2, INK); c.beginPath(); c.arc(-21, -89, 5, .3, 2.8); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(-22, -97, 16, Math.PI, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); rr(-40, -99, 40, 5, 2, '#d5dbe2'); rr(-36, -80, 28, 10, 4, '#ff8a1f'); rr(-56, -137, 64, 10, 4, Y);
    rr(-62, -36, 112, 36, 18, '#2b3450'); rr(-55, -30, 98, 24, 12, '#4d5672'); for (const x of [-42, -18, 6, 30]) { circ(x, -18, 9, '#8a93a0'); c.save(); c.translate(x, -18); c.rotate(d.roll / 9); rr(-1.5, -7, 3, 14, 1, '#4d5672'); c.restore(); } for (let i = 0; i < 9; i++) { const q = ((i * 12.4 + d.roll) % 112 + 112) % 112; rr(-60 + q, -38, 5, 5, 1, '#2b3450'); rr(48 - q, -3, 5, 5, 1, '#2b3450'); }
    c.translate(0, -d.lift * 24); c.beginPath(); c.moveTo(56, -76); c.quadraticCurveTo(44, -36, 74, -1); c.lineTo(62, -1); c.quadraticCurveTo(34, -36, 47, -76); c.closePath(); c.fillStyle = '#8a93a0'; c.fill(); c.strokeStyle = '#5b647a'; c.lineWidth = 3; c.stroke(); c.restore();
  },
  draw(dt) {
    this.visit(dt); for (let i = 0; i < 2; i++) this.physics(dt / 2 || 1e-4);
    const y = this.base, R = this.R, w = this.pw, dp = this.deep;
    sky(y, '#5cc0ea', '#fbeecb'); clouds(); hills(y - 30, '#d9b98a', 110, 60, 160); hills(y - 14, '#c79f6b', 60, 380, 105);
    for (let i = 0; i < Math.min(this.trees, 7); i++) tree(V.w * (.1 + (i * .37 % .86)), y - 14 + (i % 3) * 3, .8 + (i % 3) * .14, i % 2 ? '#3f9a4b' : '#57b356');
    const gx = clamp(this.dz.x + 60, 60, V.w); for (let i = 0; i < 2; i++) { const q = T * .5 + i * 2.5, x = gx + Math.sin(q) * V.w * .3, yy = y - 250 + Math.sin(q * 2.3) * 26 - (V.tall ? 60 : 0), f = Math.sin(T * 7 + i) * 9; line([[x - 20, yy - f], [x, yy], [x + 20, yy - f]], '#fff', 6); }
    if (this.tr) truck(this.tr.x, y, .82 * this.k, {flip: true, tilt: this.tr.tilt, gate: this.tr.gate, roll: this.tr.x / 22, mud: me.mud});
    // ground with the hole cut in it
    if (!this.full) { rr(R - 4, y, w + 8, dp + 8, 0, '#6b4a2e'); for (let i = 0; i < this.hole.length; i++) { const h = this.hole[i]; thing(h.kind, R + h.x * w, y + dp - 12 - h.h * .92, .72 * this.k, h.a, h.c); } }
    c.beginPath(); c.moveTo(0, y); if (this.full) c.lineTo(V.w, y); else { c.lineTo(R, y); c.lineTo(R + 5, y + dp); c.lineTo(R + w - 5, y + dp); c.lineTo(R + w, y); c.lineTo(V.w, y); } c.lineTo(V.w, V.h); c.lineTo(0, V.h); c.closePath();
    c.fillStyle = grad(y, V.h, '#b98a57', '#8c6239'); c.fill(); if (!this.full) { rr(0, y, R, 9, 0, '#cfa26c'); rr(R + w, y, V.w - R - w, 9, 0, '#cfa26c'); } else rr(0, y, V.w, 9, 0, '#cfa26c');
    for (let i = 0; i < 16; i++) { const x = hash(i) * V.w, q = y + 26 + hash(i + 40) * (V.h - y - 40); if (x < R - 14 || x > R + w + 14 || q > y + dp + 14) oval(x, q, 9 + i % 4 * 3, 5, i % 2 ? '#a5784a' : '#c99a64'); }
    if (this.full) { this.grow += dt * .55; const g = ease(clamp(this.grow * 1.6)); oval(R + w / 2, y + 4, w * .62 * g, 22 * g, '#6fbd58'); if (this.grow > .3) tree(R + w / 2, y - 6, 1.35 * ease(clamp((this.grow - .3) * 1.4)) + .01); for (const k of [-1, 1]) if (this.grow > .7) flower(R + w / 2 + k * w * .36, y + 2, ease(clamp((this.grow - .7) * 2)), k < 0 ? '#ff7fb0' : '#fff'); }
    else { const s = R + w / 2; roadSign(`${this.n} / 20`, s, y + dp + 34, 116, 42, '#ff7a1a'); }
    for (const b of this.bits) thing(b.kind, b.x, b.y, b.r / 23, b.a, b.c);
    this.dozer(); cat(this.dz.x - 26 * this.k, y - 136 * this.k - Math.abs(Math.sin(this.dz.roll / 9)) * 1.6, .8 * this.k, {look: .6, shadow: false});
  },
  hint() { if (this.full) return this.grow > 1 ? {x: V.w - 84, y: V.h - 80} : null; if (!this.bits.length) return {x: 196, y: V.h - 76}; return {x: lerp(this.dz.x + 60, this.R, ease(clamp((T % 2.4) / 1.7))), y: this.base - 40}; },
};
