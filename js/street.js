'use strict';
// STREET: drive along, grab each can with the arm, crush the load, tip it out at the dump.
// Odd trips are 5 cans at 5 houses (numbers 1 to 5); even trips are 10 cans at houses 6 to 10.

const CAN_COLORS = ['#2f6fb8', '#3fae52', '#8a5bd6', '#e8413c', '#1f9c9c'];
scenes.street = {
  enter() {
    const big = me.run % 2, per = big ? shuffle([1, 2, 3, 2, 2]) : [1, 1, 1, 1, 1];
    this.total = big ? 10 : 5; this.done = 0; this.load = newLoad(); this.x = 0; this.v = 0; this.roll = 0; this.tap = 0;
    this.mode = 'drive'; this.p = 0; this.tilt = this.gate = 0; this.pile = []; this.fall = []; this.told = {}; this.pull = 0; this.leave = 0;
    const gap = 520; let x = 480; this.stops = [];
    per.forEach((n, i) => {
      if (i === 2) { this.stops.push({kind: 'sign', x}); x += gap; }
      this.stops.push({kind: 'house', x, num: i + 1 + (big ? 5 : 0), left: n, cans: Array.from({length: n}, (_, k) => ({k, full: true})), happy: false}); x += gap;
    });
    this.stops.push({kind: 'dump', x: x + 280}); this.next = 0; this.cam = null; this.pet = {x: 300, y: 0};
    say('streetgo');
  },
  down(p) { petAt(p); },
  layout() { this.base = V.h - 185 - Math.max(0, V.h - 700) * .55; this.cam = null; },
  get stop() { return this.stops[this.next]; },
  buttons() {
    const y = V.h - 84, x = V.w - 88, b = [], m = this.mode, main = o => b.push({id: 'main', main: true, x, y, r: 66, ...o});
    if (m === 'drive') main({icon: 'go', label: 'GO', color: '#2fa84f', glow: !this.v, down: () => { this.tap = .9; sfx.tap(); }});
    if (m === 'house' || m === 'arm') main({icon: 'grab', label: 'GRAB', color: m === 'arm' ? '#9aa3b5' : '#ff7a1a', glow: m === 'house', down: () => this.grab()});
    if (m === 'dump') main({icon: 'dump', label: 'DUMP', color: '#ff7a1a', glow: true, down: () => this.tip()});
    if (m === 'end') main({icon: 'again', label: 'AGAIN', color: '#2fa84f', glow: true, down: () => { sfx.tap(); go('street'); }});
    b.push({id: 'horn', x: 74, y: V.h - 74, r: 52, icon: 'horn', color: '#2f7fe0', down: () => sfx.horn()});
    if (m === 'drive' || m === 'house') b.push({id: 'crush', x: 196, y: V.h - 74, r: 52, icon: 'crush', label: 'CRUSH', color: '#e8413c', glow: this.load.loose.length >= 12, down: () => this.crush()});
    return b;
  },
  grab() {
    if (this.mode !== 'house' || this.pull) return;
    this.mode = 'arm'; this.p = 0; this.did = {}; sfx.whirr(.6);
  },
  crush() { if (!this.pull) { this.pull = .001; this.crunched = false; sfx.whirr(.9); } },
  tip() { if (this.mode !== 'dump') return; this.mode = 'tip'; this.p = 0; this.did = {}; this.toDrop = this.total === 5 ? 15 : 21; sfx.whirr(1.4); for (let i = 0; i < 3; i++) setTimeout(() => scene === this && sfx.beep(), i * 420); },
  once(k, when, f) { if (when && !this.did[k]) { this.did[k] = 1; f(); } },
  screenX() { const park = this.mode === 'tip' || this.mode === 'end' || this.mode === 'dump'; return park ? V.w - (V.tall ? 178 : 230) : Math.max(176, V.w * .4); },
  drive(dt) {
    const s = this.stop, d = s.x - this.x, go = this.mode === 'drive' && (held('main') || this.tap > 0); this.tap -= dt;
    const top = go ? Math.min(300, Math.sqrt(2 * 260 * Math.max(d, 0)) + 14) : 0;
    this.v += clamp(top - this.v, -420 * dt, 240 * dt); if (this.v < 1) this.v = 0;
    const step = Math.min(this.v * dt, Math.max(d, 0)); this.x += step; this.roll += step / 28;
    if (this.mode === 'drive') motor(this.v ? .25 + this.v / 400 : .1);
    if (this.mode === 'drive' && d - step <= .5) {
      this.v = 0; this.tap = 0; sfx.brake();
      if (s.kind === 'house') { this.mode = 'house'; say(`house${s.num}`, ...(this.told.grab ? [] : ['grab'])); this.told.grab = 1; }
      if (s.kind === 'sign') { say('stop', 'go'); this.next++; }
      if (s.kind === 'dump') { this.mode = 'dump'; motor(0); say('atdump'); }
    }
  },
  runArm(dt) {
    const s = this.stop, can = s.cans.find(k => k.full); this.p += dt / 3.5; const p = this.p, L = this.load;
    this.g = p < .2 ? lerp(-62, 13, seg(p, 0, .14)) : p < .78 ? lerp(13, -186, seg(p, .2, .45)) : lerp(-186, 13, seg(p, .78, .92)); if (p > .94) this.g = lerp(13, -62, seg(p, .94, 1));
    this.shut = seg(p, .14, .19) - seg(p, .92, .95); this.rot = 2.2 * (seg(p, .45, .57) - seg(p, .7, .78)); this.lifted = p > .19 && p < .93;
    if (p > .57 && p < .7) this.rot += Math.sin(T * 40) * .06;
    this.once('clunk', p > .17, sfx.clunk); this.once('up', p > .2, () => sfx.whirr(.8)); this.once('down', p > .78, () => sfx.whirr(.5));
    for (let i = 0; i < 3; i++) this.once('bag' + i, p > .56 + i * .045, () => { this.fall.push({t: 0, r: rnd(-1, 1), c: pick(BAG_COLORS)}); });
    this.once('count', p > .68, () => {
      this.done++; can.empty = true; sfx.chime(); const left = this.total - this.done;
      say(`n${this.done}`, ...(left && (left < 4 || this.done % 3 === 0) ? [`more${left}`] : []));
      burst(this.screenX() + HOPPER.x, this.base + HOPPER.y, 9);
    });
    if (p >= 1) {
      can.full = false; s.left--; this.mode = 'house';
      if (!s.left) { s.happy = true; this.mode = 'drive'; this.next++; const nag = L.loose.length >= 12 && !this.told.pull; if (nag) this.told.pull = 1; setTimeout(() => { if (scene === this) sayIfQuiet(...(nag ? ['pull'] : [pick(['thanks', 'thanks2'])])); }, 700); }
    }
  },
  draw(dt) {
    const y = this.base; let tx = this.screenX(); if (this.cam == null) this.cam = tx; this.cam += (tx - this.cam) * Math.min(1, dt * 2.4); tx = this.cam;
    this.drive(dt); if (this.mode === 'arm') this.runArm(dt);
    const X = wx => wx - this.x + tx, L = this.load, S = this.stops;
    if (this.pull) {
      this.pull += dt / 1.9; const p = this.pull; L.squash = seg(p, .05, .5) - seg(p, .65, 1);
      if (p > .4 && !this.crunched) { this.crunched = true; if (L.loose.length) { sfx.crunch(); say('crush'); } else sfx.clunk(); }
      if (p > .58 && L.loose.length) { L.packed += L.loose.length; L.loose = []; }
      if (p >= 1) { this.pull = 0; L.squash = 0; }
    }
    // background: far to near
    sky(y - 60); clouds(this.x * .1); hills(y - 88, '#9ed8a8', 70, this.x * .15, 170); hills(y - 74, '#7cc65a', 46, this.x * .3 + 300, 120);
    c.fillStyle = '#8ad168'; c.fillRect(0, y - 84, V.w, 50);
    S.forEach((s, i) => {
      const x = X(s.x); if (x < -520 || x > V.w + 420) return;
      if (s.kind === 'house') { const hx = x + (V.tall ? 250 : 300); tree(hx - 165, y - 60, .9, i % 2 ? '#3f9a4b' : '#57b356'); house(hx, y - 54, 1.02, i, s.num, s.happy); tree(hx + 150, y - 58, .75, '#57b356'); }
      if (s.kind === 'sign') { tree(x - 90, y - 60, 1.1); tree(x + 40, y - 60, .85, '#57b356'); tree(x + 210, y - 58, 1); }
      if (s.kind === 'dump') { poly([[x - 460, y - 50], [x - 330, y - 128], [x - 190, y - 96], [x - 40, y - 150], [x + 180, y - 84], [x + 330, y - 130], [x + 460, y - 50]], '#b98a57', '#b98a57', 14); const sx = x - (V.tall ? 200 : 330); rr(sx - 4, y - 200, 8, 150, 2, '#8a93a0'); roadSign('DUMP', sx, y - 228, 170, 56); }
    });
    rr(0, y - 46, V.w, 12, 0, '#dcd6c8'); c.fillStyle = '#565b72'; c.fillRect(0, y - 36, V.w, 66); for (let i = -1; i < V.w / 90 + 1; i++) rr(i * 90 - this.x % 90 + 20, y - 6, 48, 6, 3, '#ffd23f');
    rr(0, y + 30, V.w, 8, 0, '#b9b3a6'); c.fillStyle = '#dcd6c8'; c.fillRect(0, y + 36, V.w, 32); c.fillStyle = grad(y + 68, V.h, '#7cc65a', '#5aa546'); c.fillRect(0, y + 68, V.w, V.h);
    for (let i = -1; i < V.w / 130 + 1; i++) { const gx = i * 130 - this.x % 130, k = Math.round((gx + this.x) / 130); line([[gx, y + 60], [gx - 8, y + 68]], '#c4bdac', 2); for (const o of [0, 7, -7]) line([[gx + 50 + o * .4, y + 92 + (k * 31 % 3) * 16], [gx + 50 + o, y + 80 + (k * 31 % 3) * 16]], '#4c9440', 3); }
    // the pile at the dump
    for (const q of this.pile) { q.t = Math.min(1, q.t + dt * 1.5); const t = q.t; thing(q.k, tx + lerp(q.x0, q.x, t), y + lerp(q.y0, q.y, t * t), .8, q.r * t, q.c); }
    if (this.mode === 'tip') this.runTip(dt, tx, y);
    const parked = this.mode !== 'drive', shake = this.v ? Math.abs(Math.sin(this.x / 22)) * 3 : Math.sin(T * 30) * (parked && this.mode !== 'end' ? .7 : .4);
    if (this.v > 40 && Math.random() < dt * 8) fx.push({x: tx + 66, y: y - 190, vx: -60, vy: -40, g: -20, r: 9, t: 0, life: .8, kind: 'puff', color: '#ffffffaa'});
    truck(tx, y + 10, 1, {roll: this.roll, bob: shake, load: L, tilt: this.tilt, gate: this.gate, mud: me.mud});
    for (let i = this.fall.length; i--;) { const f = this.fall[i]; f.t += dt * 3; if (f.t >= 1) { this.fall.splice(i, 1); sfx.rustle(); L.loose.push({r: f.r * .3, c: f.c, y: -40}); } else thing('bag', tx + 28 + f.t * 6, y + 10 - 172 + f.t * f.t * 26, .55, f.r * f.t * 2, f.c); }
    // along the curb: signs, mailboxes and cans; the arm goes in front of the truck and behind nothing
    let holding = null;
    S.forEach((s, i) => {
      const x = X(s.x); if (x < -300 || x > V.w + 300) return;
      if (s.kind === 'sign') { const px = x + (V.tall ? 210 : 235); rr(px - 5, y - 70, 10, 140, 3, '#8a93a0'); const o = []; for (let k = 0; k < 8; k++) o.push([px + 48 * Math.cos((k + .5) * TAU / 8), y - 104 + 48 * Math.sin((k + .5) * TAU / 8)]); poly(o, '#d8232a', '#fff', 6); text('STOP', px, y - 101, 32, '#fff', {max: 76, raw: true}); }
      if (s.kind !== 'house') return;
      const first = s.cans.findIndex(k => k.full); mailbox(x - 78, y + 74, 1, s.num);
      s.cans.forEach((k, n) => {
        const active = i === this.next && n === first, wait = first < 0 ? -1 : n - first, tgt = !k.full ? 52 + (s.cans.length - 1 - n) * 58 : ARM_X + wait * 62; k.x = k.x == null ? tgt : k.x + (tgt - k.x) * Math.min(1, dt * 6);
        if (!k.full && k.x > 200) return;
        const o = {color: CAN_COLORS[(i + n) % 5], num: s.num, full: !k.empty};
        if (active && this.mode === 'arm' && this.lifted) holding = o; else curbCan(x + k.x, y + 68 - (!k.empty && i === this.next && this.mode === 'house' && active ? Math.abs(Math.sin(T * 5)) * 5 : 0), 1, o);
        if (!k.empty && k.full && !active) return; if (!k.empty) for (const b of [0, 1]) circ(x + k.x + Math.sin(T * 3 + b * 3) * 24, y - 34 + Math.cos(T * 4.3 + b * 2) * 10, 2.4, INK);
      });
    });
    const st = S[this.next], pose = follow(this.pet, st.x + ({house: -132, sign: V.tall ? 120 : 130, dump: V.tall ? 10 : 40})[st.kind], 0, 345, dt);
    cat(X(this.pet.x), y + 76, .95, {pose, dir: pose === 'walk' ? this.pet.dir : 1, step: this.pet.step, look: .8});
    const busy = this.mode === 'arm', g = busy ? this.g : -62;
    if (!this.tilt) arm(tx, y + 10, 1, g, busy ? this.shut : 1, holding && (() => curbCan(ARM_X, g + 45, 1, {...holding, rot: this.rot, lid: clamp(this.rot - .4) * 1.1, full: holding.full && this.p < .56})));
    if (this.mode === 'end' && (this.leave += dt) && Math.random() < dt * 2) burst(rnd(V.w * .2, V.w * .8), rnd(80, y - 200), 4);
  },
  runTip(dt, tx, y) {
    this.p += dt; const p = this.p, L = this.load; this.tilt = .62 * (seg(p, .2, 1.5) - seg(p, 5.2, 6.4)); this.gate = seg(p, .8, 1.5) - seg(p, 5.4, 6.4);
    const n = Math.floor(clamp((p - 1.5) / 2.8) * this.toDrop);
    while (this.pile.length < n) {
      const i = this.pile.length; let row = 0, k = i, len = this.toDrop === 15 ? 5 : 6; while (k >= len) { k -= len--; row++; }
      const kind = pick(['bag', 'bag', 'bag', 'box', 'can', 'jug', 'sock', 'peel']), x = (V.tall ? -215 : -262) + (k - (len - 1) / 2) * 34 + rnd(-5, 5);
      this.pile.push({x, y: 8 - row * 27, x0: -158, y0: -60, t: 0, r: rnd(-3, 3), k: kind, c: kind === 'bag' ? pick(BAG_COLORS) : undefined});      // measured from the truck, so turning the tablet moves it too
      if (i % 2) sfx.thud(); else sfx.rustle();
      L.packed *= .8; if (L.loose.length) L.loose.splice(0, 2);
    }
    this.once('empty', p > 4.5, () => { L.packed = 0; L.loose = []; say(this.total === 5 ? 'five' : 'ten'); sfx.chime(); burst(V.w / 2, y - 190, 26, {v: 300}); });
    this.once('down', p > 5.2, () => sfx.whirr(1));
    if (p > 6.6) { this.mode = 'end'; this.tilt = this.gate = 0; me.run++; splashMud(9); sfx.splat(); say('muddy'); }
  },
  over() {
    tenFrame(this.done, this.total, V.w / 2 + (V.tall ? 34 : 0), 14, (x, y) => { c.save(); c.translate(x, y + 11); c.scale(.29, .29); curbCan(0, 0, 1, {}); c.restore(); });
  },
  hint() { const b = this.buttons().find(q => q.main); return b && this.mode !== 'arm' && this.mode !== 'tip' ? {x: b.x, y: b.y} : null; },
};
