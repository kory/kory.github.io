/* ---------- two people with coffee on the patio ---------- */
const jitters = act(12),
  buzz = (t) => (playing(jitters, t) ? (t * 26) & 1 : 0); // The effect of too much coffee.
const PATIO = [
  {
    x: 136,
    y: 402,
    d: 1,
    top: K.RED,
    shade: 3.4,
    leg: K.MOSS,
    hair: K.BROWN,
    tail: 1,
    rims: K.GREY,
    mug: K.TEAL,
    sip: 0,
  },
  {
    x: 178,
    y: 404,
    d: -1,
    top: K.CREAM,
    shade: 5.4,
    leg: K.INK,
    hair: K.AUBURN,
    curls: 1,
    rims: K.TAN,
    mug: K.PLUM,
    sip: 5.5,
  },
];
const sitter = creature('sitter', 30, 40, 14, 26, (p, i, f) => {
  // 0 listening, 1 blink, 2 a sip, 3 laughing, 4 a wave
  const o = PATIO[i],
    bob = f === 3 ? -0.7 : 0,
    hx = 0.8,
    hy = -15.4 + bob;
  if (o.tail) {
    p.tube(-2, hy - 2, -5, hy, 1.6, 1.6, o.hair, 2);
    p.tube(-5, hy, -5.6, hy + 5.6, 1.6, 0.9, o.hair, 2.4);
  }
  p.tube(-0.5, -1, 5, -0.4, 2.4, 2.2, o.leg, 3.4);
  p.tube(5, -0.4, 5.6, 7, 1.9, 1.5, o.leg, 3);
  p.tube(5.6, 8.2, 8, 8.4, 1.2, 1, K.INK, 3);
  p.tube(0, -3, 0.2, -10 + bob, 4, 3.9, o.top, o.shade);
  p.tube(0.6, -12, 0.8, -13, 1.4, 1.4, K.SKINA, 4);
  if (o.curls)
    for (let i = 0; i < 11; i++) {
      const a = 2.4 + i * 0.5;
      p.ell(hx + Math.cos(a) * 3.7, hy + Math.sin(a) * 3.6, 1.9, 1.9, o.hair, 3.4 + (i & 1) * 1.8);
    }
  else p.ell(hx - 0.4, hy - 0.8, 4, 3.8, o.hair, 2.4);
  p.ell(hx + 0.5, hy + 0.5, 3, 3.2, K.SKINA, 5.8, 0, 0.5);
  if (o.curls) {
    for (const [a, b] of [
      [-3.4, 3],
      [-3.8, 1],
      [-2, -3],
      [0.4, -3.6],
      [2.6, -2.9],
    ])
      p.ell(hx + a, hy + b, 1.6, 1.5, o.hair, 4.4);
  } else
    p.poly(
      [
        [hx - 3.6, hy],
        [hx - 2.6, hy - 3.8],
        [hx + 2, hy - 4],
        [hx + 3.6, hy - 1.8],
        [hx, hy - 2.2],
      ],
      o.hair,
      3,
    );
  eyes(p, [hx - 1, hx + 2], hy + 0.4, f === 1 || f === 3);
  for (const k of [-1, 2]) p.put(hx + k, hy + 1.4, o.rims, 5);
  p.put(hx + 0.6, hy + 0.4, o.rims, 5);
  p.put(hx - 2, hy + 0.4, o.rims, 5);
  if (f === 3) p.box(hx, hy + 2, hx + 2, hy + 3.4, K.RED, 2);
  else p.box(hx, hy + 2.4, hx + 2, hy + 3.4, K.RED, 4.6);
  const hand = f === 2 ? [3.6, -11.6] : f === 4 ? [6.4, -15] : [6, -5.6],
    bent = f === 2 ? [5, -6.4] : f === 4 ? [5.4, -9.4] : [3.4, -4.8];
  p.tube(2.2, -9.4 + bob, bent[0], bent[1], 1.6, 1.4, o.top, o.shade + 0.8);
  p.tube(
    bent[0],
    bent[1],
    hand[0],
    hand[1],
    1.2,
    1,
    o.curls || f === 2 ? o.top : K.SKINA,
    o.curls ? o.shade + 1 : 5.4,
  );
  p.ell(hand[0], hand[1], 1.2, 1.1, K.SKINA, 6);
  if (f !== 4) {
    const x = Math.round(hand[0] + 0.6),
      y = Math.round(hand[1]) - 4;
    p.box(x, y, x + 5, y + 6, o.mug, 5.6);
    p.box(x, y, x + 5, y + 1, K.SNOW, 7);
    p.box(x + 1, y, x + 4, y + 1, K.BROWN, 2);
    p.box(x + 1, y + 1, x + 2, y + 5, o.mug, 7);
    for (const [a, b] of [
      [5, 1],
      [6, 2],
      [6, 3],
      [5, 4],
    ])
      p.put(x + a, y + b, o.mug, 5);
    p.ell(
      x,
      y + 3.4,
      1.3,
      1.2,
      K.SKINA,
      6,
    ); /* A mug with coffee inside the rim, a highlight, and a handle. */
  }
});
const COOKIES = drawing(8, 2, 4, 1, (p) => {
  for (const x of [-3, -1, 1, 3]) p.put(x, 0, K.TAN, 4);
  for (const x of [-2, 0, 2]) p.put(x, -1, K.TAN, 5);
  p.put(0, -1, K.BROWN, 1);
  p.put(-3, 0, K.BROWN, 1);
});
// In the rain they take their coffee inside, to the house behind us. in: how far they have got. Their voices still come from there.
const SIPPING = { last: 0 },
  STOOD_UP = PATIO.map((o, i) => ({
    h: 32 - i,
    top: o.top,
    leg: o.leg,
    skin: K.SKINA,
    hair: o.hair,
    bun: !i,
    long: i,
    bag: o.mug,
  }));
const patioDoor = (o) => {
  if (o.tall !== H) {
    o.tall = H;
    o.way = route([
      [o.x + 6 * o.d, o.y + 8],
      [o.x + 14 * o.d, H - oy + 56],
    ]);
  }
  return o.way;
};
afoot((t) => {
  const s = SIPPING,
    dt = tick(s, t),
    rain = HOMETIME.rain;
  return PATIO.flatMap((o, i) => {
    const way = patioDoor(o),
      { long } = way;
    o.in = clamp(
      (o.in || 0) + (rain ? (t - DRIZZLE.began > 6.5 + i * 1.2 ? 26 : 0) : -26) * dt,
      0,
      long,
    );
    if (!o.in || o.in === long) return [];
    return [
      { ...strides(way, o.in, !rain), moving: true, who: STOOD_UP[i], name: 'patio' + i, tall: 32 },
    ];
  });
});
function patio(t, L) {
  PATIO.forEach((o, i) => {
    if (o.in) {
      if (o.in === patioDoor(o).long) zone('patio' + i, o.x - L - 6, H - 7, o.x - L + 6, H);
      return;
    }
    const X = o.x - L,
      Y = o.y + oy,
      q = (t + o.sip) % 11,
      a = ago('patio' + i),
      f =
        a < 2.6 ? 4 : q > 9.2 ? 2 : (t + i * 6) % 13 < 1.2 ? 3 : (t * 1.1 + i) % 3.7 < 0.16 ? 1 : 0;
    if (!onScreen(X, 20)) return;
    zoneAt('patio' + i, X, Y, 7, 21, 8);
    place(sitter(i, f), X + buzz(t + i * 0.02), Y, o.d, L);
    if (f !== 4 && f !== 2)
      stream(t, 5, 0.5, (q, k) => {
        dots(
          X + o.d * 9 + Math.sin(q * 7 + i) * 1.6,
          Y - 11 - q * 9,
          [
            [0, 0],
            [0, 1],
          ],
          ink(WHITE, 7),
          ((1 - q) * 13) | 0,
        );
      });
  }); // steam
  const px = 157 - L,
    py = 400 + oy;
  fill(px - 4, px + 5, py + 1, py + 2, ink(SLATE, 6));
  spun(COOKIES, px, py, 0); // cookies
}
gag('patio', {
  ends() {
    jitters.at = -99;
  },
  colour: 'brown',
  title: 'ONE MORE EPOCH',
  about: 'The two on the patio have had far too much coffee.',
  dry: true,
  soaked: ['THIS CUP IS HALF RAIN.', 'WE CAN SEE EVERYTHING FROM IN HERE, TOO.'],
  where: ['garden'],
  hint: 'THOSE TWO COULD USE 3 MORE COFFEES.',
  clicks: 3,
  on: jitters,
  during: speak,
  before: [speak, 'OK, ONE MORE CUP.'],
  start() {
    jitters.at = clock;
    play([
      ['patio0', 'ONE MORE EPOCH!'],
      ['patio1', 'I CAN SEE THROUGH TIME.', 1.4],
      ...(PARCEL.home < 2
        ? [
            ['patio1', 'DO NOT BUY THE SECOND GPU.', 4.8],
            ['kory', 'SO THE THIRD ONE IS FINE?', 7.6],
          ]
        : [
            ['patio1', 'DO NOT BUY THE SECOND GPU.', 4.8],
            ['kory', 'YOU COULD HAVE SAID THAT EARLIER.', 7.6],
            ['patio1', 'I DID. TOMORROW.', 10.6],
          ]),
    ]);
  },
});
