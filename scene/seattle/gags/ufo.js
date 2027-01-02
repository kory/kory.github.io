/* ---------- very rarely, a flying saucer borrows a bunny, examines it, and puts it back ---------- */
const UFO = act(11, { every: 210 }),
  abduction = (t) => {
    const a = t - UFO.at;
    return a < 0 || a > 11 ? 0 : during(a - 2.2, 6.6, 1.8, 1.6);
  }; // How far up the beam the bunny is.
const SAUCER = drawing(29, 9, 14, 6, (p) => {
    const row = (v, w, m, q) => {
      for (let u = -w; u <= w; u++) p.put(u, v, m, q - (u / w) * 1.6);
    };
    for (const [v, w] of [
      [-6, 2],
      [-5, 4],
      [-4, 5],
      [-3, 5],
    ])
      row(v, w, K.TEAL, 5);
    for (const [v, w, q] of [
      [-2, 9, 6],
      [-1, 12, 5],
      [0, 14, 4],
      [1, 12, 3],
      [2, 8, 2],
    ])
      row(v, w, K.GREY, q);
  }),
  SHEARED = brush(
    `int v = AT.y - 8 - int(floor(float(AT.x - 14) * K.x + .5)); if (v < 0 || v > 8 || float(AT.y) >= K.y) discard; int c = sprite(ivec2(AT.x, v)); if (c == 0) discard; solid(ink(c), 0);`,
  ), // It is tilted and cut off at the surface of the water.
  TAKEN = brush(
    `float v = float(AT.y) + 5., w = 5. + v * .16, u = (float(AT.x) - 14. - SLIDE.x) / w; if (abs(u) >= 1.) discard; u = 1. - u * u; shine(C, u * u * (K.x + sin(v * .5 - K.y * 9.)) * K.z);`,
  ); // The beam gets wider further down, and light moves along it.
function saucer(x, y, t, tilt = 0, water = 999) {
  // water: the row of the surface while it sinks.
  const n = NIGHT.level * (1 - smooth(water, water + 9, y));
  if (n) {
    halo(x, y - 1, 34, 20, PLASMA, 7 * n);
    halo(x, y + 5, 20, 9, PLASMA, 9 * n);
  } // It has lights of its own, which slowly go out under water.
  SHEARED(x - 14, y - 14, 29, 26, {
    art: SAUCER,
    row: litInks(14 * n),
    k: [tilt / 14, water - y + 14, 0, 0],
  });
  for (let i = -2; i < 3; i++) {
    const v = y + ((i * 5) / 14) * tilt,
      c = DAY.paints[1 + [K.RED, K.GOLD, K.TEAL][mod(i + ((t * 2.5) | 0), 3)] * 8 + 7];
    if (v >= water) continue;
    put(x + i * 5, v, c);
    if (n) sheen(x + i * 5, v + 1, 4, 3, c, 5 * n);
  }
}
function ufo(t, L) {
  if (!HOMETIME.rain) onCue(UFO, t);
  const a = t - UFO.at;
  if (a < 0 || a > 11) return;
  const o = BUNNIES[1],
    here = smooth(0, 1.8, a),
    gone = smooth(9.4, 11, a),
    x = o.now - L + (1 - here) * 260 - gone * 420 + Math.sin(a * 2) * 2,
    y = o.y + oy - 62 - (1 - here) * 60 - gone * 130 + Math.sin(a * 3) * 1.5,
    beam = during(a - 1.8, 7.4, 0.5);
  groundedAt(o.y + 1 + oy, () => {
    // The whole saucer is above the bunny.
    if (beam > 0)
      TAKEN(x - 14, y + 5, 30, 57, { c: PLASMA, k: [5.5 + 2 * NIGHT.level, t, beam, 0] });
    if (beam > 0 && NIGHT.level) halo(x, y + 62, 40, 13, PLASMA, 9 * beam * NIGHT.level);
    light(x, y + 34, 78, PLASMA, beam, y + 62);
    const hurt = t - BATTLE.rescue;
    bunnyRescue(t, x, y);
    inBeat(x, () => saucer(x, y, t, hurt > 1.5 && hurt < 6 ? Math.sin(t * 14) * 4 : 0));
  });
  zoneAt('ufo', x, y, 14, 8, 5);
}
onto('pavement', ufo, 1);
clicks({
  ufo: lines(
    'WE COME IN PEACE. AND FOR YOUR GPUS.',
    'JUST TAKING A SAMPLE.',
    'TAKE US TO YOUR DATACENTER.',
  ),
});
const NIBBLES = [
  'NOM NOM NOM.',
  'WE ARE GREAT AT MULTIPLYING. EVEN MATRICES.',
  'I ONLY EAT ORGANIC TOKENS.',
  'IT IS A RABBIT HOLE. BRING SNACKS.',
];
gag('bunny', {
  ends() {
    const a = clock - UFO.at;
    if (a > 1.8 && a < 2.2) UFO.at = clock - 9.4;
    else if (a >= 2.2 && a < 7.2) UFO.at = clock - 8.8 + clamp((a - 2.2) / 1.8) * 1.6;
  }, // The bunny comes down again from wherever it is.
  colour: 'lime',
  title: 'JUST TAKING A SAMPLE',
  about: 'A UFO beams up a bunny, has a look at it, and puts it back.',
  dry: true,
  where: ['garden', 'sky'],
  hint: `DON'T BOTHER THAT BUNNY 3 TIMES.`,
  hinted: { name: 'bunny1' },
  clicks: 3,
  apart: true,
  on: UFO,
  during: NIBBLES,
  before: [NIBBLES],
  always({ z, cx }) {
    hearts(cx, z.y0);
  },
  start({ n }) {
    UFO.at = clock;
    takeTurns(n, NIBBLES);
  },
}); // After three clicks on the same bunny, the saucer comes.
