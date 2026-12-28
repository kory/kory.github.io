/* ---------- the van's sliding door: click to open, click to close, and it shuts itself if forgotten ---------- */
const slider = {open: false, at: -99}, CABIN = (() => {              // one large teddy, buckled in and ready to go
  const p = new Sprite(19, 21); for (let y = 0; y < 21; y++) for (let x = 0; x < 19; x++) p.put(x, y, K.GREY, 2.6 - y * .05); p.box(0, 0, 19, 1, K.INK, 1); p.box(6, 1, 11, 2, K.GOLD, 7); p.box(0, 19, 19, 21, K.INK, 2.4);
  p.ell(9, 12.4, 5.8, 6.2, K.TEAL, 3.6); p.box(3, 13, 15, 19, K.TEAL, 3.6);                                 // the car seat
  for (const k of [-1, 1]) { p.ell(9 + k * 2.9, 7.3, 1.4, 1.4, K.TAN, 4.6); p.ell(9 + k * 3, 14.4, 1.2, 1.6, K.TAN, 4.2); p.ell(9 + k * 2.5, 17.6, 1.5, 1.4, K.TAN, 5.6); }
  p.ell(9, 15.4, 2.7, 2.7, K.TAN, 4.4); p.ell(9, 16, 1.4, 1.5, K.CREAM, 5); p.ell(9, 9.8, 3.5, 3, K.TAN, 5.4); p.box(8, 10, 10, 12, K.CREAM, 6.2);
  p.put(7, 8, K.INK, 0); p.put(10, 8, K.INK, 0); p.box(8, 10, 10, 11, K.INK, 0); p.box(7, 13, 11, 14, K.RED, 5);   // bow tie
  return p; })();
function slideDoor(t, vx, vy) {
  if (slider.open && t - slider.at > 9) { slider.open = false; slider.at = t; } const k = smooth(0, .8, t - slider.at), o = slider.open ? k : 1 - k; if (o < .01) return;
  const x0 = 33, w = 18, y0 = -26, y1 = -5, s = Math.round(o * 17), at = (a, b) => { const c = a + vanArt.ox, d = b + vanArt.oy; return c >= 0 && c < vanArt.w ? vanArt.d[d * vanArt.w + c] : 0; }, tyre = (a, b) => Math.hypot(a - 63.6, b + 4.1) < 6.8;
  for (let y = y0; y < y1; y++) for (let x = 0; x < Math.min(w, s); x++) { const v = CABIN.d[(y - y0) * CABIN.w + x]; if (v) put(vx + x0 + x, vy + y, FLUT[v]); }
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const v = at(x0 + x, y); if (v && !tyre(x0 + x + s, y)) put(vx + x0 + x + s, vy + y, LUT[v]); } for (let y = y0 + 1; y < y1; y++) { if (!tyre(x0 + s, y)) put(vx + x0 + s, vy + y, ink(DARK, 1)); }
  const glow = pack([255, 206, 130]); for (let y = 0; y < 9; y++) for (let x = -3; x < s + 3; x++) { const l = o * (1 - y / 9) * 6 + bay(x, y) - .6 | 0; if (l > 0) put(vx + x0 + x + y * .4, vy + y, glow, l); }   // light spilling onto the street
}
/* ---------- the truck's tailgate: drops with a bounce, and there's a load of fir from the lumber yard back there ---------- */
const gate = {open: false, at: -99};
function tailgate(t, tx, ty) {
  if (gate.open && t - gate.at > 9) { gate.open = false; gate.at = t; } const a = t - gate.at; let o, roll; if (gate.open) { const k = clamp(a / .45); o = k < 1 ? k * k : 1 - Math.abs(Math.sin((a - .45) * 11)) * .16 * Math.exp(-(a - .45) * 5); roll = smooth(.7, 1.7, a); } else { o = 1 - smooth(.55, 1.15, a); roll = 1 - smooth(0, .5, a); } if (o < .01) return;
  const hx = tx + 81, hy = ty - 11, len = 11, th = (o - 1) * 1.5708, dx = Math.cos(th), dy = Math.sin(th); newShade(); for (let i = 0; i < len * dx; i++) for (let j = 0; j < 3; j++) darken(hx + i + 3, ty + 1 + j, 5);
  for (let i = 0; i <= len * 2; i++) { const u = i / 2, x = hx + dx * u, y = hy + dy * u; put(x, y, ink(GREEN, 6)); put(x - dy, y + dx, ink(GREEN, 4)); put(x - dy * 2, y + dx * 2, ink(GREEN, 2)); } put(hx + dx * len, hy + dy * len, ink(DARK, 3));
  { const ex = hx + dx * len * .6, ey = hy + dy * len * .6, n = 12; for (let i = 0; i <= n; i++) put(lerp(hx - 1, ex, i / n), lerp(hy - 8, ey, i / n), ink(SLATE, 5)); }   // the cable that holds it
  // the load: long fir boards, sliding out one after another, with a red flag on the longest
  [[23, 0], [20, 1], [26, 0], [18, 1], [22, 0]].forEach(([long, dark], k) => {
    const y0 = hy - 2 - k * 2, out = Math.round(long * (gate.open ? smooth(.45 + k * .13, 1.5 + k * .13, a) : 1 - smooth(0, .4 + k * .03, a))); if (out < 1) return;
    for (let i = 0; i < out; i++) { const grain = cell(i + 30 - out >> 2, k + 50) > .7 ? 1 : 0, end = i === out - 1; put(hx + i, y0, ink(BUTTER, end ? 7 : 6 - dark - grain)); put(hx + i, y0 + 1, ink(BUTTER, end ? 4 : 2 - dark)); }
    if (k === 2 && out > 20) { const x = hx + out - 1, y = y0 + 1, w = Math.sin(t * 6) > 0 ? 1 : 0; for (let v = 0; v < 5; v++) for (let u = 0; u < 4; u++) put(x - u + (v > 2 ? w : 0), y + v, ink(TAIL, u ? 5 : 6)); }
  });
}
/* ---------- the garage: up goes the door, and there sits a red 1957 Chevrolet, nose out ---------- */
const shutter = {open: false, at: -99}, CHEVY = (() => {
  const p = new Sprite(18, 14), row = (y, x0, x1, m, s) => { for (let x = x0; x <= x1; x++) p.put(x, y, m, s); }, both = (x, y, m, s) => { p.put(x, y, m, s); p.put(17 - x, y, m, s); };
  row(0, 5, 12, WHITE, 7); row(1, 4, 13, WHITE, 5); for (const y of [2, 3]) { row(y, 4, 13, GLASS, 1.6); both(3 + (y < 3), y, WHITE, 7); } p.put(6, 3, SLATE, 6); p.put(7, 2, SLATE, 6);      // white roof, wraparound glass
  row(4, 2, 15, TAIL, 6); row(5, 1, 16, TAIL, 5.4); row(6, 1, 16, TAIL, 4.6); both(6, 4, WHITE, 7); both(6, 5, WHITE, 6); p.put(8, 5, DAFF, 7); p.put(9, 5, DAFF, 7);                  // the two chrome rockets on the bonnet, a gold V
  for (const x of [1, 2, 3]) both(x, 6, WHITE, 6); for (const y of [7, 8]) { both(1, y, WHITE, 6); both(2, y, LAMP, 7); both(3, y, LAMP, 6); row(y, 4, 13, DARK, 1); }                      // hooded headlights
  for (let x = 5; x < 13; x += 2) { p.put(x, 7, DAFF, 5); p.put(x + 1, 8, DAFF, 4); } row(9, 0, 17, WHITE, 7); row(10, 0, 17, WHITE, 5); both(4, 9, DARK, 1); both(4, 10, DARK, 2); both(5, 9, WHITE, 7);   // the wide grille, and a bumper with rubber-tipped bullets
  row(11, 3, 14, DARK, .6); for (const y of [11, 12, 13]) for (const x of [1, 2, 3]) both(x, y, DARK, x === 2 ? 2 : 1); return p; })();
function chevyGarage(t, L) {
  if (shutter.open && t - shutter.at > 10) { shutter.open = false; shutter.at = t; } spotAt('garage', L, 277, 224, 297, 242);
  const a = t - shutter.at, k = smooth(0, 1.1, a), up = Math.round((shutter.open ? k : 1 - k) * 17), x0 = 278, y0 = 225; if (!up) return;
  const lit = shutter.open && a > 1, rev = lit && a < 2.6 ? Math.floor(a * 16) & 1 : 0, was = [];   // the shrub and leaves in front stay in front
  for (let y = 0; y < 17; y++) for (let x = 0; x < 18; x++) { const v = mid.at(x0 + x, y0 + y), m = v - 1 >> 3; was.push(v && (m === BUTTER || m === GLASS) ? v : 0); }
  for (let y = 0; y < 17; y++) for (let x = 0; x < 18; x++) {
    if (!was[y * 18 + x]) continue; let c; if (y < 17 - up) c = LUT[was[(y + up) * 18 + x] || was[y * 18 + x]];
    else { const v = y - 3 + rev >= 0 && y - 3 + rev < 14 ? CHEVY.d[(y - 3 + rev) * 18 + x] : 0; c = v ? LUT[v] : ink(WOOD, y > 14 ? 1 : clamp(Math.round(4.4 - y * .2 - Math.abs(x - 9) * .16), 1, 7)); }
    put(x0 + x - L, y0 + y + oy, c);
  }
  if (lit) { const warm = pack([255, 226, 160]); for (const s of [280.5, 293.5]) for (let y = -4; y < 16; y++) for (let x = -9; x < 9; x++) { const l = (1 - Math.hypot(x / (5 + y * .25), y < 0 ? y / 4 : y / 16)) * 6 + bay(x, y) - .6 | 0; if (l > 0) put(s + x - L, 234 + y + oy, warm, l); } }
}
/* ---------- the school bus: click it, and down come the windows ---------- */
const BUS = {}, RIDERS = [[K.HONEY, K.RED], [K.INK, K.TEAL], [K.AUBURN, K.PLUM], [K.BLOND, K.PINK], [K.BROWN, K.MOSS], [K.HONEY, K.DENIM], [K.BROWN, K.CREAM]];
const WAVERS = [1, 3, 6];                           // the rest stay behind the glass
function busArt(open, f) {                           // open: how far the windows are down, 0 to 4; f: which way the hands are waving
  const p = new Sprite(114, 46, 4, 42), flat = (x0, y0, x1, y1, m, q) => p.box(x0, y0, x1, y1, m, q);
  p.poly([[17, -34], [20, -37], [101, -37], [104, -34], [104, -6], [17, -6]], K.GOLD, (x, y) => y < -35 ? 7 : 5.4); p.poly([[1, -8], [1, -16], [4, -19], [18, -20], [18, -6], [2, -6]], K.GOLD, (x, y) => y < -17 ? 6.4 : 5); flat(20, -38, 101, -37, K.SNOW, 6);
  flat(0, -8, 105, -5, K.INK, 2); for (const y of [-18, -12]) flat(20, y, 104, y + 1, K.INK, 1.6); flat(1, -15, 3, -9, K.GREY, 3); flat(2, -17, 5, -15, K.SNOW, 7); flat(103, -16, 104, -12, K.RED, 5); flat(8, -14, 16, -13, K.INK, 2);   // bumper, rails, grille, lights
  p.poly([[17, -31], [23, -31], [23, -20], [15, -20]], K.INK, 2.6); p.line(18, -22, 21, -29, K.DENIM, 6); p.ell(20.5, -23.4, 1.8, 2, K.SKINA, 4.6); flat(19, -26, 23, -25, K.DENIM, 3);   // the driver, in a cap
  [...'SCHOOL BUS'].forEach((ch, i) => [...FONT[ch]].forEach((b, k) => b === '1' && p.put(43 + i * 4 + k % 3, -36 + (k / 3 | 0), K.INK, 1)));
  RIDERS.forEach(([hair, top], i) => {
    const down = WAVERS.includes(i) ? open : 0, x = 27 + i * 11, sill = -20, glass = -30 + Math.round(down * 2.2); flat(x - 1, -31, x + 9, sill, K.INK, 1); flat(x, -30, x + 8, sill, K.INK, 2.6);
    const lift = down ? (f + i & 1 ? 1 : 0) : 0, hx = x + 3.4, hy = -24.4 - lift; if (down > 1) flat(x + 1, -22, x + 6, sill, top, 5); p.ell(hx, hy - .8, 2.9, 2.8, hair, down ? 4 : 2.4); p.ell(hx, hy + .4, 2.2, 2.2, K.SKINA, down ? 5.8 : 2.6, 0, .4);
    if (down > 1) { for (const k of [-1, 1]) p.put(hx + k, hy + .4, K.INK, .6); p.put(hx, hy + 2, K.RED, 5); }
    if (glass < sill) { p.line(x, glass, x + 7, glass, K.GREY, 6); if (down < 3) { p.line(x + 5, Math.min(sill - 1, glass + 5), x + 7, glass + 1, K.DENIM, 6); } }
    if (down > 3) { const w = [-1.4, 0, 1.4, 0][f + i & 3]; p.tube(x + 6.4, -20.5, x + 7.4, -25, 1.1, 1, top, 6); p.ell(x + 7.6 + w, -27.4, 1.3, 1.4, K.SKINA, 6.4); }   // a hand out in the breeze
  });
  p.ell(25, -15, 2.6, 2.6, K.RED, 5); p.put(24, -15, K.SNOW, 7); p.put(25, -15, K.SNOW, 7); if (open) flat(f & 1 ? 21 : 98, -39, f & 1 ? 24 : 101, -37, K.RED, 7);   // stop sign, and red lights taking turns
  for (const x of [13, 84]) { p.ell(x, -4.4, 5.4, 5.4, K.INK, .8); p.ell(x, -4.4, 2.6, 2.6, K.GREY, 5); p.put(x, -4.4, K.INK, 2); } return p;
}
function schoolBus(t, x, y, bump, L) {
  const a = ago('schoolbus'), open = a < 7 ? Math.min(smooth(0, .7, a), 1 - smooth(6.3, 7, a)) : 0, down = Math.round(open * 4), f = down ? Math.floor(a * 7) & 3 : 0, k = down * 4 + f, p = BUS[k] || (BUS[k] = busArt(down, f));
  zone('schoolbus', x, y - 38, x + 105, y); throwShade(p, x, y - 2, 1, 317, L, .4); cast(p, x, y + bump, 1);
}
