// Plays the game without a browser: node tools/test.js [math rounds] [random touches]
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
const rounds = +(process.argv[2] || 60), touches = +(process.argv[3] || 6000); let failed = false;
for (const [w, h] of win.sizes) { win.innerWidth = w; win.innerHeight = h; vm.runInContext('fit()', ctx); const r = vm.runInContext(`playMath(${rounds})`, ctx); if (!r.kinds || r.bad.length) failed = true; console.log(`math ${w}x${h}`, JSON.stringify(r)); const f = vm.runInContext('checkFixes()', ctx); if (f.length) failed = true; console.log('  review fixes', JSON.stringify(f)); }
// how a child who is always right, usually right, or guessing moves through the steps
for (const p of [1, .85, .33]) console.log('right first try', p, vm.runInContext(`(() => { me.know.fill(0); me.seen.fill(0); go('math'); const path = []; let n = 0; while (path.length < 40 && me.know.some(v => v < 2)) { const s = scene.step; let g = 0; while (scene.ph !== 'end' && g++ < 9) playProblem(Math.random() < ${p} ? 0 : 1); path.push(s + 1); scene.begin(); } return path.join(' ') + ' | known ' + me.know; })()`, ctx));
const errs = vm.runInContext(`poke(${touches})`, ctx); if (errs.length) failed = true; console.log('random touches', touches, JSON.stringify(errs));
const miss = vm.runInContext('missing()', ctx); if (miss.length) failed = true; console.log('said', win.spoken.size, 'lines; not recorded:', JSON.stringify(miss));
console.log(failed ? 'FAILED' : 'ok'); process.exit(failed ? 1 : 0);
