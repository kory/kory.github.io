/* ---------- the delivery of one graphics card: two black cars, an armoured truck, two men in sunglasses, a velvet cushion, and a leather jacket ---------- */
const COURIERLIGHT = fixture({ power: POWER.BATTERY, light: [40, 0.5] });
const DELIVERY = stops(18),
  PARCEL = { x: 0, home: 0, at: -99 },
  CHIP = pack([122, 255, 132]),
  HANDOVER = 8.4,
  PLUGGED = 20.6;
const escort = portrait(92, 36, (p) => suburban(p, 88, DARK)),
  armoured = drawing(112, 58, 4, 50, (p) => {
    // boxy, riveted, and far too big for what's in it
    p.poly(
      [
        [0, -8],
        [0, -20],
        [4, -23],
        [10, -36],
        [26, -36],
        [26, -8],
      ],
      K.GREY,
      (x, y) => 2.6 - (y + 20) * 0.03,
    );
    p.poly(
      [
        [6, -24],
        [11, -34],
        [16, -34],
        [16, -24],
      ],
      K.INK,
      2,
    );
    p.box(18, -34, 25, -24, K.INK, 2);
    p.line(8, -26, 13, -33, K.SNOW, 4);
    p.box(17, -36, 18, -8, K.INK, 1);
    p.box(20, -20, 23, -19, K.SNOW, 5);
    p.box(-1, -16, 2, -12, K.GLOW, 7);
    p.box(-2, -10, 28, -6, K.INK, 2);
    p.box(27, -44, 104, -8, K.GREY, (x, y) => 2.2 - (y + 30) * 0.02);
    p.box(27, -45, 104, -43, K.GREY, 5);
    p.box(27, -11, 104, -10, K.MOSS, 7);
    p.box(27, -8, 104, -5, K.INK, 1.4);
    for (let x = 29; x < 104; x += 5) {
      p.put(x, -41, K.SNOW, 5);
      p.put(x, -9, K.SNOW, 4);
    }
    p.box(98, -40, 99, -16, K.INK, 1);
    p.box(102, -38, 104, -18, K.INK, 2);
    centred('HANDLE WITH VRAM', 62.5, -18, (u, v) => p.put(u, v, K.MOSS, 7));
    p.box(103, -18, 105, -14, K.RED, 5);
    tyres(p, [15, 78, 92], -5.4, 6, null, [3.2, K.GREY, 4], [K.INK, 1.6]);
  });
// The jacket is shiny, and he wears glasses.
const leatherJacket = (p, { H, hip, sh, hx, hy }) => {
  const x = sh[0],
    y = sh[1];
  p.line(x + H * 0.06, y + 1, x + H * 0.04, hip - 1, K.SNOW, 5);
  p.line(x - H * 0.06, y + 2, x - H * 0.08, hip - 2, K.GREY, 4.4);
  p.line(x + H * 0.02, y, x, hip, K.GREY, 3);
  p.box(x - 2, y - 1, x + H * 0.1, y + 1, K.INK, 3.4);
  p.put(x + H * 0.08, y - 1, K.SNOW, 6);
  p.box(-H * 0.09, hip - 1, H * 0.09, hip, K.GREY, 3.4);
  p.put(hx + H * 0.045, hy + H * 0.012, K.INK, 1);
  p.put(hx + H * 0.01, hy + H * 0.012, K.INK, 5);
};
const agent = (hair) => ({
    h: 28,
    top: K.INK,
    leg: K.INK,
    skin: hair === K.BLOND ? K.SKINA : K.SKINC,
    hair,
    shades: 1,
  }),
  AGENTS = [agent(K.INK), agent(K.BLOND)],
  COURIER = [28, 31, 36].map((h) => ({
    h,
    top: K.INK,
    leg: K.INK,
    skin: K.SKINE,
    hair: K.GREY,
    silver: 1,
    wears: leatherJacket,
    slim: 1.2,
    push: 1,
  })); // The boss brings it himself. There are three sizes, because he comes closer.
const NVIDIA = ((dots) =>
    drawing(
      Math.max(...dots.map((d) => d[0])) + 1,
      Math.max(...dots.map((d) => d[1])) + 1,
      0,
      0,
      (p) => {
        const dot = logo(0, p.w, (x, y) => {
          p.d[y * p.w + x] = 1;
        });
        for (const [x, y] of dots) dot(x, y);
      },
    ))(
    pattern([
      '......###########',
      '......###########',
      '...###.....######',
      '.##...####...####',
      '##..##....##..###',
      '#..#..###..##..##',
      '##..#.###.##..###',
      '.##..####....####',
      '...##.......#####',
      '......###########',
      '......###########',
    ]),
  ),
  LOGO = pack([118, 200, 20]);
const founder = sheet(32, 46, 13, 42, (p, f) => {
  // His face from the front. f: 0 holds out the card, 1 has free hands, 2 blinks.
  const J = K.INK;
  for (const k of [-1, 1]) {
    p.tube(k * 2, -14, k * 2.3, -2, 2, 1.7, J, k < 0 ? 2.6 : 1.8);
    p.box(k * 2.4 - 2, -2, k * 2.4 + 2, 0, J, 1);
  }
  p.tube(-3.8, -23, -5.8, -18.4, 1.9, 1.6, J, 3);
  p.tube(-5.8, -18.4, f ? -4.8 : -2, f ? -14.4 : -16.4, 1.5, 1.3, J, 2.6);
  p.ell(f ? -4.6 : -0.6, f ? -13.2 : -16.2, 1.3, 1.3, K.SKINE, 5.4);
  p.poly(
    [
      [-5, -24],
      [5, -24],
      [4.8, -13],
      [-4.8, -13],
    ],
    J,
    2.4,
  );
  p.poly(
    [
      [-1.6, -24],
      [2, -24],
      [0.4, -18],
    ],
    J,
    0.4,
  );
  p.box(-1, -26, 2, -23, K.SKINE, 4);
  p.poly(
    [
      [-4, -25],
      [-1.4, -25],
      [-0.6, -20],
      [-3, -22],
    ],
    J,
    4.4,
  );
  p.poly(
    [
      [4.6, -25],
      [2, -25],
      [1, -20],
      [3.6, -22],
    ],
    J,
    3.8,
  ); // the collar, open over a black shirt
  p.line(0, -19, 0, -13, K.GREY, 5);
  p.line(-4, -20, -3, -17, K.GREY, 2.6);
  p.line(3, -19, 4, -17, K.GREY, 2);
  p.put(-3, -22, K.SNOW, 6);
  p.put(3, -22, K.SNOW, 5);
  p.box(-4, -14, 5, -13, K.GREY, 2.4);
  p.put(-6, -20, K.GREY, 4); // zip and shine
  p.tube(3.8, -23, 6, -18.8, 1.9, 1.6, J, 2.4);
  if (f) {
    p.tube(6, -18.8, 9, -21.6, 1.5, 1.3, J, 3);
    p.ell(9.6, -22.6, 1.4, 1.4, K.SKINE, 6);
  } else {
    p.tube(6, -18.8, 8.4, -16.4, 1.5, 1.3, J, 3);
    p.ell(9.4, -16, 1.3, 1.3, K.SKINE, 5.6);
  }
  const inkBy = {
    d: [K.INK, 5],
    g: [K.GREY, 1],
    s: [K.GREY, 4],
    f: [K.SKINE, 6],
    l: [K.SKINE, 7],
    k: [K.SKINE, 4],
    b: [K.INK, 2],
    r: [K.INK, 7],
    e: f === 2 ? [K.SKINE, 3] : [K.BROWN, 0],
    w: [K.SNOW, 7],
  }; // the face, dot by dot
  [
    '...gsggs...',
    '..gsgsgsgg.',
    '.dgsggsggsd',
    '.dggdgdggdd',
    '.dgffffffgd',
    '.dffffffffd',
    '.frrrffrrrf',
    'kflelrrlelf',
    'kfgggffgggk',
    '.ffffkkffff',
    '.ffwwwwwwf.',
    '..ffffffff.',
    '...kffffk..',
  ].forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (inkBy[c]) p.put(x - 5, y - 38, ...inkBy[c]);
    }),
  );
});
function parcel(x, y, strong) {
  // five dots wide. It hums
  const n = NIGHT.level;
  halo(
    x,
    y - 2,
    15 + 8 * strong,
    12 + 6 * strong,
    CHIP,
    4 + 5 * strong + 3 * n + Math.sin(clock * 3),
  );
  fill(x - 3, x + 3, y - 5, y, ink(K.INK, 2));
  for (const u of [-2, 1]) fill(x + u, x + u + 1, y - 4, y - 1, CHIP);
  fill(x - 1, x + 1, y - 5, y - 4, CHIP);
}
// If it was sent for, it stops by itself.
const guarded = driveBy('gputruck', 31),
  hauled = driveBy('gputruck', 45, [104, -16]);
// A small flag on each side of the hood, as on a president's car. It streams backwards and ripples. K.x: the position of the ripples.
const FENDERFLAG = brush(`
  if (AT.x == 0) { int v = AT.y == 0 ? ${dye(K.GOLD, 6)} : ${dye(K.GREY, 6)}; solid(ink(v), v); return; } int u = AT.x - 1, r = AT.y - 1 - int(floor(sin(K.x - float(u) * .8) * min(.9, float(u) * .2) + .5)); if (r < 0 || r > 5) discard;
  int v = u < 3 && r < 3 ? ${dye(K.DENIM, 3)} : (r & 1) == 1 ? ${dye(K.SNOW, 7)} : ${dye(K.RED, 5)}; solid(ink(v), v);`);
const fenderFlag = (x, y, seed) =>
  FENDERFLAG(x, y - 11, 8, 11, { row: LUT, k: [(clock * 7 + seed) % TURN, 0, 0, 0] });
const ESCORTED = [0, 226]; // The positions of the two black cars in the convoy. The truck is between them.
function convoy(x, y, bump, L) {
  PARCEL.x = x + L;
  zone('gputruck', x, y - 40, x + ESCORTED[1] + 88, y);
  const a = clock - DELIVERY.at,
    blink = (clock * 1.4) & 1;
  for (const at of ESCORTED) {
    guarded(escort, x + at, y, bump, L);
    fenderFlag(x + at + 11, y - 21 + bump, at + 2);
    fenderFlag(x + at + 2, y - 19 + bump, at);
  }
  hauled(armoured, x + 96, y, -bump, L);
  tailDoor(x + 200, y, 43, during(a - 0.8, 17, 0.5));
  for (const [k, at] of ESCORTED.entries()) {
    const u = at + 34;
    const c = blink ^ k ? CHIP : BEAM;
    dots(
      x + u,
      y - 32 + bump,
      [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      c,
    );
    sheen(x + u + 1, y - 32, 8, 6, c, 5 + 4 * NIGHT.level);
  }
  stencil(NVIDIA, x + 150, y - 37 - bump, LOGO);
  words('NVIDIA', x + 147, y - 25 - bump, NIGHT.level ? pack([236, 244, 236]) : ink(K.SNOW, 7));
  if (NIGHT.level) halo(x + 158, y - 31, 24, 14, LOGO, 5 * NIGHT.level);
}
// The three of them walk to the path and back.
afoot((t) =>
  rampDown(
    DELIVERY.planned === DELIVERY.at && DELIVERY.ways[0],
    during(stoodFor(DELIVERY, t), 16.5, 0.5),
  ),
);
const ERRANDS = [
  [AGENTS[0], 0, 486, 367, 1],
  [null, 0.4, 447, 393, 1],
  [AGENTS[1], 0.8, 498, 365, 1],
];
afoot((t) => {
  const a = t - DELIVERY.at;
  if (a < BRAKE || a > DELIVERY.stay - 0.6) return [];
  const x0 = PARCEL.x;
  if (DELIVERY.planned !== DELIVERY.at) {
    DELIVERY.planned = DELIVERY.at;
    DELIVERY.ways = ERRANDS.map(([, , ex, ey]) =>
      wayTo([x0 + 200 + INCLINE, 326], [ex, ey], {
        more: [groundOf(x0, 199), [x0 + 227, 326, x0 + 315, 336]],
        wide: 4,
        out: [x0 + 170, 326],
        high: 9,
      }),
    );
  } // They come out between the last two vehicles.
  return ERRANDS.flatMap(([who, late, , , look], i) => {
    const way = DELIVERY.ways[i],
      at = thereAndBack(way, a, { sets: 1.8 + late, home: 13 + late * 0.5, speed: way.long / 3.6 });
    if (!at) return [];
    const { x, y } = at,
      o = who || COURIER[Math.max(1, stageOf(y)) - 1],
      stands = !!at.there;
    const d = stands ? (i === 1 ? look : look * (Math.sin(t * 1.1 + i * 2) > -0.3 ? 1 : -1)) : at.d,
      p = !stands
        ? striding(o, at.walked)
        : i === 1
          ? founder(t % 3.7 < 0.16 ? 2 : a < HANDOVER ? 0 : 1)
          : pose(o, -1, person);
    return {
      x,
      y,
      p,
      d,
      name: i === 1 ? 'courier' : 'agent' + i,
      tall: o.h,
      then(X, Y, d) {
        if (i !== 1) return;
        COURIERLIGHT.shine(X, Y - 13, Y + 6);
        if (a >= HANDOVER) return;
        const hx = stands ? X + 7 : X + d * p.hand[0] + d * 2,
          hy = stands ? Y - 18 : Y + p.hand[1];
        for (const v of [0, 1, 2]) fill(hx - 4, hx + 5, hy + v, hy + v + 1, ink(K.RED, 5 - v));
        put(hx - 4, hy + 3, ink(K.GOLD, 7));
        put(hx + 4, hy + 3, ink(K.GOLD, 7));
        parcel(hx, hy, 0);
      },
    };
  });
});
function collection(t, L) {
  // The cards stay at his feet from then on, and the dog runs past in front of them.
  const a = t - DELIVERY.at,
    y = 391 + oy;
  if (a >= 14.4 && a < 60 && PARCEL.at !== DELIVERY.at) {
    PARCEL.at = DELIVERY.at;
    PARCEL.home++;
  }
  onlyToday(t, () => {
    for (let i = 0; i < Math.min(4, PARCEL.home); i++) parcel(482 + i * 7 - L, y - 1 + (i & 1), 0);
  });
}
function myPrecious(t, L) {
  // The new card floats over and is held up to the light.
  const a = t - DELIVERY.at,
    x = 470 - L,
    y = 391 + oy;
  if (a < HANDOVER || a >= 14.4) return;
  groundedAt(y + 4, () => {
    // in front of whoever is holding it
    const over = smooth(0, 1, a - HANDOVER),
      down = smooth(13.4, 14.4, a),
      up = over * (1 - down);
    parcel(
      lerp(lerp(461, 470, over), 482 + Math.min(3, PARCEL.home) * 7, down) - L,
      y - lerp(18, 19, over) * (1 - down) - 1 - Math.sin(t * 2) * up,
      up,
    );
    if (up > 0.5)
      for (let i = 0; i < 9; i++) {
        const r = (i / 9) * TURN + t * 0.35;
        streak(
          x + Math.cos(r) * 9,
          y - 22 + Math.sin(r) * 9,
          x + Math.cos(r) * 25,
          y - 22 + Math.sin(r) * 25,
          CHIP,
          4.6 * up,
          0,
        );
      }
  });
}
const DIMMED = shader(
  `uniform sampler2D PICTURE; uniform vec2 FROM; uniform float CALM; void main() { vec2 d = vec2(P) - FROM; float far = clamp((length(d * vec2(1, 1.1)) - 24.) / 46., 0., 1.), k = 1. - CALM * far; if (k > .992) discard; retouch(texelFetch(PICTURE, P, 0).rgb * vec3(k, k, min(1., k + .055))); }`,
);
function dimming(t, L) {
  // The surroundings slowly become quiet and dark while he holds it.
  const a = t - DELIVERY.at,
    calm = a > 0 && a < 16 ? during(a - 7, 7.2, 1.2, 1.4) * 0.6 : 0;
  if (calm < 0.01) return;
  const x0 = 461 - L,
    y0 = 372 + oy - NARROW;
  wash(DIMMED, { FROM: [x0, y0], CALM: calm });
}
const receiving = (t) => t - DELIVERY.at > 2 && t - DELIVERY.at < 16; // He has no time for the dog now.
// It only comes when it is sent for.
const CONVOY = { oneWay: true, wait: 18, speed: 58, draw: convoy, long: 319 };
onto('path', collection);
onto('hands', myPrecious);
onto('light', dimming);
gag('kory', {
  colour: [104, 160, 0],
  where: ['road', 'garden'],
  hint: `${TAP} THAT GUY 3 TIMES. HE NEEDS A GPU.`,
  clicks: 3,
  before: [speak],
  busy: speak,
  on: () =>
    sentFor(CONVOY) ||
    clock < DELIVERY.at + Math.max(DELIVERY.stay, PLUGGED + 5) ||
    clock < MELT.at + MELT.stay,
  during(e) {
    if (stillToCome(CONVOY)) say('TRACKING SAYS: ANY SECOND NOW.', e.n);
    else if (!playing(DELIVERY)) speak(e);
  },
  start({ n }) {
    summon(CONVOY, () => CLICK.gputruck({ n: 'gputruck' }));
    say(PARCEL.home ? 'ONE MORE GPU. FOR THE KIDS.' : 'OK, FINE. I ORDERED A GPU.', n);
    hush();
  },
});
gag('gputruck', {
  colour: [104, 160, 0],
  title: 'THE MORE YOU BUY',
  about: 'Kory orders a graphics card, and it arrives with a motorcade.',
  clue: `${TAP} THE GUY ON THE GARDEN PATH 3 TIMES. HE NEEDS A GPU.`,
  kinds: {
    dark: [
      'LIGHTS OUT',
      'He plugs it in, and the transformer blows. The whole street is dark until City Light has fixed it.',
      'THE FIRST GPU IS HARD ON THE POWER GRID.',
    ],
    hot: [
      'THERMAL THROTTLED SALMON',
      'Two of them get so hot that the snow melts off the mountains, and the fishmonger grills salmon on them.',
      'ONE GPU IS NEVER ENOUGH. MAKE HIM ORDER ANOTHER.',
    ],
  },
  kind: () => (DELIVERY.hot ? 'hot' : 'dark'),
  where: ['road', 'garden'],
  rides: CONVOY,
  on: DELIVERY,
  during: 'NOTHING TO SEE HERE. 24 GB OF NOTHING.',
  start({ n }) {
    const you = zoneOf('kory'),
      wait = pullUp(DELIVERY, inView(you ? middle(you) - 184 : 40));
    if (wait === null) return false;
    const first = (DELIVERY.first = !DELIVERY.first),
      hot = (DELIVERY.hot = PARCEL.home % 2 === 1);
    say('MAKE WAY! GPU COMING THROUGH!', n);
    play(
      [
        ['pup', 'WOOF! WOOF! WOOF!', 0.4],
        ['agent0', 'SECTOR CLEAR.', 1.7],
        ['pup', 'IS IT FOR ME? IS IT FOR ME?', 3.7],
        [
          'agent0',
          hiding(4.2, 3.4)
            ? 'RAIN NOT CLEAR. REPEAT: RAIN NOT CLEAR.'
            : 'DOG NOT CLEAR. REPEAT: DOG NOT CLEAR.',
          8,
        ],
        ['pup', 'WOOF! WOOF!', 12.6],
        [
          'courier',
          first ? 'THE MORE YOU BUY, THE MORE YOU SAVE.' : 'BACK SO SOON? THE MORE YOU BUY...',
          5.8,
        ],
        ['kory', first ? 'ONLY 14 MONTHS LATE. IT IS BEAUTIFUL.' : 'THIS ONE IS FOR WORK.', 10.6],
        ['agent2', 'THE PACKAGE IS HOME. MOVE OUT.', 14.4],
        ['kory', 'OK. PLUGGING IT IN...', 18.4],
        ...(hot
          ? []
          : [
              [kidsVoice(), 'DAAAD! THE LIGHTS!', PLUGGED + 1.2],
              ['kory', 'WORTH IT.', PLUGGED + 4.2],
            ]),
      ],
      wait,
    );
    if (hot) tooMany(wait + PLUGGED); // The first card causes a power failure, and the second one melts the snow.
  },
});
clicks({
  courier: lines(
    'THE MORE YOU BUY, THE MORE YOU SAVE.',
    'IT JUST WORKS.',
    'YES. ALWAYS THIS JACKET.',
  ),
  agent: lines('...', 'I WAS NEVER HERE.', 'STEP AWAY FROM THE TENSOR CORES.'),
});
