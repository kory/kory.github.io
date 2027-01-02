/* ---------- Kory's dog: a curly cream coat, apricot ears, and a feathery tail ---------- */
const ROUTE = [
    [0, 384, 398],
    [3.4, 384, 398],
    [3.8, 394, 410],
    [4.3, 428, 410],
    [4.8, 455, 392],
    [9.8, 455, 392],
    [10.6, 436, 407],
    [11.6, 482, 397],
    [12.3, 428, 410],
    [12.7, 394, 410],
    [13, 384, 398],
    [15.2, 384, 398],
    [18.2, 204, 400],
    [19, 236, 399],
    [19.8, 194, 399],
    [22.4, 194, 399],
    [26, 384, 398],
  ],
  petting = (t) =>
    t % 26 > 5.05 && t % 26 < 9.6 && !thrilled(t) && atPost() && !runaway(t) && !hiding(4.2, 3.4); // Times and places: naps between fast runs, always around the front of the birdbath.
const pup = creature('pup', 40, 32, 20, 28, (p, f, sit) => {
  const a = (f / 8) * TURN,
    curls = (x, y, n, rx, ry) => {
      for (let i = 0; i < n; i++) {
        const u = x + (cell(i, 71) - 0.5) * 2 * rx,
          v = y + (cell(i, 72) - 0.5) * 2 * ry;
        if (p.at(u, v)) p.put(u, v, i % 3 ? K.CREAM : K.SNOW, i % 3 ? 4.6 : 7);
      }
    };
  if (sit) {
    const w = Math.sin(a) * 2.6;
    p.tube(-5, -2, -9, -5 + w * 0.4, 1.8, 2.1, K.CREAM, 5.4);
    p.tube(-9, -5 + w * 0.4, -10 + w * 0.5, -9, 2, 1.1, K.CREAM, 6);
    p.ell(-2, -4, 4.4, 4.2, K.CREAM, 5.6);
    p.ell(1.4, -6, 3.8, 4.8, K.CREAM, 6.2);
    for (const x of [-0.6, 3.4]) {
      p.tube(x, -4, x, -1, 1.6, 1.6, K.CREAM, 6);
      p.ell(x + 0.4, -0.8, 1.9, 1.3, K.SNOW, 5.6);
    }
    p.ell(-4, -0.8, 2.4, 1.3, K.CREAM, 5);
    curls(-1, -5, 16, 5, 4);
    const h = f === 2 || f === 3 ? -0.6 : 0;
    p.ell(2, -12.6 + h, 4.8, 4.3, K.CREAM, 6.4, 0.12);
    p.ell(2, -15 + h, 4, 2.2, K.SNOW, 6);
    for (const k of [-1, 1]) p.ell(2 + k * 4.5, -10.8 + h, 1.6, 3.5, K.BLOND, 5);
    p.ell(2, -10.8 + h, 2.5, 2, K.SNOW, 6);
    p.box(1, -11 + h, 3, -10 + h, K.INK, 1);
    for (const x of [-1, 4]) p.put(x, -13 + h, K.INK, 1);
    if (f & 2) p.put(1, -9 + h, K.PINK, 5);
    p.box(0, -8, 4, -7, K.RED, 5);
    p.put(2, -7, K.DENIM, 6);
    return;
  }
  const by = -7.4 - Math.max(0, Math.sin(a)) * 1.8,
    reach = Math.sin(a),
    leg = (x, th, d) => {
      const k = joint(x, by + 1.6, th, 2.9),
        ft = joint(k[0], k[1], th * 0.5, 2.9);
      p.tube(x, by + 1, k[0], k[1], 1.6, 1.3, K.CREAM, 5 - d);
      p.tube(k[0], k[1], ft[0], Math.min(-0.7, ft[1]), 1.3, 1.3, K.CREAM, 5.8 - d);
    };
  leg(-3.6, -reach * 0.95 + 0.2, 1.4);
  leg(3.6, reach * 0.95 + 0.2, 1.4);
  p.tube(-6, by - 1, -9.4, by - 4 - reach, 1.7, 2.2, K.CREAM, 5.4);
  p.tube(-9.4, by - 4 - reach, -12, by - 6.6 + reach, 2.1, 0.9, K.CREAM, 6.2);
  p.ell(-3.4, by, 3.7, 3.3, K.CREAM, 5.8, 0.1);
  p.ell(0.4, by - 0.4, 3.8, 3.3, K.CREAM, 6, 0.1);
  p.ell(3.8, by - 0.2, 3.5, 3.5, K.CREAM, 6.2, 0.1);
  curls(0, by, 20, 6, 3);
  leg(-4.6, -reach * 0.95 - 0.15, 0);
  leg(4.4, reach * 0.95 - 0.15, 0);
  const hy = by - 4.6 - reach * 0.5;
  p.ell(7.4, hy, 3.9, 3.7, K.CREAM, 6.4, 0.1);
  p.ell(7, hy - 2.2, 3.1, 1.9, K.SNOW, 6);
  p.ell(10, hy + 1, 2.2, 1.8, K.SNOW, 6);
  p.box(11, hy - 0.4, 13, hy + 1.4, K.INK, 1);
  p.put(9, hy - 1, K.INK, 1);
  p.tube(5.8, hy - 0.6, 4.6 - reach * 1.6, hy + 2.6 - reach * 1.4, 1.5, 1.4, K.BLOND, 5);
  p.put(10, hy + 3, K.PINK, 5);
  p.line(4, by - 2.4, 6, by - 0.4, K.RED, 5);
  p.put(6, by + 0.8, K.DENIM, 6);
});
// A delivery makes her run back and forth in front of everybody. She stops to jump and spin in front of the person who brought it. Seconds since the truck stopped, and the position.
const FRENZY = [
  [0, 384, 401],
  [0.9, 500, 411],
  [1.7, 392, 411],
  [2.6, 506, 411],
  [3.5, 426, 411],
  [6.9, 426, 411],
  [7.5, 508, 411],
  [8.3, 390, 411],
  [9.2, 506, 411],
  [10, 398, 411],
  [10.8, 502, 411],
  [11.6, 426, 411],
  [13, 426, 411],
  [13.7, 500, 411],
  [14.6, 384, 411],
  [15.4, 480, 411],
  [16.6, 384, 399],
  [17.6, 384, 398],
];
const thrilled = (t) => t > DELIVERY.at && t < DELIVERY.at + 17.5;
function calm(t) {
  const {
      k,
      from: [, x0, y0],
      to: [, x1, y1],
    } = legAt(ROUTE, t % 26),
    e = lerp(k, smooth(0, 1, k), 0.5);
  return [lerp(x0, x1, e), lerp(y0, y1, e)];
}
function pupFrenzy(t, L) {
  const at = (t) => {
    const b = t - DELIVERY.at,
      near = smooth(0, 0.7, b) * (1 - smooth(16.6, 17.5, b)),
      {
        k,
        from: [, x0, y0],
        to: [, x1, y1],
      } = legAt(FRENZY, clamp(b, 0, 17.5)),
      [x, y] = calm(t);
    return [lerp(x, lerp(x0, x1, smooth(-0.15, 1.15, k)), near), lerp(y, lerp(y0, y1, k), near)];
  };
  const [x, y] = at(t),
    dx = at(t + 0.03)[0] - x,
    bouncing = Math.abs(dx) < 0.4,
    hop = bouncing ? Math.abs(Math.sin(t * 9)) * 9 : Math.abs(Math.sin(t * 7)) * 3,
    d = bouncing ? (Math.sin(t * 4.5) > -0.5 ? 1 : -1) : Math.sign(dx),
    X = x - L,
    Y = y + oy;
  if (!onScreen(X, 24)) return;
  stream(t, 9, 3, (g, j) => {
    put(X - d * (9 + g * 16 + j), Y - g * 7, ink(K.TAN, 4), ((1 - g) * 12) | 0);
  });
  zoneAt('pup', X, Y - hop, 12, 18, 2);
  const p = pup((t * 22) & 7, false);
  throwShade(p, X, Y, d, L);
  groundedAt(Y, () => cast(p, X, Math.round(Y - hop), d));
}
function pupRun(t, L) {
  if (hiding(4.2, 3.4) < 1) behindNearer(() => (thrilled(t) ? pupFrenzy(t, L) : pupStroll(t, L))); // The angel and the birdbath are nearer to us.
}
function pupStroll(t, L) {
  const {
      k,
      from: [, x0, y0],
      to: [, x1, y1],
    } = legAt(ROUTE, t % 26),
    run = runaway(t),
    still = x0 === x1 && !run,
    e = lerp(k, smooth(0, 1, k), 0.5),
    X = lerp(lerp(x0, x1, e), run ? run.x - run.d * 27 : 0, run ? run.near : 0) - L,
    a = ago('pup'),
    Y =
      lerp(lerp(y0, y1, e), run ? run.y : 0, run ? run.near : 0) +
      oy -
      (a < 0.9 ? Math.abs(Math.sin(a * 7)) * 6 : 0),
    d = still ? (x0 > 300 && x0 < 440 ? -1 : 1) : run ? run.d : Math.sign(x1 - x0),
    f =
      Math.floor(still ? t * (a < 2 ? 14 : 8) : Math.abs(run ? t * 60 : lerp(x0, x1, e)) / 3.2) & 7;
  const off = hiding(4.2, 3.4);
  if (off) {
    const x = lerp(X, 454 - L, smooth(0, 0.8, off)),
      y = lerp(Y, H + 30, off);
    if (off < 1) {
      zoneAt('pup', x, y, 12, 18, 2);
      const p = pup((t * 14) & 7, false);
      throwShade(p, x, y, x < 454 - L ? 1 : -1, L);
      groundedAt(y, () => cast(p, x, Math.round(y), 454 - L >= X === HOMETIME.rain ? 1 : -1));
    }
    return;
  } // She follows the rest of the family into the house.
  if (!onScreen(X, 24)) return;
  if (!still)
    stream(t, 5, 3, (g, j) => {
      put(
        X - d * (9 + g * 12 + j),
        lerp(y0, y1, e) + oy - g * 5,
        ink(K.TAN, 4),
        ((1 - g) * 11) | 0,
      );
    }); // Dirt that she kicks up.
  zoneAt('pup', X, Y, 12, 18, 2);
  const p = pup(f, still);
  throwShade(p, X, lerp(y0, y1, e) + oy, d, L);
  cast(p, X, Y, d);
}
clicks({
  pup: dearly(
    'WOOF!',
    'IS IT A WALK? IS IT A SNACK? IS IT BOTH?',
    'I BURIED YOUR KEYS. YOU ARE WELCOME.',
    'THE MAILMAN CAME BACK. HE ALWAYS COMES BACK.',
  ),
});
