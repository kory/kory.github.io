// after dark every ship is lit: a glow round each lamp, and its reflection trembling on the water. lights: [x, y, colour, how strong]
const WARMTH = pack([255, 206, 120]), PORT = pack([255, 84, 72]), STARBOARD = pack([96, 240, 150]), MASTHEAD = pack([255, 250, 230]);
function shipLights(t, X, y, foot, lights) {
  const n = NIGHT.level; if (!n) return; X = Math.round(X); for (const [u, v, c, strong] of lights) {
    halo(X + u, y + v, 2 + strong, 1 + strong, c, strong * 2 * n, X + u, v); put(X + u, y + v, c, 16 * n | 0);
    for (let j = 0; j < 9; j++) { const sway = Math.round(Math.sin(t * 2.2 + j * 1.3 + u) * (.4 + j * .12)); if (cell(u * 9 + j, t * 3 | 0) > .25) for (let i = 0; i < 2; i++) put(X + u + sway + i, y + foot + j, c, (1 - j / 9) * (4 + strong * 2) * n | 0); }
  }
}
const FERRYLIGHTS = [...[-18, -8, 2, 12].map(u => [u, -9, WARMTH, 2]), [-28, -4, PORT, 1.5], [27, -4, STARBOARD, 1.5], [-18, -19, MASTHEAD, 1.5], [17, -19, MASTHEAD, 1.5]], FREIGHTLIGHTS = [[-28, -17, WARMTH, 2], [-28, -21, MASTHEAD, 1.5], [43, -11, MASTHEAD, 1.5], [-23, -17, STARBOARD, 1.5], [-40, -4, WARMTH, 1.5], [-6, -4, WARMTH, 1.5], [22, -4, WARMTH, 1.5]],
  CARRIERLIGHTS = [...[-48, -36, -24, -12, 0, 32, 48].map(u => [u, -8, WARMTH, 1.5]), [14, -14, WARMTH, 2.5], [18, -14, WARMTH, 2.5], [16, -21, PORT, 2], [-50, -7, STARBOARD, 1.5]];
/* ---------- the ferry: green and white, lit up for the evening crossing ---------- */
const CARDECK = [[-18, 18, -3], [-18, -7, -6], [-4, 5, -6], [8, 18, -6]], FERRYBOAT = drawing(70, 30, 34, 24, p => {   // the kind that runs from West Seattle to Vashon, from photos: the same at both ends
  const G = K.KELLY; p.box(-25, 0, 25, 1, G, .6); p.box(-29, -1, 29, 0, G, 2); p.box(-27, -2, 27, -1, G, 3.2); p.box(-27, -8, 27, -2, K.SNOW, 6.2); p.box(-27, -8, 27, -7, K.SNOW, 7);                                               // green hull, white sides
  for (const d of [-1, 1]) { const at = (a, b, y, m, q) => p.box(d > 0 ? a : -b, y, d > 0 ? b : -a, y + 1, m, q); [[24, 27, -3], [23, 27, -4], [22, 27, -5], [21, 26, -6]].forEach(([a, b, y], k) => at(a, b, y, K.INK, 1 + k * .4)); at(23, 27, -9, G, 3.6);   // where the cars drive on, and the rail above
    at(14, 21, -11, K.SNOW, 6.4); at(14, 21, -12, K.SNOW, 6.8); at(14, 21, -13, K.INK, 2); for (const x of [16, 19]) at(x, x + 1, -13, K.SNOW, 6); at(13, 22, -14, G, 4.8); for (let y = -18; y < -14; y++) at(17, 18, y, K.INK, 2); at(16, 19, -17, K.INK, 3); }   // a pilothouse and a mast at either end
  p.box(-22, -10, 22, -8, K.SNOW, 6.4); p.box(-22, -11, 22, -10, K.SNOW, 7); for (let x = -20; x < 20; x += 3) p.box(x, -9, x + 2, -8, K.GLOW, 7); for (const [a, b, y] of CARDECK) for (let x = a; x < b; x++) if (mod(x - a, 3) < 2) p.put(x, y, K.INK, 2);
  for (const x of [-7, 2]) { p.box(x, -12, x + 5, -11, G, 3.4); p.box(x, -14, x + 5, -12, K.SNOW, 6.4); p.box(x, -15, x + 5, -14, K.INK, 2); p.box(x + 1, -17, x + 2, -15, K.INK, 2); p.put(x + 2, -13, G, 4); }                               // two funnels, green at the foot, black on top
});
// back and forth across the Sound, turning round just out of sight: where it is, and which way it is going
const shuttle = (t, from, way, speed) => { const lo = reach[0] - 50, long = reach[1] + 50 - lo, p = mod((way > 0 ? from - lo : 2 * long - from + lo) + t * speed, 2 * long); return p < long ? [lo + p, 1] : [lo + 2 * long - p, -1]; }, turned = (lights, d) => d > 0 ? lights.map(([u, ...l]) => [-1 - u, ...l]) : lights;
function ferry(t, L, wtop) {
  const [x, d] = shuttle(t, 412, -1, .63), [lift, list] = heave(t), X = x - L, y = wtop + 13 + (Math.sin(t * .4) > .7 ? 1 : 0) - lift; if (!onScreen(X, 40, 64)) return; zoneAt('ferry', X, y, 29, 18, 2); cast(FERRYBOAT, X, y, 1);
  for (let i = 0; i < 22; i++) if (cell(i, t * 3 | 0) > .4) put(X - d * (28 + i), y + (i & 1), ink(FERRY, 6), 8 - i * .3); for (let i = -27; i < 27; i++) if (cell(i + 40, t * 2 | 0) > .55) put(X + i, y + 1, ink(FERRY, 7), 7);
  const n = NIGHT.level; if (n) {                    // the car deck, lit from end to end, and its light on the white hull and the water
    const fx = Math.round(X), hull = DAY.folk[1 + K.SNOW * 8 + 6]; for (const [v, l, wide] of [[-8, 5, 27], [-7, 6, 26], [-6, 6, 20], [-5, 6, 21], [-4, 7, 22], [-3, 8, 23], [-11, 4, 22], [-10, 5, 22], [-9, 5, 22]]) for (let i = -wide; i < wide; i++) put(fx + i, y + v, blend(hull, WARMTH, 5), l * n | 0);
    for (let u = -20; u < 20; u += 3) for (const v of [0, 1]) put(fx + u + v, y - 9, WARMTH, 16 * n | 0); for (const [a, b, v] of CARDECK) for (let u = a; u < b; u++) if (mod(u - a, 3) < 2) put(fx + u, y + v, WARMTH, 15 * n | 0); for (const u of [-26, -25, -24, 23, 24, 25]) for (const v of [-4, -3]) put(fx + u, y + v, WARMTH, 10 * n | 0);
    for (let i = -25; i < 25; i += 3) for (let j = 2; j < 9; j++) if (cell(i + j * 7, t * 3 | 0) > .35) put(fx + i + Math.round(Math.sin(t * 2 + j + i)), y + j, WARMTH, (9 - j) * n | 0);
  }
  shipLights(t, X, y, 2, turned(FERRYLIGHTS, d));
  if (list) { const x0 = Math.round(X) - 31, y0 = y - 27, tall = 33, col = new Uint32Array(tall); for (let u = 0; u < 63; u++) { const px = x0 + u, by = Math.round((u - 31) / 31 * list); if (px < 0 || px >= W || !by) continue; for (let v = 0; v < tall; v++) { const i = (y0 + v) * W + px; col[v] = i >= 0 && i < buf.length ? buf[i] : 0; } for (let v = 0; v < tall; v++) { const c = col[v - by]; if (c) put(px, y0 + v, c); } } }   // heeling over, one column at a time
}
/* ---------- an aircraft carrier on its way to Bremerton: long, low and grey, the tower catching the last sun. Click it and a jet goes up ---------- */
const CARRIER = drawing(112, 28, 54, 22, p => {
  p.poly([[-50, -8], [50, -8], [49, -3], [47, 1], [-43, 1], [-45, -3]], K.GREY, (x, y) => 2.6 - (y + 8) * .22); p.box(-51, -9, 51, -7, K.GREY, 4.4); p.box(-20, -7, 6, -5, K.INK, 3); p.box(20, -7, 40, -5, K.INK, 3); for (const x of [-30, 12, 44]) p.box(x, -5, x + 5, -3, K.INK, 2); p.box(27, -5, 30, -3, K.SNOW, 6); p.box(-43, 0, 47, 1, K.INK, 1.6);
  p.box(12, -15, 21, -9, K.TAN, 5); p.box(13, -17, 19, -15, K.TAN, 6); p.box(13, -14, 20, -13, K.INK, 2); p.line(16, -21, 16, -17, K.GREY, 4); p.box(24, -14, 26, -9, K.TAN, 4.6); p.box(23, -15, 27, -13, K.TAN, 6); for (const x of [30, 35, 40, -2, 4]) { p.box(x, -10, x + 4, -9, K.GREY, 6); p.put(x + 3, -11, K.GREY, 6); }   // the tower and its mast; jets parked along the deck
}), JET = act(6), BURNER = pack([255, 170, 80]);
const carrierX = (t, L) => mod(530 - t * .4 + 300, 1030) - 300 - L, jetX = (a, X) => { const k = clamp(a / 1.1), b = Math.max(0, a - 1.1); return Math.round(X + 6 - k * k * 56 - b * 95 - b * b * 10); }, roaring = a => during(a, 5, .8, 2.4);
casts((t, L) => playing(JET, t) ? [[jetX(t - JET.at, carrierX(t, L)) + 12, [1, .6, .26], roaring(t - JET.at)]] : []);   // the afterburner lights up the whole street
function carrier(t, L, wtop) {
  const X = carrierX(t, L), y = wtop + 8; if (onScreen(X, 56)) { zoneAt('carrier', X, y, 54, 13, 3); zoneAt('carrier', X + 19, y, 10, 23, 0); blit(CARRIER, Math.round(X), y, FAINT); for (let i = -44; i < 64; i++) if (cell(i + 60, 9 + (t * 2 | 0)) > .55) put(X + i, y + 1, ink(FERRY, 7), 6); shipLights(t, X, y, 2, CARRIERLIGHTS); }
  const a = t - JET.at; if (a < 0 || a > 6) return;
  const b = Math.max(0, a - 1.1), k = clamp(a / 1.1), jx = jetX(a, X), jy = y - 11 + Math.min(2, b * 9) * (b < .5 ? 1 : 0) - Math.max(0, b - .25) ** 1.6 * 15, tilt = clamp(b - .25, 0, .9) * .45;
  if (a < 1.4) for (let i = 0; i < 26; i++) { const r = cell(i, 99); put(X + 8 - r * k * 54 + Math.sin(i) * 2, y - 10 - cell(i, 100) * 5 * a, ink(WHITE, 7), (1.4 - a) * 8 | 0); }   // steam off the catapult
  for (let i = 9; i < 34; i++) put(jx + i, jy + i * tilt, ink(WHITE, 7), b ? (1 - i / 34) * 8 | 0 : 0); for (let i = 0; i < 9; i++) { const v = jy + i * tilt; put(jx + i, v, folk(K.GREY, i < 2 ? 6 : 3)); if (i > 2 && i < 7) put(jx + i, v + 1, folk(K.GREY, 1)); if (i > 5) put(jx + i, v - 1, folk(K.GREY, 4)); if (i > 6) put(jx + i, v - 2, folk(K.GREY, 5)); } { const roar = roaring(a), v = Math.round(jy + 9 * tilt), fx = jx + 12, low = roar * clamp(1.15 - (wtop + 4 - v) / 90, .25, 1), bright = lerp(.5, 1, NIGHT.level);
    halo(fx, wtop + 9, 44, 12, BURNER, 6.5 * low * bright, fx, 0); for (let k = 2; k < 30; k++) { const wide = 1.5 + k * .24, shift = Math.sin(k * 1.4 + t * 5) * (.6 + k * .1); for (let u = -wide; u <= wide; u++) if (cell(Math.round(u) + 40, k * 3 + (t * 5 | 0)) > .28 + k * .008) put(fx + u + shift, wtop + k, k < 8 && Math.abs(u) < 1.6 ? WARMTH : BURNER, (1 - k / 31) * (1 - Math.abs(u) / (wide + 2)) * 17 * low * bright | 0); }   // its light on the water, broken up by the ripples
    halo(jx + 11, v, 15, 10, BURNER, (7 + 7 * NIGHT.level) * roar, t * 30 | 0, 0); for (let i = 0; i < 8; i++) put(jx + 10 + i, v + i * tilt * .6, i < 3 ? pack([255, 246, 214]) : BURNER, (16 - i * 2) * roar | 0); }   // the afterburner
  dots(jx, jy + 9 * tilt, [[9, 0], [10, 0]], ink(LAMP, 7)); put(jx + 11, jy + 10 * tilt, ink(TAIL, 7));
}
/* ---------- a container ship, fresh out of the port and stacked to the sky ---------- */
const FREIGHTER = drawing(98, 28, 48, 22, p => {       // heading right, so we see her starboard side. A little shorter than the carrier
  const paint = [K.RED, K.TEAL, K.GOLD, K.DENIM, K.RED, K.MOSS, K.CREAM, K.TEAL, K.DENIM, K.TAN, K.RED, K.GREY], R = seeded(41);
  p.poly([[-44, -5], [37, -5], [40, -7], [46, -7], [42, 1], [-42, 1], [-44, -2]], K.DENIM, (x, y) => 2.8 - (y + 5) * .16 + (x > 38 ? .8 : 0)); p.box(-42, 0, 42, 1, K.RED, 3); p.line(-44, -5, 37, -5, K.SNOW, 5); p.line(40, -7, 45, -7, K.SNOW, 6); p.put(41, -4, K.INK, 1);     // blue hull, red at the waterline, a flared bow and an anchor
  const stack = (x, high) => { for (let j = 0; j < high; j++) { const m = paint[R() * paint.length | 0], y = -7 - j * 2; p.box(x, y, x + 4, y + 1, m, 6); p.box(x, y + 1, x + 4, y + 2, m, 4); } };
  [3, 3].forEach((n, i) => stack(-43 + i * 5, n)); [4, 4, 5, 4, 5, 4, 4, 3, 4, 3, 3].forEach((n, i) => stack(-18 + i * 5, n));                                     // every one of them is somebody's late package
  p.box(-32, -17, -24, -5, K.SNOW, x => x > -26 ? 5 : 6.4); p.box(-34, -18, -22, -16, K.SNOW, 6.6); p.box(-33, -17, -23, -16, K.INK, 2); for (let y = -14; y < -6; y += 2) for (let x = -31; x < -25; x += 2) p.put(x, y, K.INK, 2); p.line(-28, -21, -28, -18, K.GREY, 4);     // the bridge, high enough to see over all that
  p.box(-22, -14, -19, -5, K.CREAM, 5); p.box(-22, -15, -19, -13, K.RED, 4.4); p.line(43, -11, 43, -7, K.GREY, 5);                                             // funnel, and the mast at the bow
});
const FAINT = FLUT.map(c => pack(mix([c & 255, c >> 8 & 255, c >> 16 & 255], rgb(0x7c6c84), .3)));   // colours seen across a mile of evening air
function freighter(t, L, wtop) {                     // slow, enormous, and in no hurry
  const X = (t * .36 + 413) % 1110 - 340 - L, y = wtop + 6 + (Math.sin(t * .32) > .7 ? 1 : 0); if (!onScreen(X, 54)) return; zoneAt('freighter', X, y, 44, 17, 2); blit(FREIGHTER, Math.round(X), y, FAINT);
  const n = NIGHT.level; if (n) for (let v = -14; v < -6; v += 2) for (let u = -31; u < -25; u += 2) if (cell(u + 60, 50 - v) > .3) put(Math.round(X) + u, y + v, WARMTH, 15 * n | 0);
  shipLights(t, X, y, 2, FREIGHTLIGHTS); for (let i = -47; i < 44; i++) if (cell(i + 90, 40 + (t * 2 | 0)) > .5) put(X + i, y + 1 + (i & 1), ink(SIDE, 7), 6); for (let i = 0; i < 9; i++) put(X + 42 + i * .5, y - 1 + i * .25 + (cell(i, t * 3 | 0) > .5 ? 1 : 0), ink(WHITE, 7), 9);   // the bow wave
  stream(t, 7, .22, (q, i) => { halo(X - 21 - q * 11, y - 16 - q * 6, 1 + q * 3, 1 + q * 2, ink(SIDE, 3), 6 * (1 - q)); });
}
hintAt('ferry', 3, `NEVER ${TAP} THE FERRY 3 TIMES.`, {first: 4});
clicks({
  ferry(e) {
    const {n} = e, toot = what => toots(what, z => middle(z) + 3, 1, [-4, 9], 7)(e); if (playing(KRAKEN)) { say('A LITTLE HELP HERE?', n); return; }
    buildUp(n, n, [() => {
      if (sentFor(LINE)) { toot('TOOOT!'); return; } LINE.told = LINE.off = false; summon(LINE); toot('ALL CARS: LINE UP ON THE STREET!'); const who = somebody(); if (who) play([[who, 'UH OH. LOOK AT THE STREET. FERRY LINE!', 2]], 0, 'line');
    }, () => toot('SOMETHING MOVED DOWN THERE.')], () => {
      callOff(); KRAKEN.at = clock; play([[n, 'RELEASE THE KRAKEN!'], ['kory', 'SERVICE ALERT: THE 4:40 IS DELAYED. KRAKEN.', 4.8], ['kraken', 'I JUST WANTED A HUG.', 7], [n, 'NEVER MIND.', 9.9]]);
    });
  },
  freighter(e) { toots('', z => middle(z) - 21, 1, [-9, 3], 5)(e); takeTurns(e.n, ['BWOOOOOOMP!', 'THESE ARE THE ORIGINAL CONTAINERS.', 'IT WORKED ON MY SHIP.', 'YOUR PACKAGE IS IN HERE. SOMEWHERE.', 'NO, WE DO NOT RUN DOCKER. WE ARE THE DOCKER.']); },
});
