// Plays the game by itself, much faster than real time. With the game open on a local server, in the console:
//   eval(await (await fetch('tools/playtest.js')).text()); playMath(200); poke(3000)
// It takes over the clock (requestAnimationFrame), so reload the page afterwards.
window.requestAnimationFrame = () => 0;
window.adv = s => { for (let i = 0; i < s * 20; i++) step(1 / 20); };     // the longest step the game itself takes
const tap = (x, y, id = 1) => { for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, {pointerId: id, clientX: x * V.s, clientY: y * V.s, bubbles: true})); };
window.tapAt = tap;
// Works out what the bags on screen really say, without trusting the problem's own answer.
function truth() {
  const s = scenes.math, p = s.p, at = v => s.bags.filter(b => b.at === v).length;
  return {count: () => at(0), put: () => at(0), take: () => at(0), share: () => at(0), fill: () => [0, 1, 2, 3, 4].reduce((n, j) => n + at(j), 0), pack: () => s.cans.filter((_, j) => at(j)).length,
    more: () => at(0) - p.a, gone: () => at('truck'), start: () => at(0) - p.b, letter: () => at(1) - at(0)}[p.kind]();
}
const sum = q => q.reduce((n, v, i) => i === 0 ? v : typeof v === 'number' ? (q[i - 1] === '+' ? n + v : q[i - 1] === '−' ? n - v : q[i - 1] === '×' ? n * v : n / v) : n, 0);
function balanced(eq, ans) { const e = eq.map(v => v === '?' || v === 'n' ? ans : v), i = e.indexOf('='); return i < 0 || sum(e.slice(0, i)) === sum(e.slice(i + 1)); }
window.playProblem = (wrong = 0, bad = []) => {
  const s = scenes.math, p = s.p; let guard = 0;
  const fail = m => bad.push(`${m}: ${JSON.stringify(p)} ph ${s.ph}`);
  while (s.p === p && guard++ < 900 && s.ph !== 'end') {
    if (s.ph === 'do') { const P = p.kind, j = P === 'put' || P === 'start' || P === 'take' ? 0 : Math.max(0, s.cans.findIndex((_, i) => s.inside(i).length < (P === 'share' ? p.n / p.k : 1))); const L = s.loose[0], q = (P === 'put' || P === 'start') && L ? s.spot(L) : {x: s.cans[P === 'split' && s.inside(0).length && s.inside(1).length ? Math.random() * 2 | 0 : j].x, y: s.base - 60}; tap(q.x, q.y); }
    else if (s.ph === 'ask' && s.t > .35) {
      for (const k of FIRST[p.kind]?.(p) || []) if (!VOICE.at[k]) fail('no line ' + k); for (const k of Q[p.kind](p)) if (!VOICE.at[k]) fail('no line ' + k); if (!VOICE.at['itis' + p.ans]) fail('no itis');
      if (truth() !== p.ans) fail('bags say ' + truth()); if (!balanced(equation(p), p.ans)) fail('false equation ' + equation(p).join(' '));
      if (s.cards.filter(v => v === p.ans).length !== 1 || s.cards.length !== 3 || new Set(s.cards).size !== 3) fail('cards ' + s.cards);
      const v = p.miss < wrong ? s.cards.find(v => v !== p.ans) : p.ans, b = s.cardBox(s.cards.indexOf(v)); tap(b.x, b.y);
    } else if (s.ph === 'right' && !p.ok) { p.ok = 1; p.short = true; if (!balanced(equation(p), p.ans) && p.kind !== 'split') fail('false short equation'); p.short = false; if (p.kind === 'split' && p.x + p.y !== p.n) fail('split'); }
    adv(.1);
  }
  if (guard >= 900) fail('stuck');
  return bad;
};
window.playMath = (n = 60) => {      // every step, with 0, 1 or 2 misses, then whole rounds
  const bad = [], keep = JSON.stringify(me), kinds = {}; me.voice = false; if (sceneName !== 'math') go('math');
  for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { me.know.fill(i % 3); scene.plan = [k, k, k, k, k]; scene.step = k; scene.n = 0; scene.misses = 0; scene.deal(); kinds[scene.p.kind] = (kinds[scene.p.kind] || 0) + 1; playProblem(i % 3, bad); if (bad.length > 5) return bad; }
  Object.assign(me, JSON.parse(keep)); return {bad, kinds};
};
window.playWord = (wrong = 0, bad = []) => {      // spells one word, with this many wrong letters first
  const s = scenes.spell, p = s.p, S = SPELL[p.step]; let guard = 0, slips = 0; const fail = m => bad.push(`${m}: ${JSON.stringify(p)}`);
  for (const k of s.lines) if (!VOICE.at[k]) fail('no line ' + k);
  const spots = [...s.bags.map(b => s.bagAt(b)), ...s.slots.map(q => s.canAt(q))]; if (spots.some(a => a.x < 14 || a.x > V.w - 14 || a.y > V.h - 14 || a.y < 90)) fail('off the screen');
  while (s.p === p && s.ph === 'do' && guard++ < 200) {
    const free = s.bags.filter(b => !b.fly), good = free.find(b => s.fits(b.ch)), off = free.find(b => !s.fits(b.ch)); if (!good) { fail('no letter fits'); break; }
    const b = slips < wrong && off ? off : good, n = s.slots.filter(q => q.on).length, a = s.bagAt(b); if (b === off) slips++;
    tap(a.x, a.y); if (s.slots.filter(q => q.on).length !== n + (b === good ? 1 : 0)) fail('tap on ' + b.ch); if (b === off && s.tell !== s.slip > 1) fail('tell'); adv(.1);
  }
  if (s.slots.map(q => q.ch).join('') !== p.word.replace(' ', '') || p.miss !== slips) fail('ended wrong, misses ' + p.miss);
  for (guard = 0; s.p === p && s.ph !== 'end' && guard < 200; guard++) adv(.1); if (guard >= 200) fail('stuck'); return bad;
};
window.playSpell = (n = 6) => {
  const bad = [], keep = JSON.stringify(me), words = new Set(); me.voice = false; go('spell');
  for (let i = 0; i < n; i++) for (let k = 0; k < SPELL.length; k++) { scene.begin(); scene.plan = [k, k, k, k, k]; scene.step = k; scene.used = []; scene.deal(); while (scene.ph !== 'end') { words.add(scene.p.word); playWord(i % 4, bad); if (bad.length > 5) return {bad}; } if (scene.used.length !== new Set(scene.used).size) bad.push('a word came twice'); }
  Object.assign(me, JSON.parse(keep)); const all = new Set(SPELL.flatMap(S => [...S.words, S.last].filter(Boolean))); if (words.size !== all.size && n > 5) bad.push(`only ${words.size} of ${all.size} words seen`);
  return {bad, words: words.size};
};
window.playHunt = (n = 12) => {         // whole hunts inside and out, with swaps and moving breaks
  const bad = [], keep = JSON.stringify(me), seen = new Set(), moves = new Set(), s = scenes.hunt; me.voice = false; me.star = true; me.prizeDay = today();
  const press = id => { const b = buttons().find(b => b.id === id); if (!b) { bad.push(`no ${id} button in ${s.ph}`); return; } if (b.x < 20 || b.x > V.w - 20 || b.y > V.h - 20) bad.push(id + ' is off the screen'); tap(b.x, b.y); };
  for (const w of ['in', 'out']) for (const k of Object.keys(FINDS[w])) for (const q of [`find_${k}_`, `got_${k}`]) if (!VOICE.at[q]) bad.push('no line ' + q); for (const k in MOVES) if (!VOICE.at['move_' + k]) bad.push('no line move_' + k);
  for (let i = 0; i < n && bad.length < 6; i++) {
    me.huntWhere = ['in', 'out', 'turns', 'turns'][i % 4]; me.huntMoves = i % 5 !== 4; go('hunt'); const was = s.where; if (i % 4 < 2 && was !== me.huntWhere) bad.push('wrong place'); let g = 0, breaks = 0; adv(2);
    if (s.list.length !== 5 || new Set(s.list.map(q => q.k)).size !== 5) bad.push('list ' + s.list.map(q => q.k)); if ((s.ph === 'fetch') !== (was === 'out')) bad.push('grown-up screen');
    for (const a of s.cards) if (a.x - s.cw / 2 < 0 || a.x + s.cw / 2 > V.w || a.y - s.ch / 2 < 88 || s.ch < 80) bad.push(`card ${JSON.stringify(a)} ${s.ch}`);
    while (s.ph !== 'end' && g++ < 300) {
      for (const t of ['pointerdown', 'pointermove', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, {pointerId: 7, clientX: 4, clientY: (V.h - 4) * V.s}));       // a finger dragged across the edge
      if (s.ph === 'fetch') press('main'); else if (s.ph === 'move') { moves.add(s.stunt); breaks++; adv(i % 2 ? 9 : 2); if (MOVES[s.stunt].n && i % 2 && s.count !== MOVES[s.stunt].n) bad.push('counted ' + s.count); press('main'); }
      else if (s.ph === 'look' && !s.fly) { if (g % 3 === 0) { adv(.6); const was5 = s.passed.length; press('swap'); press('swap'); if (s.passed.length !== was5 + 1) bad.push('SWAP counted wrong'); } const open = s.list.map((q, j) => q.got ? -1 : j).filter(j => j >= 0), j = pick(open), a = s.cards[j]; if (!(Star.box && Math.hypot(a.x - Star.box.x, a.y - Star.box.y) < Star.box.r)) { tap(a.x, a.y); if (s.sel !== j) bad.push('card not chosen'); } seen.add(was + s.list[s.sel].k); adv(.6); const c0 = s.list.filter(q => q.got).length; press('main'); press0(); if (s.list.filter(q => q.got).length !== c0 + 1) bad.push('found counted wrong'); }
      adv(.4);
    }
    if (s.ph !== 'end' || breaks !== (me.huntMoves ? 2 : 0) || new Set(s.list.map(q => q.k)).size !== 5) bad.push(`ended ${s.ph}, ${breaks} breaks, ${s.list.map(q => q.k)}`);
    adv(3); press('main'); if (s.ph === 'end') bad.push('MORE did nothing');
  }
  me.huntWhere = 'turns'; me.huntTurn = 0; go('hunt'); if (s.where !== 'in') bad.push('turns should start inside'); go('town'); go('hunt'); if (s.where !== 'in') bad.push('leaving should not change turns');
  s.list.forEach(q => { q.got = true; }); s.after(); s.begin(); if (s.where !== 'out') bad.push('turns should go outside next');
  function press0() { const b = {x: V.w * .67, y: s.sy}; tap(b.x, b.y); }                 // a double tap must not count twice
  go('huntset'); for (let r = 0; r < 2; r++) for (const b of scene.chips().filter(b => b.set && !b.t.startsWith('‹'))) { if (b.y + b.h / 2 > V.h || b.x - b.w / 2 < 0 || b.x + b.w / 2 > V.w) bad.push('chip off the screen ' + b.t); tap(b.x, b.y); } if (inUse('in').length < 6 || inUse('out').length < 6) bad.push('list too short');
  for (const k in me) delete me[k]; Object.assign(me, JSON.parse(keep)); return {bad, finds: seen.size, moves: moves.size};
};
window.checkAwake = async () => {      // the screen is held awake only while hunting, and by one lock
  const bad = []; let held_ = 0; const real = navigator.wakeLock, ticks = async () => { for (let i = 0; i < 6; i++) await null; };
  Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {request: async () => { held_++; let gone = false, f = null; return {addEventListener: (_, g) => { f = g; }, release: async () => { if (!gone) { gone = true; held_--; f?.(); } }}; }}});
  for (let i = 0; i < 3; i++) { go('hunt'); adv(.3); await ticks(); adv(.3); await ticks(); if (held_ !== 1) bad.push(`${held_} locks while hunting`); go('town'); await ticks(); if (held_) bad.push(`${held_} locks left on the map`); }
  go('hunt'); go('town'); await ticks(); if (held_) bad.push('left at once, still held');
  go('hunt'); await ticks(); idle = 700; step(.05); await ticks(); if (held_) bad.push('held past ten minutes'); idle = 0; step(.05); await ticks(); if (held_ !== 1) bad.push('a touch should wake it again'); go('town'); await ticks();
  Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: real}); go('hunt'); adv(.2); go('town'); return bad;
};
// ---------- play time, the story, the progress page and the coloring page
const inside = (bad, name) => { for (const b of scene.chips()) if (b.w && (b.y + b.h / 2 > V.h || b.y - b.h / 2 < 0 || b.x - b.w / 2 < 0 || b.x + b.w / 2 > V.w)) bad.push(`${name}: ${b.t} is off the screen`); };
const pressId = id => { const b = buttons().find(q => q.id === id); if (b) tap(b.x, b.y); return !!b; };
const put = {street: s => { s.mode = 'end'; s.total = 10; }, park: s => { s.done = true; }, sort: s => { s.done = true; }, dump: s => { s.n = 20; }, garage: s => { s.clean = 1; }, math: s => { s.ph = 'end'; s.bye = 0; }, spell: s => { s.ph = 'end'; s.bye = 0; }, hunt: s => { s.ph = 'end'; s.bye = 0; }};      // ends a round at once
const restoring = f => () => { const keep = JSON.stringify(me), bad = []; me.voice = false; try { f(bad); } catch (e) { bad.push(e.stack); } for (const k in me) delete me[k]; Object.assign(me, JSON.parse(keep)); told = ''; tale = null; go('town'); return bad; };
const lateNow = () => { me.playMins = 5; me.playRest = 0; me.playUsed = 301; me.playLast = Date.now(); };
window.playTime = restoring(bad => {
  const holdGear = () => { const b = buttons().find(q => q.id === 'grown'), ev = t => cv.dispatchEvent(new PointerEvent(t, {pointerId: 1, clientX: b.x * V.s, clientY: b.y * V.s})); ev('pointerdown'); adv(3.3); ev('pointerup'); };
  const year = y => { for (const d of String(y)) { const b = scene.keys().find(k => k.t === d); tap(b.x, b.y); } };
  for (const n of Object.keys(PLACES)) for (const prize of [false, true]) {
    me.playMins = 0; me.playRest = 0; me.prizeDay = prize ? 0 : today(); go('town'); go(n); adv(1); lateNow(); if (n !== 'garage') { adv(40); if (sceneName !== n) bad.push(`${n} was cut off in the middle`); }
    put[n](scene); adv(.2); if (n !== 'garage' && buttons().some(b => b.id === 'main')) bad.push(n + ' still offers MORE');
    for (let g = 0; g < 60 && sceneName === n; g++) adv(.3); if (sceneName !== 'dusk') bad.push(`${n} did not wrap up: ${sceneName}`); if (prize && n !== 'garage' && !me.prize) bad.push('no coloring page after ' + n); me.prize = false;
    adv(9); if (sceneName !== 'night' || !resting()) bad.push(`${n}: the truck is not asleep, ${sceneName}`); adv(5);
    if (buttons().some(b => b.id !== 'grown')) bad.push('something on the bedtime screen wakes it'); for (let i = 0; i < 40; i++) tap(Math.random() * V.w, 90 + Math.random() * (V.h - 90)); go('town'); adv(1); if (sceneName !== 'night') bad.push('he can start again by himself');
  }
  holdGear(); if (sceneName !== 'gate') bad.push('gear does not work at bedtime'); year(new Date().getFullYear() - 5); if (sceneName !== 'night') bad.push('a child got in'); adv(1); holdGear(); year(1980); if (sceneName !== 'playset') bad.push('gate goes to ' + sceneName); adv(.1); inside(bad, 'playset');
  const w = scene.chips().find(b => b.t.startsWith('Wake')); tap(w.x, w.y); if (sceneName !== 'town' || resting() || timeUp()) bad.push('a grown-up cannot wake it'); adv(3); if (sceneName !== 'town') bad.push('fell asleep again at once');
  lateNow(); go('night'); adv(4); if (!resting()) bad.push('the moon does not count as bedtime'); me.playRest = Date.now() - 5; adv(1); if (!pressId('wake') || sceneName !== 'town') bad.push('it does not wake after its rest'); adv(3); if (sceneName !== 'town') bad.push('no fresh start after a rest');
  lateNow(); me.playLast = Date.now() - 2 * REST; adv(2); if (timeUp() || me.playUsed > 3) bad.push('a long break is not a fresh start');
  lateNow(); const q = spot('park'); tap(q.x, q.y); if (scene.to) bad.push('sets off when the time is up'); adv(6); if (sceneName !== 'dusk') bad.push('the map does not wrap up');
  me.playRest = 0; go('town'); lateNow(); adv(.2); holdGear(); if (sceneName !== 'gate') bad.push('drove off while a grown-up held the gear: ' + sceneName);
  me.playRest = 0; me.playUsed = 0; go('town'); adv(.3); tap(q.x, q.y); me.playUsed = 301; adv(8); if (sceneName !== 'park') bad.push('stopped on the way to the park: ' + sceneName);
  me.playUsed = 0; go('park'); adv(20); if (me.playUsed < 19 || me.playUsed > 21) bad.push('counted ' + me.playUsed); idle = 61; adv(20); if (me.playUsed > 21) bad.push('counts while nobody is playing'); go('grown'); idle = 0; adv(5); if (me.playUsed > 21) bad.push('counts in the menu');
  me.playMins = 0; me.playUsed = 9999; go('math'); adv(3); put.math(scene); me.prizeDay = today(); adv(20); if (sceneName !== 'math' || !pressId('main')) bad.push('off should mean off');
  go('grown'); adv(.1); inside(bad, 'grown'); go('playset'); for (const b of scene.chips().slice(0, 5)) { tap(b.x, b.y); adv(.1); inside(bad, 'playset'); } if (me.playMins !== 20) bad.push('length not kept');
});
window.playStory = restoring(bad => {
  for (const n of [...STORY.flatMap(k => [k + 1, k + 2]), 'end']) for (const e of ['', '_']) { const k = `story_${n}${e}`; if (!VOICE.at[k] || !VOICE.words[k]) bad.push('no line ' + k); else if (e && /Star/.test(VOICE.words[k])) bad.push('Star is in ' + k); } for (const k of ['wrapup', 'shh', 'prize']) if (!VOICE.at[k]) bad.push('no line ' + k);
  if (STORY.length !== Object.keys(PLACES).length || STORY.some(n => !PLACES[n])) bad.push('the story misses a place');
  for (const cat of [true, false]) {
    me.star = cat; me.prizeDay = today(); me.storyDone.fill(false); const day = me.storyDay; told = ''; go('town'); adv(.5);
    if (tale?.key !== `story_street${day % 2 + 1}${cat ? '' : '_'}`) bad.push('starts with ' + tale?.key); go('street'); adv(1); go('town'); if (tale) bad.push('says it again when nothing changed'); tap(V.w / 2, 46); if (!tale) bad.push('the sign does not tell it again');
    for (const n of Object.keys(PLACES)) { go('town'); adv(.2); retell(); const q = spot(n); tap(q.x, q.y); if (scene.to?.name !== n) bad.push('the story is in the way of ' + n); }
    let last = ''; for (const n of shuffle([...STORY])) { const was = storyStop(); go(n); adv(.3); put[n](scene); adv(.2); go('town'); adv(.2); if (n === was ? !tale : !!tale) bad.push(`after ${n}, at ${was}: ${tale?.key}`); if (tale && tale.key === last) bad.push('told twice ' + last); last = tale?.key || last; }
    if (!dayOver() || !buttons().find(b => b.id === 'bed').glow) bad.push('the day does not end'); adv(13); if (tale) bad.push('the words stay up'); pressId('bed'); adv(4); if (dayOver() || me.storyDay !== day + 1) bad.push('no new day'); pressId('wake'); if (tale?.key !== `story_street${(day + 1) % 2 + 1}${cat ? '' : '_'}`) bad.push('new day starts with ' + tale?.key);
  }
  me.storyDone.fill(true); me.storyDone[0] = false; told = ''; go('town'); go('street'); adv(.3); put.street(scene); adv(.2); go('night'); adv(4); pressId('wake'); if (!tale) bad.push('a new day right after the last stop says nothing');
});
window.playProgress = restoring(bad => {
  me.know.fill(0); me.mathLog.fill(''); me.mathDay.fill(0); me.on.fill(true); me.order = 'steps'; me.seen.fill(0); go('math'); if (scene.step !== 0) bad.push('starts at ' + scene.step); for (let g = 0; scene.ph !== 'end' && g < 9; g++) playProblem(0, bad);
  if (me.mathLog[0] !== '11111' || me.mathDay[0] !== today() || me.know[0] !== 2) bad.push(`math log ${me.mathLog[0]} ${me.mathDay[0]}`); scene.begin(); playProblem(1, bad); if (!me.mathLog[scene.step].endsWith('0')) bad.push('a miss is not noted');
  me.spellKnow.fill(0); me.spellLog.fill(''); me.wordLog = {}; go('spell'); for (const k of [0, 3]) { scene.plan = [k, k, k, k, k]; scene.step = k; scene.n = 0; scene.used = []; scene.deal(); const w = scene.p.word; playWord(k ? 1 : 0, bad); if (k ? me.wordLog[w] !== '0' : w in me.wordLog) bad.push(`word log at step ${k}: ${JSON.stringify(me.wordLog)}`); }
  for (const [a, want] of [[[2, true, 3, '0000000'], 'knows'], [[0, false, 1, '1'], 'off'], [[0, true, 0, ''], 'later'], [[0, true, 1, ''], 'working'], [[0, true, 1, '00'], 'working'], [[0, true, 1, '100010'], 'hand'], [[1, true, 1, '000111'], 'getting'], [[1, true, 1, '0101'], 'working']]) if (howStep(...a) !== want) bad.push(`${a} reads ${howStep(...a)}, not ${want}`);
  for (const [a, want] of [[undefined, 'later'], ['1', 'working'], ['0', 'working'], ['11', 'knows'], ['0011', 'knows'], ['00', 'hand'], ['0110', 'hand'], ['1110', 'working']]) if (howWord(a) !== want) bad.push(`word ${a} reads ${howWord(a)}`);
  for (let i = 0; i < 15; i++) jot(me.mathLog, 1, i % 2); if (me.mathLog[1].length !== 10) bad.push('log grows'); if (MATH_STEPS.length !== 12 || SPELL_STEPS.length !== 8 || OWN().some(w => !SPELL.some(S => S.words.includes(w) || S.last === w))) bad.push('names');
  go('progress'); for (const i of [0, 1, 0]) { const b = scene.chips()[i]; tap(b.x, b.y); adv(.2); inside(bad, 'progress'); }
});
window.playPaper = restoring(bad => {
  me.prizeDay = 0; me.prize = false; me.star = true; go('math'); adv(1); put.math(scene); adv(2.5); if (!prizeUp() || buttons().some(b => b.id === 'main')) bad.push('no card'); adv(8); if (prizeUp() || !me.prize) bad.push('card stays'); if (!pressId('main')) bad.push('MORE does not come back'); put.math(scene); adv(5); if (prizeUp()) bad.push('a second one the same day');
  me.prizeDay = 0; go('street'); adv(1); put.street(scene); scene.total = 5; adv(5); if (prizeUp()) bad.push('a short trip earned one');
  const pen0 = c, look = T; go('paper'); if (c !== pen0 || T !== look || me.prize || sheet.hidden) bad.push('the pen was not put back'); for (const k of ['star', 'truck']) { scene.press(k); if (scene.kind !== k || c !== pen0) bad.push('kind ' + k); } if (window.prints != null) { const n = window.prints; scene.press('print'); if (window.prints !== n + 1) bad.push('does not print'); }
  scene.press('back'); if (sceneName !== 'grown' || !sheet.hidden) bad.push('back'); me.star = false; go('paper'); if (!part('star').hidden) bad.push('Star is offered when she is off'); adv(181); if (sceneName !== 'town' || !sheet.hidden) bad.push('left open');
});
window.checkFixes = () => {          // what the review of version 2 found, so it stays fixed
  const bad = [], s = scenes.math, deal = k => { go('math'); me.know.fill(0); s.plan = [k, k, k, k, k]; s.step = k; s.deal(); s.layout(); }; me.voice = false;
  deal(0); if (!s.bags.some(b => b.t < 1)) bad.push('counting bags do not fly in');
  deal(5); const p = s.p, want = p.n / p.k, can = j => tap(s.cans[j].x, s.base - 40);
  for (let i = 0; i < p.n; i++) { can(0); adv(.1); } adv(3); if (s.ph !== 'do' || s.inside(0).length !== want) bad.push('uneven share did not bounce');
  for (let i = 0; i < 5; i++) { can(0); adv(.1); } if (s.inside(0).length !== want || !s.wave) bad.push('a full can took more');
  for (let g = 0; g < 30 && s.ph === 'do'; g++) { can(s.cans.findIndex((_, j) => s.inside(j).length < want)); adv(.2); } adv(3); if (s.ph !== 'ask') bad.push('share never asked: ' + s.ph);
  const wrong = () => { const b = s.cardBox(s.cards.findIndex(v => v !== p.ans)); tap(b.x, b.y); for (let g = 0; g < 300 && (s.ph !== 'ask' || s.t < .4); g++) adv(.1); };
  wrong(); if (s.tell) bad.push('one wrong card gives the answer away'); wrong(); if (!s.tell) bad.push('two wrong cards should show the answer');
  for (const k of [4, 5, 9]) { deal(k); for (let g = 0; g < 20 && s.p.k < 2; g++) s.deal(); adv(.3); const n = s.loose.length; tap(Star.box.x, Star.box.y); if (s.loose.length !== n || Star.joy <= 0) bad.push('petting moved a bag, step ' + k); Star.joy = 0; }
  for (const n of Object.keys(PLACES)) { scenes.town.last = n; go('town'); adv(.2); const q = spot(n); tap(q.x, q.y); if (scenes.town.to?.name !== n) bad.push('middle of ' + n + ' does not go'); for (const dy of [-92, -76, -60, 40]) { go('town'); adv(.2); tap(q.x, q.y + dy * q.s * .98); if (scenes.town.to?.name !== n) bad.push(`${n} at ${dy} goes to ${scenes.town.to?.name}`); } go('town'); adv(.2); Star.joy = 0; tap(Star.box.x, Star.box.y); if (scenes.town.to || !Star.joy) bad.push('cannot pet at ' + n); }
  for (const n in scenes) for (const k of ['enter', 'layout', 'buttons', 'draw', 'over', 'hint', 'down', 'move', 'up', 'cancel', 'onLeave']) if (scenes[n][k] !== undefined && typeof scenes[n][k] !== 'function') bad.push(`${n}.${k} was overwritten`);
  for (const n of Object.keys(PLACES)) { go(n); adv(3); tap(HOME.x, HOME.y); if (sceneName !== 'town') { bad.push('HOME does not leave ' + n); scene = null; go('town'); } }
  scenes.town.hold = .5; go('park'); go('town'); if (scenes.town.hold) bad.push('gear still held');
  return bad;
};
window.poke = (n = 2000) => {        // random touches everywhere, several fingers, turning the tablet
  const errs = [], names = ['town', 'street', 'park', 'sort', 'garage', 'dump', 'math', 'spell', 'hunt', 'night', 'gate', 'grown', 'huntset', 'dusk', 'playset', 'progress', 'paper'], sizes = [[1024, 768], [768, 1024], [390, 760], [844, 390]];
  const real = [innerWidth, innerHeight], size = (w, h) => { Object.defineProperty(window, 'innerWidth', {value: w, configurable: true}); Object.defineProperty(window, 'innerHeight', {value: h, configurable: true}); fit(); };
  for (let i = 0; i < n; i++) try {
    if (i % 120 === 0) go(names[(i / 120 | 0) % names.length]); if (i % 97 === 0) size(...sizes[Math.random() * 4 | 0]);
    const id = 1 + (Math.random() * 3 | 0), t = ['pointerdown', 'pointerdown', 'pointermove', 'pointermove', 'pointerup', 'pointerup', 'pointercancel'][Math.random() * 7 | 0];
    cv.dispatchEvent(new PointerEvent(t, {pointerId: id, clientX: Math.random() * innerWidth, clientY: Math.random() * innerHeight})); adv(Math.random() < .1 ? 1 : .05);
  } catch (e) { errs.push(sceneName + ': ' + e.message); if (errs.length > 5) break; }
  size(...real); return errs;
};
window.addEventListener('error', e => (window.caught = window.caught || []).push(e.message));
// The trash at the dump: it should heap up, be pushed in and fall, and never fly about, on slow screens and fast ones.
window.checkDump = () => {
  const bad = [], s = scenes.dump;
  for (const hz of [20, 60, 120]) {
    go('dump'); const landed = new Set(), was = new Map(); let right = true, t = 0, up = 0, high = 0;
    const tick = () => { step(1 / hz); for (const b of s.bits) { if (was.has(b) && b.y < s.base) up = Math.max(up, (was.get(b) - b.y) * hz); was.set(b, b.y); if (b.y > s.base - 40) landed.add(b); if (landed.has(b)) high = Math.max(high, s.base - b.y); if (!isFinite(b.x + b.y + b.a)) bad.push(`lost a piece at ${hz}`); } };
    const wait = n => { for (let i = 0; i < n * hz; i++) tick(); };
    wait(2); s.call(); wait(12); const at = s.bits.map(b => [b, b.x, b.y]); wait(1);
    const moved = Math.max(...at.filter(([b]) => s.bits.includes(b) && b.y < s.base).map(([b, x, y]) => Math.hypot(b.x - x, b.y - y))); if (moved > 12) bad.push(`a heap left alone moved ${moved.toFixed()} at ${hz}`);
    for (; !s.full && t < 90; t += 1 / hz) { if (!s.tr && s.bits.length < 4) s.call(); s.goal = {id: 1, x: right ? V.w : 0}; if (right ? s.dz.x > s.stopX - 8 : s.dz.x < 74) right = !right; tick(); }
    if (!s.full) bad.push(`not full after 90 seconds at ${hz}`); s.goal = null; wait(2);
    if (up > 450) bad.push(`trash shot up at ${up.toFixed()} at ${hz}`); if (high > 200) bad.push(`trash flew ${high.toFixed()} high at ${hz}`);
  }
  return bad;
};
