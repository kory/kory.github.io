/* ---------- a photograph of a sunset, kept alive: the sky folds slowly, the water below it glitters, and the sun sits in front. Needs three things in scene.json: the photo's own colours (__PAL__), and the picture ---------- */
// sun: where it is, in the world. rise: how many rows higher the photo sits. glow: paint the red around the sun, if it isn't where it was in the photo. picture: the photo itself
const SUN = [0, 0], SUNSET = {rise: 0, glow: false, picture: null};
const PAL = '__PAL__'.split(',').map(h => rgb(parseInt(h, 16))), PACKED = PAL.map(c => { const g = (c[0] + c[1] + c[2]) / 3, q = mix(c.map(v => clamp((g + (v - g) * 1.1) * 1.03, 0, 255)), [255, 190, 200], .05); return pack(q); }), CUBE = new Uint8Array(32768);
for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = (i >> 5 & 31) * 8 + 4, b = (i & 31) * 8 + 4; let m = 1e9; PAL.forEach((c, k) => { const d = (c[0] - r) ** 2 * .9 + (c[1] - g) ** 2 * 1.3 + (c[2] - b) ** 2 * .8; if (d < m) { m = d; CUBE[i] = k; } }); }
fadesAtNight('sky', PACKED, midnight);
const sunny = (x, wide) => Math.exp(-(((x - SUN[0]) / wide) ** 2));                   // 1 below the sun, fading to either side
// the photo, folded by drifting air, and then every dot becomes the nearest of the photo's own colours. Used by the sky and the water
const PHOTO = `
uniform sampler2D PIC, CUBE, INKS; uniform float T, L, OY; uniform vec2 SUN;
vec3 photo(float u, float v) {
  u = abs(u); if (u > 255.) u = 510. - u; u = clamp(u, 0., 254.99); v = clamp(v, 0., 94.99); ivec2 i = ivec2(u, v); vec2 f = fract(vec2(u, v));
  return mix(mix(texelFetch(PIC, i, 0).rgb, texelFetch(PIC, i + ivec2(1, 0), 0).rgb, f.x), mix(texelFetch(PIC, i + ivec2(0, 1), 0).rgb, texelFetch(PIC, i + ivec2(1, 1), 0).rgb, f.x), f.y) * 255.;
}
void nearestOf(vec3 c) { ivec3 q = ivec3(clamp(c, 0., 255.)) >> 3; int i = q.r << 10 | q.g << 5 | q.b, k = int(texelFetch(CUBE, ivec2(i & 255, i >> 8), 0).r * 255. + .5); paint(texelFetch(INKS, ivec2(k, 0), 0).rgb, 1.); }
`;
const SKYWASH = shader(PHOTO + `uniform float LOOK, RISE, GLOWING, N;
void main() {
  float x = float(P.x), wx = x + L + LOOK * .5, wy = float(P.y) - OY, amp = mix(24., 9., clamp(wy / 170., 0., 1.));
  float n1 = smoke(wx * .7 + T * 1.1, wy * 1.7 + T * .35), n2 = smoke(wx * 1.9 - T * .8, wy * 3.6 + 90.), n3 = smoke(wx * .45 - T * .5 + 60., wy * 1.1 + 30.);
  vec3 c = photo(wx * .5 + (n1 - .5) * 9. + (n3 - .5) * 7., (wy + RISE) * .5 + (n2 - .5) * 5. + (n1 - .5) * 4.);
  vec2 from = vec2(wx, wy + 10.) - SUN; if (GLOWING > 0. && abs(from.x) < 230.) { float g = .82 * exp(-from.x * from.x / 15000. - from.y * from.y / 2600.), l = clamp((dot(c, vec3(.4, .5, .1)) - 70.) / 150., 0., 1.); if (g > .02) c = mix(c, mix(vec3(196, 70, 52), vec3(255, 176, 92), vec3(l, l * l, l)), g); }
  float e = (n2 - .5) * amp * 2. + (n1 - .5) * amp + (bay(P.x + int(L), P.y) - .5) * 17., glow = 1. + sin(T * .23) * .03; nearestOf(vec3(c.r * glow + e * 1.15, c.g * glow + e * .85, c.b + e * .6));
  // the photo's few colours and their grain are for the sunset. After dark they would only be patches, so the night sky is just the light of the photo, blurred wide
  if (N > 0.) {
    vec3 soft_ = vec3(0); for (int j = -3; j <= 3; j++) for (int i = -3; i <= 3; i++) soft_ += photo(wx * .5 + float(i) * 5., (wy + RISE) * .5 + float(j) * 4.);
    COLOUR.rgb = mix(COLOUR.rgb, (vec3(8, 13, 36) + dot(soft_, vec3(1. / 147.)) * vec3(.13, .17, .3)) / 255., N);
  }
}`), WATERWASH = shader(PHOTO + `uniform float TOP;
void main() {
  float wx = float(P.x) + L, q = (float(P.y) - TOP) / 32.; vec3 c = photo(wx * .5, 76. - q * 22.); float n = noise(wx * .16 + T * .35, (float(P.y) - OY) * 1.3 - T * .5), sun = exp(-pow((wx - SUN.x) / 60., 2.));
  c = mix(c, vec3(96, 94, 132), .42 - sun * .2 + (n > .6 ? -.24 : n < .36 ? .2 : 0.)); if (n > .74 - sun * .1) c = mix(c, vec3(255, 224, 160), .5); nearestOf(c);
}`);
const photoOf = (t, L) => ({PIC: SUNSET.sheet ||= texture('colour', 256, SUNSET.picture.length / 1024, SUNSET.picture), CUBE: SUNSET.cube ||= texture('byte', 256, 128, CUBE), INKS: liveInks(PACKED), T: t, L, OY: oy, SUN});
/* ---------- painting it ---------- */
const paintSky = (t, L) => wash(SKYWASH, {...photoOf(t, L), LOOK: look, RISE: SUNSET.rise, GLOWING: SUNSET.glow, N: NIGHT.level}, [0, 0, W, SCENE.horizon + oy + 3]);
const paintWater = (t, L, wtop) => wash(WATERWASH, {...photoOf(t, L), TOP: wtop}, [0, wtop, W, wtop + SCENE.water]);
const SUNGOLD = pack([255, 236, 172]), sunOnWater = (t, L, wtop) => lightOnWater(t, SUN[0] - L, wtop, SCENE.water, SUNGOLD, 1 - NIGHT.level, 7);   // it fades as the sun goes down
const HAZE = brush(`vec2 at = vec2(AT) - vec2(96, 30); float l = (1. - length(at / vec2(94, 28))) * K.x + bay(P.x, P.y) - .5; if (l <= 0.) discard; float a = min(11., floor(l * 1.7)); if (a < 1.) discard; paint(l > 3.6 ? C : C2, a / 16.);`),
  DISC = brush(`vec2 at = vec2(AT) - 12.; if (length(at + .5) > 12.) discard; float q = clamp((at.y + 12.) / 12. + (bay(AT.x, AT.y) - .5) * .3, 0., 1.); solid(floor(mix(vec3(255, 242, 178), vec3(255, 172, 72), floor(q * 5. + .5) / 5.)) / 255., 0);`);
function theSun(t, L, aside = 0) {                   // half gone behind the ridge
  const n = NIGHT.level; if (n > .9) return; const sx = SUN[0] + aside - L, sy = SUN[1] + oy + Math.round(n * 26), r = 12, c1 = pack([255, 222, 120]), c2 = pack([255, 160, 66]), lift = ago('sun') < 2 ? 1 + Math.sin(ago('sun') * 1.57) * .5 : 1;
    HAZE(sx - 96, sy - 30, 193, 50, {c: c1, c2, k: [(6 + Math.sin(t * .7) * .6) * lift * (1 - n), 0, 0, 0], flat: true}); DISC(sx - r, sy - r, r * 2, r * 2, {flat: true});
    if (n < .3) zoneAt('sun', sx, sy, r, r, 7);
}
