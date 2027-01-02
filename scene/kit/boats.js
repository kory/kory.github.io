/* ---------- everything that floats ---------- */
// After dark, every ship has lights, and their reflections tremble on the water. lights: [x, y, colour, strength].
const PORT = pack([255, 84, 72]),
  STARBOARD = pack([96, 240, 150]),
  MASTHEAD = pack([255, 250, 230]);
// The reflection of one lamp, which gets fainter further down.
const GLIMMER = brush(
  `float j = float(AT.y), sway = nearest(sin(K.x * 2.2 + j * 1.3 + K.y) * (.4 + j * .12)); int i = AT.x - 3 - int(sway); if (i < 0 || i > 1 || cell(int(K.y) * 9 + AT.y, int(K.x * 3.)) <= .25) discard; float l = floor((1. - j / 9.) * K.z); if (l < 1.) discard; paint(C, l / 16.);`,
);
function shipLights(t, X, y, foot, lights) {
  const n = NIGHT.lamps;
  if (!n) return;
  for (const [u, v, c, strong] of lights) {
    sheen(X + u, y + v, 3 + strong, 2 + strong, c, strong * 2.4 * n);
    put(X + u, y + v, c, (16 * n) | 0);
    GLIMMER(X + u - 3, y + foot, 9, 9, { c, k: [t, u, (4 + strong * 2) * n, 0] });
  }
}
// A ferry route across the Sound. The ship turns round outside the picture. Returns its position and direction.
const shuttle = (t, from, way, speed) => {
    const lo = reach[0] - 50,
      long = reach[1] + 50 - lo,
      p = mod((way > 0 ? from - lo : 2 * long - from + lo) + t * speed, 2 * long);
    return p < long ? [lo + p, 1] : [lo + 2 * long - p, -1];
  },
  turned = (lights, d) => (d > 0 ? lights.map(([u, ...l]) => [-1 - u, ...l]) : lights);
const wake = (x, y, long, t, seed, d = 1) =>
  speckle(x, y, long, ink(WHITE, 7), {
    gaps: [0.35, 0.75],
    l: [11, 3],
    seed,
    tick: (t * 3) | 0,
    zig: true,
    back: d > 0,
  });
const bobbing = (t) => (Math.sin(t * 0.4) > 0.7 ? 1 : 0); // A large ship hardly moves: one dot, now and then.
