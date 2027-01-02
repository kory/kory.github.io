/* ---------- a car without a driver. A click makes it meet a bunny ---------- */
const ROBOTAXI = stops(23),
  BOARDING = 17.6,
  robotaxi = portrait(74, 40, (p) => {
    // A white Jaguar with sensors on the roof, drawn from a photo.
    p.poly(
      [
        [1, -4],
        [1, -11],
        [3, -13],
        [8, -15],
        [19, -16],
        [27, -19],
        [33, -21.6],
        [44, -22.6],
        [55, -22],
        [63, -20.6],
        [70, -17],
        [72, -13],
        [72, -8],
        [70, -4],
      ],
      WHITE,
      (x, y) => (y < -20 ? 7 : y < -14 ? 6.6 : 6.4 + (y + 14) * -0.16) - (x > 68 ? 0.8 : 0),
    );
    p.box(6, -4, 68, -2, DARK, 1.4);
    p.line(26, -7, 57, -7, WHITE, 4.4);
    p.poly(
      [
        [19, -16],
        [26, -19],
        [32, -21.4],
        [33, -21.4],
        [27, -16],
      ],
      SLATE,
      4,
    );
    p.poly(
      [
        [27, -16],
        [33, -21.2],
        [43, -21.8],
        [43, -16],
      ],
      GLASS,
      1.4,
    );
    p.poly(
      [
        [45, -21.8],
        [55, -21],
        [61, -18],
        [59, -16.6],
        [45, -16],
      ],
      GLASS,
      1.4,
    );
    p.line(31, -17, 35, -21, GLASS, 5);
    p.line(54, -21, 54, -17, WHITE, 5);
    p.poly(
      [
        [64, -20.4],
        [70, -17],
        [67, -17],
      ],
      GLASS,
      2,
    ); // windscreen, side windows, and the sloping back
    p.box(44, -16, 45, -4, WHITE, 3.6);
    p.box(26, -14, 27, -5, WHITE, 4);
    p.box(38, -15, 41, -14, WHITE, 4.6);
    p.box(55, -15, 58, -14, WHITE, 4.6);
    p.box(30, -17, 34, -15, WHITE, 7);
    p.box(30, -15, 34, -14, WHITE, 4); // doors, handles, a mirror
    p.poly(
      [
        [3, -12],
        [11, -13],
        [9, -10],
        [4, -10],
      ],
      SLATE,
      6,
    );
    p.put(3, -11, LAMP, 7);
    p.put(4, -11, LAMP, 7);
    p.box(0, -11, 2, -7, DARK, 2);
    p.box(67, -16, 72, -14, TAIL, 5);
    p.box(70, -14, 73, -11, DARK, 1.6); // lamps, grille, and the sensor at the back
    p.box(10, -17, 20, -13, WHITE, 7);
    p.box(11, -16, 17, -13, DARK, 1.4);
    p.put(12, -15, SLATE, 5);
    p.box(17, -18, 19, -14, WHITE, 5.4);
    p.put(18, -14, DARK, 1); // The sensor on the front wing.
    p.box(31, -25, 51, -23, WHITE, 6.4);
    p.box(32, -23, 50, -22, DARK, 2);
    p.box(30, -25, 37, -22, DARK, 1.4);
    for (const x of [31, 34]) p.put(x, -24, SLATE, 4);
    p.box(35, -26, 44, -25, NAVY, 5.4);
    p.box(35, -29, 44, -26, DARK, 1.6);
    for (const x of [36, 39, 42]) p.put(x, -28, SLATE, 5);
    p.box(37, -32, 42, -29, DARK, 2.4);
    p.box(37, -33, 42, -32, DARK, 4); // The rack, the blue ring, the drum and the rotating top.
    letters('WAYMO', 33, -13, (x, y) => p.put(x, y, SLATE, 2));
    for (const x of [16, 63]) {
      p.ell(x, -6, 6.6, 6.6, DARK, 1.6);
      p.ell(x, -5.4, 5.6, 5.6, DARK, 0.4);
      p.ell(x, -5.6, 3.6, 3.6, DARK, 2.4);
      for (let i = 0; i < 6; i++)
        p.put(
          Math.round(x + Math.cos((i * TURN) / 6) * 2.4),
          Math.round(-5.6 + Math.sin((i * TURN) / 6) * 2.4),
          DARK,
          4,
        );
      p.put(x, -6, SLATE, 6);
    } // black wheels, like the real one
  });
// A queue of ordinary cars that comes up behind it, one after another. at: the arrival times in seconds. from: how far behind the first one stands.
const lineUp = (cars, from, a, x, y, bump, L, name) => {
  let back = from;
  cars.forEach(([art, at], i) => {
    const k = clamp((a - at) / 2.4),
      rest = x + back;
    back += art.w - 4;
    if (k > 0)
      onTheRoad(
        name + i,
        art,
        rest + Math.max(0, (mirror ? mirror + 40 : W + 40) - rest) * (1 - k) ** 2,
        y,
        bump,
        L,
      );
  });
};
const queueUp = () => someCars(3).map((art, i) => [art, 1.8 + i * 1.5]);
let STUCK = queueUp();
function selfDriving(x, y, bump, L) {
  const a = clock - ROBOTAXI.at,
    met = a > -0.4 && a < 40,
    n = NIGHT.lamps;
  if (met) lineUp(STUCK, 80, a, x, y, bump, L, 'stuck');
  if (met && a < BOARDING + 1) {
    // The bunny comes out of the grass and then sits on the road.
    const come = clamp((a + 0.4) / 1.4),
      go = clamp((a - BOARDING) / 0.8),
      hop = come < 1 ? Math.abs(Math.sin(come * TURN)) * 5 : go ? arch(go) * 9 : 0,
      f = come < 1 || go ? 3 : a % 5 < 2 ? 2 : Math.floor(clock * 5) & 1,
      X = lerp(x - 30, x - 17, come) + go * 40,
      Y = lerp(y + 19, y - 1, come) - go * 13;
    if (go < 1) {
      throwShade(bunny(2, f), X, Y + go * 13, 1, L);
      cast(bunny(2, f), X, Y - hop, 1);
      if (!go) zoneAt('crossing', X, Y, 7, 14, 2);
    }
  }
  driveBy('robotaxi', 34, [71, -15])(robotaxi, x, y, bump, L);
  if (met && a > BOARDING + 0.7) {
    const p = bunny(2, 2);
    within(-99, x + 53 + p.ox - 7, () =>
      tucked(p, x + 53, y - 9 + bump, y - 9 + bump - p.oy + 12, -1),
    );
  } // The ears are visible through the window.
  // The top of the tower turns and scans everything.
  const X = x + 39,
    Y = y - 31 + bump,
    eye = Math.round(Math.sin(clock * 9) * 2);
  if (Math.cos(clock * 9) > -0.2) {
    for (const v of [0, 1]) put(X + eye, Y + v, SCAN);
    halo(X + eye, Y, 6, 5, SCAN, 6 + 4 * n);
  }
  if (a > 0.4 && a < BOARDING)
    SCANNING(X - 54, Y + 2, 48, 24, { c: SCAN, k: [clock * 12, 0, 0, 0] });
}
const SCAN = pack([120, 230, 255]),
  SCANNING = brush(
    `int i = 51 - AT.x; if (AT.y != i / 2 - 2) discard; float f = float(i), l = floor(7. * (.5 + .5 * sin(f * .7 - K.x)) * (1. - f / 56.) + bay(i, 0) - .5); if (l < 1.) discard; paint(C, l / 16.);`,
  ); // The beam of the scanner, in waves.
drives({ wait: 15, speed: 72, body: 72, draw: selfDriving, long: 330 });
gag('robotaxi', {
  colour: 'teal',
  title: '51% BUNNY',
  about: 'A driverless taxi stops for something that may be a bunny, and holds up the traffic.',
  hello: 'REROUTING...',
  where: ['road'],
  hint: 'IS ANYBODY DRIVING THAT THING?',
  hinted: { passing: true },
  on: ROBOTAXI,
  during: 'STILL THINKING.',
  start({ n }) {
    const park = parkAt(
      ROBOTAXI,
      ONROAD.turned ? inView(W * 0.55) : beforeVan(80, inView(W * 0.25)),
    );
    if (!park) return false;
    STUCK = queueUp();
    play(
      [
        [n, 'OBJECT DETECTED.', 0.8],
        [n, 'I AM 51% SURE THAT IS A BUNNY.', 3],
        ['stuck0', 'HONK!', 6.2],
        ['stuck1', 'HOOOONK!', 7],
        [n, 'RECALCULATING. NOW 50%.', 8.2],
        ['stuck0', 'IT HAS EARS! GO AROUND!', 10.6],
        [n, 'COULD BE A PLASTIC BAG WITH EARS.', 13],
        ['crossing', 'I WILL JUST GET IN.', BOARDING - 1.8],
        [n, 'PASSENGER DETECTED. WELCOME, PLASTIC BAG.', BOARDING + 1.4],
      ],
      park.wait,
    );
  },
});
clicks({
  crossing: lines('NOM.', 'I LIVE HERE.', 'I CAN WAIT ALL DAY.'),
  stuck: lines('HONK!', 'I LEARNED THIS IN 40 HOURS. AT SIXTEEN.', 'IT IS NOT EVEN A BIG BUNNY!'),
});
