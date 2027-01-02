/* ---------- Ken stops, mows a lawn in stripes, and trims a hedge into a shape ---------- */
const KEN = { h: 25, top: K.KELLY, leg: K.TAN, skin: K.SKINA, hair: K.GREY, hat: K.KELLY, push: 1 },
  YARD = act(0, { plan: null, lawn: null, shape: '' }),
  EARLIER = [],
  YARDSTOP = stops(8),
  GROWSBACK = 75,
  MOWER = 21; // MOWER: how far it extends in front of him.
// The lawns that can be mowed (from, to, and the rows) and the bushes that can be trimmed, in the rows of our side.
const LAWNS = [
  { door: 0, mow: [77, 117], rows: [274, 278, 282], bush: [97, 272] },
  { door: 1, mow: [139, 207], rows: [266, 270, 274, 278, 282], bush: [239, 270] },
  { door: 0, mow: [21, 52], rows: [274, 278, 282], bush: [10, 274] },
  { door: 2, mow: [312, 352], rows: [274, 278, 282], bush: [331, 269] },
]; // stop: where the truck stands, if a tree prevents it from stopping right in front.
const SHAPES = {
  bunny: ['IS THAT A BUNNY?', 'IT CONVERGED ON A BUNNY.'],
  llama: ['IS THAT A LLAMA?', 'OPEN WEIGHTS. OPEN HEDGES.'],
  cube: ['IS THAT A CUBE?', 'TECHNICALLY IT IS A TENSOR.'],
  duck: ['WHY IS IT A DUCK?', 'I DUCK TYPED IT.'],
};
// The mown lawn: only grass and the flowers in it. He goes around shrubs. Every other stripe looks lighter, because the grass lies in the other direction.
const grassy = (x, y) => {
  const v = madeOf(mid.at(x, y));
  if (v === GRASS) return true;
  if (v === HEDGE || v < 0) return false;
  let n = 0;
  for (let b = -2; b < 3; b++)
    for (let a = -2; a < 3; a++) n += madeOf(mid.at(x + a, y + b)) === GRASS;
  return n > 13;
};
const mown = (o) =>
  once(o, 'mown', () =>
    drawing(o.mow[1] - o.mow[0], o.rows.length * 4, 0, 0, (p) => {
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++)
          if (grassy(x + o.mow[0], y + o.rows[0] - NARROW - 3))
            p.put(
              x,
              y,
              GRASS,
              (((y >> 2) + 1) & 1 ? 3.8 : 2.9) +
                (cell(x, y * 3 + 646) - 0.5) * 0.7 -
                ((y & 3) === 3 ? 0.5 : 0),
            );
    }),
  );
const MOWN = brush(
  `int v = sprite(AT); float x = float(AT.x) + cell(AT.y, 647) * 5.; if (v == 0 || AT.y / 4 != int(K.w) || x < K.x || x > K.z || cell(AT.x * 7, AT.y * 5) > K.y) discard; solid(ink(v), v);`,
); // One stripe, as far as he has mown it. Later it grows back blade by blade.
const topiary = sheet(34, 44, 17, 40, (p, shape) => {
  // Large enough to cover the original bush.
  const G = HEDGE,
    leafy = (x, y, a, b, q = 4.6) => p.ell(x, y, a, b, G, q, 0.12, 1.2);
  if (shape === 'cube') {
    p.box(-11, -19, 9, 0, G, (x, y) => 4.4 + ((x + y) & 1 ? 0.5 : 0));
    p.poly(
      [
        [-11, -19],
        [-6, -24],
        [14, -24],
        [9, -19],
      ],
      G,
      6.6,
    );
    p.poly(
      [
        [9, -19],
        [14, -24],
        [14, -5],
        [9, 0],
      ],
      G,
      2.4,
    );
    return;
  }
  leafy(0, -8, 12, 8.6);
  if (shape === 'bunny') {
    leafy(-7, -19, 5.4, 5);
    leafy(-9.4, -28, 1.9, 6, 5);
    leafy(-5, -28, 1.9, 6, 5);
    leafy(11, -10, 3, 3, 6);
    p.put(-9, -20, DARK, 1);
    p.put(-6, -20, DARK, 1);
  }
  if (shape === 'llama') {
    p.tube(-8, -10, -9, -28, 3, 2.6, G, 4.8);
    leafy(-10.4, -30, 4, 3, 5.4);
    leafy(-8, -34, 1.2, 2.6, 5.6);
    leafy(-11.4, -34, 1.2, 2.6, 5.6);
    p.put(-12, -31, DARK, 1);
  }
  if (shape === 'duck') {
    leafy(-8, -20, 5, 4.8);
    p.box(-17, -20, -12, -18, G, 7);
    p.poly(
      [
        [9, -12],
        [16, -17],
        [13, -7],
      ],
      G,
      5,
    );
    p.put(-10, -21, DARK, 1);
  }
});
const mower = sheet(20, 18, 6, 15, (p, f) => {
  p.line(-5, -11, 1, -4, K.GREY, 4);
  p.box(-1, -6, 9, -2, K.RED, 5);
  p.box(1, -9, 6, -6, K.INK, 3);
  p.put(3, -10, K.GREY, 6);
  for (const x of [0, 8]) {
    p.ell(x, -1.4, 1.9, 1.9, K.INK, 2);
    p.put(x, -2 + (f & 1), K.GREY, 6);
  }
});
const trimmer = drawing(16, 8, 1, 5, (p) => {
  p.box(0, -3, 4, 1, K.GOLD, 5);
  p.box(4, -2, 14, 0, K.GREY, 6);
  for (let x = 5; x < 14; x += 2) p.put(x, -3, K.SNOW, 7);
});
function yardWork() {
  const { M } = lookingAt(),
    near = LAWNS.filter(
      ({ door, mow, bush }) =>
        [...mow, bush[0]].every((x) => onScreen(x - M, -10)) && freeHouse(door),
    ),
    o = near.length > 1 ? freshPick(LAWNS, (l) => (near.includes(l) ? 1 : 0)) : near[0];
  if (!o) return false;
  const [x0, x1] = o.mow,
    park = parkAt(YARDSTOP, clamp((x0 + x1) / 2 - 84, inView(6), inView(W - 94)));
  if (!park) return false;
  const { at: truck, still } = park,
    back = [truck + fromNose(88 + INCLINE + 15), 326 - park.aside],
    more = [park.box],
    [bx, by] = o.bush,
    side = bx > (x0 + x1) / 2 ? -1 : 1,
    spot = [bx + side * 17, by + 3];
  const bed = { more, wide: 9, high: 12, clear: 15 },
    inside = [truck + fromNose(58), 326 - park.aside];
  const steps = [{ way: wayTo(back, [x0, o.rows[0]], { ...bed, out: inside }), doing: 'push' }];
  o.rows.forEach((y, i) => {
    // The mower stays within the row, and he walks around it to turn. He mows around obstacles.
    const right = !(i & 1),
      a = [right ? x0 : x1, y],
      b = [right ? x1 - MOWER : x0 + MOWER, y],
      free = Array.from({ length: Math.ceil((x1 - x0) / 4) }, (_, k) => x0 + k * 4).every((x) =>
        roomFor(x, y, 5),
      );
    if (i)
      steps.push({
        way: route([[right ? x0 + MOWER : x1 - MOWER, o.rows[i - 1]], a]),
        speed: 26,
        doing: 'turn',
      });
    steps.push({
      way: free ? route([a, b]) : wayTo(a, b, { more, wide: 9 }),
      speed: 34,
      doing: 'mow',
      row: i,
    });
  });
  const facing_ = o.rows.length & 1 ? 1 : -1,
    last = [facing_ > 0 ? x1 - MOWER : x0 + MOWER, o.rows[o.rows.length - 1]];
  steps.push(
    { way: wayTo(last, spot), doing: 'walk' },
    { at: spot, secs: 5, d: -side, doing: 'trim' },
    { at: spot, secs: 4.4, d: -side, doing: 'admire' },
    { way: wayTo(spot, last), doing: 'walk' },
    { way: wayTo(last, back, { ...bed, into: inside }), speed: 40, doing: 'push' },
  );
  const plan = errand(steps),
    shape = freshPick(SHAPES),
    [ask, reply] = SHAPES[shape],
    at = still + 0.8,
    till = plan.secs,
    before = [...EARLIER, { ...YARD }].filter((y) => playing(y) && y.plan && y.lawn !== o);
  EARLIER.splice(0, Infinity, ...before);
  Object.assign(YARD, {
    plan,
    way: steps[0].way,
    shape,
    at,
    lawn: o,
    left: last,
    faces: facing_,
    stay: till + GROWSBACK,
  });
  leavesAt(YARDSTOP, at + till + 0.7);
  const t = whenIn(at, plan),
    door = 'door' + o.door;
  play([
    ['yardtruck', 'KEN HERE. I HEAR SOMETHING IS OVERGROWN.', park.wait + 0.6],
    [door, 'JUST A LIGHT TRIM, PLEASE.', at - clock + 2.4],
    ['ken', 'PRUNING. IT IS WHAT I DO.', t('mow') + 1.6],
    [door, ask, t('admire') - 0.6],
    ['ken', reply, t('admire') + 1.6],
    ['kory', 'CAN KEN DO MY CODEBASE NEXT?', t('admire') + 4.4],
  ]);
  return true;
}
afoot(() => rampDown(YARD.way, YARD.plan ? unloads({ at: YARD.at, stay: YARD.plan.secs }) : 0));
afoot((t) => {
  const y = YARD; // He doesn't wait for anybody. Walkers stop for the mower (pushes).
  const o = y.plan?.now(t - y.at);
  if (!o || t - y.at > y.plan.secs) return [];
  const pushing = ['push', 'mow', 'turn'].includes(o.doing),
    a = t - y.at,
    all = [],
    shakes = o.doing === 'trim' ? (t * 14) & 1 : 0;
  if (!pushing)
    all.push({ x: y.left[0] + y.faces * 13, y: y.left[1] - 0.5, d: y.faces, p: mower(0) });
  all.push({
    ...o,
    moving: o.moving || o.doing === 'mow',
    who: KEN,
    name: 'ken',
    tall: 25,
    pushes: pushing ? MOWER : 0,
    then(X, Y, d) {
      if (pushing) {
        cast(
          mower(t * 12),
          X + d * 13,
          Y +
            heightAt(o.x, o.y) -
            heightAt(o.x + d * 13, o.y) +
            (o.doing === 'mow' && (t * 16) & 1 ? -1 : 0),
          d,
        );
        if (o.doing === 'mow')
          stream(
            t,
            16,
            1.5,
            (q, i) =>
              put(
                X + d * (6 - q * 16) + (cell(i, 641) - 0.5) * 6,
                Y - 3 - arch(q) * (4 + cell(i, 642) * 9),
                ink(LEAF, 5 + (i & 1)),
                (15 * (1 - q)) | 0,
              ),
            640,
          );
      }
      if (o.doing === 'trim') {
        blit(trimmer, X + d * 8, Y - 14 - Math.sin(a * 1.7) * 6 + shakes, d);
        stream(
          t,
          26,
          1.3,
          (q, i) => {
            const [bx] = y.lawn.bush,
              L = lookingAt().M;
            put(
              bx - L + (cell(i, 644) - 0.5) * 24 + Math.sin(q * 8 + i) * 3,
              Y - 26 * (1 - q) * cell(i, 645) - 3,
              ink(i & 1 ? LEAF : HEDGE, 6),
              (15 * (1 - q * 0.6)) | 0,
            );
          },
          643,
        );
      }
    },
  });
  return all;
});
// The stripes and the trimmed hedge. Both grow back, including those of his previous visit (EARLIER).
function yard(y, t, L) {
  if (!playing(y, t) || !y.plan) return;
  const a = t - y.at,
    {
      mow: [x0, x1],
      rows,
      bush: [bx, by],
    } = y.lawn,
    grown = smooth(y.stay - 6, y.stay, a),
    up = oy - NARROW;
  const art = mown(y.lawn),
    long = x1 - x0;
  rows.forEach((r, i) => {
    const { begins, takes } = y.plan.steps.find((o) => o.row === i),
      k = clamp((a - begins) / takes),
      done = k && lerp(MOWER, long + 6, k);
    if (k > 0 && grown < 1)
      lyingAt(r + up, () =>
        MOWN(x0 - L, rows[0] - 3 + up, art.w, art.h, {
          art,
          row: LUT,
          k: [i & 1 ? long + 6 - done : 0, 1 - grown, i & 1 ? long + 6 : done, i],
        }),
      );
  });
  const trim = y.plan.when('trim'),
    k = clamp((a - trim) / 5);
  if (k <= 0) return;
  const h = Math.round(42 * k),
    p = topiary(y.shape);
  if (grown < 1)
    groundedAt(by + up, () =>
      TRIMMED(bx - L - p.ox, by + up - p.oy, p.w, p.h, {
        art: p,
        row: LUT,
        k: [42 - h, 1 - grown, 0, 0],
      }),
    );
}
const TRIMMED = brush(
  `int v = sprite(AT); if (v == 0 || float(AT.y) < K.x || cell(AT.x * 7, AT.y * 5) > K.y) discard; solid(ink(v), v);`,
); // The shape appears from the ground up, and later grows back into a bush leaf by leaf.
onto(
  'lawn',
  (t, L) => {
    for (const y of [...EARLIER, YARD]) yard(y, t, L);
  },
  -4,
);
const KENSAYS = [
  'THE BIG ONES? I MOW. I DO NOT CLIMB.',
  'I ONLY DO REAL TREES. NOT DECISION TREES.',
  'I DO NOT HAVE A LAWN. I HAVE A BALCONY.',
  'THE STRIPES ARE FREE. SWIRLS COST EXTRA.',
];
gag('yardtruck', {
  walks: true,
  colour: 'lime',
  title: 'HEDGE FUND',
  about: 'The lawn guy mows a lawn and cuts a hedge into a shape.',
  kinds: {
    bunny: ['BUNNY', 'It became a bunny.'],
    llama: ['LLAMA', 'It became a llama.'],
    cube: ['CUBE', 'It became a cube.'],
    duck: ['DUCK', 'It became a duck.'],
  },
  kind: () => YARD.shape,
  dry: true,
  soaked: 'MOWING IN THIS? I WOULD NEED A BOAT.',
  hello: 'PULLING OVER!',
  where: ['road'],
  comes: YARDTRUCK,
  hint: `THE LAWN GUY! ${TAP} THE TRUCK.`,
  hinted: { passing: true },
  on: YARDSTOP,
  during: KENSAYS,
  busy: KENSAYS,
  start: yardWork,
});
clicks({
  ken: lines(
    'MIND THE CLIPPINGS.',
    'I BLOW THE LEAVES NEXT DOOR. NEXT DOOR BLOWS THEM BACK.',
    'I HAVE A GREEN THUMB AND A RED MOWER.',
  ),
});
occupies(() => (YARD.plan && clock < YARD.at + YARD.plan.secs ? YARD.lawn.door : null));
