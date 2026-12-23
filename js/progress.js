'use strict';
// PROGRESS, for the grown-ups: what he knows, what he is working on, and where he could use a hand.
// Plain words, no numbers to chase. It is worked out from the last few answers, and stays on this device.

const jot = (log, k, first) => { log[k] = ((log[k] || '') + (first ? 1 : 0)).slice(-10); };       // 1: right the first time
const MATH_STEPS = ['Counting to 5', 'Adding, up to 5', 'Taking away, up to 5', 'Add and take away to 10', 'Splitting a number in two', 'Sharing fairly', 'How many went in?', 'Adding past 10', 'Equal groups', 'Sharing with a ÷ sign', 'Finding the hidden start', 'A letter for a number'];
const SPELL_STEPS = ['Matching letters', 'First letters', 'Last letters', 'Three-letter words', 'Three letters, with extras', 'Four-letter words', 'Longer words', 'Big trash words'];
const HOW = {knows: ['✓ knows it', '#1f7a4d'], getting: ['getting it', '#2f6fb8'], working: ['working on it', '#6b5aa8'], hand: ['likes a hand', '#b5571a'], later: ['later on', '#7d8796'], off: ['switched off', '#7d8796']};
const firsts = (log, n) => [...log.slice(-n)].filter(q => q === '1').length;
function howStep(know, on, seen, log) {
  if (know >= 2) return 'knows'; if (!on) return 'off'; if (!seen && !log) return 'later';
  return log.length >= 6 && firsts(log, 6) <= 2 ? 'hand' : log.length >= 4 && firsts(log, 4) >= 3 ? 'getting' : 'working';
}
function howWord(log = '') { return !log ? 'later' : log.length > 1 && firsts(log, 2) === 2 ? 'knows' : log.length > 1 && firsts(log, 4) <= Math.min(4, log.length) / 2 && log.endsWith('0') ? 'hand' : 'working'; }
const OWN = () => [...new Set(SPELL.slice(OWN_WORDS).flatMap(S => [...S.words, S.last].filter(Boolean)))];
const dayName = n => n ? `${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[(n / 100 | 0) % 100 - 1] || ''} ${n % 100}` : '';

scenes.progress = {
  tab: 'math',
  enter() { this.idle = 0; },
  chips() {
    const t = (k, name, i) => ({t: name, on: this.tab === k, x: V.w / 2 + (i - .5) * 150, y: 100, w: 140, h: 42, size: 22, set: () => { this.tab = k; }});
    return [t('math', 'Math', 0), t('spell', 'Spelling', 1), {t: '‹ Back to settings', x: V.w / 2, y: V.h - 28, w: 260, h: 38, size: 19, set: () => go('grown')}];
  },
  down(p) { this.idle = 0; const b = tapped(p, this.chips()); if (b) { b.set(); sfx.tap(); } },
  rows() {
    const m = this.tab === 'math', [names, know, on, seen, log, day] = m ? [MATH_STEPS, me.know, me.on, me.seen, me.mathLog, me.mathDay] : [SPELL_STEPS, me.spellKnow, me.spellOn, me.spellSeen, me.spellLog, me.spellDay];
    return names.map((name, i) => ({name, how: howStep(know[i], on[i], seen[i], log[i]), day: know[i] >= 2 ? day[i] : 0}));
  },
  draw(dt) {
    if ((this.idle += dt) > 90) { go('town'); return; }
    const tall = V.w < 700, L = Math.max(14, V.w / 2 - 390), W = V.w - 2 * L, m = this.tab === 'math', cols = tall ? 1 : 2, R = this.rows(), n = Math.ceil(R.length / cols);
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h); plain('What he’s learning', V.w / 2, 50, 32, INK, {max: V.w - 200}); this.chips().forEach(chip);
    const newest = R.filter(r => r.day).sort((a, b) => b.day - a.day)[0];
    plain(newest ? `Newest: ${newest.name.toLowerCase()}, ${dayName(newest.day)}` : 'This fills in as he plays.', V.w / 2, 140, 18, '#56617a', {max: V.w - 28});
    const foot = V.h - 62, words = m ? [] : OWN(), wc = tall ? 5 : 9, wr = Math.ceil(words.length / wc), room = foot - 14 - 158, h = clamp(m ? room / n : (room - 34) / (n + wr), 24, m ? 50 : 38), w = W / cols;
    R.forEach((r, i) => {
      const x = L + (i / n | 0) * w, y = 158 + (i % n + .5) * h, [say_, col] = HOW[r.how], pw = tall ? 172 : 146; rr(x + 2, y - h / 2 + 2, w - 6, h - 4, 7, '#fff');
      plain(r.name, x + 12, y + 1, Math.min(20, h * .62), r.how === 'later' || r.how === 'off' ? '#7d8796' : INK, {align: 'left', max: w - pw - 26});
      rr(x + w - pw - 8, y - h / 2 + 5, pw, h - 10, 6, col); plain(say_ + (r.day ? ` · ${dayName(r.day)}` : ''), x + w - pw / 2 - 8, y + 1, Math.min(17, h * .55), '#fff', {max: pw - 12});
    });
    if (!m) {
      const top = 158 + n * h + 20; plain(tall ? 'Words' : 'Words he spells himself', L + 4, top, 18, '#56617a', {align: 'left', max: W * .5});
      let kx = L + W; for (const k of ['later', 'hand', 'working', 'knows']) { const q = {later: 'not yet', hand: 'likes a hand', working: 'working on it', knows: 'knows'}[k]; c.font = `700 14px ${BOOK}`; kx -= c.measureText(q).width + 4; plain(q, kx, top, 14, '#56617a', {align: 'left'}); kx -= 10; circ(kx, top - 1, 5, k === 'later' ? '#c3ccd6' : HOW[k][1]); kx -= 12; }
      words.forEach((q, i) => { const how = howWord(me.wordLog[q]), x = L + W / wc * (i % wc + .5), y = top + 14 + ((i / wc | 0) + .5) * h; rr(x - W / wc / 2 + 2, y - h / 2 + 2, W / wc - 4, h - 4, 6, how === 'later' ? '#fff' : HOW[how][1], how === 'later' ? '#c3ccd6' : null, 1.5); plain(q, x, y + 1, Math.min(18, h * .58), how === 'later' ? '#7d8796' : '#fff', {max: W / wc - 12}); });
    }
    plain('“Likes a hand” is a good one to try together with real things, like socks and spoons.', V.w / 2, foot, 16, '#56617a', {max: V.w - 28});
  },
};
