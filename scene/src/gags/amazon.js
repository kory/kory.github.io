/* ---------- the Amazon van, and somebody who cannot stop ---------- */
const AMAZON = stops(27.6), CARTONS = [], PILE = {x: 194, y: 270}, POUR = 9.6, RETURNS = 18.6, FLIGHT_OF_BOX = .7;
[10, 10, 9, 9, 8, 8, 7, 6, 5, 4, 3].forEach((n, row) => { for (let i = 0; i < n; i++) CARTONS.push({x: PILE.x + (i - (n - 1) / 2) * 7.4 + (cell(i, 310 + row) - .5) * 2, y: PILE.y - row * 6 + (row ? 0 : cell(i, 330) * 2 | 0), wide: 6 + cell(i, 320 + row) * 3 | 0}); });
// when each one leaves the van: a few at first, then a flood; and all of them back again, the top ones first
CARTONS.forEach((b, i) => { const k = i / CARTONS.length; b.out = 1.6 + POUR * Math.sqrt(k) + (i < 3 ? i * .35 : 0); b.back = RETURNS + (1 - k) * 4; });
const parcelVan = portrait(80, 44, p => {              // tall, dark blue grey, with a smile on its side
  p.poly([[1, -8], [1, -17], [5, -21], [12, -32], [16, -35], [76, -35], [77, -33], [77, -8]], NAVY, (x, y) => 4.4 - (y + 20) * .05 + (y < -33 ? 1.4 : 0)); p.poly([[7, -21], [13, -31], [22, -31], [22, -21]], GLASS, 2); p.line(10, -23, 15, -30, GLASS, 6); p.box(24, -33, 25, -9, NAVY, 1.6); p.box(74, -33, 75, -9, NAVY, 1.6); p.box(0, -11, 78, -8, DARK, 2);
  letters('AMAZON', 38, -28, (u, v) => p.put(u, v, WHITE, 7)); for (let i = 0; i < 25; i++) p.put(37 + i, -21 + Math.round(arch(i / 24) * 2.4), DAFF, 6); p.put(61, -22, DAFF, 6); p.put(60, -23, DAFF, 6); p.put(62, -20, DAFF, 6);                 // the smile, pointing at more shopping
  p.box(1, -16, 4, -14, LAMP, 7); p.box(75, -18, 77, -13, TAIL, 5); for (const x of [15, 63]) { p.ell(x, -6, 7, 7, DARK, 1); p.ell(x, -5, 5.6, 5.6, DARK, .6); p.ell(x, -5, 2.8, 2.8, SLATE, 5); }
}), THROWER = {h: 25, top: K.DENIM, leg: K.INK, skin: K.SKINC, hair: K.INK, hat: K.INK, push: 1}, SHOPPER = {top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.BROWN, long: 1};
const carton = (x, y, wide) => { x = Math.round(x - wide / 2); y = Math.round(y); grid(0, wide, -6, 0, (u, v) => put(x + u, y + v, folk(K.TAN, v === -6 ? 6 : u === wide - 1 ? 2 : v === -1 ? 3 : 5))); const mid = wide >> 1; put(x + mid, y - 6, folk(K.CREAM, 5)); put(x + mid, y - 5, folk(K.CREAM, 4)); for (let u = 1; u < wide - 2; u++) put(x + u, y - 3 + (u > 1 && u < wide - 3 ? 1 : 0), folk(K.BROWN, 3)); };   // cardboard, tape, and the same smile
const onLawn = (b, a) => a >= b.out + FLIGHT_OF_BOX && a < b.back;
function boxPile(t, L) {                             // on the neighbour's lawn, up to the roof
  const a = t - AMAZON.at; if (a < 1 || a > AMAZON.stay || !onScreen(PILE.x - L, 50)) return; let top = PILE.y; const X = PILE.x - L;
  const up = during(a - 12.2, RETURNS - 11, .5, 1.4); if (up > 0) { const f = t * 6 & 3; cast(once(SHOPPER.poses ||= {}, f, () => resident(SHOPPER, f, false)), X, Math.round(PILE.y - 68 + oy + (1 - up) * 26 + 13), 1); }   // up to the waist in cardboard
  for (const b of CARTONS) if (onLawn(b, a)) { carton(b.x - L, b.y + oy, b.wide); top = Math.min(top, b.y - 6); }
  if (top < PILE.y) zone('shopper', X - 34, top + oy - (up > 0 ? 14 : 0), X + 34, PILE.y + oy);
}
function amazon(x, y, bump, L) {
  driveBy('amazon', 35, stamp, [76, -16])(parcelVan, x, y, bump, L); const a = clock - AMAZON.at; if (a < .6 || a > AMAZON.stay - 1) return;
  const hx = x + 88, busy = CARTONS.some(b => a > b.out - .1 && a < b.out + .2 || a > b.back + FLIGHT_OF_BOX - .2 && a < b.back + FLIGHT_OF_BOX + .1), p = pose(THROWER, -1, person); place(p, hx, y + 3, 1, 317, L, .4, 6, busy ? clock * 12 & 1 : 0); zoneAt('thrower', hx, y + 3, 6, 26, 1);
  for (const b of CARTONS) for (const [q, home] of [[(a - b.out) / FLIGHT_OF_BOX, 0], [(a - b.back) / FLIGHT_OF_BOX, 1]]) if (q >= 0 && q < 1) { const k = home ? 1 - q : q; carton(lerp(hx + 6, b.x - L, k), lerp(y - 12, b.y + oy, k) - arch(k) * 26, b.wide); }
}
drives({wait: 13, speed: 76, draw: amazon});
hintAt('amazon', 1, 'WHAT DID THE NEIGHBORS ORDER NOW?', {passing: true});
onto('lawn', boxPile);
clicks({
  amazon({n, z}) {
    if (clock < AMAZON.at + AMAZON.stay) { say('PLEASE SIGN FOR ALL OF IT.', n); return; } const wait = pullUp(AMAZON, z.x0, beforeVan(102, W * .1), 76); if (wait === null) return;
    play([[n, 'DELIVERY!'], ['thrower', 'ONE...', 1.7], ['thrower', 'TWO...', 3.4], ['thrower', 'UH. MANY.', 5.6], ['kory', 'DID THEY NOT GET A VAN YESTERDAY?', 8.4], ['shopper', 'IT WAS ALL ON SALE!', 12.4], ['thrower', 'DO YOU NEED ANY OF IT?', 14.5], ['shopper', '...NO. TAKE IT BACK.', RETURNS - 1.8], ['thrower', 'SEE YOU TOMORROW.', RETURNS + 5], ['door1', 'OOH! A LIGHTNING DEAL!', RETURNS + 6.8]], wait);
  },
  shopper: lines('I ORDERED IT ALL AT 2 AM.', 'SHIPPING WAS FREE! I BASICALLY MADE MONEY.', 'I CAN QUIT ANY TIME I WANT.'),
  thrower: lines('I DO NOT ASK QUESTIONS.', 'THIS IS JUST THE FIRST VAN.', 'IS THERE A BACK DOOR?'),
});
