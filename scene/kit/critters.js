/* ---------- small animals ---------- */
/* ---------- fireflies, which come out as the light fades ---------- */
const SWARM = (SCENE.swarm = { n: 92, near: [300, 60], far: [250, 20] }); // Their number, and where they fly as [first row, depth], near and far.
function fireflies(t, L) {
  if (!fairWeather()) return;
  const hot = pack([250, 255, 170]),
    lime = pack([206, 236, 96]);
  for (let i = 0; i < SWARM.n; i++) {
    const far = i % 4 === 0,
      wx =
        SCENE.left +
        ((i + cell(i, 110)) * SCENE.wide) / SWARM.n +
        Math.sin(t * (0.23 + cell(i, 111) * 0.25) + i) * 13 +
        Math.sin(t * 0.9 + i * 3) * 3,
      wy = (far ? SWARM.far : SWARM.near)[0] + cell(i, 112) * (far ? SWARM.far : SWARM.near)[1],
      x = wx - L,
      y = wy + oy + Math.sin(t * (0.4 + cell(i, 113) * 0.4) + i * 2) * 6;
    if (x < -16 || x > W + 16) continue;
    const g = Math.pow(Math.max(0, Math.sin(t * (0.7 + cell(i, 114) * 0.7) + i * 1.7)), 2.2);
    if (g < 0.06) continue;
    const r = far ? 2 : 5;
    groundedAt(y + 6, () => {
      halo(x, y, r + 1.4, r + 1.4, lime, g * 8, y + 6);
      gleam(x, y, hot, 3 + g * 12);
      if (!far) gleam(x + 1, y, hot, g * 8);
    });
  }
}
/* ---------- a grey cat on the warm bricks, mostly asleep ---------- */
const catArt = creature('cat', 28, 18, 13, 13, (p, awake, f) => {
  const m = SLATE,
    up = awake ? 0 : f * 0.5;
  p.ell(1, 2.4, 8, 1.4, DARK, 1);
  p.ell(1, -0.6 - up * 0.5, 7, 3.2 + up * 0.5, m, 5.6);
  for (const k of [-1, 2, 5]) p.line(k, -3.4 - up, k + 0.6, -1, m, 3);
  if (awake) {
    p.tube(7, 0, 10, -4, 1.2, 1, m, 5);
    p.tube(10, -4, f ? 12 : 8, -8, 1, 0.8, m, 5.6);
  } else p.tube(7, 0, 1, 2, 1.2, 1, m, 4.6);
  const y = awake ? -4 : 0;
  if (awake) p.tube(-4, -1, -5, y, 2, 2, m, 5);
  p.ell(-5, y - 0.4, 3.2, 2.7, m, 6.2);
  for (const x of [-8, -3]) {
    p.put(x, y - 4, m, 5);
    p.put(x, y - 3, m, 6);
  }
  for (const x of [-7, -4]) p.put(x, y - (awake ? 1 : 0), awake ? DAFF : DARK, awake ? 7 : 1);
  p.put(-5, y + 1, BLOOM, 6);
  p.ell(-1, 2, 1.6, 0.9, WHITE, 6);
});
/* ---------- geese on their way home, the birdhouse on its string, and butterflies ---------- */
const goose = sheet(26, 26, 13, 13, (p, f) => {
  // A goose: a long neck, and two-part wings that fold on the way up.
  const a = (f / 16) * TURN,
    up = Math.sin(a),
    tip = Math.sin(a - 0.9),
    wing = (dx, s) => {
      const ex = dx - 0.5,
        ey = -up * 4.2,
        tx = ex + 3.4,
        ty = ey - tip * 4.6;
      p.tube(dx, 0, ex, ey, 1.7, 1.4, K.PLUM, s);
      p.tube(ex, ey, tx, ty, 1.3, 0.6, K.PLUM, s - 0.6);
    };
  wing(-0.5, 1.6);
  p.tube(-4, 0.2, 3, 0, 1, 1.6, K.GREY, 1.6);
  p.tube(-3, 0, -8.5, -1, 0.9, 0.7, K.INK, 2.6);
  p.put(-10, -1, K.INK, 3);
  p.tube(3, 0, 5.5, -0.2, 1, 0.7, K.INK, 3);
  wing(0.8, 3);
});
const aGoose = (i, x, y, t) => {
  if (x > -20 && x < W + 20) {
    zone('goose' + i, x - 11, y - 8, x + 8, y + 8);
    cast(goose(Math.floor(t * 15 + i * 5) & 15), x, y, 1);
  }
};
