/* ---------- a family picnic in the garden ---------- */
const PICNIC = [262, 397];
let joy = -99,
  spot = null;
const family = creature(
  'family',
  88,
  48,
  44,
  40,
  (p, glad, f, gone, cool, quiet, dad, first = true, second = true, mom = true) => {
    // first, second: whether each sister is here or at the ice cream truck. quiet: the children are in bed. dad: he sits next to her. mom: whether she is here.
    const wave = glad ? [0, 1, 2, 1][f] : 0,
      blink = !glad && f === 3;
    p.poly(
      [
        [-31, -7],
        [27, -8],
        [35, 4],
        [-36, 5],
      ],
      K.CREAM,
      5.4,
    );
    grid(-36, 35, -7, 5, (x, y) => {
      if (p.at(x, y)) {
        const u = Math.floor((x + y * 0.5 + 80) / 5),
          v = Math.floor((y + 9) / 3);
        if ((u + v) % 2 === 0) p.put(x, y, [K.RED, K.MOSS, K.PINK][(u + v * 2) % 3], 4.4);
      }
    }); // the quilt
    // The mother, with the children leaning against her.
    if (mom) {
      p.tube(5.5, -20, 9, -14, 1.8, 1.1, K.HONEY, 2.6);
      p.tube(-8, -2, 11, -2, 2.8, 2.8, K.DENIM, 3);
      p.tube(1, -4, 1, -13, 5, 4.4, K.INK, 4);
      p.tube(1, -15, 1, -17, 1.4, 1.4, K.SKINA, 4);
      p.ell(1.5, -21.4, 4.6, 4.4, K.HONEY, 2.6);
      p.ell(0.6, -19.6, 3.6, 3.7, K.SKINA, 5.4, 0, 0.5);
      p.poly(
        [
          [-3.4, -21],
          [-2, -24.4],
          [4, -24.4],
          [5, -20.6],
          [2.4, -22.4],
        ],
        K.HONEY,
        3,
      );
      eyes(p, [0.4 - 1.6, 0.4 + 1.6], -20, blink);
      p.box(-1, -18, 2, -17, K.RED, 5);
      p.tube(-3, -12, -9, -6, 1.6, 1.3, K.INK, 4.6);
      p.ell(-10, -5.4, 1.3, 1.2, K.SKINA, 5);
      p.tube(5, -12, 9, -5, 1.6, 1.4, K.INK, 4.6);
    }
    const girl = (x, y, top, side) => {
      p.tube(x - 3, y, x + 3, y, 1.8, 1.8, side > 0 ? K.PLUM : K.TAN, 5);
      p.ell(x, y - 9.6, 4.6, 4.6, K.HONEY, 4);
      p.tube(x - 3.2, y - 8, x - 3.6, y - 4.6, 1.5, 1.2, K.HONEY, 4.4);
      p.tube(x + 3.2, y - 8, x + 3.6, y - 4.6, 1.5, 1.2, K.HONEY, 3.6);
      p.tube(x, y - 1.6, x, y - 5, 3, 2.6, top, 5);
      p.ell(x, y - 8.6, 3.2, 3.1, K.SKINA, 5.6, 0, 0.5);
      p.box(x - 3, y - 12, x + 3, y - 10, K.HONEY, 4.6);
      eyes(p, [x - 1.5, x + 1.5], y - 8.6, blink);
    };
    if (!quiet) {
      if (first) {
        girl(-13, -3, K.CREAM, -1);
        if (glad) {
          const w = [-1.6, 0, 1.6, 0][f];
          p.tube(-10.6, -7, -7.4, -10, 1.3, 1.2, K.CREAM, 6);
          p.tube(-7.4, -10, -6.6 + w, -14.6, 1.2, 1, K.CREAM, 6.4);
          p.ell(-6.4 + w * 1.3, -16.4, 1.5, 1.5, K.SKINA, 6.4);
        } // a big wave
        else {
          p.tube(-11, -6, -12, -8.2, 1, 0.9, K.CREAM, 6);
          p.ell(-12, -9, 1.1, 1, K.SKINA, 5);
        }
      } // thumb tucked in
      if (second) {
        girl(15, -3, K.PINK, 1);
        const b = glad ? wave * 1.6 : 0;
        p.tube(12.5, -7, 10.6, -9 - b, 1, 0.9, K.PINK, 5.4);
        p.ell(10.4, -9.6 - b, 1.1, 1, K.SKINA, 5.4);
        p.tube(10, -10.6 - b, 9.4, -14 - b, 1, 0.8, K.GOLD, 6.4);
      } // one banana
      {
        const h = glad ? -wave : 0,
          x = 22,
          y = -4 + h;
        if (second) p.tube(17, -6, 19, y, 1, 0.9, K.PINK, 3.4);
        for (const k of [-3, 2]) p.box(x + k - 1, y + 2, x + k + 1, y + 5, K.PINK, 3.4);
        p.ell(x, y, 4.6, 3.6, K.PINK, 5.6);
        p.put(x - 5, y - 2, K.PINK, 4);
        p.put(x - 6, y - 3, K.PINK, 5);
        p.ell(x + 4.6, y - 3, 3.3, 3, K.PINK, 6.2);
        for (const k of [2, 6]) {
          p.put(x + k, y - 6, K.PINK, 3);
          p.put(x + k, y - 7, K.PINK, 4);
        }
        p.box(x + 5, y - 3, x + 9, y, K.PINK, 3);
        p.put(x + 6, y - 2, K.RED, 0);
        p.put(x + 8, y - 2, K.RED, 0);
        p.put(x + 3, y - 4, K.INK, 0);
        p.put(x + 7, y - 4, K.INK, 0);
      } // a pink pig, snout and all
      {
        const h = glad ? -[1, 2, 1, 0][f] : 0,
          x = -24,
          y = -5 + h;
        for (const k of [-2, 3]) p.box(x + k - 1, y + 2, x + k + 1, y + 5, K.INK, 4);
        for (const [a, b, q] of [
          [-3, 0, 2.6],
          [0, -1.6, 3],
          [3, 0, 2.6],
          [0, 1, 3.2],
        ])
          p.ell(x + a, y + b, q, q * 0.9, K.SNOW, 5.4);
        p.ell(x - 5, y - 3.4, 2.5, 2.7, K.CREAM, 5);
        p.ell(x - 4.6, y - 5.8, 2.4, 1.4, K.SNOW, 6.6);
        p.put(x - 8, y - 4, K.PINK, 5);
        p.put(x - 2, y - 4, K.PINK, 5);
        p.put(x - 6, y - 4, K.INK, 0);
        p.put(x - 4, y - 4, K.INK, 0);
        p.put(x - 5, y - 2, K.PINK, 3);
        if (first) {
          p.tube(-16, -6, -20, y, 1, 0.9, K.CREAM, 5);
          p.ell(-20.4, y, 1.1, 1, K.SKINA, 5.4);
        }
      } // a white lamb
    }
    // The baby in front.
    if (dad) {
      p.tube(15, -2, 29, -1, 2.7, 2.3, K.DENIM, 4);
      p.box(28, -4, 32, 0, K.INK, 3);
      p.tube(17, -4, 15.6, -13, 4.6, 4.4, K.MOSS, 3);
      p.tube(12, -13, 5, -11, 1.7, 1.5, K.MOSS, 3.6);
      p.ell(4, -10.6, 1.4, 1.3, K.SKINA, 5.4);
      p.tube(19.6, -12, 21, -5, 1.6, 1.4, K.MOSS, 2.4);
      p.ell(21, -3.8, 1.3, 1.2, K.SKINA, 5);
      p.box(14, -18, 17, -15, K.SKINA, 4);
      p.ell(14.6, -21, 4, 4.3, K.SKINA, 5.8, 0, 0.5);
      p.ell(14.8, -24.4, 4.2, 2, K.HONEY, 5);
      p.box(18, -25, 19, -22, K.HONEY, 3.8);
      p.box(12, -27, 17, -25, K.HONEY, 6);
      eyes(p, [12, 15], -22, blink || f === 2);
      p.box(12, -19, 16, -18, K.SNOW, 7);
    } // Her head is almost on his shoulder.
    if (!gone && !quiet) {
      p.ell(-2, 0, 3.8, 3.6, K.CREAM, 6);
      for (const [a, b] of [
        [-4, -1],
        [-1, 0],
        [0, -2],
        [-3, 2],
      ])
        p.put(a, b, K.GOLD, 5);
      p.ell(-2, -6.2, 3.5, 3.3, K.SKINA, 6.2, 0, 0.5);
      p.box(-4, -10, 0, -9, K.HONEY, 6);
      eyes(p, [-2 - 1.6, -2 + 1.6], -6.4, blink);
      p.box(-3, -4, -1, -3, K.RED, glad ? 3 : 5);
      if (glad)
        (p.tube(1, -1.5, 4, -4 - wave * 1.7, 1, 0.9, K.CREAM, 6.4),
          p.ell(4.4, -5 - wave * 1.7, 1.1, 1.1, K.SKINA, 6));
      else p.tube(1, -1, 3, 1, 1, 0.9, K.CREAM, 5);
    }
    p.poly(
      [
        [-20, -6],
        [-12, -3.4],
        [-12, 3.4],
        [-21, 1],
      ],
      K.SNOW,
      6,
    );
    p.poly(
      [
        [-12, -3.4],
        [-6, -5],
        [-5, 1.6],
        [-12, 3.4],
      ],
      K.SNOW,
      5,
    );
    p.poly(
      [
        [-19, -4.6],
        [-14, -3],
        [-14, 0],
        [-19, -1.6],
      ],
      K.TAN,
      5,
    );
    p.line(-10, -2, -7, -2.8, K.GREY, 2);
    p.line(-10, 0, -7, -0.8, K.GREY, 2);
    if (!glad && f === 2)
      p.poly(
        [
          [-12, -3.4],
          [-10, -8],
          [-8.6, -2],
          [-12, 3],
        ],
        K.SNOW,
        6.6,
      );
    p.line(-21, 2, -12, 4.4, K.RED, 4);
    p.line(-12, 4.4, -5, 2.4, K.RED, 3); // A book whose page turns now and then.
    if (cool)
      for (const [x, y] of [
        ...(mom ? [[0, -20]] : []),
        ...(quiet
          ? dad
            ? [[14, -22]]
            : []
          : [...(first ? [[-13, -12]] : []), ...(second ? [[15, -12]] : [])]),
        ...(gone || quiet ? [] : [[-2, -7]]),
      ]) {
        p.box(x - 3, y, x + 4, y + 1, K.INK, 1);
        for (const k of [-2, 1]) p.box(x + k, y + 1, x + k + 2, y + 2, K.INK, 1);
        p.put(x - 2, y, K.TEAL, 6);
      } // Everybody puts on sunglasses.
  },
);
function picnic(t, L) {
  const x = PICNIC[0] - L,
    y = PICNIC[1] + oy,
    since = t - joy,
    glad = since >= 0 && since < 4.5;
  spot = [x, y];
  if (!onScreen(x, 50)) return;
  const q = t % 9,
    f = glad
      ? Math.floor(since * 7) & 3
      : q > 8.6
        ? 2
        : ((t * 1.3) | 0) % 4 === 0 && (t * 1.3) % 1 < 0.14
          ? 3
          : 0;
  place(
    family(
      glad,
      f,
      !!runaway(t),
      scorching(t),
      !kidsOut(),
      seated(),
      !isAway('sister0', t),
      !isAway('sister1', t),
      !BED.mom,
    ),
    x,
    y,
    1,
    L,
  );
  if (glad)
    for (let i = 0; i < 9; i++) {
      const a = since - i * 0.24;
      if (a < 0 || a > 2.3) continue;
      const hx = x - 22 + cell(i, 90) * 46 + Math.sin(a * 3 + i) * 3,
        hy = y - 22 - a * 17,
        c = ink(i % 3 ? K.PINK : K.RED, 6);
      heart(hx, hy, c, (2.3 - a) * 1.6);
    }
}
