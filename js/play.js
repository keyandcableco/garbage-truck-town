'use strict';
// PLAY TIME: a grown-up can pick a length in the menu. Nothing on screen ever counts down. When the time is up
// he finishes the round he is on, the truck drives home at dusk, and it sleeps for an hour. After that, or once
// a grown-up wakes it (gear, birth year), the sun button is back. An hour without playing also starts the time afresh.
// This file also notices when a round has ended, for the story (story.js) and the coloring page (print.js).

const REST = 3600e3;             // an hour: how long the truck sleeps, and how long a break starts the time over
const today = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const resting = () => { const left = me.playRest - Date.now(); return me.playMins > 0 && left > 0 && left <= REST; };
const timeUp = () => me.playMins > 0 && me.playUsed >= me.playMins * 60 && Date.now() - me.playLast < REST;
function startRest() { me.playRest = Date.now() + REST; me.playUsed = 0; save(); }
function wakeTruck() { me.playRest = me.playUsed = 0; }

// ---------- when a round is over in each place (the garage has no rounds: anything fixed up counts)
const ENDS = {
  street: s => s.mode === 'end', park: s => s.done, sort: s => s.done, dump: s => s.full, garage: s => s.hop > 0 || s.clean > 0,
  math: s => s.ph === 'end', spell: s => s.ph === 'end', hunt: s => s.ph === 'end',
};
const over = {at: '', t: 0};     // where a round has just ended, and how long ago
const lastRound = () => over.at === sceneName && (timeUp() || prizeUp());         // then no MORE button
function roundEnds(dt) {
  if (!ENDS[sceneName]?.(scene)) { over.at = ''; prizeCard(0); return; }
  if (over.at !== sceneName) { over.at = sceneName; over.t = 0; storyDid(sceneName); }
  over.t += dt; prizeCard(dt);
}

let calm = 0, quiet = 0, unsaved = 0;
function playClock(dt) {
  const inTown = sceneName === 'town'; if (!me.playMins || !inTown && !ENDS[sceneName]) { calm = 0; return; }
  if (idle < 60 || sceneName === 'hunt') {        // a tablet left lying there isn't playing, but someone off hunting is
    const now = Date.now(), gap = now - me.playLast; if (gap > REST || gap < 0) me.playUsed = 0;
    me.playLast = now; me.playUsed += dt; if ((unsaved += dt) > 10) { unsaved = 0; save(); }
  }
  if (!timeUp()) { calm = 0; return; }
  // never in the middle of anything: on the map, after a round, or when the garage has gone quiet
  const ready = inTown ? !scene.to && !scene.hold : sceneName === 'garage' ? idle > 5 : over.at && over.t > 3.5 && !prizeUp();
  calm = ready ? calm + dt : 0; quiet = talking() ? 0 : quiet + dt;
  if (calm > 1.5 && quiet > .8 || calm > 12) go('dusk');
}

// ---------- the drive home
scenes.dusk = {
  enter() { this.t = 0; this.pet = 0; say('wrapup'); },
  down(p) { if (!petAt(p)) burst(p.x, p.y, 4); },
  draw(dt) {
    this.t += dt; const t = this.t, y = V.h * .76, s = V.tall ? .95 : 1.1, k = seg(t, 5.5, 8), x = lerp(-200 * s, V.w * .56, seg(t, 0, 3)) + k * V.w, far = t * 130;
    c.fillStyle = grad(0, y, '#4a4a92', '#ffb27a'); c.fillRect(0, 0, V.w, V.h); circ(V.w * .76, y - 60 + t * 5, 62, '#ffd98a');
    for (let i = 0; i < 24; i++) { c.globalAlpha = clamp(t / 6) * (.4 + .5 * Math.abs(Math.sin(T * .7 + i))); circ(hash(i) * V.w, hash(i + 70) * V.h * .4, 1.4 + i % 3, '#fff'); } c.globalAlpha = 1;
    hills(y - 60, '#7a5f97', 80, far * .15, 170); hills(y - 44, '#5a5384', 46, far * .3 + 300, 120); c.fillStyle = '#4c6b5a'; c.fillRect(0, y - 54, V.w, 40);
    for (let i = 0; i < 4; i++) { const w = V.w + 460, hx = ((i * w / 4 - far) % w + w) % w - 230; house(hx, y - 36, .8, i, null, true); }
    c.fillStyle = '#464a63'; c.fillRect(0, y - 26, V.w, 60); for (let i = -1; i < V.w / 90 + 1; i++) rr(i * 90 - far % 90 + 20, y + 6, 48, 6, 3, '#e8b93a'); c.fillStyle = grad(y + 34, V.h, '#4c6b5a', '#33503f'); c.fillRect(0, y + 34, V.w, V.h);
    motor(k < 1 ? .4 : 0); this.pet += dt * 130; truck(x, y + 12, s, {roll: (x + far) / 28, bob: Math.abs(Math.sin(T * 9)) * 2, lights: true, mud: me.mud});
    cat(x - 235 * s, y + 40, .95, {pose: 'walk', step: this.pet, look: .5});
    text('what a great day!', V.w / 2, V.tall ? 150 : 84, 50, '#ffe9a0', {font: BOOK, max: V.w * .8});
    if (t > 8 && !talking() || t > 14) go('night');
  },
};

// ---------- the grown-ups' page for it
const clock = ms => new Date(ms).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
scenes.playset = {
  enter() { this.idle = 0; },
  chips() {
    const W = Math.min(V.w - 28, 620), x0 = V.w / 2 - W / 2, w = W / 5, out = [0, 5, 10, 15, 20].map((m, i) => ({t: m ? `${m} min` : 'Off', on: me.playMins === m, x: x0 + w * (i + .5), y: 132, w: w - 8, h: 52, size: 22, set: () => { me.playMins = m; wakeTruck(); }}));
    if (me.playMins) out.push({t: resting() ? 'Wake the truck now' : 'Start the time over', on: resting(), x: V.w / 2, y: 428, w: Math.min(W, 320), h: 54, size: 23, set: () => { const was = resting(); wakeTruck(); if (was) { save(); go('town'); } }});
    out.push({t: '‹ Back to settings', x: V.w / 2, y: V.h - 34, w: 260, h: 40, size: 19, set: () => go('grown')});
    return out;
  },
  down(p) { this.idle = 0; const b = tapped(p, this.chips()); if (!b) return; b.set(); save(); sfx.tap(); },
  draw(dt) {
    if ((this.idle += dt) > 90) { go('town'); return; }
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h); plain('Play time', V.w / 2, 50, 32, INK, {max: V.w - 200}); this.chips().forEach(chip);
    const left = Math.ceil(me.playMins - me.playUsed / 60), fresh = Date.now() - me.playLast > REST;
    const now = !me.playMins ? 'He can play as long as he likes.' : resting() ? `The truck is asleep until ${clock(me.playRest)}.` : left > 0 || fresh ? `About ${fresh ? me.playMins : left} minute${(fresh ? me.playMins : left) === 1 ? '' : 's'} left.` : 'Time is up. He is finishing his round.';
    plain(now, V.w / 2, 206, 24, INK, {max: V.w - 28});
    ['He never sees a clock, and he always finishes the round he is on.', 'Then the truck drives home to bed and sleeps for an hour.', 'To wake it sooner, hold the gear on the bedtime screen', 'and come back to this page.'].forEach((q, i) => plain(q, V.w / 2, 260 + i * 32, 20, '#56617a', {max: V.w - 28}));
  },
};
