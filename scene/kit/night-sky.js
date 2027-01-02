/* ---------- stars, a moon with its real seas and craters, and the reflections of both in the water ---------- */
// The seas and the bright craters with their rays are in their real positions.
const SEAS = [
    [-0.3, -0.46, 0.36, 0.28],
    [0.22, -0.4, 0.2, 0.19],
    [0.4, -0.1, 0.26, 0.2],
    [0.74, -0.3, 0.11, 0.15],
    [0.64, 0.12, 0.14, 0.22],
    [0.44, 0.28, 0.11, 0.12],
    [-0.66, -0.08, 0.22, 0.46],
    [-0.36, -0.02, 0.22, 0.2],
    [-0.56, 0.42, 0.13, 0.13],
    [-0.18, 0.34, 0.26, 0.18],
    [0, -0.8, 0.4, 0.06],
  ],
  RAYED = [
    [-0.1, 0.7, 0.1, 0.62],
    [-0.32, -0.14, 0.07, 0.22],
    [-0.62, -0.12, 0.05, 0.14],
    [-0.7, -0.42, 0.05, 0.1],
  ];
const MOONFACE = (() => {
  const r = 12,
    out = image(25, 25, new Uint32Array(625));
  for (let v = -r; v <= r; v++)
    for (let u = -r; u <= r; u++) {
      const x = u / (r + 0.2),
        y = v / (r + 0.2),
        far = Math.hypot(x, y);
      if (far > 1.01) continue;
      let sea = 0,
        bright = 0;
      for (const [a, b, p, q] of SEAS)
        sea = Math.max(sea, clamp((1.25 - Math.hypot((x - a) / p, (y - b) / q)) * 2));
      for (const [a, b, core, long] of RAYED) {
        const d = Math.hypot(x - a, y - b),
          spoke = Math.abs(Math.sin(Math.atan2(y - b, x - a) * 4 + a * 9));
        bright = Math.max(
          bright,
          d < core ? 1 : d < long && spoke > 0.93 ? 0.5 * (1 - d / long) + 0.15 : 0,
        );
      }
      const l = clamp(
        sea * 0.62 * (1 - bright) +
          clamp((far - 0.72) * 1.3) * 0.5 +
          noise(u * 0.5 + 9, v * 0.5) * 0.16 -
          bright * 0.2 +
          (bay(u + 64, v + 64) - 0.5) * 0.13,
      );
      out.paint[(v + r) * 25 + u + r] = pack(mix([255, 251, 232], [142, 146, 172], l));
    }
  return out;
})();
const MOONDISC = brush(`vec4 c = picture(AT); if (c.a == 0.) discard; paint(c.rgb, 1.);`);
const STARS = pack([235, 240, 255]),
  skySpan = () => Math.max(SCENE.wide, W + 60),
  starCount = () => Math.round((150 * skySpan()) / W),
  twinkle = (i, t, L) => [
    mod(cell(i, 143) * skySpan() - L, skySpan()) - 2,
    cell(i, 140) * (SCENE.horizon + oy - 30),
    (clamp(NIGHT.level * 2 - 1) *
      (6 + cell(i, 141) * 10) *
      (0.7 + 0.3 * Math.sin(t * (1 + cell(i, 142) * 2) + i))) |
      0,
  ]; // The position and current brightness of star i.
function nightSky(t, L, between) {
  // The stars, and a moon that rises as the sun sets.
  const n = NIGHT.level;
  if (!n) return;
  for (let i = 0, n = starCount(); i < n; i++) {
    const [x, y, l] = twinkle(i, t, L);
    if (l >= 1) put(x, y, STARS, l);
  }
  if (between) between();
  const x = SCENE.moon()[0] - L,
    y = moonRow(),
    r = 12;
  sheen(x, y, 42, 42, pack([190, 205, 255]), 5 * n);
  MOONDISC(x - 12, y - 12, 25, 25, { art: MOONFACE });
  if (n > 0.5) zoneAt('moon', x, y, 12, 12, 12);
}
/* ---------- moonlight on the water. Its effect on everything else is in shadows.js ---------- */
const SILVER = pack([214, 228, 255]);
// The reflections of one star and of the evening star.
const INRIPPLES = brush(
    `int i = int(K.y); if (cell(i * 5 + AT.y, int(K.x * 2.5 + cell(i, 261) * 4.)) <= .22) discard; int u = AT.x - 3 - int(floor(sin(K.x * 1.9 + K.y + float(AT.y) * 1.4) * 1.3)); float l = u == 0 ? min(16., K.z * (1.25 - float(AT.y) * .24)) : u == 1 && AT.y == 0 && K.z > 7. ? K.z * .7 : 0.; if (l < 1.) discard; paint(C, floor(l) / 16.);`,
  ),
  EVENINGPATH = brush(
    `int k = AT.y + 2; float f = float(k); if (cell(k, int(K.x * 2.6 + cell(k, 262) * 3.)) <= .3) discard; int u = AT.x - 6 - int(floor(sin(f * 1.1 + K.x * 1.7) * (.6 + f * .06))); float l = u == 0 ? K.y * (1. - f / K.z * .6) : u == 1 && (k & 1) == 1 ? K.y * .55 : 0.; if (l < 1.) discard; paint(C, floor(l) / 16.);`,
  );
function moonOnWater(t, L, wtop, evening) {
  const n = NIGHT.level * clearSky();
  if (n < 0.1) return;
  const mx = SCENE.moon()[0] - L;
  const sky = SCENE.horizon + oy;
  for (let j0 = 0, all = starCount() * 2; j0 < all; j0++) {
    const i = j0 >> 1,
      again = j0 & 1; // The reflection of every star trembles and twinkles with it. Bright ones have a short streak.
    const [x0, y, l] = twinkle(i, t, L),
      x = again ? mod(x0 + skySpan() * 0.37, skySpan()) : x0;
    if (l < 4) continue;
    const k = 2 + (again ? cell(i, 263) : 1 - y / sky) * (SCENE.water - 7),
      long = l > 11 ? 4 : l > 7 ? 3 : 2;
    INRIPPLES(x - 3, wtop + k, 8, long, { c: STARS, k: [t, i, l, 0] });
  }
  if (evening !== undefined)
    EVENINGPATH(evening - 6, wtop + 2, 14, SCENE.water - 6, {
      c: STARS,
      k: [t, 11 * n, SCENE.water, 0],
    }); // The evening star has a path of light of its own.
  lightOnWater(t, mx, wtop, SCENE.water, SILVER, n);
}
