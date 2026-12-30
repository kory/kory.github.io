/* ---------- a car with nobody in it. Click it, and it meets a bunny ---------- */
const ROBOTAXI = stops(23), BOARDING = 17.6, robotaxi = portrait(70, 40, p => {   // a white Jaguar with a tower of sensors on the roof, measured from a photo
  p.poly([[1, -4], [1, -11], [3, -13], [8, -15], [19, -16], [25, -19], [31, -21.6], [42, -22.6], [51, -22], [59, -20.6], [66, -17], [68, -13], [68, -8], [66, -4]], WHITE, (x, y) => (y < -20 ? 7 : y < -14 ? 6.6 : 6.4 + (y + 14) * -.16) - (x > 64 ? .8 : 0)); p.box(6, -4, 64, -2, DARK, 1.4); p.line(24, -7, 53, -7, WHITE, 4.4);
  p.poly([[19, -16], [24, -19], [30, -21.4], [31, -21.4], [25, -16]], SLATE, 4); p.poly([[25, -16], [31, -21.2], [41, -21.8], [41, -16]], GLASS, 1.4); p.poly([[43, -21.8], [51, -21], [57, -18], [55, -16.6], [43, -16]], GLASS, 1.4); p.line(29, -17, 33, -21, GLASS, 5); p.line(50, -21, 50, -17, WHITE, 5); p.poly([[60, -20.4], [66, -17], [63, -17]], GLASS, 2);        // windscreen, side windows, and the sloping back
  p.box(42, -16, 43, -4, WHITE, 3.6); p.box(24, -14, 25, -5, WHITE, 4); p.box(36, -15, 39, -14, WHITE, 4.6); p.box(51, -15, 54, -14, WHITE, 4.6); p.box(28, -17, 32, -15, WHITE, 7); p.box(28, -15, 32, -14, WHITE, 4);                                                                      // doors, handles, a mirror
  p.poly([[3, -12], [11, -13], [9, -10], [4, -10]], SLATE, 6); p.put(3, -11, LAMP, 7); p.put(4, -11, LAMP, 7); p.box(0, -11, 2, -7, DARK, 2); p.box(63, -16, 68, -14, TAIL, 5); p.box(66, -14, 69, -11, DARK, 1.6);                                                                          // lamps, grille, and the sensor at the back
  p.box(10, -17, 20, -13, WHITE, 7); p.box(11, -16, 17, -13, DARK, 1.4); p.put(12, -15, SLATE, 5); p.box(17, -18, 19, -14, WHITE, 5.4); p.put(18, -14, DARK, 1);                                                                                                                        // the pod on the wing
  p.box(29, -25, 47, -23, WHITE, 6.4); p.box(30, -23, 46, -22, DARK, 2); p.box(28, -25, 35, -22, DARK, 1.4); for (const x of [29, 32]) p.put(x, -24, SLATE, 4); p.box(33, -26, 42, -25, NAVY, 5.4); p.box(33, -29, 42, -26, DARK, 1.6); for (const x of [34, 37, 40]) p.put(x, -28, SLATE, 5); p.box(35, -32, 40, -29, DARK, 2.4); p.box(35, -33, 40, -32, DARK, 4);   // the rack, the blue ring, the drum and the spinning top
  letters('WAYMO', 30, -13, (x, y) => p.put(x, y, SLATE, 2)); for (const x of [16, 59]) { p.ell(x, -6, 6.6, 6.6, DARK, 1.6); p.ell(x, -5.4, 5.6, 5.6, DARK, .4); p.ell(x, -5.6, 3.6, 3.6, DARK, 2.4); for (let i = 0; i < 6; i++) p.put(Math.round(x + Math.cos(i * TURN / 6) * 2.4), Math.round(-5.6 + Math.sin(i * TURN / 6) * 2.4), DARK, 4); p.put(x, -6, SLATE, 6); }   // black wheels, like the real one
});
// a queue of ordinary cars that comes up from behind and stops, one after another. at: when each arrives, in seconds; from: how far back the first one stands
const lineUp = (cars, from, a, x, y, bump, L, name) => {
  let back = from; cars.forEach(([art, at], i) => {
    const k = clamp((a - at) / 2.4), rest = x + back; back += art.w - 4; if (k > 0) onTheRoad(name + i, art, rest + Math.max(0, (mirror ? mirror + 40 : W + 40) - rest) * (1 - k) ** 2, y, bump, L);
  });
};
const queueUp = () => someCars(3).map((art, i) => [art, 1.8 + i * 1.5]); let STUCK = queueUp();
function selfDriving(x, y, bump, L) {
  const a = clock - ROBOTAXI.at, met = a > -.4 && a < 40, n = NIGHT.level; if (met) lineUp(STUCK, 76, a, x, y, bump, L, 'stuck');
  if (met && a < BOARDING + 1) {                     // out of the grass, and then it just sits there
    const come = clamp((a + .4) / 1.4), go = clamp((a - BOARDING) / .8), hop = come < 1 ? Math.abs(Math.sin(come * TURN)) * 5 : go ? arch(go) * 9 : 0, f = come < 1 || go ? 3 : a % 5 < 2 ? 2 : Math.floor(clock * 5) & 1, X = lerp(x - 30, x - 17, come) + go * 40, Y = lerp(y + 19, y - 1, come) - go * 13;
    if (go < 1) { throwShade(bunny(2, f), X, Y + go * 13, 1, 317, L, .4, 6); cast(bunny(2, f), X, Y - hop, 1); if (!go) zoneAt('crossing', X, Y, 7, 14, 2); }
  }
  driveBy('robotaxi', 34, stamp, [67, -15])(robotaxi, x, y, bump, L);
  if (met && a > BOARDING + .7) { const p = bunny(2, 2); within(-99, x + 49 + p.ox - 7, () => tucked(p, x + 49, y - 9 + bump, y - 9 + bump - p.oy + 12, FLUT, -1)); }   // ears out of the window
  // the top of the tower turns, and looks at everything
  const X = x + 37, Y = y - 31 + bump, eye = Math.round(Math.sin(clock * 9) * 2); if (Math.cos(clock * 9) > -.2) { for (const v of [0, 1]) put(X + eye, Y + v, SCAN); halo(X + eye, Y, 6, 5, SCAN, 6 + 4 * n); }
  if (a > .4 && a < BOARDING) SCANNING(X - 54, Y + 2, 48, 24, {c: SCAN, k: [clock * 12, 0, 0, 0]});
}
const SCAN = pack([120, 230, 255]), SCANNING = brush(`int i = 51 - AT.x; if (AT.y != i / 2 - 2) discard; float f = float(i), l = floor(7. * (.5 + .5 * sin(f * .7 - K.x)) * (1. - f / 56.) + bay(i, 0) - .5); if (l < 1.) discard; paint(C, l / 16.);`);   // the beam it looks along, in waves
drives({wait: 15, speed: 72, body: 68, draw: selfDriving, long: 330});
gag('robotaxi', {
  hello: 'REROUTING...', where: ['road'],
  hint: 'IS ANYBODY DRIVING THAT THING?', hinted: {passing: true}, on: () => clock < ROBOTAXI.at + ROBOTAXI.stay, during: 'STILL THINKING.',
  start({n, z}) {
    STUCK = queueUp(); const wait = parkAt(ROBOTAXI, z.x0, ONROAD.turned ? W * .55 : beforeVan(76, W * .25), 72)?.wait ?? 0;
    play([[n, 'OBJECT DETECTED.', .8], [n, 'I AM 51% SURE THAT IS A BUNNY.', 3], ['stuck0', 'HONK!', 6.2], ['stuck1', 'HOOOONK!', 7], [n, 'RECALCULATING. NOW 50%.', 8.2], ['stuck0', 'IT HAS EARS! GO AROUND!', 10.6], [n, 'COULD BE A PLASTIC BAG WITH EARS.', 13], ['crossing', 'I WILL JUST GET IN.', BOARDING - 1.8], [n, 'PASSENGER DETECTED. WELCOME, PLASTIC BAG.', BOARDING + 1.4]], wait);
  },
});
clicks({
  crossing: lines('NOM.', 'I LIVE HERE.', 'I CAN WAIT ALL DAY.'),
  stuck: lines('HONK!', 'I LEARNED THIS IN 40 HOURS. AT SIXTEEN.', 'IT IS NOT EVEN A BIG BUNNY!'),
});
