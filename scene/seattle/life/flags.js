/* ---------- flags on two porches, which move with the wind, and an eagle who likes both ---------- */
const FLAGS = [
  { x: 247, y: 233 },
  { x: 82, y: 234 },
];
// Each dot of the screen is traced back to its place on the flag, so the stripes are never torn. K: the time, the strength of the movement, and how far the flag hangs down.
// Every column of the cloth moves with the wave. The remainder between two dots is stored with it (SLIDE, engine/gpu.js), which makes the movement smooth.
const cloth = (m, q) =>
  `solid(ink(${dye(m)} + clamp(int(floor(${q.toFixed(1)} + ripple * .7 + .5)), 0, 7)), 0);`;
const waves_ = (long, fast, hang, high) =>
  `float px = float(AT.x) - 6., ripple = sin(px * ${long} - K.x * ${fast}), lift = px * ${hang} * K.z + ripple * max(0., px) * ${high} * K.y + SLIDE.y; SLIDE.y = fract(lift); int v = AT.y - 5 - int(floor(lift)), u = AT.x - 6 + int(nearest(float(v) * .45));`;
const STARSANDSTRIPES =
    brush(`                      // by the book: thirteen stripes, red at the top and red at the bottom; the blue as deep as seven of them and two fifths as long as the flag; stars in staggered rows
  ${waves_('.34', '4.2', '.07', '.055')} if (v < 0 || v > 12 || u < 0 || u > 23) discard;
  if (u < 10 && v < 7) { if (v > 0 && v < 6 && u > 0 && u < 9 && (AT.x + v & 1) == 0) ${cloth(K.SNOW, 7)} else ${cloth(K.DENIM, 1)} } else if ((v & 1) == 1) ${cloth(K.SNOW, 6)} else ${cloth(K.RED, 4)}`),
  TWELVES =
    brush(`                                   // navy and green, for the twelves. The number is part of the cloth, only upright, so it can always be read
  const int TWELVE[5] = int[5](38, 67, 34, 36, 119); ${waves_('.38', '4.2', '.08', '.07')} if (v < 0 || v > 9 || u < 0 || u > 17) discard;
  int c = AT.x - 9, r = v - 2; if (c >= 0 && c < 7 && r >= 0 && r < 5 && (TWELVE[r] >> (6 - c) & 1) == 1) ${cloth(K.SNOW, 7)} else if (v == 0 || v == 9) ${cloth(K.MOSS, 7)} else ${cloth(K.DENIM, 1)}`);
function flags(t, L) {
  FLAGS.forEach((o, i) => {
    const flies = () => inBeat(o.x, () => flag(o, i, t, L));
    if (i) inWorld('twelves', t, flies);
    else flies();
  });
}
// A storm tears off one flag and then the other. When it is calm again, new ones appear.
const TORN = 1.3,
  FAREWELLS = ['FREEDOM!', 'GOING LONG!'];
function flag(o, i, t, L) {
  const homeless = !i && DOORS[OLDHOUSE.door].gone;
  if (homeless && o.off === undefined) o.off = t; // The flag hangs on that house, so it disappears with it.
  const { x, y } = o,
    X = x - L,
    Y = y + oy,
    cloth = i ? TWELVES : STARSANDSTRIPES,
    [wide, high] = i ? [27, 21] : [31, 25];
  if (o.off === undefined && WIND.speed > TORN + i * 0.1 && wind(x, t) > 2.2) {
    o.off = t;
    if (onScreen(X, 0) && !showtime()) say(FAREWELLS[i], 'flag' + i);
  }
  if (!homeless && o.off !== undefined && WIND.speed < 0.3) {
    o.off = undefined;
    o.up = t;
  }
  const a = t - o.off,
    u = X + 3 + a * 34 + a * a * 40,
    v = Y - 22 - a * 30 + Math.sin(a * 4) * 5;
  if (!homeless && a > 0.6 && a < 2 && onScreen(u, 0)) FLAGS.seen = t;
  if (a >= 0 && u < W + 40) {
    groundedAt(300 + oy, () =>
      cloth(u, v, wide, high, {
        row: LUT,
        k: [airTime(t) * 1.6, 3, -0.6 + Math.sin(a * 5) * 0.8, 0],
      }),
    );
    zone('flag' + i, u, v, u + wide, v + high);
  }
  if (homeless || !onScreen(X + 12, 20)) return;
  const cheer = ago('flag' + i) < 2 ? 2 : 1,
    up = 1 - smooth(0, 1.6, t - (o.up ?? -99));
  streak(X, Y, X + 9, Y - 18, ink(K.TAN, 3));
  put(X + 9, Y - 18, ink(K.TAN, 7)); // the pole, leaning out from the porch
  if (o.off !== undefined) return;
  groundedAt(246 + oy, () =>
    cloth(X + 3 - up * 6, Y - 22 + up * 13, wide, high, {
      row: LUT,
      k: [...flagInWind(x, t, cheer), 0],
    }),
  );
  zone('flag' + i, X, Y - 19, X + (i ? 25 : 33), Y - 1);
}

const saluting = (t) => t - SALUTE.at >= 0.5 && t - SALUTE.at < 5.5,
  SALUTE = { at: -99 }; // Everybody who reacts to the flag.
const EAGLE = { side: 0, at: -99, next: 11, tops: null },
  FLIGHT_TIME = 8,
  eagleDrawn = sheet(40, 34, 20, 24, (p, f) => {
    // The eagle faces right. 0 to 3: the wings move. 4: perched. 5: perched and shouting. 6: saluting.
    if (f < 4) {
      const w = [-11, -5, 7, -4][f];
      p.tube(-1, -5, -6, -5 + w * 0.7, 2.2, 1.7, K.BROWN, 2.6);
      p.tube(-6, -5 + w * 0.7, -9, -5 + w * 1.05, 1.6, 0.8, K.INK, 4); // the far wing
      p.poly(
        [
          [-7, -6],
          [-13, -7],
          [-13, -3],
          [-7, -4],
        ],
        K.SNOW,
        6,
      );
      p.ell(-1, -5, 7, 2.9, K.BROWN, 4);
      p.ell(6.4, -6.2, 2.8, 2.3, K.SNOW, 6.6);
      p.box(9, -7, 12, -5, K.GOLD, 6);
      p.put(11, -5, K.GOLD, 5);
      p.put(7, -7, K.INK, 0);
      p.box(-1, -3, 2, -2, K.GOLD, 5);
      p.tube(1.5, -6, -1, -6 + w * 0.8, 2.8, 2.3, K.BROWN, 5.4);
      p.tube(-1, -6 + w * 0.8, -4, -6 + w * 1.25, 2.2, 1, K.BROWN, 3);
      return;
    }
    const up = f === 5 ? 1 : 0;
    p.poly(
      [
        [-5, -3],
        [-2, -4],
        [-4, 3],
        [-7, 2],
      ],
      K.SNOW,
      6,
    );
    p.tube(-2, -4, 1, -10, 3.2, 3.4, K.BROWN, 4);
    p.tube(-3, -9, -5, -2, 2, 1.2, K.BROWN, 2.4);
    for (const x of [0, 2]) p.box(x, -2, x + 1, 0, K.GOLD, 5);
    p.ell(2.2, -13.6 - up, 2.9, 2.7, K.SNOW, 6.6);
    p.ell(1.4, -11.4, 2.8, 1.6, K.SNOW, 5.6);
    p.put(3, -14 - up, K.INK, 0);
    p.put(2, -15 - up, K.SNOW, 4);
    p.put(3, -15 - up, K.SNOW, 4);
    p.box(5, -14 - up, 8, -13 - up, K.GOLD, 6);
    p.put(7, -13 - up, K.GOLD, 5);
    if (up) {
      p.box(5, -12, 7, -11, K.GOLD, 5);
      p.put(5, -13, K.RED, 4);
    }
    if (f === 6) {
      p.tube(-1, -9, 7, -9.4, 2, 1.7, K.BROWN, 5.4);
      p.tube(7, -9.4, 4.6, -15.4, 1.6, 1, K.BROWN, 6);
      p.tube(4.6, -15.4, 3, -16.2, 0.9, 0.7, K.BROWN, 3);
    } // one wing to the brow
  });
const eagleAlive = living('eagle'),
  eagleArt = (f) => (f > 3 ? eagleAlive(eagleDrawn(f)) : eagleDrawn(f));
function eagle(now, L) {
  // From the top of one large evergreen to the other, and back.
  const treetop = (x) => {
    let best = TALL,
      at = x;
    for (let u = x - 14; u < x + 15; u++)
      for (let y = 90; y < 220; y++)
        if (mid.is(u, y, FIR)) {
          if (y < best) {
            best = y;
            at = u;
          }
          break;
        }
    return [at, best + 2];
  };
  const e = EAGLE,
    t = landed('eagle', now, (t) => t >= e.at && t - e.at < FLIGHT_TIME);
  e.tops ||= [treetop(139), treetop(499)];
  if (t < e.at) {
    e.at = -99;
    e.next = t + 11;
  }
  if (t > e.next && clock > backBy('eagle')) {
    e.at = t;
    e.next = t + FLIGHT_TIME + 15;
    e.side ^= 1;
  }
  const k = clamp((t - e.at) / FLIGHT_TIME),
    q = smooth(0, 1, k),
    [x0, y0] = e.tops[e.side ^ 1],
    [x1, y1] = e.tops[e.side],
    d = (e.side ? 1 : -1) * (k < 1 ? 1 : -1),
    shout = ago('eagle') < 1.6;
  const off = hiding(1.2, 4),
    trip = tripOf('eagle'),
    up = trip
      ? smooth(trip.from, trip.from + 1.8, clock) * (1 - smooth(trip.back - 2.4, trip.back, clock))
      : 0,
    dir = off ? (HOMETIME.rain ? 1 : -1) : d,
    X = lerp(x0, x1, q) - L + off * off * W + (k === 1 && !off ? bentBy(x1 - X0, y1, t) : 0),
    Y =
      lerp(y0, y1, q) -
      arch(k) * 12 +
      oy +
      (k < 1 ? Math.sin(t * 2) : 0) -
      Math.sin((off * TURN) / 4) * 60 -
      up * (Math.max(y0, y1) + oy + 40);
  if (off === 1 || up === 1 || !onScreen(X, 20)) return;
  const flapping = k < 0.3 || k > 0.82 || t % 3 < 1;
  groundedAt(210 + oy, () =>
    cast(
      eagleArt(
        off || up
          ? (t * 6) & 3
          : k < 1
            ? flapping
              ? (t * 7) & 3
              : 3
            : saluting(t) && !(shout && (t * 3) & 1)
              ? 6
              : shout
                ? 5
                : 4,
      ),
      X,
      Y,
      dir,
    ),
  );
  zoneAt('eagle', X, Y, k < 1 ? 13 : 8, 17, 3);
}
hintAt('eagle', 1, 'IS THAT A BALD EAGLE?');
clicks({
  eagle({ n, cx, z }) {
    say('GO HAWKS!', n);
    say('GO HAWKS!', 'picnic', 1.5);
    glitter(cx, z);
    if (clock - EAGLE.at > FLIGHT_TIME) EAGLE.next = clock + 1.5;
  },
});
// The other flag is in gags/seahawks.js.
const ROCKETS = act(7);
gag('flag0', {
  ends() {
    ROCKETS.at = -99;
  }, // Fireworks that are already in the air still explode.
  colour: 'red',
  title: 'FREEDOM UNITS',
  about: 'You clicked the flag until there were fireworks.',
  dry: true,
  on: ROCKETS,
  during: 'LOOK UP!',
  hint: `FEELING PATRIOTIC? ${TAP} THE FLAG 3 TIMES.`,
  hinted: { name: 'flag0' },
  clicks: 3,
  where: ['sky'],
  always() {
    SALUTE.at = clock;
    hush();
  },
  before: [
    [
      'MURICA!!!',
      'WHAT THE HECK IS A KILOMETER?',
      'CELSIUS? SORRY, I ONLY SPEAK FREEDOM UNITS.',
      'THESE COLORS DO NOT RUN. THEY RENDER AT 60 FPS.',
      'I MEASURE LATENCY IN BALD EAGLES PER FOOTBALL FIELD.',
      'ONE NATION, UNDER 350 KILOBYTES.',
      'WE HOLD THESE WEIGHTS TO BE SELF EVIDENT.',
      'GIVE ME LIBERTY OR GIVE ME MORE GPUS!',
      'LIFE, LIBERTY, AND THE PURSUIT OF LOWER LOSS.',
      'WE WENT TO THE MOON WITH 4 KILOBYTES OF RAM.',
      'FREE REFILLS ARE A CONSTITUTIONAL RIGHT.',
    ],
  ],
  start({ n, cx, z }) {
    ROCKETS.at = clock;
    say('RAAAAAH! FREEDOM!', n);
    const colours = packed([255, 62, 72], [255, 255, 255], [84, 140, 255]);
    [
      [0.5, -34, 92],
      [1.3, 26, 112],
      [2.1, -8, 78],
      [2.95, 56, 94],
      [3.75, -62, 114],
      [4.55, 4, 104],
    ].forEach(([wait, u, v], n) => {
      flare(
        cx + u,
        [
          [1, 0.22, 0.25],
          [0.85, 0.85, 0.9],
          [0.3, 0.5, 1.1],
        ][n % 3],
        1,
        wait,
      );
      burst(cx + u, z.y0, 1, () => ({
        t0: clock + wait - 0.5,
        vy: -v / 0.5,
        life: 0.5,
        c: colours[1],
        trail: 9,
      }));
      for (const [count, speed, c] of [
        [30, 118, n],
        [18, 66, n + 1],
      ])
        burst(cx + u, z.y0 - v, count, (k, a) => ({
          t0: clock + wait,
          vx: Math.cos(a) * speed * rnd(0.92, 1.08),
          vy: Math.sin(a) * speed * rnd(0.92, 1.08),
          g: 26,
          life: rnd(1.3, 1.8),
          c: colours[c % 3],
          trail: 9,
          drag: 1,
          flash: !k,
        }));
    }); // fireworks, naturally
    if (visible(zoneOf('eagle'))) {
      poked.eagle = clock + 0.9;
      say('SCREEEEEEE!', 'eagle', 0.9);
    }
  },
});
sighting('flags', {
  minor: true,
  title: 'WIND OF CHANGE',
  about: 'The storm tore a flag off its pole.',
  clue: 'FLAGS AND FLOODS DO NOT MIX.',
  on: () => clock - (FLAGS.seen ?? -99) < 1,
});
sighting('salute', {
  minor: true,
  title: 'ATTENTION IS ALL YOU NEED',
  about: 'Everybody stops and salutes the flag.',
  clue: `${TAP} THE AMERICAN FLAG. ONCE.`,
  on: () => saluting(clock),
});
sighting('eagle', {
  minor: true,
  title: 'FULL PRECISION EAGLE',
  about: 'You clicked the bald eagle, and it cheered for the Seahawks.',
  on: () => ago('eagle') < 2,
});
