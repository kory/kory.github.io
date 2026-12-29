/* ---------- very rarely, visitors: they borrow a bunny, have a look, and put it back ---------- */
const UFO = act(11, {every: 210}), abduction = t => { const a = t - UFO.at; return a < 0 || a > 11 ? 0 : during(a - 2.2, 6.6, 1.8, 1.6); };   // how far up the beam the bunny is
function saucer(x, y, t, tilt = 0) {
  const n = NIGHT.level, shell = (m, q) => { const i = 1 + m * 8 + q; return n ? blend(FLUT[i], DAY.folk[i], 14 * n | 0) : FLUT[i]; }; if (n) { halo(x, y - 1, 34, 20, PLASMA, 7 * n); halo(x, y + 5, 20, 9, PLASMA, 9 * n); }   // it brings its own light
  const row = (v, w, m, q) => { for (let u = -w; u <= w; u++) put(x + u, y + v + u / 14 * tilt, shell(m, clamp(Math.round(q - u / w * 1.6), 0, 7))); }; for (const [v, w] of [[-6, 2], [-5, 4], [-4, 5], [-3, 5]]) row(v, w, K.TEAL, 5); for (const [v, w, q] of [[-2, 9, 6], [-1, 12, 5], [0, 14, 4], [1, 12, 3], [2, 8, 2]]) row(v, w, K.GREY, q); for (let i = -2; i < 3; i++) { const v = y + i * 5 / 14 * tilt, c = DAY.folk[1 + [K.RED, K.GOLD, K.TEAL][mod(i + (t * 6 | 0), 3)] * 8 + 7]; put(x + i * 5, v, c); if (n) halo(x + i * 5, v + 1, 4, 3, c, 5 * n); }
}
function ufo(t, L) {
  onCue(UFO, t); const a = t - UFO.at; if (a < 0 || a > 11) return; const o = BUNNIES[1], here = smooth(0, 1.8, a), gone = smooth(9.4, 11, a), x = o.now - L + (1 - here) * 260 - gone * 420 + Math.sin(a * 2) * 2, y = o.y + oy - 62 - (1 - here) * 60 - gone * 130 + Math.sin(a * 3) * 1.5, beam = during(a - 1.8, 7.4, .5);
  if (beam > 0) for (let v = 5; v < 62; v++) { const w = 4 + v * .16; for (let u = -w; u <= w; u++) if (bay(x + u | 0, y + v + t * 30 | 0) < .55) put(x + u, y + v, NIGHT.level > .4 ? PLASMA : folk(K.TEAL, 7), (7 + 3 * NIGHT.level) * beam | 0); } if (beam > 0 && NIGHT.level) halo(x, y + 62, 40, 13, PLASMA, 9 * beam * NIGHT.level);
  const hurt = t - BATTLE.rescue; bunnyRescue(t, x, y); saucer(x, y, t, hurt > 1.5 && hurt < 6 ? Math.sin(t * 14) * 4 : 0); zoneAt('ufo', x, y, 14, 8, 5);
}
onto('pavement', ufo, 1);
clicks({
  ufo: lines('WE COME IN PEACE. AND FOR YOUR GPUS.', 'JUST TAKING A SAMPLE.', 'TAKE US TO YOUR DATACENTER.'),
});
