/* ---------- one chicken, minding her own business on the planting strip across the street. She is patient, up to a point; five pokes, and the whole flock turns up ---------- */
const HEN = act(11, {x: HENAT, y: 292}), FLOCK = 64, henArt = creature(26, 26, 12, 21, (p, f) => {   // facing right, round as an egg, all chest and no neck: 0 standing, 1 pecking, 2 wings up, 3 wings down
  const air = f > 1, tip = f === 1 ? 3 : 0, ell = (x, y, a, b, q, m = K.SNOW) => p.ell(x, y, a, b, m, q); for (const x of [-2, 1]) if (air) p.line(x, -2, x - 3, 1, K.TAN, 6); else { p.line(x, -2, x, 0, K.TAN, 6); p.box(x, -1, x + 3, 0, K.TAN, 6); }
  for (const [x, y] of [[-8, -11], [-9, -9], [-8, -7]]) p.tube(-4, -6, x, y, 1.8, 1, K.SNOW, 5.6);                                                     // a fan of a tail
  ell(-.6, -6, 5.8, 4.9, 6.2); ell(2.6, -8.6 + tip, 3.9, 4.6, 6.8); ell(3, -11 + tip * 1.6, 3, 2.7, 7);                                              // one round shape from tail to crown
  for (const [x, y, r] of [[1.2, -14.4, 1.2], [3, -15.2, 1.5], [4.8, -14.2, 1.2]]) ell(x, y + tip * 1.6, r, r + .3, 5, K.RED); const y = -11 + tip * 1.6;                            // the comb, in three
  p.poly([[5.6, y - .8], [9.4, y + .8], [5.6, y + 2]], K.GOLD, 5.6); ell(5.4, y + 3.4, 1.1, 1.6, 4.6, K.RED); p.box(3, y - 1, 5, y + 1, K.INK, 0); p.put(4, y - 1, K.SNOW, 7); if (air) p.line(2, y - 3, 5, y - 2, K.INK, 1);   // beak, wattle, a black button of an eye; cross when flying
  if (f === 2) { p.poly([[-4, -6], [2, -6], [-1, -16], [-4, -15], [-7, -12]], K.SNOW, 5); for (const x of [-5, -2]) p.line(x, -13, x + 2, -8, K.GREY, 4); } else if (f === 3) { p.poly([[-4, -7], [2, -7], [-1, 2], [-4, 2], [-7, -1]], K.SNOW, 4.6); for (const x of [-5, -2]) p.line(x, 0, x + 2, -4, K.GREY, 3); } else { ell(-2, -6, 3.4, 2.6, 4.8); p.line(-5, -5, -2, -4, K.GREY, 4); }
  for (let v = -20; v < 4; v++) for (let u = -11; u < 13; u++) if (!p.at(u, v) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const c = p.at(u + a, v + b); return c && madeOf(c) !== K.INK; })) p.put(u, v, K.INK, 2);   // a dark outline, as is traditional
});
const littleHen = creature(16, 16, 7, 12, (p, f) => {   // the same bird at the size she really is over there: an egg with a comb
  const d = f === 1 ? 2 : 0, row = (y, a, b, q) => p.box(a, y, b, y + 1, K.SNOW, q); for (const u of [-1, 1]) p.put(u, 0, K.TAN, 6);
  row(-1, -2, 2, 4); row(-2, -3, 3, 5); row(-3, -4, 4, 6); row(-4, -4, 4, 6.4); row(-5, -3, 4, 7); p.put(-5, -5, K.SNOW, 6); p.put(-5, -6, K.SNOW, 6.6); p.put(-4, -5, K.SNOW, 5); p.box(0, -8 + d, 4, -4, K.SNOW, 7);
  p.box(0, -9 + d, 3, -8 + d, K.RED, 5); p.put(1, -10 + d, K.RED, 6); p.put(2, -7 + d, K.INK, 0); p.put(4, -7 + d, K.GOLD, 6); p.put(4, -6 + d, K.GOLD, 5); p.put(3, -5 + d, K.RED, 5);
  if (f === 2) { p.box(-3, -8, -1, -4, K.SNOW, 4.6); p.put(-4, -8, K.SNOW, 5); } else if (f === 3) p.box(-4, -3, -1, 1, K.SNOW, 4); else { p.box(-3, -4, 0, -2, K.SNOW, 4.4); p.put(-1, -4, K.SNOW, 6); }
});
// she can't fly off with the others. She runs, across the lawn and into the yellow house, or next door while that is being rebuilt, where they say they can't keep her
function runsHome(t, L, off, X) {
  const i = DOORS[1].gone ? 0 : 1, side = (HOMETIME.rain ? 1 : -1) * (i ? 1 : -1), door = DOORS[i], k = clamp(off / .88), p = littleHen(t * 12 & 1 ? 2 : 0); if (off > .6) openUp(i);
  if (off > .88) { throughDoor(i, p, (off - .88) / .12, -1, L); return; } const x = lerp(X, door.x + 4 - L, k), y = Math.round(lerp(HEN.y, door.foot + 2, k)) + oy; named('chicken', () => place(p, x, y, side, L, t * 10 & 1));
}
function chicken(t, L) {
  const step = t * .22, leg = Math.floor(step), k = smooth(.55, 1, step % 1), from = (cell(leg, 220) - .5) * 26, to = (cell(leg + 1, 220) - .5) * 26, walking = k > 0 && k < 1, X = HEN.x + lerp(from, to, k) - L, a = ago('chicken'), cross = a < .8, d = to > from ? 1 : -1, off = hiding(1.4, 3.6); if (off === 1 || !onScreen(X, 12)) return;
  if (off) { runsHome(t, L, off, X); return; }
  const hop = cross ? arch(a / .8) * 5 : walking ? t * 9 & 1 : 0, f = cross || playing(HEN, t) ? 2 + (t * 14 & 1) : !walking && t % 1.9 < .9 && t * 5 & 1 ? 1 : 0, p = littleHen(f); named('chicken', () => place(p, X, HEN.y + oy, d, L, hop));
}
function revenge(t, L) {                             // out of nowhere, from both sides, straight at whoever is nearest
  if (!playing(HEN, t)) return; const prey = zoneOf('kory') || zoneOf('picnic'), tx = prey && onScreen(middle(prey), -8) ? middle(prey) : W / 2, ty = prey ? prey.y0 + 8 : H * .7, inks = LUT;
  for (let i = 0; i < FLOCK; i++) {
    const a = t - HEN.at - .9 - cell(i, 221) * (HEN.stay - 4), d = i & 1 ? 1 : -1, k = a / (1.5 + cell(i, 222)); if (k < 0 || k > 1) continue; const x0 = d > 0 ? -16 : W + 16, x1 = d > 0 ? W + 16 : -16, mid = clamp((tx - x0) / (x1 - x0), .15, .85);
    const y0 = ty - 90 + cell(i, 223) * 130, y1 = ty - 100 + cell(i, 224) * 120, aim = ty + (cell(i, 225) - .5) * 34, y = k < mid ? lerp(y0, aim, smooth(0, 1, k / mid)) : lerp(aim, y1, smooth(0, 1, (k - mid) / (1 - mid)));
    blit(henArt(2 + (t * 15 + i & 1)), Math.round(lerp(x0, x1, k)), Math.round(y + Math.sin(t * 9 + i) * 3), d, inks);
    if (cell(i, 226) > .5) { const q = a * .7 % 1; put(lerp(x0, x1, k) - d * 10 - Math.sin(q * 9) * 3, y + q * 22, ink(K.SNOW, 6), 15 - q * 12 | 0); }   // feathers
  }
}
onto('farPavement', chicken, 1); onto('air', revenge);
gag('chicken', { 
  colour: 'gold', title: 'THE LEGEND OF THE HEN', about: 'You bothered the chicken once too often, and she came back with the whole flock.',
  dry: true,
  where: () => [around(HEN.x, HEN.y + NARROW, 40), 'garden'],
  hint: 'DO NOT ANNOY THAT CHICKEN.', clicks: 5, on: HEN, during: 'TOO LATE.', before: ['BAWK.', 'I AM NOT A STOCHASTIC PARROT.', 'STOP THAT. I HAVE FRIENDS.', 'LAST WARNING.'],
  always({z, cx}) { if (!playing(HEN)) spray(cx, z.y0 + 5, 9, [-14, 14], [-22, -6], [ink(K.SNOW, 6)], {g: 22}); },
  start({n}) { HEN.at = clock; play([[n, 'BAWK BAWK BA-GAWWWWK!!!'], ['kory', 'NOT AGAIN!', 2.2], ['kory', 'THIS IS WHY WE HAVE RATE LIMITS!', 5], [n, 'AND THAT IS THE LEGEND.', HEN.stay + .4]]); },
});
