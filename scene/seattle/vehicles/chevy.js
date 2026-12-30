/* ---------- the garage: up goes the door, and there sits a red 1957 Chevrolet, nose out ---------- */
const shutter = hinge(10), CHEVY = drawing(18, 14, 0, 0, p => {
  const row = (y, x0, x1, m, s) => { for (let x = x0; x <= x1; x++) p.put(x, y, m, s); }, both = (x, y, m, s) => { p.put(x, y, m, s); p.put(17 - x, y, m, s); };
  row(0, 5, 12, WHITE, 7); row(1, 4, 13, WHITE, 5); for (const y of [2, 3]) { row(y, 4, 13, GLASS, 1.6); both(3 + (y < 3), y, WHITE, 7); } p.put(6, 3, SLATE, 6); p.put(7, 2, SLATE, 6);      // white roof, wraparound glass
  row(4, 2, 15, TAIL, 6); row(5, 1, 16, TAIL, 5.4); row(6, 1, 16, TAIL, 4.6); both(6, 4, WHITE, 7); both(6, 5, WHITE, 6); p.put(8, 5, DAFF, 7); p.put(9, 5, DAFF, 7);                  // the two chrome rockets on the bonnet, a gold V
  for (const x of [1, 2, 3]) both(x, 6, WHITE, 6); for (const y of [7, 8]) { both(1, y, WHITE, 6); both(2, y, LAMP, 7); both(3, y, LAMP, 6); row(y, 4, 13, DARK, 1); }                      // hooded headlights
  for (let x = 5; x < 13; x += 2) { p.put(x, 7, DAFF, 5); p.put(x + 1, 8, DAFF, 4); } row(9, 0, 17, WHITE, 7); row(10, 0, 17, WHITE, 5); both(4, 9, DARK, 1); both(4, 10, DARK, 2); both(5, 9, WHITE, 7);   // the wide grille, and a bumper with rubber-tipped bullets
  row(11, 3, 14, DARK, .6); for (const y of [11, 12, 13]) for (const x of [1, 2, 3]) both(x, y, DARK, x === 2 ? 2 : 1); });
// the same car out in the daylight, where there is room for the good parts
const BELAIR = drawing(33, 24, 16, 22, p => {
  const both = (a, b, c, d, m, q) => { p.box(a, c, b, d, m, q); p.box(1 - b, c, 1 - a, d, m, q); };
  both(9, 13, -4, 0, DARK, 1); both(9, 10, -4, 0, WHITE, 6); p.box(-9, -3, 10, -1, DARK, .6);                                                                                 // whitewalls
  p.box(-5, -20, 6, -19, WHITE, 7); p.box(-7, -19, 8, -18, WHITE, 6.4); p.poly([[-7, -18], [7, -18], [9, -13], [-9, -13]], GLASS, 1.8); both(7, 8, -18, -16, WHITE, 7); both(8, 9, -16, -14, WHITE, 7); both(9, 10, -14, -13, WHITE, 6);   // white roof, wraparound windscreen
  p.line(-5, -14, -2, -17, SLATE, 5); p.line(-3, -14, 0, -17, SLATE, 4); p.box(0, -18, 1, -16, DARK, 1); p.box(-1, -16, 1, -14, WHITE, 7); p.box(2, -15, 4, -13, WHITE, 6); p.put(-1, -16, DARK, 1); p.put(3, -15, DARK, 1);                                // fuzzy dice
  p.poly([[-9, -13], [9, -13], [12, -11], [13, -6], [-13, -6], [-12, -11]], TAIL, (x, y) => 6.2 - (y + 13) * .28); p.box(-3, -13, 4, -12, TAIL, 7); p.box(0, -12, 1, -9, TAIL, 4.6);
  both(4, 5, -13, -9, WHITE, 7); both(5, 6, -12, -9, SLATE, 4); both(4, 5, -14, -13, SLATE, 6);                                                                               // the two rockets on the bonnet
  both(8, 13, -13, -12, WHITE, 7); both(12, 14, -12, -7, TAIL, 4.6); both(8, 12, -12, -7, WHITE, 5); both(9, 12, -11, -8, LAMP, 7); both(11, 12, -11, -10, SLATE, 5); both(9, 10, -9, -8, SLATE, 5); both(11, 12, -9, -8, SLATE, 4); both(9, 10, -11, -10, WHITE, 7); both(8, 9, -9, -7, DARK, 2);                                                // headlamps, deep in their hoods
  p.box(-7, -8, 8, -5, DARK, 1); for (let x = -7; x < 8; x++) for (let y = -8; y < -5; y++) if (x + y & 1) p.put(x, y, DAFF, 4.6); p.box(-7, -7, 8, -6, WHITE, 7); both(6, 8, -8, -6, WHITE, 6); both(6, 7, -7, -6, LAMP, 5);                       // gold mesh, a chrome bar across it
  for (const [x, y] of [[0, -9], [1, -10], [2, -11], [3, -12]]) { p.put(x, y, BUTTER, 7); p.put(-x, y, BUTTER, 7); p.put(x, y + 1, TAIL, 2); p.put(-x, y + 1, TAIL, 2); }                                                                          // the gold V
  p.box(-13, -5, 14, -4, WHITE, 7); p.box(-14, -4, 15, -3, WHITE, 5.4); p.box(-13, -3, 14, -2, SLATE, 4); both(4, 7, -6, -3, WHITE, 7); both(5, 6, -5, -4, DARK, 1); p.box(-3, -4, 4, -2, SLATE, 6); p.box(-2, -4, 3, -3, WHITE, 6);                  // the bumper, with its rubber-tipped bullets
});
const GARAGE = {door: 0, out: 0, t: 0}, towards = (v, to, step) => v < to ? Math.min(to, v + step) : Math.max(to, v - step);
let GARAGEHOLE = null; const INSIDE = brush(`           // the door sliding up; behind it the car, and a bare bulb over the workbench
  int was = sprite(AT); if (was == 0) discard; int up = int(K.x), y = AT.y; if (y < 17 - up) { int v = sprite(ivec2(AT.x, y + up)); solid(ink(v > 0 && y + up < 17 ? v : was), 0); return; }
  int row = y - 3 + int(K.y), v = K.z > 0. && row >= 0 && row < 14 ? sprite(ivec2(AT.x, 17 + row)) : 0; if (v > 0) { solid(ink(v), 0); return; }
  float bulb = length(vec2(AT.x - 9, y)); if (bulb < 1.2) { solid(ink(${1 + LAMP * 8 + 7}), 0); return; }
  solid(mix(ink(${1 + WOOD * 8} + (y > 14 ? 1 : clamp(int(floor(4.9 - float(y) * .2 - abs(float(AT.x) - 9.) * .16)), 1, 7))), C, max(0., floor(6. - bulb * .7)) / 16.), 0);`),
  HEADCONE = brush(`vec2 p = vec2(AT) - vec2(9, 4); float l = (1. - length(vec2(p.x / (5. + p.y * .25), p.y / (p.y < 0. ? 4. : 16.)))) * K.x; shine(C, l);`);
function chevyGarage(t, L) {
  spotAt('garage', L, 277, 224, 297, 242); since(shutter, t); const g = GARAGE, a = t - shutter.at, dt = clamp(t - g.t, 0, .2); g.t = t; g.door = towards(g.door, shutter.open || g.out > 0 ? 1 : 0, dt / 1.1); g.out = towards(g.out, shutter.open && !playing(SAWING, t) && !playing(STANDOFF, t) && a > 1.9 && a < shutter.secs - 1.9 ? 1 : 0, dt / 1.6);
  const up = Math.round(smooth(0, 1, g.door) * 17), x0 = 278, y0 = 225; if (!up) return;
  const busy = playing(SAWING, t), on = g.door > .85 && !busy, rev = on && a < 2 ? Math.floor(a * 16) & 1 : 0;
  GARAGEHOLE ||= drawing(18, 31, 0, 0, p => { grid(0, 18, 0, 17, (x, y) => { if (mid.is(x0 + x, y0 + y, BUTTER) || mid.is(x0 + x, y0 + y, GLASS)) p.d[y * 18 + x] = mid.at(x0 + x, y0 + y); }); p.d.set(CHEVY.d, 17 * 18); });   // the door as it is painted, without the shrub in front of it, and below that the car
  INSIDE(x0 - L, y0 + oy, 18, 17, {art: GARAGEHOLE, row: LUT, c: WARMTH, k: [up, rev, g.out || busy ? 0 : 1, 0]});
  const e = smooth(0, 1, g.out), wide = Math.round(lerp(18, 31, e)), k = wide / 31, cx0 = Math.round(lerp(287, 279, e)) - L, foot = Math.round(lerp(241, 248, e)) + oy;
  if (g.out) {                                       // rolling out towards us, and a little bigger all the way
    shade(cx0, foot, wide * .55, 3); lamp(cx0, foot - 12, 48, .9 * e, foot + 3); const hop = g.out < 1 && t * 9 & 1 && e > .1 ? 1 : 0;
    spun(BELAIR, cx0, foot - hop, 0, k, k, NIGHT.level ? LUT.map((c, v) => c && v - 1 >> 3 !== LAMP ? blend(c, DAY.things[v], 5 * NIGHT.level | 0) : c) : LUT);
    zone('garage', cx0 - wide / 2, foot - 21 * k, cx0 + wide / 2, foot);
  }
  if (on) light(cx0, foot - 4, 50, HEADLIGHT, NIGHT.level, foot - 4);   // from its lamps, so not on itself
  if (on) for (const s of [-1, 1]) HEADCONE(cx0 + s * (g.out ? 10.5 * k : 6.5) - 9, foot - (g.out ? 9 * k : 7) - 4, 18, 20, {c: BEAM, k: [4.5 + 5 * NIGHT.level, 0, 0, 0]});
}
const rollOut = swings(shutter, 'VROOM VROOM!', 'RATTLE RATTLE!', 1);   // unless somebody else needs the garage: gags/chopsaw.js
sighting('chevy', {minor: true, title: 'LEGACY HARDWARE', about: 'The garage opens, and there is a red 1957 Chevrolet in it.', clue: 'THAT GARAGE OPENS. KEEP TRYING.', on: () => shutter.open && GARAGE.door > .6 && !playing(SAWING) && !playing(STANDOFF) && visible(zoneOf('garage'))});
