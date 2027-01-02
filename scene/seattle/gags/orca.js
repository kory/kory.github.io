/* ---------- an orca in the Sound. Its fin appears now and then, and a click makes it jump ---------- */
const ORCA = { at: -99, x: 0, d: -1, left: 0, rests: 14 },
  orcaArt = sheet(46, 46, 23, 23, (p, f) => {
    // f: 0 is almost upright on the way up, 12 is nose down.
    const a = lerp(1.3, -1.25, f / 12),
      at = (u, w) => [-Math.cos(a) * u - Math.sin(a) * w, -Math.sin(a) * u + Math.cos(a) * w],
      tube = (u0, w0, u1, w1, r0, r1, m, q) => p.tube(...at(u0, w0), ...at(u1, w1), r0, r1, m, q),
      spot = (u, w, m, q) => p.put(...at(u, w), m, q); // u: towards the nose. w: towards the belly.
    tube(-12, -0.4, -4, 0, 1.4, 3.6, K.INK, 2);
    tube(-4, 0, 5, 0.2, 3.8, 3.9, K.INK, 2.4);
    tube(5, 0.2, 12, 0.9, 3.8, 1.7, K.INK, 2.4); // tail, body, head
    tube(-12, -0.4, -16, -3.4, 1.3, 0.7, K.INK, 2);
    tube(-12, -0.4, -16, 2.4, 1.3, 0.7, K.INK, 2.6); // the flukes
    tube(0.5, -3, -2.6, -9.5, 1.9, 0.6, K.INK, 1.6);
    tube(3.4, 2.6, 1, 7.6, 1.6, 1, K.INK, 1.4); // the tall fin, and a flipper
    tube(-5, 2.6, 4, 2.9, 0.9, 1.4, K.SNOW, 6.8);
    tube(4, 2.9, 11.4, 2, 1.4, 0.8, K.SNOW, 6.8);
    tube(-7, 1.2, -4, 2.4, 0.6, 0.8, K.SNOW, 6.4); // white below, and the patch that sweeps up its side
    tube(6.6, -1.3, 8.8, -1, 0.9, 0.7, K.SNOW, 7);
    spot(10.2, -0.4, K.GREY, 6);
    tube(-4.6, -2.6, -1.6, -3, 0.7, 0.6, K.GREY, 4); // behind the eye, the eye, and the saddle
  });
// left: the seconds until it swims away. It stays at least ENJOYS seconds after every click. rests: when it comes back.
// pool: a stretch of open water between two roofs that is wide enough for the whole orca. It swims back and forth there and never disappears behind a roof. d: the direction.
const LINGER_S = 24,
  ENJOYS = 12,
  LEAPS_ = 2.7,
  FAR_ = 16;
let POOL = null;
const pool = () =>
  (POOL ||= (([a, b]) => [a + 13, b - 13])(
    openStretch(
      340,
      [10, 14, 18].map((v) => HORIZON + v),
    ),
  ));
function orca(t, L, wtop) {
  const o = ORCA,
    a = t - o.at,
    y = wtop + SWIMS_AT,
    dt = tick(o, t);
  if (a < LEAPS_) {
    // It rises, turns over, and dives in nose first. The part under water isn't drawn.
    const k = a / LEAPS_,
      X = o.x + o.d * k * FAR_ - L,
      jumps = (x, j, high) => {
        if (j <= 0 || j >= 1) return;
        const up = arch(j) * (high + 24),
          v = Math.round(y + 24 - up);
        tucked(orcaArt(Math.round(j * 12)), Math.round(x), v, y + 2, -o.d);
        if (up > 20 && j < 0.8)
          stream(
            t,
            16,
            0.7,
            (q, i) =>
              put(
                x - o.d * (4 + cell(i, 92) * 10) + (cell(i, 93) - 0.5) * 8,
                Math.min(y + 1, v + 6 + cell(i, 94) * 10 + q * q * 34),
                ink(WATER, 7),
                (14 * (1 - q) * (1 - j)) | 0,
              ),
            91,
          ); // Water that runs off its body.
      };
    jumps(X, k, 38);
    if (o.pod)
      for (const [u, lag, h] of [
        [13, 0.3, 30],
        [-13, 0.55, 22],
      ])
        jumps(X + u, (a - lag) / 2.1, h);
    for (const [when, u] of [
      [0.1, -o.d * 2],
      [LEAPS_ * 0.84, 0],
    ]) {
      const q = (a - when) / 1.1;
      if (q > 0 && q < 1)
        for (const s of [-1, 1])
          speckle(Math.round(X + u + (s < 0 ? -q * 17 - 6 : q * 17 - 2)), y + 2, 9, ink(WHITE, 7), {
            l: [15 * (1 - q), 12 * (1 - q)],
            seed: 4 + s,
            tick: (t * 6) | 0,
          });
    } // rings of foam
    zoneAt('orca', X, y, 16, 50, 6);
    o.up = true;
    return;
  }
  if (o.up) {
    o.up = false;
    o.x += o.d * FAR_;
  } // It continues from where it landed.
  if (o.left <= 0) {
    o.rests -= dt;
    if (o.rests > 0) return;
    Object.assign(o, { left: LINGER_S, x: pool()[1], d: -1 });
  }
  o.left -= dt;
  if (o.left <= 0) o.rests = rnd(20, 34);
  o.x += o.d * dt * 3;
  if (o.x < pool()[0]) o.d = 1;
  else if (o.x > pool()[1]) o.d = -1;
  const X = o.x - L,
    up = Math.round((2.6 + Math.sin(t * 2.1) * 2.4) * smooth(0, 1.5, o.left)),
    back = o.d;
  if (!onScreen(X, 8)) return;
  zoneAt('orca', X, y, 13, 13, 6); // The area is large, because the fin is small and moving.
  for (let v = 0; v < up; v++) {
    const wide = 3 - (v >> 1);
    fill(back < 0 ? X : X - wide + 1, back < 0 ? X + wide : X + 1, y - v, y - v + 1, ink(K.INK, 1));
  }
  if (up) {
    fill(X - 4, X + 4, y + 1, y + 2, ink(K.INK, 1));
    fill(back < 0 ? X + 4 : X - 6, back < 0 ? X + 6 : X - 4, y + 1, y + 2, ink(K.INK, 2));
  }
  speckle(X - 7, y + 2, 16, ink(WHITE, 7), { l: [9, 9], seed: 2, tick: (t * 5) | 0 });
  if (up > 3)
    stream(
      t,
      9,
      1.6,
      (r, i) => {
        put(
          X + o.d * 4 + (cell(i, 98) - 0.5) * 5 * r,
          y - 1 - r * 8,
          ink(WATER, 7),
          ((1 - r) * 13) | 0,
        );
      },
      97,
    ); // It blows out air.
}
const SWIMS_AT = 17; // The number of rows below the horizon. The fin, the orca and every splash are at this distance.
onto('sea', (t, L, wtop) => groundedAt(wtop + SWIMS_AT, () => orca(t, L, wtop)), -1);
hintAt('orca', 1, `IS THAT A FIN? QUICK, ${TAP} IT!`, { passing: true });
const breach = ({ z, cx }, pod) => {
  // It jumps towards the far end of the pool, so that it always lands in open water. There is a splash at both ends.
  const o = ORCA,
    x = clamp(cx + lookingAt().L, ...pool()),
    d = x > (pool()[0] + pool()[1]) / 2 ? -1 : 1;
  Object.assign(o, { at: clock, x, d, pod, up: false, left: Math.max(o.left, ENJOYS) });
  for (const [wait, u, many, high] of [
    [0.15, 0, 26, 44],
    [LEAPS_ * 0.84, d * FAR_, 60, 74],
  ])
    groundedAt(HORIZON + oy - 1 + SWIMS_AT, () =>
      burst(x - lookingAt().L + u, z.y1 - 4, many, () => ({
        t0: clock + wait,
        vx: rnd(-30, 30),
        vy: rnd(-high, -12),
        g: 84,
        life: 1.5,
        c: ink(WATER, 6 + ((Math.random() * 2) | 0)),
        s: 2,
      })),
    );
};
gag('orca', {
  colour: 'navy',
  title: 'THE WHOLE POD',
  about: 'A whole pod of orcas jumps out of the water.',
  kind: () => (ORCA.pod ? '' : null),
  hint: 'THAT ORCA HAS FRIENDS. 3 TIMES!',
  hinted: { passing: true },
  clicks: 3,
  where: ['water'],
  on: () => ORCA.pod && clock - ORCA.at <= LEAPS_,
  before: [
    (e) => {
      if (clock - ORCA.at > LEAPS_) breach(e, false);
      takeTurns(e.n, ['SPLOOOOSH!', 'WAIT TILL YOU MEET MY POD.'], 0.5);
    },
  ],
  start(e) {
    breach(e, true);
    say('THE WHOLE POD IS UP!', e.n, 0.4);
  },
});
sighting('breach', {
  minor: true,
  title: 'JUST THE ONE ORCA',
  about: 'An orca jumps out of the water.',
  clue: `IS THAT A FIN? QUICK, ${TAP} IT!`,
  on: () => clock - ORCA.at <= LEAPS_ && !ORCA.pod,
});
