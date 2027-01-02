/* ---------- a red Model S, measured from a photo: one long low curve from nose to tail, a narrow band of windows that ends in a point, and no grille. The bumper has a small white sticker that says sorry. It is an ordinary car, and is used in the protest march (gags/protest.js) ---------- */
const modelS = portrait(84, 34, p => {
  const L = 79, h = L * .285, car = chassis(p, L, h), {X, Y} = car, m = CRIMSON;
  car.poly([[0, .13], [.004, .17], [.013, .21], [.011, .3], [.011, .44], [.022, .5], [.05, .56], [.1, .615], [.17, .665], [.23, .695], [.286, .72], [.335, .794], [.39, .896], [.44, .965], [.49, 1.02], [.569, 1.024], [.638, 1.02], [.7, 1], [.76, .966], [.82, .885], [.88, .795], [.93, .73], [.95, .71], [.964, .695], [.978, .665], [.985, .63], [.985, .56], [.988, .45], [.997, .4], [.997, .2], [.99, .12], [.88, .1], [.12, .1], [.02, .1]], m, (a, b) => {
    const q = a / L, v = -b / h, shoulder = .6 + .1 * Math.sin(q * 2.6), low = .4 - .13 * Math.sin(q * Math.PI); return v > .97 ? 6 : v > shoulder + .07 ? 5 : v > shoulder ? 7 : v > low + .1 ? 5 : v > low ? 4 : v > low - .07 ? 6 : v > .15 ? 4 : 2; });   // Smooth bands of light along the shoulder and low on the doors, both curved.
  car.poly([[.33, .69], [.37, .788], [.42, .888], [.486, .966], [.576, .999], [.652, .993], [.728, .943], [.79, .873], [.842, .812], [.81, .753], [.741, .72], [.569, .69], [.424, .68]], DARK, .6);
  const pane = (...pts) => car.poly(pts, GLASS, (a, b) => { const q = (a + b * .7) / L; return Math.abs(q - .275) < .016 || Math.abs(q - .485) < .014 ? 4 : b < Y(.86) ? 2 : 3; }); pane([.372, .71], [.415, .847], [.49, .941], [.582, .958], [.55, .72]); pane([.574, .73], [.606, .958], [.652, .952], [.716, .911], [.738, .771]); pane([.756, .783], [.738, .896], [.785, .849], [.818, .812], [.79, .779]);
  for (const [u, v, n] of [[31, -19, 3], [30, -18, 4]]) p.box(u, v, u + n, v + 1, m, 6); p.box(29, -17, 33, -16, DARK, .8); car.line(.325, .64, .325, .18, m, 2); car.line(.563, .67, .561, .18, m, 2); car.line(.79, .69, .77, .5, m, 2); car.line(.77, .5, .7, .2, m, 2);   // The mirror and four doors. The post between the windows leans back.
  for (const [q, v] of [[.49, .6], [.71, .635]]) car.dash(q, v, 4, v, DARK, 1.6); car.dash(.243, .53, 3, .53, DARK, 1);   // Black handles, and the vent behind the front wheel.
  ['   dwww', ' ddlw', 'ddw'].forEach((row, v) => [...row].forEach((c, u) => { if (c !== ' ') p.put(2 + u, v - 12, ...{d: [DARK, 1.6], w: [WHITE, 7], l: [LAMP, 7]}[c]); }));   // The headlights: a dark wedge with a bright band that leads up and back to a point.
  p.box(1, -7, 4, -6, DAFF, 6);
  ['   ddd', ' dddrr', '  dddd'].forEach((row, v) => [...row].forEach((c, u) => { if (c !== ' ') p.put(72 + u, v - 14, ...(c === 'r' ? [TAIL, 6] : [DARK, 2])); }));   // Dark rear lights with a little red. The back is almost vertical.
  car.line(.89, .1, .98, .1, DARK, 1.6); car.line(.03, .1, .11, .1, DARK, 1.6); car.box(.93, .42, .962, .36, WHITE, 7);
  for (const q of [.1745, .815]) {                   // Thin tyres on wide rims.
    const x = X(q), y = Y(.25), r = h * .262; p.ell(x, y, r + .9, r + .9, DARK, 1); p.ell(x, y, r, r, DARK, .5); p.ell(x, y, r * .82, r * .82, SLATE, 4.4, 0, .4); p.ell(x, y, r * .62, r * .62, DARK, 1.4);
    for (let k = 0; k < 5; k++) { const a = k * TURN / 5 - TURN / 4; p.line(x, y, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, SLATE, 5); } p.put(x, y, WHITE, 6);
  }
});
ordinary(modelS);
