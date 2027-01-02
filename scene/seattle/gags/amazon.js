/* ---------- the Amazon van, and a driver who can't stop delivering ---------- */
const AMAZON = stops(29),
  CARTONS = [],
  PILE = { x: 194, y: 270 },
  POUR = 9.6,
  RETURNS = 18.6,
  FLIGHT_OF_BOX = 0.7;
[10, 10, 9, 9, 8, 8, 7, 6, 5, 4, 3].forEach((n, row) => {
  for (let i = 0; i < n; i++)
    CARTONS.push({
      x: PILE.x + (i - (n - 1) / 2) * 7.4 + (cell(i, 310 + row) - 0.5) * 2,
      y: PILE.y - row * 6 + (row ? 0 : (cell(i, 330) * 2) | 0),
      wide: (6 + cell(i, 320 + row) * 3) | 0,
    });
});
// The times when each box leaves the van: a few at first, then many. They all return at the end, the top ones first.
CARTONS.forEach((b, i) => {
  const k = i / CARTONS.length;
  b.out = 1.6 + POUR * Math.sqrt(k) + (i < 3 ? i * 0.35 : 0);
  b.back = RETURNS + (1 - k) * 4;
});
const SMALLPRINT = [
  '.........#...........',
  '###..#.#...####...##.',
  '#..#.##..#.#.#.#.#.##',
  '#..#.#...#.#.#.#.##..',
  '###..#...#.#.#.#..###',
  '#....................',
  '#....................',
]; // prime
const parcelVan = portrait(100, 50, (p) => {
    // the electric one, from a photo: tall and round, dark slate blue, black below, with a light blue smile
    p.poly(
      [
        [0, -9],
        [0, -14],
        [2, -17],
        [9, -21],
        [19, -37],
        [24, -40],
        [31, -42],
        [93, -42],
        [96, -40],
        [98, -34],
        [98, -9],
      ],
      NAVY,
      (x, y) => (y < -40 ? 4 : y < -37 ? 2.8 : 1.9 - (y + 20) * 0.025),
    );
    for (const x of [31, 48, 64, 80]) p.box(x, -41, x + 1, -11, NAVY, 0.6);
    p.line(24, -38, 95, -38, NAVY, 1);
    p.poly(
      [
        [11, -21],
        [20, -35],
        [22, -36],
        [22, -23],
        [16, -20],
      ],
      GLASS,
      1.6,
    );
    p.poly(
      [
        [17, -23],
        [22, -35],
        [29, -36],
        [29, -23],
        [18, -22],
      ],
      GLASS,
      1.8,
    );
    p.line(16, -22, 23, -36, NAVY, 2);
    p.line(24, -25, 27, -33, GLASS, 5.4);
    p.box(10, -25, 13, -20, DARK, 2);
    p.box(27, -20, 29, -17, DARK, 1.6); // panels, windshield, window, mirror, handle
    p.poly(
      [
        [0, -11],
        [31, -11],
        [32, -12],
        [98, -12],
        [98, -6],
        [95, -4],
        [2, -4],
        [0, -6],
      ],
      DARK,
      2.4,
    );
    p.line(32, -12, 96, -12, DARK, 3.6);
    p.box(20, -5, 30, -4, AZURE, 6); // black all along the bottom, and a lit step
    const prime = logo(33, 21, (...dot) => p.put(...dot)),
      smile = logo(58, 34, (x, y, q = 6) => p.put(x, y, AZURE, q));
    pattern(SMALLPRINT).forEach(([u, v]) => prime(u, v - 35, WHITE, 7));
    for (let u = 0; u < 30; u++) {
      const k = u / 29,
        y = -31 + Math.round(Math.sin(k * 2.75) * 6.4),
        thick = u < 4 ? 1 : u < 9 ? 2 : 3;
      for (let v = 0; v < thick; v++) smile(u, y + v - 1);
    }
    for (const [u, v] of [
      [25, -33],
      [26, -33],
      [27, -33],
      [28, -33],
      [29, -33],
      [30, -33],
      [31, -33],
      [32, -33],
      [31, -32],
      [32, -32],
      [31, -31],
      [32, -31],
      [31, -30],
      [31, -29],
      [30, -28],
      [30, -27],
    ])
      smile(u, v, 6.6); // the arrow at its end
    p.line(94, -41, 97, -34, TAIL, 5.6);
    p.box(96, -34, 98, -18, TAIL, 5.6);
    p.box(97, -32, 98, -20, TAIL, 7);
    p.box(0, -16, 3, -14, LAMP, 7);
    p.box(1, -9, 3, -8, DAFF, 6);
    p.box(33, -9, 35, -8, DAFF, 6);
    p.box(92, -9, 94, -8, TAIL, 5); // a red light all the way up the back
    for (const x of [12, 81]) {
      p.ell(x, -6, 8, 7.6, DARK, 1);
      p.ell(x, -5, 6.2, 6.2, DARK, 0.5);
      p.ell(x, -5, 3.2, 3.2, DARK, 3.4);
      p.put(x, -5, SLATE, 5);
    }
  }),
  THROWER = { h: 25, top: K.DENIM, leg: K.INK, skin: K.SKINC, hair: K.INK, hat: K.INK, push: 1 },
  SHOPPER = { top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.BROWN, long: 1 };
const cartonArt = sheet(12, 6, 0, 6, (p, wide) => {
    // cardboard, tape, and the same smile
    grid(0, wide, -6, 0, (u, v) =>
      p.put(u, v, K.TAN, v === -6 ? 6 : u === wide - 1 ? 2 : v === -1 ? 3 : 5),
    );
    const mid = wide >> 1;
    p.put(mid, -6, K.CREAM, 5);
    p.put(mid, -5, K.CREAM, 4);
    for (let u = 1; u < wide - 2; u++) p.put(u, -3 + (u > 1 && u < wide - 3 ? 1 : 0), K.BROWN, 3);
  }),
  carton = (x, y, wide) => blit(cartonArt(wide), x - wide / 2, y);
const onLawn = (b, a) => a >= b.out + FLIGHT_OF_BOX && a < b.back;
function boxPile(t, L) {
  // on the neighbour's lawn, up to the roof
  const a = stoodFor(AMAZON, t);
  if (THIEF.kind === 'thief' || a < 1 || a > AMAZON.stay || !onScreen(PILE.x - L, 50)) return;
  let top = PILE.y;
  const X = PILE.x - L;
  const up = during(a - 12.2, RETURNS - 11, 0.5, 1.4);
  if (up > 0) {
    const f = (t * 6) & 3;
    cast(
      once((SHOPPER.poses ||= {}), f, () => resident(SHOPPER, f, false)),
      X,
      Math.round(PILE.y - 68 + oy + (1 - up) * 26 + 13),
      1,
    );
  } // up to the waist in cardboard
  for (const b of CARTONS)
    if (onLawn(b, a)) {
      carton(b.x - L, b.y + oy, b.wide);
      top = Math.min(top, b.y - 6);
    }
  if (top < PILE.y) zone('shopper', X - 34, top + oy - (up > 0 ? 14 : 0), X + 34, PILE.y + oy);
}
/* The other version: three boxes, and somebody who doesn't live there takes them. The first contains glitter, the second a raccoon, and the third is larger than the thief. */
const raccoonArt = creature('raccoon', 18, 16, 9, 14, (p, blink) => {
  p.tube(0, 0, 0, -4, 3, 2.8, K.GREY, 3);
  p.ell(0, -7, 3.6, 2.9, K.GREY, 4.4);
  for (const k of [-1, 1]) {
    p.ell(k * 2.8, -9.6, 1.2, 1.2, K.GREY, 3);
    p.box(k * 2 - 1, -8, k * 2 + 1, -6, K.INK, 0.6);
    if (!blink) p.put(k < 0 ? -2 : 1, -7, K.SNOW, 7);
    p.ell(k * 2.6, -2, 1, 0.9, K.INK, 2);
  }
  p.box(-1, -6, 1, -4, K.SNOW, 6);
  p.put(0, -5, K.INK, 0);
  p.put(-1, -5, K.INK, 0);
});
const THIEF = act(0, { way: null, kind: 'pile' }),
  LOOTS = [
    { x: 172, wide: 8, high: 7, out: 1.2 },
    { x: 190, wide: 12, high: 10, out: 2.5 },
    { x: 214, wide: 24, high: 19, out: 3.9 },
  ],
  LOOTROW = 288,
  CREEP = { h: 24, top: K.GREY, leg: K.INK, skin: K.SKINA, hair: K.INK, hat: K.INK, push: 1 },
  THIEFDECK = [],
  POOF = 1.3,
  STEP2 = 4.4,
  PEEK = 6,
  STEP3 = 10,
  TAKEN2 = 12,
  CARRIED = 5;
const lootArt = sheet(30, 30, 15, 27, (p, wide, high, wheels) => {
  const a = -(wide >> 1),
    up = wheels ? 3 : 0;
  p.box(a, -high - up, a + wide, -up, K.TAN, (u, v) =>
    v === -high - up ? 6.6 : u > a + wide - 3 ? 3 : 5,
  );
  p.box(-1, -high - up, 1, -up, K.CREAM, 5);
  for (let u = a + 3; u < a + wide - 4; u++)
    p.put(u, -(high >> 1) - up + (u > a + 4 && u < a + wide - 6 ? 1 : 0), K.BROWN, 3);
  if (wheels) {
    for (const x of [a + 4, a + wide - 5]) {
      p.ell(x, -2, 2.8, 2.6, K.INK, 1.4);
      p.put(x, -2, K.GREY, 6);
    }
    p.box(a + wide - 2, -high, a + wide, -high + 3, LAMP, 7);
  }
});
const thiefAt = (t) => t - THIEF.at - THIEF.comes,
  dragged2 = (b) => 30 * (b - TAKEN2) ** 2 + 20 * (b - TAKEN2);
onto('lawn', (t, L) => {
  const th = THIEF;
  if (th.kind !== 'thief' || !playing(th, t)) return;
  const a = t - th.still,
    b = thiefAt(t);
  LOOTS.forEach((o, i) => {
    const q = (a - o.out) / FLIGHT_OF_BOX;
    if (q < 1 || (i === 0 && b > POOF) || (i === 1 && b > PEEK)) return;
    const away = i === 2 && b > TAKEN2 ? dragged2(b) : 0,
      X = o.x + away - L,
      Y = LOOTROW - NARROW + oy + Math.min(12, away * 0.2);
    if (away && X > W + 40) return;
    place(lootArt(o.wide, o.high, i === 2 && b > TAKEN2 - 0.8), X, Y, 1, L, away && (t * 12) & 1);
    if (i === 2) zoneAt('bigbox', X, Y, 12, 22, 0);
  });
  if (b > PEEK) {
    // The raccoon leaps onto his head, and they run off to the left.
    const base = LOOTROW - NARROW + oy,
      up = clamp((b - PEEK) / 0.45),
      off = b - STEP3 + 0.4,
      q = clamp(off / 1),
      runs = Math.max(0, off - 1),
      head = LOOTS[1].x - 9 + Math.sin(t * 6) * 5,
      x = off > 0 ? LOOTS[1].x - 9 - q * 30 - runs * 66 : lerp(LOOTS[1].x, head, up),
      y =
        base -
        (off > 0
          ? lerp(18, 0, q) + arch(q) * 12 + (runs ? Math.abs(Math.sin(t * 11)) * 3 : 0)
          : lerp(4, 18, up) + arch(up) * 14 + Math.abs(Math.sin(t * 7)) * 2);
    if (x - L > -20) {
      groundedAt(base + 2, () => blit(raccoonArt(false), x - L, y, -1));
      zoneAt('stowaway', x - L, y, 8, 13, 1);
    }
  }
});
afoot((t) => {
  const th = THIEF,
    b = thiefAt(t);
  if (th.kind !== 'thief' || !playing(th, t) || !th.way) return [];
  const s = (b + th.way.long / 52) * 52;
  if (s < 0) return [];
  const glitters = b > POOF;
  let o =
      s < th.way.long
        ? strides(th.way, s)
        : { x: LOOTS[0].x - 9, y: LOOTROW + 1, d: 1, moving: false },
    hop = 0;
  const goes = (from, to, when, secs) => {
    if (b > when) {
      const q = clamp((b - when) / secs);
      o = { x: lerp(from, to, q), y: LOOTROW + 1, d: 1, moving: q < 1, walked: (b - when) * 30 };
    }
  };
  goes(LOOTS[0].x - 9, LOOTS[1].x - 9, STEP2 - 1, 0.9);
  goes(LOOTS[1].x - 9, LOOTS[2].x - 17, STEP3 + 0.2, 0.9);
  if (b > PEEK && b < STEP3 - 0.4) {
    o = {
      ...o,
      x: o.x + Math.sin(t * 6) * 5,
      moving: true,
      walked: t * 60,
      d: Math.cos(t * 6) > 0 ? 1 : -1,
    };
  }
  const jump = clamp((b - TAKEN2 + 0.4) / 0.4);
  if (jump > 0) {
    o = { ...o, x: lerp(LOOTS[2].x - 17, LOOTS[2].x, jump), moving: false };
    hop = 21 * jump + arch(jump) * 8;
  }
  if (b > TAKEN2) {
    const u = dragged2(b);
    if (LOOTS[2].x + u - lookingAt().M > W + 40) return [];
    o = { x: LOOTS[2].x + u, y: LOOTROW + 1 + Math.min(12, u * 0.2), d: 1, moving: false };
    hop = 21;
  }
  return [
    {
      ...o,
      who: CREEP,
      name: 'thief',
      hop: hop || (b > POOF && b < POOF + 1 ? Math.abs(Math.sin(t * 12)) * 4 : 0),
      then(X, Y) {
        if (glitters)
          for (let i = 0; i < 14; i++)
            if (cell(i, 905 + ((t * 3) | 0)) > 0.35)
              put(
                X - 4 + cell(i, 903) * 9,
                Y - 22 + cell(i, 904) * 20,
                ink([K.PINK, K.GOLD, K.TEAL][i % 3], 7),
              );
      },
    },
  ];
});
function thiefComes(park, n) {
  const th = THIEF,
    lo = streetEnds()[0],
    way = wayTo([lo - 12, 302], [LOOTS[0].x - 9, LOOTROW + 1]),
    walk = way.long / 52,
    at = park.still - clock,
    T = at + 7 + walk;
  Object.assign(th, { at: clock, still: park.still, comes: T, way, stay: T + TAKEN2 + CARRIED });
  leavesAt(AMAZON, park.still + 6.2);
  play([
    [n, 'DELIVERY!'],
    ['thrower', 'JUST LEAVE IT ANYWHERE. THEY SAID.', at + 4.6],
    ['thief', 'HEHEHE. FREE STUFF.', T - 1.6],
    ['thief', 'GLITTER?!', T + POOF + 0.2],
    ['thief', 'THIS ONE IS MOVING. MUST BE A PHONE.', T + STEP2 - 0.6],
    ['stowaway', 'HISSSS!', T + PEEK + 0.2],
    ['thief', 'IT IS ON MY HEAD! IT IS ON MY HEAD!', T + PEEK + 1.6],
    ['thief', 'OK. ONE MORE.', T + STEP3 + 0.2],
    ['bigbox', 'THANK YOU FOR CHOOSING EXPRESS.', T + TAKEN2 + 0.2, { up: 30 }],
    [
      'kory',
      nextLine(['HE GOT SAME DAY DELIVERY.', 'RETURN TO SENDER.'], 'sameday'),
      T + TAKEN2 + 1.8,
    ],
  ]);
  th.pops = false;
  return true;
}
onto('lawn', (t) => {
  const th = THIEF,
    b = thiefAt(t);
  if (th.kind === 'thief' && playing(th, t) && b > POOF && firstIn(th, 'pops')) {
    groundedAt(LOOTROW - NARROW + oy + 2, () =>
      spray(
        LOOTS[0].x - lookingAt().M,
        LOOTROW - NARROW + oy - 8,
        80,
        [-46, 46],
        [-70, -14],
        [ink(K.PINK, 7), ink(K.GOLD, 7), ink(K.TEAL, 7), ink(K.SNOW, 7)],
        { g: 60, life: 2.2, s: 1 },
      ),
    );
  }
});
function amazon(x, y, bump, L) {
  driveBy('amazon', 42, [95, -24])(parcelVan, x, y, bump, L);
  const a = stoodFor(AMAZON);
  if (a < 0.3 || a > standsFor(AMAZON)) return;
  const sneaky = THIEF.kind === 'thief',
    hx = x + 108,
    busy = sneaky
      ? LOOTS.some((o) => a > o.out - 0.1 && a < o.out + 0.3)
      : CARTONS.some(
          (b) =>
            (a > b.out - 0.1 && a < b.out + 0.2) ||
            (a > b.back + FLIGHT_OF_BOX - 0.2 && a < b.back + FLIGHT_OF_BOX + 0.1),
        ),
    p = pose(THROWER, -1, person);
  named('thrower', () => place(p, hx, y + 3, 1, L, busy ? (clock * 12) & 1 : 0));
  if (sneaky) {
    for (const o of LOOTS) {
      const q = (a - o.out) / FLIGHT_OF_BOX;
      if (q >= 0 && q < 1)
        groundedAt(y + 1, () =>
          blit(
            lootArt(o.wide, o.high, false),
            ...inAnArc(q, [hx + 6, y - 12], [across(o.x - L), LOOTROW - NARROW + oy], 26),
          ),
        );
    }
    return;
  }
  for (const b of CARTONS)
    for (const [q, home] of [
      [(a - b.out) / FLIGHT_OF_BOX, 0],
      [(a - b.back) / FLIGHT_OF_BOX, 1],
    ])
      if (q >= 0 && q < 1) {
        const k = home ? 1 - q : q;
        carton(...inAnArc(k, [hx + 6, y - 12], [across(b.x - L), b.y + oy], 26), b.wide);
      }
}
drives({ wait: 13, speed: 76, body: 98, pullsIn: 120, long: 130, draw: amazon });
onto('lawn', boxPile);
gag('amazon', {
  colour: 'orange',
  title: 'SAME DAY REGRET',
  about: 'The Amazon van unloads a mountain of boxes at one house, and then takes it all back.',
  hello: 'YOUR PACKAGE IS 1 STOP AWAY.',
  where: () => ['road', plotOf(DROPSAT())], // The house that receives all the boxes.

  hint: 'WHAT DID THE NEIGHBORS ORDER NOW?',
  hinted: { passing: true },
  on: [AMAZON, THIEF],
  kinds: {
    pile: ['SAME DAY', 'They ordered everything, and sent it all back.'],
    thief: [
      'PORCH PIRATE',
      'Somebody came for the boxes. The boxes were ready for him.',
      'NOT EVERYBODY WHO COMES FOR A PACKAGE LIVES THERE.',
    ],
  },
  kind: () => THIEF.kind,
  during: 'PLEASE SIGN FOR ALL OF IT.',
  start({ n, z }) {
    const park = parkAt(
      AMAZON,
      ONROAD.turned ? beforeVan(3, inView(W * 0.3)) : beforeVan(124, inView(W * 0.1)),
      (at, aside) => !aside || roomFor(at + fromNose(108), 329 - aside, 6),
    );
    if (!park) return false;
    THIEF.kind = oneOf(THIEFDECK, ['pile', 'thief']);
    if (THIEF.kind === 'thief') return thiefComes(park, n);
    leavesAt(AMAZON, park.still + 26.4);
    play(
      [
        [n, 'DELIVERY!'],
        ['thrower', 'ONE...', 1.7],
        ['thrower', 'TWO...', 3.4],
        ['thrower', 'UH. MANY.', 5.6],
        ['kory', 'DID THEY NOT GET A VAN YESTERDAY?', 8.4],
        ['shopper', 'IT WAS ALL ON SALE!', 12.4],
        ['thrower', 'DO YOU NEED ANY OF IT?', 14.5],
        ['shopper', '...NO. TAKE IT BACK.', RETURNS - 1.8],
        ['thrower', 'SEE YOU TOMORROW.', RETURNS + 5],
        ['door1', 'OOH! A LIGHTNING DEAL!', RETURNS + 6.8],
      ],
      park.still - clock,
    );
  },
});
clicks({
  shopper: lines(
    'I ORDERED IT ALL AT 2 AM.',
    'SHIPPING WAS FREE! I BASICALLY MADE MONEY.',
    'I CAN QUIT ANY TIME I WANT.',
  ),
  bigbox: lines('DO NOT SHAKE.', 'THIS SIDE UP. PLEASE.'),
  stowaway: lines('HISSSS!', 'I WAS ON SALE.'),
  thief: lines('I LIVE HERE. HONEST.', 'IT WAS LIKE THIS WHEN I CAME.'),
  thrower: lines('I DO NOT ASK QUESTIONS.', 'THIS IS JUST THE FIRST VAN.', 'IS THERE A BACK DOOR?'),
});
const DROPSAT = () => DOORS.findIndex((d) => Math.abs(d.x - PILE.x) < 40);
occupies(DROPSAT, AMAZON);
occupies(DROPSAT, THIEF);
