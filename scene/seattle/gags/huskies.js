/* ---------- Dubs, the husky of the University of Washington, on a walk with his handler. A click brings the marching band, and a Washington State graduate has to watch. Dog, handler and uniforms are drawn from photos ---------- */
const DAWGWALK = stroller({
    name: 'dubs',
    row: 369,
    speed: 15,
    every: [60, 150],
    first: 20 + Math.random() * 60,
  }),
  HANDLER = {
    h: 26,
    top: K.PLUM,
    leg: K.INK,
    skin: K.SKINA,
    hair: K.BROWN,
    pony: 1,
    shoe: K.SNOW,
    lead: 1,
    bold: 1,
    slim: 0.95,
  }; // a purple hoodie with a gold W, black leggings, white sneakers
const dabbed = (o, f) => {
  const p = person(o, f);
  let n = 0,
    x = 0,
    y = 99;
  for (let v = -24; v < -12; v++)
    for (let u = -3; u < 6; u++)
      if (madeOf(p.at(u, v)) === K.PLUM) {
        if (v < y) y = v;
        x += u;
        n++;
      }
  const u = Math.round(x / (n || 1)) + 1;
  for (const [a, b] of [
    [-1, 2],
    [0, 3],
    [1, 2],
  ])
    if (p.at(u + a, y + b)) p.put(u + a, y + b, K.GOLD, 7);
  return p;
};
// Black above, white below, with white legs, a white face and a black cap. His tail curls over his back, and he wears a purple bandana. cap: what he holds in his mouth at the end.
const dubs = creature('dubs', 46, 36, 22, 31, (p, f, still, cap) => {
  const a = (f / 8) * TURN,
    sw = still ? 0 : Math.sin(a),
    by = -9 - (still ? 0 : Math.max(0, sw) * 1.4),
    leg = (x, th, d) => {
      const k = joint(x, by + 1.6, th, 3.8),
        ft = joint(k[0], k[1], th * 0.4, 3.6);
      p.tube(x, by + 1, k[0], k[1], 2, 1.5, K.SNOW, 5.4 - d);
      p.tube(k[0], k[1], ft[0], Math.min(-0.8, ft[1]), 1.5, 1.5, K.SNOW, 6 - d);
    };
  leg(-5, -sw * 0.7 + 0.15, 1.6);
  leg(5, sw * 0.7 + 0.1, 1.6);
  const w = still ? Math.sin(a) * 1.2 : 0;
  p.tube(-8, by - 2, -11.4, by - 7, 2.2, 2.6, K.INK, 2.6);
  p.tube(-11.4, by - 7, -7.6 + w, by - 10.4, 2.6, 2, K.INK, 2.4);
  p.tube(-7.6 + w, by - 10.4, -5 + w, by - 8, 1.8, 1.2, K.SNOW, 6); // up, and over
  p.ell(-4.4, by, 5, 4.5, K.INK, 2.6, 0.1);
  p.ell(0.6, by - 0.2, 5, 4.4, K.INK, 2.8, 0.1);
  p.ell(5, by - 0.4, 4.6, 5, K.INK, 2.6, 0.1);
  for (let x = -8; x < 9; x++)
    for (let y = Math.round(by + 1); y < by + 5; y++)
      if (p.at(x, y)) p.put(x, y, K.SNOW, y < by + 2 ? 5 : 6);
  p.ell(7.6, by + 0.6, 2.8, 4, K.SNOW, 6.4, 0.1);
  leg(-6, sw * 0.7 + 0.05, 0);
  leg(6.4, -sw * 0.7, 0);
  const hx = 10,
    hy = by - 8 + (still ? Math.sin(a) * 0.5 : -sw * 0.5);
  for (const k of [-2.6, 2]) {
    p.poly(
      [
        [hx + k - 1.8, hy - 2.6],
        [hx + k, hy - 7.6],
        [hx + k + 2, hy - 2.6],
      ],
      K.INK,
      2,
    );
    p.put(hx + k, hy - 5, K.PINK, 4);
  }
  p.tube(6, by - 3, hx - 1, hy + 1, 3.4, 3.2, K.INK, 2.8);
  p.ell(hx, hy, 4.7, 4.3, K.INK, 2.4, 0.1);
  p.ell(hx + 1.2, hy + 1.4, 3.5, 2.8, K.SNOW, 6.6);
  p.put(hx - 1, hy - 1.6, K.SNOW, 7);
  p.put(hx + 2, hy - 1.6, K.SNOW, 7);
  p.put(hx - 1, hy - 0.6, K.INK, 0);
  p.put(hx + 2, hy - 0.6, K.INK, 0); // the two white dots above his eyes
  p.ell(hx + 4, hy + 1.6, 2.5, 1.8, K.SNOW, 6.8);
  p.box(hx + 5, hy, hx + 7, hy + 2, K.INK, 1);
  if (!cap) p.box(hx + 3, hy + 3, hx + 5, hy + 5, K.PINK, 5.4);
  p.poly(
    [
      [4, by - 4.6],
      [11.4, by - 3],
      [8.6, by + 3],
    ],
    K.PLUM,
    4.6,
  );
  p.line(4, by - 4.6, 11.4, by - 3, K.PLUM, 6);
  p.put(8, by - 1.4, K.GOLD, 7); // the bandana
  if (cap) {
    p.ell(hx + 7, hy + 4, 3, 2, K.RED, 3.4);
    p.line(hx + 7, hy + 5.4, hx + 12, hy + 5.4, K.RED, 2);
    p.put(hx + 7, hy + 4, K.GREY, 7);
  }
  p.neck = [5, by - 5];
});
/* The band: white jackets with a purple W, purple trousers with a gold stripe, white gloves and shoes, and a white hat with a purple band and gold tinsel. */
const BANDSMEN = [K.SKINA, K.SKINB, K.SKINC, K.SKINA, K.SKIND].map((skin, i) => ({
  h: 24,
  top: K.SNOW,
  leg: K.PLUM,
  skin,
  hair: [K.BROWN, K.INK, K.INK, K.BLOND, K.INK][i],
  shoe: K.SNOW,
  lead: 1,
  bold: 1,
}));
const uniformed = (o, f) => {
  const p = person(o, f),
    at = (x, y) => madeOf(p.at(x, y));
  for (let y = -11; y < -1; y++) {
    let last = null;
    for (let x = -12; x < 13; x++) if (p.at(x, y) && at(x, y) === K.PLUM) last = x;
    if (last !== null) p.put(last - 1, y, K.GOLD, 6);
  }
  const [hx, hy] = p.hand;
  p.box(hx - 1, hy - 1, hx + 1, hy + 1, K.SNOW, 7);
  let chest = 99;
  for (let y = -24; y < -8 && chest === 99; y++) if (p.at(1, y) && at(1, y) === K.SNOW) chest = y;
  for (const [u, v] of [
    [-1, 2],
    [1, 2],
    [-1, 3],
    [0, 3],
    [1, 3],
  ])
    if (p.at(u, chest + v)) p.put(u, chest + v, K.PLUM, 4);
  p.brow = [1, -24];
  return p; // The row of the hat. It doesn't follow the small movements of the head, because a stiff hat would only appear to shake.
};
const shako = sheet(16, 20, 7, 17, (p, sway) => {
  p.box(-3, -5, 3, 1, K.SNOW, 6.6);
  p.box(-3, -5, 3, -4, K.SNOW, 7);
  p.box(-3, -2, 3, 0, K.PLUM, 4);
  p.box(2, 0, 5, 1, K.INK, 1);
  p.put(1, -3, K.GOLD, 7);
  p.tube(0, -6, sway * 0.5, -8, 1.2, 1.8, K.GOLD, 5.4);
  for (const [x, y] of [
    [-2, -8],
    [2, -9],
    [0, -11],
    [-1, -10],
  ])
    p.put(x + sway * 0.6, y, K.GOLD, 7);
});
const INSTRUMENTS = {
  trumpet: (p) => {
    p.box(0, -8, 9, -7, K.GOLD, 6.4);
    p.box(2, -7, 6, -5, K.GOLD, 4.4);
    p.poly(
      [
        [8, -9],
        [12, -11],
        [12, -5],
        [8, -7],
      ],
      K.GOLD,
      7,
    );
  },
  sax: (p) => {
    p.line(0, -8, 3, -7, K.GOLD, 6, 2);
    p.tube(3, -7, 4, 1, 1, 1.4, K.GOLD, 5.4);
    p.tube(4, 1, 8, 0, 1.6, 1.8, K.GOLD, 5);
    p.tube(8, 0, 9, -4, 1.8, 2.6, K.GOLD, 6.6);
  },
  trombone: (p) => {
    p.box(-1, -8, 15, -7, K.GOLD, 6.4);
    p.box(4, -5, 15, -4, K.GOLD, 5);
    p.box(14, -8, 15, -4, K.GOLD, 6);
    p.poly(
      [
        [2, -8],
        [-3, -11],
        [-3, -5],
      ],
      K.GOLD,
      7,
    );
  },
  tuba: (p) => {
    p.tube(-8, 2, -10, -8, 1.8, 1.8, K.GREY, 6.4);
    p.tube(-10, -8, -6, -17, 1.8, 2, K.GREY, 6.4);
    p.tube(-8, 3, 3, 3, 2, 1.8, K.GREY, 5);
    p.tube(3, 3, 3, -6, 1.6, 1, K.GREY, 6);
    p.ell(-2, -20, 7, 6.4, K.SNOW, 6.6);
    p.ell(-2, -20, 5.6, 5, K.PLUM, 4);
    for (const [x, y] of [
      [-5, -22],
      [-5, -21],
      [-4, -20],
      [-3, -19],
      [-2, -20],
      [-1, -19],
      [0, -20],
      [1, -21],
      [1, -22],
      [-2, -21],
    ])
      p.put(x, y, K.GOLD, 7);
  },
  drum: (p) => {
    p.ell(7, 0, 7.6, 8, K.SNOW, 6);
    p.ell(7, 0, 6.4, 6.8, K.SNOW, 7);
    for (const [x, y] of [
      [3, -3],
      [3, -2],
      [4, -1],
      [4, 0],
      [5, 1],
      [6, 0],
      [7, -1],
      [8, 0],
      [9, 1],
      [10, 0],
      [10, -1],
      [11, -2],
      [11, -3],
      [5, 2],
      [9, 2],
    ])
      p.put(x, y, K.PLUM, 4);
    p.ell(0, 0, 1.6, 7.6, K.PLUM, 4);
  },
};
const instrument = sheet(40, 42, 18, 30, (p, name) => INSTRUMENTS[name](p)),
  ALLPLAY = ['trumpet', 'sax', 'trumpet', 'trombone', 'tuba', 'drum', 'sax', 'trumpet', 'tuba'];
const wFlag = sheet(30, 24, 2, 21, (p, f) => {
  for (let x = 1; x < 25; x++) {
    const r = Math.round(Math.sin(x * 0.36 - (f / 8) * TURN) * (x / 25) * 2);
    for (let y = -19; y < -5; y++)
      p.put(x, y + r, K.PLUM, 4.4 - Math.cos(x * 0.36 - (f / 8) * TURN));
    for (const [u, v] of pattern(['##...##', '##.#.##', '##.#.##', '#######', '.##.##.']))
      if (u + 9 === x) p.box(x, v * 2 - 17 + r, x + 1, v * 2 - 15 + r, K.GOLD, 7);
  }
});
const BANDTIME = act(0, {
    d: 1,
    mid: 0,
    half: 0,
    comes: 0,
    sets: 0,
    band: [],
    ways: null,
    cap: Infinity,
    rival: null,
    open: false,
  }),
  BANDSTREET = closure(),
  STEPPING = 38,
  BANDROWS = [323, 339],
  BANDGAP = 25;
const WSUALUM = {
    h: 22,
    top: K.RED,
    leg: K.GREY,
    skin: K.SKINA,
    hair: K.BROWN,
    hat: K.RED,
    bold: 1,
  },
  CAPLESS = { ...WSUALUM, hat: undefined, poses: null };
// The distance between the band and the place where it stops. It marches in, plays, and marches on.
const bandAt = (t) => {
  const b = BANDTIME,
    a = t - b.at;
  return a < b.comes
    ? -b.d * STEPPING * (b.comes - a)
    : a < b.sets
      ? 0
      : b.d * STEPPING * (a - b.sets);
};
function strikeUp(x, row) {
  const b = BANDTIME,
    { M } = lookingAt(),
    [lo, hi] = streetEnds(),
    d = x > (lo + hi) / 2 ? -1 : 1,
    cols = clamp(Math.floor((W * 0.5) / BANDGAP), 4, 10),
    half = (cols * BANDGAP) / 2,
    mid = M + clamp(W / 2 - d * 24, half + 6, W - half - 6),
    far = d > 0 ? mid - lo + half + 30 : hi - mid + half + 30;
  Object.assign(b, {
    at: clock,
    open: true,
    d,
    mid,
    half,
    comes: far / STEPPING,
    cap: Infinity,
    band: BANDROWS.flatMap((y, r) =>
      Array.from({ length: cols }, (_, i) => ({
        x: ((i + 0.5) / cols - 0.5) * half * 2 + (r ? BANDGAP / 2 : 0),
        y,
        o: BANDSMEN[(i * 2 + r * 3) % 5],
        plays: ALLPLAY[(i * 4 + r * 2) % 9],
        id: i + r * cols,
      })),
    ),
  });
  b.band = b.band.filter(Boolean);
  b.band.filter((o) => o.y === BANDROWS[1])[cols >> 1].name = 'bandsman0';
  const wants = mid + d * (half + 40),
    open =
      Array.from({ length: 40 }, (_, i) => wants + (i & 1 ? -1 : 1) * (i >> 1) * 5).find(
        (u) =>
          u - M > (d > 0 ? 20 : 74) &&
          u - M < W - (d > 0 ? 74 : 20) &&
          [0, 12, 24, 36].every((v) => roomFor(u + d * v, 343)),
      ) ?? clamp(wants, M + 26, M + W - 26); // It doesn't stop behind a parked car.
  b.ways = wayTo([x, row], [open, 343]);
  b.lead = b.ways.at(1).x;
  const post = [clamp(b.lead + d * 60, M + 12, M + W - 12), 354],
    out = wayTo([d > 0 ? hi + 20 : lo - 20, 368], post),
    pace = Math.max(36, out.long / (b.comes + 1.5)),
    leaves = Math.max(0.1, b.comes + 1.5 - out.long / pace); // On our side, from the other end of the street.
  const quarrel = nextLine(APPLECUP, 'applecup'),
    talks = b.comes + 3,
    ends = talks + quarrel.length * 2.5;
  b.cap = ends + 0.3;
  b.sets = b.cap + 5.6;
  b.stay = b.sets + (half * 2 + hi - lo) / STEPPING + 3;
  b.rival = errand([
    { at: [hi + 90, 368], secs: leaves, doing: 'away' },
    { way: out, speed: pace, doing: 'comes' },
    { at: post, d: -d, secs: Math.max(1, b.cap + 7 - leaves - out.long / pace), doing: 'moans' },
    { way: out, from: 1, to: 0, speed: 30, doing: 'home' },
  ]);
  b.stay = Math.max(b.stay, b.rival.secs + 0.2);
  play([
    ['bandsman0', 'BOW DOWN TO WASHINGTON!', Math.max(1, b.comes - 2.5)],
    ['handler', 'GO DAWGS!', b.comes],
    ...quarrel.map(([who, text], i) => [who, text, talks + i * 2.5]),
    ['dubs', 'YOINK.', b.cap + 0.2],
    ['cougar', 'MY HAT! BAD DOG! BAD!', b.cap + 1.8],
    [
      'kory',
      nextLine(
        ['THAT IS THE APPLE CUP RIGHT THERE.', 'WINNER TAKES ALL. ESPECIALLY THE HAT.'],
        'yoink',
      ),
      b.cap + 4.2,
    ],
  ]);
}
const APPLECUP = [
  [
    ['cougar', 'OH NO. HUSKIES. GO COUGS!'],
    ['handler', 'YOU WENT TO WSU? I AM SO SORRY.'],
    ['cougar', 'BEST SEVEN YEARS OF MY LIFE.'],
    ['kory', 'STILL NOT CONVERGED.'],
  ],
  [
    ['cougar', 'YOU LEFT US FOR THE BIG TEN!'],
    ['bandsman0', 'IT HAS 18 TEAMS. WE CAN COUNT.'],
    ['cougar', 'WE HAD ONE FRIEND LEFT. OREGON STATE.'],
    ['kory', 'A MIXTURE OF TWO EXPERTS.'],
  ],
  [
    ['cougar', 'CAN YOU PLAY SOMETHING ELSE?'],
    ['bandsman0', 'WE WERE TRAINED ON ONE SONG.'],
    ['cougar', 'I CAN HEAR IT IN MY SLEEP!'],
    ['handler', 'THAT IS CALLED TRANSFER LEARNING.'],
  ],
];
const note = (x, y, l) => {
  const c = pack([255, 214, 90]);
  x = Math.round(x);
  y = Math.round(y);
  fill(x, x + 2, y, y + 2, c, l);
  fill(x + 2, x + 3, y - 4, y + 1, c, l);
  fill(x + 3, x + 4, y - 4, y - 2, c, l);
};
const leash = (X, Y, hand, d, x1, y1) => cable(X + d * hand[0], Y + hand[1], x1, y1, 2);
afoot((t) => {
  const b = BANDTIME,
    on = playing(b, t),
    w = DAWGWALK,
    all = [];
  const pair = (x, y, d, s, stands, hop = 0) => {
    const o = pose(HANDLER, stands ? -1 : footing(s / stride(26)), dabbed),
      f = Math.floor(stands ? t * 7 : s / 3.4) & 7,
      cap = on && t - b.at > b.cap + 0.55,
      dog_ = dubs(f, !!stands, cap);
    all.push({
      x,
      y,
      d,
      p: o,
      name: 'handler',
      tall: 26,
      then: (X, Y) =>
        leash(X, Y, o.hand, d, X + d * 24 + d * dog_.neck[0], Y + dog_.neck[1] + 1 - hop),
    });
    all.push({ x: x + d * 24, y: y + 1.4, d, p: dog_, name: 'dubs', tall: 22, hop });
  };
  if (!on) {
    const o = w.walk(t, !HOMETIME.rain);
    if (o) pair(o.x, 369, o.d, o.s, o.stands);
    return all;
  }
  w.rest(t, 90, 180);
  const a = t - b.at,
    [lo, hi] = streetEnds(),
    gone = bandAt(t),
    off = a > b.sets,
    k = clamp((a * 40) / b.ways.long),
    at = strides(b.ways, k * b.ways.long);
  {
    const x = off ? b.lead + gone : at.x,
      jump = clamp((a - b.cap) / 0.6);
    if (x > lo - 70 && x < hi + 70)
      pair(
        x,
        at.y,
        k < 1 ? at.d : b.d,
        off ? Math.abs(gone) : k * b.ways.long,
        k === 1 && !off,
        arch(jump) * 9,
      );
  }
  const marching = gone !== 0,
    beat_ = marching ? Math.abs(gone) / stride(24) : t * 1.3;
  for (const o of b.band) {
    // All of them march in step.
    const x = b.mid + o.x + gone;
    if (x < lo - 30 || x > hi + 30) continue;
    const p = pose(o.o, marching ? footing(beat_) : -1, uniformed),
      sway = Math.round(Math.sin(beat_ * TURN + o.id * 0.2) * 1.4);
    all.push({
      x,
      y: o.y,
      d: b.d,
      p,
      name: o.name,
      tall: 24,
      hop: marching ? 0 : Math.max(0, Math.sin(t * 8.2)) * 1.2,
      then(X, Y, d) {
        const big = o.plays === 'tuba',
          [hx, hy] = big ? [0, p.hand[1]] : p.hand;
        blit(instrument(o.plays), X + d * hx, Y + hy, d);
        blit(shako(sway), X + d * p.brow[0], Y + p.brow[1], d);
        if (o.id % 5 === 1)
          stream(
            t + o.id,
            1.3,
            1.8,
            (q, i) => note(X + d * 8 + Math.sin(q * 6 + i) * 4, Y - 34 - q * 20, 15 * (1 - q)),
            890,
          );
      },
    });
  }
  {
    const x = b.mid + b.d * (b.half + 10) + gone,
      p = pose(BANDSMEN[0], marching ? footing(beat_) : -1, uniformed);
    if (x > lo - 30 && x < hi + 30)
      all.push({
        x,
        y: 329,
        d: b.d,
        p,
        tall: 24,
        then(X, Y, d) {
          const [hx, hy] = p.hand,
            u = X + d * hx;
          fill(u, u + 1, Y + hy - 30, Y + hy + 3, ink(K.GOLD, 6));
          blit(wFlag(Math.floor(t * 9) & 7), u, Y + hy - 11);
          blit(shako(0), X + d * p.brow[0], Y + p.brow[1], d);
        },
      });
  } // The flag goes ahead. It follows the wind like all other flags, in whichever direction they march.
  const q = b.rival.now(a);
  if (q && q.doing !== 'away') {
    const lost = a > b.cap + 0.1;
    all.push({
      ...q,
      who: lost ? CAPLESS : WSUALUM,
      name: 'cougar',
      hop: lost && q.doing === 'moans' && a < b.cap + 4 ? Math.abs(Math.sin(t * 9)) * 3 : 0,
    });
  }
  return all;
});
const DAWGSAY = [
  'WOOF. THAT IS WOOF FOR TOUCHDOWN.',
  'I HAVE MY OWN PARKING SPOT. DO YOU?',
  'HUSKY IS A STATE OF MIND. I AM A MALAMUTE.',
];
gag('dubs', {
  colour: 'violet',
  title: 'MIXTURE OF HUSKIES',
  about:
    'Dubs brought the whole Husky marching band, and somebody who went to Washington State had to listen.',
  kind: () => (playing(BANDTIME) ? '' : null),
  where: ['road', 'nearwalk', 'farwalk'],
  clicks: 2,
  dry: true,
  soaked: 'THE TUBAS FILL UP.',
  finishes: true,
  hint: 'IS THAT DUBS? THE REAL DUBS? PET HIM TWICE!',
  hinted: { passing: true },
  hello: 'AWOOOOOO!',
  on: [BANDTIME, BANDSTREET],
  before: [DAWGSAY],
  busy: DAWGSAY,
  during: 'AWOOOO!',
  always({ cx, z }) {
    hearts(cx, z.y0);
  },
  start({ z }) {
    const x = middle(z) + lookingAt().N;
    close(BANDSTREET, BANDTIME, () => strikeUp(x, 369), ['road', 'nearwalk', 'farwalk']);
  },
});
clicks({
  handler: lines(
    'HE RUNS THE FOOTBALL TEAM. I RUN AFTER HIM.',
    'I TRAIN ONE-ARMED SPRINTS FOR THIS.',
    'NO, YOU CANNOT HAVE HIM.',
  ),
  bandsman: lines(
    'THE PLUME WEIGHS MORE THAN THE TROMBONE.',
    'LEFT! LEFT! LEFT, RIGHT, LEFT!',
    'WE PRACTICED THIS 10,000 TIMES. SUPERVISED.',
  ),
  cougar: lines('GO COUGS!', 'PULLMAN IS LOVELY. BOTH STREETS.', 'I ONLY CAME OUT FOR THE PAPER.'),
});
