'use strict';
// PARK: tap litter and the kid walks over and picks it up. Five fill the bag, then into the can.
// A flower grows wherever something was picked up. Ten pieces make the park clean.

const LITTER = ['can', 'cup', 'box', 'bag', 'lid', 'jug', 'sock', 'jar', 'bottle', 'chips'];
const NAMES = {peel: 'peel', core: 'core', newspaper: 'newspaper', diaper: 'diaper', chips: 'chips'};
scenes.park = {
  enter() { this.bag = 0; this.got = 0; this.plan = []; this.kid = {u: .5, v: .5, walk: 0, dir: 1, reach: 0}; this.card = null; this.blown = 0; this.canT = 0; this.over_ = 0; this.done = false; this.fly = null; this.flowers = []; this.pet = {x: V.w * .36, y: V.h * .74}; this.scatter(); this.layout(); say('parkgo'); },
  scatter() {
    const spots = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) spots.push([(k + .5) / 4 * .8 + rnd(-.05, .05), (r + .5) / 3 + rnd(-.09, .09)]);
    const s = shuffle(spots); this.items = LITTER.map((kind, i) => ({kind, u: s[i][0], v: s[i][1], r: rnd(-.5, .5), in: rnd(.2, .9)}));
  },
  // u and v run 0 to 1 over the grass, so turning the tablet keeps everything in place
  layout() { this.top = V.h * (V.tall ? .4 : .44); this.bot = V.h - (V.tall ? 120 : 96); this.k = V.tall ? .95 : 1; },
  P(o) { return {x: lerp(44, V.w - 44, o.u), y: lerp(this.top + 56, this.bot, o.v)}; },
  get can() { return {u: V.tall ? .93 : .93, v: .62}; },
  buttons() { return this.done ? [{id: 'main', main: true, x: V.w - 88, y: V.h - 84, r: 62, icon: 'wind', label: 'MORE', color: '#2f7fe0', glow: true, down: () => { sfx.wind(); say('wind'); this.scatter(); this.done = false; this.got = 0; this.blown = 0; }}] : []; },
  near(p, q, r) { return Math.hypot(p.x - q.x, p.y - q.y) < r; },
  down(p) {
    const q = this.P(this.can); if (this.near(p, {x: q.x, y: q.y - 42}, 72)) { if (this.plan.some(q => q.can)) sfx.tap(); else if (this.bag || this.plan.some(q => q.it)) { this.plan.push({can: true}); sfx.tap(); } else { sfx.boing(); this.canT = 1; } return; }
    const it = this.items.filter(i => !i.gone && !i.want).map(i => ({i, d: Math.hypot(p.x - this.P(i).x, p.y - this.P(i).y)})).sort((a, b) => a.d - b.d)[0];
    if (it && it.d < 62) {
      const trip = this.plan.findIndex(q => q.can), waiting = this.plan.slice(trip + 1).filter(q => q.it).length;      // what goes in the bag after the next emptying
      if ((trip < 0 ? this.bag : 0) + waiting >= 5) { say('bagfull'); this.canT = 1; return; }
      it.i.want = true; this.plan.push({it: it.i}); sfx.tap(); return;
    }
    if (petAt(p)) return;
    if (p.y > this.top + 30) { if (!this.plan.length) this.plan.push({to: {u: clamp((p.x - 44) / (V.w - 88)), v: clamp((p.y - this.top - 56) / (this.bot - this.top - 56))}}); else burst(p.x, p.y, 3); }
    else { burst(p.x, p.y, 5); sfx.pop(); }
  },
  act(dt) {
    const k = this.kid, a = this.plan[0]; if (!a) { k.walk = 0; k.reach = Math.max(0, k.reach - dt * 4); return; }
    const goal = a.it || a.to || this.can, g = this.P(goal), here = this.P(k), side = here.x < g.x ? -1 : 1, off = a.to ? 0 : a.can ? -74 : side * 58, tx = clamp(g.x + off, 30, V.w - 30), ty = g.y - (a.to ? 0 : a.can ? 0 : 14);
    if (a.t == null) {
      const dx = tx - here.x, dy = ty - here.y, d = Math.hypot(dx, dy), v = 300 * dt;
      if (d > v) { k.walk += dt * 12; if (Math.abs(dx) > 5) k.dir = Math.sign(dx); const n = {x: here.x + dx / d * v, y: here.y + dy / d * v}; k.u = (n.x - 44) / (V.w - 88); k.v = (n.y - this.top - 56) / (this.bot - this.top - 56); return; }
      if (a.to) { this.plan.shift(); return; }
      a.t = 0; k.walk = 0; k.dir = a.can ? 1 : Math.sign(g.x - tx) || 1;
    }
    a.t += dt;
    if (a.it) {
      k.reach = seg(a.t, 0, .25) - seg(a.t, .38, .6);
      if (a.t > .3 && !a.it.gone) { a.it.gone = true; this.bag++; this.got++; this.card = {w: NAMES[a.it.kind] || a.it.kind, t: 0}; say(a.it.kind, `n${this.bag}`); sfx.rustle(); burst(g.x, g.y, 7); this.flowers.push({u: a.it.u, v: a.it.v, t: 0, c: pick(['#ff7fb0', '#fff', '#8a5bd6', '#ff8a1f', '#e8413c'])}); if (this.flowers.length > 40) this.flowers.shift(); }
      if (a.t > .6) { this.plan.shift(); if (this.bag >= 5 && !this.plan.some(q => q.can)) { this.plan = []; this.items.forEach(i => { if (!i.gone) i.want = false; }); setTimeout(() => scene === this && this.bag >= 5 && !this.plan.length && say('bagfull'), 1900); } }
    } else {
      if (!a.go) { a.go = true; this.fly = {t: 0, n: this.bag}; this.bag = 0; sfx.pop(); }
      if (a.t > .9) { this.plan.shift(); if (this.got >= this.items.length) { this.done = true; say('parkdone'); sfx.chime(); burst(V.w / 2, V.h * .4, 40, {v: 340}); } }
    }
  },
  draw(dt) {
    const t = this.top; this.act(dt); this.blown = Math.min(1, this.blown + dt * .8);
    sky(t); clouds(); hills(t + 2, '#9ed8a8', 60, 100, 150); hills(t + 14, '#6fbd58', 34, 420, 95);
    c.fillStyle = grad(t, V.h, '#8ed56a', '#5fae49'); c.fillRect(0, t + 8, V.w, V.h);
    // path, pond, swings, trees
    c.beginPath(); c.moveTo(-20, V.h * .93); c.quadraticCurveTo(V.w * .4, V.h * .8, V.w * .55, t + 60); c.quadraticCurveTo(V.w * .58, t + 20, V.w * .52, t + 8); c.lineTo(V.w * .57, t + 8); c.quadraticCurveTo(V.w * .72, t + 50, V.w * .62, V.h * .72); c.quadraticCurveTo(V.w * .5, V.h * .98, -20, V.h * 1.1); c.fillStyle = '#e6d3a3'; c.fill();
    const px = V.w * .8, py = t + 44, pw = Math.min(130, V.w * .2); oval(px, py + 3, pw + 8, 34, '#4c9440'); oval(px, py, pw, 28, '#4fb9e6'); oval(px - 10, py - 5, pw * .7, 15, '#8adaf2');
    for (const [o, d] of [[0, 1], [2.4, -1]]) { const q = Math.sin(T * .25 + o), x = px + q * pw * .55, dir = Math.cos(T * .25 + o) > 0 ? 1 : -1, y = py - 6 + d * 6 + Math.sin(T * 2 + o) * 1.5; oval(x, y, 15, 8, '#fff6d6'); circ(x + dir * 12, y - 10, 7, '#fff6d6'); poly([[x + dir * 17, y - 12], [x + dir * 26, y - 9], [x + dir * 17, y - 6]], '#ff8a1f'); circ(x + dir * 14, y - 12, 1.7, INK); }
    const sx = V.w * .24, sy = t + 40; line([[sx - 62, sy], [sx - 48, sy - 96], [sx + 48, sy - 96], [sx + 62, sy]], '#e8413c', 7); for (const k of [-22, 22]) { const w = Math.sin(T * 1.7 + k) * (this.done ? 26 : 8); line([[sx + k, sy - 94], [sx + k + w, sy - 26]], '#5b647a', 3); rr(sx + k + w - 14, sy - 28, 28, 7, 3, '#ffc928'); }
    tree(V.w * .06, t + 46, 1.25); tree(V.w * .44, t + 24, .9, '#57b356'); tree(V.w * .97, t + 22, 1.1);
    // everything on the grass, far things first
    const list = [];
    for (const f of this.flowers) { f.t = Math.min(1, f.t + dt * 1.4); const p = this.P(f); list.push([p.y, () => flower(p.x, p.y + 12, 1.25 * ease(f.t), f.c)]); }
    this.items.forEach((i, n) => { if (i.gone) return; const p = this.P(i), b = 1 - seg(this.blown, i.in - .2, i.in), wob = i.want ? Math.sin(T * 14) * .12 : 0; list.push([p.y - 6, () => { oval(p.x, p.y + 20, 24, 6, '#0002'); if (i.want) ring(p.x, p.y, 38, '#ffffffcc', 5); thing(i.kind, p.x - b * V.w, p.y - Math.sin(b * 9) * 40, 1.02 * this.k, i.r + wob - b * 9); }]); });
    const q = this.P(this.can); this.canT = Math.max(0, this.canT - dt); const call = this.bag >= 5 && !this.plan.length, open = this.fly ? 1 : call ? .3 + Math.sin(T * 6) * .2 : 0;
    list.push([q.y, () => { oval(q.x, q.y, 40, 9, '#0002'); if (call) ring(q.x, q.y - 42, 66 + Math.sin(T * 5) * 5, '#ffffffcc', 7); curbCan(q.x, q.y - (call || this.canT ? Math.abs(Math.sin(T * 7)) * 8 : 0), 1.15, {color: '#1f9c9c', lid: open}); }]);
    const h = this.P(this.kid); list.push([h.y, () => kid(h.x, h.y, this.k * 1.05, {walk: this.kid.walk, dir: this.kid.dir, reach: this.kid.reach, bag: this.bag, wave: this.done && !this.plan.length})]);
    const side = this.kid.dir > 0 ? -1 : 1, px2 = clamp(h.x + side * 74, 40, V.w - 40), pose = follow(this.pet, px2, clamp(h.y + 10, t + 60, V.h - 30), 250, dt); list.push([this.pet.y, () => cat(this.pet.x, this.pet.y, .8 * this.k, {pose, dir: pose === 'walk' ? this.pet.dir : -side, step: this.pet.step, look: .5})]);
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (this.fly) { const f = this.fly; f.t += dt * 1.6; const s = Math.min(1, f.t), x = lerp(h.x + 10, q.x, s), y = lerp(h.y - 60, q.y - 90, s) - Math.sin(s * Math.PI) * 70; thing('bag', x, y, .75 + f.n * .08, s * 4); if (f.t >= 1) { this.fly = null; sfx.thud(); burst(q.x, q.y - 90, 12); } }
  },
  over(dt) {
    tenFrame(this.bag, 5, V.w / 2 + (V.tall ? 34 : 0), 14, (x, y) => thing('bag', x, y, .5));
    if (this.card) { this.card.t += dt; const k = this.card.t; if (k > 2.4) this.card = null; else { c.globalAlpha = clamp((2.4 - k) * 3); wordCard(this.card.w, V.w / 2, 116 + (1 - seg(k, 0, .15)) * -20); c.globalAlpha = 1; } }
  },
  hint() { if (this.done) return {x: V.w - 88, y: V.h - 84}; if (this.plan.length) return null; if (this.bag >= 5) { const q = this.P(this.can); return {x: q.x, y: q.y - 40}; } const i = this.items.find(k => !k.gone); return i ? this.P(i) : this.bag ? {x: this.P(this.can).x, y: this.P(this.can).y - 40} : null; },
};
