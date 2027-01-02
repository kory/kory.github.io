/* ---------- O'Neill Plumbing, in West Seattle since 1917. Either the hydrant bursts or the sewer backs up, and the street is flooded (weather.js) until it is repaired with a wrench or an excavator. Old pipes here are made of clay. The van is drawn from a photo ---------- */
const GUSHER = act(0, { kind: null, fixed: Infinity, plan: null, sets: 0 }),
  PLUMBSTOP = stops(8),
  HYDRANT = { x: HYDRANTAT, y: 309 },
  MANHOLE = { x: 158, y: 330 },
  PLUMBSAT = 262; // In the rows of our side. The manhole is in the middle of the road, in front of the yellow house. PLUMBSAT: the only place at the kerb that is near both problems and hides neither. It is a driveway.
const vanOfONeill = portrait(96, 48, (p) => {
  const side = (x, y) => (y < -38 ? 7 : 6.5 + (y + 18) * -0.03),
    dark = (x, y) => p.put(x, y, DARK, 1),
    red = (x, y) => p.put(x, y, CRIMSON, 5);
  p.poly(
    [
      [1, -8],
      [1, -18],
      [5, -22],
      [17, -25],
      [27, -38],
      [34, -41],
      [89, -41],
      [93, -37],
      [94, -8],
    ],
    WHITE,
    side,
  );
  p.poly(
    [
      [18, -25],
      [27, -37],
      [31, -38],
      [31, -25],
    ],
    GLASS,
    1.6,
  );
  p.poly(
    [
      [33, -25],
      [33, -37],
      [41, -37],
      [41, -25],
    ],
    GLASS,
    1.6,
  );
  p.line(22, -27, 28, -34, GLASS, 5);
  p.line(35, -27, 39, -34, GLASS, 4); // windscreen and door
  p.box(42, -39, 43, -9, WHITE, 3.6);
  p.box(32, -24, 33, -9, WHITE, 3.8);
  p.box(38, -22, 41, -21, DARK, 2);
  p.box(28, -29, 32, -24, DARK, 1.4);
  p.line(44, -39, 89, -39, WHITE, 5); // the seams, the handle, the mirror
  p.box(0, -11, 94, -6, DARK, 2.4);
  p.box(22, -9, 70, -8, WHITE, 6);
  p.box(0, -18, 4, -11, DARK, 1.2);
  p.box(4, -19, 10, -15, LAMP, 7);
  p.box(10, -18, 12, -15, TAIL, 5);
  p.box(92, -29, 94, -21, TAIL, 5); // dark all around the bottom; grille and lamps
  p.ell(77, -28, 15.4, 10, SLATE, 4.4, 0, 0);
  p.ell(77, -28, 14.6, 9.2, CRIMSON, 4.6, 0, 0);
  p.ell(77, -28.6, 13.6, 5.6, DARK, 1, 0, 0);
  p.box(63, -24, 91, -22, WHITE, 7); // The large oval, and the curved line under the name.
  letters("O'NEILL", 64, -31, (x, y) => p.put(x, y, WHITE, 7));
  letters('CLEAN', 44, -37, dark);
  letters('FAST', 44, -30, dark);
  letters('PLUMBING', 45, -17, red);
  for (const x of [15, 78]) {
    p.ell(x, -5.8, 6.6, 6.6, DARK, 1.6);
    p.ell(x, -5.4, 5.4, 5.4, DARK, 0.6);
    p.ell(x, -5.4, 3.2, 3.2, SLATE, 6);
    p.ell(x, -5.4, 1.1, 1.1, DARK, 2);
  }
});
const ONEILLVAN = {
  wait: 11,
  speed: 100,
  body: 94,
  pullsIn: 190,
  often: 0.6,
  name: 'oneill',
  tall: 41,
  art: vanOfONeill,
  doors: [[31, 42]],
};
drives(ONEILLVAN);
const hydrantArt = drawing(16, 20, 8, 17, (p) => {
  // Yellow, like all hydrants in Seattle.
  const Y = K.GOLD;
  p.box(-4, -1, 5, 1, K.GREY, 3);
  p.box(-3, -11, 4, -1, Y, (x, y) => 5.6 - x * 0.5);
  p.box(-4, -3, 5, -2, Y, 4);
  p.ell(0.5, -11, 3.6, 3, Y, 6);
  p.box(-4, -11, 5, -10, Y, 3.6);
  p.box(0, -16, 2, -13, Y, 6);
  p.box(-5, -8, -3, -5, Y, 6.6);
  p.box(4, -8, 6, -5, Y, 3.6);
  p.ell(0.5, -6, 1.9, 1.9, K.GREY, 5);
  p.put(0, -6, K.INK, 2);
});
const coverArt = drawing(17, 9, 8, 4, (p) => {
  p.ell(0, 0, 7.6, 3.4, STREET, 1, 0, 0);
  for (let x = -6; x < 7; x += 2)
    for (const y of [-2, 0, 2])
      if ((x / 7) ** 2 + (y / 3) ** 2 < 0.9) p.put(x + (y ? 0 : 1), y, STREET, 4);
}); // It uses the same material as the street, so the flood covers it as well.
const wrenchArt = drawing(8, 15, 3, 11, (p) => {
  p.line(0, 2, 0, -7, K.RED, 5, 2);
  p.box(-2, -10, 3, -7, K.GREY, 6);
  p.box(-2, -11, 0, -9, K.GREY, 5);
  p.box(2, -11, 4, -8, K.GREY, 4);
});
const PLUMBER = {
  h: 24,
  top: K.INK,
  leg: K.DENIM,
  skin: K.SKINA,
  hair: K.BROWN,
  hat: K.RED,
  lead: 1,
};
// The strength of the water, 0 to 1, and how far it has flooded the street (SCENE.leaks).
const gushes = (t = clock) =>
    playing(GUSHER, t) ? smooth(0, 0.7, t - GUSHER.at) * (1 - smooth(0, 1.8, t - GUSHER.fixed)) : 0,
  burstPipe = (t) => (gushes(t) > 0.3 ? 1 : 0);
// The water rises in a column, spreads at the top, and falls on all sides. n: the number of drops. falls: how far the ground is below the opening.
function fountain(X, Y, high, wide, n, [lit, dim], t, falls = 13) {
  const dot = (x, y, size, c, l) =>
    fill(Math.round(x), Math.round(x) + size, Math.round(y), Math.round(y) + size, c, l);
  stream(
    t,
    n,
    0.95,
    (q, i) => {
      // Each drop follows its own arc and splashes where it lands.
      const a = (cell(i, 902) - 0.5) * 2,
        up = high * (0.55 + cell(i, 903) * 0.5),
        x = X + a * wide * q ** 1.2,
        land = 0.9,
        k = q / land;
      if (q < land)
        dot(
          x,
          Y - up * 4 * k * (1 - k) + falls * k * k,
          i % 3 ? 1 : 2,
          i & 1 ? lit : dim,
          15 - k * 3,
        );
      else
        for (const d of [-1, 1])
          dot(X + a * wide * land + d * (q - land) * 30, Y + falls - (q - land) * 26, 1, lit, 11);
    },
    901,
  );
  for (let v = 0; v < high * 0.9; v++) {
    const k = v / high,
      w = 2 + k * k * 5 + Math.sin(t * 17 + v * 0.7) * 0.8;
    fill(
      Math.round(X - w),
      Math.round(X + w + 1),
      Math.round(Y - v) - 1,
      Math.round(Y - v),
      (v + Math.floor(t * 26)) & 3 ? lit : dim,
      16 - k * k * 11,
    );
  }
  stream(
    t,
    12,
    1.5,
    (q, i) =>
      puff(
        X + (cell(i, 904) - 0.5) * wide * 1.5,
        Y + falls - 2 - q * 10,
        4 + q * 6,
        2 + q * 4,
        lit,
        7 * (1 - q),
      ),
    905,
  ); // The mist at the bottom.
  stream(
    t,
    6,
    1.3,
    (q, i) =>
      puff(
        X + (cell(i, 906) - 0.5) * 14,
        Y - high * 0.85 + q * 12,
        5 + q * 7,
        4 + q * 4,
        lit,
        6 * (1 - q),
      ),
    907,
  ); // The mist at the top.
}
afoot((t) => {
  const g = gushes(t),
    here = playing(GUSHER, t);
  return [
    {
      x: HYDRANT.x,
      y: HYDRANT.y,
      p: hydrantArt,
      name: 'hydrant',
      tall: 17,
      hop: here && GUSHER.kind === 'hydrant' && g > 0.5 ? (t * 15) & 1 : 0,
      then(X, Y) {
        if (GUSHER.kind === 'hydrant' && g > 0.02)
          fountain(X, Y - 13, 62 * g, 40 * g, 190, [ink(WATER, 7), ink(WATER, 4)], t);
      },
    },
  ];
});
onto('road', (t, L) => {
  const X = MANHOLE.x - L,
    Y = MANHOLE.y - NARROW + oy,
    g = GUSHER.kind === 'sewer' ? gushes(t) : 0;
  if (!onScreen(X, 40)) return;
  zone('manhole', X - 9, Y - 5 - 24 * g, X + 9, Y + 5);
  if (g < 0.02) {
    lyingAt(Y, () => blit(coverArt, X, Y));
    return;
  }
  groundedAt(Y + 2, () => {
    // The manhole cover dances on top of it.
    fountain(X, Y + 1, 28 * g, 22 * g, 90, [ink(SLUDGE, 6), ink(SLUDGE, 2)], t, 2);
    spun(
      coverArt,
      X + Math.sin(t * 5.3) * 2 * g,
      Y - 27 * g - Math.abs(Math.sin(t * 7)) * 3 * g,
      Math.sin(t * 9) * 0.3 * g,
    );
  });
});
/* The sewer line of the yellow house. TRENCH: where the lawn is wide enough, in rows of the picture. All times are in seconds from the start of the digging. */
const TRENCH = { x0: 140, x1: 206, y0: 251, deep: 15, door: 1 },
  JOB = { digs: 6, lifts: 7.2, each: 0.95, lays: 10.4, laid: 12, fills: 13, full: 16.4 },
  SCAR = act(26),
  DITCHLONG = TRENCH.x1 - TRENCH.x0;
const trenchArt = drawing(DITCHLONG, TRENCH.deep, 0, 0, (p) =>
  grid(0, DITCHLONG, 0, TRENCH.deep, (x, y) => {
    const edge = Math.round(noise(x * 0.3, 3) * 1.6),
      low = TRENCH.deep - 1 - Math.round(noise(x * 0.25, 9) * 1.6);
    if (y < edge || y > low || x < 2 - (y >> 3) || x > DITCHLONG - 3 + (y >> 3)) return;
    const r = (cell(x, y * 3 + 871) - 0.5) * 1.4;
    if (y === edge) p.put(x, y, K.INK, 0);
    else if (y < 4) p.put(x, y, K.BROWN, 1.6 + r);
    else if (y < 9) p.put(x, y, K.HONEY, 3.4 + r + (noise(x * 0.2, y) > 0.6 ? 1 : 0));
    else p.put(x, y, K.BROWN, 0.6 + r * 0.6); // Topsoil, clay, and the dark bottom.
    if (y > 1 && y < 9 && cell(x >> 1, 873) > 0.86 && cell(x, y + 874) > 0.3) p.put(x, y, K.TAN, 4); // roots
  }),
);
const CLAYS = 3,
  CLAYLONG = 20,
  clayPipe = sheet(26, 12, 3, 6, (p, i) => {
    // Terracotta pipes with a wider end, in bad condition.
    p.box(0, -2, CLAYLONG, 3, CLAY, (x, y) => 5.6 - (y + 2) * 0.8);
    p.box(0, -3, 3, 4, CLAY, (x, y) => 6 - (y + 3) * 0.6);
    for (let u = 0; u < 5; u++) p.put(7 + i * 3 + (u & 1), -2 + u, K.INK, 1);
    p.put(12 + i, 2, K.INK, 1);
    p.put(13 + i, 1, K.INK, 1);
    for (const [u, v] of [
      [9, -3],
      [10, -4],
      [11, -4],
      [12, -3],
      [9, 3],
      [8, 4],
      [14, 3],
      [15, 4],
    ])
      p.put(u + i, v, K.TAN, 4);
  });
const plasticPipe = drawing(DITCHLONG - 6, 6, 0, 3, (p) => {
  p.box(0, -2, DITCHLONG - 6, 3, K.KELLY, (x, y) => 6.4 - (y + 2) * 1.1);
  for (const x of [0, 20, 40]) p.box(x, -3, x + 3, 3, K.KELLY, 5);
});
const spoilArt = drawing(DITCHLONG, 10, 0, 9, (p) =>
  grid(0, DITCHLONG, -9, 1, (x, y) => {
    const high = 3.5 + Math.sin(x * 0.19) * 1.6 + noise(x * 0.3, 5) * 3;
    if (-y < high && x > 1 && x < DITCHLONG - 2)
      p.put(x, y, K.HONEY, 4.4 + (cell(x, y * 5 + 877) - 0.5) * 2 + (-y > high - 1.4 ? 1 : 0));
  }),
);
const scarArt = sheet(DITCHLONG, TRENCH.deep, 0, 0, (p, grown) =>
  grid(0, DITCHLONG, 1, TRENCH.deep - 1, (x, y) => {
    if (trenchArt.at(x, y) && cell(x * 7, y * 5 + 879) * 10 >= grown)
      p.put(x, y, K.HONEY, 3.6 + (cell(x, y * 3 + 880) - 0.5) * 1.8);
  }),
);
// A small excavator from the side. It digs in front of itself. s: 0 arm up, 8 fully down.
const miniDigger = sheet(54, 46, 20, 36, (p, s) => {
  const O = K.UTILITY,
    k = s / 8,
    bx = lerp(13, 15, k),
    by = lerp(-27, -23, k),
    ex = lerp(24, 22, k),
    ey = lerp(-14, -4, k);
  p.box(-12, -5, 10, 0, K.INK, 2);
  p.ell(-11, -2.5, 3, 2.6, K.INK, 3);
  p.ell(9, -2.5, 3, 2.6, K.INK, 3);
  for (const x of [-9, -4, 1, 6]) p.ell(x, -2.2, 1.2, 1.2, K.GREY, 4); // tracks
  p.box(-13, -13, 5, -5, O, (x, y) => 5.6 + (y + 13) * -0.2);
  p.box(-13, -8, 5, -7, K.INK, 2);
  p.box(-10, -28, 5, -26, O, 6.4);
  p.box(-10, -26, -9, -13, K.INK, 2);
  p.box(3, -26, 4, -13, K.INK, 2); // body and canopy
  p.ell(-3, -21, 2.6, 2.8, K.SKINA, 5.4);
  p.box(-6, -24, 1, -22, K.RED, 5);
  p.box(-6, -18, 0, -13, K.INK, 3);
  p.line(0, -16, 4, -15, K.INK, 4); // The driver.
  p.tube(6, -10, bx, by, 1.9, 1.6, O, 6);
  p.tube(bx, by, ex, ey, 1.5, 1.2, O, 5);
  p.line(8, -14, bx - 1, by + 4, K.GREY, 6);
  p.poly(
    [
      [ex - 3, ey - 1],
      [ex + 3, ey - 1],
      [ex + 2, ey + 5],
      [ex - 4, ey + 4],
    ],
    K.GREY,
    3.6,
  ); // the arm and the bucket
});
// The progress of the job in seconds since the digging began, or null.
const digging = (t = clock) =>
  playing(GUSHER, t) && GUSHER.kind === 'sewer' && GUSHER.digs ? t - GUSHER.digs : null;
const dug = (a) => clamp(a / JOB.digs) * (1 - clamp((a - JOB.fills) / (JOB.full - JOB.fills)));
onto('lawn', (t, L) => {
  const a = digging(t),
    X = TRENCH.x0 - L,
    Y = TRENCH.y0 + oy;
  if (!onScreen(X, DITCHLONG + 20)) return;
  const old = t - SCAR.at;
  if (old >= 0 && old < SCAR.stay && !(DEAL.T && playing(DEAL, t)))
    lyingAt(Y + 8, () =>
      blit(scarArt(Math.floor(clamp((old - 6) / (SCAR.stay - 7)) * 10.9)), X, Y),
    );
  if (a === null || a < 0) return;
  const k = dug(a),
    to = X + DITCHLONG * k;
  if (k <= 0) return;
  if (a >= JOB.fills) lyingAt(Y + 8, () => within(to, X + DITCHLONG, () => blit(scarArt(0), X, Y)));
  within(X - 2, to, () => {
    lyingAt(Y + 8, () => blit(trenchArt, X, Y));
    groundedAt(Y + TRENCH.deep - 1, () => {
      for (let i = 0; i < CLAYS; i++)
        if (a < JOB.lifts + i * JOB.each) blit(clayPipe(i), X + 3 + i * CLAYLONG, Y + 10);
      if (a < JOB.lifts)
        stream(
          t,
          8,
          1.6,
          (q, i) =>
            put(
              X + 12 + (i % 3) * CLAYLONG + (cell(i, 882) - 0.5) * 12 * q,
              Y + 8 - arch(q) * 7,
              ink(SLUDGE, 3),
              14 * (1 - q),
            ),
          883,
        ); // The pipe leaks.
      if (a > JOB.lays)
        blit(plasticPipe, X + 3 + (1 - smooth(JOB.lays, JOB.laid, a)) * (DITCHLONG + 4), Y + 10);
    });
  });
  within(X - 2, to, () => groundedAt(Y - 1, () => blit(spoilArt, X, Y + 1))); // The earth lies beside the trench.
  for (let i = 0; i < CLAYS; i++) {
    const q = (a - JOB.lifts - i * JOB.each) / 0.9;
    if (q < 0 || X + 14 + i * CLAYLONG > to) continue;
    const e = clamp(q);
    groundedAt(Y + TRENCH.deep, () =>
      spun(
        clayPipe(i),
        X + 3 + i * CLAYLONG + e * 6,
        lerp(Y + 10, Y - 6, e) - arch(e) * 20,
        e * (0.5 - i * 0.35),
      ),
    );
  } // The old pieces are removed one by one and put on the heap.
});
// The excavator drives along the sidewalk from outside the picture, up onto the lawn, and back the same way.
const diggerAt = (t) => {
    const g = GUSHER,
      a = digging(t);
    if (a === null) return null;
    const { way } = g,
      goes = way.long / DRIVES,
      x =
        a < JOB.digs
          ? lerp(TRENCH.x0 - 8, TRENCH.x1 - 26, clamp(a / JOB.digs))
          : a < JOB.fills
            ? TRENCH.x1 - 26
            : lerp(TRENCH.x1 - 26, TRENCH.x0 - 8, clamp((a - JOB.fills) / (JOB.full - JOB.fills)));
    if (a < 0)
      return t < g.rolls
        ? null
        : { ...strides(way, Math.min(way.long, (t - g.rolls) * DRIVES)), d: 1, arm: 0 };
    const off = a - JOB.full - 0.4;
    if (off > 0)
      return off > goes ? null : { ...strides(way, way.long - off * DRIVES, true), d: 1, arm: 0 };
    const works = a < JOB.digs || (a > JOB.fills && a < JOB.full),
      lifting = (a - JOB.lifts) / JOB.each;
    return {
      x,
      y: TRENCH.y0 - 3 + NARROW,
      d: 1,
      arm: works
        ? 4 + Math.sin(t * 5.2) * 4
        : lifting > -0.4 && lifting < CLAYS
          ? 4 + Math.cos(lifting * TURN) * 4
          : 1,
    };
  },
  DRIVES = 40;
afoot((t) => {
  const o = diggerAt(t);
  if (!o) return [];
  if (o.y > 288) rollsBy(o.x - 14, o.x + 26, o.y);
  return [
    {
      x: o.x,
      y: o.y,
      d: o.d,
      p: miniDigger(Math.round(o.arm)),
      name: 'minidigger',
      tall: 28,
      hop: (t * 14) & 1 ? 0.6 : 0,
    },
  ];
});
const BURSTS = {
    hydrant: [
      [
        ['kory', 'MEMORY LEAK.'],
        ['picnic', 'THAT IS NOT MEMORY. THAT IS THE STREET.'],
      ],
      [
        ['kory', 'GREAT. WE SUPPORT STREAMING NOW.'],
        ['picnic', 'CAN WE TURN OFF STREAMING?'],
      ],
      [
        ['kory', 'UNLIMITED TIER.'],
        ['picnic', 'IT NEVER LASTS.'],
      ],
    ],
    sewer: [
      [
        ['kory', 'BACKPROPAGATION.'],
        ['picnic', 'THE OTHER KIND. DO NOT BREATHE.'],
      ],
      [
        ['picnic', 'WHAT IS THAT SMELL?'],
        ['kory', 'TRAINING DATA.'],
      ],
    ],
  },
  REPAIRS = {
    hydrant: [
      [
        'WHO SET THIS TO UNLIMITED OUTPUT?',
        'CAN YOU FIX THE LEAK IN MY APP?',
        'WRONG KIND OF PIPELINE.',
      ],
      [
        'RIGHTY TIGHTY. THAT IS THE WHOLE MODEL.',
        'WHAT DO WE OWE YOU?',
        'PAY PER TOKEN. IT WAS A LOT OF TOKENS.',
      ],
    ],
    sewer: [
      // p: the plumber. h: the person who lives there. k: Kory.
      [
        ['p', 'CLAY PIPE. WE PROBABLY PUT IT IN OURSELVES.', 0.6],
        ['h', 'IS THAT A TRENCH IN MY YARD?', 3.4],
        ['p', 'IT IS A DEEP NETWORK.', 5.6],
        ['k', 'ROOTS EVERYWHERE. RANDOM FOREST.', 8.2],
        ['p', 'PLASTIC. GOOD FOR ANOTHER 100 EPOCHS.', 11.4],
        ['h', 'AND MY LAWN?', 14],
        ['p', 'OUT OF SCOPE.', 15.8],
      ],
      [
        ['p', 'WHO SHIPPED THIS? IT IS FROM 1926.', 0.6],
        ['k', 'LEGACY INFRASTRUCTURE.', 3.2],
        ['h', 'THE INSPECTION SAID IT WAS FINE!', 5.6],
        ['p', 'THE INSPECTION HALLUCINATED.', 8],
        ['p', 'NEW PIPELINE IS IN PRODUCTION.', 11.6],
        ['k', 'DID YOU TEST IT?', 14],
        ['p', 'SOMEBODY FLUSH.', 15.8],
      ],
    ],
  };
function bursts(kind) {
  Object.assign(GUSHER, {
    kind,
    at: clock,
    stay: Infinity,
    fixed: Infinity,
    plan: null,
    digs: kind === 'sewer' ? Infinity : 0,
    rolls: clock + 0.8,
  });
  if (kind === 'sewer') {
    const from = Math.min(lookingAt().M, TRENCH.x0 - 40) - 40;
    GUSHER.way = route([
      [from, 297],
      [TRENCH.x0 - 26, 297],
      [TRENCH.x0 - 8, TRENCH.y0 - 3 + NARROW],
    ]);
  } // The excavator sets off immediately.
  play([
    [
      kind === 'sewer' ? 'manhole' : 'hydrant',
      kind === 'sewer' ? 'GLUG. GLUG. BURP.' : 'FSSSSSHHHHH!',
    ],
    ...nextLine(BURSTS[kind], 'bursts' + kind).map(([who, text], i) => [who, text, 1.7 + i * 2.3]),
  ]);
}
function plumbs() {
  // The van has arrived. It stops beside the problem and not in front of it.
  const { M } = lookingAt(),
    o = GUSHER,
    sewer = o.kind === 'sewer',
    spot = sewer ? [TRENCH.x1 + 5, 284] : [HYDRANT.x + 9, HYDRANT.y + 0.5],
    clear = (at) =>
      sewer ? at >= 190 : at >= HYDRANTAT + 16 || at + ONEILLVAN.body <= HYDRANTAT - 14;
  const park = parkAt(PLUMBSTOP, PLUMBSAT, clear, [[PLUMBSAT, PLUMBSAT + 2]]);
  if (!park) return false;
  const way = wayTo(besideCar(park.at, 37, true, park.aside), spot, { more: [park.box] });
  if (sewer) {
    digs(park, way, spot);
    return true;
  }
  const d = -1,
    plan = errand(
      [
        { way, speed: 42, doing: 'comes' },
        { at: spot, secs: 3.4, d, doing: 'turns' },
        { at: spot, secs: 4.4, d, doing: 'done' },
        { way, from: 1, to: 0, speed: 42, doing: 'goes' },
      ],
      true,
    ),
    sets = park.still + STEPS_OUT,
    at = (s) => sets - clock + s;
  const [finds, asks, says] = nextLine(REPAIRS[o.kind], 'repairs' + o.kind),
    turns = plan.when('turns'),
    done = plan.when('done');
  Object.assign(o, {
    plan,
    sets,
    fixed: sets + done - 1,
    stay: sets + plan.secs + STEPS_OUT - o.at,
  });
  waitsFor(PLUMBSTOP, plan, sets);
  play([
    ['oneill', "O'NEILL PLUMBING. SINCE 1917.", park.wait + 0.3],
    ['plumber', finds, at(turns + 0.2)],
    ['kory', asks, at(done + 0.2)],
    ['plumber', says, at(done + 2.4)],
  ]);
  return true;
}
const callsONeill = () => summon(ONEILLVAN, () => plumbs() || callsONeill()); // If something else is standing there, he drives around the block.
// The large job: he points at the spot, and the excavator does the rest.
function digs(park, way, spot) {
  const o = GUSHER,
    sets = park.still + STEPS_OUT;
  o.digs = Math.max(park.still + 0.3, o.rolls + o.way.long / DRIVES + 0.3);
  o.plan = errand(
    [
      { way, speed: 42, doing: 'comes' },
      {
        at: spot,
        secs: Math.max(1, o.digs - sets - way.long / 42 + JOB.full + 1.4),
        d: -1,
        doing: 'watches',
      },
      { way, from: 1, to: 0, speed: 42, doing: 'goes' },
    ],
    true,
  );
  Object.assign(o, {
    sets,
    fixed: o.digs + JOB.laid,
    stay:
      Math.max(sets + o.plan.secs + STEPS_OUT, o.digs + JOB.full + 0.5 + o.way.long / DRIVES) -
      o.at,
  });
  SCAR.at = o.digs + JOB.full;
  waitsFor(PLUMBSTOP, o.plan, sets);
  const who = { p: 'plumber', h: 'door' + TRENCH.door, k: 'kory' },
    at = o.digs - clock;
  play([
    ['oneill', "O'NEILL PLUMBING. SINCE 1917.", park.wait + 0.3],
    ...nextLine(REPAIRS.sewer, 'repairssewer').map(([n, text, when]) => [who[n], text, at + when]),
  ]);
}
afoot((t) => {
  const g = GUSHER,
    a = t - g.sets,
    o = playing(g, t) && g.plan?.now(a);
  if (!o) return [];
  const turning = o.doing === 'turns';
  return [
    {
      ...o,
      who: PLUMBER,
      name: 'plumber',
      then(X, Y, d, L, [x, y]) {
        if (g.kind === 'sewer') return;
        spun(wrenchArt, x + d, y, turning ? d * (1.2 + Math.sin(o.since * 5) * 0.5) : d * 0.3);
      },
    },
  ];
});
const CLINKS = {
  hydrant: ['CLINK.', 'CAREFUL. I AM UNDER A LOT OF PRESSURE.'],
  manhole: ['CLONK.', 'NOTHING GOOD EVER CAME OUT OF HERE.'],
  oneill: ['WE ARE ON OUR WAY.'],
};
gag(['hydrant', 'manhole', 'oneill'], {
  colour: 'red',
  title: 'DATA PIPELINE',
  about: "Something bursts, the street is under water, and O'Neill Plumbing comes to fix it.",
  kinds: {
    hydrant: [
      'MEMORY LEAK',
      'The fire hydrant across the street burst.',
      `${TAP} THE YELLOW HYDRANT TWICE.`,
    ],
    sewer: [
      'BACKPROPAGATION',
      "The sewer came back up. They dug a trench across the yellow house's yard and replaced the old clay pipe.",
      `${TAP} THE MANHOLE TWICE.`,
    ],
  },
  kind: () => GUSHER.kind,
  where: ({ n }) => ['road', 'farwalk', ...(n === 'hydrant' ? [] : [plotOf(TRENCH.door)])],
  rides: [ONEILLVAN, PLUMBSTOP],
  clicks: ({ n }) => (n === 'oneill' ? 1 : 2),
  before: ({ n }) => say(nextLine(CLINKS[n], 'clinks' + n), n),
  hint: `THAT HYDRANT LOOKS NERVOUS. ${TAP} IT TWICE.`,
  on: GUSHER,
  during: ({ n }) =>
    say({ hydrant: 'FSSSSHHH!', manhole: 'GLUG.', oneill: 'WE HAVE SEEN WORSE. IN 1917.' }[n], n),
  busy: ({ n }) => say(CLINKS[n][0], n),
  otherwise: 'CLINK.',
  start({ n, z }) {
    if (n !== 'oneill') {
      bursts(n === 'manhole' ? 'sewer' : 'hydrant');
      callsONeill();
      return;
    }
    bursts(
      onScreen(TRENCH.x0 + DITCHLONG / 2 - lookingAt().M, 0)
        ? oneOf(PLUMBJOBS, ['hydrant', 'sewer'])
        : 'hydrant',
    );
    if (!plumbs()) {
      GUSHER.at = -99;
      GUSHER.stay = 0;
      return false;
    }
  },
});
const PLUMBJOBS = [];
clicks({
  minidigger: lines('BEEP. BEEP. SCOOP.', 'I AM A DEEP LEARNER.'),
  plumber: lines(
    'THIS IS MY FOURTH LEAK TODAY. THE OTHER THREE WERE MEMORY.',
    'WATER GOES DOWN. THAT IS THE ALGORITHM.',
    'LEFTY LOOSEY WAS SOMEBODY ELSE.',
  ),
});
occupies(
  () => TRENCH.door,
  () => GUSHER.kind === 'sewer' && playing(GUSHER),
);
