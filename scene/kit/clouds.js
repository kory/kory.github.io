/* ---------- soft evening clouds, lit from below by the sun. They drift and slowly change their shape ---------- */
/* ---------- one cloud ---------- */
// w, h: the size. base: the row of its lower edge. x: the starting position. v: the speed. seed: any number, for another shape. shady: the darkness of its underside, normally 2. Use more in a bright sky and less in front of mountains.
const CLOUDS = [];
const CLOUDINK = [
  0x75628f, 0x8d7199, 0xac84a2, 0xcf9ca6, 0xecb6a8, 0xffd3b2, 0xffeed4, 0xfffcf4,
].map(tint); // Mauve where no light reaches, peach and cream elsewhere.
fadesAtNight('clouds', CLOUDINK, moonlit);
// The thickness of the cloud at every dot, made of noise in several sizes. The light that gets through follows from it. Thin parts are transparent.
// K: the number of the cloud, how far it has changed, and the position of the light relative to it (lightSpot).
const CLOUD = brush(
  `
  vec2 size = vec2(BIG - ivec2(1, 0)), at = vec2(AT) - vec2(SLIDE.x, 0), to_ = K.zw - size / 2., ray = vec2(to_.x / max(length(to_), 1.) * .75, -.65); float d = thick(at, size), dither = bay(AT.x, AT.y) - .5; if (d <= 0.) discard;
  float shade = 0.; for (int k = 1; k <= 6; k++) shade += thick(at + ray * float(k) * 1.7, size) - d * .35;
  float low = at.y / size.y, l = floor(min(15., d * 30. + dither * 2.) * (1. - smoothstep(.8, 1., low) * .6)); if (l < 1.) discard;
  paint(ink(clamp(int(floor(6.9 - max(0., shade) * .95 + (heaps(at) - heaps(at + ray * 3.)) * 13. - smoothstep(.42, .9, low) * K2.x + dither * .9)), 0, 7)), l / 16.); if (l > 6.) DEPTH = depthOf(${CLOUDY}, vec2(0), 0);   // a cloud: see lights.js
  `,
  `
float heaps(vec2 p) { vec2 off = vec2(cos(K.y) * .22 + K.x * 3.7, sin(K.y) * .22 + K.x); float n = 0., size = 17., much = .5; for (int o = 0; o < 4; o++) { float q = noise(p.x / size + off.x + float(o) * 9., p.y / size * 1.35 + off.y + float(o) * 5.); n += (o > 0 ? 1. - abs(q * 2. - 1.) : q) * much; size *= .5; much *= .5; } return n; }
float thick(vec2 p, vec2 size) {
  if (p.x < 0. || p.y < 0. || p.x >= size.x || p.y >= size.y) return 0.; float u = p.x / size.x * 2. - 1., foot = size.y * .78, crown = pow(max(0., 1. - u * u), .6) * (.3 + .95 * smoothstep(.2, .85, noise(p.x / 15. + K.x * 1.7, 3.) * .7 + noise(p.x / 6. + K.x, 8.) * .3));   // uneven heaps along the top
  float v = p.y < foot ? (foot - p.y) / (foot * max(.05, crown)) : (p.y - foot) / (size.y - foot) * 1.1; return clamp((heaps(p) - .08 - v * v * .62 - pow(abs(u), 5.) * .5) * 3.2, 0., 1.);
}`,
);
function drawClouds(t, L) {
  // The shape changes too slowly to be noticed.
  const [x, row] = lightSpot(),
    [from, long] = SCENE.drift || [SCENE.left, SCENE.wide];
  CLOUDS.forEach((c, i) => {
    const span = long + c.w,
      at = mod(c.x + t * c.v - from, span) + from - c.w / 2,
      X = at - L - look * 0.7,
      Y = c.base - c.h + oy;
    zone('cloud' + i, X + c.w * 0.2, Y + c.h * 0.3, X + c.w * 0.8, Y + c.h * 0.8);
    if (onScreen(X, c.w, 0))
      CLOUD(X, Y, c.w + 1, c.h, {
        row: CLOUDINK,
        k2: [c.shady ?? 2, 0, 0, 0],
        k: [c.seed, (((t / 16 + i * 0.4) * TURN) / 4) % TURN, x - at, row - c.base + c.h],
        overlay: true,
      });
  });
}
