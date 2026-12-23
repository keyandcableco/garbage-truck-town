// Plays the game without a browser: node tools/test.js [rounds] [random touches] [math|spell|hunt|fixes|path|poke]
// Quickest is one process for each part, side by side.
const fs = require('fs'), vm = require('vm'), root = __dirname + '/../', on = {};
const grad = {addColorStop() {}};
const pen = new Proxy({measureText: s => ({width: String(s).length * 20}), createLinearGradient: () => grad}, {get: (o, k) => o[k] ?? (() => {}), set: () => true});
const win = {innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1, console, performance, setTimeout: () => 0, navigator: {}, atob, localStorage: {getItem: () => null, setItem() {}},
  addEventListener: (t, f) => (on['w' + t] = on['w' + t] || []).push(f), requestAnimationFrame: () => 0, fetch: () => new Promise(() => {}), CanvasRenderingContext2D: function () {},
  PointerEvent: class { constructor(type, o) { Object.assign(this, o, {type}); } preventDefault() {} }};
const canvas = {getContext: () => pen, setPointerCapture() {}, addEventListener: (t, f) => { on[t] = f; }, dispatchEvent: e => on[e.type]?.(e)};
win.document = {getElementById: () => canvas, addEventListener() {}, fonts: null, hidden: false}; win.window = win;
const ctx = vm.createContext(win), html = fs.readFileSync(root + 'index.html', 'utf8');
const src = [...html.matchAll(/script src="([^"]+)"/g)].map(m => fs.readFileSync(root + m[1], 'utf8').replace("'use strict';", '')).join('\n');
vm.runInContext(src + '\nstart();\n' + fs.readFileSync(root + 'tools/playtest.js', 'utf8').replace('window.requestAnimationFrame = () => 0;', '') + `
  window.sizes = [[1024, 768], [768, 1024], [390, 760], [844, 390]]; window.spoken = new Set(); const say0 = say; say = (...k) => { k.forEach(x => spoken.add(x)); };
  window.missing = () => [...spoken].filter(k => !VOICE.at[k]);`, ctx);
const rounds = +(process.argv[2] || 60), touches = +(process.argv[3] || 6000), only = process.argv[4], run = q => vm.runInContext(q, ctx); let failed = false;
const report = (name, r, bad) => { if (bad.length) failed = true; console.log(name, JSON.stringify(r)); }, part = (n, f) => { if (!only || only === n) f(); };
const sized = f => { for (const [w, h] of win.sizes) { win.innerWidth = w; win.innerHeight = h; run('fit()'); f(`${w}x${h}`); } };
part('math', () => sized(z => { const r = run(`playMath(${rounds})`); report('math ' + z, r, r.bad || r); }));
part('spell', () => sized(z => { const r = run(`playSpell(${Math.max(8, rounds)})`); report('spelling ' + z, r, r.bad); }));
part('hunt', () => sized(z => { const r = run(`playHunt(${Math.max(12, rounds)})`); report('hunt ' + z, r, r.bad); }));
part('fixes', () => sized(z => { const r = run('checkFixes()'); report('review fixes ' + z, r, r); }));
// how a child who is always right, usually right, or guessing moves through the steps
part('path', () => { for (const [place, know, seen, play] of [['math', 'know', 'seen', 'playProblem'], ['spell', 'spellKnow', 'spellSeen', 'playWord']]) for (const p of [1, .85, .33]) console.log(place, 'right first try', p, run(`(() => { me.${know}.fill(0); me.${seen}.fill(0); go('${place}'); const path = []; while (path.length < 25 && me.${know}.some(v => v < 2)) { const s = scene.step; let g = 0; while (scene.ph !== 'end' && g++ < 9) ${play}(Math.random() < ${p} ? 0 : 1); path.push(s + 1); scene.begin(); } return path.join(' ') + ' | known ' + me.${know}; })()`)); });
part('poke', () => { const r = run(`poke(${touches})`); report('random touches ' + touches, r, r); });
(async () => {
if (!only || only === 'hunt') { const r = await run('checkAwake()'); report('stays awake only while hunting', r, r); }
const miss = run('missing()'); report(`said ${win.spoken.size} lines; not recorded:`, miss, miss);
console.log(failed ? 'FAILED' : 'ok'); process.exit(failed ? 1 : 0);
})();
