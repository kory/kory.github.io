/* ---------- tall clouds over the Olympics, as on warm evenings. They aren't used at the moment ---------- */
/* Kept for a special evening; not part of the page. Kory called these gorgeous, just a bit too much for every day. To bring them back:
   1. in build.ts, add "big-clouds" to FILES, right after "sky"
   2. in painting.js, in scenery(), call bigClouds(t, L) just before firstStar(t, L), so they stand behind the mountains
   3. leave out drawClouds(t, L) there if the small clouds should stay away */
const BIGCLOUDS = [
  {
    w: 250,
    h: 78,
    base: 158,
    x: 415,
    v: 0.11,
    seed: 5,
    towers: [
      [0.46, 1, 0.13],
      [0.36, 0.72, 0.11],
      [0.6, 0.68, 0.12],
      [0.24, 0.42, 0.1],
      [0.73, 0.46, 0.11],
      [0.86, 0.26, 0.09],
      [0.13, 0.24, 0.08],
    ],
  }, // towers: for each one, the position along the base, the height and the width.
  {
    w: 150,
    h: 46,
    base: 154,
    x: 215,
    v: 0.08,
    seed: 23,
    towers: [
      [0.4, 1, 0.14],
      [0.56, 0.72, 0.13],
      [0.26, 0.55, 0.11],
      [0.72, 0.42, 0.1],
      [0.85, 0.24, 0.07],
    ],
  },
  {
    w: 200,
    h: 60,
    base: 158,
    x: -130,
    v: 0.1,
    seed: 41,
    towers: [
      [0.6, 1, 0.13],
      [0.45, 0.74, 0.13],
      [0.75, 0.55, 0.11],
      [0.3, 0.45, 0.11],
      [0.16, 0.25, 0.08],
    ],
  },
];
const BIGINK = [0x80607e, 0x966c88, 0xb07c90, 0xcc9094, 0xe8aa94, 0xf9c69e, 0xffdeb4, 0xfff2d4].map(
    tint,
  ),
  BIGSHAPES = {},
  BIGLIT = {}; // Mauve in the shade, peach and cream in the light.
// The shape: large round masses, with smaller ones growing from their upper edges, all blended together. The value of each dot says how far it bulges towards us, and 0 is clear sky.
function bigShape({ w, h, seed, towers }, ph) {
  const R = seeded(seed),
    balls = [],
    foot = h * 0.9,
    add = (x, y, r, z, depth) => {
      balls.push([
        x + Math.sin(ph + balls.length) * r * 0.05,
        y + Math.cos(ph + balls.length * 2) * r * 0.04,
        r,
        z,
      ]);
      if (!depth) return;
      const n = 4 + ((R() * 3) | 0),
        from = -3.1 + R() * 0.3;
      for (let k = 0; k < n; k++) {
        const a = from + ((k + R() * 0.7) / n) * 3,
          q = r * (0.26 + R() * 0.3);
        add(
          x + Math.cos(a) * r * 0.9,
          y + Math.sin(a) * r * 0.9,
          q,
          z + r * (0.1 + R() * 0.35),
          depth - 1,
        );
      }
    };
  for (let u = 0.1; u < 0.9; u += 0.055) {
    const q = h * (0.13 + 0.13 * Math.sin((u * TURN) / 2)) * (0.8 + R() * 0.4);
    add(w * u, foot - q * 0.7, q, R() * 3, 1);
  } // The towers grow out of one wide body.
  for (const [at, tall, wide] of towers) {
    const top = foot - h * 0.82 * tall;
    let r = w * wide * 0.7,
      y = foot - r * 0.6,
      x = w * at;
    for (let k = 0; ; k++) {
      r = Math.min(r, Math.max(3, (y - top) * 0.9 + 3));
      add(x, y, r, R() * r * 0.3, 2);
      if (y - r <= top || k > 6) break;
      y -= r * (0.55 + R() * 0.25);
      x += (R() - 0.5) * r * 0.9;
      r *= 0.74 + R() * 0.16;
    }
  }
  const Z = new Float32Array(w * h),
    soft = 1.3;
  for (const [x, y, r, z] of balls)
    for (let v = Math.max(0, Math.floor(y - r)); v <= y + r && v < h; v++)
      for (let u = Math.max(0, Math.floor(x - r)); u <= x + r && u < w; u++) {
        const d = r * r - (u + 0.5 - x) ** 2 - (v + 0.5 - y) ** 2;
        if (d > 0) Z[v * w + u] += Math.exp((z + Math.sqrt(d)) / soft);
      }
  for (let v = 0; v < h; v++)
    for (let u = 0; u < w; u++) {
      const i = v * w + u,
        under = v - foot - (noise(u * 0.09, seed) - 0.5) * 4;
      Z[i] =
        Z[i] && under < 0
          ? Math.max(0.01, Math.log(Z[i]) * soft) * Math.min(1, 0.35 - under * 0.11)
          : 0;
    } // The base is almost flat.
  return Z;
}
// The light: a bright side towards the sun, a dark side away from it, and a bright edge. sun: its position measured from the top left corner of the cloud.
function bigShine({ w, h }, Z, sun) {
  const p = new Sprite(w, h),
    z = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : Z[y * w + x]),
    dx = sun[0] - w / 2,
    dy = sun[1] - h * 0.5,
    far = Math.hypot(dx, dy) || 1,
    lx = (dx / far) * 0.8,
    ly = -0.5,
    close = Math.exp(-far / 220);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!z(x, y)) continue;
      const facing = (k) => {
        const gx = (z(x - k, y) - z(x + k, y)) / k / 2,
          gy = (z(x, y - k) - z(x, y + k)) / k / 2;
        return -(gx * -lx + gy * ly) / Math.hypot(gx, gy, 1);
      }; // k: selects the fine structure or the whole mass.
      const rim = !z(x + Math.sign(lx), y) || !z(x, y - 1),
        up = y / h;
      p.put(
        x,
        y,
        0,
        clamp(
          3.7 +
            facing(1) * 1.9 +
            facing(5) * 2.6 +
            (0.5 - up) * 1.6 +
            smooth(0.74, 0.92, up) * -1.1 +
            (rim ? 1.2 + close : 0) +
            (bay(x, y) - 0.5) * 0.5,
          0,
          7,
        ),
      );
    }
  return p;
}
const MELTED = brush(
  `int v = sprite(AT); if (v == 0 || bay(AT.x, AT.y) > K.x) discard; paint(ink(v - 1), 13. / 16.);`,
);
function bigClouds(t, L) {
  // Each has four shapes that blend into each other, and the light changes as it drifts.
  BIGCLOUDS.forEach((c, i) => {
    const span = SOWN + c.w,
      where = (t) => mod(c.x + t * c.v - SOW, span) + SOW - c.w / 2,
      f = t / 20 + i * 0.4,
      n = Math.floor(f),
      q = smooth(0.4, 1, f - n);
    const art = (k) => {
      const side = Math.round((SUN[0] - where((k - i * 0.4) * 20)) / 40) * 40;
      return once(BIGLIT, [i, k % 4, side], () =>
        bigShine(
          c,
          once(BIGSHAPES, [i, k % 4], () => bigShape(c, ((k % 4) * TURN) / 4)),
          [side, SUN[1] - c.base + c.h],
        ),
      );
    };
    const show = (p, fade) =>
      MELTED(where(t) - L - look * 0.6, c.base - c.h + oy, c.w, c.h, {
        art: p,
        row: BIGINK,
        k: [fade, 0, 0, 0],
      });
    show(art(n), 1);
    if (q > 0) show(art(n + 1), q);
  });
}
