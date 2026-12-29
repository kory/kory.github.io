/* ---------- the van's sliding door: click to open, click to close, and it shuts itself if forgotten ---------- */
const BEAM = pack([255, 226, 160]);                   // headlights
const slider = hinge(13), CABIN = drawing(19, 21, 0, 0, p => {              // the inside of the van, and a car seat for one large teddy
  grid(0, 19, 0, 21, (x, y) => p.put(x, y, K.GREY, 2.6 - y * .05)); p.box(0, 0, 19, 1, K.INK, 1); p.box(6, 1, 11, 2, K.GLOW, 7); p.box(0, 19, 19, 21, K.INK, 2.4);
  p.ell(9, 12.4, 5.8, 6.2, K.TEAL, 3.6); p.box(3, 13, 15, 19, K.TEAL, 3.6);                                 // the car seat
});
// the teddy himself, feet at 0. arms: each -1 down, 0 out, 1 up. legs: 0 standing, 1 and 2 kicking left and right, 3 sitting. view: 0 front, 1 side, 2 back. awake: 0 or 1
const teddy = sheet(23, 25, 11, 21, (p, left, right, legs, view, awake) => {
  const thin = view === 1 ? .62 : 1; for (const k of [-1, 1]) { const kick = legs === (k < 0 ? 1 : 2); if (legs === 3) p.ell(k * 2.5, -1.4, 1.5, 1.4, K.TAN, 5.6); else p.tube(k * 1.7 * thin, -3, k * (kick ? 4.6 : 1.9 * thin), kick ? -2.4 : -.8, 1.4, 1.3, K.TAN, 5); }
  for (const [k, a] of [[-1, left], [1, right]]) p.tube(k * 2.2 * thin, -5.6, k * (a === 0 ? 5.4 : 4) * thin, -5.4 - a * 3.6, 1.2, 1.2, K.TAN, 4.4);
  p.ell(0, -4, 2.8 * thin, 2.9, K.TAN, 4.4); if (!view) p.ell(0, -3.4, 1.5, 1.6, K.CREAM, 5); for (const k of [-1, 1]) p.ell(k * 2.9 * thin, -12, 1.4, 1.4, K.TAN, 4.6); p.ell(0, -9.4, 3.5 * (view === 1 ? .85 : 1), 3, K.TAN, view === 2 ? 4.4 : 5.4);
  if (view === 2) { p.ell(0, -1.8, 1.1, 1.1, K.CREAM, 5); return; } const n = view ? 2 : 0; p.box(n - 1, -9, n + 1, -7, K.CREAM, 6.2); p.box(n - 1, -9, n + 1, -8, K.INK, 0); for (const x of view ? [1] : [-2, 1]) if (awake) p.put(x, -11, K.INK, 0); else p.box(x - 1, -10, x + 1, -9, K.BROWN, 2); p.box(-2, -6, 2, -5, K.RED, 5);   // bow tie
});
const TEDDY = {out: 0, last: 0, said: -99}, ROUTINE = [[1, -1, 1, 0], [-1, 1, 2, 0], [1, -1, 1, 0], [-1, 1, 2, 0], [0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 2], [0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 2], [0, 0, 0, 1], [1, 1, 0, 0], [-1, -1, 0, 0], [1, 1, 0, 0], [-1, -1, 0, 0]];   // kick, kick, a spin, another, and a bit of raising the roof
function teddyTime(t, vx, vy, warm) {                // asleep, awake, a wave, down onto the street, the routine, the big finish, and back to bed
  const T = TEDDY, a = t - slider.at, dt = clamp(t - T.last, 0, .2), open = slider.open; T.last = t; T.out = clamp(T.out + (open && a > 2.5 && a < 10 ? dt : -dt) / .45); const e = T.out, beat = a * 3.6, step = Math.floor(beat), big = a > 8.8 && e === 1;
  if (e === 1 && T.said !== slider.at) { T.said = slider.at; takeTurns('teddy', ['BEAR WITH ME!', 'I TRAINED FOR THIS. 10,000 DANCE VIDEOS.', 'THIS IS UNBEARABLY GOOD!', 'NOBODY HIBERNATES ON MY DANCE FLOOR!']); T.party = 0; }
  const move = big ? [1, 1, 0, 0] : ROUTINE[mod(step, ROUTINE.length)], bounce = big ? Math.abs(Math.sin((a - 8.8) * 5.2)) * 7 : Math.abs(arch(beat)) * 2, sway = big ? 0 : Math.round(Math.sin(beat * Math.PI / 4) * 5);
  const x = Math.round(lerp(42, 42 + sway, e)) + vx, y = Math.round(lerp(-7, 6, e) - arch(e) * 9 - (e === 1 ? bounce : 0)) + vy, wave = open && a > 1.5 && a <= 2.6 || a > 10.5 && a < 11.6, jolt = open && a > 1 && a < 1.25 ? 2 : 0;
  const pose = e === 1 ? [...move, 1] : e > 0 ? [1, 1, 0, 0, 1] : [-1, wave ? t * 6 & 1 : -1, 3, 0, open && a > 1 && a < 12 ? 1 : 0]; if (e === 1) { for (let u = -5; u <= 5; u++) for (let v = -1; v <= 1; v++) if (Math.hypot(u / 5.4, v / 1.5) < 1) put(x + u, vy + 6 + v, DUSK, 7); }
  blit(teddy(...pose), x, y - jolt, warm, e === 1 && move[3] === 1 && step & 2 ? -1 : 1); if (e > 0) zoneAt('teddy', x, y, 6, 15, 1);
  const note = (q, u, v, m) => dots(Math.round(x + u + Math.sin(q * 6 + u) * 2), Math.round(vy - 8 - q * 16 + v), [[0, 0], [1, 0], [1, -1], [1, -2], [1, -3], [2, -3], [2, -2]], warm[1 + m * 8 + 6], (1 - q) * 16 | 0);
  if (e === 1) for (const [k, u, m] of [[0, -13, K.PINK], [.33, 12, K.TEAL], [.66, -9, K.GOLD]]) note((a * .7 + k) % 1, u, 0, m); if (big && !T.party) { T.party = 1; burst(x, vy - 8, 40, (k, r) => ({vx: Math.cos(r) * rnd(12, 40), vy: Math.sin(r) * rnd(10, 30) - 24, g: 60, life: rnd(1.1, 1.9), c: folk([K.PINK, K.GOLD, K.TEAL, K.SNOW][k & 3], 7), s: k & 1 ? 2 : 1})); }
  if (open && a < 1) for (let k = 0; k < 2; k++) { const q = (a * .8 + k * .5) % 1; dots(Math.round(vx + 46 + q * 4), Math.round(vy - 20 - q * 5), [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]], folk(K.SNOW, 7), (1 - q) * 14 | 0); }   // zzz
}
function slideDoor(t, vx, vy) {
  const o = ajar(slider, t, .8); if (o < .01) return;
  const x0 = 33, w = 18, y0 = -26, y1 = -5, s = Math.round(o * 17), at = (a, b) => { const c = a + vanArt.ox, d = b + vanArt.oy; return c >= 0 && c < vanArt.w ? vanArt.d[d * vanArt.w + c] : 0; }, tyre = (a, b) => Math.hypot(a - 63.6, b + 4.1) < 6.8;
  const warm = NIGHT.level ? FLUT.map((c, v) => v ? blend(c, blend(DAY.folk[v], WARMTH, 3), 16 * NIGHT.level | 0) : 0) : FLUT;
  for (let y = y0; y < y1; y++) for (let x = 0; x < Math.min(w, s); x++) { const v = CABIN.d[(y - y0) * CABIN.w + x]; if (v) put(vx + x0 + x, vy + y, warm[v]); }   // the ceiling light is on
  const inside = TEDDY.out < .3; if (inside) teddyTime(t, vx, vy, warm);
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const v = at(x0 + x, y); if (v && !tyre(x0 + x + s, y)) put(vx + x0 + x + s, vy + y, LUT[v]); } for (let y = y0 + 1; y < y1; y++) { if (!tyre(x0 + s, y)) put(vx + x0 + s, vy + y, ink(DARK, 1)); }
  for (let y = 0; y < 9; y++) glow(vx + x0 + y * .4, vy, [-3, s + 2, y, y], pack([255, 206, 130]), () => o * (1 - y / 9) * (6 + 5 * NIGHT.level));   // light spilling onto the street
  if (!inside) teddyTime(t, vx, vy, warm);
}
/* ---------- the truck's tailgate: drops with a bounce, and there's a load of fir from the lumber yard back there ---------- */
const gate = hinge(9), BEDLIGHT = pack([255, 248, 226]);
function tailgate(t, tx, ty) {
  const a = since(gate, t); let o; if (gate.open) { const k = clamp(a / .45); o = k < 1 ? k * k : 1 - Math.abs(Math.sin((a - .45) * 11)) * .16 * Math.exp(-(a - .45) * 5); } else { o = 1 - smooth(.55, 1.15, a); } if (o < .01) return;
  const hx = tx + 81, hy = ty - 11, len = 11, th = (o - 1) * TURN / 4, dx = Math.cos(th), dy = Math.sin(th); newShade(); for (let i = 0; i < len * dx; i++) for (let j = 0; j < 3; j++) darken(hx + i + 3, ty + 1 + j, 5);
  const on = Math.min(1, o * 1.5), glare = on * lerp(.3, 1, NIGHT.level), lit = (m, q) => { const c = ink(m, q); return NIGHT.level ? blend(c, blend(DAY.things[1 + m * 8 + clamp(Math.round(q), 0, 7)], BEDLIGHT, 2), 15 * on * NIGHT.level | 0) : c; };   // the bed light: a lamp on the back of the cab that comes on with the tailgate
  halo(hx + 13, ty + 2, 30, 6, BEDLIGHT, 7 * glare); halo(tx + 67, ty - 23, 22, 9, BEDLIGHT, 8 * glare); halo(hx + 5, hy - 5, 20, 13, BEDLIGHT, 6 * glare); halo(tx + 51, ty - 27, 9, 7, BEDLIGHT, 13 * glare); grid(tx + 50, tx + 52, ty - 28, ty - 26, (x, y) => put(x, y, BEDLIGHT, 16 * on | 0)); for (let x = tx + 53; x < tx + 80; x++) put(x, ty - 23, BEDLIGHT, (11 - (x - tx - 53) * .2) * glare | 0);
  for (let i = 0; i <= len * 2; i++) { const u = i / 2, x = hx + dx * u, y = hy + dy * u; put(x, y, lit(GREEN, 6)); put(x - dy, y + dx, lit(GREEN, 4)); put(x - dy * 2, y + dx * 2, ink(GREEN, 2)); } put(hx + dx * len, hy + dy * len, ink(DARK, 3));
  { const ex = hx + dx * len * .6, ey = hy + dy * len * .6; along(hx - 1, hy - 8, ex, ey, 12, (x, y) => put(x, y, ink(SLATE, 5))); }   // the cable that holds it
  // the load: long fir boards, sliding out one after another, with a red flag on the longest
  [[23, 0], [20, 1], [26, 0], [18, 1], [22, 0]].forEach(([long, dark], k) => {
    const y0 = hy - 2 - k * 2, out = Math.round(long * (gate.open ? smooth(.45 + k * .13, 1.5 + k * .13, a) : 1 - smooth(0, .4 + k * .03, a))); if (out < 1) return;
    for (let i = 0; i < out; i++) { const grain = cell(i + 30 - out >> 2, k + 50) > .7 ? 1 : 0, end = i === out - 1; put(hx + i, y0, lit(BUTTER, end ? 7 : 6 - dark - grain)); put(hx + i, y0 + 1, lit(BUTTER, end ? 4 : 2 - dark)); }
    if (k === 2 && out > 20) { const x = hx + out - 1, y = y0 + 1, w = Math.sin(t * 6) > 0 ? 1 : 0; for (let v = 0; v < 5; v++) for (let u = 0; u < 4; u++) put(x - u + (v > 2 ? w : 0), y + v, lit(TAIL, u ? 5 : 6)); }
  });
}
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
function chevyGarage(t, L) {
  spotAt('garage', L, 277, 224, 297, 242); since(shutter, t); const g = GARAGE, a = t - shutter.at, dt = clamp(t - g.t, 0, .2); g.t = t; g.door = towards(g.door, shutter.open || g.out > 0 ? 1 : 0, dt / 1.1); g.out = towards(g.out, shutter.open && a > 1.9 && a < shutter.secs - 1.9 ? 1 : 0, dt / 1.6);
  const up = Math.round(smooth(0, 1, g.door) * 17), x0 = 278, y0 = 225; if (!up) return;
  const on = g.door > .85, rev = on && a < 2 ? Math.floor(a * 16) & 1 : 0, was = [];   // the shrub and leaves in front stay in front
  grid(x0, x0 + 18, y0, y0 + 17, (x, y) => was.push(mid.is(x, y, BUTTER) || mid.is(x, y, GLASS) ? mid.at(x, y) : 0));
  grid(0, 18, 0, 17, (x, y) => {
    if (!was[y * 18 + x]) return; let c; if (y < 17 - up) c = LUT[was[(y + up) * 18 + x] || was[y * 18 + x]];
    else { const v = !g.out && y - 3 + rev >= 0 && y - 3 + rev < 14 ? CHEVY.d[(y - 3 + rev) * 18 + x] : 0, bulb = Math.hypot(x - 9, y); c = v ? LUT[v] : bulb < 1.2 ? ink(LAMP, 7) : blend(ink(WOOD, y > 14 ? 1 : clamp(Math.round(4.4 - y * .2 - Math.abs(x - 9) * .16), 1, 7)), WARMTH, Math.max(0, 6 - bulb * .7) | 0); }   // a bare bulb over the workbench
    put(x0 + x - L, y0 + y + oy, c);
  });
  const e = smooth(0, 1, g.out), wide = Math.round(lerp(18, 31, e)), k = wide / 31, cx0 = Math.round(lerp(287, 279, e)) - L, foot = Math.round(lerp(241, 248, e)) + oy;
  if (g.out) {                                       // rolling out towards us, and a little bigger all the way
    for (let y = -2; y < 3; y++) for (let x = -wide * .55; x < wide * .55; x++) if (Math.hypot(x / (wide * .55), y / 3) < 1) put(cx0 + x, foot + y, DUSK, 7); pool(mid, cx0 + L, foot - oy + 9, 30, 11, 0, 13 * e, L); const hop = g.out < 1 && t * 9 & 1 && e > .1 ? 1 : 0;
    for (let y = -Math.ceil(21 * k); y < 1; y++) for (let x = -(wide >> 1); x <= wide >> 1; x++) { const v = BELAIR.at(Math.round(x / k), Math.min(0, Math.round(y / k))); if (v) put(cx0 + x, foot + y - hop, NIGHT.level && v - 1 >> 3 !== LAMP ? blend(LUT[v], DAY.things[v], 5 * NIGHT.level | 0) : LUT[v]); }
    zone('garage', cx0 - wide / 2, foot - 21 * k, cx0 + wide / 2, foot);
  }
  if (on) for (const s of [-1, 1]) glow(cx0 + s * (g.out ? 10.5 * k : 6.5), foot - (g.out ? 9 * k : 7), [-9, 8, -4, 15], BEAM, (x, y) => (1 - Math.hypot(x / (5 + y * .25), y < 0 ? y / 4 : y / 16)) * (4.5 + 5 * NIGHT.level));
}
/* ---------- the school bus: click it, and down come the windows ---------- */
const RIDERS = [[K.HONEY, K.RED], [K.INK, K.TEAL], [K.AUBURN, K.PLUM], [K.BLOND, K.PINK], [K.BROWN, K.MOSS], [K.HONEY, K.DENIM], [K.BROWN, K.CREAM]];
const WAVERS = [1, 3, 6];                           // the rest stay behind the glass
const busArt = sheet(114, 46, 4, 42, (p, open, f) => {                           // open: how far the windows are down, 0 to 4; f: which way the hands are waving
  p.poly([[17, -34], [20, -37], [101, -37], [104, -34], [104, -6], [17, -6]], K.GOLD, (x, y) => y < -35 ? 7 : 5.4); p.poly([[1, -8], [1, -16], [4, -19], [18, -20], [18, -6], [2, -6]], K.GOLD, (x, y) => y < -17 ? 6.4 : 5); p.box(20, -38, 101, -37, K.SNOW, 6);
  p.box(0, -8, 105, -5, K.INK, 2); for (const y of [-18, -12]) p.box(20, y, 104, y + 1, K.INK, 1.6); p.box(1, -15, 3, -9, K.GREY, 3); p.box(2, -17, 5, -15, K.GLOW, 7); p.box(103, -16, 104, -12, K.RED, 5); p.box(8, -14, 16, -13, K.INK, 2);   // bumper, rails, grille, lights
  p.poly([[17, -31], [23, -31], [23, -20], [15, -20]], K.INK, 2.6); p.line(18, -22, 21, -29, K.DENIM, 6); p.ell(20.5, -23.4, 1.8, 2, K.SKINA, 4.6); p.box(19, -26, 23, -25, K.DENIM, 3);   // the driver, in a cap
  letters('SCHOOL BUS', 43, -36, (x, y) => p.put(x, y, K.INK, 1));
  RIDERS.forEach(([hair, top], i) => {
    const down = WAVERS.includes(i) ? open : 0, x = 27 + i * 11, sill = -20, glass = -30 + Math.round(down * 2.2); p.box(x - 1, -31, x + 9, sill, K.INK, 1); p.box(x, -30, x + 8, sill, K.INK, 2.6);
    const lift = down ? (f + i & 1 ? 1 : 0) : 0, hx = x + 3.4, hy = -24.4 - lift; if (down > 1) p.box(x + 1, -22, x + 6, sill, top, 5); p.ell(hx, hy - .8, 2.9, 2.8, hair, down ? 4 : 2.4); p.ell(hx, hy + .4, 2.2, 2.2, K.SKINA, down ? 5.8 : 2.6, 0, .4);
    if (down > 1) { eyes(p, [hx - 1, hx + 1], hy + .4); p.put(hx, hy + 2, K.RED, 5); }
    if (glass < sill) { p.line(x, glass, x + 7, glass, K.GREY, 6); if (down < 3) { p.line(x + 5, Math.min(sill - 1, glass + 5), x + 7, glass + 1, K.DENIM, 6); } }
    if (down > 3) { const w = [-1.4, 0, 1.4, 0][f + i & 3]; p.tube(x + 6.4, -20.5, x + 7.4, -25, 1.1, 1, top, 6); p.ell(x + 7.6 + w, -27.4, 1.3, 1.4, K.SKINA, 6.4); }   // a hand out in the breeze
  });
  p.ell(25, -15, 2.6, 2.6, K.RED, 5); p.put(24, -15, K.SNOW, 7); p.put(25, -15, K.SNOW, 7); if (open) p.box(f & 1 ? 21 : 98, -39, f & 1 ? 24 : 101, -37, K.RED, 7);   // stop sign, and red lights taking turns
  tyres(p, [13, 84], -4.4, 5.4, null, [2.6, K.GREY, 5], [K.INK, 2], .8);
});
const pupils = (...at) => driveBy('schoolbus', 38, cast, [103, -14])(...at);
function schoolBus(x, y, bump, L) {
  const a = ago('schoolbus'), open = during(a, 7, .7), down = Math.round(open * 4), f = down ? Math.floor(a * 7) & 3 : 0, p = busArt(down, f);
  pupils(p, x, y, bump, L);
}
/* ---------- the ice cream truck: click it and it pulls over, and the vendor waves you a cone ---------- */
const TREAT = stops(4.8), vendor = sheet(22, 20, 11, 15, (p, glad, f) => {   // a cheerful face, a paper hat, a white apron over a pink shirt
  p.box(-3, -1, 4, 3, K.PINK, 5); p.box(-1, -1, 2, 3, K.SNOW, 6); p.ell(.5, -4, 2.9, 2.8, K.SKINA, 5.8, 0, .4); p.box(-2, -8, 3, -6, K.SNOW, 7); p.box(-2, -7, 3, -6, K.PINK, 5);
  eyes(p, [-1, 1], -5, f === 3); p.box(0, -3, 2, -2, K.RED, 4.6); for (const x of [-3, 3]) { p.put(x, -6, K.BROWN, 4); p.put(x, -5, K.BROWN, 3.4); } if (!glad) return;
  const w = f === 1 ? 1 : 0; p.tube(-2, 1, -5, 2 - w, 1, .9, K.PINK, 5.6); for (const [y, a, b] of [[-1, -8, -4], [0, -7, -5], [1, -7, -5]]) p.box(a, y - w, b, y + 1 - w, K.TAN, y ? 5.6 : 4.4);   // a short cone
  p.ell(-6, -3.4 - w, 2.8, 2.6, K.PINK, 6); p.put(-7, -5 - w, K.SNOW, 7); p.put(-6, -5 - w, K.SNOW, 7); p.put(-5, -3 - w, K.RED, 5); p.put(-7, -3 - w, K.GOLD, 7); p.put(-6, 2 - w, K.SKINA, 6); p.put(-5, 2 - w, K.SKINA, 6); });
function serve(x, y) {
  const a = ago('car9'), glad = a > .5 && a < 4.4, f = glad ? Math.floor(a * 4) & 1 : clock % 3.9 < .15 ? 3 : 0; cast(vendor(glad, f), x + 38, y - 17, 1); if (a > 4.5) return;
  for (let i = 0; i < 3; i++) { const q = a / 2.4 - i * .4; if (q < 0 || q > 1) continue; const u = x + 14 - i * 4 + Math.sin(q * 6 + i) * 3, v = y - 32 - q * 20, shade = ink([DAFF, WHITE, BLOOM][i], 7), l = Math.min(16, (1 - q) * 22 | 0); for (let j = 0; j < 5; j++) put(u + 2, v - j, shade, l); dots(u, v, [[0, 0], [1, 0], [0, 1], [1, 1], [3, -4]], shade, l); }   // the jingle
}
/* ---------- in the driveway: something in stainless steel. Click it, and up go the doors ---------- */
const GULLWING = hinge(9), delorean = sheet(88, 60, 38, 54, (leaning, open, f) => {   // nose toward us. open: how far the doors are up, 0 to 6; f: the flicker inside
  const p = new Sprite(76, 60, 38, 54), on = open > 2; p.box(-22, -6, -14, 1, K.INK, 1); p.box(14, -6, 22, 1, K.INK, 1);
  p.box(-10, -36, 10, -32, K.INK, 1.6); for (const x of [-7, -2, 3]) p.box(x, -35, x + 4, -33, on ? K.TEAL : K.GREY, on ? 7 - f : 3);                                                                       // louvres and coils behind
  p.poly([[-13, -26], [13, -26], [11, -33], [-11, -33]], K.GREY, 6.6); p.poly([[-18, -19], [18, -19], [13, -28], [-13, -28]], K.INK, 2); if (on) { p.poly([[-14, -20], [14, -20], [11, -26], [-11, -26]], K.TEAL, 3 + f * 1.4); p.line(0, -21, 0, -23, K.SNOW, 7); p.line(0, -23, -3, -26, K.SNOW, 7); p.line(0, -23, 3, -26, K.SNOW, 7); } else { p.line(-10, -21, -6, -26, K.DENIM, 6); p.line(-7, -21, -3, -26, K.DENIM, 5); }   // the flux capacitor, naturally
  p.poly([[-22, -10], [22, -10], [18, -20], [-18, -20]], K.GREY, (x, y) => 6.6 - (y + 20) * .07); p.line(-12, -19, -15, -11, K.GREY, 3.4); p.line(12, -19, 15, -11, K.GREY, 3.4); p.line(-18, -20, 18, -20, K.INK, 2); p.box(-25, -22, -20, -19, K.INK, 2); p.box(20, -22, 25, -19, K.INK, 2);
  p.box(-23, -11, 23, -3, K.GREY, 4); p.box(-23, -11, 23, -10, K.SNOW, 7); p.box(-13, -9, 13, -5, K.INK, 1); for (let x = -12; x < 13; x += 3) p.line(x, -9, x, -6, K.GREY, 2); for (const s of [-1, 1]) for (const x of [15, 19]) p.box(s < 0 ? -x - 3 : x, -9, s < 0 ? -x : x + 3, -6, K.SNOW, on ? 7 : 5.4); p.box(-23, -4, 23, -2, K.INK, 2);
  for (const s of [-1, 1]) { const a = lerp(1.05, -1.02, open / 6), u = (r, w) => [s * (12 + Math.cos(a) * r - Math.sin(a) * w), -30 + Math.sin(a) * r + Math.cos(a) * w]; if (open) { p.poly([u(0, -1.5), u(17, -2), u(19, 1.5), u(0, 2)], K.GREY, 6); p.poly([u(3, -.8), u(10, -1), u(10, 1), u(3, 1)], K.INK, 2); p.line(...u(0, 2.4), ...u(18, 2), K.GREY, 3.4); } }   // the doors
  grid(-38, 38, -54, 6, (x, y) => { const i = leaning.index(x + Math.round(Math.max(0, -11 - y) * .27), y); if (i >= 0) leaning.d[i] = p.at(x, y); });   // everything behind the bumper leans the way the driveway does
});
function driveway(t, L) {
  const X = 79 - L, Y = 407 + oy; if (!onScreen(X, 50)) return; const open = Math.round(ajar(GULLWING, t, 1.3, 1, .1) * 6), f = open > 2 ? t * 9 & 1 : 0, p = delorean(open, f);
  zoneAt('delorean', X + 3, Y, 26, open ? 46 : 36, 1); throwShade(p, X, Y - 1, 1, 380, L, .3); const n = NIGHT.level, on = n * clamp((open - 1) / 3), blue = pack([110, 220, 255]); if (on) { pool(near, 77, 419, 44, 17, 0, 14 * on, L); shineOn(X, Y + 6, 46, 26, .55); }
  cast(p, X, Y, 1); if (n) {                         // the blue glow of something that isn't entirely a car; headlamps and amber markers only while the doors are up
    for (const s of [-1, 1]) { for (const x of [15, 19]) grid(s < 0 ? X - x - 3 : X + x, s < 0 ? X - x : X + x + 3, Y - 9, Y - 6, (u, v) => put(u, v, BEAM, 16 * on | 0)); halo(X + s * 18.5, Y - 7, 17, 12, BEAM, 10 * on); put(X + s * 23, Y - 6, BURNER, 16 * on | 0); for (let i = 0; i < 9; i++) put(X + s * 23 + (i * .27 | 0), Y - 10 - i, blue, (11 + Math.sin(t * 1.6 + i * .7) * 4) * n | 0); }
    halo(X + 6, Y - 31, 26, 13, blue, (6 + Math.sin(t * 1.6)) * n); for (let u = -20; u < 21; u++) put(X + u, Y - 1, blue, (9 + Math.sin(t * 1.6 + u * .3) * 4) * n | 0);
  }
  if (open > 2) halo(X + 4, Y - 24, 30, 16, pack([120, 240, 255]), 5 + f * 2);
}
/* ---------- at the kerb, and driving by ---------- */
const truckArt = drawing(92, 42, 4, 36, p => { truck(p, 82, GREEN); });
const vanArt = drawing(88, 40, 4, 34, p => { odyssey(p, 79); });
const bikeArt = drawing(20, 14, 9, 12, p => { for (const x of [-4, 4]) { p.ell(x, -3, 3, 3, DARK, 2); p.ell(x, -3, 1.4, 1.4, WHITE, 5); } p.line(-4, -4, 0, -7, WHITE, 6); p.line(0, -7, 4, -4, WHITE, 6); p.line(-4, -4, -3, -9, WHITE, 6); p.line(-5, -9, -2, -9, TAIL, 6); p.box(1, -9, 4, -8, DARK, 3); });
const carArt = portrait(58, 30, p => mini(p, 57, TAIL, true)), homeArt = portrait(72, 48, p => iceCream(p, 70));
// parked cars have their lights off: the lamps are drawn as plain glass
const parkedInks = (inks = LUT) => { const out = inks.slice(); for (let s = 0; s < 8; s++) out[1 + LAMP * 8 + s] = LUT[1 + SLATE * 8 + Math.max(0, s - 1)]; return out; };
// at the kerb on our side; what each one does when clicked is in clicks.js
const PARKED = [{id: 5, art: carArt, x: 546, y: 344, w: 57, h: 21, turned: true}, {id: 6, art: vanArt, x: 203, y: 343, w: 79, h: 27, moves: slideDoor}, {id: 7, art: truckArt, x: 398, y: 343, w: 82, h: 30, moves: tailgate}];
const shuffled = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; } return list; };
const COMMUTERS = shuffled([portrait(92, 40, p => classicFord(p, 86)), portrait(72, 32, p => wagon(p, 70, SAGE)), portrait(60, 32, p => beetle(p, 58, BLUE)), portrait(72, 32, p => wagon(p, 70, CLAY)), portrait(58, 30, p => mini(p, 56, SLATE)), portrait(60, 32, p => beetle(p, 58, DAFF)), portrait(72, 32, p => wagon(p, 70, NAVY, true)), portrait(58, 30, p => mini(p, 56, TULIP, true))]);
// everything on the road is drawn by this: where to click it, its shadow, the thing itself, and its tail lights. tail: where the light is, if it can't be found on the drawing
const driveBy = (name, tall, lay = stamp, tail) => (art, x, y, bump, L) => { zone(name, x, y - tall, x + art.w - 12, y); throwShade(art, x, y - 2, 1, y - oy, L, .4); lay(art, x, y + bump, 1); tailLights(x, y + bump, tail || tailOf(art)); }, neighbour = driveBy('car10', 22), iceTruck = driveBy('car9', 34), rescue = driveBy('firetruck', 42, cast, [191, -13]), beat = driveBy('police', 36, cast, [77, -17]), clinic = driveBy('ambulance', 36, cast, [88, -16]);
/* ---------- the garbage truck: click it and it pulls over, two bins come running, the collector tips them in, and the blade sweeps it all away ---------- */
const DUMP = stops(12), garbageArt = sheet(150, 66, 6, 56, (p, f, full, blade) => {      // one of Seattle's own rear loaders, from a photo. full: how much is in the hopper, 0 to 2. blade: where the sweeping blade is, 0 to 8
  const G = K.KELLY, on = f; p.box(4, -9, 104, -6, K.INK, 1.6); p.box(30, -17, 106, -6, K.INK, 1.2);
  p.box(20, -35, 22, -9, K.INK, 2); p.box(22, -33, 28, -12, K.INK, 1); p.ell(25, -22, 2.6, 2.6, K.GREY, 3); p.box(23, -31, 24, -26, K.GREY, 4); p.box(26, -17, 28, -13, K.SNOW, 5); p.box(19, -12, 36, -9, K.INK, 1);                               // the works, out in the open behind the cab
  p.poly([[23, -36], [23, -41], [25, -43], [35, -43], [35, -26], [29, -26], [29, -36]], G, 4); for (const [x, y] of [[26, -40], [31, -40], [31, -34], [31, -29]]) p.box(x, y, x + 2, y + 1, K.INK, 1);
  p.poly([[0, -8], [0, -19], [3, -28], [5, -30], [18, -30], [19, -28], [19, -8]], K.SNOW, (x, y) => y < -28 ? 7 : 6.2 + (y + 20) * -.05); p.poly([[1, -19], [3.4, -27], [5, -27], [3.6, -19]], K.INK, 2); p.box(6, -27, 14, -19, K.INK, 2); p.box(16, -27, 18, -19, K.INK, 3); p.line(4, -28, 4, -9, K.GREY, 5); p.line(15, -28, 15, -9, K.GREY, 5);
  p.ell(11, -23, 2.3, 2.5, K.SKINA, 5.8); p.box(8, -26, 13, -24, K.GOLD, 6); eyes(p, [9, 11], -23); p.box(8, -21, 14, -19, K.MOSS, 7); p.box(5, -26, 6, -20, K.INK, 1); p.box(7, -16, 10, -14, G, 6); p.box(10, -16, 13, -14, K.GOLD, 6); p.box(12, -12, 14, -11, K.GREY, 3);                               // the driver, in lime
  p.box(-2, -9, 5, -5, K.INK, 2.4); p.box(-1, -13, 1, -10, K.GLOW, 7); p.box(6, -8, 14, -7, K.GREY, 6); p.box(6, -6, 14, -5, K.GREY, 5); p.box(7, -32, 11, -30, K.GOLD, on ? 7 : 4);
  p.poly([[36, -16], [36, -42], [87, -42], [100, -20], [100, -16]], G, (x, y) => 4.2 + (y < -40 ? 1.2 : 0) - (y + 30) * .02); p.box(36, -45, 79, -42, G, 5.6); p.box(36, -42, 79, -41, G, 2); p.line(36, -42, 36, -17, G, 1.6); p.poly([[84, -42], [88, -42], [101, -20], [97, -20]], G, 2.4); p.line(79, -44, 88, -45, K.GREY, 5);
  p.box(39, -36, 45, -20, G, 2); for (let y = -35; y < -21; y += 3) p.box(40, y, 44, y + 1, K.INK, 1);
  const lime = (x, h, w = 1) => p.box(x, -20 - h, x + w, -20, K.MOSS, 7); p.box(48, -20, 95, -19, K.MOSS, 7); lime(53, 15); p.box(51, -33, 56, -32, K.MOSS, 7); p.box(52, -34, 55, -33, K.MOSS, 6); p.put(53, -36, K.MOSS, 7); p.put(52, -21, K.MOSS, 7); p.put(54, -21, K.MOSS, 7); [[58, 4], [61, 11], [64, 7], [67, 14], [70, 9], [73, 12], [76, 6], [79, 9], [82, 5], [85, 7], [88, 3], [91, 4]].forEach(([x, h]) => lime(x, h, 2));   // the skyline, needle and all
  for (let x = 37; x < 99; x++) p.box(x, -18, x + 1, -16, (x - 37) % 8 < 4 ? K.RED : K.SNOW, 6);
  for (let k = 0; k < 4; k++) { p.box(34, -14 + k * 2.4, 70, -13 + k * 2.4, K.SNOW, 6); p.box(34, -13 + k * 2.4, 70, -12 + k * 2.4, K.GREY, 2.4); } p.box(43, -14, 44, -4, K.GREY, 2);                                                                     // fuel tanks along the side
  p.poly([[87, -43], [97, -43], [107, -41], [115, -35], [120, -28], [122, -20], [101, -20]], G, 3.4); for (const [a, b, c, d] of [[88, -43, 98, -43], [98, -43, 108, -41], [108, -41, 116, -34], [116, -34, 122, -21]]) p.line(a, b, c, d, G, 6.6, 2);
  for (const [a, b, c, d] of [[91, -36, 103, -26], [95, -25, 104, -37]]) p.line(a, b, c, d, G, 5.6); for (let k = 0; k < 5; k++) p.box(93 + k * 1.6, -38 + k * 2.6, 95 + k * 1.6, -36 + k * 2.6, k & 1 ? K.SNOW : K.RED, 6); p.poly([[98, -24], [102, -28], [103, -26], [100, -22]], K.RED, 5);
  p.poly([[101, -21], [122, -21], [122, -16], [115, -8], [109, -8]], K.GOLD, (x, y) => 5.6 + (y < -19 ? 1 : 0) - (x + y & 7 ? 0 : 1.4)); p.line(106, -17, 113, -10, K.TAN, 3); p.line(112, -19, 118, -13, K.TAN, 3); p.box(119, -20, 122, -17, K.RED, on ? 7 : 5);   // the yellow tail
  p.poly([[106, -38], [113, -34], [118, -28], [121, -20], [105, -20], [103, -28]], K.INK, 1.2); { const [tx, ty] = blade < 3 ? [lerp(110, 120, blade / 3), lerp(-29, -22, blade / 3)] : [lerp(120, 105, (blade - 3) / 5), -21];                      // the open hopper, what's in it, and the blade that comes down behind it and drags it in
    [[106, 3, K.SNOW], [111, 2.6, K.GREY], [116, 2.8, K.TEAL], [108, 2.8, K.SNOW], [113, 3, K.TAN], [117, 2.2, K.SNOW]].slice(0, full * 3).forEach(([x, q, m], k) => { const at = blade > 3 ? Math.min(x, tx - 2) : x; if (at > 103) p.ell(at, -21 - (k > 2 ? 3 : 0), q, q * .8, m, 5.4, .3, 1); });
    p.line(108, -36, tx, ty, K.GREY, 5, 2); p.line(tx - 2, ty, tx + 1, ty, K.SNOW, 6, 2); p.line(105, -35, (108 + tx) / 2, (ty - 36) / 2, K.SNOW, 6); }
  p.box(106, -9, 108, -5, K.INK, 2); p.box(106, -7, 131, -6, K.GREY, 5); p.box(106, -6, 131, -5, K.INK, 2); p.line(122, -21, 122, -31, K.GOLD, 6);                                                                                // a step to ride on, and a rail to hold
  p.poly([[14, -7], [16, -12], [21, -14], [26, -12], [29, -7]], K.INK, 2.6); tyres(p, [22, 79, 95], -5.2, 6.2, null, [3.4, K.GREY, 6], [K.INK, 1.6]); for (const x of [22, 79, 95]) p.ell(x, -5.2, 1.4, 1.4, K.INK, 2);
}), hauler = driveBy('garbage', 45, cast, [120, -19]);
// a wheeled bin, hung from its lip. k: how far it has been tipped, 0 to 12. lid: how wide it hangs open
const wheelie = sheet(56, 56, 24, 34, (p, m, k, lid) => {
  const a = k / 12 * 2.35, q = (r, w) => [Math.sin(a) * r + Math.cos(a) * w, Math.cos(a) * r - Math.sin(a) * w]; p.poly([q(0, 0), q(0, 11), q(15, 9.4), q(15, 1.4)], m, (x, y) => 4.4 - (x * Math.cos(a) - y * Math.sin(a)) * .16); for (const w of [3, 6]) p.line(...q(4, w), ...q(12, w), m, 2.4);
  p.poly([q(-1, -1), q(-1, 12), q(1, 12), q(1, -1)], m, 6.4); p.ell(...q(15, 8.4), 2.2, 2.2, K.INK, 2); p.ell(...q(15, 8.4), .8, .8, K.GREY, 5); const [hx, hy] = q(-1, 11), b = lerp(Math.atan2(q(-1, 0)[1] - hy, q(-1, 0)[0] - hx), k > 5 ? Math.PI * .62 : -Math.PI * .7, lid / 3); p.line(hx, hy, hx + Math.cos(b) * 12, hy + Math.sin(b) * 12, m, 7, 2);
});
// the collector: a lime vest with silver stripes. step: 0 standing, 1 to 4 walking. arm: 0 down, 1 holding on to something, 2 up
const crew = sheet(26, 34, 12, 31, (p, step, arm) => {
  const s = step ? Math.sin(step / 4 * TURN) * 4 : 0; for (const d of [-1, 1]) { p.tube(d * .8, -11, d * 1.2 + d * s, -1, 1.8, 1.5, K.INK, d < 0 ? 2 : 3); p.box(d * 1.2 + d * s - 1, -1, d * 1.2 + d * s + 3, 1, K.BROWN, 3); }
  p.box(-3, -21, 4, -10, K.MOSS, (x) => 7 - (x < -1 ? 1 : 0)); p.box(-3, -14, 4, -13, K.SNOW, 7); p.box(-1, -21, 0, -10, K.SNOW, 6); p.box(2, -21, 3, -10, K.SNOW, 7); const [hx, hy] = [[2 - s * .5, -11], [8, -16], [6, -28]][arm]; p.tube(0, -19, hx, hy, 1.5, 1.2, K.TEAL, 3); p.ell(hx, hy, 1.5, 1.5, K.GOLD, 5);
  p.ell(1, -25, 3.2, 3.4, K.SKINC, 5.6); p.box(-2, -30, 5, -27, K.GOLD, 6.4); p.box(4, -28, 7, -27, K.GOLD, 5); p.box(-2, -27, -1, -24, K.BROWN, 3); eyes(p, [2, 4], -25);
});
const BINS = [{m: K.DENIM, park: 148, push: 2.1, hook: 2.7, home: 5}, {m: K.KELLY, park: 170, push: 6, hook: 6.8, home: 9.1}], tipped = (a, b) => Math.min(smooth(b.hook, b.hook + .8, a), 1 - smooth(b.hook + 1.6, b.hook + 2.2, a));
const LITTER = [[K.SNOW, 7], [K.SNOW, 6], [K.GREY, 5], [K.TEAL, 6], [K.PINK, 6], [K.GOLD, 6]];
function collect(a, x, y, t, real, edge) {                       // everything that happens behind the truck, a seconds after it stops
  // the bins keep to the spot where the truck comes to rest, even while it is still rolling up or already leaving. They come out from behind the white van, and go back there
  const slowing = clamp(real / BRAKE), rest = x - (real < BRAKE ? 64 * (BRAKE / 2 - real + BRAKE * (slowing ** 3 - slowing ** 4 / 2)) : 0), from = Math.max(-.4, DUMP.called - DUMP.at); if (real >= BRAKE && real < DUMP.stay - BRAKE) DUMP.x = x; const spot = real >= DUMP.stay - BRAKE ? DUMP.x : rest;
  if (real > from && real < 14) for (const b of BINS) {
    if (real > b.home + 2.6) continue; const tip = tipped(a, b), shaking = a > b.hook + .75 && a < b.hook + 1.55, u = real < b.push ? lerp(edge - spot, b.park, settle(clamp((real - from) / (1.7 - from)))) : a < b.home && a > 0 ? lerp(b.park, 124, smooth(b.push, b.hook - .05, a)) : lerp(124, edge - spot, clamp((real - b.home) / 2.6) ** 1.5);
    const rolling = real < 1.6 || real > b.push && real < b.hook || real > b.home, k = clamp(Math.round(tip * 12) + (shaking && t * 14 & 1 ? -1 : 0), 0, 12), bx = spot + u - tip * 3, by = y - 15 - tip * 9 - (rolling && t * 12 & 1 ? 1 : 0);
    if (tip) along(x + 114, y - 13, bx, by, 14, (i, j) => { put(i, j, folk(K.GOLD, 6)); put(i, j + 1, folk(K.GOLD, 3)); }); else throwShade(wheelie(b.m, 0, 0), bx, y + 1, 1, 317, 0, .3, 4); cast(wheelie(b.m, k, tip > .55 ? shaking && t * 11 & 1 ? 2 : 3 : tip > .3 ? 1 : 0), bx, by, 1);
    for (let i = 0; i < 34; i++) { const q = (a - b.hook - .62 - cell(i, 280) * .75) / .38; if (q < 0 || q > 1) continue; const [m, l] = LITTER[i % 6], px = bx - 3 - cell(i, 281) * 5 - q * (3 + cell(i, 282) * 5), py = by - 4 + q * q * 13 - cell(i, 283) * 3, big = i % 5 === 0 ? 3 : i & 1 ? 2 : 1; grid(0, big, 0, big, (v, w) => put(px + v, py + w, folk(m, clamp(l - w, 0, 7)))); }   // bags, papers, somebody's side project
  }
  // hop down, fetch one, fetch the other, pull the lever, hop back on
  const legs = [[0, 127], [.5, 127], [.9, 138], [1.95, 163], [2.1, 163], [2.7, 139], [4.9, 139], [5.9, 185], [6, 185], [6.8, 139], [9, 139], [9.3, 134], [10.9, 134], [11.3, 127], [99, 127]], {k, from: [, u0], to: [, u1]} = legAt(legs, a), u = lerp(u0, u1, k);
  const off = a > .5 && a < 11.3, walking = u0 !== u1, hop = a > .5 && a < .9 ? arch((a - .5) / .4) * 5 + 7 * (1 - (a - .5) / .4) : a > 10.9 && a < 11.3 ? arch((a - 10.9) / .4) * 5 + 7 * (a - 10.9) / .4 : off ? 0 : 7, face = walking && u1 > u0 && a > .9 ? 1 : -1;
  const holding = !off || BINS.some(b => a > b.push && a < b.hook + .2 || a > b.hook + 1.8 && a < b.home) || a > 9.3 && a < 9.9, art = crew(walking && !(hop > 0) ? 1 + (Math.floor(t * 9) & 3) : 0, holding ? 1 : a > 9.9 && a < 10.8 ? 2 : 0); if (off && !hop) throwShade(art, x + u, y + 1, face, 317, 0, .3, 4); cast(art, x + u, y - hop, face);
}
function garbageTruck(x, y, bump, L) {
  const a = clock - DUMP.at, busy = a >= 0 && a < DUMP.stay, sweep = busy ? clamp((a - 9.5) / 1.3) : 0, blade = Math.round((sweep < .8 ? sweep / .8 : (1 - sweep) / .2) * 8), full = !busy || sweep >= .8 ? 0 : a > BINS[1].hook + 1.1 ? 2 : a > BINS[0].hook + 1.1 ? 1 : 0, shudder = sweep > 0 && sweep < 1 && clock * 16 & 1 ? 1 : 0;
  hauler(garbageArt(busy ? clock * 5 & 1 : 0, full, blade), x, y, bump - shudder, L); if (sweep > 0 && sweep < 1) stream(clock, 12, .9, (q, i) => { halo(x + 21 + q * 9 + cell(i, 285) * 3, y - 37 - q * 17, 2 + q * 4, 2 + q * 3, folk(K.GREY, 3), 6 * (1 - q)); }, 284);   // the engine working for it
  const van = PARKED[1].x + 44 - L; collect(busy ? a : 0, x, y + bump, clock, a, van > x + 150 && van < W ? van : W + 40);
}
const carZone = (id, x, y, w, h) => { const n = 'car' + id, a = ago(n); zone(n, x, y - h, x + w, y); if (a < 1.1 && (a * 6 | 0) % 2 === 0) { glow(x + 2, y - h * .5, [-13, 3, -5, 5], pack([255, 240, 170]), (i, j) => (1 - Math.hypot(i / 13, j / 5)) * 13 + .6, x, 8); put(x + w - 2, y - h * .55, ink(TAIL, 7)); put(x + w - 2, y - h * .55 + 1, ink(TAIL, 7)); } };
drives({wait: 13, speed: 72, art: homeArt, draw(x, y, bump, L) { iceTruck(homeArt, x, y, bump, L); serve(x, y + bump); }});
drives({wait: 20, speed: 46, draw: schoolBus, daytime: true});
drives({wait: 14, speed: 64, draw: garbageTruck, long: 150});
hintAt('garbage', 1, 'GOT ANY OLD CODE TO DUMP?', {passing: true});
hintAt('delorean', 1, 'NICE CAR. WHAT DO THE DOORS DO?');
hintAt('garage', 1, 'WONDER WHAT IS IN THAT GARAGE.');
clicks({
  garage: swings(shutter, 'VROOM VROOM!', 'RATTLE RATTLE!', 1),
  car6: swings(slider, 'BEEP BEEP!', 'CLUNK!'),
  car7: swings(gate, 'TIMBER!', 'CLUNK!'),
  delorean({n}) { if (flip(GULLWING)) takeTurns(n, ["WHERE WE'RE GOING, WE DON'T NEED ROADMAPS.", '1.21 GIGAFLOPS!', 'GREAT SCOTT! IT SHIPPED ON TIME.'], .8); else say('VWOOOP!', n); },
  car: lines('BEEP!'),
  car0: lines('MEEP MEEP!'),
  car1: lines('HONK HONK!'),
  car2: lines('AROOOGA!'),
  car5: lines('BEEP BEEP!'),
  bike: lines('DING DING!'),
  car9({n, z, cx}) { hail(TREAT); takeTurns(n, ['ICE CREAM!', 'TODAY ONLY: FROZEN WEIGHTS!', 'NO FINE TUNING. THESE WEIGHTS ARE FROZEN.', 'ONE SCOOP OR THREE?', 'BRAIN FREEZE IS JUST A COLD START.']); spray(cx, z.y0, 16, [-22, 22], [-36, -16], paints(6, TULIP, DAFF, WHITE, SLATE), {g: 50, s: 2}); },
  garbage({n, z}) {
    if (clock < DUMP.at) { say('STILL LOOKING FOR PARKING.', n); return; }
    const wait = pullUp(DUMP, z.x0, beforeVan(178, W - 190), 64); if (wait !== null) DUMP.called = clock; if (wait > 2) say('LOOKING FOR PARKING. THIS IS SEATTLE.', n);   // it drives on to the gap before the white van, where you can see what happens
    takeTurns(n, ['GARBAGE COLLECTION DAY! BRING OUT YOUR CODE!', 'YOU WROTE THIS BY HAND? AWW. IN IT GOES.', 'SIX MONTHS OF YOUR WORK? CLAUDE REDID IT AT LUNCH.', 'DO NOT CRY. CLAUDE KEPT ONE OF YOUR COMMENTS.', 'GARBAGE IN, CLAUDE OUT.', 'ONE MAN\'S TRASH IS CLAUDE\'S CONTEXT WINDOW.', 'YOUR CLEVER ONE-LINER? CLAUDE CALLED IT "A GOOD START".', 'I USED TO COME WEEKLY. NOW I COME EVERY COMMIT.', 'CAREFUL, THAT BAG IS YOUR ENTIRE 2023.', 'CLAUDE SAYS YOU\'RE ABSOLUTELY RIGHT. THEN IT CALLED ME.', 'RELAX. NEXT WEEK I HAUL AWAY WHAT CLAUDE WROTE.'], .5 + (wait > 2 ? wait + .6 : 0));
  },
});
