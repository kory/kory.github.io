/* ---------- the neighbourhood, in the coordinates of the original photo at half size ---------- */
// The street with its houses, and our garden in front of it. All houses stand on the same row, whatever grows in front of them.
const ROOFS = kinds(ROOF),
  GARDENFLOOR = kinds(
    FIR,
    HEDGE,
    LEAF,
    SAGE,
    BUTTER,
    WHITE,
    STONE,
    SIDE,
    TRIM,
    LILAC,
    BLOOM,
    TULIP,
    DAFF,
  ).map((v, i) => i && !v);
const mid = paintedSheet({
    open: 244,
    stands: (v, x, y, foot) =>
      y > 250
        ? foot
        : LEAFY[v]
          ? y > 214
            ? Math.min(foot, 262)
            : 214
          : y < 206 && x > 140 && !ROOFS[v]
            ? 240
            : 246,
  }),
  near = paintedSheet({ lies: GARDENFLOOR });
const NEONSIGN = fixture(),
  STEEPLE = {
    x: 21,
    y: 169,
    foot: 212,
    lit: () => Math.min(NIGHT.level, NIGHT.lamps) * NEONSIGN.on,
  }; // Only at night and when the sky is clear.
// The lantern beside the steps of the yellow house, and the one in our garden. Their light is in night.js.
const YARDLIGHT = fixture({
  glow: [24, 21, (on) => 2.5 + 7 * on],
  light: [96, 1],
  flicker: (t) => 1 + Math.sin(t * 1.1 + 2) * 0.05,
});
const GARDENLAMP = fixture();
onto('houses', (t, L) =>
  neonCross(STEEPLE.x - L, STEEPLE.y + oy, STEEPLE.lit(t), STEEPLE.foot + oy),
);
onto('light', (t) => neonMist(STEEPLE.x - lookingAt().M, STEEPLE.y + oy, STEEPLE.lit(t)));
const strip = (y0, y1, m, shade) =>
  grid(X0, X0 + WORLD, y0, y1, (x, y) => mid.put(x, y, m, shade(x, y))); // Lawns, pavements and the street, across the whole picture.

// The brick patio is a round area that narrows into a path and bends towards the house.
const patioX = (y) => 167 + Math.pow(clamp((y - 415) / 32), 1.6) * 35,
  patioHalf = (y) =>
    Math.max(y > 412 ? 15 : 0, 43 * Math.sqrt(Math.max(0, 1 - ((y - 410) / 17) ** 2)));
const soil = (p, x, y, red = smooth(338, 352, x) * (1 - smooth(500, 512, x))) =>
  p.put(
    x,
    y,
    bay(x + 1, y) < red ? CLAY : WOOD,
    (red > 0.5 ? 0.6 : 1.2) + noise(x * 0.4, y * 0.5) * 1.6 + (cell(x, y) > 0.86 ? 1.6 : 0),
  ); // Dark earth, with red bark near the path.
function rock(p, R, x, y, a, b, m) {
  // A rough, angular rock: dark at the base, with a lighter top.
  const between = ranged(R),
    ring = Array.from({ length: 7 }, (_, i) => [
      Math.cos(i * 0.9) * between(0.8, 1.1),
      Math.sin(i * 0.9) * between(0.8, 1.1),
    ]),
    at = (k, dx, dy) => ring.map(([u, v]) => [x + dx + u * a * k, y + dy + v * b * k]);
  p.ell(x + 0.5, y + b * 0.5, a + 0.8, b * 0.7, DARK, 1.4);
  p.poly(at(1, 0, 0), m, 3.2);
  p.poly(at(0.66, -a * 0.14, -b * 0.3), m, 5.4);
}
{
  // The slope behind the houses: rows of trees and hedges that look hazier with distance, and fences in the gaps between houses.
  const R = seeded(12),
    G = seeded(90),
    ridge = (x) => {
      const gap = smooth(296, 322, x) * (1 - smooth(418, 446, x));
      return (
        194 +
        gap * 7 -
        noise(x * 0.05, 3) * 5 * (1 - gap * 0.7) -
        noise(x * 0.21, 8) * 4 * (1 - gap * 0.6)
      );
    };
  for (let x = SOW; x < SOW + SOWN; x++)
    for (let y = ridge(x); y < 262; y++)
      mid.put(x, y, SAGE, 1 + noise(x * 0.3, y * 0.3) * 1.4 + (y - ridge(x) < 1.5 ? 1.4 : 0));
  for (const [down, m, s, size] of [
    [6, SAGE, 2.2, 3.4],
    [12, HEDGE, 2.8, 4.6],
    [20, SAGE, 2.4, 5.4],
    [29, HEDGE, 3.4, 6],
  ])
    for (let x = SOW; x < SOW + SOWN; x += 6 + G() * 5)
      blob(
        mid,
        x,
        ridge(x) + down + G() * 3,
        size + 3 + G() * 3,
        size * (0.8 + G() * 0.3),
        (x + 1500) | 0,
        G() < 0.25 ? LEAF : m,
        s,
      );
  grid(SOW, SOW + SOWN, 226, 250, (x, y) =>
    mid.put(
      x,
      y,
      WOOD,
      y < 228
        ? 6
        : 4.2 +
            cell(x >> 2, 77) * 1.4 -
            (mod(x, 4) === 0 ? 1.8 : 0) -
            (y - 228) * 0.05 -
            (y === 232 ? 0.8 : 0),
    ),
  );
  mid.bare = mid.d.slice();
  for (const [x, y, w, s] of [
    [560, 199, 42, 3.6],
    [640, 202, 38, 2.8],
  ])
    farHouse(mid, x, y, w, s);
  mid.standing((p) => church(p, STEEPLE.x, STEEPLE.y)); // On the next street, behind the first house.
  // The roofs of the next street's houses, just above the first row.
  const beyond = (cx, peak, half, eave, long, m, lit) => {
    mid.poly(
      [
        [cx, peak],
        [cx + long, peak],
        [cx + long + half * 0.8, eave],
        [cx, eave],
      ],
      STREET,
      shingle(2.6),
    );
    mid.box(cx, peak - 1, cx + long, peak, STREET, 4.6);
    {
      const board = siding(m === WHITE ? 3.8 : 4.6);
      mid.box(
        cx - half + 3,
        eave - 1,
        cx + long + half * 0.8 - 2,
        eave + 22,
        m,
        (x, y) => board(x, y) - ((y - eave) % 3 === 0 ? 1.3 : 0),
      );
      for (const x of [cx - half + 2, cx + half - 3]) mid.box(x, eave, x + 1, eave + 22, TRIM, 5);
    } // clapboards with a shadow under every third, and white corner boards
    gable(mid, cx, peak - 1, half, eave, m, m === WHITE ? 4 : 5); // Small plain windows with plenty of wall in between.
    if (half > 12) plainWindow(mid, cx - 2, peak + 6, 4, 5, lit);
    plainWindow(mid, cx - 7, eave + 5, 4, 7, lit);
    plainWindow(mid, cx + 3, eave + 5, 4, 7, lit * 0.8);
    blobs(
      mid,
      [
        [cx - half + 2, eave + 21, 6, 4, HEDGE],
        [cx - 1, eave + 23, 9, 4, LEAF],
        [cx + half, eave + 21, 7, 5, HEDGE],
      ],
      cx + 1700,
      3,
    );
  };
  for (const h of [
    [416, 194, 10, 203, 12, BUTTER, 0.7],
    [690, 190, 14, 202, 30, BLUE, 0.8],
  ])
    beyond(...h);
  for (const [x0, x1, y] of [
    [184, 224, 185],
    [84, 118, 186],
    [612, 650, 184],
  ]) {
    mid.poly(
      [
        [x0 + 5, y],
        [x1 - 5, y],
        [x1 + 4, y + 12],
        [x0 - 4, y + 12],
      ],
      STREET,
      shingle(2.2),
    );
    mid.box(x0 + 5, y - 1, x1 - 5, y, STREET, 4.2);
    flue(mid, x1 - 12, x1 - 8, y - 4, y + 4);
  } // Only their tops are visible.
  for (let i = 0; i < 64; i++) {
    const x = SOW + R() * SOWN,
      h = 8 + R() * 13;
    if (x > 306 && x < 436) continue;
    const fir = R() < 0.6;
    if ((x > 142 && x < 188) || (x > 18 && x < 68)) continue;
    fir
      ? conifer(mid, x, 203, h * 1.2, i, FIR, 0.5)
      : blob(mid, x, 199, h * 0.55, h * 0.42, i, HEDGE, 1.6);
  }
  for (const [x, h] of [
    [193, 22],
    [221, 28],
    [245, 34],
    [261, 36],
    [-60, 34],
    [588, 30],
    [606, 38],
    [690, 30],
  ])
    conifer(mid, x, 205, h, x + 400, FIR, 0.5);
  whiteHouse(mid, 267, 185);
  blobs(
    mid,
    [
      [40, 199, 6, 5, HEDGE],
      [34, 202, 7, 9, HEDGE],
      [32, 206, 7, 7, HEDGE],
      [23, 193, 4, 7, LEAF],
      [23, 201, 6, 8, LEAF],
      [23, 209, 7, 7, LEAF],
      [30, 211, 7, 5, HEDGE],
    ],
    2300,
    3.4,
  ); // At the corner of the church, as in the photo: a golden cedar, and round shrubs below the large window.
  flue(mid, -25, -20, 174, 188);
  mid.box(-26, 178, -19, 179, BRICK, 5);
  mid.box(-24, 171, -21, 173, CLAY, 5);
  {
    const cx = -32,
      peak = 184,
      eave = 200,
      half = 15,
      at = slope(cx, half, peak, eave); // At the far left, half behind the large evergreen: a house with cedar shingles and white trim.
    behind(mid, cx, 30, 14, peak, eave);
    front(mid, cx, half - 2, peak, eave, 246, CEDAR, shake(4.6));
    mid.box(cx + half - 2, eave, cx + 20, 230, CEDAR, shake(3.4));
    mid.box(cx - half + 2, eave, cx - half + 4, 246, TRIM, 6);
    mid.box(cx - half + 2, 204, cx + half - 2, 206, TRIM, 6);
    mid.box(cx - half + 2, 206, cx + half - 2, 207, CEDAR, 1.4);
    verge(mid, cx, half, at, 6.4, 5.6);
    for (let x = cx - half; x < cx + half; x++) mid.put(x, at(x) + 2, CEDAR, 1.4);
    for (const [x, y, w, h, q] of [
      [cx - 2, 193, 5, 7, 0.8],
      [cx - 8, 210, 6, 10, 0.9],
      [cx, 210, 6, 10, 0.7],
    ]) {
      plainWindow(mid, x, y, w, h, q);
      mid.box(x - 2, y + h + 1, x + w + 2, y + h + 2, TRIM, 7);
      mid.box(x + (w >> 1), y, x + (w >> 1) + 1, y + (h >> 1), TRIM, 4.6);
    }
    for (const [x, y, h] of [
      [cx - 6, 193, 7],
      [cx + 5, 193, 7],
      [cx - 12, 210, 10],
      [cx + 8, 210, 10],
    ]) {
      mid.box(x, y, x + 2, y + h, GREEN, (a, b) => 4 + (b & 1) * 1.2);
      mid.box(x, y - 1, x + 2, y, GREEN, 6);
    } // shutters
    for (const [x0, x1, y] of [
      [cx - 4, cx + 5, 202],
      [cx - 10, cx + 8, 222],
    ]) {
      mid.box(x0, y, x1, y + 1, WOOD, 4.4);
      for (let x = x0; x < x1; x++) {
        mid.put(x, y - 1, LEAF, 4 + (x & 1));
        if (mod(x, 3) === 0) mid.put(x, y - 2, x & 1 ? TULIP : BLOOM, 6);
      }
    } // window boxes
    for (let x = cx - half + 4; x < cx + half - 2; x += 3) mid.put(x, 207, TRIM, 4.4);
    for (const d of [-1, 1]) brace(mid, cx + d * 10, (x) => at(x) + 2, 3, 5);
    mid.box(cx, 185, cx + 1, 190, TRIM, 6);
    mid.box(cx - 2, 188, cx + 3, 189, TRIM, 5.4); // Small blocks under the band, brackets, and a cross beam at the peak.
    ivy(77, 90, cx - half + 3, 236, 5, 3, 32);
  } // ivy up the corner
  blobs(
    mid,
    [
      [150, 200, 9, 7, HEDGE],
      [184, 197, 10, 7, SAGE],
    ],
    1900,
    2.2,
  ); // A small Tudor house between the first two: a steep gable, dark timbers on cream plaster, and a garden.
  {
    const cx = 167,
      peak = 180,
      eave = 201,
      half = 14,
      beam = (a, b, c, d) => mid.line(a, b, c, d, WOOD, 2);
    mid.box(180, 174, 186, 192, BRICK, bricks);
    mid.box(179, 173, 187, 175, WALK, 4.6);
    for (const x of [181, 184]) {
      mid.box(x, 170, x + 2, 173, CLAY, 5);
      mid.put(x, 170, CLAY, 7);
    }
    mid.box(179, 178, 187, 179, BRICK, 5.4);
    behind(mid, cx, 18, 12, peak + 1, eave);
    front(mid, cx, half - 1, peak, eave, 222, CREAM, (x, y) => 5 + noise(x * 0.5, y * 0.5) * 0.8);
    beam(155, 202, 179, 202);
    beam(155, 203, 179, 203);
    beam(160, 191, 174, 191);
    beam(167, 183, 167, 191);
    for (const x of [159, 175]) beam(x, 197, x, 201);
    beam(161, 201, 163, 192);
    beam(173, 201, 171, 192);
    for (const x of [157, 163, 170]) beam(x, 204, x, 220);
    verge(mid, cx, half, slope(cx, half, peak, eave), 5, 4, WOOD);
    mid.box(cx, 176, cx + 1, 180, WOOD, 4.6);
    mid.box(cx - 1, 188, cx + 2, 189, WOOD, 3);
    for (let x = 156; x < 179; x++) if (mod(x, 4) === 0) mid.put(x, 204, WOOD, 4.4); // a finial, and carved ends under the big beam
    ivy(78, 70, 157, 218, 6, 4, 22);
    mid.box(163, 192, 172, 200, WOOD, 2);
    for (const x of [164, 168]) {
      pane(mid, x, 193, x + 3, 199, 3, 0.9);
      mid.box(x, 195, x + 3, 196, TRIM, 4.6);
    }
    mid.box(163, 200, 172, 201, LEAF, 5);
    for (const x of [163, 166, 168, 171]) mid.put(x, 200, TULIP, 6);
    mid.box(163, 201, 172, 202, WOOD, 4.6);
  } // two little casements and a flower box
  blobs(
    mid,
    [
      [153, 213, 7, 6, HEDGE],
      [161, 216, 8, 5, LEAF],
      [156, 221, 9, 6, HEDGE],
    ],
    1950,
    3,
  );
  {
    const R = seeded(31);
    scatter(R, 16, 157, 213, 8, 5, (x, y) => mid.put(x, y, BLOOM, 5 + R() * 2));
  }
}
const WIRES = [
  [-96, 168],
  [53, 176],
  [202, 166],
  [381, 159],
  [445, 169],
  [566, 165],
  [668, 169],
]; // Where the power line is attached.
// The positions of the poles and the rows where they end. Each has a transformer, a grey can on its side.
const POLES = [
    [-96, 163],
    [53, 171],
    [202, 161],
    [372, 167],
    [381, 154],
    [445, 164],
    [566, 160],
    [668, 164],
  ],
  hangsCan = (p, x, y) => {
    p.box(x, y, x + 4, y + 7, SLATE, 3);
    p.box(x, y, x + 1, y + 7, SLATE, 5);
    p.box(x, y, x + 4, y + 1, SLATE, 6);
    p.put(x + 1, y - 1, DARK, 2);
    p.put(x + 3, y - 1, DARK, 2);
  };
let DOWNLINE;
{
  // telephone poles
  const pole = (x, t) => {
    mid.box(x, t, x + 1.4, 205, WOOD, 1.4);
    mid.box(x - 4, t + 5, x + 5, t + 6, WOOD, 1.4);
    hangsCan(mid, x + 2, t + 9);
  };
  for (const at of POLES) if (at[0] !== 202) pole(...at);
  const wire = (x0, y0, x1, y1, sag = 5) => {
    along(x0, y0, x1, y1, Math.max(x1 - x0, Math.abs(y1 - y0)), (x, y, q) =>
      mid.put(Math.round(x), y + arch(q) * sag, DARK, 2),
    );
  };
  WIRES.reduce((a, b) => (a[0] !== 202 && b[0] !== 202 && wire(...a, ...b), b));
  DOWNLINE = removable(mid, [50, 155, 384, 206], () => {
    pole(202, 161);
    wire(...WIRES[1], ...WIRES[2]);
    wire(...WIRES[2], ...WIRES[3]);
  }); // A storm can break this one (gags/outage.js).
  wire(372, 172, 381, 159, 2); // The line from the short pole to its tall neighbour. The fiber line with the crow hangs between the tall poles (gags/wifi.js).
}
conifer(mid, 139, 207, 61, 5, FIR, 0.66);
{
  const R = seeded(8);
  for (let i = 0; i < 900; i++) {
    const t = Math.pow(R(), 0.7),
      y = 147 + t * 56,
      w = 4 + 15 * Math.pow(t, 0.7);
    mid.put(139 + (R() - 0.5) * 2 * w, y, FIR, 1 + R() * 2.4);
  }
} // the great dark tree
dutchColonial(mid);
garage(mid, NAVY);
craftsman(mid, SAGE, CEDAR, BRICK);
const panesBefore = LIGHTS.length,
  doorsBefore = DOORS.length,
  OLDHOUSE = removable(mid, [155, 180, 273, 249], () => bungalow(mid, 0, 1, BUTTER, CLAY, NAVY));
Object.assign(OLDHOUSE, { panes: LIGHTS.slice(panesBefore), door: doorsBefore });
rambler(mid); // A developer wants to buy the yellow house (gags/developer.js).
creamHouse(mid);
bungalow(mid, 520, 1, SAGE, SIDE);
{
  // The edge of the photo: a large old evergreen with a ragged outline, and shrubs around it.
  const R = seeded(29),
    cx = -3,
    base = 236,
    h = 88;
  blobs(
    mid,
    [
      [-52, 226, 15, 15, HEDGE],
      [-34, 232, 13, 12, SAGE],
      [-46, 238, 14, 8, FIR],
    ],
    700,
    2.4,
  );
  mid.tube(cx, base, cx + 1, base - h + 6, 2.4, 0.8, WOOD, 2);
  for (let y = 3; y < h - 9; y += 3.4) {
    const t = y / h;
    for (const d of R() < 0.5 ? [-1, 1] : [1, -1]) {
      const len = (3 + Math.pow(t, 0.75) * 27) * (0.5 + R() * 0.62),
        y0 = base - h + y,
        drop = len * (0.16 + R() * 0.2);
      mid.tube(cx, y0, cx + d * len, y0 + drop, 2 + t, 1.1, FIR, 2.2 - d * 0.7);
      for (let q = 0.25; q <= 1; q += 3 / (len + 3))
        mid.ell(
          cx + d * len * q,
          y0 + drop * q + 1.6 + R() * 2,
          2.6 + R() * 1.8,
          1.8 + R() * 1.3,
          FIR,
          2.1 - d * 0.8 + R() * 1.2,
          0.55,
        );
    }
  }
  mid.line(cx + 0.5, base - h - 4, cx + 0.5, base - h + 6, FIR, 2.4);
  blob(mid, -16, 238, 13, 9, 731, HEDGE, 2.8);
  blob(mid, 6, 240, 11, 7, 733, LEAF, 2.2);
}
for (const [x, h, f] of [
  [500, 86, 0.62],
  [486, 50, 0.6],
])
  conifer(mid, x, x > 400 ? 214 : 226, h, x + 77, FIR, f);
blob(mid, 499, 158, 19, 20, 5, FIR, 1.5);
blob(mid, 494, 178, 21, 12, 6, FIR, 1.4);
blobs(
  mid,
  [
    [488, 217, 13, 6, HEDGE],
    [507, 217, 14, 7, SAGE],
    [524, 217, 12, 7, HEDGE],
  ],
  1200,
  3,
); // the big one, and shrubs at its feet
const YARDLAMP = [236, 272]; // x, and the row where it stands.
// Paints a driveway on the far side. It leads from the garage (row y0, from and to) to the sidewalk at the width of the door, and then widens through the strip of grass to the lowered kerb. put(x, y, shade) paints one dot.
const SIDEWALK = [276, 284],
  KERBROW = 297,
  GARAGEDRIVE = [243, [278, 299], [269, 302]];
const driveMiddle = (y, [y0, top, foot] = GARAGEDRIVE) =>
    lerp(middling_(top), middling_(foot), clamp((y - y0) / (SIDEWALK[1] - y0))),
  middling_ = ([a, b]) => (a + b - 1) / 2; // The middle of the driveway, for anybody who drives on it.
function layDriveway(put, y0, [a0, b0], [a1, b1], flare = 7) {
  const [walk, verge] = SIDEWALK;
  for (let y = y0; y <= KERBROW; y++) {
    const q = clamp((y - y0) / (verge - y0)),
      a = lerp(a0, a1, q),
      b = lerp(b0, b1, q),
      wing = y < verge ? 0 : clamp((y - verge + 1) / (KERBROW - 1 - verge)) ** 1.3 * flare,
      mid_ = (a + b) / 2;
    for (let x = Math.round(a - wing); x < Math.round(b + wing); x++) {
      const rough = noise(x * 0.14, y * 0.25) * 0.9 + (cell(x, y) - 0.5) * 0.3,
        out = x < a ? a - x : x >= b ? x - b + 1 : 0,
        edge = x === Math.round(a - wing) || x === Math.round(b + wing) - 1;
      let s = 3.5 + (y - y0) * 0.016 + rough;
      if (y >= walk && y < verge)
        s = 3.3 + rough - (edge || y === walk ? 1.5 : 0); // The sidewalk crosses it.
      else if (y === KERBROW) s = 1.5;
      else if (y === KERBROW - 1)
        s = 5.8; // The edge of the kerb, and the gutter below it.
      else if (out)
        s = (x < a ? 4.9 : 2.6) + rough * 0.5; // The sides of the ramp, one of them towards the light.
      else {
        if (edge) s -= 1.3;
        if (y < walk && Math.abs(x + 0.5 - mid_) < 0.6) s -= 1.1;
        if ((y < walk && (y - y0) % 11 === 10) || y === verge) s -= 1.2;
      } // joints
      put(x, y, s);
    }
  }
}
{
  // yards, the wall, the pavement and the street
  const lawn = (y0, y1, s) =>
    strip(
      y0,
      y1,
      GRASS,
      (x, y) => s + noise(x * 0.12, y * 0.3) * 2.4 + (cell(x, y) - 0.5) * 1.4 - 1,
    );
  for (let x = X0; x < X0 + WORLD; x++) {
    const t = 243 + noise(x * 0.07, 40) * 2.4;
    for (let y = t; y < 271; y++)
      mid.put(
        x,
        y,
        GRASS,
        2.2 + noise(x * 0.1, y * 0.22) * 2.6 + (cell(x, y) - 0.5) * 1.3 - (y > 266 ? 1 : 0),
      );
  }
  strip(
    270,
    276,
    WALK,
    (x, y) =>
      1.4 +
      (y === 270 ? 1.8 : 0) +
      noise(x * 0.3, y) * 0.8 -
      ((x + (y & 2) * 3) % 9 === 0 ? 0.8 : 0),
  );
  strip(
    276,
    284,
    WALK,
    (x, y) =>
      3 + noise(x * 0.1, y * 0.4) * 0.9 - (((x + (y - 276) * 0.6) | 0) % 24 === 0 ? 1.6 : 0),
  );
  lawn(284, 297, 2.6);
  strip(296, 345, STREET, (x, y) => {
    const u = x + (y - 296) * 0.55 + 2000,
      row = y < 312 ? 0 : 1,
      slab = u % 74 < 1 || y === 312;
    return y < 298
      ? 4.6
      : 3.1 +
          (y - 296) * 0.02 +
          (cell(Math.floor(u / 74), row + 40) - 0.5) * 1.1 +
          noise(x * 0.05, y * 0.14) * 1.3 +
          (cell(x, y) - 0.5) * 0.5 -
          (slab ? 1.7 : 0);
  }); // Concrete slabs in slightly different shades.
  layDriveway((x, y, q) => mid.put(x, y, WALK, q), ...GARAGEDRIVE);
  for (const c of [66, 221]) {
    mid.poly(
      [
        [c - 7, 248],
        [c + 7, 248],
        [c + 9, 276],
        [c - 9, 276],
      ],
      WALK,
      (x, y) => 3.4 + groove(y, 5, 1.2),
    );
    steps(mid, c - 7, c + 7, 244);
  }
  lawn(346, 372, 2.6);
  mid.poly(
    [
      [73, 346],
      [113, 346],
      [118, 358],
      [62, 358],
    ],
    WALK,
    (x, y) => 3.8 + noise(x * 0.1, y * 0.3),
  );
  strip(345, 347, WALK, (x, y) => (y === 345 ? 4 : 2.4));
  for (let y = 246; y < 277; y++) {
    const c = brickWalk(y),
      w = 4.5 + (y - 246) / 15;
    for (let x = c - w; x < c + w; x++)
      mid.put(
        x,
        y,
        WALK,
        Math.abs(x - c) > w - 1.2 ? 2.4 : 4 + noise(x * 0.2, y * 0.5) - (y % 7 === 0 ? 1 : 0),
      );
  } // the brick house's curving walk
  mid.poly(
    [
      [407, 243],
      [411, 243],
      [446, 276],
      [440, 276],
    ],
    WALK,
    5,
  );
  mid.poly(
    [
      [411, 243],
      [413, 244],
      [450, 276],
      [446, 276],
    ],
    WALK,
    2,
  ); // the low wall beside the garage lawn
  const R = seeded(31);
  blobs(
    mid,
    [
      [156, 236, 14, 13],
      [136, 240, 9, 8],
      [98, 246, 12, 8],
      [170, 249, 8, 5],
      [238, 243, 10, 7],
      [309, 237, 9, 10],
      [247, 267, 6, 5],
      [331, 245, 9, 6],
      [366, 248, 11, 5],
      [12, 246, 16, 12],
      [130, 258, 11, 9],
      [474, 245, 12, 5],
      [500, 250, 16, 7],
      [-30, 246, 15, 9],
      [-150, 246, 13, 8],
      [-190, 243, 14, 10],
      [560, 247, 12, 8],
      [640, 246, 14, 9],
      [700, 248, 14, 9],
    ],
    900,
  );
  for (let i = 0; i < 26; i++) {
    const x = SOW + R() * SOWN,
      y = 266 + R() * 4,
      wide = 5 + R() * 6,
      high = 2.4 + R() * 2;
    if (
      !DOORS.some((d) => Math.abs(d.way(y) - x) < wide + 10) &&
      Math.abs(driveMiddle(y) - x) > wide + 18
    )
      blob(mid, x, y, wide, high, i, HEDGE, 2);
  } // Never on a path or on the driveway.
  mid.standing((p) => {
    // A lantern beside the steps of the yellow house. Its light is yardLantern (night.js).
    const [x, foot] = YARDLAMP;
    p.box(x, foot - 16, x + 2, foot, DARK, 3);
    p.box(x - 1, foot - 1, x + 3, foot + 1, DARK, 2);
    p.box(x - 3, foot - 24, x + 5, foot - 15, DARK, 3);
    YARDLIGHT.paint(p, () => {
      p.box(x - 2, foot - 23, x + 4, foot - 16, LAMP, 6.6);
      p.box(x - 2, foot - 20, x + 4, foot - 19, LAMP, 4.6);
    });
    p.box(x - 4, foot - 25, x + 6, foot - 24, DARK, 5);
    p.box(x - 2, foot - 27, x + 4, foot - 25, DARK, 4);
    p.box(x, foot - 28, x + 2, foot - 27, DARK, 5);
  }, 'yardlamp');
}
strip(
  357,
  378,
  WALK,
  (x, y) =>
    (y === 357 ? 5.4 : 3.8) +
    noise(x * 0.1, y * 0.4 + 9) * 0.9 -
    (((x + (y - 357) * 0.6 + 2000) | 0) % 28 === 0 ? 1.7 : 0),
);
{
  // Our front garden from left to right: urn, patio, angel, heather, magnolia, birdbath, lamp, and the curved path.
  const R = seeded(4),
    P = near,
    stone = (x, y, a, b, m = WALK, q = 5) => {
      P.ell(x, y + 1, a, b, DARK, 1);
      P.ell(x, y, a, b, m, q, 0.12);
    };
  const pathC = (y) => 456 + Math.pow(Math.max(0, 414 - y) / 44, 1.5) * 22;
  for (let x = X0; x < X0 + WORLD; x++) {
    const t = 370 + noise(x * 0.05, 60) * 3;
    for (let y = t; y < TALL; y++) {
      const green = clamp(smooth(118, 100, x) + smooth(500, 524, x));
      if (bay(x, y) < green) P.put(x, y, HEDGE, 2 + noise(x * 0.22, y * 0.25) * 3);
      else soil(P, x, y);
    }
  }
  for (let i = 0; i < 40; i++) {
    const x = R() < 0.55 ? SOW + R() * 320 : 540 + R() * 190;
    blob(P, x, 384 + R() * 32, 9 + R() * 14, 6 + R() * 7, i + 50, HEDGE, 2.4);
  }
  for (let y = 392; y < TALL; y++)
    for (let x = 112; x < 222; x++) {
      const out = Math.abs(x - patioX(y)) - patioHalf(y);
      if (out > (noise(x * 0.25, y * 0.4) - 0.5) * 5) continue;
      const far = Math.hypot((x - 168) * 0.62, y - 366);
      wornBrick(P, x, y, Math.atan2((x - 168) * 0.62, y - 366) * 42 + 200, far);
    } // the brick patio, laid in curves
  for (const [x, y] of [
    [136, 402],
    [178, 404],
  ]) {
    P.ell(x, y, 6, 2.2, TRIM, 5);
    for (let i = -5; i <= 5; i += 2)
      P.line(x + i, y - 1, x + i, y - 10 + Math.abs(i) * 0.5, TRIM, 5);
    P.line(x - 5, y - 8, x, y - 11, TRIM, 6);
    P.line(x, y - 11, x + 5, y - 8, TRIM, 6);
    for (const k of [-4, 4]) P.line(x + k, y, x + k, y + 9, TRIM, 4);
  }
  P.ell(157, 401, 12, 4, TRIM, 6, 0, 0.4);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      q = Math.sqrt(i / 26);
    P.put(157 + Math.cos(a) * q * 10, 401 + Math.sin(a) * q * 3, TRIM, 2.4);
  }
  P.line(157, 405, 157, 414, TRIM, 4, 1);
  P.ell(157, 415, 5, 1.6, TRIM, 4);
  tuft(P, R, 136, 386, 13, 17, BUTTER, 0.7);
  tuft(P, R, 172, 385, 13, 16, BUTTER, 0.7);
  tuft(P, R, 190, 383, 11, 12, BUTTER, 0.7);
  grid(164, 202, 370, 390, (x, y) => {
    if (P.is(x, y, BUTTER)) soil(P, x, y);
  });
  japaneseMaple(P, 184, 389);
  tuft(P, R, 128, 394, 15, 15, LEAF, 1.1);
  tuft(P, R, 165, 395, 17, 13, SAGE, 1.2);
  P.standing((P) => {
    P.poly(
      [
        [143, 364],
        [161, 364],
        [157, 372],
        [147, 372],
      ],
      CLAY,
      5.4,
    );
    P.box(141, 362, 163, 365, CLAY, (x) => 6.4 - (x - 141) * 0.08);
    P.box(149, 372, 155, 380, CLAY, 4);
    P.poly(
      [
        [148, 380],
        [156, 380],
        [160, 389],
        [144, 389],
      ],
      CLAY,
      4.6,
    );
    P.box(143, 389, 161, 391, CLAY, 3.6);
  }, 'urn'); // the urn
  for (const [x, y, a, b, m] of [
    [232, 382, 15, 9, LILAC],
    [262, 383, 17, 10, BLOOM],
    [282, 387, 11, 7, LILAC],
  ]) {
    blob(P, x, y, a, b, x, HEDGE, 2.4);
    for (let i = 0; i < a * b * 1.1; i++) {
      const q = Math.sqrt(R()),
        k = R() * 6.28,
        u = x + Math.cos(k) * q * a,
        v = y + Math.sin(k) * q * b - 1;
      if (P.is(u, v, HEDGE)) P.put(u, v, m, 3 + R() * 4);
    }
  } // heather
  for (const [x, y, a, b] of [
    [216, 393, 5, 2.6],
    [248, 394, 5, 2.4],
    [294, 386, 6, 4],
    [306, 390, 4, 2.4],
    [204, 392, 4, 2.4],
  ])
    stone(x, y, a, b, SIDE, 5.6);
  blob(P, 318, 380, 18, 9, 71, HEDGE, 3.4);
  blob(P, 344, 379, 15, 11, 72, HEDGE, 3);
  blob(P, 372, 377, 20, 12, 73, FIR, 2.6);
  blob(P, 392, 380, 16, 10, 74, FIR, 2.2);
  blob(P, 418, 378, 10, 7, 75, LEAF, 3);
  for (let i = 0; i < 26; i++) {
    const x = 304 + R() * 50,
      y = 373 + R() * 12;
    if (P.is(x, y, HEDGE)) {
      P.put(x, y, BLOOM, 6);
      P.put(x + 1, y, BLOOM, 4);
    }
  }
  for (const [x, i] of [
    [262, 0],
    [278, 1],
    [296, 2],
    [314, 3],
    [333, 4],
    [355, 5],
    [371, 6],
    [388, 7],
    [405, 8],
    [422, 9],
  ])
    stone(x, 406 + (i % 3) * 1.8, 5 + cell(i, 4) * 1.6, 2.8, i % 3 === 1 ? SIDE : WALK, 5); // stepping stones
  P.standing((P) => {
    const x = 410;
    P.ell(x, 403, 7, 2, WALK, 3);
    P.tube(x, 402, x, 391, 3, 2, WALK, 4.6);
    P.ell(x, 388.5, 14, 4, WALK, 5.4);
    P.ell(x, 387, 12, 2.6, SLATE, 6);
    for (let i = 0; i < 9; i++) P.put(x - 9 + i * 2.2, 386 + ((i * 5) % 3), WHITE, 6);
  }, 'bath'); // birdbath
  for (let y = 371; y < TALL; y++) {
    const c = pathC(y),
      w = 15 + (y - 371) * 0.06;
    for (let x = c - w - 2; x < c + w + 2; x++) {
      const e = Math.abs(x - c);
      if (e > w) P.put(x, y, CLAY, 5.6 - (y % 3 === 0 ? 2.4 : 0));
      else
        P.put(
          x,
          y,
          WALK,
          y < 376
            ? 6 - (y === 375 ? 3 : 0)
            : 3.4 +
                cell(Math.floor((x - c + 40 + (Math.floor(y / 4) & 1) * 3) / 6), y >> 2) * 2.4 -
                (y % 4 === 0 || Math.floor(x - c + 40 + (Math.floor(y / 4) & 1) * 3) % 6 === 0
                  ? 1.8
                  : 0),
        );
    }
  }
  tuft(P, R, 446, 388, 13, 13, BUTTER, 0.7);
  for (let i = 0; i < 70; i++) {
    const y = 380 + R() * 34,
      x = pathC(y) + 19 + R() * 11;
    P.ell(x, y, 1.4 + R() * 2, 1.2 + R() * 1.2, [SIDE, WALK, SLATE][i % 3], 4 + R() * 2);
  }
  blob(P, 534, 384, 25, 15, 81, SAGE, 3.4);
  scatter(R, 300, 534, 383, 25, 15, (x, y) => {
    if (P.is(x, y, SAGE)) {
      P.put(x, y, LILAC, 4 + R() * 3);
      P.put(x, y - 1, LILAC, 6);
    }
  });
  blob(P, 520, 408, 18, 8, 82, HEDGE, 3.2);
  blob(P, 556, 404, 16, 9, 83, HEDGE, 2.8);
  P.standing((P) => {
    const x = 431;
    P.box(x, 361, x + 2, 398, DARK, (a) => 4 - (a - x) * 2);
    P.box(x - 4, 366, x + 6, 367, DARK, 4);
    GARDENLAMP.paint(P, () => P.box(x - 3, 351, x + 5, 361, LAMP, 6.6));
    P.box(x - 3, 351, x - 2, 361, DARK, 4);
    P.box(x + 4, 351, x + 5, 361, DARK, 3);
    P.box(x, 351, x + 1, 354, DARK, 4);
    P.box(x - 4, 349, x + 6, 351, DARK, 5);
    P.box(x - 2, 347, x + 4, 349, DARK, 5);
    P.box(x, 345, x + 2, 347, DARK, 5);
    P.box(x - 2, 360, x + 4, 362, DARK, 3);
    P.box(x - 2, 396, x + 4, 399, DARK, 3);
  }, 'lamp'); // the lamp post
  P.standing((P) => {
    const x = 212,
      y = 377;
    for (const k of [-1, 1]) {
      P.ell(x + k * 6.5, y + 11, 4, 6, WHITE, 3.8);
      for (let i = 0; i < 4; i++)
        P.tube(
          x + k * (4 + i * 1.7),
          y + 10,
          x + k * (4.6 + i * 2),
          y + 20 - i * 2,
          1.2,
          0.7,
          WHITE,
          2.6 + (i & 1) * 1.8,
        );
    }
    P.poly(
      [
        [x - 3, y + 5],
        [x + 3, y + 5],
        [x + 5.5, y + 30],
        [x - 5.5, y + 30],
      ],
      WHITE,
      (a) => 4.6 - (a - x) * 0.3 + Math.sin(a * 1.6) * 0.7,
    );
    P.box(x - 1, y + 3, x + 2, y + 7, WHITE, 3.4);
    P.ell(x + 1, y + 1.4, 3.1, 3.5, WHITE, 5.6);
    P.ell(x + 0.6, y, 3.4, 2.2, WHITE, 4);
    P.tube(x - 3, y + 8, x + 1, y + 10, 1.3, 1.2, WHITE, 6);
    P.tube(x + 3, y + 8, x, y + 11, 1.3, 1.2, WHITE, 5);
    for (const k of [-0.4, 2]) P.put(x + k, y + 2, WHITE, 2);
    P.box(x - 7, y + 30, x + 7, y + 33, WALK, 4);
  }, 'angel'); // the stone angel
}
const flower = (p, x, y, m, h) => {
  for (let i = 0; i < h; i++) p.put(x, y - i, LEAF, 3);
  p.put(x - 1, y - 1, LEAF, 4);
  p.put(x, y - h, m, 3.4);
  p.put(x + 1, y - h, m, 2.4);
  p.put(x, y - h - 1, m, 4.6);
  p.put(x + 1, y - h - 1, m, 3.4);
};
{
  // spring: flowering bushes, tulips along the path, daffodils in the grass
  const R = seeded(77),
    dots = (p, cx, cy, rx, ry, n, m) => {
      scatter(R, n, cx, cy, rx, ry, (x, y) => {
        const v = 3 + R() * 4;
        if (!p.at(x, y)) return;
        p.put(x, y, m, v);
        p.put(x + 1, y, m, v - 1);
        if (R() < 0.5) p.put(x, y - 1, m, v + 1);
      });
    };
  for (const [x, y, a, b, m] of [
    [156, 234, 14, 12, TULIP],
    [98, 245, 11, 7, LILAC],
    [136, 239, 8, 7, BLOOM],
    [238, 241, 9, 6, LILAC],
    [331, 243, 9, 6, LILAC],
    [366, 247, 10, 4, BLOOM],
    [12, 243, 15, 10, BLOOM],
    [130, 257, 10, 8, DAFF],
    [474, 244, 11, 4, LILAC],
    [500, 249, 15, 6, BLOOM],
    [-30, 245, 14, 8, LILAC],
    [-150, 245, 12, 7, TULIP],
    [560, 246, 11, 7, TULIP],
    [640, 245, 13, 8, LILAC],
  ])
    dots(mid, x, y, a, b, a * b * 0.42, m);
  mid.tube(-3, 229, 10, 235, 2.1, 1.7, WOOD, 3.4);
  mid.tube(10, 235, 31, 237, 1.7, 1, WOOD, 4);
  mid.line(-2, 230, 10, 236, WOOD, 1.6);
  {
    const R = seeded(44);
    for (let x = -4; x < 34; x++)
      for (let k = 0; k < 3; k++)
        if (R() < 0.7) mid.put(x, 233 + clamp((x + 3) / 13) * 3 - R() * 5, FIR, 1.6 + R() * 2.6);
  } // A strong low branch of the large evergreen, for the swing.

  for (let x = SOW; x < SOW + SOWN; x += 7 + R() * 9) {
    if ([-2, 0, 3].some((k) => mid.is(x + k, 262, WALK) || mid.is(x + k, 268, WALK))) continue;
    {
      const fy = 270 - Math.pow(R(), 1.5) * 19,
        fx = x + (R() - 0.5) * 9;
      if ([-2, 0, 3].every((k) => mid.is(fx + k, fy, GRASS) || mid.is(fx + k, fy, HEDGE)))
        flower(
          mid,
          fx,
          fy,
          [TULIP, DAFF, BLOOM, TULIP][Math.floor(R() * 3.99)],
          2 + ((R() * 2) | 0),
        );
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = SOW + R() * SOWN,
      y = 250 + R() * 14;
    if (mid.is(x, y, GRASS)) {
      mid.put(x, y, R() < 0.6 ? DAFF : WHITE, 6);
      mid.put(x, y + 1, LEAF, 4);
    }
  }
  for (let i = 0; i < 110; i++) {
    const x = SOW + R() * SOWN,
      y = R() < 0.5 ? 286 + R() * 9 : 347 + R() * 9;
    if (mid.is(x, y, GRASS)) mid.put(x, y, R() < 0.5 ? WHITE : DAFF, 6);
  }
  for (let i = 0; i < 85; i++) {
    const x = SOW + R() * SOWN,
      y = 377 + R() * 42;
    if (
      (x > 118 && x < 226) ||
      (x > 402 && x < 505) ||
      (x > 226 && x < 402 && y > 398) ||
      near.is(x, y, LILAC)
    )
      continue;
    const m = [TULIP, TULIP, DAFF, LILAC, BLOOM][
        Math.floor((noise(x * 0.05, 9) * 0.45 + R() * 0.55) * 4.99)
      ],
      h = 5 + R() * 4;
    for (let k = 0; k < h; k++) near.put(x, y - k, LEAF, 3);
    near.put(x - 1, y - 2, LEAF, 5);
    near.put(x + 1, y - 3, LEAF, 4);
    near.ell(x + 0.5, y - h - 1, 1.5, 1.7, m, 3);
  }
  for (let i = 0; i < 34; i++) near.put(143 + R() * 19, 358 + R() * 5, LEAF, 3 + R() * 3);
  for (let i = 0; i < 22; i++)
    near.ell(142 + R() * 21, 356 + R() * 5, 1.6, 1.5, [TULIP, DAFF, BLOOM, LILAC][i & 3], 5); // Plants that hang over the edge of the urn.
}
{
  // The garden is higher than the pavement. Plants hang over the edge, which throws a shadow on the pavement, and there are a few low shrubs. The path leads out between them.
  const edge = (x) => 372 + noise(x * 0.05, 60) * 1.6,
    top = 477,
    gate = (x) => Math.abs(x - top) < 15.5 || Math.abs(x - 78) < 35; // Where the path and the driveway leave the garden.
  for (let x = X0; x < X0 + WORLD; x++)
    if (!gate(x))
      for (let y = 366; y < edge(x); y++)
        mid.put(x, y, WALK, 2.8 - (y - 366) * 0.55 + noise(x * 0.1, y * 0.4) * 0.4);
  const rim = drawing(WORLD, TALL, -X0, 0, (p) => {
    for (const [x, y, a, b, m] of [
      [140, 375, 13, 8, FIR],
      [160, 375, 12, 8, HEDGE],
      [226, 376, 14, 7, HEDGE],
      [290, 375, 14, 7, SAGE],
      [346, 374, 17, 8, HEDGE],
      [412, 375, 13, 7, HEDGE],
      [430, 374, 11, 7, FIR],
      [445, 374, 9, 7, HEDGE],
      [452, 378, 4, 4, FIR],
      [560, 375, 13, 7, HEDGE],
    ])
      blob(p, x, y, a, b, x + 500, m, m === FIR ? 2.6 : 3.1);
    for (let x = 124, k = 0; x < 560; k++) {
      const a = 7 + cell(k, 36) * 6,
        b = 3 + cell(k, 37) * 2;
      x += a * 0.8;
      if (Math.abs(x - top) > 16 + a * 1.2 && (x < 480 || x > 548))
        blob(p, x, edge(x) + b * 0.8, a, b, k + 900, [HEDGE, FIR, HEDGE, LEAF, FIR][k % 5], 3.2);
      x += a * (cell(k, 38) < 0.3 ? 1.5 : 0.6);
    } // Low plants over the edge, with some gaps.
  });
  const behind = [WOOD, HEDGE, FIR, LEAF, SAGE];
  for (let x = 100; x < 562; x++) {
    let y = 360;
    while (y < 380 && !rim.at(x, y) && !near.at(x, y)) y++;
    for (const [up, q] of [
      [1, 0.3],
      [2, 1],
    ])
      if (y > 365 && !gate(x)) mid.put(x, y - up, WALK, q);
  } // The shadow is darkest right under the edge and follows its outline.
  rim.d.forEach((v, i) => {
    const was = near.d[i],
      m = madeOf(was);
    if (v && (!was || behind.includes(m) || (m === CLAY && (i % WORLD) + X0 > 330))) near.d[i] = v;
  }); // The material for clay means bark on the right, but the urn on the left.
}
{
  // Right of the path: bark under the small flowering tree, a white iron bench, and the low cobblestone wall that supports the flower bed.
  const R = seeded(61),
    between = ranged(R);
  grid(498, 622, 362, 412, (x, y) => {
    if (near.is(x, y, LILAC) || near.is(x, y, SAGE))
      near.put(x, y, HEDGE, 2.4 + noise(x * 0.3, y * 0.3) * 2);
  });
  for (let x = 493; x < 622; x++)
    for (let y = Math.ceil(371 + noise(x * 0.05, 60) * 1.6); y < (x < 541 ? 414 : 430); y++)
      if (
        !near.is(x, y, WALK) &&
        !near.is(x, y, SIDE) &&
        !near.is(x, y, SLATE) &&
        (x < 548 || y > 376 + (noise(x * 0.16, 77) - 0.3) * 9)
      )
        soil(near, x, y, 1);
  // Dense shrubs behind the tree, along the whole raised bed.
  blobs(
    near,
    [
      [503, 375, 8, 5, FIR],
      [514, 374, 12, 7, HEDGE],
      [529, 373, 13, 8, FIR],
      [544, 374, 13, 8, HEDGE],
      [558, 373, 12, 8, LEAF],
      [570, 374, 11, 8, FIR],
      [584, 374, 13, 8, HEDGE],
      [599, 373, 13, 8, FIR],
      [614, 374, 13, 8, HEDGE],
      [629, 373, 12, 8, LEAF],
      [642, 374, 12, 8, FIR],
      [656, 374, 13, 8, HEDGE],
      [670, 373, 13, 8, FIR],
      [685, 374, 13, 8, HEDGE],
      [538, 377, 11, 5, LEAF],
      [520, 377, 10, 4, HEDGE],
    ],
    800,
    3.2,
  );
  // The cobblestone wall, right of the trunk and parallel to the path. We see the side that faces the path, and the bed is level with its top.
  const line = (y) => 541 - (y - 389) * 0.42,
    deep = (y) => 5 + (y - 374) * 0.09; // The foot of the wall, and how much of its side is visible.
  for (let y = 375; y < 417; y++)
    for (let x = Math.floor(line(y)) - 1; x < line(y) + deep(y) + 1; x++)
      near.put(x, y, x < line(y) ? DARK : WOOD, 1.2);
  for (let y = 376; y < 416; y += 2.7)
    for (let k = 0; k < 3; k++) {
      const a = between(1.4, 2.1);
      near.ell(
        line(y) + ((k + 0.5) / 3) * deep(y) + between(-0.4, 0.4),
        y + (k % 2) * 1.3,
        a,
        a * 0.85,
        [STONE, WALK, SIDE, SAND, STONE, TRIM][(R() * 6) | 0],
        3.4 + k * 0.9 + between(-0.4, 0.4),
      );
    }
  // Behind the wall: a small lawn with a rounded edge, and a border of bark with flowers.
  const turf = (x, y) => {
    // The distance from the edge of the grass.
    const a = x - line(y) - deep(y) - 7 - 5 * Math.sin((y - 384) * 0.13),
      b = Math.min(y - 386 - 2.5 * Math.sin((x - 560) * 0.075), 425 - y) * 1.6,
      r = 24;
    return (
      (a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b)) +
      noise(x * 0.13, y * 0.13) * 1.4 -
      0.7
    );
  };
  for (let y = 380; y < 430; y++)
    for (let x = 530; x < X0 + WORLD; x++) {
      const t = turf(x, y),
        crest = Math.hypot((x - 600) / 60, (y - 397) / 20);
      if (t > 0)
        near.put(
          x,
          y,
          GRASS,
          3.9 -
            Math.min(crest, 1.6) * 1.1 +
            noise(x * 0.12, y * 0.3) * 1.8 +
            (cell(x, y) - 0.5) * 1.4 -
            (t < 1.5 ? 1.2 : 0),
        );
      else if (x > 622 && y > 383) soil(near, x, y, 1);
    } // It is slightly wider in the middle.
  const beds = [];
  for (let i = 0; i < 2600 && beds.length < 64; i++) {
    const x = Math.round(between(545, 688)),
      y = Math.round(between(385, 424)),
      t = turf(x, y);
    if (
      t < -1.5 &&
      t > -13 &&
      x > line(y) + deep(y) + 2 &&
      beds.every(([u, v]) => Math.hypot(u - x, (v - y) * 1.5) > 4.4)
    )
      beds.push([x, y]);
  }
  beds
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y], k) =>
      flower(near, x, y, [TULIP, DAFF, LILAC, WHITE, BLOOM][(k * 3) % 5], k % 3 ? 2 : 3),
    );
  for (let i = 0; i < 26; i++) {
    const x = between(552, 686),
      y = between(390, 421);
    if (turf(x, y) > 3) near.put(x, y, R() < 0.6 ? WHITE : DAFF, 6);
  } // daisies
  near.standing((near) => {
    const x = 512,
      y = 402,
      iron = (pts, q = 6.4) =>
        pts.forEach(
          ([a, b], i) =>
            i && near.line(x + pts[i - 1][0], y + pts[i - 1][1], x + a, y + b, WHITE, q),
        ); // the bench, from behind
    for (let u = -13; u <= 15; u++) near.put(x + u, y + 1, WOOD, 0.4);
    for (const d of [-1, 1]) {
      iron([
        [0, -11],
        [d * 3, -14],
        [d * 8, -14],
        [d * 11, -11],
        [d * 12, -6],
      ]);
      for (const u of [3, 5.5, 8])
        near.line(x + d * 5.5, y - 7, x + d * u + (u - 5.5) * d * 0.8, y - 12, WHITE, 5);
      iron(
        [
          [d * 12, -8],
          [d * 14, -8],
          [d * 14, -5],
        ],
        5.4,
      );
      iron(
        [
          [d * 11, -5],
          [d * 12, -2],
          [d * 11, 0],
          [d * 13, 0],
        ],
        5.6,
      );
    }
    near.line(x, y - 11, x, y - 6, WHITE, 5.4);
    near.line(x - 12, y - 6, x + 12, y - 6, WHITE, 7);
    near.line(x - 12, y - 5, x + 12, y - 5, WHITE, 4);
  }, 'bench');
}
{
  // The driveway rises from the pavement to the house, between two low concrete walls. It is to our left, so a little of the left wall's side is visible, and only the top of the right one.
  const left = (y) => 61 - (y - 372) * 0.42,
    right = (y) => 109 - (y - 372) * 0.16,
    face = (y) => 2 + 4 * smooth(370, 386, y) - 2.5 * smooth(405, 440, y); // The two edges, which slant like the path, and the visible part of the left wall.
  for (let x = 66; x < 113; x++)
    for (let y = 366; y < 371; y++) {
      const i = near.index(x, y);
      if (i >= 0) near.d[i] = 0;
    } // Nothing grows on it.
  for (let y = 371; y < TALL; y++) {
    const a = left(y),
      b = right(y),
      f = face(y),
      foot = a + f,
      shade = 1 + f * 0.4;
    for (let x = Math.floor(a - 4); x < b + 4; x++) {
      const rough = noise(x * 0.3, y * 0.3) * 0.8 + (cell(x, y) - 0.5) * 0.5,
        q = (x + 0.5 - a) / f,
        joint = mod(y - q * f * 1.1, 15) < 1; // q: from the top of the wall to its foot.
      if (x < a) near.put(x, y, WALK, 5.6 + rough);
      else if (x < foot)
        near.put(
          x,
          y,
          q > 1 - 1.3 / f ? DARK : WALK,
          q > 1 - 1.3 / f ? 1 : 3.1 - q * 1.7 + rough * 0.7 - (joint ? 1 : 0),
        );
      else if (x < b - 1)
        near.put(
          x,
          y,
          x < foot + shade ? STREET : WALK,
          x < foot + shade
            ? 1.8 + rough
            : 3.3 +
                smooth(376, 430, y) * 1.1 +
                rough -
                (Math.round(y - x * 0.1) % 17 === 0 ? 1.4 : 0),
        );
      else near.put(x, y, WALK, x < b ? 1.4 : 6 + rough * 0.6);
    }
  }
}
{
  // Next door, left of the driveway: steps beside the wall, then beds behind a low wall with grasses, small conifers, a dark red and a golden shrub, and a row of tall evergreens by the house.
  const R = seeded(83),
    between = ranged(R),
    wall = (y) => 57 - (y - 372) * 0.42,
    stair = (y) => wall(y) - 14;
  grid(X0, 58, 372, TALL, (x, y) => {
    if (x >= wall(y)) return;
    const k = y - 373,
      d = stair(y) - x,
      tread = [7, 5.8, 5.7, 5.6, 2.2]; // Four steps up from the pavement, a small landing, and three more to the left.
    if (d < 0 && k >= 0 && y < 414)
      near.put(x, y, WALK, d > -1.2 ? 6.8 : k < 20 ? tread[k % 5] : k > 39 ? 2.4 : 5.2);
    else if (d >= 0 && y > 399 && y < 414)
      near.put(
        x,
        y,
        WALK,
        y === 413 ? 2.4 : y === 400 ? 6.8 : d < 15 ? tread[((d + 4) | 0) % 5] : 5.2,
      );
    else if (y < 376) near.put(x, y, WALK, y < 373 ? 5.6 : 3.6 - (mod(x, 19) < 1 ? 1.4 : 0));
    else soil(near, x, y, 0);
  });
  blobs(
    near,
    [
      [-46, 384, 13, 8, HEDGE],
      [-24, 382, 11, 6, SAGE],
      [-8, 383, 10, 6, HEDGE],
      [13, 384, 9, 5, LEAF],
      [-38, 402, 15, 9, HEDGE],
      [-16, 407, 12, 8, FIR],
    ],
    950,
    3,
  );
  for (const [x, y, h] of [
    [31, 385, 21],
    [-30, 386, 23],
    [-52, 388, 20],
  ])
    near.ell(x, y - h / 2, 3.8, h / 2, FIR, 2.8, 0.4);
  for (const [x, y, h] of [
    [20, 393, 13],
    [6, 395, 11],
    [-22, 397, 14],
  ]) {
    tuft(near, R, x, y, 13, h, LEAF, 0.8);
    tuft(near, R, x, y, 6, h * 0.8, DAFF, 0.6);
  }
  blobs(
    near,
    [
      [17, 425, 9, 5, TULIP],
      [2, 424, 8, 5, DAFF],
      [-12, 424, 10, 6, HEDGE],
      [-34, 424, 16, 8, SAGE],
    ],
    970,
    2.6,
  );
  for (let y = 436; y < 465; y += 7) {
    const x = wall(y) - 6,
      h = 19;
    near.ell(x + 0.5, y - h / 2, 5, h / 2 + 1, FIR, 1);
    near.ell(x, y - h / 2, 4.4, h / 2, HEDGE, 3.4, 0.35);
  }
  for (const [x, y, k] of [
    [38, 383, 0],
    [33, 393, 1],
  ])
    blob(near, x, y, 5, 3.4, k + 990, [LEAF, SAGE][k], 3.4); // Plants beside the steps.
}
const rimLight = (p) => {
  const src = p.d.slice(),
    w = p.w;
  for (let y = 1; y < p.h; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        v = src[i];
      if (v && !src[i - w] && y < 262) {
        const s = shadeIn(v) + 2;
        p.d[i] = ((v - 1) & ~7) + 1 + Math.min(7, s);
      }
    }
};
rimLight(mid);
mid.d.copyWithin((345 - NARROW) * mid.w, 345 * mid.w);
TREES.push(
  grow(289, 354, -1.62, 27, 2.8, 6, 21, 0.62, 0.1, { name: 'leaves0' }),
  grow(337, 398, -1.36, 25, 2.8, 6, 9, 0.56, 0.2, {
    name: 'blossom1',
    bloom: 1,
    white: 0.86,
    lush: 1,
    pale: 1,
  }),
  grow(0, 395, -1.5, 15, 2.8, 5, 12, 0.6, 0.1, { name: 'leaves2', maple: 1, lush: 1.2 }),
  grow(566, 292, -1.55, 23, 2.4, 6, 33, 0.56, 0.1, { name: 'leaves4' }),
  grow(533, 397, -1.57, 14, 3.2, 0, 3, 0.5, 0.1, {
    name: 'blossom3',
    bloom: 1,
    pink: 1,
    white: 0.28,
    lush: 0.8,
    pale: 1,
    limbs: [
      [-2.72, 15, 1.7, 4],
      [-2.3, 14, 1.8, 4],
      [-1.9, 13, 1.8, 4],
      [-1.57, 11, 1.6, 4],
      [-1.24, 13, 1.8, 4],
      [-0.84, 14, 1.8, 4],
      [-0.42, 15, 1.7, 4],
    ],
  }),
); // The last tree: a low, even crown with pink and white flowers. limbs: the angle, the length, the thickness, and the number of forks.
