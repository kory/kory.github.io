/* ---------- three kids play baseball on the lawns across the street. Sometimes a ball hits a window ---------- */
const TEAM = [
  { top: K.RED, cap: K.DENIM, x: 472, y: 264 },
  { top: K.TEAL, cap: K.RED, x: 437, y: 262 },
  { top: K.GOLD, cap: K.MOSS, x: 394, y: 258 },
]; // batter, pitcher, fielder
const ARMS = {
  ready: [
    [3, -9, 4, -11],
    [2, -9, 4, -10],
  ],
  swing: [
    [-4, -8, -6, -8],
    [-3, -8, -6, -7],
  ],
  through: [
    [-3, -10, -2, -12],
    [2, -10, -1, -12],
  ],
  glove: [
    [-3, -7, -4, -6],
    [3, -7, 4, -5],
  ],
  windup: [
    [3, -11, 4, -15],
    [-3, -7, -4, -6],
  ],
  thrown: [
    [-4, -9, -7, -9],
    [3, -7, 4, -5],
  ],
  reach: [
    [-3, -12, -4, -16],
    [3, -7, 4, -5],
  ],
  oops: [
    [-4, -11, -3, -14],
    [4, -11, 3, -14],
  ],
};
const BATS = {
  ready: [4, -11, 7, -19],
  swing: [-6, -8, -14, -8],
  through: [-1, -12, 6, -17],
  oops: [6, -1, 13, -1],
};
const field = (p, i, X, Y, d, L) => {
  named('baseball' + i, () => place(p, X, Y, d, L));
}; // Draws one of them with a shadow.
const player = creature('player', 32, 26, 16, 23, (p, i, pose, f) => {
  // Drawn facing left. f moves the feet.
  const { top, cap } = TEAM[i],
    bat = !i && BATS[pose];
  for (const s of [-1, 1]) {
    const up = f && (f === 1) === s > 0 ? 1.6 : 0;
    p.tube(s * 1.4, -5, s * 1.8 - up * 0.6, -1 - up, 1.2, 1, K.SNOW, 4.6);
    p.box(s * 1.8 - 2, -1 - up, s * 1.8 + 1, -up, K.INK, 3);
  }
  p.tube(0, -5.4, 0, -8.6, 2.1, 2.3, top, 5);
  if (bat) {
    p.line(...bat, K.TAN, 6);
    p.line(lerp(bat[0], bat[2], 0.5), lerp(bat[1], bat[3], 0.5) - 1, bat[2], bat[3] - 1, K.TAN, 7);
  }
  p.ell(0, -12.4, 2.9, 2.8, K.SKINA, 5.8, 0, 0.5);
  p.ell(0.2, -14.6, 3, 1.6, cap, 5);
  p.box(-5, -14, 0, -13, cap, 3.4);
  eyes(p, [-2, 1], -12);
  if (pose === 'oops') p.box(-1, -11, 1, -9, K.RED, 4);
  else p.box(-1, -10, 1, -9, K.RED, 5);
  ARMS[pose].forEach(([a, b, c, d], k) => {
    const s = k ? 1 : -1;
    p.tube(Math.sign(a) * 2, -8.6, a, b, 0.9, 0.8, top, 5.6);
    p.tube(a, b, c, d, 0.8, 0.7, K.SKINA, 5.6);
    if (i && !k && pose !== 'windup' && pose !== 'thrown' && pose !== 'oops')
      p.ell(c, d, 1.9, 1.9, K.BROWN, 6);
  });
});
const GAME = { at: -99, kind: 'hit', n: 0, last: 0, to: [397, 258] },
  BROKEN = { at: -99 },
  LONG = { miss: 5, hit: 6.4, smash: 9.5 },
  EXCUSES = [
    'IT WAS THE DOG!',
    'LEARNING RATE TOO HIGH!',
    'WE OVERSHOT THE MINIMUM.',
    'THAT ONE IS AN OUTLIER.',
  ];
const PANES = [
  [385, 223],
  [372, 223],
  [359, 223],
].map(([x, y]) => LIGHTS.findIndex((l) => l[0] === x && l[1] === y));
function pitch(t, kind) {
  const n = GAME.n++;
  Object.assign(GAME, {
    at: t,
    kind,
    pane: PANES[n % 3],
    to: [386 + cell(n, 182) * 22, 254 + cell(n, 183) * 6],
  });
  if (kind === 'smash') {
    GAME.last = t;
    GAME.over = t + LONG.smash;
  }
}
// They are called inside at nightfall or in the rain, and come out again afterwards. Returns true while there is no game.
function dinner(t, L) {
  const a =
      t -
      (HOMETIME.on
        ? Math.max(HOMETIME.at, GAME.over ?? -99, backBy(...TEAM.map((_, i) => 'baseball' + i)))
        : HOMETIME.at),
    i = DOORS.findIndex((d) => d.x === 343);
  if (a < 0 || (a > 7 && !HOMETIME.on)) return false;
  if (firstIn(GAME, 'called', HOMETIME.at)) {
    if (HOMETIME.on && a < 2)
      say(HOMETIME.rain ? 'RAIN DELAY! EVERYBODY IN!' : 'DINNER TIME!', 'door' + i, 0.8);
    else if (a < 2) say('BATTER UP!', 'baseball0', 6);
  }
  if (a > (HOMETIME.on ? 1.8 : 0) && a < 6 && firstIn(GAME, 'opens', HOMETIME.at)) openUp(i);
  TEAM.forEach((o, i) => {
    // The nearest one is home first.
    const far = 1.4 + (o.x - 347) / 34,
      k = HOMETIME.on ? clamp((a - 1) / far) : 1 - clamp((a - 0.8 - (2 - i) * 0.5) / far);
    if (k >= 1) return;
    if (k > 0.88) {
      throughDoor(
        DOORS.findIndex((d) => d.x === 343),
        player(i, 'glove', 1 + ((t * 9) & 1)),
        (k - 0.88) / 0.12,
        -1,
        L,
      );
      return;
    }
    const X = lerp(o.x, 347, Math.min(1, k / 0.88)) - L,
      Y = Math.round(lerp(o.y, 249, Math.min(1, k / 0.88)) + oy),
      p = player(i, 'glove', k > 0 ? 1 + ((t * 9) & 1) : 0),
      d = HOMETIME.on ? 1 : -1;
    field(p, i, X, Y, d, L);
  });
  GAME.at = GAME.benched = t;
  GAME.kind = 'hit';
  return true;
}
const timeOut = (t = clock) => TEAM.some((_, i) => isAway('baseball' + i, t)); // They only play when all three are there.
function baseball(t, L) {
  if (t - BROKEN.at < MEND + 2.4 && t >= BROKEN.at) smashed(LIGHTS[BROKEN.pane], L, t - BROKEN.at);
  if (timeOut(t)) {
    TEAM.forEach((o, i) => {
      if (!isAway('baseball' + i, t) && onScreen(o.x - L, 16))
        field(player(i, i ? 'glove' : 'ready', 0), i, o.x - L, o.y + oy, i ? -1 : 1, L);
    });
    GAME.at = GAME.benched = t;
    GAME.kind = 'hit';
    return;
  }
  if (dinner(t, L)) return;
  let a = t - GAME.at;
  if (a < 0 || a > LONG[GAME.kind]) {
    const luck = cell(GAME.n, 181);
    pitch(
      t,
      luck < 0.22 && t - GAME.last > 35 && !showtime() ? 'smash' : luck < 0.5 ? 'miss' : 'hit',
    );
    a = 0;
  }
  const { kind, to, pane } = GAME,
    l = LIGHTS[pane],
    target = kind === 'smash' ? [(l[0] + l[2]) / 2, (l[1] + l[3]) / 2] : [to[0] + 3, to[1] - 17],
    lands = kind === 'smash' ? 2.6 : 3.2,
    sorry = kind === 'smash' && a > 2.7 && a < 8.6;
  if (kind === 'smash' && a >= 2.6 && firstIn(GAME, 'smash')) {
    BROKEN.at = t;
    BROKEN.pane = pane;
    if (a < 3 && onScreen(target[0] - L, 0)) {
      burst(target[0] - L, target[1] + oy, 26, (_, r) => ({
        vx: Math.cos(r) * rnd(8, 34),
        vy: Math.sin(r) * rnd(8, 26) - 14,
        g: 90,
        life: rnd(0.7, 1.3),
        c: ink(k3(_), 7),
      }));
      byThemselves([
        ['window' + pane, 'CRASH!'],
        ['baseball0', 'UH OH.', 0.8],
        ['window' + pane, 'MY WINDOW!', 2],
        ['baseball1', nextLine(EXCUSES, 'excuse'), 3.4],
      ]);
    }
  }
  const run = kind === 'hit' ? smooth(1.9, 3, a) * (1 - smooth(5, 6.2, a)) : 0,
    X2 = lerp(TEAM[2].x, to[0], run),
    Y2 = lerp(TEAM[2].y, to[1], run),
    moving = run > 0 && run < 1,
    step = moving ? 1 + ((t * 9) & 1) : 0;
  const poses = sorry
    ? ['oops', 'oops', 'oops']
    : [
        a < 1.84 || a > 3.2 ? 'ready' : a < 1.98 ? 'swing' : 'through',
        a > 0.8 && a < 1.3 ? 'windup' : a >= 1.3 && a < 1.8 ? 'thrown' : 'glove',
        kind === 'hit' && a > 2.8 && a < 3.7
          ? 'reach'
          : a > 3.9 && a < 4.2 && kind === 'hit'
            ? 'windup'
            : a >= 4.2 && a < 4.6 && kind === 'hit'
              ? 'thrown'
              : 'glove',
      ];
  TEAM.forEach((o, i) => {
    const X = (i === 2 ? X2 : o.x) - L,
      Y = Math.round((i === 2 ? Y2 : o.y) + oy),
      p = player(i, poses[i], i === 2 ? step : 0);
    if (!onScreen(X, 16)) return;
    const d = i ? -1 : 1;
    field(p, i, X, Y, d, L);
  });
  const fly = (from, x0, y0, x1, y1, start, end, high) => {
    if (from) return inAnArc(clamp((a - start) / (end - start)), [x0, y0], [x1, y1], high);
  };
  const ball =
    fly(a >= 1.3 && a < 1.9, 443, 252, 461, 255, 1.3, 1.9, 2) ||
    (kind === 'miss'
      ? fly(a >= 1.9 && a < 3.4, 461, 255, 486, 262, 1.9, 2.5, 0)
      : fly(
          a >= 1.9 && a < (kind === 'smash' ? lands : 3.7),
          459,
          255,
          ...target,
          1.9,
          lands,
          kind === 'smash' ? 7 : 34,
        )) ||
    fly(kind === 'hit' && a >= 4.2 && a < 4.9, to[0] + 6, to[1] - 10, 440, 255, 4.2, 4.9, 9);
  if (ball) {
    const [x, y] = ball;
    fill(x - L, x - L + 2, y + oy, y + oy + 2, ink(K.SNOW, 7));
    put(x - L + 1, y + oy + 1, ink(K.SNOW, 5));
  }
}
const k3 = (i) => (i % 3 ? WHITE : LAMP);
const MEND = 11; // The seconds until the window repairs itself.
// K: how much of the hole is left, and how far a shine has moved across it.
const SMASHED = brush(`
  if (sprite(AT) == 0) discard; vec2 p = vec2(AT) - vec2(BIG - 1) / 2.; float r = length(p), way = (r > 0. ? atan(p.y, p.x) : 0.) / TURN * 9. + 9., spoke = abs(fract(way) - .5), hole = (1.9 + cell(int(way), 184) * 2.) * K.x;
  if (K.x > 0. && r < hole) solid(ink(${dye(DARK)}), 0); else if (K.x > 0. && (r < hole + .9 || spoke * r < .34 && r < 12. * K.x)) paint(ink(${dye(WHITE, 7)}), .75);
  else if (K.y > 0. && K.y < 1. && abs(p.x - p.y * .6 - mix(-12., 12., K.y)) < 1.6) paint(ink(${dye(WHITE, 7)}), .7); else discard;`);
function smashed(pane, L, a) {
  // A jagged hole with cracks up to the frame. To repair it, the animation runs backwards.
  const [x0, y0, x1, y1] = pane,
    mx = (x0 + x1 - 1) / 2,
    my = (y0 + y1 - 1) / 2,
    k = clamp((a - MEND) / 1.4),
    left = 1 - smooth(0.55, 1, k),
    gleam = (a - MEND - 1.5) / 0.7;
  if (k && firstIn(BROKEN, 'mended') && onScreen(mx - L, 0) && !showtime())
    say('RESTORED FROM CHECKPOINT.', 'window' + BROKEN.pane, 1.5);
  if (pane.glass)
    SMASHED(x0 - L, y0 + oy, x1 - x0, y1 - y0, {
      art: pane.glass,
      row: LUT,
      k: [left, gleam, 0, 0],
    });
  if (k > 0 && k < 1)
    for (let i = 0; i < 26; i++) {
      // The shards fly from the grass back into the window.
      const q = smooth(0, 1, clamp(k * 1.35 - cell(i, 185) * 0.35));
      if (q < 1)
        put(
          lerp(mx + (cell(i, 186) - 0.5) * 42, mx + (cell(i, 187) - 0.5) * 7, q) - L,
          lerp(248 + cell(i, 188) * 9, my + (cell(i, 189) - 0.5) * 9, q) - arch(q) * 9 + oy,
          ink(i % 3 ? WHITE : LAMP, 7),
        );
    }
}
onto('lawn', baseball);
const swing =
  (what, kind) =>
  ({ n }) => {
    pitch(clock - 0.8, kind);
    say(what, n);
  };
gag('baseball', {
  colour: 'green',
  title: 'GRAND SLAM, SMALL WINDOW',
  about: "The kids hit a baseball through a neighbor's window.",
  dry: true,
  hint: `THAT KID HITS HARD. ${TAP} THEM 3 TIMES.`,
  clicks: 3,
  where: [[380, 236, 492, 290]],
  when: () => !(clock - GAME.benched < 0.3),
  otherwise: ({ n }) =>
    say(
      timeOut()
        ? 'TIME OUT! ICE CREAM!'
        : HOMETIME.on
          ? 'GAME OVER. DINNER.'
          : 'WE ARE NOT EVEN THERE YET!',
      n,
    ),
  on: () => GAME.kind === 'smash' && clock - GAME.at < 9,
  during: EXCUSES,
  before: [swing('BATTER UP!', 'hit'), swing('SWING FOR THE FENCES!', 'hit')],
  start: swing('WATCH THIS ONE!', 'smash'), // The ball goes through a window.
});
