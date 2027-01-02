/* ---------- plants: conifers, bushes, grasses, a weeping maple, and trees that bend in the wind (grow, drawn by drawTree) ---------- */
/* ---------- grasses and flowers ---------- */
/* ---------- bushes and trees ---------- */
function conifer(p, cx, base, h, seed, m = FIR, full = 0.42) {
  const R = seeded(seed),
    top = base - h;
  for (let y = 0; y < h; y++) {
    const t = y / h,
      w =
        h *
          full *
          0.5 *
          Math.pow(t, 0.82) *
          (0.72 + 0.5 * Math.abs(((t * (6 + h / 12) + noise(seed, y * 0.1)) % 1) - 0.1)) +
        0.5;
    for (let x = -w; x <= w; x++)
      if (Math.abs(x) < w * 0.72 || R() < 0.62)
        p.put(cx + x, top + y, m, 1.6 - (x / w) * 1.5 + R() * 1.6 - 0.6 - t * 0.6);
  }
  p.box(cx - h * 0.012 - 0.5, base - 2, cx + h * 0.012 + 1, base + 2, WOOD, 1);
}
function blob(p, cx, cy, rx, ry, seed, m = HEDGE, s = 2.6) {
  const R = seeded(seed);
  for (let i = 0; i < 16; i++) {
    const a = R() * 6.28,
      q = Math.sqrt(R()) * 0.72;
    p.ell(
      cx + Math.cos(a) * q * rx,
      cy + Math.sin(a) * q * ry,
      rx * (0.28 + R() * 0.2) + 1,
      ry * (0.3 + R() * 0.22) + 1,
      m,
      s + R() - 0.5 - Math.sin(a) * q,
      0.4,
      1.1,
    );
  }
}
const tuft = (p, R, x, y, n, h, m, w = 1) => {
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 2;
    p.line(x, y, x + a * h * w, y - h * (1 - a * a * 0.45), m, 3 + R() * 3);
  }
}; // a fan of long leaves
const blobs = (p, list, seed, s) => {
  for (const [x, y, a, b, m] of list) blob(p, x, y, a, b, x + seed, m, s);
};
function grow(x, y, a, len, r, depth, seed, spread, up, more) {
  // A bare tree as a list of joints, so that the wind can bend it.
  const R = seeded(seed),
    out = [];
  const go = (par, a, len, r, d) => {
    const id = out.length;
    out.push({ par, a, len, r, d, ph: R() * 6.28 });
    if (d <= 0) return;
    const n = d > depth - 1 ? 3 : 2 + (R() < 0.45);
    for (let i = 0; i < n; i++)
      go(
        id,
        a +
          (i - (n - 1) / 2) * spread * (0.75 + R() * 0.7) +
          (R() - 0.5) * 0.34 +
          (-Math.PI / 2 - a) * up,
        len * (0.66 + R() * 0.24),
        Math.max(0.4, r * (0.58 + R() * 0.12)),
        d - 1,
      );
  };
  if (more.limbs) {
    out.push({ par: -1, a, len, r, d: 6, ph: 0 });
    for (const l of more.limbs) go(0, ...l);
  } else go(-1, a, len, r, depth);
  return Object.assign(out, { x, y }, more);
}
function japaneseMaple(p, x, y) {
  // A low, weeping maple: layers of dark red over a small twisted trunk, with gaps between them.
  const R = seeded(19);
  for (const [a, b, c, d, r] of [
    [0, 0, -2, -7, 1.8],
    [-2, -7, 3, -13, 1.5],
    [-2, -7, -11, -12, 1.2],
    [3, -13, 13, -15, 1.1],
    [3, -13, -3, -20, 1.1],
  ])
    p.tube(x + a, y + b, x + c, y + d, r, r * 0.8, WOOD, 4.4);
  for (const [a, b, w] of [
    [-1, -27, 7],
    [-8, -23, 9],
    [8, -23, 9],
    [-1, -20, 9],
    [-15, -16, 8],
    [15, -17, 9],
    [3, -14, 8],
    [-20, -9, 5],
    [21, -10, 6],
  ])
    for (let u = -w; u <= w; u += 0.5) {
      // One layer: an arch of leaves that is light along the top and hangs down in threads.
      const sag = (u / w) ** 2 * 4.5,
        long = (2 + R() * 4.5) * (1.1 - Math.abs(u / w) * 0.5),
        X = x + a + u,
        Y = y + b + sag;
      for (let k = 0; k < long; k++)
        if (k < 2 || R() < 0.72)
          p.put(
            X + Math.sign(u) * k * 0.3,
            Y + k,
            R() < 0.14 ? TAIL : TULIP,
            (k < 1 ? 5 : 3.4 - k * 0.55) - (R() < 0.3 ? 1.4 : 0),
          );
    }
}
