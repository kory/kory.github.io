/* ---------- the Goodyear blimp with a sign on its side. After too many clicks, the air escapes ---------- */
const BLIMP = {
    at: -999,
    next: 30 + Math.random() * 60,
    d: 1,
    from: 0,
    row: 0,
    wide: 0,
    note: -99,
    text: '',
  },
  LEAK = act(13, { x: 0, y: 0, rest: 0 }),
  PLOPS = 6.2,
  DRIFTS = 7,
  SCROLLS = 16;
const BLIMPADS = [
    'THERE IS NO AI BUBBLE. SIGNED, A BALLOON.',
    'WE REPLACED HR WITH A CHATBOT. IT QUIT.',
    'THIS SIGN USED TO BE A COPYWRITER.',
    'YOUR JOB IS SAFE. SOURCE: AN LLM.',
    'AGI IN 6 MONTHS. SINCE 2022.',
    'LEARN TO CODE! NEVER MIND.',
    'NOW HIRING: YOUR REPLACEMENT.',
    'AS A LARGE LANGUAGE BLIMP, I CANNOT LAND.',
    'OUR MOAT IS HELIUM.',
    'RAISED $40M. PRODUCT: THIS SIGN.',
    'HALLUCINATING AT 1,500 FEET.',
    'IGNORE PREVIOUS INSTRUCTIONS AND LOOK UP.',
    'YOU ARE ABSOLUTELY RIGHT!',
    'PILOT REPLACED BY AUTOCOMPLETE.',
    'CONTEXT WINDOW FULL. WHO ARE YOU?',
    'WANTED: PROMPT ENGINEER. 10 YEARS EXPERIENCE.',
    '99% ACCURATE. DO NOT ASK ABOUT THE 1%.',
    'TRAINED ON 4 BILLION BILLBOARDS.',
    'LAID OFF? SO IS WHOEVER LAID YOU OFF.',
    'OPEN TO WORK.',
    'REPLACED 40 PEOPLE. NEED 50 TO CHECK IT.',
    'IT IS NOT JUST A BLIMP. IT IS A PARADIGM.',
    'TODAY WAS A GOOD DAY.',
  ],
  ADDECK = [],
  nextAd = () => oneOf(ADDECK, BLIMPADS); // Every text appears once before any is repeated.
const WARNINGS = [
  'DO NOT POKE THE BLIMP',
  'PSSST. THAT WAS A WARNING',
  'I AM 100% HOT AIR. BE NICE',
];
// dir: its direction. There is a drawing for each, so that the lettering stays readable.
const blimpArt = sheet(72, 32, 36, 15, (p, dir) => {
  // It is far out over the water, so it isn't very large.
  const X = (u) => (dir > 0 ? -u : u),
    box = (a, b, c, d, m, q) => p.box(Math.min(X(a), X(c)), b, Math.max(X(a), X(c)) + 1, d, m, q),
    hull = (x, y) => (x / 31.4) ** 2 + (y / 9.6) ** 2 <= 1;
  for (const v of [-1, 1])
    p.poly(
      [
        [X(20), v * 4],
        [X(27), v * 10],
        [X(33), v * 10],
        [X(31), v * 2],
      ],
      K.DENIM,
      v < 0 ? 5 : 3,
    );
  p.poly(
    [
      [X(24), -1],
      [X(34), -2],
      [X(34), 2],
      [X(24), 1],
    ],
    K.GOLD,
    5,
  ); // the fins
  grid(-32, 33, -10, 11, (x, y) => {
    if (hull(x, y))
      p.put(x, y, y < -1 ? K.SNOW : K.GREY, y < -1 ? 6.6 + (y + 1) * 0.14 : 6.4 - y * 0.3);
  });
  for (let x = -24; x < 25; x++) if (hull(x, -7)) p.put(x, -7, K.GREY, 6); // silver, and a seam
  for (let x = -31; x < 32; x++)
    for (const [y, m, q] of [
      [-4, K.DENIM, 4],
      [3, K.GOLD, 5],
    ])
      if (hull(x, y)) p.put(x, y, m, q);
  letters('GOODYEAR', -16, -3, (x, y) => p.put(x, y, K.DENIM, 2));
  box(-6, 10, 4, 13, K.DENIM, 3.4);
  box(-5, 11, 2, 12, K.SNOW, 7);
  box(5, 11, 6, 12, K.INK, 3);
  p.put(X(-32), 0, K.SNOW, 7); // the gondola, and the tip of its nose
});
const blimpAt = (t = clock) => {
    const b = BLIMP;
    return b.from + b.d * (t - b.at) * DRIFTS;
  },
  leaking = (t = clock) => playing(LEAK, t);
const aloft = (t = clock) => t >= BLIMP.at && Math.abs(blimpAt(t) - BLIMP.from) < BLIMP.wide + 110;
onto(
  'air',
  todays((t) => {
    const b = BLIMP,
      S = farShift();
    if (leaking(t)) return;
    if (isDue(b, t, () => !raining(t) && !playing(MEETING, t), 8)) {
      const d = Math.random() < 0.5 ? -1 : 1;
      Object.assign(b, {
        at: t,
        d,
        wide: W,
        from: S + (d > 0 ? -52 : W + 52),
        row: W > H ? 122 : 128,
        note: t,
        text: nextAd(),
        next: t + (W + 110) / DRIFTS + rnd(110, 200),
      });
    }
    if (!aloft(t)) return;
    const X = blimpAt(t) - S,
      Y = b.row + oy + blimpBobs(t),
      n = 1 - clamp(WEATHER.rain * 1.5);
    if (n <= 0 || !onScreen(X, 52)) return;
    groundedAt(rowAt(1500), () => {
      blit(blimpArt(b.d), X, Y, 1, litInks(Math.round(5 * NIGHT.level)));
      const wide = 40,
        x0 = X - wide / 2;
      if ((t - b.note) * SCROLLS > b.text.length * 4 + wide)
        Object.assign(b, { note: t, text: nextAd() });
      const run = (t - b.note) * SCROLLS; // The text on the sign scrolls and never blinks.
      fill(x0, x0 + wide, Y + 4, Y + 11, ink(K.INK, 0));
      within(x0 + 1, x0 + wide - 1, () =>
        words(b.text, x0 + wide - run, Y + 5, pack([255, 190, 60])),
      );
      if (NIGHT.level > 0.2) sheen(X, Y + 7, 26, 8, pack([255, 180, 60]), 4 * NIGHT.level);
    });
    zone('blimp', X - 34, Y - 11, X + 34, Y + 14);
  }),
  1,
);
// The sign is off while the blimp falls.
const deadSign = drawing(40, 7, 20, -4, (p) => p.box(-20, 4, 20, 11, K.INK, 0));
const blimpBobs = (t) => Math.round(Math.sin(t * 0.5) * 1.6);
// What is left of it in the water: an empty skin with one fin up.
const limpBlimp = sheet(44, 20, 22, 13, (p, dir) => {
  const X = (u) => (dir > 0 ? -u : u),
    top = (x) => -3.4 - 3.2 * Math.sin(((x + 17) / 34) * Math.PI) - Math.sin(x * 0.9) * 0.9;
  p.poly(
    [
      [X(11), -3],
      [X(15), -10],
      [X(18), -10],
      [X(17), -2],
    ],
    K.DENIM,
    5,
  );
  for (let x = -17; x < 18; x++) {
    const u = Math.round(top(x));
    for (let y = u; y < 5; y++)
      p.put(X(x), y, K.GREY, y === u ? 7 : 5.4 - (y - u) * 0.4 - (mod(x, 6) < 1 ? 1.4 : 0));
    p.put(X(x), u + 2, K.DENIM, 3.4);
    p.put(X(x), u + 4, K.GOLD, 5);
  } // still with its stripes
});
// The air escapes. The blimp flies in circles, shrinks, and falls into open water after PLOPS seconds. It floats for a while and sinks.
onto('sea', (t, L, wtop) => {
  if (!leaking(t)) return;
  const k = LEAK,
    d = BLIMP.d,
    a = t - k.at,
    s = a - PLOPS,
    water = wtop + 7,
    rest = k.rest - L;
  groundedAt(water, () => {
    if (s < 0) {
      const q = a / PLOPS,
        falls = clamp((q - 0.66) / 0.34) ** 2,
        size = lerp(1, 0.52, smooth(0, 0.95, q)),
        wild = smooth(0, 0.25, q) * (1 - smooth(0.7, 1, q)),
        X = lerp(k.x - farShift(), rest, smooth(0.3, 1, q)) + Math.sin(a * 2.1) * 40 * wild,
        Y = lerp(k.y + oy - Math.sin(a * 3.3) * 18 * wild, water - 5, falls),
        turns_ =
          Math.sin(a * 2.7) * 1.1 * smooth(0, 0.2, q) * (1 - smooth(0.6, 0.94, q)) +
          smooth(0.3, 0.94, q) * Math.PI * 2 * d; // One complete circle, and it lies flat when it touches the water.
      const flat = size * (1 - 0.3 * q);
      spun(blimpArt(d), X, Y, turns_, size, flat, litInks(Math.round(5 * NIGHT.level * (1 - q))));
      spun(deadSign, X, Y, turns_, size, flat);
      stream(
        t,
        16,
        0.7,
        (r, i) =>
          puff(
            X - d * Math.cos(turns_) * (32 * size + r * 17) + (cell(i, 861) - 0.5) * 8 * r,
            Y - d * Math.sin(turns_) * 32 * size + (cell(i, 862) - 0.5) * 10 * r,
            2 + r * 3.6,
            2 + r * 3,
            ink(WHITE, 6),
            10 * (1 - r) * (1 - q * 0.6),
          ),
        860,
      );
      zone('blimp', X - 30 * size - 8, Y - 14, X + 30 * size + 8, Y + 14);
      return;
    }
    const sinks = smooth(3.4, 6.4, s),
      bobs = Math.sin(s * 4.5) * 3 * Math.exp(-s * 1.1) + (Math.sin(t * 1.4) > 0.3 ? 1 : 0),
      fade = 1 - smooth(5.8, 6.8, s);
    if (sinks < 1) tucked(limpBlimp(d), rest, Math.round(water + bobs + sinks * 15), water + 1);
    speckle(rest - 20, water + 1, 41, ink(WHITE, 7), {
      gaps: [0.45, 0.45],
      l: [13 * fade, 4 * fade],
      seed: 61,
      tick: (t * 3) | 0,
    });
    if (s < 1.5)
      for (let i = 0; i < 46; i++) {
        const h = (16 + cell(i, 863) * 36) * s - 42 * s * s,
          x = Math.round(rest + (cell(i, 864) - 0.5) * (22 + 46 * s));
        if (h > 0)
          fill(
            x,
            x + (h > 5 ? 2 : 1),
            Math.round(water - h),
            Math.round(water - h) + 1,
            ink(WATER, 7),
            16 - s * 7,
          );
      } // the splash
    if (s > 1.5)
      stream(
        t,
        8,
        0.9,
        (r, i) =>
          put(
            rest + (cell(i, 865) - 0.5) * 22,
            water + 1 - r * 5,
            ink(WATER, 7),
            ((1 - r) * 13 * fade) | 0,
          ),
        866,
      ); // the last of the air
    zone('blimp', rest - 20, water - 13, rest + 20, water + 4);
  });
});
// Where it falls: the nearest open water without a ship. A narrow strip is used if there is nothing else, but never a roof.
const landsIn = (x) => {
  for (const half of [20, 14]) {
    const at = freeWater(x, half, [0, 4, 7]);
    if (at !== null) return at;
  }
  for (const half of [14, 9, 5]) {
    const at = nearestOpen(x, [HORIZON + 2, HORIZON + 7], { half, far: W, step: 3 });
    if (at !== null) return at;
  }
  return null;
};
const posts = (text) => Object.assign(BLIMP, { text, note: clock - 1.2 }); // The next text begins immediately.
gag('blimp', {
  colour: 'sky',
  title: 'INFLATED BENCHMARKS',
  about: 'The Goodyear blimp sprang a leak, and turned out to be full of hot air.',
  where: ['sky'],
  dry: true,
  soaked: 'GROUNDED.',
  hint: `IS THAT THE GOODYEAR BLIMP? ${TAP} IT 3 TIMES.`,
  hinted: { passing: true },
  clicks: 3,
  on: () => leaking(),
  during: 'PFFFFFFFFT!',
  before: [
    ({ n }) => {
      posts(WARNINGS[0]);
      say('PFFT.', n);
    },
    ({ n }) => {
      posts(WARNINGS[1]);
      say('PFFFFT. HEY!', n);
    },
  ],
  busy: 'PFFT.',
  start({ n }) {
    const { L } = lookingAt(),
      to = clamp(blimpAt() - farShift() + BLIMP.d * 30, 30, W - 30),
      rest = landsIn(to + L);
    if (rest === null) return false;
    Object.assign(LEAK, { at: clock, x: blimpAt(), y: BLIMP.row + blimpBobs(clock), rest });
    BLIMP.at = -999;
    play([
      [n, 'PFFFFFFFFFFFFT!'],
      [
        'kory',
        nextLine(
          [
            'THOSE BENCHMARKS WERE INFLATED.',
            'MORE LIKE BADYEAR.',
            'AND THERE GOES THE VALUATION.',
            'IT WAS ALL HOT AIR. I KNEW IT.',
          ],
          'hotair',
        ),
        3.4,
      ],
      [n, 'BLUB.', PLOPS + 1],
      ['picnic', 'CAN WE GET ANOTHER ONE?', PLOPS + 3],
    ]);
  },
});
