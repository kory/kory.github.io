/* ---------- the girl next door climbs the tree. She walks down the steps and along the pavement, climbs out on the large branch, and goes home again. After dark her mother comes to fetch her ---------- */
const CAMPLIGHT = fixture({ power: POWER.BATTERY, light: [44, 0.7] }),
  HEADTORCH = fixture({ power: POWER.BATTERY, light: [40, 0.9] });
const GIRL = {
    h: 20,
    top: K.GOLD,
    leg: K.DENIM,
    skin: K.SKIND,
    hair: K.INK,
    run: 1,
    bare: 1,
    shoe: K.PINK,
    slim: 0.78,
    pony: 1,
  },
  CLIMBER = { q: 0, last: 0, home: 0 };
const girlHair = (p, x, y) => {
  p.ell(x, y - 1, 2.5, 2.1, K.INK, 1.6);
  p.put(x - 1, y - 3, K.INK, 4);
};
const climbing = sheet(20, 32, 10, 28, (p, f) => {
  // seen from behind, hand over hand
  const s = f ? 1 : -1;
  for (const d of [-1, 1]) {
    const up = d === s ? 3 : 0;
    p.tube(d, -8, d * 2.8, -5 - up, 0.9, 0.8, K.DENIM, 4);
    p.tube(d * 2.8, -5 - up, d * 1.6, -1 - up, 0.7, 0.6, K.SKIND, 4.4);
    p.box(d * 1.6 - 1, -1 - up, d * 1.6 + 1, -up, K.PINK, 5);
    p.tube(d * 1.6, -14, d * 3, -17 - up, 0.7, 0.6, K.GOLD, 5);
    p.tube(d * 3, -17 - up, d * 1.6, -20 - up, 0.6, 0.6, K.SKIND, 5);
  }
  p.tube(0, -8, 0, -14, 1.6, 1.8, K.GOLD, 5);
  p.ell(0, -17, 2.4, 2.6, K.INK, 1.8);
  p.tube(0, -17, s * 0.8, -11, 1, 0.6, K.INK, 2.4);
  p.box(-1, -16, 1, -15, K.PINK, 6);
});
const perched = creature('climber', 24, 34, 12, 20, (p, f, wave) => {
  // She sits on the branch and swings her legs. The branch is at 0.
  p.tube(1.4, -10, 2.6, -4, 1, 0.6, K.INK, 1.8);
  for (const d of [1, -1]) {
    const k = d * (f - 1) * 1.7,
      x = -4.4 - (d < 0 ? 1 : 0);
    p.tube(0.4, -1.2, x, -0.8 + (d < 0 ? 0.6 : -0.4), 1.2, 1, K.DENIM, d < 0 ? 4.8 : 3);
    p.tube(x, -0.4, x - 1 + k, 4.4, 0.7, 0.6, K.SKIND, d < 0 ? 5.4 : 4);
    p.box(x - 3 + k, 4, x + k, 6, K.PINK, d < 0 ? 6 : 4.4);
  }
  p.tube(0, -1.4, 0, -7, 1.6, 1.7, K.GOLD, 5.4);
  p.tube(-1.4, -6.4, -2.6, -4, 0.7, 0.6, K.GOLD, 6);
  p.tube(-2.6, -4, -4, -2, 0.6, 0.6, K.SKIND, 5.4);
  if (wave) {
    p.tube(1.6, -6.6, 4, -9, 0.7, 0.6, K.GOLD, 5);
    p.tube(4, -9, wave > 1 ? 6 : 4, -13, 0.6, 0.7, K.SKIND, 5.4);
  } else {
    p.tube(1.6, -6.6, 3.2, -3.4, 0.7, 0.6, K.GOLD, 5);
    p.tube(3.2, -3.4, 2.8, -0.6, 0.6, 0.6, K.SKIND, 5);
  }
  p.ell(0, -10.4, 2.6, 2.7, K.SKIND, 5.4);
  girlHair(p, 0, -11.4);
  for (const d of [-1, 1])
    p.box(d * 3 - (d > 0 ? 1 : 0), -12, d * 3 + (d > 0 ? 0 : 1), -8, K.INK, 1.6);
  eyes(p, [-2, 0], -10);
  p.box(-2, -8, 0, -7, K.RED, 4.4);
});
// Her position at each time of a round, as [seconds, x, y, how]. The steps lead up towards us.
const ROUND = [
  [0, 41, 395, 'wait'],
  [1.8, 41, 395, 'run'],
  [2.8, 50, 373, 'run'],
  [3.3, 62, 366, 'run'],
  [9.4, 280, 361, 'run'],
  [9.7, 287, 355, 'climb'],
  [11.9, 285, 327, 'climb'],
  [13.2, 263, 305, 'sit'],
  [20.2, 263, 305, 'climb'],
  [21.3, 285, 327, 'climb'],
  [22.8, 287, 355, 'run'],
  [23.1, 280, 361, 'run'],
  [29.2, 62, 366, 'run'],
  [29.7, 50, 373, 'run'],
  [30.8, 41, 395, 'wait'],
];
// The distance from home. 0 to 1.8 is on the steps, starting below the edge of the picture. After that it counts like the way out in ROUND.
const TOP = 1.8,
  ROUNDED = 30.8,
  UNDER_TREE = 8.2,
  onRound = (q) => {
    const {
      n,
      k,
      from: [, x0, y0, how],
      to: [, x1, y1],
    } = legAt(ROUND, q);
    return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), how, d: x1 < x0 ? -1 : 1, n, k };
  };
const fromDoor = (g) => {
    if (g >= TOP) return onRound(g);
    const down = (1 - g / TOP) * Math.max(40, H - oy - 395 + 30);
    return { x: 41 - down * 0.4, y: 395 + down };
  },
  wayOut = (q) => {
    const { n, k } = onRound(q);
    return lerp(ROUND[16 - n][0], ROUND[15 - n][0], k);
  }; // wayOut: the same spot on the way back, measured from the door.
const MOM = { h: 26, top: K.PLUM, leg: K.DENIM, skin: K.SKIND, hair: K.INK, long: 1, coat: 1 },
  CALLER = { g: 0, goal: 0, mode: 'in', at: 0, walked: 0, d: 1 };
function climberNow(t) {
  // Moves both of them and returns where the girl is.
  const c = CLIMBER,
    m = CALLER,
    dt = tick(c, t);
  const night = HOMETIME.on,
    was = m.g;
  // At nightfall or in the rain she climbs down from wherever she is, and her mother comes out.
  if (night && !c.called) {
    c.called = true;
    if (c.q >= 20.2) c.q = Math.max(TOP, wayOut(c.q));
    else if (c.q < TOP) c.q = TOP;
    Object.assign(m, { mode: 'out', goal: UNDER_TREE, at: 0 });
  }
  if (!night && c.called) {
    c.called = false;
    if (m.mode !== 'in') m.mode = 'back';
  }
  const resting = c.q < 1.7,
    waiting = night && m.mode === 'out';
  c.home = clamp(c.home + (night && resting ? dt : -dt) / 1.6, 0, 1.4);
  const spot = onRound(c.q),
    minds =
      spot.y < 397 && c.q > 1.6 && (spot.how === 'run' || spot.how === 'wait')
        ? mindTheCar(t, spot.x, spot.d, 10)
        : ''; // Cars go first.
  if (!(resting && (night || c.home > 0)) && minds !== 'wait')
    c.q += dt * (minds ? 2.5 : 1) * (m.mode === 'follow' && c.q > 23.1 ? 0.72 : 1);
  if (waiting && c.q > 19.9 && c.q < 20.2) c.q = 19.9;
  c.q %= ROUNDED;
  // The mother walks to the tree, says a few words, and follows her daughter home.
  const g = c.q >= 20.2 ? wayOut(c.q) : resting && night ? TOP * (1 - c.home) : 99;
  if (m.mode === 'out') {
    m.g = Math.min(m.goal, m.g + dt * (m.g < TOP ? 1 : 0.8));
    if (m.g === m.goal && !m.at && c.q > 13.2 && !showtime()) {
      m.at = t;
      byThemselves([
        [
          'mom',
          HOMETIME.rain
            ? 'MILA! DOWN FROM THAT TREE! IT IS POURING!'
            : 'MILA! DOWN FROM THAT TREE! DINNER!',
        ],
        ['girl', 'FIVE MORE MINUTES!', 3],
        ['mom', "I'M COUNTING TO THREE. ONE... TWO...", 5.2],
        ['girl', 'COMING, MOM!', 8.6],
      ]);
    }
    if (m.at && t - m.at > 9) {
      if (c.q < 20.2 && c.q > 13) c.q = 20.2;
      if (g + 0.36 <= m.goal) m.mode = 'follow';
    }
  } else if (m.mode === 'follow') {
    m.g = Math.min(m.g, g + 0.36);
    if (m.g <= 0) m.mode = 'in';
  } else if (m.mode === 'back') {
    m.g -= dt * 0.8;
    if (m.g <= 0) m.mode = 'in';
  }
  if (m.mode === 'out' && c.home >= 1) m.mode = 'back';
  if (m.mode === 'in') m.g = 0;
  m.moving = Math.abs(m.g - was) > 1e-4;
  if (m.moving) {
    m.d = m.g > was ? 1 : -1;
    m.walked += dt * 27;
  } else if (m.mode === 'out') m.d = 1;
  if (c.home > 0) {
    const { x, y } = fromDoor(TOP * (1 - c.home));
    return { x, y, how: 'run', d: night ? -1 : 1 };
  }
  return minds === 'wait' ? { ...onRound(c.q), how: 'wait' } : onRound(c.q);
}
const TORCHLIGHT = brush(
  `float q = (float(AT.y) - K.y) / (K.w - K.y), u = (float(AT.x) - mix(K.x, K.z, q)) / (1. + q * 9.); if (q < 0. || q > 1. || abs(u) >= 1.) discard; u = 1. - u * u; shine(C, u * u * (1. - q * .5) * L);`,
); // The beam from her hand up into the tree, wider and fainter with distance.
function climber(t, L, garden) {
  // It is drawn twice: with the street and with the garden, because the steps belong to the garden.
  if (!garden) CLIMBER.now = climberNow(t);
  const { x, y, how, d } = CLIMBER.now,
    X = x - L,
    Y = Math.round(y + oy),
    run = how === 'run',
    m = CALLER;
  if (m.mode !== 'in') {
    const o = fromDoor(m.g),
      MX = o.x - L,
      MY = Math.round(o.y + oy);
    if (garden === o.y > 371 && onScreen(MX, 20)) {
      const p = pose(MOM, m.moving ? footing(m.walked / stride(26)) : -1, person);
      throwShade(p, MX, MY, m.d, L);
      const n = NIGHT.level,
        hx = MX + m.d * 6,
        hy = MY - 11,
        up = m.at && !m.moving && how === 'sit';
      if (n) {
        CAMPLIGHT.shine(MX, MY - 12, MY + 5);
        if (up) {
          HEADTORCH.shine(X, Y - 6, 360 + oy);
          {
            const x0 = Math.min(hx, X) - 10,
              y0 = Math.min(hy, Y - 4);
            groundedAt(MY, () =>
              TORCHLIGHT(x0, y0, Math.abs(X - hx) + 21, Math.abs(Y - 4 - hy) + 1, {
                c: BEAM,
                l: 5 * n,
                k: [hx - x0, hy - y0, X - x0, Y - 4 - y0],
              }),
            );
          }
        } else light(hx + m.d * 14, MY - 5, 26, HEADLIGHT, 1.1 * n, MY + 2);
      } // Her torch lights the pavement ahead, or the tree.
      cast(p, MX, MY, m.d);
      if (n) {
        put(hx, hy, BEAM, (16 * n) | 0);
        put(hx, hy + 1, ink(K.INK, 3));
        halo(hx, hy, 7, 7, BEAM, 8 * n);
      }
      zoneAt('mom', MX, MY, 7, 26, 1);
    }
  }
  if (garden !== y > 371 || CLIMBER.home >= 1 || !onScreen(X, 20)) return;
  const p = run
    ? pose(GIRL, footing((t * (m.mode === 'follow' ? 26 : 36)) / (stride(20) * 1.5)), person)
    : how === 'climb'
      ? climbing((t * 4) & 1)
      : how === 'sit'
        ? perched([0, 1, 2, 1][(t * 3) & 3], t % 3.4 < 1.5 ? 1 + ((t * 5) & 1) : 0)
        : pose(GIRL, -1, person);
  if (run || how === 'wait') throwShade(p, X, Y, d, L);
  groundedAt((how === 'sit' || how === 'climb' ? 357 : y) + oy, () =>
    cast(p, X, Y - (how === 'wait' && (t * 2.4) % 1 < 0.3 ? 2 : 0), run ? d : 1),
  );
  zoneAt('girl', X, how === 'sit' ? Y + 6 : Y, 7, 21, 1);
}
clicks({
  mom: lines(
    'EVERY NIGHT. SAME TREE.',
    'SHE GETS IT FROM HER FATHER.',
    'BEDTIME IS NOT A HYPERPARAMETER.',
  ),
  girl({ n, z, cx }) {
    const { how } = CLIMBER.now;
    if (how === 'sit' || how === 'climb')
      spray(cx, z.y0, 9, [-16, 16], [-14, -2], [ink(LEAF, 6), ink(LEAF, 4)], { g: 26 });
    say(
      how === 'sit'
        ? nextLine(
            [
              'I AM KING OF THE TREE SEARCH!',
              'I CAN SEE VASHON FROM UP HERE!',
              'THIS IS MY BRANCH. DO NOT MERGE.',
              'I FOUND THE GLOBAL MAXIMUM!',
            ],
            'girl up',
          )
        : how === 'climb'
          ? nextLine(
              ['CLIMBING THE GRADIENT!', 'DEPTH FIRST! DEPTH FIRST!', 'DO NOT TELL MY MOM.'],
              'girl climbing',
            )
          : nextLine(
              [
                'LAST ONE TO THE TREE IS A LINEAR MODEL!',
                'CANNOT TALK! TRAINING RUN!',
                'FIVE MORE MINUTES! THAT IS LIKE, TEN EPOCHS!',
                'I AM FASTER THAN YOUR WIFI!',
              ],
              'girl running',
            ),
      n,
    );
  },
});
// Whether both are on their way home and visible.
sighting('climber', {
  title: 'FIVE MORE MINUTES',
  about: 'The girl in the tree is fetched home by her mother.',
  clue: 'THAT GIRL CANNOT STAY IN THE TREE FOREVER. WAIT FOR NIGHT. OR RAIN.',
  kinds: {
    night: [
      'DINNER!',
      'It is dark, and dinner is ready.',
      'MAKE IT NIGHT, AND WATCH THE GIRL IN THE TREE.',
    ],
    rain: [
      'IT IS POURING!',
      'It is raining too hard for climbing trees.',
      'MAKE IT RAIN, AND WATCH THE GIRL IN THE TREE.',
    ],
  },
  on: () => CALLER.mode === 'follow' && visible(zoneOf('girl')),
  kind: () => (HOMETIME.rain ? 'rain' : 'night'),
});
