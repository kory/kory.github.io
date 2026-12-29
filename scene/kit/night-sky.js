/* ---------- stars, a moon with her real seas and craters, and both again on the water ---------- */
// the seas are where they really are, and the bright craters with their rays
const SEAS = [[-.3, -.46, .36, .28], [.22, -.4, .2, .19], [.4, -.1, .26, .2], [.74, -.3, .11, .15], [.64, .12, .14, .22], [.44, .28, .11, .12], [-.66, -.08, .22, .46], [-.36, -.02, .22, .2], [-.56, .42, .13, .13], [-.18, .34, .26, .18], [0, -.8, .4, .06]], RAYED = [[-.1, .7, .1, .62], [-.32, -.14, .07, .22], [-.62, -.12, .05, .14], [-.7, -.42, .05, .1]];
const MOONFACE = (() => { const r = 12, out = image(25, 25, new Uint32Array(625)); for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
  const x = u / (r + .2), y = v / (r + .2), far = Math.hypot(x, y); if (far > 1.01) continue; let sea = 0, bright = 0; for (const [a, b, p, q] of SEAS) sea = Math.max(sea, clamp((1.25 - Math.hypot((x - a) / p, (y - b) / q)) * 2)); for (const [a, b, core, long] of RAYED) { const d = Math.hypot(x - a, y - b), spoke = Math.abs(Math.sin(Math.atan2(y - b, x - a) * 4 + a * 9)); bright = Math.max(bright, d < core ? 1 : d < long && spoke > .93 ? .5 * (1 - d / long) + .15 : 0); }
  const l = clamp(sea * .62 * (1 - bright) + clamp((far - .72) * 1.3) * .5 + noise(u * .5 + 9, v * .5) * .16 - bright * .2 + (bay(u + 64, v + 64) - .5) * .13); out.paint[(v + r) * 25 + u + r] = pack(mix([255, 251, 232], [142, 146, 172], l)); } return out; })();
const MOONDISC = brush(`vec4 c = picture(AT); if (c.a == 0.) discard; paint(c.rgb, 1.);`);
const STARS = pack([235, 240, 255]), skySpan = () => Math.max(SCENE.wide, W + 60), starCount = () => Math.round(150 * skySpan() / W), twinkle = (i, t, L) => [mod(cell(i, 143) * skySpan() - L, skySpan()) - 2, cell(i, 140) * (SCENE.horizon + oy - 30), clamp(NIGHT.level * 2 - 1) * (6 + cell(i, 141) * 10) * (.7 + .3 * Math.sin(t * (1 + cell(i, 142) * 2) + i)) | 0];   // where the i-th star is, and how bright just now
function nightSky(t, L, between) {                            // stars, and a moon that comes up as the sun goes down
  const n = NIGHT.level; if (!n) return; for (let i = 0, n = starCount(); i < n; i++) { const [x, y, l] = twinkle(i, t, L); if (l >= 1) put(x, y, STARS, l); }
  if (between) between(); const x = SCENE.moon() - L, y = Math.round(lerp(SCENE.horizon + oy + 14, W > H ? 52 : 118, n)), r = 12; sheen(x, y, 42, 42, pack([190, 205, 255]), 5 * n); MOONDISC(x - 12, y - 12, 25, 25, {art: MOONFACE});
  if (n > .5) zoneAt('moon', x, y, 12, 12, 12);
}
casts((t, L) => NIGHT.level > .05 ? [[SCENE.moon() - L, [.34, .54, 1], .3 * NIGHT.level, .3]] : []);
/* ---------- moonlight: a path of glitter on the water, and a silver edge on every roof and treetop, brightest right below it ---------- */
const SILVER = pack([214, 228, 255]);
// one star, and the evening star, upside down in the water
const INRIPPLES = brush(`int i = int(K.y); if (cell(i * 5 + AT.y, int(K.x * 2.5 + cell(i, 261) * 4.)) <= .22) discard; int u = AT.x - 3 - int(floor(sin(K.x * 1.9 + K.y + float(AT.y) * 1.4) * 1.3)); float l = u == 0 ? min(16., K.z * (1.25 - float(AT.y) * .24)) : u == 1 && AT.y == 0 && K.z > 7. ? K.z * .7 : 0.; if (l < 1.) discard; paint(C, floor(l) / 16.);`),
  EVENINGPATH = brush(`int k = AT.y + 2; float f = float(k); if (cell(k, int(K.x * 2.6 + cell(k, 262) * 3.)) <= .3) discard; int u = AT.x - 6 - int(floor(sin(f * 1.1 + K.x * 1.7) * (.6 + f * .06))); float l = u == 0 ? K.y * (1. - f / K.z * .6) : u == 1 && (k & 1) == 1 ? K.y * .55 : 0.; if (l < 1.) discard; paint(C, floor(l) / 16.);`);
// the further down, the wider: broken up by the ripples, and densest in the middle
const MOONPATH = brush(`
  float k = float(AT.y) + 1., t = K.x, wide = 3. + k * .62 + sin(k * 1.3 + t * 1.1) * 1.6, u = float(AT.x) - 74. - sin(k * .8 + t * 1.4) * (1. + k * .06), off = abs(u) / wide; if (off > 2.4) discard;
  if (cell(int(nearest(u)) + 600 >> 1, int(k) * 7 + int(t * 3. + cell(int(k), 260) * 3.)) >= (off < 1. ? .6 - off * .24 : .4 / (off * off * 1.6))) discard;
  float l = floor((off < 1. ? 14. - off * 6. : 6.) * (1. - k / K.z * .35) * K.y); if (l < 1.) discard; paint(C, l / 16.);`);
 function moonOnWater(t, L, wtop, evening) {
  const n = NIGHT.level; if (n < .1) return; const mx = SCENE.moon() - L; sheen(mx, wtop + 12, 70, 20, SILVER, 4 * n);
  const sky = SCENE.horizon + oy; for (let j0 = 0, all = starCount() * 2; j0 < all; j0++) { const i = j0 >> 1, again = j0 & 1;   // every star again, upside down, trembling, and twinkling when it does; the brighter ones smear into a short streak
    const [x0, y, l] = twinkle(i, t, L), x = again ? mod(x0 + skySpan() * .37, skySpan()) : x0; if (l < 4) continue; const k = 2 + (again ? cell(i, 263) : 1 - y / sky) * (SCENE.water - 7), long = l > 11 ? 4 : l > 7 ? 3 : 2; INRIPPLES(x - 3, wtop + k, 8, long, {c: STARS, k: [t, i, l, 0]});
  }
  if (evening !== undefined) EVENINGPATH(evening - 6, wtop + 2, 14, SCENE.water - 6, {c: STARS, k: [t, 11 * n, SCENE.water, 0]});   // the evening star has a path of its own
  MOONPATH(Math.round(mx) - 74, wtop + 1, 149, SCENE.water - 1, {c: SILVER, k: [t, n, SCENE.water, 0]});
}
