/* ---------- an X on the lawn of the yellow house on the right. Two kids dig there and find a time capsule from 1999. Most of it is broken, and nearly all its predictions are wrong ---------- */
const CAPSULE = act(0, { opens: 0, ways: [] }),
  DIGAT = [642, 282],
  DIGGERS = [
    { h: 17, top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.INK, push: 1 },
    { h: 19, top: K.PLUM, leg: K.TAN, skin: K.SKINC, hair: K.INK, long: 1, push: 1 },
  ],
  DIGS = 3.6,
  FINDSAT = [1.6, 5.4, 8.4, 11.6],
  FINDSFOR = [3.4, 2.7, 2.9, 8];
const crossArt = drawing(15, 8, 7, 5, (p) => {
    for (const s of [-1, 1]) p.line(-5 * s, -3, 5 * s, 1, K.RED, 5, 2);
  }),
  spadeArt = drawing(9, 18, 4, 15, (p) => {
    p.line(0, -13, 0, -4, K.TAN, 5);
    p.box(-2, -14, 3, -13, K.TAN, 6);
    p.poly(
      [
        [-2, -5],
        [3, -5],
        [2, 1],
        [-1, 1],
      ],
      K.GREY,
      5,
    );
  });
const heapArt = sheet(40, 14, 20, 11, (p, k) => {
  p.ell(-10, 0, 3 + k * 0.7, 1.5 + k * 0.6, K.HONEY, 4);
  p.ell(2, 0, 2 + k * 0.8, 1 + k * 0.25, K.INK, 1.4);
  p.box(-19, 2, 20, 4, K.HONEY, 0, 0);
  for (let x = -19; x < 20; x++) for (let y = 1; y < 3; y++) p.d[(y + 11) * 40 + x + 20] = 0;
});
const chestArt = sheet(22, 20, 11, 17, (p, open) => {
  // a tin box. 1999 is on it
  p.box(-9, -8, 9, 0, K.GREY, 4.6);
  p.box(-9, -8, 9, -7, K.GREY, 6.4);
  p.box(-9, -1, 9, 0, K.GREY, 2.6);
  letters('1999', -8, -6, (x, y) => p.put(x, y, K.INK, 1));
  if (open) {
    p.box(-9, -15, 9, -9, K.GREY, 3.4);
    p.box(-8, -14, 8, -9, K.INK, 1);
  } else p.box(-9, -10, 9, -8, K.GREY, 6);
});
const FINDS = [
  // what is in it
  drawing(13, 10, 6, 8, (p) => {
    p.box(-6, -7, 6, 1, K.INK, 2);
    p.box(-5, -6, 5, -3, K.MOSS, 6);
    p.box(-3, -5, 3, -4, K.INK, 1);
    for (const x of [-4, -1, 2]) p.box(x, -1, x + 2, 0, K.GREY, 5);
  }),
  drawing(13, 13, 6, 11, (p) => {
    p.box(-6, -11, 6, 1, K.DENIM, 4);
    p.box(-3, -11, 4, -7, K.GREY, 6);
    p.box(1, -10, 3, -7, K.DENIM, 2);
    p.box(-4, -5, 4, 1, K.SNOW, 7);
    for (const y of [-4, -2]) p.box(-3, y, 3, y + 1, K.GREY, 4);
  }),
  drawing(13, 14, 6, 12, (p) => {
    p.ell(0, -5, 5.4, 6, K.PINK, 5.6);
    p.box(-3, -8, 3, -3, K.MOSS, 7);
    p.put(-2, -6, K.INK, 1);
    p.put(1, -6, K.INK, 1);
    p.box(-1, -5, 1, -4, K.INK, 1);
    for (const x of [-3, 0, 2]) p.put(x, -1, K.GOLD, 7);
  }),
  drawing(15, 16, 7, 14, (p) => {
    p.box(-6, -13, 7, 1, K.CREAM, 6.6);
    p.box(-6, -13, 7, -12, K.CREAM, 5);
    for (const [y, w] of [
      [-10, 10],
      [-7, 8],
      [-4, 9],
      [-1, 6],
    ])
      p.box(-4, y, -4 + w, y + 1, K.INK, 3);
  }),
];
function digUp() {
  const c = CAPSULE,
    [x, y] = DIGAT,
    [, hi] = streetEnds(),
    from = [hi + 14, 302],
    spots = [
      [x - 15, y + 1],
      [x + 19, y + 2],
    ],
    ways = spots.map((s, i) => wayTo([from[0] + i * 12, from[1]], s)),
    there = Math.max(...ways.map((w) => w.long)) / 62;
  Object.assign(c, {
    at: clock,
    ways,
    comes: there,
    opens: there + DIGS + 0.8,
    stay: there + DIGS + 23 + Math.max(...ways.map((w) => w.long)) / 62,
  });
  const o = c.opens,
    wrong = shuffled([
      '"BY 2020, EVERYBODY HAS A FLYING CAR."',
      '"THE INTERNET IS JUST A PHASE."',
      '"NOBODY WILL EVER TALK TO A COMPUTER."',
      '"SEATTLE RENT WILL GO DOWN."',
    ]);
  play([
    ['digger0', 'X MARKS THE SPOT!', 0.6],
    ['digger1', 'A TIME CAPSULE! FROM 1999!', o, { up: 24 }],
    ['digger0', 'WHAT IS THIS THING?', o + FINDSAT[0] + 0.3, { up: 24 }],
    ['kory', 'A PAGER. DO NOT ANSWER IT.', o + FINDSAT[0] + 2],
    ['digger1', 'SOMEBODY 3D PRINTED THE SAVE ICON!', o + FINDSAT[1] + 0.2, { up: 24 }],
    ['digger0', 'THIS PET IS STILL ALIVE. IT IS FURIOUS.', o + FINDSAT[2] + 0.2, { up: 24 }],
    ['digger1', 'PREDICTIONS! ' + wrong[0], o + FINDSAT[3] + 0.2, { up: 24 }],
    ['digger0', wrong[1], o + FINDSAT[3] + 3.4, { up: 24 }],
    ['digger0', '"IT WILL RAIN."', o + FINDSAT[3] + 7.2, { up: -20, beside: -1 }],
    ['kory', 'ONE OUT OF THREE. I HAVE SHIPPED WORSE.', o + FINDSAT[3] + 9.4],
  ]);
}
onto(
  'lawn',
  todays((t, L) => {
    const c = CAPSULE,
      on = playing(c, t),
      a = t - c.at,
      X = DIGAT[0] - L,
      Y = DIGAT[1] - NARROW + oy;
    if (!onScreen(X, 30)) return;
    if (!on) {
      lyingAt(Y, () => blit(crossArt, X, Y));
      place(spadeArt, X - 9, Y + 2, 1, L);
      zoneAt('capsule', X + 2, Y, 13, 15, 3);
      return;
    }
    const dug = clamp((a - c.comes) / DIGS),
      closes = smooth(c.opens + 20.6, c.opens + 22, a),
      k = Math.round(8 * dug * (1 - closes));
    if (k > 0) lyingAt(Y, () => blit(heapArt(k), X, Y));
    else lyingAt(Y, () => blit(crossArt, X, Y));
    if (a < c.comes + 0.2 || a > c.comes + DIGS) place(spadeArt, X - 9, Y + 2, 1, L); // the first one digs with this, the second has brought another
    const up = smooth(c.opens - 0.7, c.opens - 0.1, a) * (1 - closes);
    if (up > 0)
      groundedAt(Y + 1, () =>
        tucked(
          chestArt(a > c.opens + 0.7 && closes === 0),
          X + 2,
          Y + Math.round((1 - up) * 18),
          Y + 1,
        ),
      );
    FINDS.forEach((art, i) => {
      const q = a - c.opens - FINDSAT[i],
        h = during(q, FINDSFOR[i], 0.5, 0.4);
      if (q > 0 && h > 0)
        groundedAt(Y + 2, () =>
          tucked(
            art,
            X + 2 + Math.round(Math.sin(t * 2) * 1),
            Y - 9 - Math.round(h * 17 - (1 - h) * 6),
            Y - 8,
          ),
        );
    });
    if (dug > 0 && dug < 1)
      stream(
        t,
        9,
        1.7,
        (q, i) =>
          put(
            X + 4 - q * (12 + cell(i, 961) * 10),
            Y - 2 - arch(q) * (8 + cell(i, 962) * 9),
            ink(K.HONEY, 3 + (i & 3)),
            15 * (1 - q * 0.6),
          ),
        960,
      ); // earth
    if (a > c.opens + FINDSAT[3] + 7 && a < c.opens + 23) rainsABit(t);
    zoneAt('capsule', X + 2, Y, 13, 15, 3);
  }),
);
// The last prediction comes true at once: a few drops of rain, only here.
const rainsABit = (t) => {
  const n = during(t - CAPSULE.at - CAPSULE.opens - FINDSAT[3] - 7, 4.4, 0.6, 1.2),
    [x, y] = DIGAT,
    X = x - lookingAt().M,
    Y = y - NARROW + oy;
  groundedAt(Y + 6, () => {
    stream(
      t,
      Math.round(26 * n),
      1.9,
      (q, i) => {
        const u = X + (cell(i, 964) - 0.5) * 64,
          v = Y - 62 + q * 64;
        streak(u, v, u - 1, v + 3, ink(WATER, 6));
      },
      963,
    );
    for (const [dx, dy, r] of [
      [-12, 0, 9],
      [0, -4, 12],
      [13, 1, 9],
    ])
      puff(X + dx, Y - 69 + dy, r * 1.5, r * 0.7, ink(WHITE, 5), 16 * n);
  });
};
afoot((t) => {
  const c = CAPSULE,
    a = t - c.at;
  if (!playing(c, t)) return [];
  const leaves = c.opens + 21.4;
  return c.ways.map((way, i) => {
    const o = thereAndBack(way, a, {
        sets: i * 0.1,
        home: leaves + i * 0.2,
        speed: 62,
        d: i ? -1 : 1,
      }),
      digging = a > c.comes + 0.2 && a < c.comes + DIGS;
    if (!o) return null;
    return {
      ...o,
      who: DIGGERS[i],
      name: 'digger' + i,
      hop: digging ? 0 : a > c.opens && a < c.opens + 1.2 ? Math.abs(Math.sin(a * 9)) * 4 : 0,
      then(X, Y, d) {
        if (digging) {
          const h = Math.sin(a * 8 + i * 2);
          spun(spadeArt, X + d * 7, Y - 4 - h * 3, d * (0.5 + h * 0.35), 1, 1);
        } else if (i) spun(spadeArt, X + d * 6, Y - 5, d * 0.2, 1, 1);
      },
    };
  });
});
gag('capsule', {
  colour: 'brown',
  title: 'TRAINING DATA FROM 1999',
  about:
    'Two kids dig up a time capsule, and check what people used to think the future would be like.',
  clue: 'X MARKS THE SPOT, IN THE YARD OF THE YELLOW HOUSE ON THE RIGHT.',
  hint: 'WHO PAINTED AN X ON THAT LAWN?',
  dry: true,
  hello: 'DIG HERE.',
  where: [[DIGAT[0] - 40, 250, DIGAT[0] + 60, 312]],
  on: CAPSULE,
  during: 'CLANK.',
  busy: 'DIG HERE. LATER.',
  time: TIME.DAY,
  otherwise: 'X.',
  start: () => digUp(),
});
clicks({
  digger: lines('1999? WERE THERE DINOSAURS?', 'MY GRANDMA IS FROM 1999!', 'FINDERS KEEPERS.'),
});
