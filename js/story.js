'use strict';
// THE STORY: Star's day around town. Back on the map, a sentence or two gives him a reason to visit the next place,
// and a paw marks it. Each part is told once; a tap on the sign at the top tells it again. He can go anywhere he
// likes, and whatever he does there counts. When all eight are done the moon glows, and the next day has new lines.
// The words are in tools/make-voice.py: story_PLACE1 and 2 for odd and even days, with _ at the end when Star is off.

const STORY = ['street', 'park', 'sort', 'dump', 'math', 'hunt', 'spell', 'garage'];       // in the order of me.storyDone
let told = '', tale = null;      // the part told last, and the one on screen now
const storyStop = () => STORY.find((_, i) => !me.storyDone[i]);
const dayOver = () => !storyStop();
const storyKey = () => { const n = storyStop(); return `story_${n ? n + (me.storyDay % 2 + 1) : 'end'}${me.star ? '' : '_'}`; };
function storyDid(n) { const i = STORY.indexOf(n); if (i >= 0 && !me.storyDone[i]) { me.storyDone[i] = true; save(); } }
function newDay() { if (dayOver()) { me.storyDay++; me.storyDone.fill(false); told = ''; save(); } }
function tell() {                // the line to say on the way in, if there is a new one
  tale = null; const n = storyStop() || 'end'; if (told === n) return [];
  told = n; tale = {key: storyKey(), t: 0}; return [tale.key];
}
function retell() { sfx.tap(); tale = {key: storyKey(), t: 0}; say(tale.key); }
function wrapped(s, max) {       // breaks a sentence into lines, in the font already set
  const out = ['']; for (const w of s.split(' ')) { const n = out.length - 1, q = out[n] ? out[n] + ' ' + w : w; if (c.measureText(q).width > max && out[n]) out.push(w); else out[n] = q; } return out;
}
function caption(dt, going) {    // the words, up where the sign is, for a while or until he sets off
  if (!tale) return false; tale.t += dt; if (going || tale.t > 12) { tale = null; return false; }
  let s = VOICE.words[tale.key] || ''; if (me.letters === 'caps') s = s.toUpperCase();
  const w = V.tall ? V.w - 160 : Math.min(620, V.w - 200), h = V.tall ? clamp(spot('street').y - 118 * spot('street').s - 12, 66, 96) : 84, x = V.tall ? V.w / 2 - 10 : V.w / 2, y = 6, k = seg(tale.t, 0, .3);
  let z = 28, L; do { z--; c.font = `700 ${z}px ${BOOK}`; L = wrapped(s, w - 28); } while (L.length * z * 1.16 > h - 10 && z > 11);
  c.globalAlpha = k; rr(x - w / 2, y + 4, w, h, 16, '#0002'); rr(x - w / 2, y, w, h, 16, '#fff'); L.forEach((q, i) => text(q, x, y + h / 2 + (i - (L.length - 1) / 2) * z * 1.16 + 1, z, INK, {font: BOOK, raw: true, max: w - 20})); c.globalAlpha = 1;
  return true;
}
function storyBadge(x, y) {      // a paw print, or a star when the cat is off
  c.save(); c.translate(x, y); c.scale(1 + Math.sin(T * 3) * .05, 1 + Math.sin(T * 3) * .05); circ(0, 2, 20, '#0002'); circ(0, 0, 20, '#ffd23f'); ring(0, 0, 20, '#fff', 3);
  if (me.star) { oval(0, 5, 8, 6.5, DARK); for (const [a, b] of [[-9, -2], [-3.5, -8], [3.5, -8], [9, -2]]) oval(a, b, 3, 3.8, DARK); } else star(0, 0, 13, '#fff');
  c.restore();
}
newDay();                        // a day that was finished before the game was closed
