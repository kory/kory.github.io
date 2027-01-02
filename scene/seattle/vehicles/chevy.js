/* ---------- the garage: up goes the door, and there sits a red 1957 Chevrolet, nose out ---------- */
// a long box that turns on the spot, seen from the side: one of its flanks gets shorter while its front gets wider, and then the other way round. front: a drawing of that. mid: where it stands, a: how far round it is, 0 to half a turn; was: it faced right to begin with. Gives how wide it is now: [from, to]
function turningBox(art, front, mid, y, a, was, inks) {
  const [left, right] = inked(art), long = right - left + 1, cos = Math.cos(a), sin = Math.sin(a), nose = (was ? 1 : -1) * cos;
  const side = Math.sign(nose) || 1, out = (front.w / 2 - 5) * sin; // they overlap a little: a nose is never quite flat
  const from = mid - Math.abs(nose) * long / 2 - out, to = mid + Math.abs(nose) * long / 2 + out;
  shade(mid, y, (to - from) / 2, 2);
  if (Math.abs(nose) > .03) {
    spun(readable(art, -side), mid - side * out + nose * (long / 2 - art.ox + left), y, 0, -nose, 1, inks);
  }
  if (sin > .06) spun(front, mid + nose * long / 2, y, 0, sin, 1, inks);
  return [from, to];
}
const GARAGEBULB = fixture({light: [48, .9]}), CABLIGHT = fixture({power: POWER.ENGINE, light: [48, .9]});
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
// and from the side: a two-door hardtop, heading left. Hoods over the headlights, a white roof, a wedge of bright metal along the back, and the fins
const BELAIRSIDE = portrait(84, 30, p => {
  const L = 76, h = 23, car = chassis(p, L, h), {X, Y} = car;
  car.poly([[.02, .2], [.004, .32], [.004, .5], [.0, .62], [.03, .69], [.14, .72], [.34, .75], [.8, .75], [.88, .78], [.985, .88], [1, .86], [.985, .66], [.985, .42], [1, .32], [.985, .2], [.9, .16], [.1, .16]], TAIL, (a, b) => { const v = -b / h; return v > .7 ? 6.4 : v > .6 ? 5.4 : v > .36 ? 4.6 : 3; });
  car.poly([[.35, .74], [.4, .92], [.72, .93], [.77, .86], [.8, .74]], GLASS, (a, b) => Math.abs((a + b * .6) / L - .32) < .016 || Math.abs((a + b * .6) / L - .55) < .012 ? 5 : 2); car.poly([[.385, .9], [.425, .985], [.5, 1.03], [.64, 1.03], [.72, .98], [.765, .88], [.73, .9], [.69, .935], [.42, .93]], WHITE, (a, b) => b < Y(.98) ? 7 : 5.6);
  car.line(.35, .74, .395, .93, WHITE, 6.6); car.line(.43, .76, .43, .92, WHITE, 5); car.line(.575, .76, .575, .92, SLATE, 5); car.line(.35, .745, .81, .745, WHITE, 7);                                                                                    // no post between the windows
  car.line(.012, .575, .5, .53, WHITE, 7); car.poly([[.5, .55], [.6, .55], [.975, .72], [.975, .4], [.62, .42]], SLATE, (a, b) => 5.8 + (Math.round(a) & 1) * .9); car.line(.5, .54, .97, .72, WHITE, 7); car.line(.56, .42, .97, .4, WHITE, 7);          // the wedge
  for (const q of [.355, .64]) car.line(q, .72, q, .24, TAIL, 2); car.dash(.585, .64, 3, .64, WHITE, 7); p.box(X(.12), Y(.77), X(.19), Y(.74), WHITE, 6.6);                                                                                        // one long door, its handle, and a rocket on the bonnet
  p.box(0, Y(.68), 4, Y(.48), WHITE, 6.6); p.box(0, Y(.62), 2, Y(.52), LAMP, 7); p.box(-1, Y(.4), 8, Y(.26), WHITE, 6.8); p.box(-1, Y(.3), 8, Y(.26), SLATE, 4); p.put(0, Y(.44), DARK, 1);                                                            // lamp, hood, bumper
  p.box(X(.965), Y(.8), X(1), Y(.62), TAIL, 5); p.box(X(.975), Y(.62), X(1), Y(.55), WHITE, 7); p.box(X(.92), Y(.38), X(1.012), Y(.24), WHITE, 6.6); p.box(X(.92), Y(.28), X(1.012), Y(.24), SLATE, 4); car.line(.28, .2, .7, .2, DARK, 1);
  for (const q of [.19, .795]) { car.ell(q, .26, h * .3, h * .27, DARK, 1.4); p.ell(X(q), Y(.16) + .6, h * .235, h * .235, DARK, .6); p.ell(X(q), Y(.16) + .6, h * .175, h * .175, WHITE, 7, 0, .2); p.ell(X(q), Y(.16) + .6, h * .11, h * .11, SLATE, 6); p.put(X(q), Y(.16), WHITE, 7); }   // whitewalls
});
const GARAGE = {door: 0, out: 0, t: 0, away: false, home: 0}, towards = (v, to, step) => v < to ? Math.min(to, v + step) : Math.max(to, v - step);
let GARAGEHOLE = null; const INSIDE = brush(`           // the door sliding up; behind it the car, and a bare bulb over the workbench
  int was = sprite(AT); if (was == 0) discard; int up = int(K.x), y = AT.y; if (y < 17 - up) { int v = sprite(ivec2(AT.x, y + up)); solid(ink(v > 0 && y + up < 17 ? v : was), 0); return; }
  int row = y - 3 + int(K.y), v = K.z > 0. && row >= 0 && row < 14 ? sprite(ivec2(AT.x, 17 + row)) : 0; if (v > 0) { solid(ink(v), 0); return; }
  float bulb = length(vec2(AT.x - 9, y)); if (bulb < 1.2) { solid(ink(${dye(LAMP, 7)}), 0); return; }
  solid(mix(ink(${dye(WOOD)} + (y > 14 ? 1 : clamp(int(floor(4.9 - float(y) * .2 - abs(float(AT.x) - 9.) * .16)), 1, 7))), C, max(0., floor(6. - bulb * .7)) / 16.), 0);`),
  HEADCONE = brush(`vec2 p = vec2(AT) - vec2(9, 4); float l = (1. - length(vec2(p.x / (5. + p.y * .25), p.y / (p.y < 0. ? 4. : 16.)))) * K.x; shine(C, l);`);
function chevyGarage(t, L) {
  spotAt('garage', L, 277, 224, 297, 242); since(shutter, t); const g = GARAGE, a = t - shutter.at, dt = clamp(t - g.t, 0, .2); g.t = t; g.door = towards(g.door, shutter.open || g.out > 0 ? 1 : 0, dt / 1.1); g.out = towards(g.out, !g.away && shutter.open && !playing(SAWING, t) && !playing(STANDOFF, t) && a > 1.9 && a < shutter.secs - 1.9 ? 1 : 0, dt / 1.6);
  const up = Math.round(smooth(0, 1, g.door) * 17), x0 = 278, y0 = 225; if (!up) return;
  const gone = g.away || t >= SPIN.at; if (gone) g.out = 0; const busy = playing(SAWING, t), on = g.door > .85 && !busy && !gone, rev = on && a < 2 ? Math.floor(a * 16) & 1 : 0;
  GARAGEHOLE ||= drawing(18, 31, 0, 0, p => { grid(0, 18, 0, 17, (x, y) => { if (mid.is(x0 + x, y0 + y, BUTTER) || mid.is(x0 + x, y0 + y, GLASS)) p.d[y * 18 + x] = mid.at(x0 + x, y0 + y); }); p.d.set(CHEVY.d, 17 * 18); });   // the door as it is painted, without the shrub in front of it, and below that the car
  INSIDE(x0 - L, y0 + oy, 18, 17, {art: GARAGEHOLE, row: LUT, c: WARMTH, k: [up, rev, g.out || busy || gone ? 0 : 1, 0]});
  const e = smooth(0, 1, g.out), wide = Math.round(lerp(18, 31, e)), k = wide / 31, cx0 = Math.round(lerp(287, driveMiddle(248), e)) - L, foot = Math.round(lerp(241, 248, e)) + oy;
  if (g.out) {                                       // rolling out towards us, and a little bigger all the way
    shade(cx0, foot, wide * .55, 3); GARAGEBULB.shine(cx0, foot - 12, foot + 3, {much: e}); const hop = g.out < 1 && t * 9 & 1 && e > .1 ? 1 : 0;
    spun(BELAIR, cx0, foot - hop, 0, k, k, litInks(5 * NIGHT.level));
    zone('garage', cx0 - wide / 2, foot - 21 * k, cx0 + wide / 2, foot);
  }
  if (on) light(cx0, foot - 4, 50, HEADLIGHT, NIGHT.level, foot - 4);   // from its lamps, so not on itself
  if (on) for (const s of [-1, 1]) HEADCONE(cx0 + s * (g.out ? 10.5 * k : 6.5) - 9, foot - (g.out ? 9 * k : 7) - 4, 18, 20, {c: BEAM, k: [4.5 + 5 * NIGHT.level, 0, 0, 0]});
}
/* and sometimes it goes for a drive: down the driveway, round onto the street, and off. It is back before anybody asks. at: when it sets off. d: which way */
const GARAGEBOX = [250, 236, 305, 290], CRUISE_ = closure(), SPIN = {at: Infinity, d: -1, asked: false}, ROLLDOWN = 2.6, ROUNDS = 1.5, CURB = Math.round(driveMiddle(KERBROW));
const goesCruising = () => {
  const s = SPIN; Object.assign(s, {asked: true, at: Infinity, waits: 7, d: Math.random() < .5 ? -1 : 1}); shutter.secs = 200; const from = shutter.at + 4.4;
  acting(['road', GARAGEBOX], () => {
    close(CRUISE_, 22, () => { s.at = Math.max(clock + .2, from); const u = s.at - clock; play([['garage', 'NO AIRBAGS. NO UPDATES. NO PROBLEM.', .2], ['belair', 'VROOOOOOM!', u + ROLLDOWN + ROUNDS + .3], ['kory', nextLine(['LEGACY HARDWARE. STILL SHIPS.', '1957. ZERO BREAKING CHANGES.', 'THAT IS WHAT I CALL AN END OF LIFE PRODUCT.'], 'belair'), u + ROLLDOWN + ROUNDS + 2.8]]); }, ['road', GARAGEBOX]);
  }, 'seattle/vehicles/chevy');
};
onto('road', (t, L) => {
  const s = SPIN, g = GARAGE, dt = tick(s, t); if (s.asked && t - s.at > .5 && t - s.at < .9 && s.waits > 0 && (somebodyAt(CURB - 30, CURB + 30, 298) || outNow.all.some(o => o.y > 288 && o.y < 306 && Math.abs(o.x - CURB) < 32))) { s.at += dt; s.waits -= dt; }   // it stops before the sidewalk while somebody is there
  const u = t - s.at; if (g.away && t > g.home && !g.door) g.away = false; if (!s.asked || u < 0) return;
  const lane = SCENE.road.y + (s.d > 0 ? SCENE.road.nearer : 0), v = u - ROLLDOWN - ROUNDS, inks = NIGHT.lamps > .1 ? LUT : lampless();
  if (u < ROLLDOWN) {                                // down to the street, slowly, and whoever is on the sidewalk lets it pass
    const q = smooth(0, 1, u / ROLLDOWN), down = lerp(248, lane, q), x = Math.round(driveMiddle(down)) - L, y = Math.round(down) + oy, k = lerp(1, 1.08, q); rollsBy(CURB - 20, CURB + 20, y - oy + NARROW);
    worthSeeing(y, () => groundedAt(y, () => { shade(x, y, 17 * k, 3); spun(BELAIR, x, y - (t * 9 & 1 && q < .95 ? 1 : 0), 0, k, k, inks); }), true); if (NIGHT.lamps) { CABLIGHT.shine(x, y - 12, y + 3); for (const e of [-1, 1]) sheen(x + e * 10, y - 9, 6, 6, BEAM, 9 * NIGHT.lamps); } zone('belair', x - 17, y - 22, x + 17, y); return;
  }
  const y = lane + oy, [left, right] = inked(BELAIRSIDE), long = right - left + 1;
  if (v < 0) { worthSeeing(y, () => groundedAt(y, () => { const [a, b] = turningBox(BELAIRSIDE, BELAIR, CURB - L, y, TURN / 4 * (1 + smooth(0, 1, (u - ROLLDOWN) / ROUNDS)), s.d < 0, inks); zone('belair', a, y - 22, b, y); }), true); return; }
  const far = v < 1.8 ? 32 * v * v : 32 * 1.8 * 1.8 + 115 * (v - 1.8), x = Math.round(CURB - L - long / 2 + s.d * far); if (v > .8 && shutter.open) shutter.secs = t - shutter.at;
  if (x < -long - 40 || x > W + 60) { Object.assign(s, {asked: false, at: Infinity}); Object.assign(g, {away: true, home: t + rnd(30, 55)}); if (isGuest(CRUISE_)) nextUp(roadTime(clock)); return; }
  worthSeeing(y, () => facing(s.d > 0, x, long, () => groundedAt(y, () => driveBy('belair', 24)(BELAIRSIDE, x + BELAIRSIDE.ox - left - 0, y, Math.sin(t * 11) > .8 ? 1 : 0, L))), true);
}, 1);
// a click on the garage that is nothing more: the door goes up, or down again
const garageDoor = e => {
  if (SPIN.asked) return say('VROOM VROOM!', e.n); if (GARAGE.away && !shutter.open) { shutter.secs = 5; flip(shutter); say('IT IS STILL OUT CRUISING.', e.n); return; }
  const opens = !shutter.open; shutter.secs = 10; rollOut(e); if (opens && !GARAGE.away && !raining(clock) && !engaged(['road', GARAGEBOX])) goesCruising();
};
const rollOut = swings(shutter, 'VROOM VROOM!', 'RATTLE RATTLE!', 1);   // unless somebody else needs the garage: gags/chopsaw.js
sighting('chevy', {minor: true, title: 'LEGACY HARDWARE', about: 'The garage opens, and there is a red 1957 Chevrolet in it.', clue: 'THAT GARAGE OPENS. KEEP TRYING.', on: () => shutter.open && !GARAGE.away && GARAGE.door > .6 && !playing(SAWING) && !playing(STANDOFF) && visible(zoneOf('garage'))});
sighting('cruise', {minor: true, colour: 'red', title: 'DEPLOYED ON A FRIDAY', about: 'The 1957 Chevrolet rolls out of the garage and drives off.', clue: `${TAP} THE GARAGE WHEN THE STREET IS EMPTY.`, on: () => SPIN.asked && clock > SPIN.at + ROLLDOWN});
clicks({belair: lines('VROOOOM!', '283 CUBIC INCHES. ZERO PARAMETERS.', 'IT HAS FINS. YOUR CAR DOES NOT.')});
