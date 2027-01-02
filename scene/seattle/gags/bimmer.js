/* ---------- a bald man and his BMW. He stops in the middle of the street, because he can, and a seagull gives its opinion ---------- */
const bimmerArt = portrait(84, 34, (p) => {
  // A sedan with the real proportions: a long hood, a short nose, the cabin far back, and dark, clean paint.
  const L = 78,
    h = L * 0.302,
    car = chassis(p, L, h),
    { X, Y } = car,
    m = NAVY;
  car.poly(
    [
      [0.012, 0.13],
      [0.002, 0.2],
      [0, 0.4],
      [0.006, 0.53],
      [0.022, 0.605],
      [0.07, 0.65],
      [0.16, 0.69],
      [0.25, 0.715],
      [0.315, 0.735],
      [0.37, 0.84],
      [0.425, 0.935],
      [0.475, 0.985],
      [0.54, 1.005],
      [0.61, 1],
      [0.68, 0.96],
      [0.74, 0.89],
      [0.8, 0.8],
      [0.845, 0.755],
      [0.92, 0.745],
      [0.985, 0.745],
      [0.988, 0.7],
      [0.98, 0.64],
      [0.994, 0.54],
      [1, 0.42],
      [1, 0.22],
      [0.985, 0.13],
      [0.88, 0.1],
      [0.1, 0.1],
    ],
    m,
    (a, b) => {
      const q = a / L,
        v = -b / h,
        line = 0.575 + 0.035 * q;
      return v > 0.965
        ? 4.6
        : v > 0.7
          ? 2.6
          : v > line + 0.05
            ? 3.6
            : v > line
              ? 6.2
              : v > 0.42
                ? 2
                : v > 0.3
                  ? 1.2
                  : v > 0.24
                    ? 3.2
                    : 0.8;
    },
  ); // smooth bands: the sky on the hood, one sharp crease from lamp to lamp, and a little light along the sill
  car.poly(
    [
      [0.325, 0.725],
      [0.385, 0.845],
      [0.435, 0.915],
      [0.48, 0.95],
      [0.545, 0.965],
      [0.61, 0.96],
      [0.67, 0.92],
      [0.722, 0.855],
      [0.752, 0.8],
      [0.752, 0.765],
      [0.728, 0.725],
    ],
    DARK,
    0.6,
  );
  const pane = (...pts) =>
    car.poly(pts, GLASS, (a, b) => {
      const q = (a + b * 0.7) / L;
      return Math.abs(q - 0.29) < 0.016 || Math.abs(q - 0.47) < 0.013 ? 4 : b < Y(0.86) ? 2 : 3;
    });
  pane([0.365, 0.75], [0.405, 0.84], [0.45, 0.905], [0.49, 0.925], [0.53, 0.935], [0.53, 0.75]);
  pane(
    [0.56, 0.75],
    [0.56, 0.935],
    [0.61, 0.93],
    [0.66, 0.895],
    [0.705, 0.84],
    [0.732, 0.795],
    [0.71, 0.75],
  ); // The lower rear corner of the window leans forward, which is typical for this car.
  car.line(0.33, 0.71, 0.725, 0.71, SLATE, 5.4);
  car.line(0.725, 0.72, 0.755, 0.79, SLATE, 5); // a thin bright strip under the windows, and round the kink
  for (const q of [0.335, 0.55]) car.line(q, 0.68, q, 0.2, m, 0.4);
  car.line(0.735, 0.68, 0.715, 0.42, m, 0.4);
  for (const q of [0.485, 0.675]) car.dash(q, 0.635, 4, 0.635, SLATE, 5);
  p.box(26, -18, 29, -16, m, 4.6); // doors, handles, mirror
  p.box(0, -13, 1, -8, SLATE, 6.6);
  p.box(1, -13, 2, -8, DARK, 1);
  p.box(2, -14, 8, -12, DARK, 1);
  p.box(3, -13, 7, -12, LAMP, 7);
  p.put(3, -14, LAMP, 6);
  p.put(5, -14, LAMP, 6);
  p.box(1, -6, 5, -4, DARK, 1); // the edge of the grille, two rings for eyes, an air intake
  p.box(71, -16, 77, -14, TAIL, 5.6);
  p.box(75, -14, 78, -13, TAIL, 4.4);
  p.box(72, -18, 78, -17, DARK, 1.4);
  p.box(74, -4, 78, -3, SLATE, 6); // tail light, a small lip on the trunk, and the exhaust
  {
    const badge = logo(20, 6, (...dot) => p.put(...dot));
    ['.oooo.', 'obbwwo', 'obbwwo', 'owwbbo', 'owwbbo', '.oooo.'].forEach((row, v) =>
      [...row].forEach((c, u) => {
        if (c !== '.') badge(u, v - 14, ...{ o: [SLATE, 6.6], b: [AZURE, 5], w: [WHITE, 7] }[c]);
      }),
    );
  } // the badge, the right way round in either direction
  for (const [k, c, q] of [
    [0, AZURE, 6],
    [1, AZURE, 2],
    [2, TAIL, 5],
  ])
    p.box(70 + k, -10, 71 + k, -8, c, q); // three little stripes, which cost extra
  for (const q of [0.168, 0.79]) {
    // thin tyres, and five double spokes
    const x = X(q),
      y = Y(0.245),
      r = h * 0.25;
    p.ell(x, y, r + 0.9, r + 0.9, DARK, 0.8);
    p.ell(x, y, r * 0.8, r * 0.8, SLATE, 4.6, 0, 0.4);
    p.ell(x, y, r * 0.64, r * 0.64, DARK, 1.2);
    for (let k = 0; k < 5; k++) {
      const a = (k * TURN) / 5 - TURN / 4;
      p.line(x, y, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, SLATE, 5.6);
    }
    p.put(x, y, AZURE, 5);
  }
});
// at: the time when he has stopped. In seconds after that, he gets OUT, the gull lets go at DROPS, it LANDS, and he is back IN and drives off.
// A high, shiny head with a ring of hair around the back. The rim is darker, because the low sun would otherwise give it an edge that looks like hair.
const dome = (p, { hx, hy, o }) => {
  const x = Math.round(hx),
    y = Math.round(hy);
  p.box(x - 1, y - 6, x + 2, y - 5, o.skin, 0);
  p.box(x - 2, y - 5, x + 3, y - 4, o.skin, 1);
  p.box(x - 3, y - 4, x + 3, y + 1, o.skin, 6);
  p.box(x - 3, y - 4, x - 2, y - 2, o.skin, 3);
  p.box(x, y - 4, x + 2, y - 3, K.SNOW, 7);
  p.put(x, y - 3, K.SNOW, 7);
  p.box(x - 3, y - 1, x - 1, y + 2, o.hair, 1.6);
};
const JERK = act(0, { trip: NaN, x: 0, way: null }),
  BMWSTOP = stops(24),
  JERKOUT = 1.2,
  DROPS = 12.2,
  LANDS = 12.75,
  BACKIN = 20,
  BALD = {
    h: 26,
    top: K.PINK,
    leg: K.INK,
    skin: K.SKINA,
    hair: K.BROWN,
    bald: 1,
    wears: dome,
    slim: 1.25,
    lead: 1,
  },
  HOOD = 19;
// Sunglasses by day. After dark he takes them off, and his angry look is visible. He also has a goatee.
const FACE_ = (night) => [
  ...(night
    ? [
        [1, -25, K.SNOW, 7],
        [2, -25, K.INK, 1],
        [4, -25, K.SNOW, 7],
        [1, -26, K.BROWN, 1],
        [2, -26, K.BROWN, 1],
        [4, -26, K.BROWN, 1],
      ]
    : [0, 1, 2, 3, 4]
        .map((u) => [u, -25, K.INK, 1])
        .concat([
          [1, -24, K.INK, 2],
          [2, -24, K.INK, 0],
          [4, -24, K.INK, 1],
        ])),
  [2, -22, K.BROWN, 1],
  [3, -22, K.BROWN, 2],
  [3, -21, K.BROWN, 1],
];
const jerkAt = (t) => t - JERK.at;
function bimmer(x, y, bump, L) {
  const a = jerkAt(clock),
    mine = JERK.trip === ONROAD.trip,
    stands = mine && a > -0.4 && a < BACKIN + 1;
  driveBy('bimmer', 25)(bimmerArt, x, y, bump, L);
  if (!mine || a < JERKOUT || a > BACKIN) {
    fill(x + 34, x + 38, y - 21 + bump, y - 17 + bump, ink(K.SKINA, 5));
    fill(x + 33, x + 36, y - 20 + bump, y - 19 + bump, ink(K.INK, 1));
  } // that is him
  if (stands)
    for (const [u, v] of [
      [5, -10],
      [75, -13],
    ]) {
      const on = Math.max(0, Math.sin(clock * 4));
      sheen(x + u, y + v, 6, 5, pack([255, 150, 40]), 11 * on);
      light(x + u, y + v, 34, [1, 0.6, 0.2], 0.5 * on * lerp(0.4, 1, NIGHT.lamps), y + 2);
    } // The hazard lights, which fade in slowly.
  if (mine && a > LANDS) {
    const c = ink(K.SNOW, 7),
      run = Math.min(3, (a - LANDS) * 0.8) | 0;
    fill(x + HOOD - 3, x + HOOD + 4, y - 17 + bump, y - 15 + bump, c);
    fill(x + HOOD - 1, x + HOOD + 2, y - 18 + bump, y - 17 + bump, c);
    for (const [u, n] of [
      [-2, 1],
      [0, 3],
      [3, 2],
    ])
      fill(x + HOOD + u, x + HOOD + u + 1, y - 15 + bump, y - 15 + Math.min(n, run) + bump, c);
    put(x + HOOD, y - 17 + bump, ink(K.INK, 4));
  }
}
const BIMMER = {
  wait: 11,
  speed: 112,
  body: 78,
  long: 100,
  often: 0.8,
  doors: [[26, 42]],
  draw: bimmer,
};
drives(BIMMER);
const EGOS = [
    [
      ['kory', 'DOES IT HAVE A TURN SIGNAL?'],
      ['baldguy', 'A WHAT?'],
    ],
    [
      ['kory', 'A BMW OWNER. THE CLASSIFIER WAS 99.7% SURE.'],
      ['baldguy', 'IT IS THE ULTIMATE PARKING MACHINE.'],
    ],
    [
      ['kory', 'LET ME GUESS. THE BMW IS YOURS.'],
      ['baldguy', 'WHAT GAVE IT AWAY?'],
    ],
  ],
  VERDICTS = [
    'AND THAT IS WHAT WE CALL A DROPOUT.',
    'THE REWARD FUNCTION WORKS.',
    'FINALLY, SOME GROUND TRUTH.',
  ],
  ROADTALK = [
    'MOVE! I DRIVE A BMW!',
    'TURN SIGNAL? ON A BMW THAT COSTS EXTRA.',
    'THE SPEED LIMIT IS FOR TOYOTAS.',
    'IT IS LEASED. TELL NOBODY.',
    'I DO NOT TAILGATE. I MENTOR.',
  ];
const inTheOpen = (x) =>
  !TREES.some((q) => q.y > 318 && Math.abs(q.x - x) < 10) &&
  !PARKED.some((c) => x > c.x - 6 && x < c.x + c.w + 6); // He wants to be seen, so he doesn't stop behind a tree or a parked car.
function showsOff() {
  const park = parkAt(BMWSTOP, inView(W * 0.42), (at) => inTheOpen(at + fromNose(6)));
  if (!park) return false;
  const j = JERK,
    out = besideCar(park.at, 34, true, park.aside),
    front = [park.at + fromNose(6), 342],
    nose = park.at + fromNose(-7),
    around = ONROAD.turned
      ? [
          [nose, out[1]],
          [nose, 342],
        ]
      : []; // If the car faces right, he gets out on the far side and walks around the front.
  Object.assign(j, {
    at: park.still,
    stay: BACKIN + 1.4,
    trip: ONROAD.trip,
    x: park.at + fromNose(HOOD),
    way: route([out, ...around, front]),
    d: ONROAD.turned ? 1 : -1,
  });
  leavesAt(BMWSTOP, park.still + BACKIN + 1);
  const s = park.still - clock,
    [[who, one], [him, two]] = nextLine(EGOS, 'egos');
  play([
    ['bimmer', 'I CAN STOP HERE. IT IS A BMW.', s + 0.2],
    ['baldguy', 'DO YOU KNOW WHO I AM?', s + 2.8],
    [who, one, s + 5.4],
    [him, two, s + 8.2],
    ['jerkgull', 'SQUAWK!', s + DROPS - 0.9],
    ['baldguy', 'MY PAINT!!!', s + LANDS + 0.5],
    ['kory', nextLine(VERDICTS, 'verdicts'), s + 15],
    ['baldguy', "I WANT TO SPEAK TO THE BIRD'S MANAGER!", s + 17.4],
    ['kory', 'NO TURN SIGNAL. CLASSIC BMW.', s + BACKIN + 2.2],
  ]);
  return true;
}
afoot((t) => {
  const j = JERK,
    a = jerkAt(t);
  if (!j.way || a < JERKOUT - 0.5 || a > BACKIN + 0.5) return [];
  const walks = j.way.long / 26,
    u = a - JERKOUT,
    home = BACKIN - a,
    s = Math.min(clamp(u / walks), clamp(home / walks)) * j.way.long,
    { x, y, d, moving, walked } = strides(j.way, s, home < walks),
    mad = a > LANDS && a < BACKIN - walks;
  return [
    {
      x,
      y,
      d: moving ? d : j.d,
      moving,
      walked,
      who: BALD,
      name: 'baldguy',
      tall: 26,
      inside: Math.max(aboard(u), aboard(Math.max(u, 0), BACKIN - JERKOUT)),
      hop: mad ? Math.abs(Math.sin(t * 8)) * 3 : 0,
      then(X, Y, d) {
        const [hx, hy] = pose(BALD, -1, person).hand;
        fill(X + d * hx - 1, X + d * hx + 1, Y + hy - 3, Y + hy, ink(K.INK, 2));
        const night = NIGHT.level > 0.5;
        FACE_(night).forEach(([u, v, c, q]) =>
          put(X + d * u, Y + v, night && c === K.SNOW ? DAY.paints[dye(c, q)] : ink(c, q)),
        ); // his phone, and his face
      },
    },
  ];
});
// The gull approaches from behind him, lets go, and flies on.
onto(
  'road',
  (t, L) => {
    const j = JERK,
      a = jerkAt(t);
    if (Math.abs(a - DROPS) > 10) return;
    const q = a - DROPS,
      X = j.x - L - j.d * q * -46,
      Y = 262 + oy - Math.abs(q) ** 1.6 * 4;
    groundedAt(336 - NARROW + oy, () => {
      if (q > 0 && a < LANDS) {
        const k = q / (LANDS - DROPS);
        fill(
          j.x - L - 1,
          j.x - L + 1,
          lerp(Y + 4, 301 + oy, k * k),
          lerp(Y + 4, 301 + oy, k * k) + 3,
          ink(K.SNOW, 7),
        );
      }
      named('jerkgull', () =>
        cast(gull(Math.floor(t * 8) & 3, true, NIGHT.level > 0.5), X, Y, j.d),
      );
    });
  },
  2,
);
gag('bimmer', {
  colour: 'slate',
  title: 'ALL NOISE, NO SIGNAL',
  about:
    'A typical BMW owner stops in the middle of the street, without a turn signal, and explains who he is, until a seagull disagrees.',
  dry: true,
  soaked: [
    'I AM NOT GETTING OUT IN THIS. LEATHER SEATS.',
    'THE CAR GOES IN THE GARAGE WHEN IT RAINS. SO DO I.',
  ],
  where: ['road'],
  hint: `HERE COMES A BMW. ${TAP} IT, IF IT LETS YOU.`,
  hinted: { passing: true },
  on: JERK,
  during: ROADTALK,
  busy: ROADTALK,
  start: () => showsOff(),
});
clicks({
  baldguy: lines(
    'TOUCH THE CAR AND I CALL MY LAWYER. HE ALSO HAS ONE.',
    'I SELF-MADE MYSELF.',
    'IS THERE VALET HERE?',
  ),
  jerkgull: lines('SQUAWK.', 'WORTH IT.'),
});
