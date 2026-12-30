/* ---------- soft evening clouds, lit from below by the sun, drifting past and slowly changing shape ---------- */
/* ---------- soft evening cloud, drifting past in front of the mountains ---------- */
// w and h: how big. base: the row it floats on. x: where it starts, v: how fast it goes, seed: any number, for another shape. shady: how dark its underside is, 2 as a rule. Up in a bright sky it takes more to stand out, in front of mountains less
const CLOUDS = [];
const CLOUDINK = [0x75628f, 0x8d7199, 0xac84a2, 0xcf9ca6, 0xecb6a8, 0xffd3b2, 0xffeed4, 0xfffcf4].map(tint);   // mauve where the light can't reach, peach and cream where it can
fadesAtNight('clouds', CLOUDINK, moonlit);
// how thick the cloud is at every dot, from noise laid over itself at ever finer sizes; then how much sunlight gets through to there. Thin parts let the view through
// K: which cloud, how far it has changed, and where the light is, seen from it: the sun, or the moon (lightSpot)
const CLOUD = brush(`
  vec2 size = vec2(BIG - ivec2(1, 0)), at = vec2(AT) - vec2(SLIDE.x, 0), to_ = K.zw - size / 2., ray = vec2(to_.x / max(length(to_), 1.) * .75, -.65); float d = thick(at, size), dither = bay(AT.x, AT.y) - .5; if (d <= 0.) discard;
  float shade = 0.; for (int k = 1; k <= 6; k++) shade += thick(at + ray * float(k) * 1.7, size) - d * .35;
  float low = at.y / size.y, l = floor(min(15., d * 30. + dither * 2.) * (1. - smoothstep(.8, 1., low) * .6)); if (l < 1.) discard;
  paint(ink(clamp(int(floor(6.9 - max(0., shade) * .95 + (heaps(at) - heaps(at + ray * 3.)) * 13. - smoothstep(.42, .9, low) * float(HOW.w) / 10. + dither * .9)), 0, 7)), l / 16.); if (l > 6.) DEPTH = depthOf(127, vec2(0), 0);   // a cloud: see lights.js
  `, `
float heaps(vec2 p) { vec2 off = vec2(cos(K.y) * .22 + K.x * 3.7, sin(K.y) * .22 + K.x); float n = 0., size = 17., much = .5; for (int o = 0; o < 4; o++) { float q = noise(p.x / size + off.x + float(o) * 9., p.y / size * 1.35 + off.y + float(o) * 5.); n += (o > 0 ? 1. - abs(q * 2. - 1.) : q) * much; size *= .5; much *= .5; } return n; }
float thick(vec2 p, vec2 size) {
  if (p.x < 0. || p.y < 0. || p.x >= size.x || p.y >= size.y) return 0.; float u = p.x / size.x * 2. - 1., foot = size.y * .78, crown = pow(max(0., 1. - u * u), .6) * (.3 + .95 * smoothstep(.2, .85, noise(p.x / 15. + K.x * 1.7, 3.) * .7 + noise(p.x / 6. + K.x, 8.) * .3));   // uneven heaps along the top
  float v = p.y < foot ? (foot - p.y) / (foot * max(.05, crown)) : (p.y - foot) / (size.y - foot) * 1.1; return clamp((heaps(p) - .08 - v * v * .62 - pow(abs(u), 5.) * .5) * 3.2, 0., 1.);
}`);
function drawClouds(t, L) {                          // they change shape all the time, too slowly to see it happen
  const [x, row] = lightSpot(), [from, long] = SCENE.drift || [SCENE.left, SCENE.wide]; CLOUDS.forEach((c, i) => {
    const span = long + c.w, at = mod(c.x + t * c.v - from, span) + from - c.w / 2, X = at - L - look * .7, Y = c.base - c.h + oy; zone('cloud' + i, X + c.w * .2, Y + c.h * .3, X + c.w * .8, Y + c.h * .8);
    if (onScreen(X, c.w, 0)) CLOUD(X, Y, c.w + 1, c.h, {row: CLOUDINK, c2: Math.round((c.shady ?? 2) * 10), k: [c.seed, (t / 16 + i * .4) * TURN / 4 % TURN, x - at, row - c.base + c.h], flat: true});
  });
}
