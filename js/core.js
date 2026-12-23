'use strict';
// The screen, touches, sounds, the voice, what is remembered, and the main loop.

const NAME = 'ARJUN';            // painted on the truck and signs (the spoken name is in tools/make-voice.py)

// ---------- screen: every scene draws in units where the short side is at least 480 x 600
const cv = document.getElementById('game'); let c = cv.getContext('2d');       // c is swapped for a line-art pen in print.js
if (!c.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {      // iPads before iPadOS 16
  const a = Array.isArray(r) ? r : [r], m = Math.min(Math.abs(w), Math.abs(h)) / 2, q = i => Math.max(0, Math.min(m, a.length === 4 ? a[i] : a.length === 2 ? a[i % 2] : a[0]));
  this.moveTo(x + q(0), y); this.arcTo(x + w, y, x + w, y + h, q(1)); this.arcTo(x + w, y + h, x, y + h, q(2)); this.arcTo(x, y + h, x, y, q(3)); this.arcTo(x, y, x + w, y, q(0)); this.closePath();
};
const V = {w: 800, h: 600, s: 1, tall: false};
function fit() {
  const W = innerWidth || 800, H = innerHeight || 600, d = Math.min(devicePixelRatio || 1, 2);
  V.s = Math.min(W / 480, H / 600); V.w = W / V.s; V.h = H / V.s; V.tall = V.h > V.w; V.px = V.s * d;
  cv.width = Math.round(W * d); cv.height = Math.round(H * d);
  scene?.layout?.();
}

// ---------- small maths
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));      // 0 before a, 1 after b, smooth between
const rnd = (a, b) => a + Math.random() * (b - a);
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };   // steady scatter, 0 to 1
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- remembered between visits
const SAVE = 'garbage-truck-1';
const me = {paint: 'orange', wheel: 0, number: 4, sticker: 'star', horn: 0, mud: [], run: 0,
  letters: 'mix', voice: true, sounds: true, star: true,               // set in the grown-ups' menu
  order: 'steps'};
me.huntWhere = 'in'; me.huntTurn = 0; me.huntMoves = true; me.huntSkip = [];      // the scavenger hunt: in, out or turns; what a grown-up took off the lists
me.playMins = 0; me.playUsed = 0; me.playLast = 0; me.playRest = 0;      // play time (play.js): minutes picked, seconds used, when he last played, when the truck wakes
me.storyDay = 0; me.prize = false; me.prizeDay = 0; me.wordLog = {};      // story.js and print.js; wordLog and the lists below are for the progress page
// on: maths steps in use; know: how well each is known (2 is well); seen: when each last came up; then the same three for spelling
const LISTS = {on: [12, true], know: [12, 0], seen: [12, 0], spellOn: [8, true], spellKnow: [8, 0], spellSeen: [8, 0], storyDone: [8, false],
  mathLog: [12, ''], spellLog: [8, ''], mathDay: [12, 0], spellDay: [8, 0]};      // logs: the last ten, 1 is right the first time; days: when a step was learned, as 20261223
for (const k in LISTS) me[k] = Array(LISTS[k][0]).fill(LISTS[k][1]);
try {
  const m = JSON.parse(localStorage.getItem(SAVE)) || {};
  for (const k in me) if (typeof m[k] === typeof me[k]) me[k] = m[k];
} catch { /* a fresh truck is fine */ }
for (const k in LISTS) { const [n, v] = LISTS[k]; if (!Array.isArray(me[k]) || me[k].length !== n || me[k].some(q => typeof q !== typeof v)) me[k] = Array(n).fill(v); }
const okLog = v => typeof v === 'string' && /^[01]{0,10}$/.test(v);
for (const k of ['mathLog', 'spellLog']) me[k] = me[k].map(v => okLog(v) ? v : '');
me.wordLog = Object.fromEntries(Object.entries(me.wordLog || {}).filter(([, v]) => okLog(v)));
if (![0, 5, 10, 15, 20].includes(me.playMins)) me.playMins = 0;
if (!Array.isArray(me.huntSkip)) me.huntSkip = [];
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(me)); } catch { /* private window */ } };

// ---------- sound
let ac = null, out = null, reel = null, engine = null, wanted = null;
(function load() { fetch(VOICE.src).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => { reel = b; if (ac && wanted) say(...wanted); }).catch(() => setTimeout(load, 5000)); })();
function unlock() {              // browsers allow sound only after a touch
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iPads */ }
    ac = new A();
    out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    if (wanted) say(...wanted);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
// The reel is one MP3 per line, end to end; each is decoded when it is first said.
const clips = new Map();
function clip(k) {
  const a = VOICE.at[k]; if (!a) return null;
  if (!clips.has(k)) {
    if (clips.size > 70) clips.delete(clips.keys().next().value);
    clips.set(k, new Promise(done => ac.decodeAudioData(reel.slice(a[0], a[0] + a[1]), done, () => { clips.delete(k); done(null); })));
  }
  return clips.get(k);
}
let talk = [], talkEnd = 0, turn = 0, warming = false;
function hush() { turn++; warming = false; for (const s of talk) try { s.stop(); } catch { /* already over */ } talk = []; talkEnd = 0; }
function say(...keys) {          // says these one after another, in place of whatever was being said
  if (!me.voice) return;
  wanted = keys;
  if (!ac || !reel) return;
  hush(); wanted = null; warming = true;
  const mine = turn;
  Promise.all(keys.map(clip)).then(bufs => {
    if (mine !== turn) return;             // something else has been said since
    warming = false; let t = ac.currentTime + .02;
    for (const b of bufs) {
      if (!b) continue;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(out);
      s.start(t); talk.push(s); t += b.duration + .06;
    }
    talkEnd = t;
  });
}
const talking = () => warming || ac && ac.state === 'running' && ac.currentTime < talkEnd;
const sayIfQuiet = (...k) => { if (!talking()) say(...k); };

function tone(f0, f1, len, {type = 'sine', vol = .2, at = 0} = {}) {
  if (!me.sounds || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + len * .6);
  g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
let noiseBuf = null;
function noise(f0, f1, len, {vol = .2, at = 0, q = .8} = {}) {
  if (!me.sounds || !ac || ac.state !== 'running') return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len + .02);
}
const HORNS = [
  () => { for (const f of [311, 392]) tone(f, f, .55, {type: 'sawtooth', vol: .11}); },
  () => { tone(620, 640, .16, {type: 'square', vol: .09}); tone(620, 640, .22, {type: 'square', vol: .09, at: .22}); },
  () => { for (const f of [110, 147, 185]) tone(f, f * .97, 1.1, {type: 'sawtooth', vol: .11}); },
  () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .17, {type: 'triangle', vol: .22, at: i * .13})); },
];
const sfx = {
  tap: () => tone(420, 640, .08, {type: 'triangle', vol: .18}),
  pop: () => tone(300, 900, .1, {vol: .25}),
  boing: () => { tone(180, 420, .16, {type: 'triangle', vol: .3}); tone(420, 150, .3, {type: 'triangle', vol: .3, at: .15}); },
  whirr: len => { tone(150, 260, len, {type: 'sawtooth', vol: .045}); noise(500, 900, len, {vol: .05}); },
  clunk: () => { tone(160, 60, .14, {type: 'square', vol: .13}); noise(900, 200, .12, {vol: .25}); },
  thud: () => { tone(120, 45, .2, {vol: .35}); noise(400, 120, .15, {vol: .16}); },
  crunch: () => { for (let i = 0; i < 9; i++) noise(rnd(500, 2600), rnd(200, 700), .09, {vol: .32, at: i * .1 + rnd(0, .04)}); tone(90, 50, 1, {type: 'sawtooth', vol: .09}); },
  rustle: () => { for (let i = 0; i < 3; i++) noise(2600, 1500, .07, {vol: .13, at: i * .07}); },
  yum: () => { for (let i = 0; i < 3; i++) noise(700, 260, .09, {vol: .3, at: i * .13}); tone(140, 90, .22, {type: 'sawtooth', vol: .09, at: .42}); },
  chime: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .32, {vol: .13, at: i * .08})),
  beep: () => tone(980, 980, .22, {type: 'square', vol: .045}),
  brake: () => noise(3800, 1600, .4, {vol: .09}),
  splat: () => { noise(900, 150, .22, {vol: .4}); tone(220, 70, .16, {vol: .25}); },
  scrub: () => noise(3000, 5200, .1, {vol: .06}),
  meow: () => { tone(520, 880, .16, {type: 'triangle', vol: .16}); tone(880, 430, .34, {type: 'triangle', vol: .16, at: .15}); },
  purr: () => { for (let i = 0; i < 14; i++) noise(110, 80, .05, {vol: .5, at: i * .065, q: 1.4}); },
  wind: () => noise(300, 1300, 1.8, {vol: .22, q: 2}),
  horn: () => HORNS[me.horn % HORNS.length](),
};
function motor(speed) {          // engine hum: 0 is off
  if (!ac || ac.state !== 'running') return;
  if (!engine) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g).connect(out); o.start(); o2.start(); engine = {o, o2, g};
  }
  const t = ac.currentTime;
  engine.g.gain.setTargetAtTime(speed > 0 && me.sounds ? .05 + speed * .06 : 0, t, .12);
  engine.o.frequency.setTargetAtTime(46 + speed * 46, t, .15); engine.o2.frequency.setTargetAtTime(23.5 + speed * 23, t, .15);
}

// ---------- scenes and buttons
// A scene has enter(), layout(), draw(dt), and may have buttons(), down(p), move(p), up(p), cancel().
let scene = null, sceneName = '', T = 0, idle = 0, fade = 0;
const scenes = {}, ptrs = new Map();
function go(name) {
  if (name === 'town' && resting()) name = 'night';           // the truck is asleep until its rest is over
  if (sceneName !== name) scene?.onLeave?.();
  hush(); wanted = null; motor(0); fx.length = 0; idle = 0; fade = 1; ptrs.clear();
  scene = scenes[name]; sceneName = name; scene.enter?.(); scene.layout?.();
}
const HOME = {id: 'home', x: 50, y: 50, r: 34, icon: 'house', color: '#ffffff', ink: '#2b3450', down: () => { sfx.tap(); go('town'); }};
const buttons = () => { const b = (scene.buttons?.() || []).filter(q => q.id !== 'main' || !lastRound()); return ['town', 'night', 'dusk'].includes(sceneName) ? b : [HOME, ...b]; };
const held = id => { for (const p of ptrs.values()) if (p.btn === id) return true; return keys.has(id); };
const at = e => ({x: e.clientX / V.s, y: e.clientY / V.s, id: e.pointerId});
const hit = p => buttons().find(b => Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.18);

cv.addEventListener('pointerdown', e => {
  e.preventDefault(); unlock(); idle = 0;
  try { cv.setPointerCapture(e.pointerId); } catch { /* fine without */ }
  const p = at(e), b = hit(p);
  p.btn = b?.id; ptrs.set(e.pointerId, p);
  if (b) b.down?.(); else scene.down?.(p);
});
cv.addEventListener('pointermove', e => {
  const o = ptrs.get(e.pointerId); if (!o) return;
  const p = at(e); idle = 0;
  p.dx = p.x - o.x; p.dy = p.y - o.y; p.btn = o.btn; ptrs.set(e.pointerId, p);
  if (!o.btn) scene.move?.(p);
});
const lift = e => {
  const o = ptrs.get(e.pointerId); if (!o) return;
  ptrs.delete(e.pointerId); if (!o.btn) scene.up?.(at(e));
};
cv.addEventListener('pointerup', e => { unlock(); lift(e); });
const letGo = () => { keys.clear(); ptrs.clear(); scene?.cancel?.(); };       // a touch that ended without a proper lift
cv.addEventListener('pointercancel', e => { const o = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (o && !o.btn) scene.cancel?.(); });
for (const n of ['touchend', 'click']) addEventListener(n, unlock);       // iPads want one of these for sound
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(n, e => { if (n !== 'contextmenu' || !e.target?.closest?.('#paper')) e.preventDefault(); });      // but a picture can be held to save it
cv.addEventListener('touchstart', e => e.preventDefault(), {passive: false});

const keys = new Set();          // on a computer: space or right arrow is the big button, H honks, Escape goes home
addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const b = buttons(), press = x => { if (x) { unlock(); idle = 0; keys.add(x.id); x.down?.(); e.preventDefault(); } };
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') press(b.find(x => x.main));
  else if (e.key === 'h') press(b.find(x => x.id === 'horn'));
  else if (e.key === 'Escape') press(b.find(x => x.id === 'home'));
});
addEventListener('keyup', () => keys.clear());
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { save(); hush(); ac?.suspend(); letGo(); } else { ac?.resume().catch(() => {}); if (sceneName === 'hunt') stayAwake(true); }
});

// ---------- little flying bits: sparkles, bubbles, puffs, leaves
const fx = [];
function burst(x, y, n, o = {}) {
  for (let i = 0; i < n && fx.length < 260; i++) {
    const a = rnd(0, TAU), v = rnd(.3, 1) * (o.v ?? 180);
    fx.push({x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy || 0), g: o.g ?? 160, r: rnd(.5, 1) * (o.r ?? 9),
      t: 0, life: rnd(.6, 1) * (o.life ?? .9), kind: o.kind || 'star', color: pick(o.colors || ['#ffd23f', '#ffffff', '#ff8fb1', '#7ce0ff'])});
  }
}
function drawFx(dt) {
  for (let i = fx.length; i--;) {
    const p = fx[i]; p.t += dt; if (p.t > p.life) { fx.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const k = 1 - p.t / p.life;
    c.globalAlpha = Math.min(1, k * 2);
    if (p.kind === 'star') star(p.x, p.y, p.r * (.4 + k * .6), p.color, p.t * 5);
    else if (p.kind === 'puff') circ(p.x, p.y, p.r * (1.6 - k * .8), p.color);
    else if (p.kind === 'bubble') { circ(p.x, p.y, p.r, '#ffffff99'); ring(p.x, p.y, p.r, '#ffffff', 2); circ(p.x - p.r * .3, p.y - p.r * .3, p.r * .22, '#fff'); }
    c.globalAlpha = 1;
  }
}

// ---------- the loop
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const real = clamp((now - last) / 1000), dt = Math.min(real, .05); last = now;
  step(dt, real);
}
function step(dt, real = dt) {
  T += dt; idle += dt; fade = Math.max(0, fade - dt * 3); Star.joy = Math.max(0, Star.joy - dt);
  c.setTransform(V.px, 0, 0, V.px, 0, 0);
  scene.draw(dt); drawFx(dt);
  scene.over?.(dt);
  for (const b of buttons()) drawButton(b);
  roundEnds(dt); playClock(real);
  if (idle > 4 && !lastRound()) { const h = scene.hint?.(); if (h) hand(h.x, h.y); }
  if (fade) { c.globalAlpha = fade; c.fillStyle = '#fff'; c.fillRect(0, 0, V.w, V.h); c.globalAlpha = 1; }
}
function start() {
  fit(); addEventListener('resize', fit);
  document.fonts?.load('900 20px Overpass'); document.fonts?.load('700 20px Andika');
  go('town'); requestAnimationFrame(frame);
}
