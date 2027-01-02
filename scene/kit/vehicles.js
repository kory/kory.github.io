/* ---------- cars, seen from the side and facing left. Each function draws one car of the given length into a sheet ---------- */
// Wheels at each x: the arch above [y, across, down, shade], the tyre, the hub [size, colour, shade], and a highlight.
const tyres = (p, xs, y, r, arch, [size, ...hub], glint, dark = 0.6) => {
  for (const x of xs) {
    if (arch) p.ell(x, ...arch.slice(0, 3), K.INK, arch[3]);
    p.ell(x, y, r, r, K.INK, dark);
    p.ell(x, y, size, size, ...hub);
    p.put(x, y, ...glint);
  }
};
// The cars of the street. Each has a recognisable shape.
// Positions are shares of the car's length and height, measured from the front wheel's side: car.box(.1, .5, .2, .3, ...) begins a tenth of the way along and half way up. dash: a few dots to the right, independent of the size.
const chassis = (p, L, h) => {
  const X = (q) => q * L,
    Y = (q) => -q * h,
    P = (pts) => pts.map(([q, r]) => [X(q), Y(r)]);
  return {
    X,
    Y,
    box: (a, b, c, d, ...how) => p.box(X(a), Y(b), X(c), Y(d), ...how),
    line: (a, b, c, d, ...how) => p.line(X(a), Y(b), X(c), Y(d), ...how),
    dash: (a, b, dots, d, ...how) => p.line(X(a), Y(b), X(a) + dots, Y(d), ...how),
    poly: (pts, ...how) => p.poly(P(pts), ...how),
    ell: (a, b, ...how) => p.ell(X(a), Y(b), ...how),
    put: (a, b, ...how) => p.put(X(a), Y(b), ...how),
    wheel: (a, b, ...how) => wheel(p, X(a), Y(b), ...how),
  };
};
function wheel(p, cx, cy, r, hub = SLATE, spokes = 5) {
  p.ell(cx, cy, r + 0.7, r + 0.7, DARK, 0.6, 0, 0.2);
  p.ell(cx, cy, r * 0.66, r * 0.66, hub, 5, 0, 0.5);
  if (spokes)
    for (let k = 0; k < spokes; k++) {
      const a = (k * TURN) / spokes - 0.9;
      p.put(cx + Math.cos(a) * r * 0.46, cy + Math.sin(a) * r * 0.46, DARK, 2);
    }
  p.put(cx, cy, hub, 7);
}
const paint =
  (Y, mid = 4.2) =>
  (a, b) =>
    mid + (b < Y(0.62) ? 1.6 : 0) - Math.max(0, b - Y(0.5)) * 0.16;
function truck(p, L, m) {
  // a Ford Ranger: four doors, raked windshield, a short bed with high sides, black wheels
  const h = L * 0.36,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0.004, 0.3],
      [0.002, 0.54],
      [0.02, 0.62],
      [0.06, 0.66],
      [0.2, 0.72],
      [0.33, 0.97],
      [0.37, 1],
      [0.55, 1],
      [0.595, 0.97],
      [0.61, 0.78],
      [0.985, 0.78],
      [1, 0.74],
      [1, 0.34],
      [0.96, 0.24],
      [0.04, 0.24],
    ],
    m,
    (a, b) => 4 + (b < Y(0.95) ? 2 : b < Y(0.68) ? 1.3 : 0) - Math.max(0, b - Y(0.52)) * 0.13,
  );
  car.poly(
    [
      [0.235, 0.73],
      [0.34, 0.93],
      [0.415, 0.94],
      [0.415, 0.73],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.435, 0.73],
      [0.435, 0.94],
      [0.545, 0.94],
      [0.575, 0.9],
      [0.585, 0.73],
    ],
    DARK,
    3,
  );
  for (const q of [0.32, 0.47]) car.dash(q, 0.76, 4, 0.91, SLATE, 3.4, 2); // windows
  for (const [q, top] of [
    [0.235, 0.7],
    [0.425, 0.72],
    [0.612, 0.78],
  ])
    car.line(q, top, q, 0.3, m, 1.4);
  for (const q of [0.36, 0.535]) car.dash(q, 0.63, 3, 0.63, DARK, 2); // doors, and the gap to the bed
  car.line(0.62, 0.8, 0.985, 0.8, DARK, 2.4);
  car.box(0.225, 0.8, 0.262, 0.71, DARK, 2.6);
  car.box(0.175, 0.63, 0.215, 0.58, DARK, 2); // bed rail, mirror, fender vent
  car.poly(
    [
      [0.0, 0.5],
      [0.028, 0.5],
      [0.04, 0.32],
      [0.0, 0.28],
    ],
    DARK,
    2,
  );
  car.poly(
    [
      [0.006, 0.53],
      [0.02, 0.61],
      [0.085, 0.64],
      [0.075, 0.55],
    ],
    LAMP,
    6.6,
  );
  car.put(0.075, 0.48, CLAY, 6.6); // grille, headlight, marker
  car.box(0.865, 0.7, 0.93, 0.64, TAIL, 5.4);
  car.box(0.955, 0.69, 1, 0.46, TAIL, 4.8);
  car.box(0.97, 0.6, 1, 0.54, TAIL, 7);
  car.box(0.95, 0.33, 1.012, 0.24, DARK, 2.4);
  car.box(0.03, 0.27, 0.95, 0.2, DARK, 1.2);
  car.box(0.265, 0.2, 0.63, 0.14, DARK, 3.4); // the red FX4 badge, tail light, bumper, sills, side step
  for (const q of [0.165, 0.79]) {
    p.ell(X(q) + 0.5, Y(0.27) + 0.5, h * 0.275, h * 0.28, DARK, 3, 0, 0.2);
    car.ell(q, 0.24, h * 0.24, h * 0.24, DARK, 0.4, 0, 0.1);
    car.wheel(q, 0.17, h * 0.195, DARK, 0);
    for (let k = 0; k < 6; k++)
      p.put(
        X(q) + Math.cos(k * 1.05) * h * 0.1,
        Y(0.17) + Math.sin(k * 1.05) * h * 0.1,
        SLATE,
        3.4,
      );
    car.put(q, 0.17, SLATE, 5);
  }
}
function wagon(p, L, m, kayak) {
  // the official car of the Pacific Northwest
  const h = L * 0.3,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0, 0.24],
      [0.006, 0.5],
      [0.04, 0.58],
      [0.21, 0.66],
      [0.34, 0.95],
      [0.43, 1.01],
      [0.8, 1],
      [0.9, 0.93],
      [0.965, 0.66],
      [0.995, 0.55],
      [1, 0.26],
      [0.97, 0.14],
      [0.03, 0.14],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.245, 0.67],
      [0.355, 0.9],
      [0.46, 0.93],
      [0.46, 0.67],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.48, 0.67],
      [0.48, 0.93],
      [0.66, 0.93],
      [0.66, 0.67],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.68, 0.67],
      [0.68, 0.93],
      [0.8, 0.92],
      [0.86, 0.86],
      [0.92, 0.68],
    ],
    DARK,
    3,
  );
  for (const q of [0.34, 0.54, 0.74]) car.dash(q, 0.71, 3, 0.88, SLATE, 3.4);
  for (const q of [0.47, 0.67]) car.line(q, 0.64, q, 0.24, m, 1.6);
  for (const q of [0.41, 0.61]) car.dash(q, 0.57, 2, 0.57, m, 1);
  car.box(0.02, 0.26, 0.985, 0.12, DARK, 2.2);
  car.line(0.38, 1.09, 0.86, 1.07, DARK, 3);
  for (const q of [0.42, 0.62, 0.82]) car.put(q, 1.05, DARK, 3);
  car.poly(
    [
      [0.01, 0.46],
      [0.03, 0.57],
      [0.09, 0.59],
      [0.08, 0.48],
    ],
    LAMP,
    6.4,
  );
  car.poly(
    [
      [0.955, 0.64],
      [0.99, 0.57],
      [0.995, 0.44],
      [0.96, 0.46],
    ],
    TAIL,
    4.6,
  );
  if (kayak) {
    car.poly(
      [
        [0.2, 1.24],
        [0.3, 1.13],
        [0.92, 1.13],
        [1.02, 1.26],
        [0.92, 1.33],
        [0.3, 1.33],
      ],
      DAFF,
      (a, b) => 5.4 - (b - Y(1.24)) * 0.7,
    );
    car.box(0.55, 1.35, 0.68, 1.28, DARK, 2);
  }
  for (const q of [0.18, 0.815]) car.wheel(q, 0.14, h * 0.235);
}
function bus(p, L, m) {
  // an old camper, surfboard up top
  const h = L * 0.47,
    car = chassis(p, L, h),
    { X, Y } = car,
    shape = [
      [0.03, 0.16],
      [0, 0.3],
      [0.005, 0.5],
      [0.05, 0.84],
      [0.1, 0.95],
      [0.17, 1],
      [0.92, 1],
      [0.975, 0.94],
      [1, 0.8],
      [1, 0.22],
      [0.97, 0.14],
    ];
  car.poly(shape, WHITE, (a, b) => 5.2 + (b < Y(0.93) ? 1.4 : 0));
  car.poly(
    [
      [0.03, 0.16],
      [0, 0.3],
      [0.005, 0.5],
      [0.02, 0.56],
      [1, 0.56],
      [1, 0.22],
      [0.97, 0.14],
    ],
    m,
    (a, b) => 5.4 - (b - Y(0.5)) * 0.16,
  );
  car.line(0.02, 0.565, 1, 0.565, WHITE, 7);
  car.poly(
    [
      [0.06, 0.62],
      [0.09, 0.86],
      [0.2, 0.88],
      [0.2, 0.62],
    ],
    DARK,
    3,
  );
  for (const q of [0.24, 0.43, 0.62, 0.81]) {
    car.box(q, 0.88, q + 0.155, 0.62, DARK, 3);
    p.line(X(q) + 2, Y(0.65), X(q) + 5, Y(0.84), SLATE, 3.4);
    car.box(q, 0.88, q + 0.045, 0.62, CLAY, 5);
  }
  car.line(0.215, 0.92, 0.215, 0.2, m, 1.6);
  car.line(0.605, 0.92, 0.605, 0.2, m, 1.6);
  car.line(0.17, 0.47, 0.2, 0.47, WHITE, 6);
  car.line(0.55, 0.47, 0.59, 0.47, WHITE, 6);
  car.ell(0.035, 0.42, 1.7, 1.9, LAMP, 6.6);
  car.box(0.98, 0.5, 1, 0.38, TAIL, 5);
  car.box(-0.01, 0.22, 1, 0.15, WHITE, 5);
  for (const q of [0.35, 0.75]) p.box(X(q), Y(1.08), X(q) + 1, Y(1), DARK, 3);
  car.poly(
    [
      [0.14, 1.12],
      [0.26, 1.08],
      [0.9, 1.08],
      [1, 1.13],
      [0.88, 1.2],
      [0.26, 1.2],
    ],
    TULIP,
    5.4,
  );
  car.line(0.2, 1.14, 0.95, 1.14, WHITE, 7);
  for (const q of [0.17, 0.81]) car.wheel(q, 0.12, h * 0.155, WHITE, 0);
}
function mini(p, L, m, stripes) {
  const h = L * 0.37,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0, 0.24],
      [0, 0.48],
      [0.03, 0.6],
      [0.21, 0.66],
      [0.31, 0.94],
      [0.37, 1],
      [0.87, 0.99],
      [0.945, 0.92],
      [0.985, 0.62],
      [1, 0.5],
      [0.995, 0.22],
      [0.97, 0.14],
      [0.03, 0.14],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.28, 0.9],
      [0.37, 1],
      [0.87, 0.99],
      [0.95, 0.91],
      [0.93, 0.88],
      [0.32, 0.88],
    ],
    WHITE,
    6.4,
  );
  car.poly(
    [
      [0.235, 0.68],
      [0.325, 0.87],
      [0.92, 0.87],
      [0.96, 0.68],
    ],
    DARK,
    2.8,
  );
  for (const q of [0.33, 0.62]) car.dash(q, 0.71, 3, 0.84, SLATE, 3.4, 2);
  car.line(0.565, 0.87, 0.565, 0.24, m, 1.4);
  car.line(0.49, 0.55, 0.53, 0.55, WHITE, 6);
  if (stripes) {
    car.line(0.05, 0.64, 0.19, 0.69, WHITE, 7);
    car.line(0.27, 0.36, 0.72, 0.36, WHITE, 6);
  }
  car.ell(0.06, 0.5, 2.1, 2.1, WHITE, 6);
  car.put(0.06, 0.5, LAMP, 7);
  car.box(0.96, 0.56, 0.995, 0.38, TAIL, 6);
  car.box(0.01, 0.22, 0.99, 0.12, DARK, 2);
  for (const q of [0.18, 0.82]) {
    car.ell(q, 0.18, h * 0.27, h * 0.27, DARK, 2.4, 0, 0.2);
    car.wheel(q, 0.14, h * 0.21, WHITE);
  }
}
function beetle(p, L, m) {
  const h = L * 0.4,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0.1, 0.16],
      [0.08, 0.5],
      [0.17, 0.62],
      [0.27, 0.68],
      [0.35, 0.92],
      [0.45, 1.01],
      [0.56, 1.01],
      [0.7, 0.92],
      [0.86, 0.66],
      [0.93, 0.42],
      [0.92, 0.16],
    ],
    m,
    paint(Y),
  );
  for (const q of [0.17, 0.82]) car.ell(q, 0.27, h * 0.37, h * 0.3, m, 4.4, 0, 1);
  car.poly(
    [
      [0.31, 0.69],
      [0.38, 0.88],
      [0.45, 0.93],
      [0.5, 0.93],
      [0.5, 0.69],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.52, 0.69],
      [0.52, 0.93],
      [0.6, 0.92],
      [0.71, 0.8],
      [0.75, 0.69],
    ],
    DARK,
    3,
  );
  car.line(0.36, 0.72, 0.42, 0.88, SLATE, 3.4);
  car.line(0.51, 0.66, 0.51, 0.24, m, 1.6);
  car.box(0.3, 0.2, 0.68, 0.13, DARK, 3);
  car.ell(0.06, 0.42, 1.8, 1.9, LAMP, 6.4);
  car.put(0.96, 0.36, TAIL, 6);
  car.box(-0.01, 0.24, 0.06, 0.18, WHITE, 6);
  for (const q of [0.17, 0.82]) car.wheel(q, 0.14, h * 0.2, WHITE, 0);
}
function iceCream(p, L) {
  // hear the jingle, run for your shoes
  const h = L * 0.48,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0, 0.2],
      [0, 0.44],
      [0.09, 0.5],
      [0.17, 0.8],
      [0.22, 0.84],
      [0.22, 1],
      [0.98, 1],
      [1, 0.96],
      [1, 0.2],
      [0.97, 0.14],
      [0.03, 0.14],
    ],
    WHITE,
    (a, b) => 5.4 + (b < Y(0.94) ? 1.2 : 0),
  );
  car.box(0, 0.4, 1, 0.24, BLOOM, 4.4);
  car.line(0, 0.42, 1, 0.42, SLATE, 6);
  car.poly(
    [
      [0.105, 0.52],
      [0.18, 0.77],
      [0.27, 0.77],
      [0.27, 0.52],
    ],
    DARK,
    3,
  );
  car.line(0.15, 0.56, 0.2, 0.73, SLATE, 4);
  car.line(0.285, 0.8, 0.285, 0.18, WHITE, 3);
  car.box(0.42, 0.82, 0.8, 0.5, DARK, 2.4);
  car.box(0.42, 0.86, 0.8, 0.83, LAMP, 6);
  for (let k = 0; k < 9; k++)
    car.poly(
      [
        [0.4 + k * 0.047, 0.96],
        [0.4 + k * 0.047 + 0.047, 0.96],
        [0.4 + k * 0.047 + 0.04, 0.8],
        [0.4 + k * 0.047 - 0.012, 0.8],
      ],
      k % 2 ? WHITE : TAIL,
      6,
    );
  car.box(0.4, 0.5, 0.82, 0.46, WHITE, 7);
  for (const [q, m] of [
    [0.68, TULIP],
    [0.74, DAFF],
  ])
    car.ell(q, 0.55, 1.2, 1.2, m, 6);
  p.poly(
    [
      [X(0.6) - h * 0.11, Y(1.1)],
      [X(0.6) + h * 0.11, Y(1.1)],
      [X(0.6) + 0.6, Y(0.99)],
      [X(0.6) - 0.6, Y(0.99)],
    ],
    BUTTER,
    5,
  );
  car.ell(0.6, 1.17, h * 0.125, h * 0.105, BLOOM, 5.4);
  p.ell(X(0.6) - 0.5, Y(1.27), h * 0.085, h * 0.075, WHITE, 6);
  car.ell(0.6, 1.35, h * 0.035, h * 0.035, TAIL, 5.4);
  car.ell(0.02, 0.36, h * 0.047, h * 0.053, LAMP, 6.8);
  car.box(0.985, 0.36, 1, 0.27, TAIL, 5);
  car.box(-0.005, 0.2, 1, 0.13, DARK, 2.4);
  for (const q of [0.17, 0.8]) car.wheel(q, 0.1, h * 0.15, WHITE);
}
function odyssey(p, L) {
  // a white 2016 Odyssey: the zigzag window line, silver wheels, a rail for the sliding door
  const h = L * 0.345,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0, 0.28],
      [0.004, 0.48],
      [0.04, 0.59],
      [0.17, 0.69],
      [0.32, 0.95],
      [0.4, 1.01],
      [0.52, 1.03],
      [0.84, 1.02],
      [0.925, 0.97],
      [0.955, 0.86],
      [0.985, 0.62],
      [1, 0.5],
      [0.995, 0.22],
      [0.965, 0.14],
      [0.03, 0.14],
      [0.004, 0.2],
    ],
    WHITE,
    (a, b) => (b < Y(0.92) ? 7 : b < Y(0.5) ? 6.2 : 5.4 - (b - Y(0.5)) * 0.16),
  );
  const dusk = (a, b) => 3.4 + (Y(0.66) - b) * 0.16;
  car.poly(
    [
      [0.205, 0.69],
      [0.33, 0.91],
      [0.4, 0.94],
      [0.4, 0.67],
    ],
    DARK,
    dusk,
  );
  car.poly(
    [
      [0.415, 0.67],
      [0.415, 0.945],
      [0.63, 0.95],
      [0.63, 0.66],
    ],
    DARK,
    dusk,
  );
  car.poly(
    [
      [0.645, 0.66],
      [0.645, 0.95],
      [0.83, 0.94],
      [0.895, 0.9],
      [0.925, 0.62],
      [0.76, 0.58],
      [0.715, 0.66],
    ],
    DARK,
    dusk,
  ); // the window line steps down at the back
  for (const [q, w] of [
    [0.3, 2],
    [0.49, 3],
    [0.77, 2],
  ])
    for (let k = 0; k < w; k++) p.line(X(q) + k, Y(0.72), X(q) + k + h * 0.14, Y(0.89), SLATE, 3);
  car.box(0.63, 0.95, 0.645, 0.66, DARK, 1);
  car.box(0.4, 0.95, 0.415, 0.66, DARK, 1);
  for (const q of [0.4, 0.64]) car.line(q, 0.63, q, 0.21, WHITE, 2.4);
  car.line(0.655, 0.53, 0.94, 0.53, WHITE, 1.8);
  car.line(0.07, 0.42, 0.95, 0.44, WHITE, 3.6);
  car.line(0.25, 0.24, 0.73, 0.24, WHITE, 3);
  for (const q of [0.34, 0.435]) car.dash(q, 0.54, 3, 0.54, WHITE, 1.6);
  car.box(0.215, 0.76, 0.25, 0.67, WHITE, 5);
  car.line(0.215, 0.67, 0.245, 0.67, WHITE, 2);
  car.box(0.02, 0.17, 0.975, 0.1, DARK, 2);
  car.box(0.002, 0.4, 0.03, 0.31, DARK, 2.4);
  car.line(0.002, 0.42, 0.035, 0.42, SLATE, 6);
  car.put(0.05, 0.27, LAMP, 5);
  car.poly(
    [
      [0.012, 0.47],
      [0.025, 0.56],
      [0.12, 0.63],
      [0.115, 0.52],
    ],
    SLATE,
    6.4,
  );
  car.poly(
    [
      [0.03, 0.5],
      [0.04, 0.55],
      [0.085, 0.57],
      [0.08, 0.51],
    ],
    LAMP,
    6.6,
  );
  car.poly(
    [
      [0.945, 0.74],
      [0.972, 0.74],
      [0.993, 0.52],
      [0.955, 0.5],
    ],
    TAIL,
    4.4,
  );
  for (const q of [0.17, 0.805]) {
    const cx = X(q),
      cy = Y(0.15),
      r = h * 0.205;
    p.ell(cx, cy, r + 0.9, r + 0.9, DARK, 0.4, 0, 0.2);
    p.ell(cx, cy, r * 0.74, r * 0.74, SLATE, 5, 0, 0.5);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 - 0.94;
      p.put(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, DARK, 3);
    }
    p.put(cx, cy, SLATE, 7);
  }
}
function classicFord(p, L) {
  // a late seventies F-150: one long bed, red over cream over red, white roof, chrome, and whitewall tyres
  const h = L * 0.36,
    car = chassis(p, L, h),
    { X, Y } = car,
    red = (a, b) => 3.6 + (b < Y(0.67) ? 1.2 : 0) - Math.max(0, b - Y(0.45)) * 0.1;
  car.poly(
    [
      [0, 0.3],
      [0, 0.64],
      [0.02, 0.69],
      [0.29, 0.73],
      [0.355, 0.96],
      [0.545, 0.96],
      [0.565, 0.72],
      [0.99, 0.72],
      [1, 0.69],
      [1, 0.3],
      [0.97, 0.23],
      [0.03, 0.23],
    ],
    TAIL,
    red,
  );
  car.poly(
    [
      [0.35, 0.95],
      [0.365, 1.02],
      [0.54, 1.02],
      [0.555, 0.95],
    ],
    WHITE,
    6.6,
  );
  car.box(0.005, 0.6, 0.998, 0.41, WHITE, 6);
  car.line(0.01, 0.62, 0.99, 0.62, SLATE, 7);
  car.line(0.01, 0.41, 0.99, 0.41, SLATE, 6); // the cream band between two strips of chrome
  car.poly(
    [
      [0.31, 0.74],
      [0.367, 0.94],
      [0.392, 0.94],
      [0.392, 0.74],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.408, 0.74],
      [0.408, 0.94],
      [0.532, 0.94],
      [0.545, 0.74],
    ],
    DARK,
    3,
  );
  car.dash(0.45, 0.77, 4, 0.92, SLATE, 3.4, 2);
  car.line(0.4, 0.72, 0.4, 0.27, TAIL, 1.4);
  car.line(0.567, 0.72, 0.567, 0.27, DARK, 2);
  car.box(0.5, 0.68, 0.535, 0.65, SLATE, 7);
  car.box(0.29, 0.84, 0.32, 0.72, SLATE, 7); // door, handle, big square mirror
  car.box(-0.002, 0.64, 0.022, 0.5, LAMP, 7);
  car.box(0, 0.48, 0.03, 0.43, CLAY, 6.6);
  car.box(-0.03, 0.4, 0.05, 0.28, SLATE, 7);
  car.box(-0.03, 0.32, 0.05, 0.28, SLATE, 4);
  car.box(0.965, 0.36, 1.02, 0.27, SLATE, 6);
  car.box(0.975, 0.62, 1.002, 0.44, TAIL, 7);
  car.box(0.04, 0.25, 0.96, 0.2, DARK, 1.4);
  for (const q of [0.175, 0.775]) {
    p.poly(
      Array.from({ length: 13 }, (_, i) => [
        X(q) + Math.cos((i * TURN) / 24) * h * 0.3,
        Y(0.23) - Math.sin((i * TURN) / 24) * h * 0.33,
      ]),
      TAIL,
      4.4,
    );
    car.ell(q, 0.24, h * 0.24, h * 0.24, DARK, 0.4, 0, 0.1);
    for (const [r, m, k] of [
      [0.215, DARK, 0.8],
      [0.165, WHITE, 7],
      [0.105, DARK, 2],
      [0.08, SLATE, 6],
    ])
      car.ell(q, 0.19, h * r, h * r, m, k, 0, 0.2);
    car.put(q, 0.19, WHITE, 7);
  }
}
const bikeArt = drawing(20, 14, 9, 12, (p) => {
  for (const x of [-4, 4]) {
    p.ell(x, -3, 3, 3, DARK, 2);
    p.ell(x, -3, 1.4, 1.4, WHITE, 5);
  }
  p.line(-4, -4, 0, -7, WHITE, 6);
  p.line(0, -7, 4, -4, WHITE, 6);
  p.line(-4, -4, -3, -9, WHITE, 6);
  p.line(-5, -9, -2, -9, TAIL, 6);
  p.box(1, -9, 4, -8, DARK, 3);
});
function brick(p, L, m) {
  // a Swedish wagon from the eighties. It is all corners, and it will outlive us
  const h = L * 0.3,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0, 0.24],
      [0, 0.6],
      [0.02, 0.66],
      [0.25, 0.69],
      [0.345, 0.97],
      [0.37, 1],
      [0.94, 1],
      [0.965, 0.97],
      [0.995, 0.68],
      [1, 0.6],
      [1, 0.24],
      [0.97, 0.15],
      [0.03, 0.15],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.285, 0.7],
      [0.365, 0.93],
      [0.47, 0.93],
      [0.47, 0.7],
    ],
    DARK,
    3,
  );
  car.box(0.49, 0.93, 0.65, 0.7, DARK, 3);
  car.poly(
    [
      [0.67, 0.7],
      [0.67, 0.93],
      [0.93, 0.93],
      [0.96, 0.7],
    ],
    DARK,
    3,
  );
  for (const q of [0.37, 0.54, 0.74]) car.dash(q, 0.73, 3, 0.89, SLATE, 3.4);
  for (const q of [0.48, 0.66]) car.line(q, 0.66, q, 0.24, m, 1.6);
  for (const q of [0.42, 0.6]) car.dash(q, 0.59, 2, 0.59, SLATE, 7);
  car.line(0.01, 0.45, 0.99, 0.45, DARK, 2);
  car.line(0.4, 1.07, 0.92, 1.07, DARK, 3);
  car.box(-0.015, 0.36, 0.05, 0.25, DARK, 2.6);
  car.box(0.95, 0.36, 1.015, 0.25, DARK, 2.6);
  car.line(-0.015, 0.37, 0.05, 0.37, SLATE, 6);
  car.line(0.95, 0.37, 1.015, 0.37, SLATE, 6);
  car.box(0, 0.6, 0.045, 0.47, LAMP, 6.4);
  car.box(0.97, 0.66, 1, 0.44, TAIL, 5);
  car.box(0.05, 0.23, 0.95, 0.14, DARK, 2.2);
  for (const q of [0.19, 0.81]) car.wheel(q, 0.14, h * 0.23);
}
function offroader(p, L, m) {
  // square, high up, with a white roof, a rack, and the spare wheel on the back door
  const h = L * 0.44,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0, 0.28],
      [0, 0.58],
      [0.02, 0.62],
      [0.25, 0.65],
      [0.3, 0.92],
      [0.32, 0.95],
      [0.94, 0.95],
      [0.96, 0.92],
      [0.965, 0.28],
      [0.93, 0.22],
      [0.04, 0.22],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.285, 0.9],
      [0.31, 1],
      [0.94, 1],
      [0.965, 0.9],
    ],
    WHITE,
    6.6,
  );
  car.poly(
    [
      [0.285, 0.66],
      [0.325, 0.87],
      [0.42, 0.87],
      [0.42, 0.66],
    ],
    DARK,
    3,
  );
  car.box(0.445, 0.87, 0.62, 0.66, DARK, 3);
  car.box(0.65, 0.87, 0.92, 0.66, DARK, 3);
  for (const q of [0.34, 0.5, 0.74]) car.dash(q, 0.69, 3, 0.83, SLATE, 3.4);
  for (const q of [0.433, 0.635]) car.line(q, 0.64, q, 0.27, m, 1.6);
  for (const q of [0.38, 0.58]) car.dash(q, 0.56, 2, 0.56, SLATE, 7);
  car.line(0.36, 1.09, 0.9, 1.09, DARK, 3);
  for (const q of [0.38, 0.55, 0.72, 0.88]) car.line(q, 1.09, q, 1.01, DARK, 3);
  car.box(-0.02, 0.34, 0.04, 0.24, SLATE, 6);
  car.box(0.01, 0.56, 0.04, 0.44, LAMP, 6.6);
  car.box(0.945, 0.56, 0.965, 0.42, TAIL, 5.4);
  p.ell(X(0.995), Y(0.52), 2.4, h * 0.19, DARK, 1.6);
  p.ell(X(0.995), Y(0.52), 1, h * 0.08, SLATE, 5);
  for (const q of [0.18, 0.78]) {
    car.ell(q, 0.24, h * 0.23, h * 0.23, DARK, 1.6);
    car.wheel(q, 0.16, h * 0.19, SLATE, 0);
  }
}
function suburban(p, L, m) {
  // black, and nobody asks who is in it: a long flat roof, a tall square nose, dark glass all the way back, and a little chrome
  const h = L * 0.335,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0.002, 0.2],
      [0, 0.52],
      [0.008, 0.62],
      [0.03, 0.67],
      [0.13, 0.695],
      [0.255, 0.715],
      [0.345, 0.94],
      [0.375, 0.985],
      [0.42, 1],
      [0.93, 1],
      [0.965, 0.97],
      [0.985, 0.72],
      [1, 0.64],
      [1, 0.24],
      [0.985, 0.17],
      [0.02, 0.17],
    ],
    m,
    (a, b) => (b < Y(0.95) ? 6 : b < Y(0.68) ? 4.6 : b < Y(0.62) ? 6 : b < Y(0.36) ? 3.6 : 2.6),
  );
  car.poly(
    [
      [0.27, 0.715],
      [0.35, 0.915],
      [0.385, 0.945],
      [0.95, 0.945],
      [0.968, 0.73],
      [0.95, 0.7],
    ],
    DARK,
    0.6,
  );
  const glass = (a, b, c, d) =>
    car.poly(
      [
        [a, 0.725],
        [b, 0.92],
        [c, 0.92],
        [d, 0.725],
      ],
      DARK,
      2.2,
    );
  glass(0.29, 0.362, 0.475, 0.475);
  glass(0.495, 0.495, 0.655, 0.655);
  glass(0.675, 0.675, 0.935, 0.95);
  for (const q of [0.35, 0.54, 0.73]) car.dash(q, 0.75, 4, 0.9, SLATE, 3.4, 2);
  car.line(0.29, 0.7, 0.965, 0.7, SLATE, 5.4);
  car.line(0.4, 1.04, 0.9, 1.04, SLATE, 4);
  for (const q of [0.42, 0.65, 0.88]) car.put(q, 1.01, SLATE, 4);
  for (const q of [0.27, 0.485, 0.665]) car.line(q, 0.66, q, 0.25, m, 1);
  for (const q of [0.42, 0.61]) car.dash(q, 0.59, 4, 0.59, SLATE, 6); // chrome under the glass, roof rails, doors, handles
  car.box(0.262, 0.8, 0.295, 0.71, m, 5);
  car.box(-0.004, 0.6, 0.02, 0.36, SLATE, 5);
  for (const v of [0.54, 0.47, 0.41]) car.line(0, v, 0.016, v, DARK, 1);
  car.poly(
    [
      [0.02, 0.63],
      [0.035, 0.66],
      [0.095, 0.655],
      [0.095, 0.56],
      [0.022, 0.54],
    ],
    LAMP,
    6.4,
  );
  car.box(-0.008, 0.32, 0.06, 0.2, SLATE, 3.6);
  car.box(0.972, 0.69, 1, 0.44, TAIL, 5);
  car.box(0.94, 0.3, 1.008, 0.2, SLATE, 3.6);
  car.box(0.27, 0.21, 0.74, 0.16, SLATE, 4); // mirror, grille, lamps, bumpers, running board
  for (const q of [0.165, 0.82]) {
    car.ell(q, 0.23, h * 0.235, h * 0.235, DARK, 0.5, 0, 0.1);
    car.wheel(q, 0.16, h * 0.19, SLATE, 6);
  }
}
function pint(p, L, m) {
  // two seats, room for one bag, and it fits between any two cars
  const h = L * 0.52,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0, 0.2],
      [0.01, 0.44],
      [0.07, 0.56],
      [0.17, 0.64],
      [0.31, 0.92],
      [0.42, 1],
      [0.74, 1],
      [0.88, 0.92],
      [0.97, 0.66],
      [1, 0.44],
      [0.99, 0.2],
      [0.95, 0.13],
      [0.05, 0.13],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.23, 0.65],
      [0.35, 0.89],
      [0.6, 0.91],
      [0.6, 0.64],
    ],
    DARK,
    3,
  );
  car.poly(
    [
      [0.65, 0.64],
      [0.65, 0.9],
      [0.78, 0.89],
      [0.87, 0.66],
    ],
    DARK,
    3,
  );
  car.dash(0.38, 0.69, 4, 0.86, SLATE, 3.4, 2);
  car.line(0.625, 0.9, 0.625, 0.22, m, 1.6);
  car.line(0.215, 0.6, 0.215, 0.24, m, 1.6);
  car.dash(0.53, 0.54, 3, 0.54, SLATE, 7);
  car.line(0.23, 0.4, 0.62, 0.4, WHITE, 6);
  car.ell(0.075, 0.43, 1.7, 1.9, LAMP, 6.6);
  car.box(0.955, 0.54, 0.99, 0.4, TAIL, 5.6);
  car.box(0.02, 0.19, 0.98, 0.12, DARK, 2.2);
  for (const q of [0.19, 0.81]) car.wheel(q, 0.13, h * 0.17, WHITE, 0);
}
function prius(p, L, m) {
  // the third one, measured from a photo: hood and windshield nearly one line, highest over the middle, a tail that stays up, and windows whose lower edge climbs to the back
  const h = L * 0.335,
    car = chassis(p, L, h),
    { X, Y } = car;
  car.poly(
    [
      [0.07, 0.13],
      [0.02, 0.18],
      [0, 0.3],
      [0.002, 0.44],
      [0.014, 0.53],
      [0.05, 0.595],
      [0.13, 0.655],
      [0.245, 0.725],
      [0.3, 0.8],
      [0.36, 0.88],
      [0.43, 0.945],
      [0.5, 0.985],
      [0.56, 1],
      [0.64, 0.995],
      [0.72, 0.97],
      [0.8, 0.925],
      [0.88, 0.875],
      [0.948, 0.835],
      [0.958, 0.8],
      [0.968, 0.68],
      [0.986, 0.58],
      [1, 0.46],
      [0.998, 0.3],
      [0.985, 0.19],
      [0.93, 0.14],
    ],
    m,
    (a, b) => {
      const belt = Y(0.6 + (a / L) * 0.12);
      return b < Y(0.9) ? 6.6 : b < belt - 1 ? 5.8 : b < belt + 1 ? 6.6 : 5 - (b - belt) * 0.15;
    },
  ); // light catches the crease below the windows
  car.poly(
    [
      [0.25, 0.65],
      [0.3, 0.755],
      [0.36, 0.84],
      [0.43, 0.905],
      [0.5, 0.95],
      [0.57, 0.965],
      [0.65, 0.955],
      [0.725, 0.925],
      [0.79, 0.87],
      [0.825, 0.81],
      [0.805, 0.74],
      [0.56, 0.69],
    ],
    DARK,
    0.7,
  ); // black posts and frames, and four panes
  const pane = (...pts) =>
    car.poly(pts, GLASS, (a, b) => {
      const q = (a + b * 0.8) / L;
      return Math.abs(q - 0.185) < 0.022 || Math.abs(q - 0.405) < 0.018
        ? 4.6
        : 2 + (b - Y(0.95)) * 0.14;
    });
  pane([0.272, 0.67], [0.325, 0.775], [0.325, 0.678]);
  pane([0.348, 0.69], [0.348, 0.81], [0.43, 0.89], [0.5, 0.935], [0.543, 0.945], [0.543, 0.712]);
  pane([0.575, 0.715], [0.575, 0.945], [0.65, 0.935], [0.722, 0.905], [0.752, 0.745]);
  pane([0.775, 0.755], [0.752, 0.885], [0.785, 0.855], [0.808, 0.805], [0.796, 0.76]);
  car.box(0.312, 0.775, 0.35, 0.69, m, 6);
  car.line(0.312, 0.69, 0.35, 0.69, m, 3);
  car.line(0.32, 0.64, 0.33, 0.2, m, 3);
  car.line(0.56, 0.67, 0.56, 0.2, m, 3);
  car.line(0.772, 0.72, 0.765, 0.46, m, 3);
  car.line(0.765, 0.46, 0.72, 0.3, m, 3);
  car.line(0.31, 0.26, 0.715, 0.28, m, 6.2);
  car.line(0.31, 0.225, 0.7, 0.235, m, 3); // mirror, doors, sill
  for (const [q, v] of [
    [0.49, 0.6],
    [0.69, 0.635],
  ]) {
    car.dash(q, v, 4, v, WHITE, 6.4);
    car.dash(q, v - 0.035, 4, v - 0.035, m, 2.6);
  }
  car.poly(
    [
      [0.03, 0.43],
      [0.05, 0.52],
      [0.12, 0.575],
      [0.2, 0.61],
      [0.175, 0.53],
      [0.1, 0.44],
    ],
    DARK,
    2.4,
  );
  car.poly(
    [
      [0.045, 0.45],
      [0.06, 0.51],
      [0.12, 0.555],
      [0.17, 0.575],
      [0.15, 0.52],
      [0.1, 0.46],
    ],
    WHITE,
    6.6,
  );
  car.box(0.07, 0.52, 0.105, 0.47, LAMP, 7);
  car.line(0.15, 0.55, 0.17, 0.56, CLAY, 6);
  car.box(0.004, 0.33, 0.04, 0.24, DARK, 1.6);
  car.box(0.055, 0.36, 0.075, 0.27, WHITE, 5); // swept-back lamps, the grille, a fog light
  car.poly(
    [
      [0.925, 0.83],
      [0.952, 0.83],
      [0.97, 0.69],
      [0.945, 0.69],
    ],
    WHITE,
    6,
  );
  car.poly(
    [
      [0.945, 0.7],
      [0.968, 0.7],
      [0.988, 0.55],
      [0.96, 0.55],
    ],
    TAIL,
    5.6,
  );
  car.line(0.885, 0.885, 0.952, 0.845, m, 7);
  car.box(0.94, 0.2, 0.992, 0.15, DARK, 2); // clear above, red below
  for (const q of [0.205, 0.808]) {
    car.ell(q, 0.23, h * 0.25, h * 0.25, DARK, 1.2, 0, 0.1);
    wheel(p, X(q), Y(0.19), h * 0.205, WHITE, 0);
    p.ell(X(q), Y(0.19), h * 0.155, h * 0.155, WHITE, 5.4, 0, 0.4);
    for (let k = 0; k < 5; k++) {
      const a = (k * TURN) / 5 + 0.3;
      for (const r of [0.085, 0.115])
        p.put(X(q) + Math.cos(a) * h * r, Y(0.19) + Math.sin(a) * h * r, DARK, 1.6);
    }
  }
}
function sedan(p, L, m) {
  // three boxes, four doors, no opinions
  const h = L * 0.31,
    car = chassis(p, L, h),
    { Y } = car;
  car.poly(
    [
      [0, 0.24],
      [0, 0.48],
      [0.03, 0.57],
      [0.24, 0.65],
      [0.36, 0.93],
      [0.44, 1],
      [0.68, 1],
      [0.77, 0.95],
      [0.88, 0.7],
      [0.985, 0.67],
      [1, 0.56],
      [1, 0.24],
      [0.97, 0.14],
      [0.03, 0.14],
    ],
    m,
    paint(Y),
  );
  car.poly(
    [
      [0.265, 0.635],
      [0.375, 0.89],
      [0.445, 0.955],
      [0.505, 0.955],
      [0.505, 0.635],
    ],
    DARK,
    2.6,
  );
  car.poly(
    [
      [0.525, 0.635],
      [0.525, 0.955],
      [0.7, 0.955],
      [0.765, 0.91],
      [0.85, 0.66],
      [0.84, 0.635],
    ],
    DARK,
    2.6,
  );
  car.dash(0.36, 0.68, 4, 0.87, SLATE, 3.4, 2);
  for (const q of [0.515, 0.735]) car.line(q, 0.62, q, 0.24, m, 1.6);
  for (const q of [0.44, 0.65]) car.dash(q, 0.55, 3, 0.55, SLATE, 6.4);
  car.line(0.02, 0.45, 0.98, 0.47, m, 5.8);
  car.poly(
    [
      [0.005, 0.45],
      [0.02, 0.55],
      [0.1, 0.59],
      [0.09, 0.47],
    ],
    LAMP,
    6.4,
  );
  car.box(0.94, 0.64, 1, 0.49, TAIL, 5.6);
  car.box(-0.005, 0.3, 0.04, 0.22, SLATE, 5);
  car.box(0.02, 0.22, 0.98, 0.13, DARK, 2.2);
  for (const q of [0.18, 0.81]) car.wheel(q, 0.14, h * 0.22);
}
