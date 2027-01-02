/* ---------- the school bus stops after a click, so that children can get in or out (gags/schoolrun.js). Meanwhile its windows open ---------- */
const RIDERS = [
  [K.HONEY, K.RED],
  [K.INK, K.TEAL],
  [K.AUBURN, K.PLUM],
  [K.BLOND, K.PINK],
  [K.BROWN, K.MOSS],
  [K.HONEY, K.DENIM],
  [K.BROWN, K.CREAM],
  [K.INK, K.RED],
];
const WAVERS = [1, 3, 6]; // The other children stay behind the glass.
const SEATS = 9,
  windowAt = (i) => (35 + i * 12.5) | 0;
// A child at a window. down: how far the window is open. beat: the direction of the waving hand.
const passenger = sheet(18, 58, 2, 53, (p, hair, top, skin, down, beat) => {
  const hx = 4.4,
    hy = -30.6 - (down ? beat & 1 : 0);
  if (down > 1) p.box(1, -28, 8, -26, top, 5);
  p.ell(hx, hy - 0.9, 3.2, 3.1, hair, down ? 4 : 2.4);
  p.ell(hx, hy + 0.4, 2.5, 2.5, skin, down ? 5.8 : 2.6, 0, 0.4);
  if (down > 1) {
    eyes(p, [hx - 1, hx + 1], hy + 0.4);
    p.put(hx, hy + 2, K.RED, 5);
  } else p.line(6, -32, 9, -37, K.DENIM, 6);
  if (down > 3) {
    const w = [-1.4, 0, 1.4, 0][beat & 3];
    p.tube(8, -26.5, 9, -32, 1.1, 1, top, 6);
    p.ell(9.2 + w, -34.4, 1.3, 1.4, K.SKINA, 6.4);
  } // A hand outside the window.
});
const busArt = sheet(160, 58, 4, 53, (p, open, f) => {
  // It is almost ten metres long. open: how far the windows are open, 0 to 4. f: the direction of the waving hands.
  p.poly(
    [
      [19, -42],
      [21, -45],
      [25, -48],
      [143, -48],
      [147, -46],
      [149, -42],
      [149, -7],
      [19, -7],
    ],
    K.GOLD,
    (x, y) => (y < -45 ? 7 : y < -23 ? 5.6 : 5),
  );
  p.poly(
    [
      [1, -9],
      [1, -20],
      [4, -24],
      [9, -26],
      [21, -27],
      [21, -7],
      [2, -7],
    ],
    K.GOLD,
    (x, y) => (y < -24 ? 6.4 : 5),
  );
  p.box(25, -49, 143, -48, K.SNOW, 6);
  p.box(0, -9, 150, -6, K.INK, 2);
  for (const y of [-23, -14]) p.box(22, y, 149, y + 1, K.INK, 1.6);
  p.box(1, -19, 3, -11, K.GREY, 3);
  p.box(2, -22, 6, -19, K.GLOW, 7);
  p.box(147, -13, 149, -10, K.RED, 5);
  p.box(8, -18, 18, -17, K.INK, 2);
  p.box(8, -15, 18, -14, K.INK, 2); // bumper, rails, grille, lights
  p.poly(
    [
      [20, -39],
      [29, -39],
      [29, -26],
      [18, -26],
    ],
    K.INK,
    2.6,
  );
  p.line(21, -29, 25, -38, K.DENIM, 6);
  p.ell(25, -30.4, 2.1, 2.3, K.SKINA, 4.6);
  p.box(23, -34, 28, -32, K.DENIM, 3); // the driver, in a cap
  centred('SCHOOL BUS', 86, -46, (x, y) => p.put(x, y, K.INK, 1));
  centred(
    'SEATTLE SCHOOL DISTRICT NO. 1',
    backwards ? 90.5 : 89,
    -21,
    (x, y) => p.put(x, y, K.INK, 1),
    3,
  ); // The area between the rear and whatever is in front on that side: the door or the stop sign.
  for (let i = 0; i < SEATS; i++) {
    // Empty windows. The passengers are drawn on top (passenger).
    const down = WAVERS.includes(i) ? open : 0,
      x = windowAt(i),
      glass = -38 + Math.round(down * 2.7);
    p.box(x - 1, -39, x + 11, -26, K.INK, 1);
    p.box(x, -38, x + 10, -26, K.INK, 2.6);
    p.box(x + 1, -30, x + 9, -26, K.INK, 4);
    if (glass < -26) {
      p.line(x, glass, x + 9, glass, K.GREY, 6);
      if (down < 3) p.line(x + 6, Math.min(-27, glass + 6), x + 9, glass + 1, K.DENIM, 6);
    }
  }
  p.ell(26, -18.6, 3, 3, K.RED, 5);
  p.box(25, -19, 28, -18, K.SNOW, 7);
  if (open) p.box(f & 1 ? 26 : 139, -51, f & 1 ? 30 : 143, -49, K.RED, 7); // The stop sign, and red lights that take turns.
  tyres(p, [14, 119], -5.6, 6.8, null, [3.3, K.GREY, 5], [K.INK, 2], 0.8);
});
const pupils = (...at) => driveBy('schoolbus', 48, [148, -12])(...at);
// The passengers, seat by seat. In the morning the bus arrives half empty and fills up. In the evening it is nearly full, and they leave one by one.
const LOAD = { trip: null, seats: [], run: [] };
function boardedBefore() {
  // Another trip has other children.
  if (LOAD.trip === ONROAD.trip) return;
  const home = NIGHT.on,
    some = shuffled(RIDERS).map(([hair, top]) => ({ hair, top, skin: K.SKINA })),
    all = home ? [...PUPILS, ...some.slice(0, 3)] : some.slice(0, 2 + ((Math.random() * 3) | 0));
  LOAD.trip = ONROAD.trip;
  LOAD.run = [];
  LOAD.seats = shuffled([...all, ...Array(SEATS - all.length).fill(null)]);
}
const inSeat = (n, t) => {
  const here = LOAD.seats[n],
    { home } = SCHOOLRUN,
    k = LOAD.run.find((k) => (home ? k.o === here : k.seat === n));
  return !k
    ? here
    : home
      ? t < k.sets - 0.4
        ? here
        : null
      : t > k.sets + k.takes + 0.6
        ? k.o
        : null;
};
function schoolBus(x, y, bump, L) {
  const a = stoodFor(BUSSTOP),
    open = during(a, standsFor(BUSSTOP), 0.7),
    down = Math.round(open * 4),
    f = down ? Math.floor(a * 4) & 3 : 0;
  boardedBefore();
  pupils(busArt(down, f), x, y, bump, L);
  for (let i = 0; i < SEATS; i++) {
    const o = inSeat(i, clock),
      wound = WAVERS.includes(i) ? down : 0;
    if (o)
      layCar(
        passenger(o.hair, o.top, o.skin, wound, wound ? (f + i) & 3 : 0),
        x + windowAt(i),
        y + bump,
      );
  }
  if (mirror) {
    const wide = Math.round(open * 5);
    blit(BUSDOOR, x + 21, y + bump);
    fill(x + 27 - wide, x + 27 + wide, y - 38, y - 8, ink(K.INK, 0));
    fill(x + 23, x + 31, y - 10, y - 8, ink(K.GREY, 5), 16 * open);
    return;
  } // This side has the door, which folds open from the middle.
  if (a < 0 || !down) return;
  const out = Math.round(open * 7);
  streak(x + 28 - out, y - 18, x + 28, y - 18, ink(K.GREY, 5));
  blit(STOPSIGN, x + 26 - out, y - 18); // The sign swings out, and everybody waits.
}
const BUSDOOR = drawing(12, 37, 0, 41, (p) => {
  p.box(0, -40, 11, -7, K.GOLD, 4);
  for (const x of [1, 6]) {
    p.box(x, -39, x + 4, -8, K.INK, 2.6);
    p.line(x, -30, x + 3, -37, K.DENIM, 6);
    p.box(x, -21, x + 4, -20, K.GOLD, 5);
  }
});
const STOPSIGN = drawing(9, 9, 4, 4, (p) => {
  p.poly(
    [
      [-2, -4],
      [2, -4],
      [4, -2],
      [4, 2],
      [2, 4],
      [-2, 4],
      [-4, 2],
      [-4, -2],
    ],
    K.RED,
    5,
  );
  p.box(-3, -1, 4, 1, K.SNOW, 7);
});
const SCHOOLBUS = { wait: 20, speed: 46, body: 150, long: 162, draw: schoolBus },
  BUSSTOP = stops(8);
drives(SCHOOLBUS);
