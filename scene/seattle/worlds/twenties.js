/* ---------- the 1920s: steamers and sailing ships, black cars, a biplane and bowler hats. gags/timejump.js leads there ---------- */
const horseless = portrait(48, 34, (p) => {
  // All cars are black, as Henry Ford is said to have wanted.
  p.box(13, -28, 43, -26, DARK, 3.4);
  p.box(15, -26, 41, -25, DARK, 1);
  for (const x of [15, 27, 40]) p.line(x, -26, x, -15, DARK, 2);
  p.box(16, -25, 27, -16, GLASS, 4);
  p.box(28, -25, 40, -16, CREAM, 3);
  p.box(34, -23, 39, -18, GLASS, 3);
  p.poly(
    [
      [14, -16],
      [43, -16],
      [44, -6],
      [13, -6],
    ],
    DARK,
    (x, y) => 2.8 - (y + 16) * 0.1,
  );
  p.box(4, -15, 14, -7, DARK, 3);
  p.box(4, -15, 14, -14, DARK, 5);
  p.box(3, -16, 5, -6, DAFF, 4);
  p.box(14, -16, 43, -15, DARK, 5);
  for (const x of [7, 10]) p.line(x, -13, x, -9, DARK, 1);
  p.ell(3, -12, 1.5, 1.6, LAMP, 6);
  p.box(20, -5, 34, -4, DARK, 4);
  for (const x of [9, 38]) {
    p.ell(x, -5.6, 6, 6, DARK, 0.8);
    p.ell(x, -5.6, 4.7, 4.7, SAND, 4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TURN;
      p.line(x, -6, x + Math.cos(a) * 4.4, -6 + Math.sin(a) * 4.4, WOOD, 3);
    }
    p.ell(x, -5.6, 1.2, 1.2, DARK, 3);
  }
  p.tube(2, -10, 9, -13.4, 0.9, 0.9, DARK, 4);
  p.tube(9, -13.4, 17, -6, 0.9, 0.9, DARK, 4);
  p.tube(31, -10, 38, -13, 0.9, 0.9, DARK, 4);
  p.tube(38, -13, 45, -8, 0.9, 0.9, DARK, 4);
});
const antique = (c, L) => {
  const x = c.x + (c.w - 48) / 2 - L;
  facing(c.turned, x, 48, () => blit(horseless, x, c.y + oy, 1, NIGHT.level ? parkedInks() : LUT));
  zone('horseless' + c.id, x, c.y + oy - 28, x + 48, c.y + oy);
}; // It stands in the place of a modern house.
const SHIPS = {
  steamer: [[-1, 20]],
  schooner: [],
  battleship: [
    [-5, 24],
    [4, 24],
  ],
  tug: [[-2, 12]], // The position of the chimneys.
};
const shipArt = sheet(120, 46, 58, 42, (p, kind) => {
  const I = K.INK,
    S = K.SNOW,
    G = K.GREY,
    B = K.BROWN,
    line = (...at) => p.line(...at);
  if (kind === 'steamer') {
    // One of the small steamers that connected the towns before there were car ferries.
    p.poly(
      [
        [-28, -5],
        [28, -7],
        [24, 1],
        [-26, 1],
      ],
      S,
      6,
    );
    p.box(-26, 0, 24, 1, K.RED, 3);
    p.box(-23, -9, 21, -5, S, 7);
    p.box(-24, -10, 22, -9, B, 4);
    for (let x = -21; x < 20; x += 3) p.box(x, -8, x + 2, -6, I, 2);
    p.box(-17, -13, 15, -10, S, 6.4);
    p.box(-18, -14, 16, -13, B, 4);
    for (let x = -15; x < 14; x += 4) p.box(x, -12, x + 2, -11, I, 2);
    p.box(9, -18, 15, -14, B, 5);
    p.box(10, -17, 14, -16, I, 2);
    p.box(-4, -21, 1, -14, I, 2);
    p.box(-4, -19, 1, -17, K.RED, 5);
    line(-20, -10, -20, -21, B, 4);
    line(20, -8, 20, -20, B, 4);
  } else if (kind === 'schooner') {
    // A ship that took lumber to California and returned with sugar.
    p.poly(
      [
        [-40, -5],
        [38, -5],
        [47, -9],
        [38, 1],
        [-37, 1],
      ],
      B,
      (x, y) => 3 - y * 0.1,
    );
    line(-40, -5, 44, -7, S, 6);
    p.box(-36, -9, -26, -5, K.CREAM, 5);
    line(44, -8, 54, -12, B, 4);
    for (const m of [-24, -1, 21]) {
      line(m, -5, m, -37, B, 4);
      line(m, -7, m - 17, -8, B, 3);
      p.poly(
        [
          [m - 1, -9],
          [m - 16, -10],
          [m - 12, -26],
          [m - 1, -29],
        ],
        K.CREAM,
        (x) => 6.6 - (m - x) * 0.1,
      );
      p.poly(
        [
          [m - 1, -30],
          [m - 10, -27],
          [m - 1, -36],
        ],
        K.CREAM,
        5.4,
      );
    }
    p.poly(
      [
        [23, -9],
        [52, -12],
        [23, -32],
      ],
      K.CREAM,
      6,
    );
    p.poly(
      [
        [23, -14],
        [44, -12],
        [23, -28],
      ],
      K.CREAM,
      5,
    );
  } else if (kind === 'battleship') {
    // A battleship, then new in Bremerton. It is dark and has guns, funnels and basket masts, so it looks nothing like the carrier.
    p.poly(
      [
        [-52, -7],
        [-20, -6],
        [24, -6],
        [55, -10],
        [50, 1],
        [-48, 1],
      ],
      I,
      (x, y) => 4.4 - y * 0.12,
    );
    line(-52, -7, -20, -6, G, 5);
    line(-20, -6, 24, -6, G, 4);
    line(24, -6, 55, -10, G, 5);
    p.box(-48, 0, 50, 1, I, 1);
    for (let x = -40; x < 42; x += 5) p.put(x, -3, I, 0);
    for (const [x, y, d] of [
      [-41, -7, -1],
      [-29, -11, -1],
      [30, -11, 1],
      [42, -8, 1],
    ]) {
      p.box(x - 4, y - 4, x + 5, y, I, 4);
      line(x - 4, y - 4, x + 4, y - 4, G, 6);
      for (const v of [-3, -1]) line(x + d * 5, y + v, x + d * 14, y + v - 1, I, 2);
      if (y < -10) p.box(x - 2, y, x + 3, -6, I, 3);
    }
    p.box(-21, -11, 22, -6, G, 1);
    line(-21, -11, 21, -11, G, 6);
    p.box(-9, -14, 10, -11, G, 2);
    for (let x = -18; x < 20; x += 3) p.put(x, -9, I, 0);
    for (const x of [-7, 2]) {
      p.box(x, -23, x + 5, -13, I, 2);
      p.box(x, -20, x + 5, -19, G, 6);
      p.put(x, -16, G, 4);
    }
    for (const x of [-15, 15]) {
      for (let y = -11; y > -32; y--) {
        const w = 3.4 - (-11 - y) * 0.11;
        p.put(Math.round(x - w), y, I, 3);
        p.put(Math.round(x + w), y, I, 3);
        if ((y & 3) === 0) for (let u = Math.round(x - w); u < x + w; u++) p.put(u, y, I, 4);
      }
      p.box(x - 3, -35, x + 4, -31, I, 3);
      line(x - 3, -35, x + 3, -35, G, 6);
      line(x, -40, x, -35, I, 4);
    }
    line(-15, -39, -48, -9, I, 5);
    line(15, -39, 50, -12, I, 5);
    p.box(-51, -13, -46, -10, K.RED, 5);
    line(-51, -13, -51, -7, I, 4); // rigging, and a flag at the stern
  } else {
    p.poly(
      [
        [-10, -3],
        [11, -6],
        [9, 1],
        [-9, 1],
      ],
      I,
      2.6,
    );
    line(-10, -3, 11, -6, K.RED, 5);
    p.box(-5, -7, 5, -3, K.CREAM, 6);
    p.box(1, -11, 6, -6, B, 5);
    p.box(2, -10, 5, -8, I, 2);
    p.box(-4, -13, 0, -7, I, 2);
    p.box(-4, -11, 0, -10, K.GOLD, 6);
  }
});
function oldShip(kind, X, y, t, d = 1) {
  // It replaces a modern ship.
  const half = { steamer: 28, schooner: 40, battleship: 50, tug: 10 }[kind];
  blit(shipArt(kind), X, y, d, FAINT);
  speckle(X - half, y + 1, half * 2, ink(SIDE, 7), {
    seed: 60 - half,
    tick: 20 + ((t * 2) | 0),
    zig: true,
  });
  for (const [u, v] of SHIPS[kind])
    stream(
      t,
      10,
      0.16,
      (q) =>
        puff(X + d * u - q * 26, y - v - q * 13, 1 + q * 5, 1 + q * 3, ink(K.INK, 4), 9 * (1 - q)),
      u + 50,
    );
  zoneAt(kind, X, y, half, { steamer: 20, schooner: 30, battleship: 30, tug: 12 }[kind], 3); // Each has its own name, so that its words appear above the right ship.
}
const bowlerArt = drawing(7, 4, 3, 3, (p) => {
    p.box(-3, 0, 4, 1, K.INK, 2);
    p.box(-2, -3, 3, 0, K.INK, 3);
    p.box(-2, -3, 3, -2, K.INK, 4);
  }),
  bowler = (x, y) => spun(bowlerArt, x, y, 0);
const wings = (bar) => {
  for (const d of [-1, 1]) {
    for (const z of [-0.06, -0.02])
      bar([0, 0.058, z], [d * 0.46, 0.05, z], 0.013, K.SNOW, z < -0.05 ? 3.4 : 5.4);
    for (const x of [0.18, 0.4])
      bar([d * x, 0.052, -0.02], [d * x, -0.088, -0.02], 0.006, K.BROWN, 4);
  }
}; // The second pair of wings.
// The traffic of the 1920s. The cars rattle. OLDSTREET: the position of the view when it began.
const OLDSTREET = { trip: -1, edge: 0 };
function dayTraffic(t, L, a) {
  if (OLDSTREET.trip !== JUMP.at) Object.assign(OLDSTREET, { trip: JUMP.at, edge: L });
  for (const [i, start] of [10.6, 14.4, 18.6].entries()) {
    const X = OLDSTREET.edge + W + 90 - (a - start + 1.1) * 62 - L;
    if (onScreen(X, 120))
      driveBy('horseless' + (8 + i), 28)(horseless, X, 317 + oy, Math.sin(t * 17) > 0.3 ? 1 : 0, L);
  }
}
// The other world spreads from where the car disappeared. The present returns from there as well.
world('twenties', {
  during: JUMP,
  begins: LEAPS,
  ends: TAKEOFFS[1].to,
  from: () => [W * 0.74, ALOFT],
  look: 'float l = dot(c, vec3(77, 150, 29)) / 256.; c = mix(c, vec3(min(255., l * 1.08 + 12.), l * .9 + 6., l * .66 + 2.), .8);', // brown and faded
  instead: {
    ferry(t, L, wtop) {
      const [x, d] = shuttle(t, berth('ferry').x, berth('ferry').d, 0.63);
      oldShip('steamer', x - L, wtop + 13 + bobbing(t), t, d < 0 ? -1 : 1);
    },
    watertaxi(t, L, wtop) {
      const [x, d] = shuttle(t, berth('watertaxi').x, berth('watertaxi').d, 2.4);
      oldShip('tug', x - L, wtop + 10, t, d);
    },
    carrier(t, L, wtop) {
      const x = carrierX(t, L);
      oldShip(
        'battleship',
        x - 78 * smooth(400, 440, x + L) * (1 - smooth(540, 600, x + L)),
        wtop + 8,
        t,
        -1,
      );
    },
    freighter(t, L, wtop) {
      oldShip('schooner', freighterX(t, L), wtop + 6 + (Math.sin(t * 0.32) > 0.7 ? 1 : 0), t);
    },
    parkedCar: antique,
    planeExtra: wings,
    twelves: null, // The flag with the 12 didn't exist yet.
  },
  adds: { road: dayTraffic },
  wears: bowler,
});
clicks({
  horseless: lines(
    'AHOOGA!',
    'ANY COLOR YOU LIKE, AS LONG AS IT IS BLACK.',
    '20 HORSEPOWER. THE HORSE WAS FASTER.',
    'NO OVER THE AIR UPDATES. NO AIR IN THE TIRES, EITHER.',
  ),
});
clicks({
  steamer: lines(
    'TOOOOT!',
    'POWERED BY COAL. AND OPTIMISM.',
    'NO CARS. WHAT WOULD WE DO WITH CARS?',
    'EVERY TOWN, EVERY HOUR. IMAGINE LOSING THIS.',
  ),
  schooner: lines(
    'NEXT SAILING: WHEN THERE IS WIND.',
    '100% RENEWABLE. WE JUST CALL IT WEATHER.',
    'LATENCY TO SAN FRANCISCO: NINE DAYS.',
  ),
  battleship: lines(
    'NO, YOU CANNOT LAND A PLANE ON IT. WHY WOULD YOU?',
    'BREMERTON, HERE WE COME.',
    '14 INCH GUNS. ZERO SOFTWARE UPDATES.',
  ),
  tug: lines('TOOT.', 'SMALL MODEL. BIG PULL.'),
});
