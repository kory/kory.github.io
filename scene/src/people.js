/* ---------- knock, and somebody answers ---------- */
const HOMES = [{top: K.TEAL, leg: K.DENIM, skin: K.SKINB, hair: K.INK}, {top: K.RED, leg: K.CREAM, skin: K.SKINA, hair: K.GREY, bun: 1, apron: 1}, {top: K.GOLD, leg: K.DENIM, skin: K.SKINC, hair: K.INK}, {top: K.PLUM, leg: K.INK, skin: K.SKINA, hair: K.BROWN, long: 1}, {top: K.MOSS, leg: K.TAN, skin: K.SKINA, hair: K.GREY}], VISIT = 8, ANSWERS = {};
function resident(o, f, walk, back, knock) {          // facing us, or seen from behind: f steps the feet, or waves when not walking; knock raises a hand
  const p = new Sprite(24, 28, 12, 25), k = (o.h || 21) / 21, up = walk ? [0, 1, 0, -1][f] : 0, wave = walk ? 0 : [0, 1, 2, 1][f];
  const tube = (a, b, c, d, r, s, m, q) => p.tube(a * k, b * k, c * k, d * k, r * k, s * k, m, q), ell = (x, y, a, b, ...m) => p.ell(x * k, y * k, a * k, b * k, ...m), box = (a, b, c, d, m, q) => p.box(a * k, b * k, c * k, d * k, m, q), put = (x, y, m, q) => p.put(x * k, y * k, m, q);
  for (const s of [-1, 1]) { const lift = up === s ? 1.6 : 0; tube(s * 1.5, -7, s * 1.6, -1 - lift, 1.3, 1.1, o.leg, 4 - (s > 0)); box(s * 1.6 - 1, -1 - lift, s * 1.6 + 1.6, 1 - lift, K.INK, 3); }
  if (o.long && !back) ell(0, -15, 3.4, 4, o.hair, 3); tube(0, -7.5, 0, -12, 2.5, 2.9, o.top, 4.8); if (o.coat) box(-3, -8, 3, -4, o.top, 4); if (o.apron) { box(-2, -10, 2, -5, K.SNOW, 5.6); box(-1, -12, 1, -10, K.SNOW, 5); }
  tube(-2.8, -12, -3.8, -8, 1, .9, o.top, 4); ell(-3.9, -7.2, .9, .9, o.skin, 5); if (knock) { tube(2.8, -12, 4.6, -14, 1, .9, o.top, 5); tube(4.6, -14, 3.6, -17 - f % 2, .9, .8, o.top, 5.4); ell(3.4, -18 - f % 2, 1.1, 1.1, o.skin, 6); } else if (walk) { tube(2.8, -12, 3.8, -8, 1, .9, o.top, 4); ell(3.9, -7.2, .9, .9, o.skin, 5); } else { tube(2.8, -12, 5, -13, 1, .9, o.top, 5); tube(5, -13, 5 + wave * .9, -17, .9, .8, o.top, 5.4); ell(5 + wave * 1.1, -17.8, 1.1, 1.1, o.skin, 6); }
  if (o.bag !== undefined) { if (back) { box(-2.6, -13, 2.6, -7.5, o.bag, 4.6); box(-1.6, -10, 1.6, -8, o.bag, 3); } else for (const s of [-1.8, 1.8]) tube(s, -13, s, -9, .5, .5, o.bag, 4); }
  ell(0, -16.4, 2.7, 2.9, o.skin, 5.2, 0, .5); ell(0, -18.6, 3, 1.7, o.hair, 4.4); if (back) ell(0, -17, 3, o.long ? 4.4 : 2.8, o.hair, 4); if (o.bun) ell(0, back ? -18.4 : -20.6, 1.4, 1.3, o.hair, 5); if (o.hat !== undefined) ell(0, -19, 3.3, 1.7, o.hat, 5);
  if (!back) { put(-1.4, -16.4, K.INK, 1); put(1, -16.4, K.INK, 1); box(-1, -15, 1, -14, K.RED, 5); } p.hand = [3.9 * k, -7.2 * k]; return p;
}
// the family goes in and out by itself: the door opens, and nobody comes to see who is there
const openUp = i => { const d = DOORS[i]; if (clock - d.at > VISIT) { d.at = clock; d.family = true; } };
const ajarBy = d => { const a = clock - d.at; return a < 0 || a > VISIT ? 0 : during(a, VISIT, .4, .5); };
// q: 0 in the doorway, 1 out of sight round the corner. side: which way they turn once inside
const throughDoor = (i, p, q, side, L) => { const d = DOORS[i], X = d.x - L, foot = d.foot + oy; within(X + Math.round(8 * (1 - ajarBy(d) * .75)), X + 8, d.y + oy, foot + 2, () => cast(p, X + 4 + side * q * 10, foot, side)); };
function doors(t, L) {
  DOORS.forEach((d, i) => { const X = d.x - L, a = t - d.at; if (!onScreen(X, 20)) return; zone('door' + i, X - 2, d.y + oy - 2, X + 10, d.foot + oy + 1); if (a < 0 || a > VISIT) return;
    const open = during(a, VISIT, .4, .5), gone = Math.round(8 * (1 - open * .75)); for (let y = d.y; y < d.foot; y++) for (let x = 0; x < 8; x++) { const lit = x >= gone; put(X + x, y + oy, lit ? ink(LAMP, clamp(Math.round(5.4 - (y - d.y) * .12 + bay(x, y)), 0, 7)) : ink(d.m, x === gone - 1 ? 2 : y < d.y + 5 && x > 0 ? 6 : 4)); }
    for (let y = 0; y < 14; y++) glow(X + y * .1, d.foot + oy, [-4, 11, y, y], pack([255, 200, 120]), () => open * (1 - y / 14) * 6);   // light on the step
    const out = during(a, VISIT - .5, .95, 1, .35); if (a < .3 || a > VISIT - .4 || d.family) return; const walk = out > .02 && out < .98, who = (i + d.visits) % HOMES.length, f = Math.floor(a * (walk ? 7 : 8)) & 3, k = who + (walk ? 'w' : 's') + f; cast(once(ANSWERS, k, () => resident(HOMES[who], f, walk || out < .5)), X + 4, d.foot - 1 + oy + out * (CALL.w && CALL.door === i ? 1 : 7), 1); });
}
/* ---------- someone is having a picnic in the garden ---------- */
const PICNIC = [262, 397]; let joy = -99, spot = null;
const family = sheet(88, 48, 44, 40, (p, glad, f, gone, cool) => {
  const wave = glad ? [0, 1, 2, 1][f] : 0, blink = !glad && f === 3;
  p.poly([[-31, -7], [27, -8], [35, 4], [-36, 5]], K.CREAM, 5.4); grid(-36, 35, -7, 5, (x, y) => { if (p.at(x, y)) { const u = Math.floor((x + y * .5 + 80) / 5), v = Math.floor((y + 9) / 3); if ((u + v) % 2 === 0) p.put(x, y, [K.RED, K.MOSS, K.PINK][(u + v * 2) % 3], 4.4); } });   // the quilt
  // the grown-up, everybody leaning in
  p.tube(5.5, -20, 9, -14, 1.8, 1.1, K.HONEY, 2.6); p.tube(-8, -2, 11, -2, 2.8, 2.8, K.DENIM, 3); p.tube(1, -4, 1, -13, 5, 4.4, K.INK, 4); p.tube(1, -15, 1, -17, 1.4, 1.4, K.SKINA, 4); p.ell(1.5, -21.4, 4.6, 4.4, K.HONEY, 2.6); p.ell(.6, -19.6, 3.6, 3.7, K.SKINA, 5.4, 0, .5); p.poly([[-3.4, -21], [-2, -24.4], [4, -24.4], [5, -20.6], [2.4, -22.4]], K.HONEY, 3); eyes(p, [.4 - 1.6, .4 + 1.6], -20, blink); p.box(-1, -18, 2, -17, K.RED, 5);
  p.tube(-3, -12, -9, -6, 1.6, 1.3, K.INK, 4.6); p.ell(-10, -5.4, 1.3, 1.2, K.SKINA, 5); p.tube(5, -12, 9, -5, 1.6, 1.4, K.INK, 4.6);
  const girl = (x, y, top, side) => { p.tube(x - 3, y, x + 3, y, 1.8, 1.8, side > 0 ? K.PLUM : K.TAN, 5); p.ell(x, y - 9.6, 4.6, 4.6, K.HONEY, 4); p.tube(x - 3.2, y - 8, x - 3.6, y - 4.6, 1.5, 1.2, K.HONEY, 4.4); p.tube(x + 3.2, y - 8, x + 3.6, y - 4.6, 1.5, 1.2, K.HONEY, 3.6); p.tube(x, y - 1.6, x, y - 5, 3, 2.6, top, 5); p.ell(x, y - 8.6, 3.2, 3.1, K.SKINA, 5.6, 0, .5); p.box(x - 3, y - 12, x + 3, y - 10, K.HONEY, 4.6); eyes(p, [x - 1.5, x + 1.5], y - 8.6, blink); };
  girl(-13, -3, K.CREAM, -1); if (glad) { const w = [-1.6, 0, 1.6, 0][f]; p.tube(-10.6, -7, -7.4, -10, 1.3, 1.2, K.CREAM, 6); p.tube(-7.4, -10, -6.6 + w, -14.6, 1.2, 1, K.CREAM, 6.4); p.ell(-6.4 + w * 1.3, -16.4, 1.5, 1.5, K.SKINA, 6.4); }   // a big wave
  else { p.tube(-11, -6, -12, -8.2, 1, .9, K.CREAM, 6); p.ell(-12, -9, 1.1, 1, K.SKINA, 5); }   // thumb tucked in
  girl(15, -3, K.PINK, 1); { const b = glad ? wave * 1.6 : 0; p.tube(12.5, -7, 10.6, -9 - b, 1, .9, K.PINK, 5.4); p.ell(10.4, -9.6 - b, 1.1, 1, K.SKINA, 5.4); p.tube(10, -10.6 - b, 9.4, -14 - b, 1, .8, K.GOLD, 6.4); }   // one banana
  { const h = glad ? -wave : 0, x = 22, y = -4 + h; p.tube(17, -6, 19, y, 1, .9, K.PINK, 3.4); for (const k of [-3, 2]) p.box(x + k - 1, y + 2, x + k + 1, y + 5, K.PINK, 3.4); p.ell(x, y, 4.6, 3.6, K.PINK, 5.6); p.put(x - 5, y - 2, K.PINK, 4); p.put(x - 6, y - 3, K.PINK, 5); p.ell(x + 4.6, y - 3, 3.3, 3, K.PINK, 6.2); for (const k of [2, 6]) { p.put(x + k, y - 6, K.PINK, 3); p.put(x + k, y - 7, K.PINK, 4); } p.box(x + 5, y - 3, x + 9, y, K.PINK, 3); p.put(x + 6, y - 2, K.RED, 0); p.put(x + 8, y - 2, K.RED, 0); p.put(x + 3, y - 4, K.INK, 0); p.put(x + 7, y - 4, K.INK, 0); }   // a pink pig, snout and all
  { const h = glad ? -[1, 2, 1, 0][f] : 0, x = -24, y = -5 + h; for (const k of [-2, 3]) p.box(x + k - 1, y + 2, x + k + 1, y + 5, K.INK, 4); for (const [a, b, q] of [[-3, 0, 2.6], [0, -1.6, 3], [3, 0, 2.6], [0, 1, 3.2]]) p.ell(x + a, y + b, q, q * .9, K.SNOW, 5.4); p.ell(x - 5, y - 3.4, 2.5, 2.7, K.CREAM, 5); p.ell(x - 4.6, y - 5.8, 2.4, 1.4, K.SNOW, 6.6); p.put(x - 8, y - 4, K.PINK, 5); p.put(x - 2, y - 4, K.PINK, 5); p.put(x - 6, y - 4, K.INK, 0); p.put(x - 4, y - 4, K.INK, 0); p.put(x - 5, y - 2, K.PINK, 3); p.tube(-16, -6, -20, y, 1, .9, K.CREAM, 5); p.ell(-20.4, y, 1.1, 1, K.SKINA, 5.4); }   // a white lamb
  // the baby, front and centre
  if (!gone) { p.ell(-2, 0, 3.8, 3.6, K.CREAM, 6); for (const [a, b] of [[-4, -1], [-1, 0], [0, -2], [-3, 2]]) p.put(a, b, K.GOLD, 5); p.ell(-2, -6.2, 3.5, 3.3, K.SKINA, 6.2, 0, .5); p.box(-4, -10, 0, -9, K.HONEY, 6); eyes(p, [-2 - 1.6, -2 + 1.6], -6.4, blink); p.box(-3, -4, -1, -3, K.RED, glad ? 3 : 5); if (glad) p.tube(1, -1.5, 4, -4 - wave * 1.7, 1, .9, K.CREAM, 6.4), p.ell(4.4, -5 - wave * 1.7, 1.1, 1.1, K.SKINA, 6); else p.tube(1, -1, 3, 1, 1, .9, K.CREAM, 5); }
  p.poly([[-20, -6], [-12, -3.4], [-12, 3.4], [-21, 1]], K.SNOW, 6); p.poly([[-12, -3.4], [-6, -5], [-5, 1.6], [-12, 3.4]], K.SNOW, 5); p.poly([[-19, -4.6], [-14, -3], [-14, 0], [-19, -1.6]], K.TAN, 5); p.line(-10, -2, -7, -2.8, K.GREY, 2); p.line(-10, 0, -7, -.8, K.GREY, 2); if (!glad && f === 2) p.poly([[-12, -3.4], [-10, -8], [-8.6, -2], [-12, 3]], K.SNOW, 6.6); p.line(-21, 2, -12, 4.4, K.RED, 4); p.line(-12, 4.4, -5, 2.4, K.RED, 3);   // a story, a page turning now and then
  if (cool) for (const [x, y] of [[0, -20], [-13, -12], [15, -12], ...(gone ? [] : [[-2, -7]])]) { p.box(x - 3, y, x + 4, y + 1, K.INK, 1); for (const k of [-2, 1]) p.box(x + k, y + 1, x + k + 2, y + 2, K.INK, 1); p.put(x - 2, y, K.TEAL, 6); }   // sunglasses, all round
});
function picnic(t, L) {
  const x = PICNIC[0] - L, y = PICNIC[1] + oy, since = t - joy, glad = since >= 0 && since < 4.5; spot = [x, y]; if (!onScreen(x, 50)) return; const q = t % 9, f = glad ? Math.floor(since * 7) & 3 : q > 8.6 ? 2 : (t * 1.3 | 0) % 4 === 0 && t * 1.3 % 1 < .14 ? 3 : 0; cast(family(glad, f, !!runaway(t), scorching(t)), x, y, 1);
  if (glad) for (let i = 0; i < 9; i++) { const a = since - i * .24; if (a < 0 || a > 2.3) continue; const hx = x - 22 + cell(i, 90) * 46 + Math.sin(a * 3 + i) * 3, hy = y - 22 - a * 17, c = folk((i % 3 ? K.PINK : K.RED), 6); heart(hx, hy, c, (2.3 - a) * 1.6); }
}
/* ---------- coffee on the patio ---------- */
const jitters = act(7), buzz = t => playing(jitters, t) ? t * 26 & 1 : 0;                       // too much coffee
const PATIO = [{x: 136, y: 402, d: 1, top: K.RED, shade: 3.4, leg: K.MOSS, hair: K.BROWN, tail: 1, rims: K.GREY, mug: K.TEAL, sip: 0}, {x: 178, y: 404, d: -1, top: K.CREAM, shade: 5.4, leg: K.INK, hair: K.AUBURN, curls: 1, rims: K.TAN, mug: K.PLUM, sip: 5.5}];
const sitter = sheet(30, 40, 14, 26, (p, i, f) => {                            // 0 listening, 1 blink, 2 a sip, 3 laughing, 4 a wave
  const o = PATIO[i], bob = f === 3 ? -.7 : 0, hx = .8, hy = -15.4 + bob; if (o.tail) { p.tube(-2, hy - 2, -5, hy, 1.6, 1.6, o.hair, 2); p.tube(-5, hy, -5.6, hy + 5.6, 1.6, .9, o.hair, 2.4); }
  p.tube(-.5, -1, 5, -.4, 2.4, 2.2, o.leg, 3.4); p.tube(5, -.4, 5.6, 7, 1.9, 1.5, o.leg, 3); p.tube(5.6, 8.2, 8, 8.4, 1.2, 1, K.INK, 3); p.tube(0, -3, .2, -10 + bob, 4, 3.9, o.top, o.shade); p.tube(.6, -12, .8, -13, 1.4, 1.4, K.SKINA, 4);
  if (o.curls) for (let i = 0; i < 11; i++) { const a = 2.4 + i * .5; p.ell(hx + Math.cos(a) * 3.7, hy + Math.sin(a) * 3.6, 1.9, 1.9, o.hair, 3.4 + (i & 1) * 1.8); } else p.ell(hx - .4, hy - .8, 4, 3.8, o.hair, 2.4);
  p.ell(hx + .5, hy + .5, 3, 3.2, K.SKINA, 5.8, 0, .5); if (o.curls) { for (const [a, b] of [[-3.4, 3], [-3.8, 1], [-2, -3], [.4, -3.6], [2.6, -2.9]]) p.ell(hx + a, hy + b, 1.6, 1.5, o.hair, 4.4); } else p.poly([[hx - 3.6, hy], [hx - 2.6, hy - 3.8], [hx + 2, hy - 4], [hx + 3.6, hy - 1.8], [hx, hy - 2.2]], o.hair, 3);
  eyes(p, [hx - 1, hx + 2], hy + .4, f === 1 || f === 3); for (const k of [-1, 2]) p.put(hx + k, hy + 1.4, o.rims, 5); p.put(hx + .6, hy + .4, o.rims, 5); p.put(hx - 2, hy + .4, o.rims, 5); if (f === 3) p.box(hx, hy + 2, hx + 2, hy + 3.4, K.RED, 2); else p.box(hx, hy + 2.4, hx + 2, hy + 3.4, K.RED, 4.6);
  const hand = f === 2 ? [3.6, -11.6] : f === 4 ? [6.4, -15] : [6, -5.6], bent = f === 2 ? [5, -6.4] : f === 4 ? [5.4, -9.4] : [3.4, -4.8]; p.tube(2.2, -9.4 + bob, bent[0], bent[1], 1.6, 1.4, o.top, o.shade + .8); p.tube(bent[0], bent[1], hand[0], hand[1], 1.2, 1, o.curls || f === 2 ? o.top : K.SKINA, o.curls ? o.shade + 1 : 5.4); p.ell(hand[0], hand[1], 1.2, 1.1, K.SKINA, 6);
  if (f !== 4) { const x = Math.round(hand[0] + .6), y = Math.round(hand[1]) - 4; p.box(x, y, x + 5, y + 6, o.mug, 5.6); p.box(x, y, x + 5, y + 1, K.SNOW, 7); p.box(x + 1, y, x + 4, y + 1, K.BROWN, 2); p.box(x + 1, y + 1, x + 2, y + 5, o.mug, 7); for (const [a, b] of [[5, 1], [6, 2], [6, 3], [5, 4]]) p.put(x + a, y + b, o.mug, 5); p.ell(x, y + 3.4, 1.3, 1.2, K.SKINA, 6); /* a proper mug: coffee inside the rim, a shine, a handle */ }
});
function patio(t, L) {
  PATIO.forEach((o, i) => { const X = o.x - L, Y = o.y + oy, q = (t + o.sip) % 11, a = ago('patio' + i), f = a < 2.6 ? 4 : q > 9.2 ? 2 : (t + i * 6) % 13 < 1.2 ? 3 : (t * 1.1 + i) % 3.7 < .16 ? 1 : 0; if (!onScreen(X, 20)) return; zoneAt('patio' + i, X, Y, 7, 21, 8); cast(sitter(i, f), X + buzz(t + i * .02), Y, o.d); if (f !== 4 && f !== 2) stream(t, 5, .5, (q, k) => { dots(X + o.d * 9 + Math.sin(q * 7 + i) * 1.6, Y - 11 - q * 9, [[0, 0], [0, 1]], ink(WHITE, 7), (1 - q) * 13 | 0); }); });   // steam
  const px = 157 - L, py = 400 + oy; for (let x = -4; x <= 4; x++) put(px + x, py + 1, ink(SLATE, 6)); dots(px, py, [[-3, 0], [-1, 0], [1, 0], [3, 0]], folk(K.TAN, 4)); dots(px, py - 1, [[-2, 0], [0, 0], [2, 0]], folk(K.TAN, 5)); put(px, py - 1, folk(K.BROWN, 1)); put(px - 3, py, folk(K.BROWN, 1));   // cookies
}
/* ---------- the man himself, on his own front path ---------- */
const host = sheet(28, 44, 13, 40, (p, f) => {                                   // 0 standing, 1 blink, 2 and 3 waving
  for (const k of [-1, 1]) { p.tube(k * 2, -14, k * 2.3, -2, 2, 1.7, K.DENIM, k < 0 ? 4.4 : 3.6); p.box(k * 2.4 - 2, -2, k * 2.4 + 2, 0, K.INK, 3.4); }
  p.tube(-3.6, -23, -5.6, -18.4, 1.7, 1.5, K.MOSS, 2.8); p.tube(-5.6, -18.4, -4.8, -14.4, 1.4, 1.2, K.MOSS, 2.6); p.ell(-4.6, -13.2, 1.3, 1.3, K.SKINA, 5.4);
  p.poly([[-4.6, -24], [4.6, -24], [4.4, -13], [-4.4, -13]], K.MOSS, 2.9); p.line(-4, -13, 3, -13, K.MOSS, 1.6); p.box(-1.4, -26, 1.6, -23.4, K.SKINA, 4);
  if (f > 1 && f < 4) { const h = f === 2 ? 7.4 : 9.4; p.tube(3.8, -22.6, 7, -20.6, 1.7, 1.5, K.MOSS, 3.2); p.tube(7, -20.6, h, -26, 1.4, 1.2, K.MOSS, 3.4); p.ell(h + .2, -27.6, 1.5, 1.6, K.SKINA, 6); } else if (f < 4) { p.tube(3.6, -23, 5.6, -18.4, 1.7, 1.5, K.MOSS, 2.4); p.tube(5.6, -18.4, 4.8, -14.4, 1.4, 1.2, K.MOSS, 2.2); p.ell(4.8, -13.2, 1.3, 1.3, K.SKINA, 5); }
  p.ell(0, -30, 4, 4.4, K.SKINA, 5.8, 0, .5); for (const k of [-1, 1]) p.put(k < 0 ? -5 : 4, -30, K.SKINA, 4.4); p.ell(0, -33.4, 4.2, 2, K.HONEY, 5); p.box(-4, -34, -3, -31, K.HONEY, 4); p.box(3, -34, 4, -31, K.HONEY, 3.6); p.box(-2, -36, 3, -34, K.HONEY, 6);   // short, brushed up at the front
  eyes(p, [-2, 1], -31, f === 1); p.put(0, -29, K.SKINA, 4); p.box(-2, -28, 2, -27, K.SNOW, 7);
  if (f === 4) { p.tube(3.8, -22.6, 9.4, -25.4, 1.7, 1.4, K.MOSS, 3.4); p.tube(9.4, -25.4, 6, -30.6, 1.4, 1.1, K.MOSS, 4); p.tube(6, -31, 2.8, -32.6, 1.1, .9, K.SKINA, 6.4); }   // saluting
});
const crouch = sheet(34, 34, 20, 30, (p, f) => {                                 // down on one knee, scratching behind the ears
  const h = f ? 1.4 : 0; p.tube(2, -8, 4.6, -1.8, 2.1, 1.9, K.DENIM, 3.2); p.tube(4.6, -1.8, 9, -1.4, 1.8, 1.5, K.DENIM, 3); p.box(8, -3, 11, 0, K.INK, 3); p.tube(1, -8.4, -4.6, -8.4, 2.3, 2, K.DENIM, 4.6); p.tube(-4.6, -8.4, -4.4, -1.8, 1.9, 1.6, K.DENIM, 4.2); p.box(-8, -2, -3, 0, K.INK, 3.4);
  p.tube(1.6, -10, -.6, -17, 3.7, 4.1, K.MOSS, 2.9); p.tube(2.6, -17, 1, -10.6, 1.6, 1.4, K.MOSS, 2.2); p.ell(-1, -9.8, 1.4, 1.3, K.SKINA, 5); p.box(-3, -22, 0, -19, K.SKINA, 4);
  p.ell(-2.4, -25, 4, 4.3, K.SKINA, 5.8, 0, .5); p.put(2, -25, K.SKINA, 4); p.ell(-2, -28.2, 4.2, 2, K.HONEY, 5); p.box(1, -29, 2, -26, K.HONEY, 3.8); p.box(-5, -30, 0, -29, K.HONEY, 6);
  eyes(p, [-5, -2], -26, f); p.box(-5, -23, -2, -22, K.SNOW, 7);
  p.tube(-2.6, -17.6, -7, -15.4, 1.7, 1.5, K.MOSS, 3.6); p.tube(-7, -15.4, -11.4 - h, -16.6 + h * .5, 1.4, 1.2, K.MOSS, 3.8); p.ell(-12.6 - h, -16.8 + h * .5, 1.5, 1.4, K.SKINA, 6);
});
let petted = -1;
function kory(t, L) {
  const X = 470 - L, Y = 391 + oy; if (!onScreen(X, 20)) return; const a = ago('kory'), f = saluting(t) ? 4 : a < 3.4 ? 2 + (Math.floor(a * 5) & 1) : t % 4.3 < .16 ? 1 : 0, pets = petting(t) && !saluting(t) && !receiving(t), scratch = Math.floor(t * 4) & 1, p = pets ? crouch(scratch) : host(f); if (pets && petted !== (t / 26 | 0)) { petted = t / 26 | 0; hearts(X - 14, Y - 20); } zoneAt('kory', X, Y, 7, pets ? 30 : 37, 1); place(p, X, Y, 1, 380, L, .4, 7);
}
const answer = (i, silent) => { const d = DOORS[i]; if (clock - d.at > VISIT) { d.at = clock; d.family = false; d.visits++; if (silent) return; say(nextLine(GREET, 'door'), 'door' + i, 1.4); } };
hintAt('picnic', 3, `${TAP} THE PICNIC 3 TIMES. WATCH THE BABY.`, {first: 6});
hintAt('patio', 3, 'THOSE TWO COULD USE 3 MORE COFFEES.');
clicks({
  picnic() { joy = clock; if (!runaway(clock)) buildUp('picnic', 'picnic', ['HI! HI! HI!', 'THE BABY IS PLOTTING SOMETHING.'], () => { ESCAPE.at = clock; play([['escapee', 'I HAVE ESCAPED THE SANDBOX!', .6], ['picnic', 'COME BACK HERE!', 1.8], ['kory', 'BAD EXPLORATION POLICY!', 4]]); }); },
  door({i}) { answer(i); },
  patio(e) { buildUp('patio', e.n, [() => speak(e), 'OK, ONE MORE CUP.'], () => { jitters.at = clock; play([['patio0', 'ONE MORE EPOCH!'], ['patio1', 'I CAN SEE THROUGH TIME.', 1.4]]); }); },
  person: speak,
  baby({n, z, cx}) { speak({n}); spray(cx, z.y0 + 4, 16, [-26, 26], [-48, -24], [K.PINK, K.GOLD, K.TEAL, K.SNOW].map(m => folk(m, 6)), {g: 70, s: 2}); },
});
