/* ---------- the screen ---------- */
const cv = document.getElementById('view'), ctx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'); let W = 0, H = 0, img, buf, cx = 256, oy = 0, clock = 0, aim = 0, look = 0, hillCol = null;
// cx is the middle of the view, in world units: home, plus however far a finger has dragged it
let home = 256, strolled = 0, reach = [14, 616]; const stroll = d => { const lo = reach[0] + W / 2, hi = reach[1] - W / 2; cx = lo < hi ? clamp(home + strolled + d, lo, hi) : home; if (lo < hi) strolled = cx - home; return lo < hi; };
function resize() {
  const view = cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = Math.max(1, view.width * dpr), h = Math.max(1, view.height * dpr), tall = w / h < .8, most = WORLD - 20;
  let k = Math.max(1, tall ? Math.round(h / 440) : Math.max(Math.round(h / 372), Math.floor(Math.min(w / 500, h / 284)))); if (w / k > most) k = Math.max(k, Math.min(Math.ceil(w / most), Math.floor(h / 320)));   // on very wide screens zoom in a little, but never crop the sky or the garden
  const nw = Math.min(most, Math.ceil(w / k)), nh = Math.ceil(h / k), side = w / k > most ? (w / k - most) / 2 : 0; cv.style.left = side * k / dpr + 'px'; cv.style.width = side ? most * k / dpr + 'px' : ''; cv.parentNode.style.setProperty('--side', side * k / dpr + 'px'); livingRoom(side, nh, k / dpr); const r = cv.getBoundingClientRect();
  if (nw === W && nh === H) return; W = nw; H = nh; cv.width = W; cv.height = H; back.shown = null; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); home = tall ? 206 : 316; reach = tall ? [14, 616] : [X0 + 10, X0 + WORLD - 10]; stroll(0); oy = tall ? H - 426 : H >= 382 ? H - 398 : Math.round((H - 382) * .84) - 16;
  { const per = r.height / H, x = (SPOTS[0][0] - Math.round(home - W / 2)) * per, y = (SPOTS[0][1] - 11 + oy) * per, hidden = [...document.querySelectorAll('h1, nav')].some(q => { const b = q.getBoundingClientRect(); return b.left - r.left < x + 11 * per && b.right - r.left > x - 11 * per && b.bottom - r.top > y; }), at = SPOTS[hidden ? 1 : 0]; SUN[0] = at[0]; SUN[1] = at[1]; }   // the sun belongs in the red; if the title would cover it, it steps out to the next gap
  bakeShadows(); paintHills(); clearBack();
}
const foothills = [];                                 // where the wooded hills begin, column by column
function paintHills() {                              // every ridge of the real range, lit by the last of the sun
  if (!PANO) return; const {w, h, d} = PANO; hillCol = new Uint32Array(w * h); const R = [[0x434a76, 0x7c80a6], [0x434a76, 0x7c80a6], [0x3a3860, 0x82749c], [0x7672ac, 0xfffaf4]].map(q => q.map(rgb)), gold = rgb(0xffb070), mist = rgb(0xc69cb4), pink = rgb(0xffc4b4);   // foothills, blue forest, bare rock, snow
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[y * w + x]; if (!v) continue; const m = v - 1 >> 3, s = v - 1 & 7, X = x + X0, sun = sunny(X, 170), low = y / h; let c = mix(...R[m], clamp((s + (bay(x, y) - .5) * .8) / 7)); if (m === 3) c = mix(c, pink, .16); c = mix(c, gold, sun * [.08, .14, .16, .34][m]); c = mix(c, mist, m ? clamp(low - .35) * .6 : clamp(low - .72) * .9); c = mix(c, mix(rgb(0xe2b8b4), rgb(0xffc890), sun), .19 + smooth(.3, .85, low) * .2); hillCol[y * w + x] = pack(c); }
  // the wooded foothills across the water, two rows deep, traced from a photo out of the window
  const FAR_HILLS = [[-210, 22], [-90, 27], [0, 18], [70, 21], [140, 27], [225, 20], [275, 23], [335, 30], [415, 25], [470, 22], [560, 27], [640, 20], [730, 24]], NEAR_HILLS = [[-210, 14], [-120, 21], [-30, 15], [20, 11], [105, 18], [193, 26], [247, 14], [307, 25], [353, 18], [383, 22], [437, 19], [487, 12], [537, 20], [603, 10], [660, 17], [730, 12]];
  const crest = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, p] = pts[i], [b, q] = pts[i + 1]; return lerp(p, q, smooth(0, 1, (x - a) / (b - a))); };
  for (const [pts, dark, lite, k] of [[FAR_HILLS, 0x5a5e88, 0x8482a6, .24], [NEAR_HILLS, 0x2e3658, 0x565e84, .09]]) for (let x = 0; x < w; x++) {
    const X = x + X0, top = crest(pts, X) * .84 + noise(X * .11, k * 40) * 1.6 + noise(X * .6, 9) * .9, slope = crest(pts, X + 5) - crest(pts, X - 5), sun = sunny(X, 170);
    for (let y = Math.max(0, Math.round(h - top)); y < h; y++) { const down = (y - (h - top)) / top, q = clamp(.42 + slope * .045 + (noise(X * .16 + y * .1, y * .3) - .5) * .55 - down * .1 + (y - (h - top) < 1.2 ? .3 : 0) + (bay(x, y) - .5) * .16); let c = mix(rgb(dark), rgb(lite), Math.round(q * 6) / 6); c = mix(c, mix(rgb(0xd6b0b4), rgb(0xffc08c), sun * .35), k + down * down * .16);
      const edge = y - (h - top), wide = sunny(X, 260), airy = clamp((1 - down) * 1.1) * wide;   // lit from behind: shaded faces, glowing air, a thin bright crest
      c = mix(c, rgb(0x2c2a4e), .16 * down * (1 - wide * .1)); c = mix(c, rgb(0xe88a68), Math.round((airy * (k > .15 ? .1 : .05) + (bay(x, y) - .5) * .05) * 14) / 14); if (edge < 1) c = mix(c, mix(rgb(0xc89aae), rgb(0xe8ac94), wide), .18 + wide * .06); hillCol[y * w + x] = pack(c); }
  }
  for (let x = 0; x < w; x++) foothills[x] = h - Math.round(Math.max(crest(FAR_HILLS, x + X0), crest(NEAR_HILLS, x + X0)) * .84 + noise((x + X0) * .11, .24 * 40) * 1.6); DAY.hills = hillCol.slice(); if (NIGHT.level) nightfall(NIGHT.level);
}
const wind = (x, t) => .5 + .5 * Math.sin(t * .6 - x * .012), CLUMP = (() => { const v = SMOKE.slice(0, 65536), o = [...v].sort((a, b) => a - b), lo = o[2000], hi = o[63000]; return v.map(q => clamp((q - lo) / (hi - lo), 0, .999)); })();
const LEAFY = new Uint8Array(256).map((_, v) => v && [FIR, HEDGE, LEAF].includes(v - 1 >> 3)), SWAY = new Float64Array(WORLD);
const bendAt = y => y < 262 ? clamp((226 - y) / 80) * 2.4 : .55;   // tall trees lean most at the top
function bake(p) {                                   // most of a sheet never moves: keep that as finished paint, and list only the pixels a leaf could reach
  const {w, h, d} = p, live = [], stir = []; p.paint = new Uint32Array(w * h); p.rows = new Int32Array(h + 1); p.first = h;
  for (let y = 0; y < h; y++) {
    p.rows[y] = live.length; const reach = Math.floor(bendAt(y) + .999);
    for (let x = 0; x < w; x++) {
      const i = y * w + x, v = d[i]; let near = LEAFY[v]; for (let g = 1; g <= reach; g++) near |= LEAFY[d[i - g]]; if (v || near) p.first = Math.min(p.first, y);
      if (reach && near && (!v || LEAFY[v])) { live.push(i); stir.push(CLUMP[(y * 3 & 255) << 8 | x * 3 & 255]); } else if (v) p.paint[i] = LUT[v];
    }
  }
  p.rows[h] = live.length; p.live = Int32Array.from(live); p.stir = Float32Array.from(stir);
}
function layer(p, shift, t) {                        // foliage rustles in small clumps; everything else holds still
  if (!p.paint) bake(p); const {w, h, d, paint, live, stir, rows} = p, left = Math.round(cx - W / 2 + shift) + p.ox, x0 = Math.max(0, -left), x1 = Math.min(W, w - left);
  for (let x = x0; x < x1; x++) { const a = x + left; SWAY[x] = wind(a, t) * (.6 + .4 * Math.sin(t * 2.1 + a * .05)); }
  paste(paint, w, h, -left, oy, p.first);
  for (let y = Math.max(p.first, -oy); y < Math.min(h, H - oy); y++) {
    const from = y * w + left, to = (y + oy) * W;
    const bend = bendAt(y); for (let n = rows[y]; n < rows[y + 1]; n++) { const i = live[n], x = i - from; if (x < x0 || x >= x1) continue; const g = Math.floor(bend * SWAY[x] + stir[n]); let v = d[i]; if (g) { const q = d[i - g]; if (!q || LEAFY[q]) v = q; } if (v) buf[to + x] = LUT[v]; }
  }
}
function rest(T) {                                  // where every joint sits in still air, and which clump it moves with
  T.forEach((b, i) => { const p = T[b.par]; b.sx = p ? p.ex : 0; b.sy = p ? p.ey : 0; b.ex = b.sx + Math.cos(b.a) * b.len; b.ey = b.sy + Math.sin(b.a) * b.len; b.limb = p && p.d < 3 ? p.limb : i; b.leaves = [];
    if (b.d < 4) for (let j = 0; j < 5; j++) {
      const id = i * 7 + j, q = cell(id, 1), reach = 3 + b.d * 1.2, dx = lerp(b.sx, b.ex, q) + (cell(id, 9) - .5) * reach * 2, dy = lerp(b.sy, b.ey, q) + (cell(id, 19) - .5) * reach * 1.7;
      const up = cell(id, 29) * 1.5 + cell(b.limb, 59) * 1.3 + 2.9 - (dy - b.sy) * .06, petal = cell(id >> 1, 47) < (T.white || 0) ? WHITE : T.bloom ? BLOOM : LEAF, c = v => { const q = clamp(Math.round(v + (T.lush || 0)), 0, 7); return T.pink && petal === BLOOM ? folk(K.PINK, q) : ink(T.maple && cell(id >> 1, 47) < (-20 - b.ey) / 30 ? CLAY : petal, q); };   // the maple next door: coral at the top, still green below
      b.leaves.push([Math.round(dx), Math.round(dy), c(up), c(up - .5), c(up + .6), cell(id, 39) > .45 && c(up - 1.2)]);
    } }); T.still = true;
}
function paintTree(T, t) {
  if (!T.still) { rest(T); let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const b of T) { x0 = Math.min(x0, b.ex); x1 = Math.max(x1, b.ex); y0 = Math.min(y0, b.ey); y1 = Math.max(y1, b.ey); } T.ox = Math.ceil(-x0) + 24; T.oy = Math.ceil(-y0) + 24; T.w = T.ox + Math.ceil(x1) + 24; T.h = T.oy + Math.ceil(y1) + 24; T.paint = new Uint32Array(T.w * T.h); }
  const {w, h, paint} = T, px = [], py = [], pa = [], g = wind(T.x, t), bark = s => ink(T.pale ? SIDE : WOOD, s), dot = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) paint[y * w + x] = c; }; paint.fill(0); T.t = t;
  T.forEach((b, i) => {
    const root = b.par < 0, x0 = root ? T.ox : px[b.par], y0 = root ? T.oy : py[b.par], a = b.a + (root ? 0 : pa[b.par] + (g * .016 + Math.sin(t * (1.1 + b.r * .1) + b.ph) * .012) * (7 - b.d) * .55), x1 = x0 + Math.cos(a) * b.len, y1 = y0 + Math.sin(a) * b.len, n = Math.ceil(b.len) || 1; px[i] = x1; py[i] = y1; pa[i] = a - b.a;
    for (let j = 0; j <= n; j++) { const q = j / n, x = lerp(x0, x1, q), y = lerp(y0, y1, q), r = b.r * (1 - q * .28); if (r < 1) dot(x, y, bark(3)); else for (let k = -r; k <= r; k++) dot(x + k, y, bark(clamp(Math.round(3.4 - k / r * 1.8), 0, 7))); }
    const m = T[b.limb], ox = Math.round(px[b.limb] - m.ex), oy = Math.round(py[b.limb] - m.ey);
    for (const [dx, dy, main, side, top, low] of b.leaves) { const x = dx + ox, y = dy + oy; dot(x, y, main); dot(x + 1, y, side); dot(x, y - 1, top); if (low) { dot(x - 1, y, main); dot(x, y + 1, low); } }
  });
}
function drawTree(T, shift, t) {
  const X = T.x - Math.round(cx - W / 2 + shift), Y = T.y + oy; if (!onScreen(X, 190)) return; if (!T.t || t < T.t || t - T.t > TICK) paintTree(T, t);
  paste(T.paint, T.w, T.h, X - T.ox, Y - T.oy);
}
const tmp = [0, 0, 0];
const TICK = 1 / 32;                                 // slow things are repainted about 30 times a second, moving things on every frame
const back = {turn: 0}, clearBack = () => { back.t = undefined; back.all = new Uint32Array(W * H); back.sky = new Uint32Array(W * Math.min(H, HORIZON + oy + 3)); back.sea = new Uint32Array(W * SEA); back.skyTone = new Uint8Array(back.sky.length); back.seaTone = new Uint8Array(back.sea.length); };   // which colour each dot of sky and water is, so that nightfall only has to swap the colours
function theRange(L) {
  if (hillCol) paste(hillCol, PANO.w, PANO.h, X0 - L - Math.round(look * .7), HORIZON + oy - PANO.h + 1);
}
// one frame, back to front. L is the world position of the screen's left edge; nearer things slide further when you look around: M for the street, N for our garden
function scenery(t, L, M, midShift) {                // everything far or slow: sky, mountains, water, houses, windows
  const shore = HORIZON + oy - 1, fresh = back.t === undefined || Math.abs(t - back.t) > .5 || L !== back.L; back.t = t; back.M = M; back.L = L; back.turn = back.turn + 1 & 3;
  ZONES = []; spotAt('peaks', 0, 0, HORIZON - 46, W, HORIZON - 8);
  paintSky(t, L, fresh); buf.set(back.sky); dreamSky(t); nightSky(t, L); theSun(t, L); if (playing(dream, t)) theSun(t, L, 74); const star = firstStar(t, L); theRange(L); moonOnRange(L); drawOnto('mountains', t, L); { const u = L - X0 + Math.round(look * .7), v = HORIZON + oy - PANO.h + 1; auroraWash(t, v, v + PANO.h, (x, y) => hillCol && hillCol[(y - v) * PANO.w + x + u]); }
  drawClouds(t, L); paintWater(t, L, shore, fresh); if (shore >= 0) buf.set(back.sea.subarray(0, Math.max(0, H - shore) * W), shore * W); moonOnWater(t, L, shore); auroraOnWater(t, L, shore); farShore(L, shore);
  carrier(t, L, shore); freighter(t, L, shore); sails(t, L, shore); waterTaxi(t, L, shore); drawOnto('behindFerry', t, L, shore); ferry(t, L, shore); drawOnto('sea', t, L, shore); flock(t, L); star(); plane(t, L);   // the star is easier to touch than a goose passing in front of it

  for (const z of ZONES) z.behind = M;                // so far it has all been behind the houses, and a click on a house is not a click on the boat
  LIGHTS.forEach(([x0, y0, x1, y1], i) => spotAt('window' + i, M, x0 - 1, y0 - 1, x1, y1)); FLEET.forEach((c, i) => spotAt('car' + i, M, c.x, c.y - c.h, c.x + c.w, c.y));
  layer(mid, midShift, t); windowSpill(M); groundShade(M); treeShade(TREES[3], 292, 40, M); for (const c of FLEET) parkedShade(c, M, c.y, .4);
  auroraWash(t, shore, H); moonEdges(M); lamps(t, M); chevyGarage(t, M); drawOnto('houses', t, M); gulls(t, M); back.all.set(buf); back.zones = ZONES;
}
function show() {                                    // send only the rows that changed, and nothing at all if none did
  const old = back.shown; let a = 0, b = W * H - 1; if (old && old.length === buf.length) { while (a <= b && buf[a] === old[a]) a++; if (a > b) return; while (buf[b] === old[b]) b--; } else back.shown = new Uint32Array(W * H);
  const y0 = a / W | 0, y1 = b / W | 0; back.shown.set(buf.subarray(y0 * W, (y1 + 1) * W), y0 * W); ctx.putImageData(img, 0, 0, 0, y0, W, y1 - y0 + 1);
}
function render(t) {
  LAMPLIT.length = 0; night(t); lookUp(t, Math.round(cx - W / 2));
  const L = Math.round(cx - W / 2), midShift = Math.round(look * 1.6), nearShift = Math.round(look * 2.6), M = L + midShift, N = L + nearShift;
  if (back.t === undefined || back.stale || M !== back.M || L !== back.L || t < back.t || t - back.t > TICK) { back.stale = false; scenery(t, L, M, midShift); } else buf.set(back.all); ZONES = back.zones.slice();

  // across the street
  for (const d of DOORS) shineOn(d.x + 4 - M, d.foot + 8 + oy, 46, 34, .9);
  paperclips(t, oy, FAR); flags(t, M); eagle(t, M); doors(t, M); drawOnto('lawn', t, M); walkers(0, t, M); const unlit = parkedInks(); drawOnto('farPavement', t, M); for (const c of FLEET) facing(c.turned, c.x - M, c.w, () => blit(c.art, c.x - M, c.y + oy, unlit));
  drawTree(TREES[3], midShift, t); smokeFrom(46, 187, t, L); smokeFrom(398, 191, t + 9, L); smokeFrom(183, 169, t + 4, L); smokeFrom(-23, 170, t + 13, L); paperclips(t, oy, STREETWARD); passing(t, M); drawOnto('road', t, M);
  FLEET.forEach((c, i) => { if (ago('car' + i) < 1.1) facing(c.turned, c.x - M, c.w, () => carZone(i, c.x - M, c.y + oy, c.w, c.h * .9)); });

  // our side of the street
  oy -= NARROW;
  for (const c of PARKED) parkedShade(c, M, c.y - 18); treeShade(TREES[0], 336, 44, M);
  for (const c of PARKED) facing(c.turned, c.x - M, c.w, () => { blit(c.art, c.x - M, c.y + oy, c.id === 7 && playing(dream, t) ? parkedInks(PURPLE()) : unlit); if (c.moves) c.moves(t, c.x - M, c.y + oy); carZone(c.id, c.x - M, c.y + oy, c.w, c.h); }); stamp(bikeArt, 410 - M, 354 + oy);
  spotAt('bike0', M, 402, 341, 418, 356);
  LAMPLIT.length = 0; if (lampOn) { pool(mid, 434, 366, 84, 17, NARROW, 13, M); shineOn(432 - N, 392 + oy, 60, 46, 1.7); } bunnies(0, t, M); drawOnto('kerb', t, M); drawTree(TREES[0], nearShift, t); paperclips(t, oy + NARROW, PAVEMENT); climber(t, N, false); walkers(1, t, N); drawOnto('pavement', t, N);

  // our garden
  layer(near, nearShift, t); spotAt('urn', N, 141, 353, 163, 391); spotAt('lamp', N, 424, 343, 441, 399); spotAt('birdhouse', N, 363, 343, 374, 364);
  if (lampOn) lantern(t, N); else grid(429, 435, 351, 360, (x, y) => put(x - N, y + oy, ink(SLATE, 1 + (x + y & 1))));
  climber(t, N, true); tableLights(t, N); driveway(t, N); bunnies(1, t, N); patio(t, N); cat(t, N); picnic(t, N); tableLamps(t, N); zone('picnic', spot[0] - 36, spot[1] - 27, spot[0] + 34, spot[1] + 6); for (const i of [4, 2, 1]) drawTree(TREES[i], nearShift, t);
  drawOnto('path', t, N); if (!petting(t)) kory(t, N); pupRun(t, N); spotAt('angel', N, 201, 374, 223, 410); spotAt('bath', N, 394, 374, 424, 405);   // these stand in front of the dog, so they get the click
  if (petting(t)) kory(t, N); birdhouse(t, N); birds(t, N); drawOnto('hands', t, N); paperclips(t, oy + NARROW, GARDEN); fireflies(t, N); petals(t, N); butterflies(t, N);
  spotAt('blossom1', N, 291, 296, 405, 376, PINKS); spotAt('leaves2', N, -40, 335, 46, 392, MAPLES); spotAt('leaves0', N, 222, 255, 352, 340, GREENS); spotAt('blossom3', N, 480, 333, 592, 390, ROSES); spotAt('bench', N, 498, 387, 527, 403); spotAt('leaves4', N, 510, 200 + NARROW, 625, 275 + NARROW, GREENS);
  oy += NARROW; clipsAloft(t, oy);

  drawOnto('air', t, N); skyWash(); drawOnto('light', t, N); reactions(t); show();
}
function petals(t, L) { for (let i = 0; i < 40; i++) { const q = (t * (.035 + cell(i, 60) * .03) + cell(i, 61)) % 1, x = (i & 1 ? 319 : 480) + cell(i, 62) * 100 - q * 60 * (.6 + cell(i, 63)) + Math.sin(t * 1.3 + i) * 5 - L, y = 290 + cell(i, 64) * 40 + q * 90 + oy; if (q < .9) { const c = q => i & 1 ? ink(WHITE, q) : folk(K.PINK, q); put(x, y, c(6)); if (Math.sin(t * 4 + i) > 0) put(x + 1, y, c(5)); } } }
