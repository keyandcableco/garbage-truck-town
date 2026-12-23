'use strict';
// THE COLORING PAGE: once a day, after a full round, he earns one. A grown-up prints or saves it from the menu.
// It is his own truck or Star, drawn by the same code as the game but with a pen that leaves only outlines.

function linePen(g, lw) {        // stands in for the canvas: fills come out white with a black edge, shadows not at all
  let size = 0; const K = '#1a1a1a';
  const scale = () => { const m = g.getTransform?.(); return m && Math.hypot(m.a, m.b) || 1; };
  const faint = s => typeof s !== 'string' || g.globalAlpha < .5 || /^rgba/.test(s) && parseFloat(s.split(',')[3]) < .55;
  const dark = s => /^#/.test(s) && [1, 3, 5].every(i => parseInt(s.slice(i, i + 2), 16) < 100);
  const own = {
    beginPath() { size = 0; g.beginPath(); },
    arc(...a) { size = Math.max(size, a[2]); g.arc(...a); }, ellipse(...a) { size = Math.max(size, a[2], a[3]); g.ellipse(...a); },
    lineTo(...a) { size = 99; g.lineTo(...a); }, roundRect(...a) { size = Math.max(size, a[2], a[3]); g.roundRect(...a); },
    bezierCurveTo(...a) { size = 99; g.bezierCurveTo(...a); }, quadraticCurveTo(...a) { size = 99; g.quadraticCurveTo(...a); },
    fill() {
      const f = g.fillStyle; if (faint(f)) return; g.save();
      if (dark(f) && size < 6) { g.fillStyle = K; g.fill(); }                    // eyes stay black
      else { g.fillStyle = '#fff'; g.fill(); g.setLineDash([]); g.strokeStyle = K; g.lineWidth = lw / scale(); g.lineJoin = 'round'; g.stroke(); }
      g.restore();
    },
    stroke() {
      const w = g.lineWidth, one = lw / scale(), dash = g.getLineDash(); if (faint(g.strokeStyle)) return; g.save(); g.strokeStyle = K;
      if (dash.length) { g.setLineDash([one, dash[0] + dash[1] - one]); g.stroke(); }       // the rings on a tail
      else if (w < 5) { g.lineWidth = one; g.stroke(); }
      else { g.lineWidth = w + one; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(.1, w - one); g.stroke(); }
      g.restore();
    },
    fillText(...a) { g.save(); if (!dark(g.fillStyle)) { g.strokeStyle = K; g.lineWidth = lw * 2 / scale(); g.lineJoin = 'round'; g.strokeText(...a); g.fillStyle = '#fff'; } else g.fillStyle = K; g.fillText(...a); g.restore(); },
  };
  return new Proxy(g, {get: (o, k) => own[k] || (typeof o[k] === 'function' ? o[k].bind(o) : o[k]), set: (o, k, v) => { o[k] = v; return true; }});
}
function inLines(g, lw, f) {     // runs some drawing with that pen, and leaves everything as it was
  const keep = [c, T, Star.joy, Star.box, me.letters]; c = linePen(g, lw); T = 1; Star.joy = 0; me.letters = 'mix';
  try { f(); } finally { [c, T, Star.joy, Star.box, me.letters] = keep; }
}

const PAGE = {w: 850, h: 1100};  // a letter page, upright; it fits A4 too
function coloringPage(kind) {
  const p = document.createElement('canvas'), g = p.getContext('2d'); p.width = PAGE.w * 2; p.height = PAGE.h * 2;
  g.fillStyle = '#fff'; g.fillRect(0, 0, p.width, p.height); g.scale(2, 2);
  inLines(g, 5, () => {
    const sun = (x, y, r) => { for (let i = 0; i < 10; i++) { const a = i * TAU / 10; line([[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], INK, 4); } circ(x, y, r, '#ffd23f'); };
    const puff = (x, y, s) => { c.beginPath(); c.moveTo(x - 60 * s, y + 22 * s); c.bezierCurveTo(x - 95 * s, y + 10 * s, x - 70 * s, y - 28 * s, x - 38 * s, y - 14 * s); c.bezierCurveTo(x - 30 * s, y - 50 * s, x + 18 * s, y - 50 * s, x + 24 * s, y - 16 * s); c.bezierCurveTo(x + 60 * s, y - 30 * s, x + 85 * s, y + 12 * s, x + 52 * s, y + 22 * s); c.closePath(); c.fillStyle = '#fff'; c.fill(); };
    roadSign(kind === 'star' ? 'STAR THE CAT' : `${NAME}'S TRUCK`, 425, 92, 560, 96);
    if (kind === 'star') {
      sun(735, 245, 42); puff(150, 260, 1.1); cat(455, 900, 8.6, {shadow: false}); line([[40, 900], [250, 900]], INK, 4); line([[640, 900], [810, 900]], INK, 4);
      for (const [x, y, s] of [[90, 970, 2.6], [215, 1000, 2.1], [650, 995, 2.2], [765, 965, 2.7]]) flower(x, y, s, '#ff7fb0');
    } else {
      sun(745, 225, 34); puff(150, 235, .95); puff(430, 215, .7);
      line([[30, 700], [820, 700]], INK, 4); for (let i = 0; i < 6; i++) rr(48 + i * 132, 722, 84, 13, 6, '#ffd23f'); line([[30, 758], [820, 758]], INK, 4);
      truck(425, 696, 2.12, {number: me.number});
      tree(700, 1000, 1.75); curbCan(me.star ? 415 : 300, 1000, 2.35, {full: true, color: '#2f7fe0'}); if (me.star) cat(190, 1000, 2.9, {shadow: false}); for (const [x, s] of [[70, 1.7], [545, 1.9], [800, 1.6]]) flower(x, 1003, s, '#ff7fb0');
    }
  });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1a1a'; g.font = `700 23px ${BOOK}`; g.fillText(kind === 'star' ? 'Color her, cut her out, and make her a cozy box to nap in!' : 'Color it, cut it out, and tape it to a box to drive it around!', kind === 'star' ? 425 : 448, 1062, 740);
  if (kind !== 'star') { g.fillStyle = PAINTS[me.paint] || PAINTS.orange; g.beginPath(); g.moveTo(34, 1062); g.lineTo(52, 1052); g.lineTo(78, 1052); g.lineTo(78, 1072); g.lineTo(52, 1072); g.closePath(); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2.5; g.stroke(); }       // a crayon in his own color
  return p;
}

// ---------- telling him about it
let card = null;                 // {t, said}: the picture he has just earned
const prizeUp = () => !!card;
function prizeCard(dt) {
  if (!dt) { card = null; return; }
  if (!card) {
    if (over.t < 1.8 || over.t > 6 || me.prizeDay === today() || over.at === 'garage' || over.at === 'street' && scene.total < 10) return;
    card = {t: 0, said: false}; me.prize = true; me.prizeDay = today(); save(); sfx.chime();
  }
  card.t += dt; if (!card.said && (card.t > .6 && !talking() || card.t > 8)) { card.said = true; card.end = card.t + 3.4; say('prize'); }
  if (card.said && card.t > card.end && !(talking() && card.t < card.end + 4)) { card = null; return; }
  const k = ease(clamp(card.t * 2.5)), s = Math.min(1.15, V.w / 420), w = 330 * s, h = 262 * s;
  c.save(); c.translate(V.w / 2, V.h * .46 + (1 - k) * 60); c.globalAlpha = k; c.rotate(Math.sin(T * 1.5) * .02 - .03); rr(-w / 2 + 6, -h / 2 + 9, w, h, 6, '#0003'); rr(-w / 2, -h / 2, w, h, 6, '#fff');
  c.globalAlpha = 1; inLines(c, 2.4 * V.px, () => { c.globalAlpha = 1; truck(0, 62 * s, .84 * s); }); text('COLORING PAGE!', 0, h / 2 - 28 * s, 30 * s, INK, {max: w - 30}); c.restore();
}

// ---------- the grown-ups' page: a plain web page over the canvas, since printing and sharing need a real button
const sheet = document.getElementById('paper'), part = k => sheet.querySelector(`[data-k="${k}"]`);
let pngFile = null;              // the page as a PNG file, ready before anyone presses anything
scenes.paper = {
  enter() { this.t = 0; me.prize = false; save(); this.kind = 'truck'; sheet.hidden = false; document.body.classList.add('paper'); this.show(); },
  onLeave() { sheet.hidden = true; document.body.classList.remove('paper'); },
  show() {
    const kind = this.kind, name = kind === 'star' ? 'star-the-cat.png' : 'garbage-truck.png'; pngFile = null; part('save').disabled = part('print').disabled = true;
    for (const k of ['truck', 'star']) { part(k).setAttribute('aria-pressed', String(k === kind)); part(k).hidden = !me.star; }
    coloringPage(kind).toBlob(b => {
      if (!b || kind !== this.kind) return; const img = part('img'), old = img.src; pngFile = new File([b], name, {type: 'image/png'});
      img.onload = () => { part('save').disabled = part('print').disabled = false; }; img.src = URL.createObjectURL(b); img.alt = `Coloring page: ${kind === 'star' ? 'Star the cat' : 'his truck'}`; if (/^blob/.test(old)) URL.revokeObjectURL(old);
      part('save').textContent = this.shares() ? 'Save or send' : 'Save picture';
    }, 'image/png');
  },
  shares() { try { return matchMedia('(pointer: coarse)').matches && !!pngFile && navigator.canShare?.({files: [pngFile]}) === true; } catch { return false; } },
  press(k) {
    this.t = 0;
    if (k === 'truck' || k === 'star') { if (k !== this.kind) { this.kind = k; this.show(); } }
    else if (k === 'back') go('grown');
    else if (k === 'print') window.print();
    else if (k === 'save' && pngFile) { if (this.shares()) navigator.share({files: [pngFile]}).catch(e => { if (e.name !== 'AbortError') this.download(); }); else this.download(); }
  },
  download() { const a = document.createElement('a'); a.href = part('img').src; a.download = pngFile.name; a.click(); },
  draw(dt) { c.fillStyle = '#e9ecef'; c.fillRect(0, 0, V.w, V.h); if ((this.t += dt) > 180) go('town'); },
};
sheet.addEventListener('click', e => { const k = e.target.closest?.('button')?.dataset.k; if (k && sceneName === 'paper') scenes.paper.press(k); });
