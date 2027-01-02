/* ---------- a chicken on the lawn at the bottom right, outside the first view. After five clicks she loses her patience, and the whole flock arrives ---------- */
const HEN = act(11, { x: 634, y: 391 }),
  FLOCK = 64,
  henArt = creature('hen', 26, 26, 12, 21, (p, f) => {
    // She faces right. 0 is standing, 1 pecking, 2 wings up, 3 wings down.
    const air = f > 1,
      tip = f === 1 ? 3 : 0,
      ell = (x, y, a, b, q, m = K.SNOW) => p.ell(x, y, a, b, m, q);
    for (const x of [-2, 1])
      if (air) p.line(x, -2, x - 3, 1, K.TAN, 6);
      else {
        p.line(x, -2, x, 0, K.TAN, 6);
        p.box(x, -1, x + 3, 0, K.TAN, 6);
      }
    for (const [x, y] of [
      [-8, -11],
      [-9, -9],
      [-8, -7],
    ])
      p.tube(-4, -6, x, y, 1.8, 1, K.SNOW, 5.6); // a fan of a tail
    ell(-0.6, -6, 5.8, 4.9, 6.2);
    ell(2.6, -8.6 + tip, 3.9, 4.6, 6.8);
    ell(3, -11 + tip * 1.6, 3, 2.7, 7); // one round shape from tail to crown
    for (const [x, y, r] of [
      [1.2, -14.4, 1.2],
      [3, -15.2, 1.5],
      [4.8, -14.2, 1.2],
    ])
      ell(x, y + tip * 1.6, r, r + 0.3, 5, K.RED);
    const y = -11 + tip * 1.6; // the comb, in three
    p.poly(
      [
        [5.6, y - 0.8],
        [9.4, y + 0.8],
        [5.6, y + 2],
      ],
      K.GOLD,
      5.6,
    );
    ell(5.4, y + 3.4, 1.1, 1.6, 4.6, K.RED);
    p.box(3, y - 1, 5, y + 1, K.INK, 0);
    p.put(4, y - 1, K.SNOW, 7);
    if (air) p.line(2, y - 3, 5, y - 2, K.INK, 1); // beak, wattle, a black button of an eye; cross when flying
    if (f === 2) {
      p.poly(
        [
          [-4, -6],
          [2, -6],
          [-1, -16],
          [-4, -15],
          [-7, -12],
        ],
        K.SNOW,
        5,
      );
      for (const x of [-5, -2]) p.line(x, -13, x + 2, -8, K.GREY, 4);
    } else if (f === 3) {
      p.poly(
        [
          [-4, -7],
          [2, -7],
          [-1, 2],
          [-4, 2],
          [-7, -1],
        ],
        K.SNOW,
        4.6,
      );
      for (const x of [-5, -2]) p.line(x, 0, x + 2, -4, K.GREY, 3);
    } else {
      ell(-2, -6, 3.4, 2.6, 4.8);
      p.line(-5, -5, -2, -4, K.GREY, 4);
    }
    for (let v = -20; v < 4; v++)
      for (let u = -11; u < 13; u++)
        if (
          !p.at(u, v) &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([a, b]) => {
            const c = p.at(u + a, v + b);
            return c && madeOf(c) !== K.INK;
          })
        )
          p.put(u, v, K.INK, 2); // a dark outline, as is traditional
  });
function chicken(t, L) {
  const step = t * 0.22,
    leg = Math.floor(step),
    k = smooth(0.55, 1, step % 1),
    from = (cell(leg, 220) - 0.5) * 30,
    to = (cell(leg + 1, 220) - 0.5) * 30,
    walking = k > 0 && k < 1,
    X = HEN.x + lerp(from, to, k) - L,
    a = ago('chicken'),
    cross = a < 0.8,
    d = to > from ? 1 : -1,
    off = hiding(1.4, 3.6);
  if (off === 1 || !onScreen(X, 14)) return;
  if (off) {
    const y = HEN.y + oy + off * 60;
    if (y < H + 20)
      named('chicken', () =>
        place(henArt((t * 12) & 1 ? 2 : 0), X + off * 24, y, 1, L, (t * 10) & 1),
      );
    return;
  } // She can't fly off with the others. She runs home, which is our house behind us.
  const hop = cross ? arch(a / 0.8) * 5 : walking ? (t * 9) & 1 : 0,
    f =
      cross || playing(HEN, t)
        ? 2 + ((t * 14) & 1)
        : !walking && t % 1.9 < 0.9 && (t * 5) & 1
          ? 1
          : 0,
    p = henArt(f);
  named('chicken', () => place(p, X, HEN.y + oy, d, L, hop));
}
function revenge(t, L) {
  // The flock comes from both sides and heads for the nearest person.
  if (!playing(HEN, t)) return;
  const prey = zoneOf('kory') || zoneOf('picnic'),
    tx = prey && onScreen(middle(prey), -8) ? middle(prey) : W / 2,
    ty = prey ? prey.y0 + 8 : H * 0.7,
    inks = LUT;
  for (let i = 0; i < FLOCK; i++) {
    const a = t - HEN.at - 0.9 - cell(i, 221) * (HEN.stay - 4),
      d = i & 1 ? 1 : -1,
      k = a / (1.5 + cell(i, 222));
    if (k < 0 || k > 1) continue;
    const x0 = d > 0 ? -16 : W + 16,
      x1 = d > 0 ? W + 16 : -16,
      mid = clamp((tx - x0) / (x1 - x0), 0.15, 0.85);
    const y0 = ty - 90 + cell(i, 223) * 130,
      y1 = ty - 100 + cell(i, 224) * 120,
      aim = ty + (cell(i, 225) - 0.5) * 34,
      y =
        k < mid
          ? lerp(y0, aim, smooth(0, 1, k / mid))
          : lerp(aim, y1, smooth(0, 1, (k - mid) / (1 - mid)));
    blit(
      henArt(2 + ((t * 15 + i) & 1)),
      Math.round(lerp(x0, x1, k)),
      Math.round(y + Math.sin(t * 9 + i) * 3),
      d,
      inks,
    );
    if (cell(i, 226) > 0.5) {
      const q = (a * 0.7) % 1;
      put(
        lerp(x0, x1, k) - d * 10 - Math.sin(q * 9) * 3,
        y + q * 22,
        ink(K.SNOW, 6),
        (15 - q * 12) | 0,
      );
    } // feathers
  }
}
onto('path', chicken, 1);
onto('air', revenge);
gag('chicken', {
  colour: 'gold',
  title: 'THE LEGEND OF THE HEN',
  about: 'You bothered the chicken once too often, and she came back with the whole flock.',
  dry: true,
  where: () => [around(HEN.x, HEN.y, 40), 'garden'],
  hint: 'DO NOT ANNOY THAT CHICKEN.',
  clicks: 5,
  on: HEN,
  during: 'TOO LATE.',
  before: ['BAWK.', 'I AM NOT A STOCHASTIC PARROT.', 'STOP THAT. I HAVE FRIENDS.', 'LAST WARNING.'],
  always({ z, cx }) {
    if (!playing(HEN)) spray(cx, z.y0 + 5, 9, [-14, 14], [-22, -6], [ink(K.SNOW, 6)], { g: 22 });
  },
  start({ n }) {
    HEN.at = clock;
    play([
      [n, 'BAWK BAWK BA-GAWWWWK!!!'],
      ['kory', 'NOT AGAIN!', 2.2],
      ['kory', 'THIS IS WHY WE HAVE RATE LIMITS!', 5],
      [n, 'AND THAT IS THE LEGEND.', HEN.stay + 0.4],
    ]);
  },
});
