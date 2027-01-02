/* ---------- the birdbath becomes a water park with a slide, a wave pool and a lifeguard. At the end the eagle jumps in ---------- */
const SPLASHPARK = act(16, { stage: 0, grew: -99, came: [], boomed: true }),
  BATHAT = [410, 395],
  BATHROW = 406,
  DIVES = 6.6,
  HITS = 8;
const slideArt = drawing(40, 46, 34, 43, (p) => {
  p.tube(-28, 0, -28, -36, 1, 1, K.GREY, 5);
  p.tube(-22, 0, -22, -36, 1, 1, K.GREY, 4);
  for (let y = -33; y < 0; y += 5) p.box(-28, y, -21, y + 1, K.GREY, 6);
  p.box(-30, -38, -19, -36, K.GOLD, 6);
  let [a, b] = [-20, -37];
  for (let i = 1; i <= 14; i++) {
    const q = i / 14,
      x = lerp(-20, -5, q) + Math.sin(q * 9) * 3,
      y = lerp(-37, -19, q);
    p.tube(a, b, x, y, 2.2, 2.2, K.PINK, 5.6);
    [a, b] = [x, y];
  }
});
const guardArt = drawing(18, 42, 9, 39, (p) => {
  for (const s of [-1, 1]) p.line(s * 3, -24, s * 6, 0, K.SNOW, 6, 2);
  for (const y of [-18, -11, -4]) p.box(-4, y, 5, y + 1, K.SNOW, 5);
  p.box(-5, -25, 6, -23, K.RED, 5);
  p.box(-5, -33, -3, -24, K.RED, 4);
});
const poolShape = (X, Y, k, t) => {
  const r = 33 * k;
  if (r < 3) return;
  oval(X, Y, r, 7.4 * k, ink(K.PINK, 5));
  oval(X, Y - 1, r - 1, 6.4 * k, ink(K.PINK, 7));
  oval(X, Y, r - 4, 4.6 * k, ink(AZURE, 5));
  for (let i = 0; i < 5; i++) {
    const q = (t * 0.4 + i / 5) % 1,
      w = (r - 6) * Math.sqrt(1 - (q * 2 - 1) ** 2);
    streak(
      X - w * 0.8,
      Y - 4 + q * 8,
      X + w * 0.5,
      Y - 4 + q * 8 + Math.sin(t * 2 + i),
      ink(WATER, 7),
      9,
    );
  }
};
const duckling = drawing(9, 9, 4, 7, (p) => {
  p.ell(0, -2, 3, 2, K.GOLD, 6);
  p.ell(-2, -4.6, 1.8, 1.7, K.GOLD, 7);
  p.put(-3, -5, K.INK, 0);
  p.box(-5, -5, -3, -4, K.RED, 6);
});
// Everything folds up again after the jump, or when nobody has clicked for a while. had: how much had been built.
const parkCloses = (s, at, had) => Object.assign(s, { stage: 0, closed: at, had }),
  GOESUP = 1.6,
  SWIMS3 = [
    [16, 2],
    [-14, 4],
    [4, 6],
    [24, 5],
  ];
// The eagle on the treetop is the one who jumps. It leaves its place and returns later (flags.js).
trips(() =>
  playing(SPLASHPARK)
    ? [{ name: 'eagle', from: SPLASHPARK.at + DIVES - 3.4, back: SPLASHPARK.at + HITS + 5.4 }]
    : [],
);
onto('path', (t, L) => {
  const s = SPLASHPARK,
    on = playing(s, t),
    a = t - s.at,
    [bx, by] = BATHAT,
    X = bx - L,
    Y = by + oy,
    G = BATHROW + oy;
  if (on && a > HITS + 0.2 && s.stage) parkCloses(s, t, 3);
  const shut = t - (s.closed ?? -99);
  if (!on && !s.stage && shut > 8) return;
  const pops = (i) =>
    s.stage > i ? smooth(0, 0.4, t - (s.came[i] ?? 0)) : s.had > i ? 1 - smooth(0.2, 1.2, shut) : 0;
  if (pops(1) > 0) {
    groundedAt(G, () => poolShape(X, Y + 1, pops(1), t));
    moreOf('bath', X - 32 * pops(1), Y - 5, X + 32 * pops(1), Y + 8);
  }
  if (pops(0) > 0.9) moreOf('bath', X - 31, Y - 40, X - 3, Y);
  groundedAt(G - 1, () => {
    if (pops(0) > 0) tucked(slideArt, X, Y + Math.round((1 - pops(0)) * 44), Y + 1);
    if (pops(2) > 0) tucked(guardArt, X + 30, Y + Math.round((1 - pops(2)) * 42), Y + 1);
    if (s.stage > 2) {
      const rises = Math.round((1 - pops(2)) * 42);
      tucked(
        gull(Math.sin(t * 1.3) > 0.6 ? 2 : 0, false, false),
        X + 30,
        Y - 25 + rises,
        Y + 1,
        -1,
      );
      zoneAt('lifeguard', X + 30, Y - 25 + rises, 8, 12, 24);
    } else if (s.had > 2 && shut < 8) {
      const u = X + 30 + shut * 26 + shut * shut * 16,
        v = Y - 25 - shut * 34;
      if (u < W + 20) {
        blit(gull(Math.floor(t * 8) & 3, true, false), u, v, 1);
        zoneAt('lifeguard', u, v, 9, 13, 1);
      }
    }
  });
  // The ducklings climb up one after another, slide down, and stay in the pool. The big splash throws them into the air.
  if (on)
    for (let i = 0; i < 4; i++) {
      const T = Math.min(a, HITS) - 0.2 - i * 1.1,
        out = a - HITS - i * 0.04;
      if (T < 0 || out > 2) continue;
      const climbs = clamp(T / 1.1),
        k = clamp((T - 1.1) / 1),
        q = clamp((T - 2.1) / 0.8),
        [u, v] = SWIMS3[i];
      let x = k ? lerp(-20, -5, k) + Math.sin(k * 9) * 3 : -25 + climbs * 5,
        y = k ? lerp(-39, -21, k) : lerp(8, -39, climbs);
      if (q) {
        x = lerp(-5 + Math.sin(9) * 3, u, q);
        y = lerp(-21, v, q * q);
      }
      if (q === 1) {
        x += Math.sin(T * 1.2) * 3;
        y += Math.sin(T * 5) * 0.6;
      }
      if (out > 0) {
        x += out * (u * 5 + 20);
        y -= out * 190 - out * out * 30;
      }
      groundedAt(G + 1, () =>
        k || out > 0 ? blit(duckling, X + x, Y + y) : tucked(duckling, X + x, Y + y, Y + 2),
      );
    }
  if (on && a > DIVES && a < HITS) {
    const q = (a - DIVES) / (HITS - DIVES),
      z = lerp(-Y - 30, -14, q * q);
    groundedAt(G + 2, () => spun(eagleDrawn(4), X, Y + z, a * 9, 1.1, 1.1));
    zoneAt('diver', X, Y + z, 12, 18, 6);
    shade(X, Y, 8 + q * 14, 2 + q * 3);
  }
  if (on && a > HITS + 0.3 && a < HITS + 0.3 + GOESUP) {
    const q = (a - HITS - 0.3) / GOESUP;
    groundedAt(G + 2, () =>
      blit(eagleArt((t * 9) & 3), X - q * 60, lerp(Y - 8, -30, q * q * 0.5 + q * 0.5), -1),
    );
  } // They land in the pool again.
  if (on && a >= HITS && firstIn(s, 'splash')) {
    groundedAt(G + 3, () =>
      burst(X, Y - 8, 130, (i) => ({
        vx: rnd(-70, 110),
        vy: rnd(-150, -40),
        g: 190,
        life: 1.7,
        c: ink(WATER, 4 + (i & 3)),
        s: 2,
      })),
    );
  }
  const wet = atPost() ? [470, 391] : seated() ? [PICNIC[0] + 16, 403] : null;
  if (on && wet && a > HITS + 0.5 && a < HITS + 5) {
    const n = during(a - HITS - 0.5, 4.5, 0.3, 2),
      kx = wet[0] - L,
      ky = wet[1] + oy;
    groundedAt(ky + 1, () => {
      stream(
        t,
        Math.round(40 * n),
        1.6,
        (q, i) => {
          const k = cell(i, 996);
          put(
            lerp(X, kx, q) + (k - 0.5) * 20,
            Y - 20 - arch(q) * 46 + q * 6 + k * 8,
            ink(WATER, 5 + (i & 1) * 2),
          );
        },
        995,
      );
      stream(
        t,
        Math.round(16 * n),
        1.8,
        (q, i) => put(kx - 7 + cell(i, 998) * 14, ky - 36 + q * 36, ink(WATER, 6)),
        997,
      );
    });
  } // Most of the water lands on Kory.
});
const OVERTHEPARK = 38; // The words go above the newest part.
const parkGrows = (e) => {
  const s = SPLASHPARK;
  s.stage = Math.min(3, s.stage + 1);
  s.grew = s.came[s.stage - 1] = clock;
  startled(e);
  say(
    [
      'THE BATH HAS A SLIDE NOW.',
      'WAVE POOL! NO DIVING.',
      'LIFEGUARD ON DUTY. HE EATS THE SNACKS.',
    ][s.stage - 1],
    e.n,
    0,
    { up: OVERTHEPARK },
  );
};
gag('bath', {
  colour: 'sky',
  title: 'DATA POOLING',
  about: 'The birdbath became a water park, until the eagle did a cannonball.',
  clicks: 4,
  before: [parkGrows],
  clue: 'THE BIRDBATH COULD BE SO MUCH MORE. 4 CLICKS.',
  hint: 'THE BIRDS WANT A BIGGER BATH. 4 TIMES!',
  dry: true,
  soaked: 'IT IS ALREADY FULL.',
  on: SPLASHPARK,
  forgets: 24,
  forgotten() {
    parkCloses(SPLASHPARK, clock, SPLASHPARK.stage);
  },
  during: 'SPLISH. SPLASH.',
  where: [[370, 380, 480, 410]],
  otherwise: 'SPLISH.',
  start(e) {
    const s = SPLASHPARK;
    startled(e);
    Object.assign(s, { at: clock, stage: 3 });
    play([
      [e.n, 'GRAND OPENING!', 0, { up: OVERTHEPARK }],
      ['lifeguard', 'MINE! I MEAN, NO RUNNING!', 2.6],
      ['diver', 'CANNONBALL!', DIVES + 0.1],
      [
        'kory',
        nextLine(['I WAS DRY. THAT WAS MY WHOLE PLAN.', 'BUFFER OVERFLOW. ON ME.'], 'soaked'),
        HITS + 2,
      ],
      [
        'picnic',
        nextLine(['DO IT AGAIN! DO IT AGAIN!', 'YOU ARE DRIPPING ON THE QUILT.'], 'drips'),
        HITS + 4.8,
      ],
    ]);
  },
});
clicks({ lifeguard: lines('MINE!', 'I CANNOT SWIM. DO NOT TELL.') });
