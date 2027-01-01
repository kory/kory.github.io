/* ---------- the Amazon van, and somebody who cannot stop ---------- */
const AMAZON = stops(29), CARTONS = [], PILE = {x: 194, y: 270}, POUR = 9.6, RETURNS = 18.6, FLIGHT_OF_BOX = .7;
[10, 10, 9, 9, 8, 8, 7, 6, 5, 4, 3].forEach((n, row) => { for (let i = 0; i < n; i++) CARTONS.push({x: PILE.x + (i - (n - 1) / 2) * 7.4 + (cell(i, 310 + row) - .5) * 2, y: PILE.y - row * 6 + (row ? 0 : cell(i, 330) * 2 | 0), wide: 6 + cell(i, 320 + row) * 3 | 0}); });
// when each one leaves the van: a few at first, then a flood; and all of them back again, the top ones first
CARTONS.forEach((b, i) => { const k = i / CARTONS.length; b.out = 1.6 + POUR * Math.sqrt(k) + (i < 3 ? i * .35 : 0); b.back = RETURNS + (1 - k) * 4; });
const SMALLPRINT = ['.........#...........', '###..#.#...####...##.', '#..#.##..#.#.#.#.#.##', '#..#.#...#.#.#.#.##..', '###..#...#.#.#.#..###', '#....................', '#....................'];   // prime
const parcelVan = portrait(100, 50, p => {             // the electric one, from a photo: tall and round, dark slate blue, black below, with a light blue smile
  p.poly([[0, -9], [0, -14], [2, -17], [9, -21], [19, -37], [24, -40], [31, -42], [93, -42], [96, -40], [98, -34], [98, -9]], NAVY, (x, y) => y < -40 ? 4 : y < -37 ? 2.8 : 1.9 - (y + 20) * .025);
  for (const x of [31, 48, 64, 80]) p.box(x, -41, x + 1, -11, NAVY, .6); p.line(24, -38, 95, -38, NAVY, 1); p.poly([[11, -21], [20, -35], [22, -36], [22, -23], [16, -20]], GLASS, 1.6); p.poly([[17, -23], [22, -35], [29, -36], [29, -23], [18, -22]], GLASS, 1.8); p.line(16, -22, 23, -36, NAVY, 2); p.line(24, -25, 27, -33, GLASS, 5.4); p.box(10, -25, 13, -20, DARK, 2); p.box(27, -20, 29, -17, DARK, 1.6);   // panels, windshield, window, mirror, handle
  p.poly([[0, -11], [31, -11], [32, -12], [98, -12], [98, -6], [95, -4], [2, -4], [0, -6]], DARK, 2.4); p.line(32, -12, 96, -12, DARK, 3.6); p.box(20, -5, 30, -4, AZURE, 6);                                      // black all along the bottom, and a lit step
  const prime = logo(33, 21, (...dot) => p.put(...dot)), smile = logo(58, 34, (x, y, q = 6) => p.put(x, y, AZURE, q)); pattern(SMALLPRINT).forEach(([u, v]) => prime(u, v - 35, WHITE, 7));
  for (let u = 0; u < 30; u++) { const k = u / 29, y = -31 + Math.round(Math.sin(k * 2.75) * 6.4), thick = u < 4 ? 1 : u < 9 ? 2 : 3; for (let v = 0; v < thick; v++) smile(u, y + v - 1); } for (const [u, v] of [[25, -33], [26, -33], [27, -33], [28, -33], [29, -33], [30, -33], [31, -33], [32, -33], [31, -32], [32, -32], [31, -31], [32, -31], [31, -30], [31, -29], [30, -28], [30, -27]]) smile(u, v, 6.6);   // the arrow at its end
  p.line(94, -41, 97, -34, TAIL, 5.6); p.box(96, -34, 98, -18, TAIL, 5.6); p.box(97, -32, 98, -20, TAIL, 7); p.box(0, -16, 3, -14, LAMP, 7); p.box(1, -9, 3, -8, DAFF, 6); p.box(33, -9, 35, -8, DAFF, 6); p.box(92, -9, 94, -8, TAIL, 5);                                                    // a red light all the way up the back
  for (const x of [12, 81]) { p.ell(x, -6, 8, 7.6, DARK, 1); p.ell(x, -5, 6.2, 6.2, DARK, .5); p.ell(x, -5, 3.2, 3.2, DARK, 3.4); p.put(x, -5, SLATE, 5); }
}), THROWER = {h: 25, top: K.DENIM, leg: K.INK, skin: K.SKINC, hair: K.INK, hat: K.INK, push: 1}, SHOPPER = {top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.BROWN, long: 1};
const cartonArt = sheet(12, 6, 0, 6, (p, wide) => {   // cardboard, tape, and the same smile
  grid(0, wide, -6, 0, (u, v) => p.put(u, v, K.TAN, v === -6 ? 6 : u === wide - 1 ? 2 : v === -1 ? 3 : 5)); const mid = wide >> 1; p.put(mid, -6, K.CREAM, 5); p.put(mid, -5, K.CREAM, 4); for (let u = 1; u < wide - 2; u++) p.put(u, -3 + (u > 1 && u < wide - 3 ? 1 : 0), K.BROWN, 3);
}), carton = (x, y, wide) => blit(cartonArt(wide), x - wide / 2, y, FLUT);
const onLawn = (b, a) => a >= b.out + FLIGHT_OF_BOX && a < b.back;
function boxPile(t, L) {                             // on the neighbour's lawn, up to the roof
  const a = stoodFor(AMAZON, t); if (a < 1 || a > AMAZON.stay || !onScreen(PILE.x - L, 50)) return; let top = PILE.y; const X = PILE.x - L;
  const up = during(a - 12.2, RETURNS - 11, .5, 1.4); if (up > 0) { const f = t * 6 & 3; cast(once(SHOPPER.poses ||= {}, f, () => resident(SHOPPER, f, false)), X, Math.round(PILE.y - 68 + oy + (1 - up) * 26 + 13), 1); }   // up to the waist in cardboard
  for (const b of CARTONS) if (onLawn(b, a)) { carton(b.x - L, b.y + oy, b.wide); top = Math.min(top, b.y - 6); }
  if (top < PILE.y) zone('shopper', X - 34, top + oy - (up > 0 ? 14 : 0), X + 34, PILE.y + oy);
}
function amazon(x, y, bump, L) {
  driveBy('amazon', 42, stamp, [95, -24])(parcelVan, x, y, bump, L); const a = stoodFor(AMAZON); if (a < .3 || a > standsFor(AMAZON)) return;
  const hx = x + 108, busy = CARTONS.some(b => a > b.out - .1 && a < b.out + .2 || a > b.back + FLIGHT_OF_BOX - .2 && a < b.back + FLIGHT_OF_BOX + .1), p = pose(THROWER, -1, person); named('thrower', () => place(p, hx, y + 3, 1, L, busy ? clock * 12 & 1 : 0));
  for (const b of CARTONS) for (const [q, home] of [[(a - b.out) / FLIGHT_OF_BOX, 0], [(a - b.back) / FLIGHT_OF_BOX, 1]]) if (q >= 0 && q < 1) { const k = home ? 1 - q : q; carton(lerp(hx + 6, across(b.x - L), k), lerp(y - 12, b.y + oy, k) - arch(k) * 26, b.wide); }
}
drives({wait: 13, speed: 76, body: 98, pullsIn: 120, long: 130, draw: amazon});
onto('lawn', boxPile);
gag('amazon', {
  colour: 'orange', title: 'SAME DAY REGRET', about: 'The Amazon van unloads a mountain of boxes at one house, and then takes it all back.',
  hello: 'YOUR PACKAGE IS 1 STOP AWAY.', where: ['road'],
  hint: 'WHAT DID THE NEIGHBORS ORDER NOW?', hinted: {passing: true}, on: () => clock < AMAZON.at + AMAZON.stay, during: 'PLEASE SIGN FOR ALL OF IT.',
  start({n, z}) {
    const park = parkAt(AMAZON, z.x0, ONROAD.turned ? beforeVan(3, W * .3) : beforeVan(124, W * .1), 76, (at, aside) => !aside || roomFor(at + fromNose(108), 329 - aside, 6)); if (!park) return false; AMAZON.stay = 29 + AMAZON.backs;
    play([[n, 'DELIVERY!'], ['thrower', 'ONE...', 1.7], ['thrower', 'TWO...', 3.4], ['thrower', 'UH. MANY.', 5.6], ['kory', 'DID THEY NOT GET A VAN YESTERDAY?', 8.4], ['shopper', 'IT WAS ALL ON SALE!', 12.4], ['thrower', 'DO YOU NEED ANY OF IT?', 14.5], ['shopper', '...NO. TAKE IT BACK.', RETURNS - 1.8], ['thrower', 'SEE YOU TOMORROW.', RETURNS + 5], ['door1', 'OOH! A LIGHTNING DEAL!', RETURNS + 6.8]], park.still - clock);
  },
});
clicks({
  shopper: lines('I ORDERED IT ALL AT 2 AM.', 'SHIPPING WAS FREE! I BASICALLY MADE MONEY.', 'I CAN QUIT ANY TIME I WANT.'),
  thrower: lines('I DO NOT ASK QUESTIONS.', 'THIS IS JUST THE FIRST VAN.', 'IS THERE A BACK DOOR?'),
});
occupies(() => clock < AMAZON.at + AMAZON.stay ? DOORS.findIndex(d => Math.abs(d.x - PILE.x) < 40) : null);
