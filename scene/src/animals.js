/* ---------- the best dog on the street: curly cream coat, apricot ears, a tail like a plume ---------- */
const ROUTE = [[0, 384, 398], [3.4, 384, 398], [4.8, 455, 392], [9.8, 455, 392], [10.8, 428, 399], [11.8, 482, 397], [13, 384, 398], [15.2, 384, 398], [18.2, 204, 400], [19, 236, 399], [19.8, 194, 399], [22.4, 194, 399], [26, 384, 398]], petting = t => t % 26 > 5.05 && t % 26 < 9.6;   // when, where: naps between zoomies
const pup = sheet(40, 32, 20, 28, (p, f, sit) => {
  const a = f / 8 * TURN, curls = (x, y, n, rx, ry) => { for (let i = 0; i < n; i++) { const u = x + (cell(i, 71) - .5) * 2 * rx, v = y + (cell(i, 72) - .5) * 2 * ry; if (p.at(u, v)) p.put(u, v, i % 3 ? K.CREAM : K.SNOW, i % 3 ? 4.6 : 7); } };
  if (sit) { const w = Math.sin(a) * 2.6; p.tube(-5, -2, -9, -5 + w * .4, 1.8, 2.1, K.CREAM, 5.4); p.tube(-9, -5 + w * .4, -10 + w * .5, -9, 2, 1.1, K.CREAM, 6); p.ell(-2, -4, 4.4, 4.2, K.CREAM, 5.6); p.ell(1.4, -6, 3.8, 4.8, K.CREAM, 6.2); for (const x of [-.6, 3.4]) { p.tube(x, -4, x, -1, 1.6, 1.6, K.CREAM, 6); p.ell(x + .4, -.8, 1.9, 1.3, K.SNOW, 5.6); } p.ell(-4, -.8, 2.4, 1.3, K.CREAM, 5); curls(-1, -5, 16, 5, 4);
    const h = f === 2 || f === 3 ? -.6 : 0; p.ell(2, -12.6 + h, 4.8, 4.3, K.CREAM, 6.4, .12); p.ell(2, -15 + h, 4, 2.2, K.SNOW, 6); for (const k of [-1, 1]) p.ell(2 + k * 4.5, -10.8 + h, 1.6, 3.5, K.BLOND, 5); p.ell(2, -10.8 + h, 2.5, 2, K.SNOW, 6); p.box(1, -11 + h, 3, -10 + h, K.INK, 1); for (const x of [-1, 4]) p.put(x, -13 + h, K.INK, 1); if (f & 2) p.put(1, -9 + h, K.PINK, 5); p.box(0, -8, 4, -7, K.RED, 5); p.put(2, -7, K.DENIM, 6); return; }
  const by = -7.4 - Math.max(0, Math.sin(a)) * 1.8, reach = Math.sin(a), leg = (x, th, d) => { const k = joint(x, by + 1.6, th, 2.9), ft = joint(k[0], k[1], th * .5, 2.9); p.tube(x, by + 1, k[0], k[1], 1.6, 1.3, K.CREAM, 5 - d); p.tube(k[0], k[1], ft[0], Math.min(-.7, ft[1]), 1.3, 1.3, K.CREAM, 5.8 - d); };
  leg(-3.6, -reach * .95 + .2, 1.4); leg(3.6, reach * .95 + .2, 1.4); p.tube(-6, by - 1, -9.4, by - 4 - reach, 1.7, 2.2, K.CREAM, 5.4); p.tube(-9.4, by - 4 - reach, -12, by - 6.6 + reach, 2.1, .9, K.CREAM, 6.2);
  p.ell(-3.4, by, 3.7, 3.3, K.CREAM, 5.8, .1); p.ell(.4, by - .4, 3.8, 3.3, K.CREAM, 6, .1); p.ell(3.8, by - .2, 3.5, 3.5, K.CREAM, 6.2, .1); curls(0, by, 20, 6, 3); leg(-4.6, -reach * .95 - .15, 0); leg(4.4, reach * .95 - .15, 0);
  const hy = by - 4.6 - reach * .5; p.ell(7.4, hy, 3.9, 3.7, K.CREAM, 6.4, .1); p.ell(7, hy - 2.2, 3.1, 1.9, K.SNOW, 6); p.ell(10, hy + 1, 2.2, 1.8, K.SNOW, 6); p.box(11, hy - .4, 13, hy + 1.4, K.INK, 1); p.put(9, hy - 1, K.INK, 1); p.tube(5.8, hy - .6, 4.6 - reach * 1.6, hy + 2.6 - reach * 1.4, 1.5, 1.4, K.BLOND, 5); p.put(10, hy + 3, K.PINK, 5); p.line(4, by - 2.4, 6, by - .4, K.RED, 5); p.put(6, by + .8, K.DENIM, 6);
});
function pupRun(t, L) {
  const {k, from: [, x0, y0], to: [, x1, y1]} = legAt(ROUTE, t % 26), run = runaway(t), still = x0 === x1 && !run, e = lerp(k, smooth(0, 1, k), .5), X = lerp(lerp(x0, x1, e), run ? run.x - run.d * 27 : 0, run ? run.near : 0) - L, a = ago('pup'), Y = lerp(lerp(y0, y1, e), run ? run.y : 0, run ? run.near : 0) + oy - (a < .9 ? Math.abs(Math.sin(a * 7)) * 6 : 0), d = still ? (x0 > 300 && x0 < 440 ? -1 : 1) : run ? run.d : Math.sign(x1 - x0), f = Math.floor(still ? t * (a < 2 ? 14 : 8) : Math.abs(run ? t * 60 : lerp(x0, x1, e)) / 3.2) & 7;
  if (!onScreen(X, 24)) return; 
  if (!still) stream(t, 5, 3, (g, j) => { put(X - d * (9 + g * 12 + j), lerp(y0, y1, e) + oy - g * 5, folk(K.TAN, 4), (1 - g) * 11 | 0); });   // kicked-up dirt
  zoneAt('pup', X, Y, 12, 18, 2); const p = pup(f, still); throwShade(p, X, lerp(y0, y1, e) + oy, d, 380, L, .4, 7); cast(p, X, Y, d);
  for (const dots of PROPS) if (Math.abs(X + L - (dots[0][0] + 1)) < 36) for (const [x, y, v] of dots) put(x - L, y + oy, LUT[v]);   // the angel and the birdbath stand nearer to us
}
/* ---------- two regulars at the birdbath: a robin and a bluebird ---------- */
const BIRDS = [{x: -3, y: 1, c: K.BROWN, b: K.RED, d: -1, bath: 1}, {x: 11, y: -1, c: K.DENIM, b: K.TAN, d: -1}];
const bird = sheet(20, 20, 10, 16, (p, i, f) => {                                // 0 look about, 1 bob down for a drink, 2 and 3 wings up and down
  const o = BIRDS[i], dip = f === 1 ? 2.4 : 0; p.tube(-2.6, -3.6, -6, -4.6 - dip * .5, 1.2, .8, o.c, 3); p.ell(0, -3.6, 3.4, 2.7, o.c, 5); p.ell(1.4, -2.9, 2.2, 2, o.b, 5.6); p.ell(3, -6.6 + dip * 1.4, 2.2, 2.1, o.c, 5.4);
  p.put(3.6, -7 + dip * 1.4, K.INK, 0); p.box(5, -6.6 + dip * 1.4, 7, -5.6 + dip * 1.4, K.GOLD, 6); if (f === 2) p.tube(-.5, -4.6, -3, -10, 1.5, 1, o.c, 6); else if (f === 3) p.tube(-.5, -4, -4, -1, 1.5, 1, o.c, 3); else p.tube(.6, -4, -3, -3, 1.1, .8, o.c, 3); if (!o.bath) for (const x of [-.5, 1.5]) p.put(x, -1, K.INK, 2);
});
const TREETOPS = [[314, 328], [355, 332], [240, 287], [304, 286], [381, 346], [368, 351]];     // blossoms, maple, and the birdhouse roof
BIRDS.forEach(b => { b.home = [410 + b.x, 387 + b.y]; b.from = b.to = b.home; b.at = -99; b.trip = 1; });
const whereIs = (b, t) => { const k = clamp((t - b.at) / b.trip), e = smooth(0, 1, k); return {k, x: lerp(b.from[0], b.to[0], e), y: lerp(b.from[1], b.to[1], e) - arch(k) * Math.min(34, 8 + Math.abs(b.to[0] - b.from[0]) * .2)}; };
function flit(b, to) { const now = whereIs(b, clock); b.from = [now.x, now.y]; b.to = to; b.at = clock; b.trip = .9 + Math.hypot(to[0] - now.x, to[1] - now.y) / 75; }
const freeTop = () => { const free = TREETOPS.filter(q => !BIRDS.some(o => o.to === q)); return free[Math.random() * free.length | 0]; };
function birds(t, L) {                               // startled, they make for the treetops; left in peace, they drift back to the bath
  BIRDS.forEach((o, i) => { if (o.to !== o.home && t - o.at > o.trip + 22 + i * 5) flit(o, o.home); const {k, x, y} = whereIs(o, t), flying = k < 1, bathing = !flying && o.to === o.home, q = t + i * 2.3, splash = o.bath && bathing && q % 5 < 2, hop = !flying && !(o.bath && bathing) && q % 6 < .5 ? Math.abs(Math.sin(q % 6 * 6.28)) * 2 : 0;
    const f = flying ? 2 + (Math.floor(t * 13 + i) & 1) : splash ? 2 + (Math.floor(t * 10) & 1) : bathing && (q * .7) % 3 < .6 ? 1 : 0, X = x - L, Y = y + oy - hop, d = flying ? Math.sign(o.to[0] - o.from[0]) || 1 : bathing ? o.d : (q % 9 < 4.5 ? 1 : -1); zoneAt('bird' + i, X, Y, 7, 10, 2); cast(bird(i, f), X, Y, d);
    if (splash) stream(t, 8, 1.8, (e, n) => { const v = cell(n, 95) * 16 - 8; put(X + v * e * 1.3, Y - 3 - Math.sin(e * 3.14) * (6 + cell(n, 96) * 5), ink(n % 2 ? WHITE : SLATE, 7)); }); });
}
/* ---------- two seagulls who think they own the rooftops; after dark, two crows who know they do ---------- */
const GULLS = [{sit: 9, skip: 0, spots: [[290, 167], [228, 191], [202, 161], [128, 190], [88, 192]]}, {sit: 11, skip: 5, spots: [[348, 197], [420, 169], [448, 206], [381, 154], [556, 184]]}], HOP = 3.4;   // wires, poles, ridges
const drawGull = (p, f, fly) => {
  if (fly) { const w = [-7, -3, 4, 1][f], tip = [-9, -1, 7, -2][f]; p.tube(1, -4, -3 - .5, -4 + w * .55, 1.3, 1.2, K.GREY, 3); p.tube(-5, -3.6, 3, -4.4, 1, 1.9, K.SNOW, 5.6); p.tube(-5, -3.4, -7, -3, 1, .7, K.SNOW, 4.6); p.ell(5, -5, 1.8, 1.6, K.SNOW, 6.2); p.box(6, -5, 9, -4, K.GOLD, 6); p.put(5, -6, K.INK, 1); p.tube(.5, -4.6, -1.5, -4 + w * .7, 1.7, 1.4, K.GREY, 6); p.tube(-1.5, -4 + w * .7, -4.5, -4 + tip, 1.4, .7, K.GREY, 5); p.tube(-4.5, -4 + tip, -5.6, -4 + tip * 1.12, .7, .6, K.INK, 2); return; }
  const call = f === 2, look = f === 1; for (const x of [-.5, 1.5]) p.tube(x, -2, x, -.6, .5, .5, K.GOLD, 5); p.tube(-4, -4.2, -7, -3.6, 1.1, .7, K.INK, 2.4); p.ell(0, -4.4, 4.4, 2.6, K.SNOW, 5.6); p.ell(-1.4, -4.8, 3.6, 1.7, K.GREY, 4.6);
  const hy = call ? -9.4 : -8.4; p.tube(3, -5.4, 3.6, hy + 1, 1.7, 1.5, K.SNOW, 6); p.ell(3.8, hy, 2, 1.9, K.SNOW, 6.4); if (look) { p.put(3, hy, K.INK, 1); p.box(0, hy, 2, hy + 1, K.GOLD, 6); } else { p.put(4, hy - .4, K.INK, 1); p.box(5, hy - (call ? 1 : 0), 8, hy + (call ? 0 : 1), K.GOLD, 6); if (call) p.box(5, hy + 1, 7, hy + 2, K.GOLD, 5); }
};
// the crow is the same bird in black, a little heavier in the beak, with the moon along its back
const gull = sheet(28, 24, 14, 18, (p, f, fly, crow) => {
  drawGull(p, f, fly); if (!crow) return; const eye = [], beak = []; for (let y = -18; y < 6; y++) for (let x = -14; x < 14; x++) { const v = p.at(x, y); if (!v) continue; const m = v - 1 >> 3; if (m === K.GOLD) beak.push([x, y]); else if (m === K.INK && x > 1) eye.push([x, y]); p.put(x, y, K.INK, m === K.GREY ? 1 : 0); }
  if (!fly || f !== 1) for (const [x, y] of beak) if (y < -3) { p.put(x, y, K.GREY, 3); if (!p.at(x, y + 1)) p.put(x, y + 1, K.INK, 0); }
  for (let x = -14; x < 14; x++) for (let y = -18; y < 5; y++) if (p.at(x, y)) { if (y < -2) p.put(x, y, K.GREY, x > 1 ? 6 : 4); break; } for (const [x, y] of eye.slice(0, 1)) p.put(x, y, K.GLOW, 7);
});
function gulls(t, L) {
  GULLS.forEach((g, i) => { const leg = g.sit + HOP, u = t + g.skip, n = Math.floor(u / leg), q = u - n * leg, at = k => g.spots[mod(k, g.spots.length)], [x0, y0] = at(n), [x1, y1] = at(n + 1); let X = x0, Y = y0, d = at(n)[0] < at(n - 1)[0] ? -1 : 1, fly = q > g.sit, f = 0;
    if (fly) { const k = (q - g.sit) / HOP, e = smooth(0, 1, k); X = lerp(x0, x1, e); Y = lerp(y0, y1, e) - arch(k) * 26; d = Math.sign(x1 - x0); f = k > .55 && k < .82 ? 3 : Math.floor(t * 8 + i) & 3; } else { const r = (t + i * 3) % 5; f = ago('gull' + i) < 1 || r < .5 ? 2 : r > 3 && r < 3.9 ? 1 : 0; }
    g.now = [X, Y]; X -= L; if (!onScreen(X, 16)) return; Y += oy; zoneAt('gull' + i, X, Y, 9, 13, 1); cast(gull(f, fly, NIGHT.level > .5), X, Y, d); });
}
/* ---------- fireflies, coming out as the light goes ---------- */
function fireflies(t, L) {
  const hot = pack([250, 255, 170]), soft = pack([206, 236, 96]); for (let i = 0; i < 92; i++) { const far = i % 4 === 0, wx = X0 + (i + cell(i, 110)) * WORLD / 92 + Math.sin(t * (.23 + cell(i, 111) * .25) + i) * 13 + Math.sin(t * .9 + i * 3) * 3, wy = far ? 252 + cell(i, 112) * 22 + NARROW : 346 + cell(i, 112) * 62, x = wx - L, y = wy + oy + Math.sin(t * (.4 + cell(i, 113) * .4) + i * 2) * 6; if (x < -4 || x > W + 4) continue;
    const g = Math.pow(Math.max(0, Math.sin(t * (.7 + cell(i, 114) * .7) + i * 1.7)), 2.2); if (g < .06) continue; const r = far ? 2 : 5; halo(x, y, r + .6, r + .6, soft, g * 10, x, y); put(x, y, hot, 4 + g * 12 | 0); if (!far && g > .55) put(x + 1, y, hot, 10); }
}
/* ---------- a grey cat on the warm bricks, mostly asleep ---------- */
const catArt = sheet(28, 18, 13, 13, (p, awake, f) => {
  const m = SLATE, up = awake ? 0 : f * .5; p.ell(1, 2.4, 8, 1.4, DARK, 1); p.ell(1, -.6 - up * .5, 7, 3.2 + up * .5, m, 5.6); for (const k of [-1, 2, 5]) p.line(k, -3.4 - up, k + .6, -1, m, 3);
  if (awake) { p.tube(7, 0, 10, -4, 1.2, 1, m, 5); p.tube(10, -4, f ? 12 : 8, -8, 1, .8, m, 5.6); } else p.tube(7, 0, 1, 2, 1.2, 1, m, 4.6);
  const y = awake ? -4 : 0; if (awake) p.tube(-4, -1, -5, y, 2, 2, m, 5); p.ell(-5, y - .4, 3.2, 2.7, m, 6.2); for (const x of [-8, -3]) { p.put(x, y - 4, m, 5); p.put(x, y - 3, m, 6); }
  for (const x of [-7, -4]) p.put(x, y - (awake ? 1 : 0), awake ? DAFF : DARK, awake ? 7 : 1); p.put(-5, y + 1, BLOOM, 6); p.ell(-1, 2, 1.6, .9, WHITE, 6); });
function cat(t, L) {
  const X = 195 - L, Y = 421 + oy; if (!onScreen(X, 16) || Y > H + 12) return; const awake = ago('cat') < 3.5, f = Math.floor(t * (awake ? 3 : .8)) & 1; zoneAt('cat', X, Y, 11, 9, 6); stamp(catArt(awake, f), X, Y);
  if (!awake) stream(t, 2, .35, (q, i) => { if (q < .85) dots(X - 9 - q * 4, Y - 6 - q * 9, [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]], ink(WHITE, 6), 12 * (1 - q) | 0); });   // z z z
}
/* ---------- bunnies, munching: two on the grass by the street, two on the lawn on the right ---------- */
const BUNNIES = [{side: 0, x: 142, y: 354, go: 17, coat: K.HONEY, pokes: 0}, {side: 0, x: 188, y: 352, go: -13, coat: K.BLOND, pokes: 0}, {side: 1, x: 566, y: 409, go: 15, coat: K.TAN, pokes: 0}, {side: 1, x: 592, y: 401, go: -10, coat: K.SNOW, pokes: 0}];
const bunny = sheet(22, 22, 10, 18, (p, i, f) => {   // round all over, with big upright ears. 0 and 1 munching, 2 sitting up to look, 3 in mid hop
  const c = BUNNIES[i].coat, up = f === 2, hop = f === 3, x = up ? 1 : 2, y = up ? -8 : hop ? -5 : -4;               // x, y: the head
  p.ell(-4.4, -2.6, 1.7, 1.7, K.SNOW, 7); p.ell(-1.2, up ? -3.6 : -3, hop ? 3.8 : 3.2, up ? 3.7 : 3, c, 5); p.box(-3, -1, 1, 0, c, 6.4); p.box(2, -1, 4, 0, c, 6.4); p.ell(up ? 1.2 : .6, up ? -2.6 : -1.8, 1.3, 1.5, K.CREAM, 6);
  for (const [k, q] of [[-2, 4], [1, 6]]) if (hop) p.box(x - 5, y - 3 + (k > 0 ? 1 : -1), x, y - 1 + (k > 0 ? 1 : -1), c, q); else { p.box(x + k, y - 7, x + k + 2, y - 1, c, q); p.box(x + k + (k > 0 ? 0 : 1), y - 6, x + k + (k > 0 ? 1 : 2), y - 2, K.PINK, 5.4); }
  p.ell(x + .4, y + .3, 2.9, 2.6, c, 5.8); p.ell(x + 1.6, y + 1.4, 1.3, 1, K.CREAM, 6.6); p.box(x + 1, y - 1, x + 2, y + 1, K.INK, 0); p.put(x + 2, y + 1, K.PINK, 4.4); if (f < 2) { p.put(x + 3, y + 2, K.MOSS, 6); p.put(x + 4, y + 2 - f, K.MOSS, 7); }   // a blade of grass on its way in
});
function bunnies(side, t, L) {                       // munch, two hops along, munch, two hops back; startled, they jump
  BUNNIES.forEach((o, i) => {
    if (o.side !== side) return; const q = (t + i * 4.3) % 14, out = clamp(q - 6) - clamp(q - 13), hopping = out % 1 > 0, a = ago('bunny' + i), leap = a < .7 ? arch(a / .7) * 9 : 0, lifted = i === 1 ? abduction(t) : 0, X = (o.now = o.x + o.go * out) - L, Y = o.y + oy; if (!onScreen(X, 12)) return;
    const d = Math.sign(o.go) * (q > 13 ? -1 : 1), f = lifted ? 2 : hopping || leap ? 3 : a < 3 || (t + i * 2.7) % 7 < 1 ? 2 : Math.floor(t * 5 + i) & 1, p = bunny(i, f), high = leap + Math.abs(Math.sin(out * TURN)) * 3 + lifted * 46;
    zoneAt('bunny' + i, X, Y - high, 7, 13, 2); throwShade(p, X, Y, d, side ? 380 : 336, L, .4, 6); cast(p, X, Math.round(Y - high), d);
  });
}
/* ---------- geese heading home, the birdhouse on its string, and butterflies ---------- */
const goose = sheet(26, 26, 13, 13, (p, f) => { // geese heading home: long neck, two-part wings that fold on the way up
  const a = f / 16 * TURN, up = Math.sin(a), tip = Math.sin(a - .9), wing = (dx, s) => { const ex = dx - .5, ey = -up * 4.2, tx = ex + 3.4, ty = ey - tip * 4.6; p.tube(dx, 0, ex, ey, 1.7, 1.4, K.PLUM, s); p.tube(ex, ey, tx, ty, 1.3, .6, K.PLUM, s - .6); }; wing(-.5, 1.6); p.tube(-4, .2, 3, 0, 1, 1.6, K.GREY, 1.6); p.tube(-3, 0, -8.5, -1, .9, .7, K.INK, 2.6); p.put(-10, -1, K.INK, 3); p.tube(3, 0, 5.5, -.2, 1, .7, K.INK, 3); wing(.8, 3); });
function flock(t, L) { const q = (t + 9.5) % 64; if (q > 50) return; for (let i = 0; i < 5; i++) { const k = Math.ceil(i / 2), sd = i & 1 ? 1 : -1, x = 745 - q * 21 + k * 21 - L, y = Math.max(84 + oy, 32) + Math.sin(t * .5) * 4 + k * 8 * sd + k * 2 + Math.sin(t * .9 + i * 2) * 1.5; if (x > -20 && x < W + 20) zone('goose' + i, x - 11, y - 8, x + 8, y + 8), cast(goose(Math.floor(t * 15 + i * 5) & 15), x, y, 1); } }
function birdhouse(t, L) { const x = 368 + Math.sin(t * .9) * 1.2 - L, y = 352 + oy; for (let i = 0; i < 9; i++) put(368 - L + Math.sin(t * .9) * 1.2 * i / 9, y - 9 + i, ink(DARK, 3)); for (let b = 0; b < 8; b++) for (let a = -3; a <= 3; a++) put(x + a, y + b + 3, ink(DAFF, a < 1 ? 5 : 3)); for (let b = 0; b < 4; b++) for (let a = -b - 1; a <= b + 1; a++) put(x + a, y + b, ink(NAVY, 5 - (a > 1))); put(x, y + 6, ink(DARK, 1)); put(x, y + 7, ink(DARK, 1)); put(x, y + 9, ink(WOOD, 5)); }
function butterflies(t, L) { for (let i = 0; i < 4; i++) { const x = [60, 235, 340, 470][i] + Math.sin(t * .31 + i * 2) * 34 + Math.sin(t * 1.1 + i) * 6 - L, y = 268 + i * 34 + Math.sin(t * .8 + i * 3) * 11 + oy, f = Math.sin(t * 13 + i) > 0, m = [DAFF, LILAC, WHITE, TULIP][i]; put(x, y, ink(DARK, 1)); for (const k of [-1, 1]) { put(x + k, y - 1, ink(m, 6)); if (f) { put(x + k * 2, y - 1, ink(m, 5)); put(x + k * 2, y - 2, ink(m, 7)); } put(x + k, y, ink(m, 4)); } } }
hintAt('bunny1', 3, `DON'T BOTHER THAT BUNNY 3 TIMES.`);
clicks({
  goose: lines('HONK!'),
  gull({n, i}) { if (NIGHT.level > .5) takeTurns(n, ['CAW!', 'NEVERMORE!', 'I NEVER FORGET A FACE. ZERO TRAINING REQUIRED.', 'CAW CAW!'], 0, 'crow'); else takeTurns(n, ['MINE!', 'MINE! MINE!', 'SQUAWK!']); const g = GULLS[i], leg = g.sit + HOP, q = (clock + g.skip) % leg; if (q < g.sit - .7) g.skip += g.sit - .7 - q; },
  dog: dearly('WOOF!'),
  pup: dearly('WOOF!'),
  cat: dearly('PURRRRR...', 'MROW?', 'FIVE MORE MINUTES.'),
  bunny({n, i, z, cx}) { if (++BUNNIES[i].pokes % 3 === 0 && !playing(UFO)) { UFO.at = clock; hold(UFO.stay); }   // bother the same one three times, and somebody notices
    takeTurns(n, ['NOM NOM NOM.', 'WE ARE GREAT AT MULTIPLYING. EVEN MATRICES.', 'I ONLY EAT ORGANIC TOKENS.', 'IT IS A RABBIT HOLE. BRING SNACKS.']); hearts(cx, z.y0); },
  bird({n, i}) { const b = BIRDS[i]; flit(b, freeTop()); say('TWEET!', n); },
  bath({z, cx}) { for (const b of BIRDS) if (b.to === b.home) flit(b, freeTop()); spray(cx, z.y0 + 10, 20, [-18, 18], [-34, -14], [ink(SLATE, 7)], {g: 80, life: .9}); },
  birdhouse({n, cx, cy}) { say('TWEET!', n); burst(cx, cy, 1, () => ({vx: -34, vy: -46, life: 9, bird: 1})); },
});
