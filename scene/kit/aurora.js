/* ---------- the northern lights, which appear when the mountains are clicked after dark. The curtains hang in a three-dimensional space, sixty miles up. Near folds rise overhead and far ones sink to the horizon.
   Where a fold is seen from its edge, the light is brighter. Everything below takes on their colour ---------- */
const AURORA = act(80, { w: 0, h: 0 }),
  TONES = 96;
const dancing = (t) =>
  t >= AURORA.at ? during(t - AURORA.at, AURORA.stay, 6, 9) * NIGHT.level : 0;
// The fewer lamps there are below, the better the northern lights can be seen. During a power failure they are half as bright again and light up the whole street.
const unspoilt = () => SCENE.defaultPower?.out ?? 0;
const storm = (t) => during(t - AURORA.at - 18, 44, 10, 14); // They begin as a quiet green arc, break up into pink and violet swirls, and then calm down.
// The colour at each height, from the lower edge to the top. One row is for the calm state, one for the peak.
const SKYINKS = [
  [
    [0, [150, 255, 120]],
    [0.1, [70, 255, 120]],
    [0.32, [38, 236, 150]],
    [0.55, [40, 190, 190]],
    [0.78, [84, 110, 214]],
    [1, [130, 60, 190]],
  ],
  [
    [0, [255, 60, 150]],
    [0.08, [255, 110, 170]],
    [0.15, [140, 245, 150]],
    [0.25, [40, 235, 160]],
    [0.36, [70, 150, 235]],
    [0.52, [150, 80, 240]],
    [0.75, [205, 60, 215]],
    [1, [235, 50, 140]],
  ],
].map((stops) =>
  Array.from({ length: TONES }, (_, i) => {
    const q = i / (TONES - 1),
      k = Math.max(
        1,
        stops.findIndex(([at]) => at >= q),
      ),
      [a, c] = stops[k - 1],
      [b, d] = stops[k];
    return mix(c, d, clamp((q - a) / (b - a)));
  }),
);
const CURTAINS = [
  { near: 1.95, sway: 0.62, curls: 4.2, curl: 0.15, bright: 1.05, seed: 1.3, speed: 1 },
  { near: 2.9, sway: 0.7, curls: 6.5, curl: 0.1, bright: 0.8, seed: 6.2, speed: -0.7 },
  { near: 1.45, sway: 0.3, curls: 3.4, curl: 0.17, bright: 0.8, seed: 11.7, speed: 0.6, wild: 1 },
];
// They hang above the whole street, as far away as the stars, and don't move when the visitor looks around. HALF: how far they reach to each side.
// Each curtain consists of thousands of thin rays that add up. Red stores the amount, and green the amount times the height.
const RAYS = shader(
  `flat in vec4 RAY; flat in float BRIGHT_; out vec4 SUM; void main() {
  float up = RAY.y - float(P.y), q = up / RAY.z; if (up < 0. || q > 1.) discard; float off = 1. - abs(float(P.x) - (RAY.x - RAY.w * up)); if (off <= 0.) discard;
  float e = smoothstep(0., .075, q) * (exp(-q * 2.9) + .24 * exp(-sq((q - .5) / .24))) * (1. - smoothstep(.72, 1., q)) * BRIGHT_ * off; SUM = vec4(e, e * q, 0, 0); }`,
  `
uniform float A, WILD, PAN, TALL, MANY, HALF, NEAR, SWAY, CURLS, CURL, SEED, SPEED, SHOWN; flat out vec4 RAY; flat out float BRIGHT_;
void main() {
  gl_Position = vec4(2, 2, 0, 1); float w = float(VIEW.x), h = float(VIEW.y), s = .5 + (float(gl_InstanceID) / MANY - .5) * HALF / 390., slow = A * .05 * SPEED, loose = noise(s * 5. + slow, SEED), turn = s * TURN * CURLS + A * .13 * SPEED + loose * 5. + SEED, reach = CURL * (.3 + WILD * .95) * (.35 + loose * 1.2);
  float across = mix(-1.35, 1.35, s) + sin(turn) * reach + sin(turn * 2.3 + A * .1) * reach * .22, away = NEAR + sin(s * 5.3 + slow * 2.2 + SEED) * SWAY + sin(s * 11. - slow * 1.6) * SWAY * .28 + cos(turn) * reach * NEAR * 1.5;   // where this ray stands
  away = 1.12 + .3 * log(1. + exp((away - 1.12) / .3)); float x0 = w / 2. + across * 289. - PAN; if (x0 < -30. || x0 > w + 30.) return;   // no curtain comes nearer than this, and none stops there abruptly
  float along = s * 46. * sign(SPEED), rays = noise(along * 1.1 + A * .22, SEED + 20.) * .5 + noise(along * 3.7 - A * .3, SEED + 40. + A * .05) * .32 + noise(along * 9. + A * .5, SEED + 60.) * .18, patch_ = WILD * .05 + (1. - WILD * .05) * smoothstep(.24, .6, noise(s * 6.5 - slow * 1.4, SEED + 80. + A * .02));
  float surge = mod(A * .06 * SPEED + SEED, 1.7) - .35, rush = exp(-sq((s - surge) / .09)) * (.4 + WILD), l = SHOWN * (.16 + smoothstep(.32, .74, rays) * .95) * patch_ * (1. + rush * 1.1) * .36; if (l < .006) return;
  float foot = h - TALL * .92 / away - 3., tall = TALL * (.62 + rays * .62 + rush * .2) / pow(away, .7), lean = across * .11 + sin(turn) * .03;   // rays draw together far overhead
  RAY = vec4(x0, foot, tall, lean); BRIGHT_ = l; float x1 = x0 - lean * tall; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1), at = mix(vec2(min(x0, x1) - 2., foot - tall - 1.), vec2(max(x0, x1) + 3., foot + 2.), c); gl_Position = vec4(at / vec2(VIEW) * 2. - 1., 0, 1);
}`,
  '',
);
// The soft light around the curtains is a blurred copy at a sixth of the size. It also provides the amount of light overhead for each column.
const SMALLER = shader(
    `uniform sampler2D FROM; out vec4 SUM; void main() { vec4 s = vec4(0); ivec2 most = textureSize(FROM, 0); for (int j = 0; j < 6; j++) for (int i = 0; i < 6; i++) { ivec2 p = P * 6 + ivec2(i, j); if (p.x < most.x && p.y < most.y) s += texelFetch(FROM, p, 0); } SUM = s / 36.; }`,
    BOX,
    '',
  ),
  BLURRED = shader(
    `uniform sampler2D FROM; uniform ivec2 WAY; out vec4 SUM; const float SHARE[7] = float[7](1., 6., 15., 20., 15., 6., 1.); void main() { vec4 s = vec4(0); for (int i = 0; i < 7; i++) s += texelFetch(FROM, clamp(P + WAY * (i - 3), ivec2(0), VIEW - 1), 0) * SHARE[i]; SUM = s / 64.; }`,
    BOX,
    '',
  ),
  ADDED = shader(
    `uniform sampler2D FROM; out vec4 SUM; void main() { int h = textureSize(FROM, 0).y; float s = 0.; for (int y = 0; y < h; y += 3) s += texelFetch(FROM, ivec2(P.x, y), 0).r; SUM = vec4(s * 7. / float(h), 0, 0, 0); }`,
    BOX,
    '',
  ),
  SPREADOUT = shader(
    `uniform sampler2D FROM; out vec4 SUM; void main() { float s = 0.; for (int i = -30; i <= 30; i++) { int x = P.x + i; if (x >= 0 && x < VIEW.x) s += texelFetch(FROM, ivec2(x, 0), 0).r; } SUM = vec4(s / 61., 0, 0, 0); }`,
    BOX,
    '',
  );
const sumOf = (w, h, smooth) => easel({ light: texture('light', w, h, null, smooth) });
function weave(t, L) {
  const w = W,
    h = (SCENE.horizon + oy) | 0,
    o = AURORA,
    bw = Math.ceil(w / 6),
    bh = Math.ceil(h / 6);
  if (o.w !== w || o.h !== h) {
    for (const q of [o.rays, o.bloom, o.spare, o.over, o.column]) if (q) forget(q);
    Object.assign(o, {
      w,
      h,
      rays: sumOf(w, h),
      bloom: sumOf(bw, bh, true),
      spare: sumOf(bw, bh),
      over: sumOf(w, 1),
      column: sumOf(w, 1),
    });
  }
  flush();
  const a = t - o.at,
    wild = storm(t),
    half = Math.max(SCENE.wide, w) * 0.7,
    many = Math.round(half * 4.74);
  CURTAINS.forEach(({ near, sway, curls, curl, bright, seed, speed, wild: late }, i) =>
    workOut(
      RAYS,
      o.rays,
      w,
      h,
      {
        A: a,
        WILD: wild,
        PAN: L - home + w / 2,
        HALF: half,
        TALL: Math.min(h, w * 0.72),
        MANY: many,
        NEAR: near,
        SWAY: sway,
        CURLS: curls,
        CURL: curl,
        SEED: seed,
        SPEED: speed,
        SHOWN: bright * (late ? wild : 1),
      },
      { n: many, add: true, wipe: !i },
    ),
  );
  const rays = o.rays.light;
  workOut(SMALLER, o.bloom, bw, bh, { FROM: rays });
  workOut(BLURRED, o.spare, bw, bh, { FROM: o.bloom.light, WAY: [1, 0] });
  workOut(BLURRED, o.bloom, bw, bh, { FROM: o.spare.light, WAY: [0, 1] });
  workOut(ADDED, o.column, w, 1, { FROM: rays });
  workOut(SPREADOUT, o.over, w, 1, { FROM: o.column.light });
}
const TONE = texture('colour', TONES, 2, Uint32Array.from(SKYINKS.flat().map(pack))); // The colours: calm in the first row, stormy in the second.
const LAID = `uniform sampler2D RAYS_, TONE; uniform float N, WILD;
vec3 toneAt(float q) {
  q = clamp(q, 0., ${TONES - 1}.); ivec2 i = ivec2(q, 0), next = ivec2(min(i.x + 1, ${TONES - 1}), 0), storm = ivec2(0, 1);
  return mix(mix(texelFetch(TONE, i, 0).rgb, texelFetch(TONE, next, 0).rgb, fract(q)), mix(texelFetch(TONE, i + storm, 0).rgb, texelFetch(TONE, next + storm, 0).rgb, fract(q)), WILD);
}
void lay(float e, float q) {                          // light e, from height q, over a dot of sky or water. As smooth as it gets: no steps, no pattern
  float v = 1. - exp(-e * 1.45); vec3 c = toneAt(q); c += (1. - c) * max(0., v - .8) * 1.3; COLOUR = vec4(c * v + (bay(P.x, P.y) - .5) / 255., v * .55); DEPTH = vec4(0); SAMEGLOW;
}`;
const OVERHEAD = shader(
    LAID +
      `uniform sampler2D BLOOM;
vec2 ray(int x) { return x < 0 || x >= VIEW.x ? vec2(0) : texelFetch(RAYS_, ivec2(x, P.y), 0).rg; }
void main() {
  float haze = .055 * exp((float(P.y) - float(textureSize(RAYS_, 0).y)) / 26.), soft_ = texture(BLOOM, vec2(P) / 6. / vec2(textureSize(BLOOM, 0))).r; vec2 e = ray(P.x) * .26; for (int i = 1; i < 4; i++) e += (ray(P.x - i) + ray(P.x + i)) * float[3](.2, .12, .05)[i - 1];   // rays are soft-edged
  float all = (e.r + soft_ * .42 + haze) * N; lay(all, (e.g * 127. + 34. * (soft_ * .42 + .004)) / (e.r + soft_ * .42 + .004) * ${TONES}. / 128.);
}`,
  ),
  REFLECTED = shader(
    LAID +
      `uniform float T, L, TOP;
void main() {
  float x = float(P.x), y = float(P.y), j = y - TOP; ivec2 size = textureSize(RAYS_, 0), at = ivec2(clamp(P.x + int(nearest(sin(y * 1.9 + T * 1.6 + (x + L) * .03) * (1. + j * .1))), 0, size.x - 1), max(0, size.y - 1 - int(nearest(j * float(size.y) / 40.))));
  vec2 ray = texelFetch(RAYS_, at, 0).rg; float e = ray.r * N * (cell(P.x + int(L) >> 2, P.y * 3 + int(T * 2.5)) > .4 ? 1.1 : .4); if (e <= .02) discard; lay(e, ray.g / ray.r * 127. * ${TONES}. / 128.);
}`,
  );
function northernLights(t, L) {
  const n = dancing(t);
  if (n <= 0) return;
  weave(t, L);
  wash(
    OVERHEAD,
    {
      RAYS_: AURORA.rays.light,
      BLOOM: AURORA.bloom.light,
      TONE,
      N: n * (1 + 0.5 * unspoilt()),
      WILD: storm(t),
    },
    [0, 0, W, AURORA.h],
  );
}
function auroraOnWater(t, L, wtop) {
  // The same light upside down in the water, broken up by ripples.
  const n = dancing(t);
  if (n > 0)
    wash(
      REFLECTED,
      {
        RAYS_: AURORA.rays.light,
        TONE,
        N: n * (1 + 0.5 * unspoilt()),
        WILD: storm(t),
        T: t,
        L,
        TOP: wtop,
      },
      [0, wtop + 1, W, wtop + SCENE.water],
    );
}
// They light everything below, like the sun and the moon do (lights.js): three wide lights high up that move and pulse slowly, green at first and violet at the peak.
casts((t) => {
  const n = dancing(t);
  return n <= 0
    ? []
    : [0, 1, 2].map((i) => ({
        x: W * (0.17 + 0.33 * i) + Math.sin(t * 0.07 + i * 2) * W * 0.12,
        colour: mix([0.22, 1, 0.5], [0.72, 0.4, 1], storm(t) * 0.75),
        strong: n * (0.36 + 0.1 * Math.sin(t * 0.31 + i * 2.1)) * (1 + 1.1 * unspoilt()),
        lights: 0.3 + 0.25 * unspoilt(),
        high: 72,
        reach: W * 0.22,
        row: SCENE.horizon - 34 + oy,
      }));
});
