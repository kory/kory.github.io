/* ---------- light you can see: glows, halos and beams, on a layer of their own. And smoke, which is paint ---------- */
// Light isn't paint. It has a layer of its own, a colour and an opacity for every dot, and is laid over the finished picture at the very end (show, gpu.js). So it stays soft whatever it falls on, and whatever is painted in front of it afterwards covers it
// one dot of it. l: how strong, 0 to 16, and anything in between
const GLEAM = brush(`shine(C, L);`),
  gleam = (x, y, c, l) => {
    if (l >= .1) GLEAM(x, y, 1, 1, { c, l: Math.min(l, 16) });
  };
const soft = (q) => q < 1 ? (1 - q * q) ** 2 : 0; // from 1 in the middle to 0 at the edge, without a corner anywhere
// round
const SHEEN = brush(
  `vec2 q = (vec2(AT) + floor(-K.xy) - SLIDE) / K.xy; float near = 1. - dot(q, q); if (near <= 0.) discard; shine(C, near * near * K.z);`,
);
const sheen = (x, y, rx, ry, c, strong) => {
  const a = Math.floor(-rx), b = Math.floor(-ry);
  if (strong > .1) {
    SHEEN(x + a, y + b, Math.floor(rx) - a + 2, Math.floor(ry) - b + 2, { c, k: [rx, ry, strong, 0] });
  }
};
// something that shines, and lights up what is around it (lights.js). It belongs to whatever was painted just before it, like any other detail. If it hangs in the air by itself, say where: groundedAt
const halo = (x, y, rx, ry, c, strong, row) => {
  sheen(x, y, rx, ry, c, strong);
  light(x, y, Math.max(rx, ry) * 2 + 8, c, strong * .018, row);
};
// a headlamp shining to the left: how far, how wide at the end, how much it points down
const BEAMS = brush(`
  float i = float(AT.x) - K.x - SLIDE.x, j = float(AT.y) - K.y - 2. - SLIDE.y, q = -i / K.x; if (q < 0. || q > 1.) discard; float off = abs(j - q * K.w) / (1.6 + q * K.y);
  if (off >= 1.) discard; float soft = 1. - off * off; shine(C, soft * soft * pow(1. - q, 1.5) * K.z);`);
const beam = (x, y, long, wide, c, strong, drop = 0) => {
  long = Math.round(long);
  wide = Math.ceil(wide);
  if (strong > .1) {
    BEAMS(x - long, y - wide - 2, long + 2, wide * 2 + 6 + Math.ceil(drop), {
      c,
      k: [long, wide, strong, drop],
    });
  }
};
// not light but paint: a soft cloud of smoke, steam or dust, dithered. u, v: where the dither starts, so it can stay put while the cloud moves
const PUFFED = brush(`
  ivec2 at = AT + ivec2(trunc(-K.xy)); int uv = int(K.w);
  float l = floor((1. - length((vec2(at) - SLIDE) / K.xy)) * K.z + bay(at.x + (uv & 3), at.y + (uv >> 2)) - .6); if (l < 1.) discard; paint(C, l / 16.);`);
const puff = (x, y, rx, ry, c, strong, u = 0, v = 0) => {
  const a = Math.trunc(-rx), b = Math.trunc(-ry);
  PUFFED(x + a, y + b, Math.floor(rx) - a + 2, Math.floor(ry) - b + 2, {
    c,
    k: [rx, ry, strong, (u & 3) + (v & 3) * 4],
  });
};
// the sun or the moon on water: a path of glitter from the horizon towards us. x: right below it, top: where the water begins, deep: how many rows of it there are
// the further down, the wider: broken up by the ripples, and densest in the middle
const LIGHTPATH = brush(`
  float k = float(AT.y) + 1., t = K.x, wide = 3. + K.w + k * .62 + sin(k * 1.3 + t * 1.1) * 1.6, u = float(AT.x) - 74. - sin(k * .8 + t * 1.4) * (1. + k * .06), off = abs(u) / wide; if (off > 2.4) discard;
  if (cell(int(nearest(u)) + 600 >> 1, int(k) * 7 + int(t * 3. + cell(int(k), 260) * 3.)) >= (off < 1. ? .6 - off * .24 : .4 / (off * off * 1.6))) discard;
  float l = floor((off < 1. ? 14. - off * 6. : 6.) * (1. - k / K.z * .35) * K.y); if (l < 1.) discard; paint(C, l / 16.);`);
const lightOnWater = (t, x, top, deep, c, strong, wider = 0) => { // wider: by how many dots, where it begins
  if (strong < .1) return;
  sheen(x, top + 12, 70, 20, c, 4 * strong);
  LIGHTPATH(Math.round(x) - 74, top + 1, 149, deep - 1, { c, k: [t, strong, deep, wider] });
};
// whatever stands on the water is mirrored in it: every dot of water looks whether something is right above it, as high above its waterline as we are below. Darker than the thing itself, shaken by the ripples, and fainter the further down. The scene only says when all of it has been painted
// SQUASHED: how much shorter than the thing itself. TALLEST: how high up something still shows
const SQUASHED = .7,
  TALLEST = 30,
  MIRRORED = shader(`uniform sampler2D PICTURE, SEEN; uniform float T, N; uniform int TOP, FROM;
void main() {
  if ((deepOf(texelFetch(SEEN, P, 0)) & 1) == 0) discard;
  for (int k = 1; k < ${Math.ceil(TALLEST * (1 + SQUASHED))}; k++) {
    int y = P.y - k; if (y < TOP - ${TALLEST}) break;
    int d = deepOf(texelFetch(SEEN, ivec2(P.x, y), 0)), foot = (d >> 1) - 64; if ((d & 1) == 1 || foot <= TOP || foot >= P.y) continue;
    // something stands here, and this is its waterline. Now the ripples, and what is really mirrored
    float below = float(P.y - foot); int x = P.x + int(nearest(sin(below * 1.7 + T * 1.6 + float(P.x + FROM) * .05) * min(1.6, .3 + below * .14))), up = foot - int(below / ${SQUASHED}); if (x < 0 || x >= VIEW.x || up < 0) discard;
    int m = deepOf(texelFetch(SEEN, ivec2(x, up), 0)); if (m != d) discard;
    // broken up by the waves, in patches that turn into each other slowly. Far out they must never jump from bright to dark, or the whole horizon flickers
    float swell = T * .45 + cell(P.x + FROM >> 2, P.y) * 7.; int now = int(floor(swell)), at_ = P.x + FROM >> 2; float broken = mix(cell(at_, P.y * 3 + now * 7) > .22 ? 1. : .45, cell(at_, P.y * 3 + now * 7 + 7) > .22 ? 1. : .45, smoothstep(0., 1., fract(swell)));
    float strong = .82 * (1. - below / ${(TALLEST * SQUASHED).toFixed(1)}) * broken; if (strong < .04) discard;
    // after dark every ship brings the light of its own lamps, broken up by the ripples (kit/boats.js). That stays on top, and so does the moon's: only the dark hull is mirrored below it
    vec3 c = texelFetch(PICTURE, ivec2(x, up), 0).rgb, here = texelFetch(PICTURE, P, 0).rgb; strong *= 1. - N * smoothstep(.34, .5, max(here.r, here.g)); c = mix(c, min(c, vec3(.3, .36, .56)), N);
    if (strong < .04) discard; paint(c * vec3(.58, .55, .66), strong); SAMEGLOW; return;
  }
  discard;
}`);
function mirrored(t, top, L) { // L: how far the view has moved. The ripples belong to the water, not to the screen
  if (!SCENE.water) return;
  lookAgain();
  wash(MIRRORED, { SEEN: LAYER.seen.layers[0], T: t, N: NIGHT.level, TOP: top, FROM: -dotAt(-L) }, [
    0,
    top + 1,
    W,
    top + SCENE.water,
  ]);
}
