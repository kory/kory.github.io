/* A farmhouse on a country road: the smallest complete scene, and a starting point for new ones.
   It shows how to use the engine and the kit. Copy this folder, and build it with: deno run -A scene/build.ts meadow */

/* ---------- the settings ---------- */
const HILLS = 176,
  LAWN = 246,
  FOOTPATH = 282,
  ROADSIDE = 296;
setting({
  left: 0,
  wide: 900,
  tall: 340,
  horizon: HILLS,
  sun: () => [140, 120],
  moon: () => [Math.round(home + W * 0.22), (W > H ? 52 : 118) - oy],
  shaders: () => [EVENING],
  paint(t, view) {
    paintFar(t, view);
    paintNear(t, view);
  },
  ground: { top: LAWN, deep: 50, takes: kinds(GRASS, WALK, STREET) }, // Shadows fall on these materials.
  pavements: [{ y: FOOTPATH, shade: FOOTPATH + 1 }],
  road: { y: 322, from: 980 },
  walkable: {
    area: [0, LAWN + 4, 900, 338],
    sheets: () => [[land, 0]],
    toll: (x, y) => (y > ROADSIDE ? 1.8 : Math.abs(y - FOOTPATH) < 5 ? 0.7 : 1),
    floors: [{ layer: 'lawn', to: 999 }],
    zones: ['road', 'lawn'],
  }, // The ground for people on foot.
  zones: { lawn: [-1e4, 200, 1e4, 300], road: [-1e4, 300, 1e4, 345] },
  homes: 'lawn', // The zones that a gag can occupy: [left, far, right, near].
  greetings: ['HELLO THERE!', 'NICE EVENING FOR IT.'],
  hosts: ['farmer'],
  shy: /sun|moon|window|door|cloud/,
});
setting({ windows: { front: [217, 246] }, swarm: { n: 60, near: [250, 80], far: [236, 20] } });

/* ---------- everything that stands still, painted once on a large sheet ---------- */
const land = paintedSheet(),
  R = seeded(5);
const ridge = (x) => HILLS - 6 - noise(x * 0.012, 3) * 34 - noise(x * 0.05, 8) * 7;
for (let x = 0; x < SCENE.wide; x++) {
  const top = ridge(x);
  for (let y = Math.floor(top); y < SCENE.tall; y++)
    land.put(
      x,
      y,
      y < 214
        ? SAGE
        : y < FOOTPATH - 6 || (y > FOOTPATH + 5 && y < ROADSIDE)
          ? GRASS
          : y <= FOOTPATH + 5
            ? WALK
            : y > 331
              ? GRASS
              : STREET,
      y < 214
        ? 5.4 - (y - top) * 0.05 + noise(x * 0.08, y * 0.1) * 1.6
        : y < ROADSIDE || y > 331
          ? 3.4 + noise(x * 0.2, y * 0.4) * 2.4
          : 3 + noise(x * 0.4, y) - (Math.abs(y - 318) < 1 && x % 40 < 22 ? -4 : 0),
    );
}
land.bare = land.d.slice(); // The hills throw no shadows.
for (let i = 0; i < 46; i++) {
  const x = R() * SCENE.wide,
    y = 214 + R() * 8;
  if (x > 370 && x < 560) continue;
  if (R() < 0.5) conifer(land, x, y, 26 + R() * 34, i);
  else blob(land, x, y - 6, 12 + R() * 10, 9 + R() * 5, i, LEAF, 3);
}
bungalow(land, 255, 1, BUTTER, CLAY, BLUE);
blobs(
  land,
  [
    [412, 243, 13, 8],
    [520, 243, 11, 7, LILAC],
    [548, 245, 9, 5, TULIP],
  ],
  40,
  3,
);
scatter(R, 260, 450, 262, 440, 14, (x, y) => {
  if (land.is(x, y, GRASS)) land.put(x, y, [DAFF, TULIP, WHITE, LILAC][(R() * 4) | 0], 6);
});
land.standing((p) => {
  p.ell(446, 292, 15, 9, WALK, 4.4);
  p.ell(441, 286, 9, 6, WALK, 5.6);
}); // A boulder. People walk around it without any extra code.
TREES.push(
  grow(690, 276, -1.6, 24, 2.8, 6, 21, 0.6, 0.1, { name: 'leaves' }),
  grow(270, 290, -1.5, 22, 2.8, 6, 9, 0.56, 0.2, { bloom: 1, white: 0.7, pale: 1 }),
);

/* ---------- people and animals ---------- */
outWalking(
  {
    side: 0,
    at: 0.55,
    v: -8,
    who: [
      [
        0,
        { h: 24, top: K.PLUM, leg: K.DENIM, skin: K.SKINC, hair: K.INK, hat: K.GOLD, lead: 1 },
        CORGI,
      ],
    ],
  },
  {
    side: 0,
    at: 0.2,
    v: 7,
    who: [[0, { h: 23, top: K.TEAL, leg: K.TAN, skin: K.SKINA, hair: K.AUBURN, long: 1 }]],
    calls: 1,
  },
);
ordinary(
  portrait(82, 36, (p) => truck(p, 82, TAIL)),
  portrait(60, 32, (p) => beetle(p, 58, DAFF)),
  portrait(72, 32, (p) => wagon(p, 70, NAVY, true)),
);
const FARMER = { h: 24, top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.GREY, hat: K.TAN };
onto('lawn', (t, L) => {
  const x = 566 - L,
    y = 262 + oy,
    f = ago('farmer') < 2 ? (t * 8) & 3 : 0;
  place(
    once((FARMER.waves ||= []), f, () => resident(FARMER, f, ago('farmer') >= 2)),
    x,
    y,
    1,
    L,
  );
  zoneAt('farmer', x, y, 7, 24, 1);
});
talks({
  farmer: [
    'THE CORN IS IN THE CLOUD NOW.',
    'I STILL PREFER MY SEEDS RANDOM.',
    'MY TRACTOR WANTS AN UPDATE.',
  ],
});

// A woman who walks across the road to the mailbox and back. The engine finds the way around the boulder, and she waits for cars.
const NEIGHBOR = { h: 23, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN, long: 1 },
  POSTBOX = { trip: null },
  mailbox = drawing(12, 20, 5, 18, (p) => {
    p.box(0, -12, 2, 1, K.BROWN, 4);
    p.box(-4, -17, 6, -11, K.GREY, 6);
    p.box(5, -19, 6, -14, K.RED, 6);
  });
afoot((t) => {
  const way = () => wayTo([402, 264], [486, 335]),
    plan = (POSTBOX.trip ||= ((w) =>
      errand([
        { at: [402, 264], secs: 5 },
        { way: w },
        { at: [486, 335], secs: 4, d: 1 },
        { way: w, from: 1, to: 0 },
      ]))(way())),
    now = plan.now(mod(t, plan.secs));
  return [{ ...now, who: NEIGHBOR, name: 'neighbor', tall: 23 }];
});
onto('lawn', (t, L) => place(mailbox, 496 - L, 336 + oy, 1, L));
talks({
  neighbor: ['STILL NO MAIL. ONLY GRADIENTS.', 'I TAKE THE SHORTEST PATH. ROUND THE ROCK.'],
});

/* ---------- a gag: two clicks on the scarecrow ---------- */
const scarecrow = sheet(28, 34, 14, 31, (p, up) => {
  p.box(-1, -14, 1, 1, K.BROWN, 4);
  p.line(-10, -18 - up * 3, 10, -18 - up * 3, K.BROWN, 5);
  p.box(-5, -20, 6, -9, K.DENIM, 4);
  p.ell(0.5, -24, 4, 4, K.GOLD, 5);
  p.box(-5, -28, 7, -27, K.TAN, 3);
  p.box(-2, -31, 4, -28, K.TAN, 4);
  p.put(-1, -24, K.INK, 1);
  p.put(2, -24, K.INK, 1);
});
const AWAKE = act(9); // It is awake for nine seconds.
onto('lawn', (t, L) =>
  inWorld(
    'scarecrow',
    t,
    () => {
      const x = 620 - L,
        y = 268 + oy,
        a = t - AWAKE.at,
        on = during(a, AWAKE.stay, 1, 2); // on: rises from 0 to 1 and returns to 0.
      place(scarecrow(playing(AWAKE, t) && (t * 4) & 1 ? 1 : 0), x, y, 1, L);
      zoneAt('scarecrow', x, y, 11, 30, 1);
      if (on) groundedAt(y, () => halo(x, y - 24, 16, 14, WARMTH, 9 * on, y)); // It glows and lights its surroundings.
    },
    620 - L,
    268 + oy,
  ),
);
gag('scarecrow', {
  colour: 'orange',
  title: 'STRAW MAN',
  about: 'The scarecrow wakes up and makes an argument.',
  where: ['lawn'],
  clicks: 2,
  hint: `${TAP} THE SCARECROW TWICE.`,
  on: AWAKE,
  during: 'I AM NOT FINISHED.',
  before: ['...'],
  start({ n }) {
    AWAKE.at = clock;
    play([
      [n, 'I AM OUTSTANDING IN MY FIELD.', 0.3],
      ['farmer', 'IT TALKS?', 3],
      [n, 'I WAS TRAINED ON CROWS.', 5],
    ]);
  },
});

/* ---------- a vehicle that stops after a click ---------- */
const MILK = {
    wait: 12,
    speed: 70,
    body: 66,
    art: portrait(78, 34, (p) => truck(p, 78, WHITE)),
    name: 'milk',
    tall: 26,
  },
  MILKSTOP = stops(7);
drives(MILK);
clicks({
  milk({ n }) {
    if (!isOn(MILKSTOP)) parkAt(MILKSTOP, inView(W * 0.4));
    takeTurns(n, ['FRESH MILK! LOW LATENCY!', 'WHOLE, SKIMMED OR QUANTIZED?'], 0.6);
  },
});

/* ---------- paints one frame, back to front ---------- */
CLOUDS.push(
  { w: 140, h: 34, base: 92, x: 300, v: 0.6, seed: 5 },
  { w: 100, h: 26, base: 64, x: 620, v: 0.9, seed: 23 },
);
const SKY = Uint32Array.from({ length: 24 }, (_, i) =>
  pack(mix(rgb(0x5f8fc4), rgb(0xffdcb0), i / 23)),
);
fadesAtNight('sky', SKY, midnight);
const EVENING = shader(
  `uniform sampler2D INKS; uniform float END; void main() { paint(texelFetch(INKS, ivec2(clamp(int(float(P.y) / END * 23. + bay(P.x, P.y) - .5), 0, 23), 0), 0).rgb, 1.); }`,
); // A shader for this scene: the sky fades from blue to peach.
function paintFar(t, { L, M, midShift }) {
  wash(EVENING, { INKS: liveInks(SKY), END: HILLS + oy }, [0, 0, W, HILLS + oy]);
  nightSky(t, L);
  const [sx, sy] = SCENE.sun();
  if (NIGHT.level < 0.9) {
    sheen(sx - L, sy + oy, 60, 50, WARMTH, 9 * (1 - NIGHT.level));
    oval(sx - L, sy + oy, 9.3, 9.3, pack([255, 244, 200]));
    zoneAt('sun', sx - L, sy + oy, 12, 12, 12);
  }
  drawClouds(t, L);
  layer(land, midShift, t);
  lamps(t, M);
}
// Everything that stands or moves here. The order of the calls doesn't matter, because the engine sorts them from far to near.
const paintNear = (t, view) => inDepth(() => outside(t, view));
// apart: each is a separate thing. Without it, something without a position of its own would get that of its neighbour.
function outside(t, { M, N, midShift }) {
  LIGHTS.forEach(([x0, y0, x1, y1], i) => spotAt('window' + i, M, x0, y0, x1, y1));
  apart(
    () => doors(t, M),
    () => drawOnto('lawn', t, M),
    () => walkers(0, t, M),
    ...TREES.map((T) => () => drawTree(T, midShift, t)),
    () => passing(t, M),
    () => fireflies(t, N),
  );
}

/* ---------- the reactions to clicks ---------- */
const DUSK_AND_DAWN = () => turnNight(!NIGHT.on);
clicks({
  sun: DUSK_AND_DAWN,
  moon: DUSK_AND_DAWN,
  leaves: lines('RUSTLE.', 'RANDOM FOREST, ONE OF ONE.'),
  farmer: speak,
  person: speak,
  dog: dearly('WOOF!'),
  car: lines('HONK!', 'BEEP BEEP!'),
  door: ({ i }) => answer(i),
  cloud: ({ n }) =>
    takeTurns(n, ["I AM MOSTLY OTHER PEOPLE'S COMPUTERS.", 'CHANCE OF RAIN: SAMPLED.']),
});
hintAt('sun', 1, `${TAP} THE SUN. SEE WHAT HAPPENS.`);
CHEERS.push(['farmer', 0.4]);
