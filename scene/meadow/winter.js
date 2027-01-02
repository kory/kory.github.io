/* ---------- a world: after two clicks on the snow globe on the boulder, it is winter for a while ---------- */
const GLOBE = act(26, { from: [0, 0] }),
  globeArt = sheet(14, 16, 7, 14, (p, lit) => {
    p.box(-5, -2, 5, 1, K.BROWN, 4);
    p.ell(0, -7, 5, 5, K.TEAL, 6 + lit);
    p.box(-3, -5, 4, -2, K.SNOW, 7);
    p.poly(
      [
        [0, -11],
        [3, -5],
        [-3, -5],
      ],
      K.KELLY,
      4,
    );
    p.put(-2, -10, K.SNOW, 7);
  });
onto('lawn', (t, L) => {
  const x = 440 - L,
    y = 284 + oy;
  groundedAt(299 + oy, () => cast(globeArt(playing(GLOBE, t) ? 1 : 0), x, y));
  zoneAt('globe', x, y, 7, 14, 1);
});
gag('globe', {
  colour: 'sky',
  title: 'SNOW DAY',
  about: 'Somebody shook the snow globe.',
  clicks: 2,
  hint: `${TAP} THE SNOW GLOBE TWICE.`,
  on: GLOBE,
  during: 'STOP SHAKING ME.',
  before: ['CAREFUL. IT SNOWS WHEN YOU DO THAT.'],
  start({ n }) {
    Object.assign(GLOBE, { at: clock, from: [440 - lookingAt().M, 284] });
    play([
      [n, 'DISTRIBUTION SHIFT!', 0.2],
      ['farmer', 'THE FORECAST SAID SUNNY.', 6],
    ]);
  },
});
// It stands in the place of the scarecrow.
const SNOWMELT = act(6),
  snowmanArt = sheet(26, 36, 13, 32, (p, up) => {
    p.ell(0, -6, 9, 7, K.SNOW, 6);
    p.ell(0, -16, 6.5, 6, K.SNOW, 6.4);
    p.ell(0, -24, 4.5, 4.5, K.SNOW, 6.8);
    p.box(-5, -29, 6, -28, K.INK, 3);
    p.box(-3, -33, 4, -29, K.INK, 4);
    p.box(1, -24, 6, -23, K.GOLD, 5);
    for (const [x, y] of [
      [-2, -25],
      [2, -25],
      [0, -18],
      [0, -14],
    ])
      p.put(x, y, K.INK, 1);
    p.line(-6, -17, -12, -21 - up * 3, K.BROWN, 4);
    p.line(6, -17, 12, -21 - up * 3, K.BROWN, 4);
  });
world('winter', {
  during: GLOBE,
  begins: 1,
  ends: 21,
  from: () => GLOBE.from,
  shimmer: [230, 244, 255],
  look: 'float l = dot(c, vec3(77, 150, 29)) / 256.; c = mix(c, vec3(l * .86 + 34., l * .94 + 36., min(255., l + 50.)), .72);', // pale and cold
  instead: {
    scarecrow(x, y) {
      place(snowmanArt(playing(SNOWMELT) && (clock * 4) & 1), x, y, 1, 620 - x);
      zoneAt('snowman', x, y, 10, 32, 1);
    },
  },
  adds: {
    lawn(t) {
      for (let i = 0; i < 160; i++) {
        const q = (t * (0.1 + cell(i, 31) * 0.08) + cell(i, 32)) % 1;
        groundedAt(250 + cell(i, 33) * 80 + oy, () =>
          put(mod(cell(i, 34) * W + Math.sin(t + i) * 9 + q * 30, W), q * H, ink(K.SNOW, 7), 13),
        );
      }
    },
  },
});
// Everybody who is alive shivers as long as it lasts.
effect('shiver', {
  much: (t) => (elsewhere(t) ? 0.5 + 0.5 * Math.sin(t * 16) : 0),
  how: { 'person resident dog dogAhead': shivers(), cat: null },
});
// A gag that only exists in winter.
gag('snowman', {
  worlds: 'winter',
  title: 'MELTDOWN',
  about: 'The snowman is worried about the summer.',
  where: ['lawn'],
  on: SNOWMELT,
  during: 'DO NOT LOOK AT ME.',
  start({ n }) {
    SNOWMELT.at = clock;
    play([
      [n, 'I ONLY GENERALIZE TO WINTER.', 0.1],
      [n, 'PLEASE DO NOT DEPLOY ME IN JULY.', 2.6],
    ]);
  },
});
