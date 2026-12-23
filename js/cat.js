'use strict';
// Star, a grey-brown tabby with green eyes. She follows along, never asks for anything, and purrs when petted.
// Origin is on the ground under her middle. Sitting, she is about 72 tall and faces right.

const FUR = '#94897b', DARK = '#4a433c', PALE = '#cfc4b3', CREAM = '#f7f1e6', NOSE = '#b8604e';
const Star = {joy: 0, box: null};         // joy: a moment of happiness after a pet; box: where she was drawn last

function catHead(x, y, look, shut) {
  c.save(); c.translate(x, y);
  for (const k of [-1, 1]) { poly([[k * 16, -4], [k * 15, -25], [k * 3, -14]], FUR, FUR, 2); poly([[k * 13, -9], [k * 13, -19], [k * 6, -13]], '#d9a294'); }
  oval(0, 0, 19, 16.5, FUR);
  for (const k of [-1, 0, 1]) line([[k * 5, -15], [k * 4, -8]], DARK, 2.6);                      // the M on her forehead
  line([[-9, -11], [-5, -8]], DARK, 2); line([[9, -11], [5, -8]], DARK, 2);
  for (const k of [-1, 1]) { line([[k * 18, 0], [k * 12.5, 1.5]], DARK, 2.2); line([[k * 17, 5], [k * 12, 5]], DARK, 2.2); }
  oval(-4.5, 7, 6.5, 5.5, CREAM); oval(4.5, 7, 6.5, 5.5, CREAM); oval(0, 11, 6, 4, CREAM);
  for (const k of [-1, 1]) {
    if (shut) { c.beginPath(); c.arc(k * 7.5, -1.5, 4, .15, 3); c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); }
    else { oval(k * 7.5, -1.5, 5, 5.4, INK); oval(k * 7.5, -1.5, 4.2, 4.6, '#a3cf6d'); oval(k * 7.5 + look * 1.4, -1.5, 1.9, 3.8, INK); circ(k * 7.5 + look + 1.2, -3.4, 1.1, '#fff'); }
    for (const q of [0, 1]) line([[k * 9, 7 + q * 2.5], [k * 24, 4 + q * 6]], '#ffffffcc', 1.2);
  }
  poly([[-3, 3], [3, 3], [0, 6]], NOSE, NOSE, 1.5); line([[0, 6], [0, 8.5]], '#8d5a4c', 1.5);
  c.beginPath(); c.arc(-2.6, 8, 2.6, 0, 2.6); c.moveTo(5.2, 8); c.arc(2.6, 8, 2.6, 0, 2.8); c.strokeStyle = '#8d5a4c'; c.lineWidth = 1.5; c.stroke();
  c.restore();
}
function catTail(pts, w = 8) {
  const curve = () => { c.beginPath(); c.moveTo(...pts[0]); c.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); };
  c.lineCap = 'round'; curve(); c.strokeStyle = FUR; c.lineWidth = w; c.stroke();
  c.lineCap = 'butt'; c.setLineDash([4, 6]); curve(); c.strokeStyle = DARK; c.lineWidth = w; c.stroke(); c.setLineDash([]);
  circ(...pts[3], w / 2, DARK);
}
// pose: sit, walk, sleep or pat. step: how far she has walked. look: -1 to 1, where her eyes go.
function cat(x, y, s, {pose = 'sit', dir = 1, step = 0, look = 0, shadow = true} = {}) {
  if (!me.star) return;
  Star.box = {x, y: y - 32 * s, r: Math.max(44, 42 * s), name: sceneName};
  const joy = Star.joy, shut = joy > 0 || pose === 'sleep' || T % 4.3 < .13, hop = joy > .7 ? Math.sin((1.4 - joy) / .7 * Math.PI) * 14 : 0;
  c.save(); c.translate(x, y); if (shadow) oval(0, 0, (pose === 'sit' || pose === 'pat' ? 22 : 32) * s, 5 * s, '#0002');
  c.scale(s * dir, s); c.translate(0, -hop);
  if (pose === 'sleep' && joy <= 0) {
    c.scale(1, 1 + Math.sin(T * 1.6) * .025);
    oval(-2, -14, 31, 15, FUR); for (const k of [-20, -10, 0]) line([[k, -27], [k - 4, -15]], DARK, 3.4);
    c.save(); c.translate(17, -13); c.rotate(.22); c.scale(.92, .92); catHead(0, 0, 0, true); c.restore();
    catTail([[-28, -8], [-24, 5], [2, 1], [18, -3]], 9);
  } else if (pose === 'walk') {
    const q = step / 9, up = Math.abs(Math.sin(q)) * 1.5;
    for (const [lx, o] of [[-17, 0], [15, Math.PI]]) line([[lx, -18], [lx + Math.sin(q + o + 1) * 8, -3]], shade(FUR, -.2), 7);
    c.translate(0, -up); catTail([[-25, -30], [-44, -32], [-36, -58], [-46, -64 + Math.sin(T * 5) * 3]]);
    oval(0, -26, 28, 13, FUR); oval(2, -19, 20, 6, PALE); for (const k of [-18, -9, 0, 9]) line([[k, -38], [k - 2, -26]], DARK, 3.4);
    c.translate(0, up); for (const [lx, o] of [[-13, Math.PI], [19, 0]]) { const fx = lx + Math.sin(q + o + 1) * 8; line([[lx, -18], [fx, -3]], FUR, 7); oval(fx + 2, -2, 5, 3, CREAM); }
    c.translate(0, -up); catHead(31, -40, look * dir || .5, shut);
  } else {
    const sway = Math.sin(T * 1.8) * (joy > 0 ? 10 : 4);
    catTail([[-12, -6], [-34, -2], [-38, -22], [-30 + sway * .4, -38 + sway * .3]]);
    c.beginPath(); c.moveTo(-3, -50); c.bezierCurveTo(-24, -34, -26, 0, -12, 0); c.lineTo(14, 0); c.bezierCurveTo(20, -14, 18, -38, 11, -50); c.closePath(); c.fillStyle = FUR; c.fill();
    for (const [a, b] of [[-14, -34], [-18, -24], [-20, -14]]) line([[a, b], [a + 12, b + 3]], DARK, 3.2);
    oval(9, -32, 7, 12, PALE); rr(1, -22, 7, 22, 3, FUR); oval(5, -2, 6, 3.4, CREAM);
    if (pose === 'pat') { const p = Math.sin(T * 9) * 5; line([[13, -22], [27, -26 + p]], FUR, 7); circ(29, -26 + p, 4.4, CREAM); } else { rr(10, -22, 7, 22, 3, FUR); oval(14, -2, 6, 3.4, CREAM); }
    line([[2, -14], [7, -14]], DARK, 2.4); line([[11, -14], [16, -14]], DARK, 2.4);
    c.save(); c.translate(5, -56); c.rotate(joy > 0 ? Math.sin(T * 8) * .08 : look * dir * .05); catHead(0, 0, clamp(look * dir, -1, 1), shut); c.restore();
  }
  c.restore();
}
function petAt(p) {               // true if this touch was on her
  const b = Star.box; if (!me.star || !b || b.name !== sceneName || Math.hypot(p.x - b.x, p.y - b.y) > b.r) return false;
  if (Star.joy < .4) { Star.joy = 1.4; if (Math.random() < .5) sfx.meow(); else sfx.purr(); if (Math.random() < .3) sayIfQuiet('histar'); }
  burst(b.x, b.y - 24, 5, {v: 90, vy: -60, g: -20, colors: ['#ff7fb0', '#ff5c8a', '#ffd23f']}); return true;
}
// Keeps her walking after something. at: {x, y}; returns the pose to draw her in.
function follow(o, x, y, speed, dt) {
  const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); o.step = o.step || 0; o.dir = o.dir || 1;
  if (d < (o.moving ? 3 : 26)) { o.moving = false; return 'sit'; }
  o.moving = true; const v = Math.min(d, speed * dt); o.x += dx / d * v; o.y += dy / d * v; o.step += v; if (Math.abs(dx) > 4) o.dir = Math.sign(dx);
  return 'walk';
}
