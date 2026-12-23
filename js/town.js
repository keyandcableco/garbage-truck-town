'use strict';
// The town map (pick where to go) and bedtime for the truck.

const PLACES = {
  street: {sign: 'STREET', wide: [.13, .43], tall: [.26, .275], art() { house(-34, 34, .5, 0, null); house(44, 40, .5, 2, null); curbCan(4, 52, .55, {color: '#2f6fb8', full: true}); }},
  park: {sign: 'PARK', wide: [.38, .37], tall: [.74, .275], art() { oval(22, 34, 48, 18, '#5cc3ea'); oval(16, 31, 30, 9, '#a5e3f5'); tree(-44, 38, .72); tree(46, 14, .55, '#57b356'); flower(-12, 52, .7, '#ff7fb0'); flower(4, 58, .7, '#fff'); }},
  sort: {sign: 'SORT', wide: [.87, .43], tall: [.26, .475], art() { rr(-66, -44, 132, 84, 5, '#f0b45a'); for (let i = 0; i < 4; i++) poly([[-66 + i * 33, -44], [-66 + i * 33, -64], [-33 + i * 33, -44]], '#c9823a'); [['#4a4f66', -42], ['#2f7fe0', 0], ['#3fae52', 42]].forEach(([f, x]) => { rr(x - 17, 4, 34, 40, 4, f); rr(x - 20, -2, 40, 9, 3, shade(f, -.2)); }); }},
  garage: {sign: 'GARAGE', wide: [.13, .82], tall: [.26, .875], art() { rr(-70, -40, 140, 84, 4, '#d8604f'); poly([[-80, -38], [0, -74], [80, -38]], '#8f3b34'); rr(-50, -22, 100, 66, 4, '#2b3450'); for (let i = 0; i < 2; i++) rr(-50, -22 + i * 10, 100, 7, 2, '#cfd8df'); line([[-14, 30], [12, 4]], '#cfd8df', 8); circ(15, 1, 9, '#cfd8df'); circ(18, -3, 5, '#2b3450'); }},
  dump: {sign: 'DUMP', wide: [.87, .82], tall: [.74, .475], art() { oval(0, 40, 82, 16, '#a87b4b'); poly([[-78, 42], [-30, -30], [4, -4], [30, -22], [74, 42]], '#b98a57', '#b98a57', 10); [[-34, 6, 'bag', '#4a4f66'], [-4, 22, 'box'], [20, 8, 'bag', '#2f7fe0'], [-52, 30, 'can'], [44, 30, 'bag', '#e8413c'], [-22, -14, 'peel']].forEach(([x, y, k, f], i) => thing(k, x, y, .62, i, f)); }},
};
PLACES.math = {sign: 'MATH', wide: [.38, .82], tall: [.74, .675], art() { for (const [x, n, f] of [[-46, 1, '#2f7fe0'], [46, 2, '#e8413c']]) { curbCan(x, 46, .95, {color: f}); circ(x, 8, 17, '#fff'); text(n, x, 10, 26, INK); } line([[-9, 4], [9, 4]], '#fff', 7); line([[0, -5], [0, 13]], '#fff', 7); thing('bag', 0, 38, .75, 0, '#3fae52'); }};
PLACES.spell = {sign: 'SPELL', wide: [.62, .82], tall: [.74, .875], art() { ['a', 'b', 'c'].forEach((q, i) => letterCan((i - 1) * 50, 46, 48, q, ['#1f9c9c', '#8a5bd6', '#e07a1f'][i])); }};
PLACES.hunt = {sign: 'HUNT', wide: [.62, .37], tall: [.26, .675], art() {
  rr(-44, -44, 70, 92, 7, '#b67d49'); rr(-37, -34, 56, 76, 3, '#fff'); rr(-24, -51, 30, 13, 4, '#8a93a0'); for (const [y, f] of [[-18, '#3fae52'], [4, '#3fae52'], [26, '#c3ccd6']]) { rr(-12, y - 3, 25, 6, 3, '#c3ccd6'); line([[-31, y], [-26, y + 5], [-18, y - 6]], f, 4); }
  line([[44, 32], [60, 52]], '#8a5a34', 11); circ(28, 12, 25, '#5b647a'); circ(28, 12, 19, '#d4f1f7'); thing('leaf', 28, 12, .5); }};
const spot = n => { const p = PLACES[n], q = V.tall ? p.tall : p.wide; return {x: q[0] * V.w, y: q[1] * V.h, s: V.tall ? clamp(V.h / 820, .78, 1.15) : clamp(V.w / 800, .9, 1.25)}; };
const ORDER_W = ['street', 'park', 'hunt', 'sort', 'dump', 'spell', 'math', 'garage'], ORDER_T = ['street', 'park', 'dump', 'math', 'spell', 'garage', 'hunt', 'sort'];

scenes.town = {
  tk: null, to: null, last: 'garage', greeted: false,
  enter() { this.to = null; this.tk = null; this.hold = 0; this.tale = timeUp() ? [] : tell(); const k = [...this.greeted ? [] : ['hi'], ...this.tale]; this.greeted = true; if (k.length) say(...k); },
  door(n) { const p = spot(n); return {x: p.x, y: p.y + 66 * p.s}; },
  layout() { this.tk = {...this.door(this.last), flip: false, roll: 0}; this.pet = {x: this.tk.x + (this.tk.x > V.w / 2 ? -88 : 88), y: this.tk.y + 14, dir: this.tk.x > V.w / 2 ? 1 : -1}; if (this.to) this.to = this.to.name ? {...this.door(this.to.name), name: this.to.name} : null; },
  buttons() { return this.to ? [] : [GROWN, {id: 'bed', x: V.w - 50, y: 50, r: 34, icon: 'moon', color: '#3c4a86', glow: dayOver(), down: () => go('night')}]; },
  down(p) {
    if (this.to || timeUp()) return;               // (the truck is about to drive home)
    if (p.y < 84 && Math.abs(p.x - V.w / 2) < 150) { retell(); return; }
    const near = (n, w, h) => { const q = spot(n); return Math.abs(p.x - q.x) < w * q.s && Math.abs(p.y - q.y) < h * q.s; };
    if (!Object.keys(PLACES).some(n => near(n, 66, 92)) && petAt(p)) return;        // Star waits beside a place, not in front of it
    for (const n of Object.keys(PLACES).sort((a, b) => spot(b).y - spot(a).y)) { if (near(n, 100, 92)) {      // lowest first: its sign is drawn over the place above
      this.to = {...this.door(n), name: n}; say(n); sfx.horn(); this.wait = .15; return; } }
    burst(p.x, p.y, 5); sfx.pop();
  },
  draw(dt) {
    c.fillStyle = '#7cc65a'; c.fillRect(0, 0, V.w, V.h);
    for (let i = 0; i < 26; i++) oval(hash(i) * V.w, hash(i + 50) * V.h, 46, 15, i % 2 ? '#8ad168' : '#71ba50');
    c.fillStyle = '#4fb9e6'; c.beginPath(); c.moveTo(0, 0); c.lineTo(V.w, 0); c.lineTo(V.w, 92); c.quadraticCurveTo(V.w * .7, 128, V.w * .4, 104); c.quadraticCurveTo(V.w * .15, 86, 0, 118); c.fill(); clouds();
    // the road loops past every place
    const pts = (V.tall ? ORDER_T : ORDER_W).map(n => this.door(n)), loop = () => { c.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; i ? c.quadraticCurveTo(p.x, p.y, mx, my) : c.moveTo(mx, my); }); c.quadraticCurveTo(pts[0].x, pts[0].y, (pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2); };
    c.lineJoin = c.lineCap = 'round'; loop(); c.strokeStyle = '#e9e2cf'; c.lineWidth = 58; c.stroke(); loop(); c.strokeStyle = '#555a70'; c.lineWidth = 46; c.stroke(); loop(); c.setLineDash([16, 18]); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
    for (const [x, y, s] of V.tall ? [[.5, .22, .5], [.5, .66, .5], [.5, .47, .45]] : [[.5, .33, .5], [.42, .64, .5], [.59, .63, .45]]) tree(x * V.w, y * V.h, s);
    const all = Object.keys(PLACES).sort((a, b) => spot(a).y - spot(b).y);
    for (const n of all) {
      const p = spot(n), up = this.to?.name === n ? Math.abs(Math.sin(T * 8)) * 6 : Math.sin(T * 2 + p.x) * 1.5;
      c.save(); c.translate(p.x, p.y - up); c.scale(p.s, p.s); oval(0, 46, 96, 20, '#0000001a'); PLACES[n].art(); roadSign(PLACES[n].sign, 0, -76, 124, 40); if (n === storyStop()) storyBadge(62, -92); c.restore();
    }
    const k = this.tk;
    if (this.to && (this.wait -= dt) < 0) {
      const dx = this.to.x - k.x, dy = this.to.y - k.y, d = Math.hypot(dx, dy), v = Math.max(210, V.w * .42) * dt;
      motor(.6); if (Math.abs(dx) > 4) k.flip = dx < 0;
      if (d <= v) { this.last = this.to.name; go(this.to.name); return; }
      k.x += dx / d * v; k.y += dy / d * v; k.roll += v / 8;
    }
    const P = this.pet, behind = this.to ? k.x - (k.flip ? -88 : 88) : P.x, pose = this.to ? follow(P, behind, k.y + 14, Math.max(230, V.w * .46), dt) : 'sit';
    cat(clamp(P.x, 24, V.w - 24), P.y, .62, {pose, dir: pose === 'walk' ? P.dir : P.x < k.x ? 1 : -1, step: P.step});
    truck(clamp(k.x, 62, V.w - 62), k.y + 12, .36, {flip: k.flip, roll: k.roll, bob: Math.abs(Math.sin(T * 9)) * (this.to ? 4 : 1), mud: me.mud});
    if (!caption(dt, !!this.to)) roadSign(`${NAME}'S TRUCK`, V.w / 2, V.tall ? 62 : 46, Math.min(300, V.w - 190), 54, '#2f6fb8');
    growing(dt);
  },
  hint() { const k = T / 3 | 0, all = Object.keys(PLACES), n = k % 2 && storyStop() || all[(k >> 1) % all.length], p = spot(n); return this.to ? null : {x: p.x, y: p.y}; },
};

scenes.night = {
  enter() { this.t = 0; scenes.town.hold = 0; if (timeUp()) startRest(); newDay(); say(me.star ? 'nightstar' : 'night'); },
  down(p) { if (!petAt(p) && resting() && this.t > 3) sayIfQuiet('shh'); },
  buttons() { return resting() ? [GROWN] : this.t > 3 ? [{id: 'wake', x: V.w / 2, y: V.h - 68, r: 50, icon: 'sun', color: '#ff9f2e', down: () => { go('town'); say('morning', ...scene.tale); sfx.horn(); }}] : []; },
  draw(dt) {
    this.t += dt; const y = V.h * .76, s = Math.min(V.w / 500, (y - 120) / 310, 1.4), x = V.w / 2;
    c.fillStyle = grad(0, V.h, '#141b46', '#4a4a92'); c.fillRect(0, 0, V.w, V.h);
    for (let i = 0; i < 46; i++) { const a = .4 + .6 * Math.abs(Math.sin(T * .7 + i)); c.globalAlpha = a; circ(hash(i) * V.w, hash(i + 70) * V.h * .58, 1.4 + i % 3, '#fff'); } c.globalAlpha = 1;
    c.save(); c.translate(V.w - 70, 76); ICONS.moon(36); c.restore();
    hills(V.h * .7, '#26305f', 60, 200, 130); c.fillStyle = '#1f3a4a'; c.fillRect(0, y, V.w, V.h);
    c.save(); c.translate(x, y); c.scale(s, s);
    poly([[-236, -226], [0, -306], [236, -226]], '#5b2f45'); rr(-216, -228, 432, 232, 4, '#7d3f51'); rr(-188, -206, 376, 210, 4, '#ffcf7a'); rr(-188, -206, 376, 210, 4, '#ff9f4a55');
    const shut = seg(this.t, 1.2, 4.2); truck(0, 0, 1, {asleep: this.t > .8, bob: Math.sin(T * 1.6) * 2, mud: me.mud});
    const h = 140 * shut; rr(-188, -206, 376, h, 0, '#b9c4d0'); for (let i = 0; i * 28 < h; i++) rr(-188, -206 + i * 28, 376, 3, 0, '#8a93a0'); c.restore();
    cat(x - 118 * s, y + 26 * s, 1.15 * s, {pose: 'sleep'});
    if (this.t > 1) for (let i = 0; i < 3; i++) { const q = (T * .35 + i / 3) % 1; c.globalAlpha = 1 - q; text('Z', x + (130 + q * 60) * s, y - (190 + q * 120) * s, 22 + q * 26, '#fff', {font: BOOK}); } c.globalAlpha = 1;
    text('good night', x, V.tall ? 160 : 62, 54, '#ffe9a0', {font: BOOK, max: V.w * .6}); if (resting()) growing(dt);
  },
};
