// Plays the game without a browser: node tools/test.js [rounds] [random touches] [math|spell|hunt|dump|focus|fixes|path|poke]
// Quickest is one process for each part, side by side.
const fs = require('fs'), vm = require('vm'), root = __dirname + '/../';
function load(saved = null) {          // the whole game, with this in its memory from last time
const on = {}, kept = {now: saved};
const grad = {addColorStop() {}};
const pen = new Proxy({measureText: s => ({width: String(s).length * 20}), createLinearGradient: () => grad, getLineDash: () => []}, {get: (o, k) => o[k] ?? (() => {}), set: () => true});
const win = {innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1, console, performance, setTimeout: () => 0, navigator: {}, atob, localStorage: {getItem: () => kept.now, setItem(k, v) { kept.now = v; }}, kept, prints: 0, print() { win.prints++; }, matchMedia: () => ({matches: false}), File: class {}, URL: {createObjectURL: () => 'blob:1', revokeObjectURL() {}},
  addEventListener: (t, f) => (on['w' + t] = on['w' + t] || []).push(f), requestAnimationFrame: () => 0, fetch: () => new Promise(() => {}), CanvasRenderingContext2D: function () {},
  PointerEvent: class { constructor(type, o) { Object.assign(this, o, {type}); } preventDefault() {} }};
const canvas = {getContext: () => pen, setPointerCapture() {}, addEventListener: (t, f) => { on[t] = f; }, dispatchEvent: e => on[e.type]?.(e)};
const el = () => ({dataset: {}, parts: {}, setAttribute() {}, click() {}, classList: {add() {}, remove() {}}, addEventListener(t, f) { this['on' + t] = f; }, getContext: () => pen, toBlob: f => f({}), querySelector(q) { return this.parts[q] = this.parts[q] || el(); }}), sheet = el(); sheet.hidden = true;
win.document = {getElementById: id => id === 'paper' ? sheet : canvas, createElement: el, body: el(), addEventListener() {}, fonts: null, hidden: false}; win.window = win;
const ctx = vm.createContext(win), html = fs.readFileSync(root + 'index.html', 'utf8');
const src = [...html.matchAll(/script src="([^"]+)"/g)].map(m => fs.readFileSync(root + m[1], 'utf8').replace("'use strict';", '')).join('\n');
vm.runInContext(src + '\nstart();\n' + fs.readFileSync(root + 'tools/playtest.js', 'utf8').replace('window.requestAnimationFrame = () => 0;', '') + `
  window.sizes = [[1024, 768], [768, 1024], [390, 760], [844, 390]]; window.spoken = new Set(); const say0 = say; say = (...k) => { k.forEach(x => spoken.add(x)); };
  window.missing = () => [...spoken].filter(k => !VOICE.at[k]);`, ctx);
return {win, run: q => vm.runInContext(q, ctx)};
}
const {win, run} = load();
const rounds = +(process.argv[2] || 60), touches = +(process.argv[3] || 6000), only = process.argv[4]; let failed = false;
const report = (name, r, bad) => { if (bad.length) failed = true; console.log(name, JSON.stringify(r)); }, part = (n, f) => { if (!only || only === n) f(); };
const sized = f => { for (const [w, h] of win.sizes) { win.innerWidth = w; win.innerHeight = h; run('fit()'); f(`${w}x${h}`); } };
part('math', () => sized(z => { const r = run(`playMath(${rounds})`); report('math ' + z, r, r.bad || r); }));
part('spell', () => sized(z => { const r = run(`playSpell(${Math.max(8, rounds)})`); report('spelling ' + z, r, r.bad); }));
part('hunt', () => sized(z => { const r = run(`playHunt(${Math.max(12, rounds)})`); report('hunt ' + z, r, r.bad); }));
part('dump', () => sized(z => { const r = run('checkDump()'); report('dump ' + z, r, r); }));
part('focus', () => {
  sized(z => { for (const f of ['playTime', 'playStory', 'playProgress', 'playPaper']) { const r = run(f + '()'); report(`${f} ${z}`, r, r); } });
  // a save from the version before these came, and one full of nonsense
  const old = {paint: 'blue', number: 7, sticker: 'dino', run: 3, letters: 'caps', voice: false, star: true, on: Array(12).fill(true), know: [2, 2, 1, ...Array(9).fill(0)], seen: [1, 2, 3, ...Array(9).fill(0)], spellOn: Array(8).fill(true), spellKnow: [2, 1, 0, 0, 0, 0, 0, 0], spellSeen: [1, 2, 0, 0, 0, 0, 0, 0], order: 'mix', huntWhere: 'turns'}, bad = [];
  const a = load(JSON.stringify(old)); for (const k in old) if (a.run(`JSON.stringify(me.${k})`) !== JSON.stringify(old[k])) bad.push('lost ' + k);
  if (a.run('me.playMins || me.prize || timeUp() || resting() || storyStop() !== "street" || me.mathLog.join("") || me.mathLog.length !== 12')) bad.push('new things should start empty');
  if (a.run('scenes.progress.tab = "math"; scenes.progress.rows().map(r => r.how).slice(0, 4).join()') !== 'knows,knows,working,later') bad.push('old progress reads wrong');
  const junk = load(JSON.stringify({...old, playMins: 7, playUsed: 'x', playRest: 9e15, mathLog: ['012', '<b>', 3], spellLog: Array(8).fill('2'), wordLog: {can: '11', cup: 5, box: 'no'}, storyDone: [true], mathDay: null, storyDay: null}));
  if (junk.run('JSON.stringify([me.playMins, me.playUsed, resting(), me.mathLog.join(""), me.spellLog.join(""), me.wordLog, me.storyDone.length, me.mathDay.length])') !== '[0,0,false,"","",{"can":"11"},8,12]') bad.push('nonsense was kept');
  for (const v of ['null', '5', '{bad', '[]', '{"wordLog":null}', '{"wordLog":[]}']) try { load(v).run('go("progress"); adv(.2)'); } catch (e) { bad.push(`${v}: ${e.message}`); }
  const nap = load(JSON.stringify({playMins: 10, playRest: Date.now() + 6e5})); if (nap.run('adv(4); sceneName') !== 'night') bad.push('a reload should not wake the truck');
  report('saves', bad, bad);
});
part('fixes', () => sized(z => { const r = run('checkFixes()'); report('review fixes ' + z, r, r); }));
// how a child who is always right, usually right, or guessing moves through the steps
part('path', () => { for (const [place, know, seen, play] of [['math', 'know', 'seen', 'playProblem'], ['spell', 'spellKnow', 'spellSeen', 'playWord']]) for (const p of [1, .85, .33]) console.log(place, 'right first try', p, run(`(() => { me.${know}.fill(0); me.${seen}.fill(0); go('${place}'); const path = []; while (path.length < 25 && me.${know}.some(v => v < 2)) { const s = scene.step; let g = 0; while (scene.ph !== 'end' && g++ < 9) ${play}(Math.random() < ${p} ? 0 : 1); path.push(s + 1); scene.begin(); } return path.join(' ') + ' | known ' + me.${know}; })()`)); });
part('poke', () => { const r = run(`poke(${touches})`); report('random touches ' + touches, r, r); });
(async () => {
if (!only || only === 'hunt') { run('me.prizeDay = today()'); const r = await run('checkAwake()'); report('stays awake only while hunting', r, r); }
const miss = run('missing()'); report(`said ${win.spoken.size} lines; not recorded:`, miss, miss);
console.log(failed ? 'FAILED' : 'ok'); process.exit(failed ? 1 : 0);
})();
