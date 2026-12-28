/* ---------- the near end of the garden, which only tall screens reach: everything here stays below y 416 ---------- */
{
  const P = near, R = seeded(123), pick = a => a[R() * a.length | 0], between = (a, b) => a + R() * (b - a);
  const bush = (x, y, a, b, leaf, flowers, n) => { blob(P, x, y, a, b, x + 400 | 0, leaf, 3); for (let i = 0; i < n; i++) { const k = R() * 6.28, q = Math.sqrt(R()), u = x + Math.cos(k) * q * a, v = Math.max(417, y + Math.sin(k) * q * b - 1), m = pick(flowers); P.put(u, v, m, between(4, 7)); P.put(u + 1, v, m, 3.6); P.put(u, v - 1, m, 6.6); } };
  const bloom = (x, y, h, m) => { h = Math.min(h, y - 420); P.line(x, y, x, y - h, LEAF, 3); P.line(x - 1, y - 1, x - 2, y - h * .5, LEAF, 5); P.line(x + 1, y - 1, x + 2, y - h * .4, LEAF, 4); P.ell(x + .5, y - h - 1, 1.6, 1.8, m, 4.4); };
  const fern = (x, y, r, m) => { for (let i = 0; i < 11; i++) { const a = -Math.PI * (i + .5) / 11, q = r * (.75 + R() * .3); for (let k = 0; k < q; k++) P.put(x + Math.cos(a) * k, Math.max(417, y + Math.sin(a) * k * .8 + k * k * .03), m, 2.6 + k / q * 3.4); } };
  const drift = (x0, x1, y0, y1, n, flowers) => { for (let i = 0; i < n; i++) bloom(between(x0, x1), between(y0, y1), between(5, 9), pick(flowers)); };

  // green stuff creeping over the bare soil
  for (let i = 0; i < 150; i++) { const x = between(203, 438), y = between(420, 447); P.ell(x, y, between(1.5, 4), 1.3, pick([HEDGE, LEAF, SAGE]), between(2, 4), .5); if (R() < .3) P.put(x, y - 1, pick([WHITE, DAFF, BLOOM]), 6); }
  // left and right, along the hedges
  for (const [x, y, a, b, f] of [[-62, 429, 15, 9, [LILAC]], [2, 434, 20, 10, [WHITE, DAFF]], [66, 430, 17, 10, [BLOOM, TULIP]], [528, 432, 18, 10, [BLOOM, WHITE]], [590, 434, 20, 10, [LILAC]], [648, 430, 16, 9, [TULIP, BLOOM]]]) bush(x, y, a, b, HEDGE, f, a * 2.4);
  for (const [x, y] of [[-30, 440], [36, 442], [102, 440], [560, 441], [620, 440], [680, 441]]) fern(x, y, 13, LEAF);
  drift(-54, 112, 440, 447, 18, [TULIP, DAFF, LILAC]); drift(506, 684, 440, 447, 19, [TULIP, DAFF, LILAC]);

  // the patio: chalk from this morning, a red wagon, a ball, herbs along the edge, and a cat who found the warm spot
  const chalk = (x, y, m, q = 6) => { if (y >= 417 && R() < .86) P.put(x, y, m, q); }, stroke = (x0, y0, x1, y1, m) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) chalk(lerp(x0, x1, i / n), lerp(y0, y1, i / n), m); };
  const square = (x, y, m) => { stroke(x, y, x + 8, y, m); stroke(x, y + 6, x + 8, y + 6, m); stroke(x, y, x, y + 6, m); stroke(x + 8, y, x + 8, y + 6, m); };
  [[134, 429, WHITE], [142, 426, BLOOM], [142, 432, DAFF], [150, 429, WHITE], [158, 426, LILAC], [158, 432, BLOOM], [166, 429, WHITE]].forEach(([x, y, m], i) => { square(x, y, m); P.put(x + 4, y + 3, m, 6); if (i & 1) P.put(x + 5, y + 3, m, 6); });   // hopscotch
  for (let i = 0; i < 8; i++) { const a = i * .785; stroke(140 + Math.cos(a) * 4, 421 + Math.sin(a) * 2.6, 140 + Math.cos(a) * 6.4, 421 + Math.sin(a) * 4, DAFF); } P.ell(140, 421, 2.4, 2, DAFF, 5);
  for (const [x, y] of [[-3, 0], [-2, -1], [-1, 0], [0, 1], [1, 0], [2, -1], [3, 0], [2, 1], [1, 2], [0, 3], [-1, 2], [-2, 1]]) chalk(162 + x, 420 + y, BLOOM, 7);   // a sun and a heart
  for (const [x, y, m] of [[122, 424, LEAF], [119, 431, SAGE], [116, 438, LEAF], [113, 445, SAGE]]) { P.ell(x, y, 4.4, 3, m, 3.6, .3); P.ell(x, y - 1, 3, 2, m, 5.6, .3); P.put(x - 1, y - 2, LILAC, 6); P.put(x + 2, y - 1, WHITE, 6); }
  { const x = 181, y = 435; P.poly([[x - 7, y - 6], [x + 7, y - 6], [x + 6, y - 1], [x - 6, y - 1]], TAIL, (a, b) => 5.4 - (b - y + 6) * .3); P.box(x - 7, y - 7, x + 7, y - 6, TAIL, 7); P.box(x - 4, y - 5, x + 4, y - 4, WHITE, 6); for (const k of [-4, 4]) { P.ell(x + k, y, 2, 2, DARK, 1); P.put(x + k, y, WHITE, 6); } P.line(x - 7, y - 3, x - 11, y - 9, DARK, 3); P.line(x - 12, y - 9, x - 10, y - 10, DARK, 4); P.ell(x - 2, y - 8, 2.4, 2, BUTTER, 5.4); P.ell(x + 3, y - 8, 2.2, 2, NAVY, 5); }   // the wagon, loaded
  P.ell(170, 440, 3.2, 3.2, TAIL, 5); P.ell(170, 440, 3.2, 1, WHITE, 6); P.put(169, 438, WHITE, 7);
  { const x = 195, y = 421, m = SLATE; P.ell(x + 1, y + 2.4, 8, 1.4, DARK, 1); P.ell(x + 1, y - .6, 7, 3.2, m, 5.6); for (const k of [-1, 2, 5]) P.line(x + k, y - 3.4, x + k + .6, y - 1, m, 3); P.tube(x + 7, y, x + 1, y + 2, 1.2, 1, m, 4.6); P.ell(x - 5, y - .4, 2.9, 2.5, m, 6.2); P.put(x - 7, y - 4, m, 5); P.put(x - 7, y - 3, m, 5); P.put(x - 3, y - 4, m, 5); P.put(x - 3, y - 3, m, 5); P.put(x - 7, y, DARK, 1); P.put(x - 4, y, DARK, 1); P.put(x - 5, y + 1, BLOOM, 6); P.ell(x - 1, y + 2, 1.6, .9, WHITE, 6); }   // the cat, out cold
  for (let i = 0; i < 26; i++) { const y = between(418, 447) & ~3, x = between(124, 206); P.put(x, y, LEAF, between(3, 5)); if (R() < .5) P.put(x + 1, y, HEDGE, 4); }   // green in the cracks

  // two pots at the edge of the bricks
  for (const [x, y, f] of [[199, 444, [TULIP, WHITE]], [212, 445, [LILAC, DAFF]]]) { P.poly([[x - 6, y - 8], [x + 6, y - 8], [x + 4, y], [x - 4, y]], CLAY, (a) => 5 - (a - x) * .25); P.box(x - 7, y - 10, x + 7, y - 7, CLAY, 6); bush(x, y - 13, 7, 4, LEAF, f, 14); }

  // the vegetable bed: lettuces, carrots, tomatoes on canes
  P.box(226, 423, 306, 442, WOOD, 1); for (let i = 0; i < 260; i++) P.put(between(228, 304), between(424, 437), WOOD, between(1, 3.4)); P.box(226, 422, 306, 424, SAND, 5); P.box(224, 437, 308, 444, SAND, (x, y) => 5.4 - (y - 437) * .35 - (Math.floor(x) % 28 === 0 ? 2 : 0)); P.box(224, 422, 227, 444, SAND, 6); P.box(305, 422, 308, 444, SAND, 4);
  for (const [y, o] of [[429, 0], [435, 4]]) for (let i = 0; i < 4; i++) { const x = 233 + o + i * 8, m = (i + o) & 1 ? SAGE : LEAF; P.ell(x, y, 3.6, 2.8, m, 3.6, .2); P.ell(x, y - .6, 2.2, 1.7, m, 6, .2); P.put(x, y - 1, m, 7); }
  for (const y of [430, 436]) for (let x = 268; x < 282; x += 4) { P.box(x, y - 1, x + 2, y + 1, CLAY, 6.6); for (const k of [-2, 0, 2]) P.line(x + .5, y - 2, x + .5 + k, y - 7, LEAF, 4 + k * .5); }
  for (const x of [288, 298]) { P.line(x, 437, x, 418, SAND, 6); for (let i = 0; i < 9; i++) P.ell(x + between(-3.4, 3.4), between(422, 435), 1.9, 1.6, HEDGE, between(3, 5.4)); for (let i = 0; i < 6; i++) { const u = x + between(-4, 3), v = between(423, 435); P.box(u, v, u + 2, v + 2, TAIL, 5.6); P.put(u, v, TAIL, 7); } }

  // a watering can, lavender, and flowers all the way to the path
  P.box(314, 434, 323, 443, SLATE, (x) => 5.6 - (x - 314) * .2); P.line(323, 440, 329, 434, SLATE, 5, 2); P.box(328, 432, 331, 435, SLATE, 6); P.line(315, 433, 318, 429, SLATE, 4); P.line(318, 429, 322, 433, SLATE, 4); P.line(313, 435, 311, 438, SLATE, 4); P.line(311, 438, 313, 441, SLATE, 4);
  bush(343, 436, 11, 8, SAGE, [LILAC], 60); drift(356, 372, 438, 446, 9, [TULIP, BLOOM]); fern(428, 444, 12, LEAF); drift(396, 420, 438, 446, 11, [DAFF, WHITE]); drift(210, 224, 440, 447, 5, [DAFF]); bush(404, 428, 12, 6, HEDGE, [BLOOM, WHITE], 26);
  for (const [x, y] of [[334, 446], [350, 447], [390, 446], [414, 447]]) { P.ell(x, y + 1, 4, 2, DARK, 1); P.ell(x, y, 4, 2.2, STONE, 5); }

  // a gnome keeps an eye on it all
  { const x = 382; P.box(x - 3, 443, x + 4, 445, DARK, 2); P.poly([[x - 4, 443], [x + 5, 443], [x + 3.4, 434], [x - 2.4, 434]], NAVY, 4.4); P.ell(x + .5, 431.6, 2.8, 2.6, BUTTER, 6); P.poly([[x - 2.6, 432], [x + 3.6, 432], [x + 2.4, 438], [x + .5, 440], [x - 1.4, 438]], WHITE, 6.4); P.put(x - 1, 431, DARK, 0); P.put(x + 1, 431, DARK, 0); P.put(x, 432, CLAY, 6); P.poly([[x - 3.6, 430.4], [x + 4.6, 430.4], [x + 1.4, 419], [x, 418]], TAIL, (a) => 5.6 - (a - x) * .4); P.box(x - 3, 439, x + 4, 440, DARK, 3); P.put(x, 439, DAFF, 7); }
}
