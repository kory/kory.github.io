/* ---------- a red Model S, measured from a photo: one long low curve from nose to tail, a narrow band of windows that ends in a point, and no grille. The bumper has a small white sticker that says sorry. It is an ordinary car, and is used in the protest march (gags/protest.js) ---------- */
const modelS = portrait(84, 34, (p) => {
  const L = 79,
    h = L * 0.285,
    car = chassis(p, L, h),
    { X, Y } = car,
    m = CRIMSON;
  car.poly(
    [
      [0, 0.13],
      [0.004, 0.17],
      [0.013, 0.21],
      [0.011, 0.3],
      [0.011, 0.44],
      [0.022, 0.5],
      [0.05, 0.56],
      [0.1, 0.615],
      [0.17, 0.665],
      [0.23, 0.695],
      [0.286, 0.72],
      [0.335, 0.794],
      [0.39, 0.896],
      [0.44, 0.965],
      [0.49, 1.02],
      [0.569, 1.024],
      [0.638, 1.02],
      [0.7, 1],
      [0.76, 0.966],
      [0.82, 0.885],
      [0.88, 0.795],
      [0.93, 0.73],
      [0.95, 0.71],
      [0.964, 0.695],
      [0.978, 0.665],
      [0.985, 0.63],
      [0.985, 0.56],
      [0.988, 0.45],
      [0.997, 0.4],
      [0.997, 0.2],
      [0.99, 0.12],
      [0.88, 0.1],
      [0.12, 0.1],
      [0.02, 0.1],
    ],
    m,
    (a, b) => {
      const q = a / L,
        v = -b / h,
        shoulder = 0.6 + 0.1 * Math.sin(q * 2.6),
        low = 0.4 - 0.13 * Math.sin(q * Math.PI);
      return v > 0.97
        ? 6
        : v > shoulder + 0.07
          ? 5
          : v > shoulder
            ? 7
            : v > low + 0.1
              ? 5
              : v > low
                ? 4
                : v > low - 0.07
                  ? 6
                  : v > 0.15
                    ? 4
                    : 2;
    },
  ); // Smooth bands of light along the shoulder and low on the doors, both curved.
  car.poly(
    [
      [0.33, 0.69],
      [0.37, 0.788],
      [0.42, 0.888],
      [0.486, 0.966],
      [0.576, 0.999],
      [0.652, 0.993],
      [0.728, 0.943],
      [0.79, 0.873],
      [0.842, 0.812],
      [0.81, 0.753],
      [0.741, 0.72],
      [0.569, 0.69],
      [0.424, 0.68],
    ],
    DARK,
    0.6,
  );
  const pane = (...pts) =>
    car.poly(pts, GLASS, (a, b) => {
      const q = (a + b * 0.7) / L;
      return Math.abs(q - 0.275) < 0.016 || Math.abs(q - 0.485) < 0.014 ? 4 : b < Y(0.86) ? 2 : 3;
    });
  pane([0.372, 0.71], [0.415, 0.847], [0.49, 0.941], [0.582, 0.958], [0.55, 0.72]);
  pane([0.574, 0.73], [0.606, 0.958], [0.652, 0.952], [0.716, 0.911], [0.738, 0.771]);
  pane([0.756, 0.783], [0.738, 0.896], [0.785, 0.849], [0.818, 0.812], [0.79, 0.779]);
  for (const [u, v, n] of [
    [31, -19, 3],
    [30, -18, 4],
  ])
    p.box(u, v, u + n, v + 1, m, 6);
  p.box(29, -17, 33, -16, DARK, 0.8);
  car.line(0.325, 0.64, 0.325, 0.18, m, 2);
  car.line(0.563, 0.67, 0.561, 0.18, m, 2);
  car.line(0.79, 0.69, 0.77, 0.5, m, 2);
  car.line(0.77, 0.5, 0.7, 0.2, m, 2); // The mirror and four doors. The post between the windows leans back.
  for (const [q, v] of [
    [0.49, 0.6],
    [0.71, 0.635],
  ])
    car.dash(q, v, 4, v, DARK, 1.6);
  car.dash(0.243, 0.53, 3, 0.53, DARK, 1); // Black handles, and the vent behind the front wheel.
  ['   dwww', ' ddlw', 'ddw'].forEach((row, v) =>
    [...row].forEach((c, u) => {
      if (c !== ' ') p.put(2 + u, v - 12, ...{ d: [DARK, 1.6], w: [WHITE, 7], l: [LAMP, 7] }[c]);
    }),
  ); // The headlights: a dark wedge with a bright band that leads up and back to a point.
  p.box(1, -7, 4, -6, DAFF, 6);
  ['   ddd', ' dddrr', '  dddd'].forEach((row, v) =>
    [...row].forEach((c, u) => {
      if (c !== ' ') p.put(72 + u, v - 14, ...(c === 'r' ? [TAIL, 6] : [DARK, 2]));
    }),
  ); // Dark rear lights with a little red. The back is almost vertical.
  car.line(0.89, 0.1, 0.98, 0.1, DARK, 1.6);
  car.line(0.03, 0.1, 0.11, 0.1, DARK, 1.6);
  car.box(0.93, 0.42, 0.962, 0.36, WHITE, 7);
  for (const q of [0.1745, 0.815]) {
    // Thin tyres on wide rims.
    const x = X(q),
      y = Y(0.25),
      r = h * 0.262;
    p.ell(x, y, r + 0.9, r + 0.9, DARK, 1);
    p.ell(x, y, r, r, DARK, 0.5);
    p.ell(x, y, r * 0.82, r * 0.82, SLATE, 4.4, 0, 0.4);
    p.ell(x, y, r * 0.62, r * 0.62, DARK, 1.4);
    for (let k = 0; k < 5; k++) {
      const a = (k * TURN) / 5 - TURN / 4;
      p.line(x, y, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, SLATE, 5);
    }
    p.put(x, y, WHITE, 6);
  }
});
ordinary(modelS);
