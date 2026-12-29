/* ---------- the sky: Kory's own sunset, kept alive ---------- */
const SMOKE = (() => { const w = (x, y, P) => { const i = Math.floor(x), j = Math.floor(y), f = q => q * q * (3 - 2 * q), u = f(x - i), v = f(y - j), g = (a, b) => cell(a % P + 17, b % P + 90); return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; return new Float32Array(65536).map((_, i) => { const x = i & 255, y = i >> 8; return w(x / 16, y / 16, 16) * .55 + w(x / 8, y / 8, 32) * .28 + w(x / 4, y / 4, 64) * .17; }); })(), smoke = (x, y) => SMOKE[(Math.floor(y) & 255) << 8 | Math.floor(x) & 255];
const PAL = '__PAL__'.split(',').map(h => rgb(parseInt(h, 16))), PACKED = PAL.map(c => { const g = (c[0] + c[1] + c[2]) / 3, q = mix(c.map(v => clamp((g + (v - g) * 1.1) * 1.03, 0, 255)), [255, 190, 200], .05); return pack(q); }), CUBE = new Uint8Array(32768);
for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = (i >> 5 & 31) * 8 + 4, b = (i & 31) * 8 + 4; let m = 1e9; PAL.forEach((c, k) => { const d = (c[0] - r) ** 2 * .9 + (c[1] - g) ** 2 * 1.3 + (c[2] - b) ** 2 * .8; if (d < m) { m = d; CUBE[i] = k; } }); }
const nearest = (r, g, b) => CUBE[clamp(r, 0, 255) >> 3 << 10 | clamp(g, 0, 255) >> 3 << 5 | clamp(b, 0, 255) >> 3];
const HORIZON = 174, RISE = 36, SEA = 36, SUN = [99, 140], SPOTS = [[99, 140], [257, 136]];                      // the sky sits a little higher than in the photo, to leave room for bigger mountains
const sunny = (x, wide) => Math.exp(-(((x - SUN[0]) / wide) ** 2));                   // 1 below the sun, fading to either side
let SKY = null, PANO = null;
function sampleSky(u, v, out) { u = Math.abs(u); u = u > 255 ? 510 - u : u; u = clamp(u, 0, 254.99); v = clamp(v, 0, 94.99); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = (j * 256 + i) * 4; for (let c = 0; c < 3; c++) out[c] = (SKY[k + c] * (1 - a) + SKY[k + 4 + c] * a) * (1 - b) + (SKY[k + 1024 + c] * (1 - a) + SKY[k + 1028 + c] * a) * b; }
/* ---------- painting it, frame by frame ---------- */
// sky and water drift so slowly that repainting some of the rows each time looks the same as repainting them all
function paintSky(t, L, fresh) {                     // the photo's light, folded slowly by drifting air
  const glow = 1 + Math.sin(t * .23) * .03;
  for (let y = fresh ? 0 : back.turn; y < back.sky.length / W; y += fresh ? 1 : 4) { const wy = y - oy, amp = lerp(24, 9, clamp(wy / 170));
    for (let x = 0; x < W; x++) { const wx = x + L + look * .5, n1 = smoke(wx * .7 + t * 1.1, wy * 1.7 + t * .35), n2 = smoke(wx * 1.9 - t * .8, wy * 3.6 + 90), n3 = smoke(wx * .45 - t * .5 + 60, wy * 1.1 + 30);
      sampleSky(wx * .5 + (n1 - .5) * 9 + (n3 - .5) * 7, (wy + RISE) * .5 + (n2 - .5) * 5 + (n1 - .5) * 4, tmp);
      const gx = wx - SUN[0], gy = wy - SUN[1] + 10; if (SUN[0] === SPOTS[1][0] && gx > -230 && gx < 230) { const g = .82 * Math.exp(-(gx * gx) / 15000 - gy * gy / 2600), l = clamp((tmp[0] * .4 + tmp[1] * .5 + tmp[2] * .1 - 70) / 150); if (g > .02) { tmp[0] += (lerp(196, 255, l) - tmp[0]) * g; tmp[1] += (lerp(70, 176, l * l) - tmp[1]) * g; tmp[2] += (lerp(52, 92, l) - tmp[2]) * g; } }
      const e = (n2 - .5) * amp * 2 + (n1 - .5) * amp + (BAY[(x & 3) + ((y & 3) << 2)] - .5) * 17; const i = y * W + x; back.sky[i] = PACKED[back.skyTone[i] = nearest(tmp[0] * glow + e * 1.15, tmp[1] * glow + e * .85, tmp[2] + e * .6)]; } }
}
function paintWater(t, L, wtop, fresh) {
  const deep = rgb(0x605e84); for (let y = wtop + (fresh ? 0 : back.turn & 1); y < wtop + SEA; y += fresh ? 1 : 2) for (let x = 0; x < W; x++) {
    const wx = x + L, q = (y - wtop) / 32; sampleSky(wx * .5, 76 - q * 22, tmp); const n = noise(wx * .16 + t * .35, (y - oy) * 1.3 - t * .5), sun = sunny(wx, 60); let c = mix(tmp, deep, .42 - sun * .2 + (n > .6 ? -.24 : n < .36 ? .2 : 0)); if (n > .74 - sun * .1) c = mix(c, [255, 224, 160], .5); const i = (y - wtop) * W + x; back.sea[i] = PACKED[back.seaTone[i] = nearest(c[0], c[1], c[2])]; }
}
let SHORE = null; const SHORES = Uint32Array.from([0x3c4056, 0x474c62, 0x565a70, 0xb4a4b0, 0xffd890].map(tint));   // three kinds of wood, a roof, a porch light
function farShore(L, wtop) {                         // the wooded far shore, with its little houses
  if (!SHORE) { SHORE = [];
    for (let wx = X0 - 8; wx < X0 + WORLD + 8; wx++) { const k = 4.6 + noise(wx * .03, 2) * 3 + noise(wx * .55, 5) * 1.8 + (cell(wx, 7) > .7 ? 1 : 0), column = []; for (let j = 0; j < k; j++) { const spot = j > 0 && j < 4 && cell(wx >> 1, j + 30) > .86 && noise(wx * .04, 11) > .42; column.push(spot ? (cell(wx >> 1, j + 60) > .55 ? 4 : 3) : j > k - 1.6 ? 2 : noise(wx * .2, j * .5) > .55 ? 1 : 0, spot ? 10 : 16); } SHORE.push(column); } }
  for (let x = 0; x < W; x++) { const column = SHORE[x + L + Math.round(look) - X0 + 8]; if (column) for (let j = 0; j < column.length; j += 2) put(x, wtop + 1 - j / 2, SHORES[column[j]], column[j + 1]); }
}
function theSun(t, L, aside = 0) {                   // half gone behind the ridge
  const n = NIGHT.level; if (n > .9) return; const sx = SUN[0] + aside - L, sy = SUN[1] + oy + Math.round(n * 26), r = 12, c1 = pack([255, 222, 120]), c2 = pack([255, 160, 66]), lift = ago('sun') < 2 ? 1 + Math.sin(ago('sun') * 1.57) * .5 : 1;
    for (let y = -30; y < 20; y++) for (let x = -96; x <= 96; x++) { const d = Math.hypot(x / 94, y / 28), l = (1 - d) * (6 + Math.sin(t * .7) * .6) * lift * (1 - n) + bay(x + sx, y + sy) - .5; if (l > 0) put(x + sx, y + sy, l > 3.6 ? c1 : c2, Math.min(11, l * 1.7 | 0)); }
    for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) if (Math.hypot(x + .5, y + .5) <= r) { const q = clamp((y + r) / r + (bay(x, y) - .5) * .3); put(sx + x, sy + y, pack(mix([255, 242, 178], [255, 172, 72], Math.round(q * 5) / 5))); }
    if (n < .3) zoneAt('sun', sx, sy, r, r, 7);
}
const starX = () => Math.round(home + W * (W > H ? .36 : .37));
function firstStar(t, L) {                              // the first star of the evening; click it, and the girls at the picnic have something to say
  const x = starX() - L, y = W <= H ? 96 : H < 300 ? 13 : 26, a = ago('star'), wish = a < 3 ? 1 - a / 3 : 0, pulse = .5 + .5 * Math.sin(t * 2.3) * Math.cos(t * 1.1), arm = 3 + pulse * 3 + wish * 9, gold = pack([255, 240, 190]), white = pack([255, 255, 250]);
  glow(x, y, [-9, 9, -9, 9], gold, (i, j) => (1 - Math.hypot(i, j) / (6 + pulse * 2 + wish * 3)) * (5 + pulse * 3 + wish * 5), x, y);
  for (let i = 1; i <= arm; i++) dots(x, y, CROSS.map(([u, v]) => [u * i, v * i]), white, clamp((1 - i / (arm + 1)) * 20, 0, 16) | 0); dots(x, y, [[1, 1], [-1, 1], [1, -1], [-1, -1]], white, 6 + pulse * 6 | 0); put(x, y, white);
  return () => zoneAt('star', x, y, 12, 12, 12);
}
function smokeFrom(x, y, t, L) { const c = pack([186, 160, 172]); stream(t, 13, .07, (q, i) => { const r = 1 + q * 6, X = x - L + q * q * 34 * (.7 + wind(x, t) * .6) + Math.sin(q * 7 + i) * 2, Y = y + oy - q * 34; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b < r * r && bay(X + a | 0, Y + b | 0) < (1 - q) * .62) put(X + a, Y + b, c, 6); }); }
/* ---------- soft evening cloud, drifting past in front of the mountains ---------- */
const CLOUDS = [{w: 140, h: 34, base: 165, x: 420, v: .34, seed: 5}, {w: 100, h: 25, base: 132, x: 240, v: .5, seed: 23}, {w: 150, h: 35, base: 166, x: -80, v: .27, seed: 41}, {w: 90, h: 22, base: 157, x: 600, v: .42, seed: 67}];
const CLOUDINK = [0xa884a0, 0xbe92a2, 0xd4a2a4, 0xe8b4a6, 0xf6c6ac, 0xffd8b6, 0xffe8c8, 0xfff6e0].map(tint), LIT = {};   // mauve where the light can't reach, peach and cream where it can
// how thick the cloud is at every dot, from noise laid over itself at ever finer sizes; then how much sunlight gets through to there. Thin parts let the view through
function softCloud({w, h, seed}, ph, sun) {
  const D = new Float32Array(w * h), F = new Float32Array(w * h), foot = h * .78, dx = Math.cos(ph) * .22 + seed * 3.7, dy = Math.sin(ph) * .22 + seed;
  const puff = (x, y) => { let n = 0, size = 17, much = .5; for (let o = 0; o < 4; o++) { const q = noise(x / size + dx + o * 9, y / size * 1.35 + dy + o * 5); n += (o ? 1 - Math.abs(q * 2 - 1) : q) * much; size *= .5; much *= .5; } return n; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w * 2 - 1, crown = Math.pow(1 - u * u, .6) * (.3 + .95 * smooth(.2, .85, noise(x / 15 + seed * 1.7, 3) * .7 + noise(x / 6 + seed, 8) * .3)),   // uneven heaps along the top
      v = y < foot ? (foot - y) / (foot * Math.max(.05, crown)) : (y - foot) / (h - foot) * 1.1;
    F[y * w + x] = puff(x, y); D[y * w + x] = clamp((F[y * w + x] + .34 - v * v * .62 - Math.pow(Math.abs(u), 5) * .5 - .42) * 3.2);
  }
  const at = (x, y, S = D) => { x |= 0; y |= 0; return x < 0 || y < 0 || x >= w || y >= h ? 0 : S[y * w + x]; }, far = Math.hypot(sun[0] - w / 2, sun[1] - h / 2) || 1, lx = (sun[0] - w / 2) / far * .75, ly = -.65;
  const tone = new Uint8Array(w * h), solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = at(x, y); if (d <= 0) continue; let shade = 0; for (let k = 1; k <= 6; k++) shade += at(x + lx * k * 1.7, y + ly * k * 1.7) - d * .35;
    const i = y * w + x; tone[i] = clamp(Math.round(6.6 - Math.max(0, shade) * .8 + (F[i] - at(x + lx * 3, y + ly * 3, F)) * 13 - smooth(.5, 1, y / h) * 1.6 + (bay(x, y) - .5) * .9), 0, 7); solid[i] = Math.min(15, d * 17 + (bay(x, y) - .5) * 2) * (1 - smooth(.72, 1, y / h) * .7);
  }
  return {w, h, tone, solid};
}
function drawClouds(t, L) {                          // each has four shapes that melt into one another, relit as it drifts
  CLOUDS.forEach((c, i) => {
    const span = SOWN + c.w, where = t => mod(c.x + t * c.v - SOW, span) + SOW - c.w / 2, f = t / 16 + i * .4, n = Math.floor(f), q = smooth(.3, 1, f - n), X = Math.round(where(t) - L - look * .7), Y = c.base - c.h + oy; zone('cloud' + i, X + c.w * .2, Y + c.h * .3, X + c.w * .8, Y + c.h * .8);
    const art = k => { const side = Math.round((SUN[0] - where((k - i * .4) * 16)) / 40) * 40; return once(LIT, [i, k % 4, side], () => softCloud(c, k % 4 * TURN / 4, [side, SUN[1] - c.base + c.h])); }, a = art(n), b = art(n + 1);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const k = y * c.w + x; if (!a.solid[k] && !b.solid[k]) continue; const l = lerp(a.solid[k], b.solid[k], q); if (l >= 1) put(X + x, Y + y, CLOUDINK[(bay(x, y) < q && b.solid[k] || !a.solid[k] ? b : a).tone[k]], l | 0); }
  });
}
const WISHERS = [['picnic', .4], ['patio1', .7], ['kory', 1]];
hintAt('peaks', 99, `PSST. ${TAP} THE MOUNTAINS. TRUST ME.`, {first: 1, when: () => NIGHT.level > .9 && AURORA.at < NIGHT.at});
hintAt('sun', 3, `THE SUN LOOKS SLEEPY. ${TAP} IT 3 TIMES.`, {first: 2});
hintAt('star', 1, 'MAKE A WISH ON THE STAR.');
clicks({
  star({n, cx, cy}) {                               // everybody whose face is on the screen says it; the star itself only if nobody is
    joy = clock; const r = cv.getBoundingClientRect(), row = y => (y - r.top) / r.height * H, more = document.querySelector('.more'), button = more ? row(more.getBoundingClientRect().top) : H, text = 'WE LOVE YOU PAPA!'; let heard = 0;
    for (const [who, wait] of WISHERS) {
      const z = zoneOf(who); if (!z || !onScreen(middle(z), -6) || z.y0 + 9 > row(innerHeight)) continue;
      heard++; poked[who] = clock + wait - .3; say(text, who, wait, 0, Math.min(0, button - 3 - z.y0));
    }
    if (!heard) say(text, n, .4); sparkle(cx, cy, 18, [8, 20], [.8, 1.6]);
  },
  sun({n, cx, cy}) { sparkle(cx, cy + 2, 30, [22, 40], [1, 1.8], v => -Math.abs(v)); buildUp(n, n, ['GOOD EVENING.', 'ONE MORE AND I AM GOING TO BED.'], () => { NIGHT.on = true; NIGHT.at = clock; play([[n, 'GOODNIGHT!'], ['picnic', 'OOOH...', 3.5]]); }); },
  moon({n, z, cx}) { NIGHT.on = false; NIGHT.at = clock; say('GOOD MORNING! SORT OF.', n); sparkle(cx, z.y0 + 12, 24, [18, 34], [1, 1.8]); },
  peaks({n, x, y}) {
    const at = [x, y]; if (NIGHT.on && NIGHT.level > .6 && clock - AURORA.at > AURORA.stay) { AURORA.at = clock; play([['picnic', 'THE NORTHERN LIGHTS!', 2.6], ['kory', 'WOW. AND NO GPU REQUIRED.', 6]]); return; }
    say('HELLO!', n, 0, 0, 0, at); say('HELLO', n, .8, 26, -7, at); say('HELLO', n, 1.5, -28, -13, at); },
});
