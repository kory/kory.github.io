/* ---------- the large evergreens. A click starts one of four gags. They take turns, in an order that is chosen when the page opens ---------- */
const LIGHTSTRINGS = fixture();
const FIRS = [
    { x: -3, side: 27 },
    { x: 139, side: 21 },
    { x: 499, side: 27 },
  ],
  GREENERY = act(0, { tree: FIRS[1], kind: '' }),
  SPECIALS = {};
const isFir = (x, y) => mid.is(x, y, FIR) && !!mid.at(x, y);
function measure(T) {
  // The outline of the needles: the top, the width at each height, and the position of every bulb from the ground up.
  if (T.bulbs) return T;
  const { x: cx, side } = T;
  T.rows = [];
  for (let y = 90; y < 236; y++) {
    let a = 0,
      b = 0,
      n = 0;
    for (let x = cx - side; x <= cx + side; x++)
      if (isFir(x, y)) {
        if (!n++) a = x;
        b = x + 1;
      }
    if (n) T.rows.push([y, a, b, n]);
  }
  T.top = T.rows[0][0];
  for (T.tip = cx - 14; !isFir(T.tip, T.top) && T.tip < cx + 14;) T.tip++;
  T.rows = T.rows.filter(([y, , , n], i) => y < T.top + 74 && (i < 12 || n > 5));
  T.foot = T.rows[T.rows.length - 1][0];
  T.bulbs = [];
  for (let row = 0; row * 7 + T.top + 7 < T.foot; row++)
    for (let x = cx - side; x <= cx + side; x += 3) {
      const u = (x - cx) / side,
        y = Math.round(T.top + 7 + row * 7 + u * 3 + (1 - u * u) * 3);
      if (isFir(x, y) && isFir(x, y + 1))
        T.bulbs.push({
          x,
          y,
          row,
          when: (T.foot - y + (row & 1 ? u : -u) * 3) / (T.foot - T.top),
          hue: (x + 90) / 3 + row * 2,
        });
    }
  const built = (x, y) => [ROOF, TRIM].includes(madeOf(mid.at(x, y))),
    roof = (x) => {
      for (let y = 165; y < 250; y++)
        if (built(x, y) && [2, 4, 6, 8].every((j) => built(x, y + j))) return y;
      return 0;
    };
  T.roof = roof;
  return T;
}
const BULBS = packed(
    [255, 84, 78],
    [255, 206, 84],
    [96, 226, 120],
    [110, 180, 255],
    [255, 136, 208],
  ),
  TOPSTAR = pack([255, 236, 150]);
// lights: how far up they have been wound, 0 to 1. dense: 1 for every other bulb, 2 for all. They slowly get brighter and darker, one colour after another.
const FAIRYLIGHT = brush(
    `ivec2 p = AT - 1; float l = floor(p == ivec2(0) ? K.x : p == ivec2(1, 0) ? max(K.y, K.z) : abs(p.x) + abs(p.y) == 1 ? K.z : 0.); if (l < 1.) discard; paint(C, l / 16.);`,
  ),
  TREETOPSTAR = brush(
    `vec2 p = vec2(AT - BIG / 2); if (abs(p.x) + abs(p.y) > K.x * .75 && (p.x * p.y != 0. || abs(p.x + p.y) > K.x)) discard; solid(p.x + p.y < 0. ? C2 : C, 0);`,
  );
function trim(T, L, t, lights, dense, star) {
  const { on } = LIGHTSTRINGS;
  star *= on;
  measure(T);
  if (on > 0.05)
    for (const b of T.bulbs) {
      if (b.when > lights || (dense < 2 && b.hue & 1)) continue;
      const l = ((10 + 6 * Math.sin(t * 2.2 + b.hue * 1.3)) * on) | 0,
        c = BULBS[mod(b.hue, 5) | 0];
      const day = 1 - NIGHT.level;
      FAIRYLIGHT(b.x + bentBy(b.x - X0, b.y, t) - L - 1, b.y + oy - 1, 3, 3, {
        c,
        k: [Math.max((6 + 7 * day) * on, l), day > 0.5 ? l : 0, l > 11 ? 6 + 3 * day : 0, 0],
      });
    }
  if (star <= 0) return;
  const x = T.tip + bentBy(T.tip - X0, T.top, t) - L,
    y = T.top + oy - 3,
    r = 3 * star * (dense > 1 ? 1.7 : 1.2);
  halo(x, y, 12 + r * 2, 10 + r * 2, TOPSTAR, (5 + 5 * NIGHT.level) * star);
  {
    const a = Math.ceil(r);
    TREETOPSTAR(x - a, y - a, a * 2 + 1, a * 2 + 1, {
      c: TOPSTAR,
      c2: pack([255, 250, 214]),
      k: [r, 0, 0, 0],
    });
  }
}
const shoo = (T) => {
  if (Math.abs(T.x - (EAGLE.side ? 499 : 139)) < 9 && clock - EAGLE.at > FLIGHT_TIME)
    EAGLE.next = clock;
}; // The eagle makes room for the star.
const doorBy = (x) => doorsBy(x)[0];

// 1. A Christmas tree, in any month.
SPECIALS.christmas = {
  stay: 15,
  start(T) {
    shoo(T);
    const i = doorBy(T.x);
    comesOut(i, 4.6);
    play([
      ['kory', 'IS THAT A CHRISTMAS TREE? IT IS SPRING.', 4],
      ['door' + i, 'IT IS PRE-TRAINING FOR DECEMBER.', 7],
      [kidsVoice(), 'CAN WE KEEP IT UP ALL YEAR?', 10.4],
    ]);
    sparkle(T.tip - lookingAt().L, T.top + oy - 3, 18, [16, 34], [0.8, 1.5], undefined, 3.4);
  },
  draw(T, L, t, a) {
    const off = smooth(13, 14.8, a);
    trim(T, L, t, clamp(a / 3.2) - off * 1.1, 2, smooth(3.2, 3.8, a) * (1 - off));
  },
  glow: (a) => during(a, 15, 3, 1.6),
};

// 2. Two neighbours compete with decorations until the power fails.
const rival = (T) => FIRS[T === FIRS[1] ? 2 : 1],
  BLOWN = 17.4;
SPECIALS.war = {
  stay: 24,
  start(T) {
    shoo(T);
    const R = rival(T),
      i = doorBy(T.x),
      j = doorBy(R.x),
      one = 'door' + i,
      two = 'door' + j;
    comesOut(i, 0.6);
    comesOut(j, 3.4);
    play([
      [one, 'JUST A FEW LIGHTS.', 1.4],
      [two, 'CUTE. HOLD MY COCOA.', 4],
      [one, 'FINE. MORE LAYERS.', 7],
      [two, 'MORE PARAMETERS!', 9.6],
      [one, 'I AM DOING THE ROOF.', 12],
      [two, 'ALL THE ROOFS!!!', 14.2],
      ['kory', 'GREAT. THEY FOUND THE SCALING LIMIT.', BLOWN + 1.2],
      [kidsVoice(), 'DAAAD! THE LIGHTS! AGAIN!', BLOWN + 4],
    ]);
  },
  draw(T, L, t, a) {
    if (a > BLOWN) return;
    const R = rival(T);
    trim(T, L, t, clamp((a - 0.6) / 2), a > 7.6 ? 2 : 1, a > 7.6 ? smooth(7.6, 8.2, a) : 0);
    trim(
      R,
      L,
      t,
      clamp((a - 4.4) / 2),
      a > 5.6 ? 2 : 1,
      smooth(6, 6.6, a) + smooth(10, 10.6, a) * 0.9,
    );
    const split = (T.x + R.x) / 2,
      near = T.x < split;
    for (
      let x = X0 + Math.max(0, Math.ceil((L - X0) / 3)) * 3;
      x < Math.min(X0 + WORLD, L + W);
      x += 3
    ) {
      const mine = x < split === near,
        k = mine ? (a - 12.4) / 1.6 : (a - 14.6) / 1.6,
        far = Math.abs(x - (mine ? T.x : R.x)) / 200;
      if (k < far) continue;
      const y = eaves(x);
      if (!y) continue;
      const hue = ((x + 90) / 3) | 0,
        l = (11 + 5 * Math.sin(t * 2.6 + hue)) | 0;
      put(x - L, y + oy, BULBS[mod(hue, 5)], l);
      put(x - L, y + 1 + oy, BULBS[mod(hue, 5)], l >> 1);
    }
  },
  glow: (a) => (a < BLOWN ? smooth(0.6, 3, a) * 0.7 + smooth(12, 16, a) * 0.5 : 0),
};
const EAVES = [{}, {}],
  eaves = (x) => (EAVES[+!!DOORS[OLDHOUSE.door].gone][x] ??= measure(FIRS[1]).roof(x)); // With and without the yellow house.

// 3. A lumberjack on the roof makes big promises.
const FALLS = 8.6,
  lumberjack = sheet(36, 44, 16, 38, (p, f) => {
    // f: 0 axe raised, 1 axe in the tree, 2 shouting, 3 pleased.
    const plaid = (x, y) => (((x + 60) & 3) === 0 || ((y + 60) & 3) === 0 ? 2 : 5);
    for (const k of [-1, 1]) {
      p.tube(k * 2, -10, k * 2.6, -2, 1.9, 1.7, K.DENIM, 4 - k * 0.6);
      p.box(k * 2.6 - 2, -2, k * 2.6 + 2, 0, K.BROWN, 3);
    }
    p.poly(
      [
        [-4.6, -20],
        [4.6, -20],
        [4, -9],
        [-4, -9],
      ],
      K.RED,
      plaid,
    );
    p.line(-2.4, -20, -2.4, -10, K.BROWN, 3);
    p.line(2.4, -20, 2.4, -10, K.BROWN, 3);
    const arm = (x0, x1, y1, x2, y2) => {
        p.tube(x0, -18.6, x1, y1, 1.6, 1.4, K.RED, 4.4);
        p.tube(x1, y1, x2, y2, 1.4, 1.2, K.RED, 5);
        p.ell(x2, y2, 1.3, 1.3, K.SKINA, 5.6);
      },
      axe = (x0, y0, x1, y1, d) => {
        p.line(x0, y0, x1, y1, K.TAN, 5);
        p.line(x0 + 1, y0, x1 + 1, y1, K.TAN, 3);
        p.poly(
          [
            [x1 - 1, y1 - 2],
            [x1 + d * 5, y1 - 3],
            [x1 + d * 5, y1 + 3],
            [x1 - 1, y1 + 2],
          ],
          K.GREY,
          6,
        );
      };
    if (f === 0) {
      axe(5, -20, 9, -31, 1);
      arm(-4, -1, -21, 4.4, -22);
      arm(4, 7, -20, 6, -24);
    } else if (f === 1) {
      axe(6, -15, 14, -15, 1);
      arm(-4, 1, -16, 6, -15);
      arm(4, 7, -17, 9, -15);
    } else if (f === 2) {
      arm(-4, -7, -21, -3.4, -23.6);
      arm(4, 7, -21, 3.6, -23.6);
      axe(-8, -1, -8, -13, -1);
    } else {
      arm(-4, -7, -16, -4, -13);
      arm(4, 7, -16, 4, -13);
      axe(-8, -1, -8, -13, -1);
    }
    p.ell(0, -23.6, 3.4, 3.5, K.SKINA, 5.8);
    p.ell(0, -21.6, 3.8, 3, K.AUBURN, 4.4);
    if (f === 2) p.ell(0, -21.8, 1.2, 1.3, K.INK, 1);
    else p.box(-1, -22, 1, -21, K.RED, 4);
    p.box(-4, -28, 4, -25, K.MOSS, 5);
    p.ell(0, -28, 3.4, 1.8, K.MOSS, 5.6);
    p.ell(0, -30, 1.2, 1.1, K.CREAM, 6);
    eyes(p, [-2, 1], -24);
  });
const PINECONE = drawing(3, 5, 1, 4, (p) => {
  for (let v = -4; v <= 0; v++)
    for (let u = v === -4 || !v ? 0 : -1; u <= (v === -4 || !v ? 0 : 1); u++)
      p.put(u, v, (u + v) & 1 ? K.TAN : K.BROWN, (u + v) & 1 ? 6 : 4);
});
SPECIALS.timber = {
  stay: 17,
  start(T) {
    play([
      ['lumberjack', 'THIS MODEL NEEDS PRUNING.', 1.2],
      ['lumberjack', 'TIMBERRRRR!', 6.6],
      ['picnic', 'EVERYBODY RUN!', 7.6],
      ['lumberjack', 'REMOVED 0.0001% OF THE WEIGHTS.', 11],
      ['kory', 'NO LOSS IN ACCURACY.', 13.4],
    ]);
  },
  draw(T, L, t, a) {
    const d = 1,
      foot = measure(T),
      at = T.x - d * 25,
      y = Math.max(180, foot.roof(at) || 200) + 1,
      up = during(a, 16.6, 0.9, 0.8, 0.2),
      swinging = a > 2.8 && a < 6.2,
      beat = ((a - 2.8) / 0.85) % 1,
      f = swinging ? (beat < 0.55 ? 0 : 1) : a > 6.4 && a < 8.4 ? 2 : a > 10.6 ? 3 : 0;
    if (up <= 0) return;
    const p = lumberjack(f),
      X = at - L,
      Y = Math.round(y + oy + (1 - up) * 36);
    tucked(p, X, Y, y + oy, d); // He appears from behind the roof.
    zoneAt('lumberjack', X, y + oy, 9, 30, 0);
    if (swinging && beat > 0.55)
      stream(
        t,
        8,
        2.4,
        (q, i) =>
          put(
            X + d * (15 + (cell(i, 401) - 0.7) * 14 * q),
            y + oy - 15 - Math.sin(q * 3) * 7 * cell(i, 402) + q * q * 12,
            ink(SAND, 6),
            ((1 - q) * 16) | 0,
          ),
        400,
      ); // chips
    const b = a - FALLS;
    if (b < 0 || a > 16) return;
    const x0 = T.x - d * 12,
      fall = foot.roof(x0 - d * 6) || 205,
      h0 = fall - T.top - 16,
      down = 0.75,
      x = b < down ? x0 - d * 4 * b : x0 - d * (3 + 1 * Math.min(1, (b - down) / 1.1)),
      h =
        b < down
          ? h0 * (1 - (b / down) ** 2)
          : b < down + 0.6
            ? arch((b - down) / 0.6) * 13
            : b < down + 1
              ? arch((b - down - 0.6) / 0.4) * 4
              : 0; // A single pine cone that bounces.
    const Yc = Math.round(Math.min(fall, foot.roof(Math.round(x)) || fall) + oy - 1 - h);
    spun(PINECONE, x - L, Yc, 0);
    if (b > down && b < down + 0.5)
      for (const u of [-3, 4]) put(x - L + u, Yc - 2 + h, ink(WHITE, 7), 12);
  },
};

// 4. A random forest: five owls with one vote each.
let OWLISH = null;
const PERCHES = [
    [-0.5, 0.5],
    [0.45, 0.36],
    [-0.2, 0.24],
    [0.6, 0.66],
    [-0.05, 0.74],
  ],
  BALLOT = ['SHRUB.', 'BROCCOLI.', 'TALL CAT.', 'BROCCOLI.', 'WHO?'],
  owl = creature('owl', 16, 18, 7, 15, (p, f) => {
    // f: 0 looks at you, 1 head tilted, 2 blinks.
    p.ell(0, -4.6, 4, 4.8, K.BROWN, 5);
    p.ell(0, -3.6, 2.4, 3.4, K.TAN, 6);
    for (const [x, y] of [
      [-1, -5],
      [1, -4],
      [0, -2],
      [-1, -1],
    ])
      p.put(x, y, K.BROWN, 3);
    for (const k of [-1, 1]) {
      p.ell(k * 3.6, -4.4, 1.2, 3.4, K.BROWN, 3);
      p.put(k * 2 - (k < 0 ? 1 : 0), 0, K.GOLD, 5);
    }
    const h = -10,
      s = f === 1 ? 1 : 0;
    p.ell(0, h, 4.4, 3.6, K.BROWN, 5.4);
    p.put(-4, h - 4 + s, K.BROWN, 4);
    p.put(3, h - 4 - s, K.BROWN, 4);
    p.put(-4, h - 3, K.BROWN, 4);
    p.put(3, h - 3, K.BROWN, 4);
    for (const k of [-1, 1]) {
      const x = k < 0 ? -2 : 2,
        y = h + (k < 0 ? s : -s);
      p.ell(x, y, 1.9, 1.9, f === 2 ? K.BROWN : K.GOLD, f === 2 ? 4 : 7);
      if (f !== 2) p.put(x, y, K.INK, 0);
    }
    p.put(0, h + 2, K.GOLD, 4);
  });
SPECIALS.owls = {
  stay: 19,
  start() {
    play([
      ...BALLOT.map((what, i) => ['owl' + i, what, 1.6 + i * 2]),
      ['kory', 'IT IS A RANDOM FOREST. BROCCOLI WINS.', 11.8],
      ['owl4', 'WHO?', 15],
    ]);
  },
  draw(T, L, t, a) {
    const { rows, top, foot } = measure(T);
    PERCHES.forEach(([u, v], i) => {
      const up = during(a - 0.7 - i * 2, 17.4 - i * 1.8, 0.35, 0.4);
      if (up <= 0) return;
      const y = Math.round(lerp(top, foot, v)),
        row = rows.find((r) => r[0] >= y) || rows[0],
        x = Math.round((row[1] + row[2]) / 2 + (u * (row[2] - row[1])) / 2) - L,
        Y = y + oy,
        p = owl(
          (t * 0.9 + i * 1.7) | 0
            ? (t + i * 1.7) % 3.1 < 0.15
              ? 2
              : (t * 0.5 + i * 0.37) % 1 < 0.3
                ? 1
                : 0
            : 0,
        );
      tucked(
        p,
        x,
        Y + Math.round((1 - up) * 14),
        Y + 1,
        1,
        NIGHT.level
          ? (OWLISH ||= LUT.map((c, v) => (madeOf(v) === K.GOLD ? DAY.paints[v] : c)))
          : LUT,
      );
      for (const k of [0, 1]) fill(x - 5 + k, x + 6, Y + 1 + k, Y + 2 + k, ink(FIR, 3 + k)); // They come out of the needles.
      zoneAt('owl' + i, x, Y, 5, 14, 1);
    });
  },
};

const ORDER = shuffled(Object.keys(SPECIALS));
let turn = 0;
onto('trees', (t, L) => {
  FIRS.forEach((T, i) => {
    measure(T);
    for (let n = 0; n < 5; n++) {
      const part = T.rows.slice(((n * T.rows.length) / 5) | 0, (((n + 1) * T.rows.length) / 5) | 0);
      spotAt(
        'evergreen' + i,
        L,
        Math.min(...part.map((r) => r[1])),
        part[0][0],
        Math.max(...part.map((r) => r[2])),
        part[part.length - 1][0] + 1,
      );
    }
  });
}); // Five steps, narrow at the top.
onto(
  'houses',
  (t, L) => {
    if (playing(GREENERY, t))
      LIGHTSTRINGS.carries(() =>
        SPECIALS[GREENERY.kind].draw(GREENERY.tree, L, t, t - GREENERY.at),
      );
  },
  1,
);
onto('lawn', (t, L) => {
  const { glow } = SPECIALS[GREENERY.kind] || {};
  if (!glow || !playing(GREENERY, t)) return;
  for (const T of GREENERY.kind === 'war' ? [GREENERY.tree, rival(GREENERY.tree)] : [GREENERY.tree])
    LIGHTSTRINGS.carries(() =>
      light(T.x - L, 200 + oy, 96, [1, 0.74, 0.42], glow(t - GREENERY.at), 268 + oy),
    );
}); // The houses around it are lit as well.
hintAt('evergreen', 4, 'THOSE EVERGREENS HAVE FOUR SECRETS.');
const headless = ({ i }) => !!SNAPPED.piece && SNAPPED.i === +i; // Only this tree, and not the others.
gag('evergreen', {
  colour: 'green',
  title: 'EVERGREEN CONTENT',
  about: 'Each click on a big evergreen brings something else.',
  kinds: {
    christmas: ['CHRISTMAS, WHENEVER', 'The tree lights up for Christmas, whatever the month.'],
    war: [
      'SCALING LAWS',
      'Two neighbors outdo each other with Christmas lights until the transformer blows. Then City Light has to come.',
    ],
    timber: ['SPARSITY', 'A lumberjack swings his axe at the tree. One pine cone falls off.'],
    owls: ['WHO?', 'Five owls vote on what kind of tree this is.'],
  },
  kind: () => GREENERY.kind,
  hello: 'SOMETHING IS UP HERE...',
  where: ({ i }) => [around(FIRS[i].x, 268, 45)],
  hint: `BORED? ${TAP} A BIG EVERGREEN.`,
  hinted: { first: 3 },
  on: GREENERY,
  when: (e) => !headless(e) && WEATHER.storm < 0.3,
  otherwise: (e) =>
    takeTurns(
      e.n,
      headless(e)
        ? ['NOT NOW. I LOST MY HEAD.', 'I AM A STUB. SOMEBODY IMPLEMENT ME.']
        : ['NOT NOW. I AM HOLDING ON.', 'I BEND. I DO NOT BREAK. USUALLY.'],
      0,
      headless(e) ? 'stub' : 'windy',
    ),
  always({ x, y }) {
    burst(x, y, 14, () => ({
      x: x + rnd(-7, 7),
      y: y + rnd(-5, 5),
      vx: rnd(-8, 8),
      vy: rnd(-4, 6),
      g: 24,
      sway: 1,
      life: rnd(1, 1.9),
      c: ink(FIR, 3 + ((Math.random() * 4) | 0)),
    }));
  }, // a few needles
  start({ i }) {
    do GREENERY.kind = ORDER[turn++ % ORDER.length];
    while (SNAPPED.piece && GREENERY.kind === 'war');
    GREENERY.tree = measure(FIRS[i]);
    GREENERY.at = clock;
    const { stay, start } = SPECIALS[GREENERY.kind];
    GREENERY.stay = stay;
    start(GREENERY.tree);
  },
});
clicks({
  owl: lines('WHO?', 'WHO ASKED?', 'I VOTED.'),
  lumberjack: lines(
    'I WORK ALL NIGHT AND I SLEEP ALL DAY.',
    'SPARSE IS THE NEW DENSE.',
    'I ONLY CUT WHAT NOBODY USES.',
  ),
});
occupies(
  () =>
    playing(GREENERY) &&
    [GREENERY.tree, ...(GREENERY.kind === 'war' ? [rival(GREENERY.tree)] : [])].map((T) =>
      doorBy(T.x),
    ),
);
