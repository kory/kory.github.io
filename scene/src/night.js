/* ---------- night: the colour sets themselves are swapped, a little at a time, so drawing costs the same as by day. Lamps and lit windows keep theirs ---------- */
const NIGHT = {on: false, at: -99, level: 0, dream: false}, DAY = {things: LUT.slice(), folk: FLUT.slice(), sky: PACKED.slice(), clouds: CLOUDINK.slice(), shore: SHORES.slice(), far: FAINT.slice(), hills: null};
const bytes = c => [c & 255, c >> 8 & 255, c >> 16 & 255], moonlit = c => { const [r, g, b] = bytes(c), [x, y, z] = AURORA.tint; return [r * (.3 + x) + 5, g * (.38 + y) + 8, b * (.6 + z) + 22]; }, midnight = c => { const [r, g, b] = bytes(c), l = (r + g + b) / 3; return [8 + l * .13, 13 + l * .17, 36 + l * .3]; };
function nightfall(level) {
  NIGHT.level = level; warmedAt = -1; const fade = (from, to, dark, keep, real) => from.forEach((v, i) => { const c = v && NIGHT.dream && !real ? trippy(v) : v; to[i] = !c || keep && keep(i) ? v : pack(mix(bytes(c), dark(v, i), level)); });
  fade(DAY.things, LUT, (c, i) => i - 1 >> 3 === WALK ? moonlit(c).map((v, k) => v * 1.25 + [6, 9, 14][k]) : moonlit(c), i => i - 1 >> 3 === LAMP); fade(DAY.folk, FLUT, moonlit, i => i - 1 >> 3 === K.GLOW, true); fade(DAY.sky, PACKED, midnight); fade(DAY.clouds, CLOUDINK, midnight); fade(DAY.shore, SHORES, moonlit, i => i === 4); fade(DAY.far, FAINT, moonlit); if (hillCol && DAY.hills) fade(DAY.hills, hillCol, moonlit);
  for (const p of [mid, near]) if (p.paint) for (let i = 0; i < p.paint.length; i++) if (p.paint[i]) p.paint[i] = LUT[p.d[i]];   // finished paint, painted again
  for (const T of TREES) T.still = T.t = 0; recolour(); back.stale = true; if (back.sky) for (const [to, tone] of [[back.sky, back.skyTone], [back.sea, back.seaTone]]) for (let i = 0; i < to.length; i++) to[i] = PACKED[tone[i]];
}
function night(t) { const a = smooth(0, 5, t - NIGHT.at), level = NIGHT.on ? a : 1 - a, glows = dancing(t) > 0, turned = playing(dream, t) !== NIGHT.dream || !glows && AURORA.tint[1] > 0; if (level !== NIGHT.level || turned || glows && Math.abs(t - NIGHT.drawn) > .12) { AURORA.tint = glows ? auroraTint(t) : [0, 0, 0]; if (!turned && level % 1 && t > NIGHT.drawn && t - NIGHT.drawn < TICK) return; NIGHT.drawn = t;   // about 30 steps a second
    NIGHT.dream = playing(dream, t); nightfall(level); } }
// whoever stands near a lamp is lit by it: their daytime colours come back, warmer, the closer they are. LAMPLIT: [x, y at the ground, reach across, reach back, how strong]
const LAMPLIT = [], WARMER = []; let warmedAt = -1;
const shineOn = (...light) => { if (NIGHT.level) LAMPLIT.push(light); };   // x, y, how wide, how high, how strong: a light at night, and whoever stands in it
function lamplight(x, y) {
  let l = 0; for (const [u, v, rx, ry, strong] of LAMPLIT) l = Math.max(l, (1 - Math.hypot((x - u) / rx, (y - v) / ry)) * strong); const q = Math.round(clamp(l, 0, .85) * 10); if (!q) return FLUT;
  if (warmedAt !== NIGHT.level) { warmedAt = NIGHT.level; WARMER.length = 0; } return WARMER[q] ||= FLUT.map((c, i) => c && blend(c, blend(DAY.folk[i], WARMTH, 2), Math.round(q * 1.6 * NIGHT.level)));
}
// light on the ground: the daytime colours come back, warmer, nearest the lamp. l runs from 0 to 16
const relit = (p, x, y, shift, l, L) => { const i = p.index(x, y - shift), a = l + bay(x, y) - .5 | 0; if (a > 0 && i >= 0 && p.d[i]) put(x - L, y + oy, blend(DAY.things[p.d[i]], WARMTH, 3), Math.min(a, 13)); };
const pool = (p, x, y, rx, ry, shift, strong, L) => { const n = NIGHT.level * strong; if (n && onScreen(x - L, rx)) grid(x - rx, x + rx + 1, y - ry, y + ry + 1, (u, v) => relit(p, u, v, shift, (1 - Math.hypot((u - x) / rx, (v - y) / ry)) * n, L)); };
let SPILL = null; function windowSpill(L) {          // what the lit windows across the street throw over the lawns and the pavement
  if (!NIGHT.level) return; if (!SPILL) { SPILL = []; const lit = LIGHTS.filter(([x0, y0, x1, y1]) => x1 - x0 > 6 && y0 > 217 && y1 < 246); grid(X0, X0 + WORLD, 244, 286, (x, y) => { let l = 0; for (const [x0, , x1, , p] of lit) { const d = Math.hypot((x - (x0 + x1) / 2) / (13 + (y - 240) * .5), (y - 246) / 42); if (d < 1) l = Math.max(l, (1 - d) * 11 * Math.min(1, p)); } if (l > .6) SPILL.push([x, y, l]); }); }
  for (const [x, y, l] of SPILL) relit(mid, x, y, 0, l * NIGHT.level, L);
}
// somebody has brought a lantern to the picnic, and there's a candle on the coffee table
function tableLights(t, L) {
  const n = NIGHT.level; if (n < .3) return; const wave = 1 + Math.sin(t * 7) * .04 + Math.sin(t * 11.3) * .04;
  for (const [x, y, rx, ry, candle] of [[236, 406, 50, 22, 0], [157, 399, 44, 21, 1]]) { pool(near, x, y, rx, ry, 0, 15 * wave, L); shineOn(x - L, y + oy, rx + 14, ry + 12, 1.5); }
}
function tableLamps(t, L) {                          // the lamps themselves, in front of whoever is sitting there
  const n = NIGHT.level; if (n < .3) return; const a = 16 * n | 0, lift = Math.sin(t * 9) > .3 ? 1 : 0; let x = 236 - L, y = 406 + oy;
  grid(x - 2, x + 3, y - 7, y - 1, (u, v) => put(u, v, ink(LAMP, u === x ? 7 : 6), a)); grid(x - 3, x + 4, y - 1, y + 1, (u, v) => put(u, v, ink(DARK, 2), a)); grid(x - 3, x + 4, y - 8, y - 7, (u, v) => put(u, v, ink(DARK, 3), a)); for (const [u, v] of [[-2, -9], [2, -9], [-1, -10], [0, -10], [1, -10]]) put(x + u, y + v, ink(DARK, 4), a); halo(x, y - 4, 20, 16, WARMTH, 7 * n, x, y);
  x = 157 - L; y = 397 + oy; grid(x, x + 2, y - 4, y, (u, v) => put(u, v, ink(LAMP, 5), a)); put(x, y - 5 - lift, ink(LAMP, 7), a); put(x, y - 5, ink(LAMP, 7), a); halo(x, y - 5, 17, 14, WARMTH, 7 * n, x, y);
}
const STARS = pack([235, 240, 255]), twinkle = (i, t) => [cell(i, 143) * W, cell(i, 140) * (HORIZON + oy - 30), clamp(NIGHT.level * 2 - 1) * (6 + cell(i, 141) * 10) * (.7 + .3 * Math.sin(t * (1 + cell(i, 142) * 2) + i)) | 0];   // where the i-th star is, and how bright just now
function nightSky(t, L) {                            // stars, and a moon that comes up as the sun goes down
  const n = NIGHT.level; if (!n) return; for (let i = 0; i < 150; i++) { const [x, y, l] = twinkle(i, t); if (l >= 1) put(x, y, STARS, l); }
  northernLights(t, L); const x = moonX() - L, y = Math.round(lerp(HORIZON + oy + 14, W > H ? 52 : 118, n)), r = 10; halo(x, y, 34, 34, pack([190, 205, 255]), 5 * n, x, y); for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (Math.hypot(u, v) <= r + .2) put(x + u, y + v, pack(mix([250, 246, 226], [196, 196, 206], clamp((u + v) / 26 + .3 + (Math.hypot(u + 3, v + 2) < 3 || Math.hypot(u - 4, v - 3) < 2.4 || Math.hypot(u - 2, v + 6) < 1.8 ? .45 : 0) + (bay(u, v) - .5) * .16))));
  if (n > .5) zoneAt('moon', x, y, 12, 12, 12);
}
casts((t, L) => NIGHT.level > .05 ? [[moonX() - L, [.62, .76, 1], .42 * NIGHT.level]] : []);
