/* ---------- small boats: sailboats, somebody who surfs behind one of them, and the water taxi to downtown ---------- */
const SAILS = [
    { v: 0.55, y: 7, c: K.TEAL },
    { v: 0.8, y: 12, c: K.GOLD },
    { v: 0.7, y: 5, c: K.PLUM },
    { v: 0.62, y: 12, c: K.RED, surf: 1 },
  ],
  sailArt = sheet(16, 16, 7, 13, (p, i, lean) => {
    // It faces right with the wind behind it. lean: how far it tilts. It is small, because the ferry is longer than ten of these.
    const { c } = SAILS[i],
      u = (y) => (y < -6 ? lean : 0);
    p.box(-4, -1, 4, 0, K.SNOW, 7);
    p.box(-3, 0, 3, 1, c, 3);
    for (let y = -9; y < -1; y++) {
      const w = Math.round((y + 10) * 0.45);
      p.box(-w + u(y), y, u(y), y + 1, K.SNOW, w > 2 ? 5.4 : 6.6);
      p.put(u(y), y, K.BROWN, 3);
    } // mainsail and mast
    for (const [y, w] of [
      [-8, 2],
      [-7, 3],
      [-6, 3],
      [-5, 3],
      [-4, 2],
    ]) {
      p.box(1 + u(y), y, 1 + w + u(y), y + 1, c, 5.6 - (y + 8) * 0.3);
      if (w > 2) p.put(2 + u(y), y, K.SNOW, 7);
    } // A striped spinnaker.
  });
const WIPEOUT = act(4.6),
  surferArt = sheet(10, 10, 5, 8, (p, f) => {
    // Five dots tall. 0 and 1 ride, 2 and 3 fall, 4 is only a head and a hand.
    if (f === 4) {
      p.put(0, -1, K.SKINA, 6);
      p.put(0, -2, K.BLOND, 6);
      p.put(2, -2, K.SKINA, 7);
      p.put(2, -1, K.SKINA, 6);
      return;
    }
    if (f > 1) {
      const d = f === 2 ? 1 : -1;
      for (const [x, y, m] of [
        [-1, -3, K.INK],
        [0, -3, K.INK],
        [2, -3, K.SKINA],
        [-2, -4, K.SKINA],
        [-2, -2, K.SKINA],
        [1, -5, K.SKINA],
        [1, -1, K.SKINA],
      ])
        p.put(x * d, y, m, m === K.INK ? 4 : 7);
      p.line(-3, -1, -1, 0, K.GOLD, 7);
      return;
    }
    p.box(-3, 0, 3, 1, K.GOLD, 7);
    p.put(-1, -1, K.INK, 3);
    p.put(1, -1, K.INK, 3);
    p.box(-1 + f, -3, 1 + f, -1, K.INK, 4);
    p.put(f, -4, K.SKINA, 7);
    p.put(f, -5, K.BLOND, 6);
    p.put(2, -3, K.SKINA, 7);
    p.put(-2, -3 - f, K.SKINA, 6);
  });
function sails(t, L, wtop) {
  if (foggedIn()) return; // Nobody sails in this weather. They leave inside the fog, where nobody sees them go.
  SAILS.forEach((o, i) => {
    const X = mod(berth('sail' + i).x + t * o.v + 290, 1030) - 290 - L,
      y = wtop + o.y + (Math.sin(t * 0.9 + i * 2) > 0.5 ? 1 : 0);
    if (!onScreen(X, 40)) return;
    const gust = ago('sail' + i) < 2.6 ? 2 : 0,
      lean = Math.round(0.4 + Math.sin(t * 0.8 + i) * 0.5 + gust * 0.7);
    blit(sailArt(i, lean), X, y, 1, FAINT);
    wake(X - 4, y + 1, 5 + gust * 3, t, i * 30);
    shipLights(t, X, y, 1, [[0, -10, MASTHEAD, 1]]);
    zoneAt('sail' + i, X, y, 5, 10, 3);
    if (!o.surf || NIGHT.level > 0.5) return;
    onlyToday(t, () => {
      const a = t - WIPEOUT.at,
        down = playing(WIPEOUT, t),
        sx = X - 14 + Math.sin(t * 0.7),
        sy = y + 1; // Behind the boat, by day only.
      if (!down || a > 4) {
        streak(X - 4, y - 1, sx + 3, sy - 3, ink(SLATE, 5), 9);
        cast(surferArt((t * 2.4) & 1), sx, sy, 1);
        wake(sx - 3, sy + 1, 5, t, 200);
      } else if (a < 0.8)
        cast(surferArt((a * 8) & 1 ? 3 : 2), sx - a * 4, sy - arch(a / 0.8) * 6, 1);
      else {
        cast(surferArt(4), sx - 3, sy + (Math.sin(t * 4) > 0 ? 1 : 0), 1);
        fill(sx - 9, sx - 5, sy, sy + 1, ink(K.GOLD, 6));
      }
      zoneAt('surfer', sx, sy, 4, 6, 5);
    });
  });
}
// The King County water taxi, drawn from photos: a bare metal catamaran, white above, with long dark windows, a sky blue roof, and an open deck at the back.
const TAXIGLASS = [
    [-5, -1, -5],
    [-5, -1, -4],
    [1, 6, -5],
    [1, 6, -4],
    [-1, 5, -8],
  ],
  TAXI = drawing(30, 20, 13, 16, (p) => {
    p.box(-10, 0, 10, 1, K.INK, 1.4);
    p.box(-11, -1, 10, 0, K.GREY, 2);
    p.box(-11, -2, 11, -1, K.GREY, 2.8);
    p.box(-11, -3, 12, -2, K.GREY, 4.4);
    p.box(-11, -5, -10, -3, K.GREY, 3); // the hull
    p.box(-7, -6, 9, -3, K.SNOW, 6);
    p.box(9, -4, 11, -3, K.SNOW, 5.6);
    p.box(-10, -7, 7, -6, K.SNOW, 7);
    p.box(-2, -9, 6, -7, K.SNOW, 6.4);
    p.put(6, -8, K.SNOW, 6);
    for (const [a, b, y] of TAXIGLASS) p.box(a, y, b, y + 1, K.INK, 1.6);
    p.box(-8, -10, 6, -9, K.DENIM, 7);
    p.put(6, -9, K.DENIM, 6);
    p.put(-7, -9, K.GREY, 4);
    p.put(-7, -8, K.GREY, 4);
    for (const [x, m] of [
      [-6, K.RED],
      [-5, K.GOLD],
      [-4, K.TEAL],
    ]) {
      p.put(x, -8, K.SKINA, 5);
      p.put(x, -7, m, 5);
    } // blue roof; three people on the back deck
    p.put(-1, -5, K.DENIM, 7);
    p.line(1, -11, 2, -13, K.GREY, 5);
    p.put(0, -11, K.GREY, 4);
  }),
  TAXILIGHTS = [
    [-3, -5, WARMTH, 1],
    [3, -5, WARMTH, 1],
    [1, -13, MASTHEAD, 1],
    [11, -3, STARBOARD, 1],
  ];
function waterTaxi(t, L, wtop) {
  inWorld('watertaxi', t, () => waterTaxiToday(t, L, wtop), t, L, wtop);
}
function waterTaxiToday(t, L, wtop) {
  const [x, d] = shuttle(t, berth('watertaxi').x, berth('watertaxi').d, 2.4),
    X = x - L,
    y = wtop + 10,
    n = NIGHT.lamps;
  if (!onScreen(X, 40)) return;
  cast(TAXI, X, y, d);
  if (n)
    for (const [a, b, v] of TAXIGLASS)
      fill(d > 0 ? X + a : X - b + 1, d > 0 ? X + b : X - a + 1, y + v, y + v + 1, WARMTH, 15 * n);
  wake(X - 10 * d, y, 18, t, 90, d);
  shipLights(t, X, y, 2, d < 0 ? turned(TAXILIGHTS, 1) : TAXILIGHTS);
  zoneAt('watertaxi', X, y, 12, 12, 3);
}
// If it goes left, it comes from downtown, and if it goes right, from the island.
const TOVASHON = [
  'NEXT STOP: VASHON! SET YOUR WATCH BACK TO 1974.',
  'MISSED THE LAST BOAT BACK? CONGRATS, YOU LIVE ON VASHON NOW.',
  'LEAVING DOWNTOWN. YOUR SLACK WILL STOP WORKING SHORTLY.',
  'KEEP VASHON WEIRD! THEY ARE WAY AHEAD OF YOU.',
];
const TODOWNTOWN = [
  'NEXT STOP: DOWNTOWN! PLEASE PUT YOUR SHOES BACK ON.',
  'ONLY NINE HIPPIES LEFT ON VASHON. THE REST ARE ON THIS BOAT, COMMUTING.',
  'WE LEFT VASHON ON TIME. ISLAND TIME.',
  'FRESH FROM VASHON: TWELVE COMMUTERS AND A GOAT.',
];
const EITHERWAY = [
  'LOWER LATENCY THAN THE BRIDGE.',
  'VASHON: HALF COMMUNE, HALF MILLION DOLLAR CHICKEN COOP.',
  'KOMBUCHA IS ALLOWED ON BOARD. SAYING "BRIDGE" IS NOT.',
  'VASHON GOATS HAVE A LONGER WAITLIST THAN H100S.',
  'VASHON FARM STANDS RUN ON THE HONOR SYSTEM. SO DO BENCHMARKS.',
];
clicks({
  sail: lines(
    'WE HAVE NO ENGINE AND NO PLAN.',
    'IT IS NOT DRIFTING. IT IS A LIFESTYLE.',
    'WHICH SIDE IS PORT? ASKING FOR THE CAPTAIN.',
    'ZERO EMISSIONS. UNLESS YOU COUNT THE CHILI.',
  ),
  watertaxi: (e) => {
    toots('', (z) => z.x0 + 7, 1, [-9, -2], 7)(e);
    const [, d] = shuttle(clock, berth('watertaxi').x, berth('watertaxi').d, 2.4);
    takeTurns(e.n, [...(d < 0 ? TOVASHON : TODOWNTOWN), ...EITHERWAY]);
  },
});
gag('surfer', {
  hint: `BET HE FALLS IF YOU ${TAP} HIM.`,
  minor: true,
  title: 'LOCAL MINIMUM',
  about: 'The surfer falls into the water.',
  on: WIPEOUT,
  start({ n, cx, z }) {
    if (playing(WIPEOUT)) {
      say('GLUB GLUB.', n);
      return;
    }
    WIPEOUT.at = clock;
    takeTurns(n, [
      'WIPEOUT!',
      'FOUND A LOCAL MINIMUM!',
      'I OVERFIT TO SMALL WAVES!',
      'COWABUNGAAAA!',
    ]);
    burst(cx - 3, z.y1, 14, () => ({
      t0: clock + 0.7,
      vx: rnd(-11, 11),
      vy: rnd(-22, -8),
      g: 60,
      life: 0.8,
      c: ink(WATER, 7),
    }));
  },
});
