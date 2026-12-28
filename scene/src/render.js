/* ---------- the screen ---------- */
const cv = document.getElementById('view'), ctx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'); let W = 0, H = 0, img, buf, cx = 256, oy = 0, clock = 0, aim = 0, look = 0, hillCol = null;
// cx is the middle of the view, in world units: home, plus however far a finger has dragged it
let home = 256, strolled = 0; const stroll = d => { const lo = 14 + W / 2, hi = 616 - W / 2; cx = lo < hi ? clamp(home + strolled + d, lo, hi) : home; if (lo < hi) strolled = cx - home; return lo < hi; };
function resize() {
  const view = cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = Math.max(1, view.width * dpr), h = Math.max(1, view.height * dpr), tall = w / h < .8, most = WORLD - 20;
  let k = Math.max(1, tall ? Math.round(h / 440) : Math.max(Math.round(h / 372), Math.floor(Math.min(w / 500, h / 284)))); if (w / k > most) k = Math.max(k, Math.min(Math.ceil(w / most), Math.floor(h / 320)));   // on very wide screens zoom in a little, but never crop the sky or the garden
  const nw = Math.min(most, Math.ceil(w / k)), nh = Math.ceil(h / k), side = w / k > most ? (w / k - most) / 2 : 0; cv.style.left = side * k / dpr + 'px'; cv.style.width = side ? most * k / dpr + 'px' : ''; cv.parentNode.style.setProperty('--side', side * k / dpr + 'px'); livingRoom(side, nh, k / dpr); const r = cv.getBoundingClientRect();
  if (nw === W && nh === H) return; W = nw; H = nh; cv.width = W; cv.height = H; back.shown = null; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); home = tall ? 206 : 316; stroll(0); oy = tall ? H - 426 : H >= 382 ? H - 398 : Math.round((H - 382) * .84) - 16;
  { const per = r.height / H, x = (SPOTS[0][0] - Math.round(home - W / 2)) * per, y = (SPOTS[0][1] - 11 + oy) * per, hidden = [...document.querySelectorAll('h1, nav')].some(q => { const b = q.getBoundingClientRect(); return b.left - r.left < x + 11 * per && b.right - r.left > x - 11 * per && b.bottom - r.top > y; }), at = SPOTS[hidden ? 1 : 0]; SUN[0] = at[0]; SUN[1] = at[1]; }   // the sun belongs in the red; if the title would cover it, it steps out to the next gap
  bakeShadows(); paintHills(); clearBack();
}
const put = (x, y, c, l = 16) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) { const i = y * W + x; buf[i] = l >= 16 ? c : blend(buf[i], c, l); } };
function paintHills() {                              // every ridge of the real range, lit by the last of the sun
  if (!PANO) return; const {w, h, d} = PANO; hillCol = new Uint32Array(w * h); const R = [[0x434a76, 0x7c80a6], [0x434a76, 0x7c80a6], [0x3a3860, 0x82749c], [0x7672ac, 0xfffaf4]].map(q => q.map(rgb)), gold = rgb(0xffb070), mist = rgb(0xc69cb4), pink = rgb(0xffc4b4);   // foothills, blue forest, bare rock, snow
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[y * w + x]; if (!v) continue; const m = v - 1 >> 3, s = v - 1 & 7, X = x + X0, sun = Math.exp(-(((X - SUN[0]) / 170) ** 2)), low = y / h; let c = mix(...R[m], clamp((s + (bay(x, y) - .5) * .8) / 7)); if (m === 3) c = mix(c, pink, .16); c = mix(c, gold, sun * [.08, .14, .16, .34][m]); c = mix(c, mist, m ? clamp(low - .35) * .6 : clamp(low - .72) * .9); c = mix(c, mix(rgb(0xe2b8b4), rgb(0xffc890), sun), .19 + smooth(.3, .85, low) * .2); hillCol[y * w + x] = pack(c); }
  // the wooded foothills across the water, two rows deep, traced from a photo out of the window
  const FAR_HILLS = [[-210, 22], [-90, 27], [0, 18], [70, 21], [140, 27], [225, 20], [275, 23], [335, 30], [415, 25], [470, 22], [560, 27], [640, 20], [730, 24]], NEAR_HILLS = [[-210, 14], [-120, 21], [-30, 15], [20, 11], [105, 18], [193, 26], [247, 14], [307, 25], [353, 18], [383, 22], [437, 19], [487, 12], [537, 20], [603, 10], [660, 17], [730, 12]];
  const crest = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, p] = pts[i], [b, q] = pts[i + 1]; return lerp(p, q, smooth(0, 1, (x - a) / (b - a))); };
  for (const [pts, dark, lite, k] of [[FAR_HILLS, 0x5a5e88, 0x8482a6, .24], [NEAR_HILLS, 0x2e3658, 0x565e84, .09]]) for (let x = 0; x < w; x++) {
    const X = x + X0, top = crest(pts, X) * .84 + noise(X * .11, k * 40) * 1.6 + noise(X * .6, 9) * .9, slope = crest(pts, X + 5) - crest(pts, X - 5), sun = Math.exp(-(((X - SUN[0]) / 170) ** 2));
    for (let y = Math.max(0, Math.round(h - top)); y < h; y++) { const down = (y - (h - top)) / top, q = clamp(.42 + slope * .045 + (noise(X * .16 + y * .1, y * .3) - .5) * .55 - down * .1 + (y - (h - top) < 1.2 ? .3 : 0) + (bay(x, y) - .5) * .16); let c = mix(rgb(dark), rgb(lite), Math.round(q * 6) / 6); c = mix(c, mix(rgb(0xd6b0b4), rgb(0xffc08c), sun * .35), k + down * down * .16);
      const edge = y - (h - top), wide = Math.exp(-(((X - SUN[0]) / 260) ** 2)), airy = clamp((1 - down) * 1.1) * wide;   // lit from behind: shaded faces, glowing air, a thin bright crest
      c = mix(c, rgb(0x2c2a4e), .16 * down * (1 - wide * .1)); c = mix(c, rgb(0xe88a68), Math.round((airy * (k > .15 ? .1 : .05) + (bay(x, y) - .5) * .05) * 14) / 14); if (edge < 1) c = mix(c, mix(rgb(0xc89aae), rgb(0xe8ac94), wide), .18 + wide * .06); hillCol[y * w + x] = pack(c); }
  }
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
  for (let y = Math.max(p.first, -oy); y < Math.min(h, H - oy); y++) {
    const from = y * w + left, to = (y + oy) * W; for (let x = x0; x < x1; x++) { const c = paint[from + x]; if (c) buf[to + x] = c; }
    const bend = bendAt(y); for (let n = rows[y]; n < rows[y + 1]; n++) { const i = live[n], x = i - from; if (x < x0 || x >= x1) continue; const g = Math.floor(bend * SWAY[x] + stir[n]); let v = d[i]; if (g) { const q = d[i - g]; if (!q || LEAFY[q]) v = q; } if (v) buf[to + x] = LUT[v]; }
  }
}
function rest(T) {                                  // where every joint sits in still air, and which clump it moves with
  T.forEach((b, i) => { const p = T[b.par]; b.sx = p ? p.ex : 0; b.sy = p ? p.ey : 0; b.ex = b.sx + Math.cos(b.a) * b.len; b.ey = b.sy + Math.sin(b.a) * b.len; b.limb = p && p.d < 3 ? p.limb : i; b.leaves = [];
    if (b.d < 4) for (let j = 0; j < 5; j++) {
      const id = i * 7 + j, q = cell(id, 1), reach = 3 + b.d * 1.2, dx = lerp(b.sx, b.ex, q) + (cell(id, 9) - .5) * reach * 2, dy = lerp(b.sy, b.ey, q) + (cell(id, 19) - .5) * reach * 1.7;
      const up = cell(id, 29) * 1.5 + cell(b.limb, 59) * 1.3 + 2.9 - (dy - b.sy) * .06, c = v => ink(T.bloom ? BLOOM : LEAF, clamp(Math.round(v), 0, 7));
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
  const X = T.x - Math.round(cx - W / 2 + shift), Y = T.y + oy; if (X < -190 || X > W + 190) return; if (!T.t || t < T.t || t - T.t > TICK) paintTree(T, t);
  const {w, h, paint} = T, left = X - T.ox, top = Y - T.oy, x0 = Math.max(0, -left), x1 = Math.min(w, W - left); for (let y = Math.max(0, -top); y < Math.min(h, H - top); y++) { const from = y * w, to = (y + top) * W + left; for (let x = x0; x < x1; x++) { const c = paint[from + x]; if (c) buf[to + x] = c; } }
}
const tmp = [0, 0, 0];
const TICK = 1 / 32;                                 // slow things are repainted about 30 times a second, moving things on every frame
const back = {turn: 0}, clearBack = () => { back.t = undefined; back.all = new Uint32Array(W * H); back.sky = new Uint32Array(W * Math.min(H, HORIZON + oy + 3)); back.sea = new Uint32Array(W * 26); };
// sky and water drift so slowly that repainting some of the rows each time looks the same as repainting them all
function paintSky(t, L, fresh) {                     // the photo's light, folded slowly by drifting air
  const glow = 1 + Math.sin(t * .23) * .03;
  for (let y = fresh ? 0 : back.turn; y < back.sky.length / W; y += fresh ? 1 : 4) { const wy = y - oy, amp = lerp(24, 9, clamp(wy / 170));
    for (let x = 0; x < W; x++) { const wx = x + L + look * .5, n1 = smoke(wx * .7 + t * 1.1, wy * 1.7 + t * .35), n2 = smoke(wx * 1.9 - t * .8, wy * 3.6 + 90), n3 = smoke(wx * .45 - t * .5 + 60, wy * 1.1 + 30);
      sampleSky(wx * .5 + (n1 - .5) * 9 + (n3 - .5) * 7, (wy + RISE) * .5 + (n2 - .5) * 5 + (n1 - .5) * 4, tmp);
      const gx = wx - SUN[0], gy = wy - SUN[1] + 10; if (SUN[0] === SPOTS[1][0] && gx > -230 && gx < 230) { const g = .82 * Math.exp(-(gx * gx) / 15000 - gy * gy / 2600), l = clamp((tmp[0] * .4 + tmp[1] * .5 + tmp[2] * .1 - 70) / 150); if (g > .02) { tmp[0] += (lerp(196, 255, l) - tmp[0]) * g; tmp[1] += (lerp(70, 176, l * l) - tmp[1]) * g; tmp[2] += (lerp(52, 92, l) - tmp[2]) * g; } }
      const e = (n2 - .5) * amp * 2 + (n1 - .5) * amp + (BAY[(x & 3) + ((y & 3) << 2)] - .5) * 17; back.sky[y * W + x] = PACKED[nearest(tmp[0] * glow + e * 1.15, tmp[1] * glow + e * .85, tmp[2] + e * .6)]; } }
}
function paintWater(t, L, wtop, fresh) {
  const deep = rgb(0x605e84); for (let y = wtop + (fresh ? 0 : back.turn & 1); y < wtop + 26; y += fresh ? 1 : 2) for (let x = 0; x < W; x++) {
    const wx = x + L, q = (y - wtop) / 22; sampleSky(wx * .5, 76 - q * 22, tmp); const n = noise(wx * .16 + t * .35, (y - oy) * 1.3 - t * .5), sun = Math.exp(-(((wx - SUN[0]) / 60) ** 2)); let c = mix(tmp, deep, .42 - sun * .2 + (n > .6 ? -.24 : n < .36 ? .2 : 0)); if (n > .74 - sun * .1) c = mix(c, [255, 224, 160], .5); back.sea[(y - wtop) * W + x] = PACKED[nearest(c[0], c[1], c[2])]; }
}
let SHORE = null;
function farShore(L, wtop) {                         // the wooded far shore, with its little houses
  if (!SHORE) { SHORE = [];
    const wood = [0x3c4056, 0x474c62, 0x565a70].map(q => pack(rgb(q))), roofs = pack(rgb(0xb4a4b0)), porchlight = pack(rgb(0xffd890));
    for (let wx = X0 - 8; wx < X0 + WORLD + 8; wx++) { const k = 4.6 + noise(wx * .03, 2) * 3 + noise(wx * .55, 5) * 1.8 + (cell(wx, 7) > .7 ? 1 : 0), column = []; for (let j = 0; j < k; j++) { const spot = j > 0 && j < 4 && cell(wx >> 1, j + 30) > .86 && noise(wx * .04, 11) > .42; column.push(spot ? (cell(wx >> 1, j + 60) > .55 ? porchlight : roofs) : wood[j > k - 1.6 ? 2 : noise(wx * .2, j * .5) > .55 ? 1 : 0], spot ? 10 : 16); } SHORE.push(column); } }
  for (let x = 0; x < W; x++) { const column = SHORE[x + L + Math.round(look) - X0 + 8]; if (column) for (let j = 0; j < column.length; j += 2) put(x, wtop + 1 - j / 2, column[j], column[j + 1]); }
}
function theSun(t, L) {                              // half gone behind the ridge
  const sx = SUN[0] - L, sy = SUN[1] + oy, r = 12, c1 = pack([255, 222, 120]), c2 = pack([255, 160, 66]), lift = ago('sun') < 2 ? 1 + Math.sin(ago('sun') * 1.57) * .5 : 1;
    for (let y = -30; y < 20; y++) for (let x = -96; x <= 96; x++) { const d = Math.hypot(x / 94, y / 28), l = (1 - d) * (6 + Math.sin(t * .7) * .6) * lift + bay(x + sx, y + sy) - .5; if (l > 0) put(x + sx, y + sy, l > 3.6 ? c1 : c2, Math.min(11, l * 1.7 | 0)); }
    for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) if (Math.hypot(x + .5, y + .5) <= r) { const q = clamp((y + r) / r + (bay(x, y) - .5) * .3); put(sx + x, sy + y, pack(mix([255, 242, 178], [255, 172, 72], Math.round(q * 5) / 5))); }
    zone('sun', sx - r, sy - r, sx + r, sy + 7);
}
function firstStar(t, L) {                              // the first star of the evening; click it, and the girls at the picnic have something to say
  const x = Math.round(home + W * (W > H ? .36 : .37)) - L, y = W <= H ? 96 : H < 300 ? 13 : 26, a = ago('star'), wish = a < 3 ? 1 - a / 3 : 0, pulse = .5 + .5 * Math.sin(t * 2.3) * Math.cos(t * 1.1), arm = 3 + pulse * 3 + wish * 9, gold = pack([255, 240, 190]), white = pack([255, 255, 250]);
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const l = (1 - Math.hypot(i, j) / (6 + pulse * 2 + wish * 3)) * (5 + pulse * 3 + wish * 5) + bay(x + i, y + j) - .6 | 0; if (l > 0) put(x + i, y + j, gold, l); }
  for (let i = 1; i <= arm; i++) for (const [u, v] of [[i, 0], [-i, 0], [0, i], [0, -i]]) put(x + u, y + v, white, clamp((1 - i / (arm + 1)) * 20, 0, 16) | 0); for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + u, y + v, white, 6 + pulse * 6 | 0); put(x, y, white);
  return () => zone('star', x - 12, y - 12, x + 12, y + 12);
}
function theRange(L) {
  if (hillCol) { const {w, h} = PANO, s = Math.round(look * .7), top = HORIZON + oy - h + 1; for (let y = 0; y < h; y++) { const Y = top + y; if (Y < 0 || Y >= H) continue; for (let x = 0; x < W; x++) { const a = x + L + s - X0; if (a >= 0 && a < w) { const c = hillCol[y * w + a]; if (c) buf[Y * W + x] = c; } } } }
}
// one frame, back to front. L is the world position of the screen's left edge; nearer things slide further when you look around: M for the street, N for our garden
const spotAt = (name, off, x0, y0, x1, y1, inks) => zone(name, x0 - off, y0 + oy, x1 - off, y1 + oy, inks);
function scenery(t, L, M, midShift) {                // everything far or slow: sky, mountains, water, houses, windows
  const shore = HORIZON + oy - 1, fresh = back.t === undefined || Math.abs(t - back.t) > .5 || L !== back.L; back.t = t; back.M = M; back.L = L; back.turn = back.turn + 1 & 3;
  ZONES = []; spotAt('peaks', 0, 0, HORIZON - 46, W, HORIZON - 8);
  paintSky(t, L, fresh); buf.set(back.sky); theSun(t, L); const star = firstStar(t, L); theRange(L);
  LIGHTS.forEach(([x0, y0, x1, y1], i) => spotAt('window' + i, M, x0 - 1, y0 - 1, x1, y1)); FLEET.forEach((c, i) => spotAt('car' + i, M, c.x, c.y - c.h, c.x + c.w, c.y));
  drawClouds(t, L); paintWater(t, L, shore, fresh); if (shore >= 0) buf.set(back.sea.subarray(0, Math.max(0, H - shore) * W), shore * W); farShore(L, shore);
  ferry(t, L, shore); barge(t, L, shore); flock(t, L); star(); plane(t, L);   // the star is easier to touch than a goose passing in front of it

  layer(mid, midShift, t); groundShade(M); treeShade(TREES[3], 292, 40, M); for (const c of FLEET) throwShade(c.art, c.x - M, c.y - 1 + oy, 1, c.y, M, .4);
  lamps(t, M); chevyGarage(t, M); gulls(t, M); back.all.set(buf); back.zones = ZONES;
}
function show() {                                    // send only the rows that changed, and nothing at all if none did
  const old = back.shown; let a = 0, b = W * H - 1; if (old && old.length === buf.length) { while (a <= b && buf[a] === old[a]) a++; if (a > b) return; while (buf[b] === old[b]) b--; } else back.shown = new Uint32Array(W * H);
  const y0 = a / W | 0, y1 = b / W | 0; back.shown.set(buf.subarray(y0 * W, (y1 + 1) * W), y0 * W); ctx.putImageData(img, 0, 0, 0, y0, W, y1 - y0 + 1);
}
function render(t) {
  const L = Math.round(cx - W / 2), midShift = Math.round(look * 1.6), nearShift = Math.round(look * 2.6), M = L + midShift, N = L + nearShift;
  if (back.t === undefined || back.stale || M !== back.M || L !== back.L || t < back.t || t - back.t > TICK) { back.stale = false; scenery(t, L, M, midShift); } else buf.set(back.all); ZONES = back.zones.slice();

  // across the street
  doors(t, M); walkers(0, t, M); for (const c of FLEET) stamp(c.art, c.x - M, c.y + oy);
  drawTree(TREES[3], midShift, t); smokeFrom(46, 187, t, L); smokeFrom(398, 191, t + 9, L); passing(t, M);
  FLEET.forEach((c, i) => { if (ago('car' + i) < 1.1) carZone(i, c.x - M, c.y + oy, c.w, c.h * .9); });

  // our side of the street
  oy -= NARROW;
  for (const [art, x] of [[carArt, 512], [vanArt, 203], [truckArt, 398]]) throwShade(art, x - M, (art === carArt ? 343 : 342) + oy, 1, art === carArt ? 326 : 325, M, .42); treeShade(TREES[0], 336, 44, M);
  stamp(carArt, 512 - M, 344 + oy); stamp(vanArt, 203 - M, 343 + oy); slideDoor(t, 203 - M, 343 + oy); stamp(truckArt, 398 - M, 343 + oy); tailgate(t, 398 - M, 343 + oy); stamp(bikeArt, 410 - M, 354 + oy);
  carZone(5, 512 - M, 344 + oy, 57, 21); carZone(6, 203 - M, 343 + oy, 79, 27); carZone(7, 398 - M, 343 + oy, 82, 30); spotAt('bike0', M, 402, 341, 418, 356);
  drawTree(TREES[0], nearShift, t); walkers(1, t, N);

  // our garden
  layer(near, nearShift, t); spotAt('angel', N, 201, 374, 223, 410); spotAt('urn', N, 141, 353, 163, 391); spotAt('bath', N, 394, 374, 424, 405); spotAt('lamp', N, 424, 343, 441, 399); spotAt('birdhouse', N, 354, 343, 365, 364);
  if (lampOn) lantern(t, N); else for (let y = 351; y < 360; y++) for (let x = 429; x < 435; x++) put(x - N, y + oy, ink(SLATE, 1 + (x + y & 1)));
  patio(t, N); cat(t, N); picnic(t, N); zone('picnic', spot[0] - 36, spot[1] - 27, spot[0] + 34, spot[1] + 6); for (const i of [2, 1]) drawTree(TREES[i], nearShift, t);
  if (!petting(t)) kory(t, N); pupRun(t, N); if (petting(t)) kory(t, N); birdhouse(t, N); birds(t, N); fireflies(t, N); petals(t, N); butterflies(t, N);
  spotAt('blossom1', N, 282, 296, 396, 376, PINKS); spotAt('blossom2', N, -90, 280, 90, 380, PINKS); spotAt('leaves0', N, 222, 255, 352, 340, GREENS); spotAt('leaves4', N, 510, 200 + NARROW, 625, 275 + NARROW, GREENS);
  oy += NARROW;

  reactions(t); show();
}
function lamps(t, L) {                               // windows warm up one by one, and flicker like people live there
  const c = pack([255, 176, 84]); for (const l0 of LIGHTS) {
    const [x0, y0, x1, y1, p] = l0, id = x0 * 7 + y0; if (!l0.glass) windowPaint(l0); if (!l0.glass.length) continue;
    const on = l0[5] ? 0 : still.matches ? 1 : smooth(1 + cell(id, 1) * 9, 2.2 + cell(id, 1) * 9, t), l = Math.min(1.25, p) * on * (.92 + Math.sin(t * 1.7 + id) * .05 + (cell(id, t * 2 | 0) > .93 ? -.12 : 0)); if (l < .05) continue;
    for (const [x, y, b] of l0.glass) put(x - L, y + oy, ink(LAMP, clamp(Math.round(2.4 + l * 3.6 - (y - y0) * .16 + b), 0, 7)), clamp(l * 15, 0, 16) | 0);
    for (const [x, y, q, b] of l0.halo) { const a = q * l + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
  }
}
function windowPaint(l) {                            // the glass you can actually see, and the glow around it
  const [x0, y0, x1, y1] = l; l.glass = []; l.halo = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (mid.at(x, y) - 1 >> 3 === GLASS) l.glass.push([x, y, bay(x, y)]);
  if (l.glass.length < (x1 - x0) * (y1 - y0) * .25) l.glass = [];   // mostly behind a bush
  for (let y = y0 - 7; y < y1 + 12; y++) for (let x = x0 - 9; x < x1 + 9; x++) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1 + 1) / 9, Math.max(y0 - y, 0, y - y1 + 1) / 11); if (d > 0 && d < 1) l.halo.push([x, y, (1 - d) * 3.4, bay(x, y) - .6]); }
}
function smokeFrom(x, y, t, L) { const c = pack([186, 160, 172]); for (let i = 0; i < 13; i++) { const q = (t * .07 + i / 13) % 1, r = 1 + q * 6, X = x - L + q * q * 34 * (.7 + wind(x, t) * .6) + Math.sin(q * 7 + i) * 2, Y = y + oy - q * 34; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b < r * r && bay(X + a | 0, Y + b | 0) < (1 - q) * .62) put(X + a, Y + b, c, 6); } }
const GEESE = Array.from({length: 16}, (_, f) => { // geese heading home: long neck, two-part wings that fold on the way up
  const p = new Sprite(26, 26, 13, 13), a = f / 16 * 6.2832, up = Math.sin(a), tip = Math.sin(a - .9), wing = (dx, s) => { const ex = dx - .5, ey = -up * 4.2, tx = ex + 3.4, ty = ey - tip * 4.6; p.tube(dx, 0, ex, ey, 1.7, 1.4, K.PLUM, s); p.tube(ex, ey, tx, ty, 1.3, .6, K.PLUM, s - .6); }; wing(-.5, 1.6); p.tube(-4, .2, 3, 0, 1, 1.6, K.GREY, 1.6); p.tube(-3, 0, -8.5, -1, .9, .7, K.INK, 2.6); p.put(-10, -1, K.INK, 3); p.tube(3, 0, 5.5, -.2, 1, .7, K.INK, 3); wing(.8, 3); return p; });
function flock(t, L) { const q = (t + 9.5) % 64; if (q > 50) return; for (let i = 0; i < 5; i++) { const k = Math.ceil(i / 2), sd = i & 1 ? 1 : -1, x = 745 - q * 21 + k * 21 - L, y = Math.max(84 + oy, 32) + Math.sin(t * .5) * 4 + k * 8 * sd + k * 2 + Math.sin(t * .9 + i * 2) * 1.5; if (x > -20 && x < W + 20) zone('goose' + i, x - 11, y - 8, x + 8, y + 8), cast(GEESE[Math.floor(t * 15 + i * 5) & 15], x, y, 1); } }
const stamp = (p, x, y) => { for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const v = p.d[b * p.w + a]; if (v) put(x + a - p.ox, y + b - p.oy, LUT[v]); } }, truckArt = (() => { const p = new Sprite(92, 42, 4, 36); truck(p, 0, 0, 82, GREEN); return p; })();
const vanArt = (() => { const p = new Sprite(88, 40, 4, 34); odyssey(p, 0, 0, 79); return p; })();
const bikeArt = (() => { const p = new Sprite(20, 14, 9, 12); for (const x of [-4, 4]) { p.ell(x, -3, 3, 3, DARK, 2); p.ell(x, -3, 1.4, 1.4, WHITE, 5); } p.line(-4, -4, 0, -7, WHITE, 6); p.line(0, -7, 4, -4, WHITE, 6); p.line(-4, -4, -3, -9, WHITE, 6); p.line(-5, -9, -2, -9, TAIL, 6); p.box(1, -9, 4, -8, DARK, 3); return p; })();
const carArt = portrait(58, 30, p => mini(p, 0, 0, 57, TAIL, true)), homeArt = portrait(72, 48, p => iceCream(p, 0, 0, 70));
// who drives by, in order: [what, seconds until the next one, speed]
const TRAFFIC = [['ice cream', 17, 72], ['car', 13, 88], ['bus', 24, 46], ['car', 13, 88]], LAP = TRAFFIC.reduce((n, r) => n + r[1], 0);
const COMMUTERS = [portrait(72, 32, p => wagon(p, 0, 0, 70, SAGE)), portrait(60, 32, p => beetle(p, 0, 0, 58, BLUE)), portrait(72, 32, p => wagon(p, 0, 0, 70, CLAY)), portrait(58, 30, p => mini(p, 0, 0, 56, SLATE))];
function passing(t, L) {
  let q = (t + 4.55) % LAP, n = 0; while (q >= TRAFFIC[n][1]) q -= TRAFFIC[n++][1]; const [kind, , speed] = TRAFFIC[n], x = 700 - q * speed - L, y = 317 + oy, bump = Math.sin(t * 11) > .8 ? 1 : 0; if (x < -120 || x > W + 60) return;
  if (kind === 'bus') schoolBus(t, x, y, bump, L);
  else { const art = kind === 'car' ? COMMUTERS[(Math.floor((t + 4.55) / LAP) * 2 + (n >> 1)) % 4] : homeArt; zone(kind === 'car' ? 'car10' : 'car9', x, y - (kind === 'car' ? 22 : 34), x + art.w - 12, y); throwShade(art, x, y - 2, 1, 317, L, .4); stamp(art, x, y + bump); }
  const c = pack([255, 226, 160]); for (let i = 0; i < 62; i++) { const w = 1.5 + i * .2; for (let j = -w; j <= w; j++) { const l = (1 - i / 62) * 7 * (1 - Math.abs(j) / w * .6) + bay(x - i | 0, j | 0) - .5 | 0; if (l > 0) put(x - i, y - 7 + i * .1 + j, c, l); } }
}
let GLOW = null;
function lantern(t, L) {
  if (!GLOW) { GLOW = []; for (let y = 322; y < 424; y++) for (let x = 392; x < 500; x++) { const d = Math.hypot((x - 432) / 34, (y - 356) / 30), g = Math.hypot((x - 446) / 48, (y - 396) / 20), q = Math.max((1 - d) * 7, (1 - g) * 3), b = bay(x, y) - .6; if (q * 1.06 + b >= 1 && (x < 430 || x > 433 || y < 361)) GLOW.push([x, y, q, b]); } }
  const c = pack([255, 196, 108]), l = 1 + Math.sin(t * 1.3) * .06; for (const [x, y, q, b] of GLOW) { const a = q * l + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
}
function birdhouse(t, L) { const x = 359 + Math.sin(t * .9) * 1.2 - L, y = 352 + oy, q = (m, s) => LUT[1 + m * 8 + s]; for (let i = 0; i < 9; i++) put(359 - L + Math.sin(t * .9) * 1.2 * i / 9, y - 9 + i, q(DARK, 3)); for (let b = 0; b < 8; b++) for (let a = -3; a <= 3; a++) put(x + a, y + b + 3, q(DAFF, a < 1 ? 5 : 3)); for (let b = 0; b < 4; b++) for (let a = -b - 1; a <= b + 1; a++) put(x + a, y + b, q(NAVY, 5 - (a > 1))); put(x, y + 6, q(DARK, 1)); put(x, y + 7, q(DARK, 1)); put(x, y + 9, q(WOOD, 5)); }
function butterflies(t, L) { for (let i = 0; i < 4; i++) { const x = [60, 235, 340, 470][i] + Math.sin(t * .31 + i * 2) * 34 + Math.sin(t * 1.1 + i) * 6 - L, y = 268 + i * 34 + Math.sin(t * .8 + i * 3) * 11 + oy, f = Math.sin(t * 13 + i) > 0, m = [DAFF, LILAC, WHITE, TULIP][i]; put(x, y, ink(DARK, 1)); for (const k of [-1, 1]) { put(x + k, y - 1, LUT[1 + m * 8 + 6]); if (f) { put(x + k * 2, y - 1, LUT[1 + m * 8 + 5]); put(x + k * 2, y - 2, LUT[1 + m * 8 + 7]); } put(x + k, y, LUT[1 + m * 8 + 4]); } } }
function petals(t, L) { for (let i = 0; i < 40; i++) { const q = (t * (.035 + cell(i, 60) * .03) + cell(i, 61)) % 1, x = (i & 1 ? 310 : -40) + cell(i, 62) * 120 - q * (i & 1 ? 70 : -60) * (.6 + cell(i, 63)) + Math.sin(t * 1.3 + i) * 5 - L, y = 290 + cell(i, 64) * 40 + q * 90 + oy; if (q < .9) { put(x, y, ink(BLOOM, 6)); if (Math.sin(t * 4 + i) > 0) put(x + 1, y, ink(BLOOM, 5)); } } }
const RAMPC = [0x5c3c5c, 0x844a62, 0xb45a62, 0xe07454, 0xf79a5e, 0xffbe82, 0xffdca8, 0xfff0cc].map(h => pack(rgb(h))), BANKS = [[150, 24, 34, .34, 61, .16], [110, 18, 20, .5, 67, .52], [190, 26, 25, .27, 71, .84], [84, 15, 64, .62, 79, .36]], CL = {};
function drawClouds(t, L) {                          // low cloud drifting across the face of the range
  BANKS.forEach(([w, h, up, v, seed, at], i) => { const span = SOWN + w, x = ((at * span + t * v) % span) + SOW - w / 2, f = t / 16 + i * .4, n = Math.floor(f), q = smooth(.5, 1, f - n), art = k => CL[i + '_' + k % 4] || (CL[i + '_' + k % 4] = cumulus(w, h, seed, k % 4 * 1.5708, 1)), show = (p, fade) => { for (let b = 0; b < h; b++) { const Y = HORIZON - up - h + b + oy | 0; for (let a = 0; a < w; a++) { const c = p.d[b * w + a]; if (c && bay(a, b) <= fade) put(x + a - w / 2 - L - Math.round(look * .7) + w / 2, Y, RAMPC[c - 1 & 7], 12); } } }; show(art(n), 1); if (q > 0) show(art(n + 1), q); });
}
