/* ---------- game day. A click on the flag with the 12 brings a football team onto the street as soon as the road is free. There are three plays, shuffled like cards ---------- */
const HAWK = { top: K.DENIM, dark: 1.6, leg: K.DENIM, hat: K.DENIM, trim: K.MOSS, skin: K.SKIND },
  RIVAL = { top: K.SNOW, dark: 5.6, leg: K.GREY, hat: K.RED, trim: K.SNOW, skin: K.SKINB };
// The positions of elbow and hand for both arms, measured from the shoulders.
const REACHES = {
  cock: [
    [4, 1, 8, -1],
    [-4, -1, -4, -6],
  ],
  threw: [
    [-2, 4, 1, 6],
    [4, -2, 8, -4],
  ],
  reach: [
    [1, -5, 4, -9],
    [3, -4, 6, -9],
  ],
  glory: [
    [-4, -3, -4, -9],
    [4, -3, 4, -9],
  ],
  ouch: [
    [-5, -3, -3, -6],
    [5, -3, 3, -6],
  ],
  shrug: [
    [-4, 2, -8, 0],
    [4, 2, 8, 0],
  ],
  set: [
    [1, 5, 3, 7],
    [2, 5, 5, 7],
  ],
  dance0: [
    [-4, -3, -5, -8],
    [3, 4, 6, 3],
  ],
  dance1: [
    [-4, 4, -6, 3],
    [4, -3, 5, -8],
  ],
  stiff: [
    [4, -1, 9, -2],
    [-2, 3, 2, 4],
  ],
  carry: [
    [-3, 3, 0, 5],
    [-2, 3, 2, 4],
  ],
  me: [
    [-4, 2, -8, 0],
    [3, 3, 0, 2],
  ],
};
const PIGSKIN = drawing(7, 5, 3, 2, (p) => {
  p.ell(0.5, 0.5, 3, 1.8, K.BROWN, 4.6);
  p.box(0, 0, 2, 1, K.SNOW, 7);
});
const footballer = sheet(48, 42, 24, 36, (p, hawk, pose, f, back, ball) => {
  // They face right. back: the player with the number 24.
  const o = hawk ? HAWK : RIVAL,
    helmet = (x, y) => {
      if (back)
        for (const k of [0, 1.6]) p.tube(x - 2 - k, y + 1, x - 3.6 - k, y + 5, 1, 0.7, K.INK, 2);
      p.ell(x, y, 3.6, 3.5, o.hat, hawk ? 2 : 4);
      p.box(x + 1, y - 1, x + 3, y + 2, o.skin, 5);
      p.line(x + 1, y + 2, x + 4, y + 1, K.GREY, 6);
      p.line(x - 2, y - 3, x + 1, y - 4, o.trim, 7);
    },
    has = (x, y) => {
      p.ell(x, y, 2.8, 1.7, K.BROWN, 4.6);
      p.put(x, y, K.SNOW, 7);
    };
  if (pose === 'down') {
    p.tube(-9, -2.6, 0, -3, 2.4, 3.2, o.top, o.dark);
    for (const k of [0, 1]) {
      p.tube(-9, -2.6, -13, -6 - k * 2, 1.6, 1.4, o.leg, 3.4 - k);
      p.tube(-13, -6 - k * 2, -17, -3 - k * 3, 1.3, 1.1, K.SNOW, 5);
    }
    p.tube(1, -4, 0, -9 - (f & 1), 1.2, 1, o.skin, 5);
    helmet(5, -3.6);
    if (ball) has(-2, -6.4);
    return;
  }
  if (pose === 'dive') {
    for (const k of [0, 1]) p.tube(-5, -8, -14, -7 - k * 2, 1.7, 1.2, o.leg, 3.4 - k);
    p.tube(-6, -8, 4, -10, 2.8, 3.4, o.top, o.dark);
    p.tube(4, -11, 13, -12, 1.4, 1.1, o.skin, 5);
    helmet(8, -12);
    if (ball) has(15, -13);
    return;
  }
  const run = pose === 'run' || pose === 'carry' || pose === 'stiff',
    low = pose === 'set',
    a = (f / 8) * TURN,
    hip = low
      ? -8
      : -10.6 - (run ? Math.abs(Math.sin(a)) * 0.8 : pose.startsWith('dance') ? f & 1 : 0),
    lean = run ? 2.6 : low ? 5 : 0,
    top = hip - 7.4;
  const leg = (turn, k) => {
    const th = run ? Math.sin(turn) * 0.8 : k ? 0.22 : -0.22,
      bend = run ? Math.max(0, Math.cos(turn)) * 1.3 + 0.1 : low ? 0.9 : 0.06,
      knee = joint(0, hip, low ? 0.7 : th, 5.4),
      foot = joint(...knee, (low ? 0.7 : th) - bend, 5.2);
    p.tube(0, hip, ...knee, 1.9, 1.6, o.leg, hawk ? 2.6 - k : 4.6 - k);
    p.tube(...knee, foot[0], Math.min(-0.8, foot[1]), 1.4, 1.2, K.SNOW, 5.6 - k);
    p.box(foot[0] - 1, Math.min(-1, foot[1]), foot[0] + 3, Math.min(-1, foot[1]) + 1, K.INK, 3);
  };
  const swing = (d) => {
      const u = Math.sin(a) * d * 0.9,
        e = joint(0, 0, u, 4);
      return [...e, ...joint(...e, u + 1.5, 4)];
    },
    arms = pose === 'run' ? [swing(1), swing(-1)] : REACHES[pose],
    hand = ([x0, y0, x1, y1], k) => {
      p.tube(lean, top, lean + x0, top + y0, 1.7, 1.3, o.top, o.dark + 1 - k);
      p.tube(lean + x0, top + y0, lean + x1, top + y1, 1.2, 1, o.skin, 5 - k);
    };
  hand(arms[0], 1);
  leg(a + TURN / 2, 1);
  leg(a, 0);
  p.tube(0, hip, lean, top + 1, 2.8, 3.4, o.top, o.dark);
  p.ell(lean, top, 4.6, 2.5, o.top, o.dark + 0.8);
  p.line(lean - 4, top + 1, lean - 3, top + 1, o.trim, 7);
  p.box(-2, hip - 1, 3, hip, o.trim, 6);
  pattern(
    back
      ? ['###.#.#', '..#.#.#', '###.###', '#.....#', '###...#']
      : hawk
        ? ['###', '..#', '.##', '..#', '###']
        : ['###', '#.#', '###', '#.#', '###'],
  ).forEach(([x, y]) =>
    p.put(
      Math.round(lean * 0.5) + x - (back ? 3 : 1),
      Math.round(top) + y,
      hawk ? K.SNOW : K.RED,
      hawk ? 7 : 4,
    ),
  ); // 24, 3, and an 8, which looks the same from both sides.
  helmet(lean * 1.4 + 0.4, top - 5);
  hand(arms[1], 0);
  if (ball) {
    const [, , x, y] = arms[1];
    has(lean + x + (pose === 'cock' ? 0 : 1), top + y - (pose === 'cock' ? 1.6 : 0.4));
  }
});
const GAMEDAY = { at: -99, kind: '', left: 0, wide: 0, deck: [], stay: 0 };
const TEAMLIGHTS = () => [ink(K.MOSS, 7), ink(K.DENIM, 2), ink(K.SNOW, 7)],
  SKITTLES = () => [K.RED, K.GOLD, K.MOSS, K.PLUM, K.TULIP ?? K.PINK].map((m) => ink(m, 6));
// spot: the middle of the play in the world, if it needs a clear view. A path is a list of [when, where, how]. Distances are in screen widths from the middle, and times in seconds.
const onPath = (path, a) => {
  const { from, to, k } = legAt(path, clamp(a, path[0][0], path[path.length - 1][0] - 0.001));
  return {
    u: lerp(from[1], to[1], clamp(k)),
    how: from[2] || (Math.abs(to[1] - from[1]) > 0.004 ? 'run' : 'glory'),
    d: Math.sign(to[1] - from[1]) || 1,
    k: clamp(k),
  };
};
const EXIT = 0.85,
  PLAYS = {
    bomb: {
      stay: 17,
      goal: 0.3,
      lines: [
        ['qb', 'BLUE 42! SUDO HIKE!', 1.8],
        ['catcher', 'I AM OPEN! I HAVE BEEN OPEN SINCE TUESDAY!', 3.3],
        ['catcher', 'TOUCHDOWN SEAHAWKS!!!', 7.8],
        ['rival0', 'I WAS TRAINED ON OLD DATA.', 9.8],
        ['qb', 'I CLOSED MY EYES.', 11.8],
      ],
      glory: 7.6,
      ball: [[4.5, -0.35, 6.4, 0.225, 62]],
      who: [
        {
          n: 'qb',
          y: 323,
          path: [
            [0, -EXIT],
            [1.7, -0.28, 'set'],
            [2.9, -0.28, 'cock'],
            [4.4, -0.36, 'threw'],
            [5.4, -0.36, 'glory'],
            [13.4, -0.36],
            [17, EXIT],
          ],
          ball: (a) => a > 2.9 && a < 4.45,
        },
        {
          n: 'catcher',
          y: 312,
          path: [
            [0, -EXIT],
            [1.8, -0.2, 'set'],
            [2.9, -0.2, 'run'],
            [5.9, 0.17, 'reach'],
            [6.4, 0.225, 'carry'],
            [7.6, 0.34, 'dance'],
            [13.6, 0.34],
            [15.6, EXIT],
          ],
          ball: (a) => a >= 6.4,
        },
        {
          n: 'rival0',
          y: 314,
          foe: true,
          path: [
            [0, EXIT],
            [1.9, -0.11, 'set'],
            [3.1, -0.11, 'run'],
            [6.4, 0.16, 'run'],
            [6.9, 0.22, 'dive'],
            [7.4, 0.28, 'down'],
            [13.8, 0.28],
            [16, EXIT],
          ],
        },
      ],
    },
    beast: {
      stay: 17,
      goal: 0.3,
      lines: [
        ['beast', 'HOLD MY SKITTLES.', 0.9],
        ['rival0', 'I HAVE HIM! NEVER MIND.', 3.1],
        ['rival2', 'MODEL COLLAPSE.', 6.6],
        ['beast', 'BEAST MODE!!!', 8.8],
        ['kory', 'THE SEISMOGRAPH FELT THAT ONE.', 11],
        ['beast', "I'M JUST HERE SO I WON'T GET FINED.", 13],
      ],
      glory: 8.7,
      hits: [
        [2.8, -0.24],
        [4.5, -0.06],
        [6.1, 0.11],
      ],
      ball: [],
      who: [
        {
          n: 'beast',
          y: 320,
          back: true,
          path: [
            [0, -EXIT],
            [2.4, -0.28, 'stiff'],
            [3.1, -0.21, 'carry'],
            [4.1, -0.1, 'stiff'],
            [4.8, -0.03, 'carry'],
            [5.7, 0.07, 'stiff'],
            [6.4, 0.14, 'carry'],
            [7.9, 0.26, 'dive'],
            [8.6, 0.36, 'dance'],
            [14.6, 0.36],
            [17, EXIT],
          ],
          ball: (a) => a < 13,
        },
        ...[
          [2.8, -0.24, 324],
          [4.5, -0.06, 317],
          [6.1, 0.11, 325],
        ].map(([at, u, y], i) => ({
          n: 'rival' + i,
          y,
          foe: true,
          path: [
            [0, EXIT],
            [at - 0.3, u + 0.06, 'dive'],
            [at, u + 0.02, 'down'],
            [at + 0.7, u + 0.1, 'down'],
            [13.6 + i * 0.3, u + 0.1],
            [16.2 + i * 0.2, EXIT],
          ],
          fling: at,
        })),
      ],
    },
    yard: {
      stay: 21,
      goal: 0.2,
      spot: 300,
      lines: [
        ['beast', 'ONE YARD LEFT. GIVE ME THE BALL.', 2.2],
        ['qb', 'THE MODEL SAYS PASS.', 5],
        ['rival0', 'THANK YOU!!!', 8.4],
        ['kory', 'WE SHOULD HAVE RUN THE BALL.', 10.6],
        ['picnic', 'HE SAYS THAT IN HIS SLEEP.', 13],
        ['qb', 'IT WAS 51% CONFIDENT.', 15.2],
        ['beast', 'I WAS RIGHT THERE.', 17],
      ],
      ball: [[7.6, 0.05, 8.1, 0.15, 5]],
      who: [
        {
          n: 'beast',
          y: 316,
          back: true,
          path: [
            [0, -EXIT],
            [2, -0.07, 'me'],
            [4.6, -0.07, 'set'],
            [7, -0.07, 'run'],
            [7.7, 0.02, 'shrug'],
            [18, 0.02],
            [21, -EXIT],
          ],
        },
        {
          n: 'qb',
          y: 324,
          path: [
            [0, -EXIT],
            [2.2, 0.06, 'set'],
            [6.8, 0.06, 'cock'],
            [7.6, 0.04, 'threw'],
            [8.4, 0.04, 'ouch'],
            [18.2, 0.04],
            [21, -EXIT],
          ],
          ball: (a) => a > 6.8 && a < 7.6,
        },
        {
          n: 'catcher',
          y: 311,
          path: [
            [0, -EXIT],
            [2.1, 0.1, 'set'],
            [6.9, 0.1, 'run'],
            [7.8, 0.14, 'reach'],
            [8.3, 0.14, 'ouch'],
            [18.1, 0.14],
            [20.8, -EXIT],
          ],
        },
        {
          n: 'rival0',
          y: 312,
          foe: true,
          path: [
            [0, EXIT],
            [2, 0.27, 'set'],
            [7.2, 0.27, 'run'],
            [7.9, 0.18, 'reach'],
            [8.1, 0.17, 'dive'],
            [8.6, 0.13, 'down'],
            [9.8, 0.13, 'dance'],
            [17.6, 0.13],
            [19.6, EXIT],
          ],
          ball: (a) => a > 8.1,
        },
        {
          n: 'rival1',
          y: 325,
          foe: true,
          path: [
            [0, EXIT],
            [2.2, 0.25, 'set'],
            [8.6, 0.25, 'glory'],
            [17.8, 0.25],
            [19.8, EXIT],
          ],
        },
      ],
    },
  };
function gameday(t, L) {
  const g = GAMEDAY;
  if (!playing(g, t)) return;
  const a = t - g.at,
    now = PLAYS[g.kind],
    at = (u) => g.left + u * g.wide - L,
    ends = during(a, g.stay, 1.2, 1.6),
    G = at(now.goal);
  reveal(at(-0.42), at(0.42), 270 + oy, 326 + oy); // The leaves open for the whole field from the start, because the players are faster than the leaves.
  streak(G + 6, 304 + oy, G - 8, 330 + oy, ink(K.SNOW, 7), 15 * ends, 15 * ends, 2);
  for (const [x, y] of [
    [G + 7, 305],
    [G - 8, 331],
  ])
    fill(x - 1, x + 1, y - 6 * ends + oy, y + oy, pack([255, 128, 40])); // The goal line in chalk, and its pylons.
  for (const o of [...now.who].sort((p, q) => p.y - q.y)) {
    const { u, how, d, k } = onPath(o.path, a),
      X = at(u),
      Y = o.y - 7 + oy;
    if (!onScreen(X, 26)) continue;
    const flung = o.fling && a > o.fling && a < o.fling + 0.7,
      running = how === 'run' || how === 'carry' || how === 'stiff',
      f = running
        ? Math.floor(mod((Math.abs(u) * g.wide) / 24, 1) * 8)
        : how === 'dance'
          ? (t * 5) & 1
          : how === 'down'
            ? (t * 2) & 1
            : 0;
    const lift =
        how === 'dive'
          ? arch(k) * 8
          : flung
            ? arch((a - o.fling) / 0.7) * 26
            : how === 'glory'
              ? Math.abs(Math.sin(t * 6)) * 3
              : 0,
      faces = o.foe && !running && how !== 'down' ? -1 : running || how === 'dive' ? d : 1;
    named(o.n, () =>
      place(
        footballer(!o.foe, how === 'dance' ? 'dance' + f : how, f, !!o.back, !!o.ball?.(a)),
        X,
        Y,
        how === 'down' ? 1 : faces,
        L,
        lift,
      ),
    );
  }
  for (const [from, u0, to, u1, high] of now.ball)
    if (a >= from && a < to) {
      const k = (a - from) / (to - from);
      shade(at(lerp(u0, u1, k)), 316 + oy, 3, 1);
      groundedAt(330 + oy, () => blit(PIGSKIN, at(lerp(u0, u1, k)), 289 - arch(k) * high + oy));
    }
  for (const [i, [when, u]] of (now.hits || []).entries())
    if (a >= when && g.hit === i) {
      g.hit++;
      spray(at(u), 308 + oy, 14, [-40, 40], [-30, -8], SKITTLES(), { g: 80, s: 2 });
    }
  if (now.glory && a > now.glory && firstIn(g, 'glory')) {
    spray(
      at(0.34),
      294 + oy,
      40,
      [-60, 60],
      [-90, -40],
      g.kind === 'beast' ? SKITTLES() : TEAMLIGHTS(),
      { g: 60, s: 2 },
    );
  }
}
onto('road', gameday, 2);
const FIELD = closure();
function kickOff() {
  const g = GAMEDAY,
    { M } = lookingAt(),
    { spot, lines: script } = PLAYS[g.kind];
  Object.assign(g, {
    stay: PLAYS[g.kind].stay,
    at: clock,
    left: spot && onScreen(spot - M, -40, -130) ? spot : M + W * 0.44,
    wide: Math.min(W, 480),
    hit: 0,
  });
  play(script);
}
const TWELVELINES = [
  'GO HAWKS!',
  "I'M JUST HERE SO I WON'T GET FINED.",
  "YOU KNOW WHY I'M HERE.",
  'BEAST MODE!',
  'WHY NOT US?',
  'YOU MAD, BRO?',
  'THE SEPARATION IS IN THE PREPARATION.',
  'LEGION OF BOOM!',
  "TAKE CARE OF Y'ALL CHICKEN.",
  'WE SHOULD HAVE RUN THE BALL.',
];
gag('flag1', {
  colour: [72, 150, 20],
  title: 'GO HAWKS',
  about: 'The Seahawks play football on the street.',
  kinds: {
    bomb: ['THE LONG BOMB', 'A very long pass for a touchdown.'],
    beast: ['BEAST MODE', 'The running back runs right through everybody.'],
    yard: [
      'ONE YARD LEFT',
      'One yard to go, and they throw it anyway. It is intercepted, just like in the Super Bowl.',
    ],
  },
  kind: () => GAMEDAY.kind,
  where: ['road'],
  clicks: [2, 4],
  hint: `IS THERE A GAME TODAY? ${TAP} THE 12.`,
  hinted: { name: 'flag1' },
  on: [GAMEDAY, FIELD],
  during: ['GO HAWKS!', 'LEGION OF BOOM!', 'WHY NOT US?'],
  always: ({ cx, z }) => glitter(cx, z),
  before: [TWELVELINES],
  busy: TWELVELINES,
  start({ n }) {
    const g = GAMEDAY;
    if (!g.deck.length) g.deck = shuffled(Object.keys(PLAYS));
    g.kind = g.deck.pop();
    say(busyRoad() ? 'GO HAWKS! AS SOON AS THAT CAR IS GONE.' : 'GO HAWKS!', n);
    close(FIELD, PLAYS[g.kind].stay + 0.5, kickOff, ['road']);
  },
});
clicks({
  qb: lines('OMAHA! WRONG TEAM. SORRY.', 'THE SEPARATION IS IN THE PREPARATION.'),
  beast: lines("YOU KNOW WHY I'M HERE.", "TAKE CARE OF Y'ALL CHICKEN."),
  catcher: lines("I'M OPEN! I'M ALWAYS OPEN!"),
  rival: lines('OUCH.', 'MY MOM IS WATCHING THIS.'),
});
