/* ---------- light. Every dot on the canvas has a colour and a depth: the row of the screen where the thing it belongs to touches the ground, and whether it lies flat or stands up (draw.js). So there is one pass at the very end, and one rule for everything: how far is it, really, from each light?
   What stands up shows us its front. A light in front of it lights that; a light behind it only catches its edges. The ground takes light from everywhere. Nothing here knows about cars, houses, trees or people.
     halo(x, y, rx, ry, colour, strong)               something that shines: draws its glow, and lights up whatever is around it
     light(x, y, reach, colour, strong, row)          the same without the glow. row: where on the ground it is, if not just below. {inside: true}: in a car, say. A line of light, like a trail of fire, is many of them (gags/timejump.js)
     torch(x, y, reach, colour, strong, row, way)      one that shines in one direction: way is -1 for left, 1 for right
     beacon(x, y, reach, [colours], strong, row)      one that turns
     a lamp of any kind: fixture (fixtures.js). It switches itself off when the power is out
     casts((t, L) => [{x, colour, strong, ...}])      endlessly far away: the sun, the moon, fireworks. All it can say is at FARLIGHT
   In glow.js: sheen is a halo that doesn't light its surroundings, for whatever blinks, because light must never flash; beam is a headlamp. Glows are laid over the picture afterwards and never lit themselves. puff is smoke and steam, which is paint.
   Say it again on every frame. A colour is a packed one, or [red, green, blue] from 0 to 1 ---------- */
const ROW = 1.7; // one row of ground, further away, is as far as this many dots to the side
let SHINE = [], LAMPS = []; // what shines on this frame: from endlessly far away, and here
const tintOf = (c) => {
  if (typeof c !== 'number') return c;
  const all = bytes(c), most = Math.max(...all, 1);
  return all.map((v) => v / most);
};
// row: where on the ground it is. way: it only shines to the left (-1) or to the right (1). inside: it is inside something that stands on that row, a car say, and lights that and nothing else
function light(x, y, reach, colour, strong = 1, row = y + 5, { way = 0, inside = false } = {}) {
  if (mirror) {
    x = mirror - x;
    way = -way;
  }
  strong *= share;
  if (veil) strong *= veil.share(x, y); // it dissolves together with whatever carries it
  if (!(strong >= lerp(.35, .02, Math.min(1, NIGHT.lamps * 5)))) return; // by day the faint ones make no difference. Written like this, it also stops what isn't a number at all: one of those would spread over the whole picture
  if (!onScreen(x, reach)) return;
  if (LAMPS.length < MANY) LAMPS.push([x, y, reach, tintOf(colour), strong, row, way, +inside]);
}
const WIDEST = .85, FULL = .98; // the cone of a torch, for whatever stands: how straight ahead it has to be to get any light, and to get all of it (1 is dead ahead)
const SPREADS = .146, STRAYS = .62, SINKS = .0077; // its beam: how much wider it gets with every dot, and how far down it has come by then, as a share of how high the lamp is. STRAYS: how wide the light is that strays from it, fainter and fainter. It gets under parked cars, and their wheels throw shadows in it
// how much light falls on every dot, added up lamp by lamp: each is a box around it, and looks at the depth of what it falls on
// an edge: whatever is just above, or beside it on the side of the light, is a good deal further away. 1 is the outermost dot, .45 the one inside it. Rows get shorter towards the horizon, so out on the water a couple of them are already a long way
const EDGES = `
uniform sampler2D DEEP; uniform float HORIZON;
int at(int x, int y) { return deepOf(texelFetch(DEEP, ivec2(clamp(x, 0, VIEW.x - 1), max(y, 0)), 0)); }
int beyond(int d) { return int(ceil(float(d) - clamp((float(d) - HORIZON) * .22, 3., 16.))); }
int made(int x, int y) { return int(texelFetch(DEEP, ivec2(clamp(x, 0, VIEW.x - 1), max(y, 0)), 0).b * 1023. + .5); }   // of what
bool rim(ivec2 p, int a, int side) {
  if (p.y < 3) return false; int m = made(p.x, p.y), up = at(p.x, p.y - 1), by = at(p.x + side, p.y);
  return up < a && at(p.x, p.y - 2) < a && (made(p.x, p.y - 1) != m || up < a - 110) || by < a && (made(p.x + side, p.y) != m || by < a - 110);   // a seam between two bushes of the same green is not an edge
}
float onEdge(ivec2 p, int d, int side) {
  int m_ = made(p.x, p.y); if (${EDGELESS.map((m) => `m_ == ${m}`).join(' || ')}) return 0.;
  int a = beyond(d); if (rim(p, a, side)) return 1.; if (p.y < 3) return 0.; int m = made(p.x, p.y);
  return at(p.x, p.y - 2) < a && at(p.x, p.y - 3) < a && made(p.x, p.y - 2) != m || at(p.x + side * 2, p.y) < a && made(p.x + side * 2, p.y) != m ? .45 : 0.;
}
`;
// shadows: is anything in the way between a dot (from) and the light (to)? Both are [across, the row of the ground it is above, how high], and so is every step between them. Something is there if what the picture shows at that spot stands on that very row.
// size: how big the lamp itself is, from its middle to its edge. Whatever is inside that is the lamp, and not in its own way. Everything else is, and be it the post it hangs on or the truck it sits on. Whatever is nearer to the dot throws a darker shadow. A lamp needs some strength for it (STRONG), or every firefly would throw them
const STRONG = .22,
  BLOCKS = `
float blocked(vec3 from, vec3 to, float size, bool stands) {
  vec3 way = to - from; float far = length(vec2(way.x, way.y * ${ROW})), high = abs(way.z) * .6; int many = int(clamp(max(far, high) / 2.5, 4., 72.)); float each = 1. / float(many), begin = .5 * each;
  for (int i = 0; i < many; i++) {
    float s = begin + float(i) * each; vec3 at_ = from + way * s; float gone = far * s; if (gone < 2.) continue; if (at_.y - at_.z < 0.) break;
    int d = at(int(at_.x), int(at_.y - at_.z)); if (d == 0 || isFlat(d)) continue; float foot = float(rowOf(d));
    if (abs(foot - at_.y) > 1.6 || stands && abs(foot - from.y) < 2. && gone < 16. || length((to - at_) * vec3(1, ${ROW}, 1)) < size) continue;
    return 1. - .45 * min(1., gone / 90.);
  }
  return 0.;
}
`;
const LAMPLIGHT = shader(
  EDGES + BLOCKS + `
flat in vec4 A; flat in vec4 TINT; flat in vec4 MORE; out vec4 SUM;
void main() {
  int deep = at(P.x, P.y); if (deep == 0) discard; bool lies = isFlat(deep);
  float foot = float(rowOf(deep)), rr = 1. / (A.z * A.z), dh = foot - float(P.y) - (MORE.x - A.y), away = (MORE.x - foot) * ${ROW}, off = away * away + dh * dh, dx = float(P.x) - A.x;
  if (MORE.w == 1. && (lies || abs(foot - MORE.x) > 1.)) discard;   // a light inside something stays in there
  float near = 1. - off * rr - dx * dx * rr; if (near <= MORE.z) discard;
  float l = near * near, share = A.w * (lies || away >= 26. && MORE.y == 0. ? 1. : away < 0. ? max(0., .6 + away * .12) : .6 + away * .015);
  // a torch: the ground is lit exactly where the beam is seen to fall on it (SPREADS, SINKS: the same ones as for the beam that is painted, road.js). Whatever stands is lit if it is straight ahead, and the more the light only grazes it, the less of it there is
  if (MORE.y != 0.) {
    float d = abs(dx), ahead = (d / sqrt(dx * dx + off + 1.) - ${WIDEST}) / ${
    (FULL - WIDEST).toFixed(2)
  }, down = float(P.y) - A.y - (MORE.x - A.y) * d * ${SINKS}, aside = down / (1.6 + d * ${SPREADS}), far_ = down / (1.6 + d * ${STRAYS});
    if (lies ? abs(far_) >= 1. : ahead <= 0.) discard; float beam_ = max(0., 1. - aside * aside);
    l *= lies ? max(beam_ * beam_, smoothstep(5., 60., d) * (1. - far_ * far_)) : smoothstep(0., 1., ahead); if (!lies) share = A.w * max(0., away) / sqrt(dx * dx + off + 1.);
  }
  // whatever stands beside it is half lit; in front of it, a dark back with a bright edge. A torch shines along whatever is beside it: that gets an edge, too
  float rim = !lies && (away < 0. || MORE.y != 0. && away < 6.) ? A.w * 2. * onEdge(P, deep, dx > 0. ? -1 : 1) * l : 0.; l *= share;
  // a headlamp shines flat along the road, and so right through under a parked car: every wheel has a shadow of its own
  if (A.w > ${STRONG} && A.z > 34. && l + rim > .02) { float open = 1. - .92 * blocked(vec3(P.x, foot, foot - float(P.y)), vec3(A.x, MORE.x, (MORE.x - A.y) * (MORE.y != 0. && lies ? .22 : 1.)), MORE.y != 0. ? 5. : 8., !lies); l *= open; rim *= open; }
  SUM = vec4(TINT.rgb * l, rim);   // rim: the bright edges, apart from the rest, so that they stay sharp (falls)
}`,
  `
layout(location = 0) in vec4 A_; layout(location = 1) in vec4 T_; layout(location = 2) in vec4 M_; flat out vec4 A; flat out vec4 TINT; flat out vec4 MORE;
void main() {
  A = A_; TINT = T_; MORE = M_; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); float reach = A.z * sqrt(1. - MORE.z), tall = reach * (MORE.y != 0. ? .62 : 1.17);
  vec2 from = ceil(vec2(MORE.y > 0. ? A.x : A.x - reach, A.y - tall)), to = floor(vec2(MORE.y < 0. ? A.x : A.x + reach, A.y + tall)) + 1.;
  gl_Position = vec4((from + c * (to - from)) / vec2(VIEW) * 2. - 1., 0, 1);
}`,
  '',
);
let lightList = null;
const MANY = 400, LIGHTDATA = new Float32Array(MANY * 12);
function addUp() {
  if (!usable(LAMPLIGHT)) return;
  let n = 0;
  for (const [x, y, reach, [r, g, b], strong, row, way, inside] of LAMPS) {
    LIGHTDATA.set([x, y, reach, strong, r, g, b, 0, row, way, Math.min(.9, Math.sqrt(.012 / strong)), inside], n++ * 12);
  }
  if (!lightList) {
    lightList = { ways: gl.createVertexArray(), all: gl.createBuffer() };
    gl.bindVertexArray(lightList.ways);
    gl.bindBuffer(gl.ARRAY_BUFFER, lightList.all);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
  }
  gl.bindVertexArray(lightList.ways);
  gl.bindBuffer(gl.ARRAY_BUFFER, lightList.all);
  gl.bufferData(gl.ARRAY_BUFFER, LIGHTDATA.subarray(0, n * 12), gl.STREAM_DRAW);
  paintOn(LAYER.sum);
  using(LAMPLIGHT, { DEEP: LAYER.now.depth, HORIZON: deepAt(SCENE.horizon + oy) });
  gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  mixing('add');
  if (n) quad(n);
}
// it swells and fades slowly, about once a second, and never flashes, so that it is safe for people with photosensitive epilepsy. Several colours take turns
// by day it doesn't reach as far
const beacon = (x, y, reach, colours, strong = 1, row) =>
  colours.forEach((c, i) =>
    light(
      x,
      y,
      reach * 1.15,
      c,
      strong * lerp(.64, 1, NIGHT.lamps) * (still.matches ? .5 : Math.max(0, Math.sin(clock * 5 + i / colours.length * TURN))),
      row,
    )
  );
const torch = (x, y, reach, colour, strong = 1, row, way = -1) => light(x, y, reach, colour, strong, row, { way });
// a light endlessly far away. Say x, colour ([red, green, blue], 0 to 1) and strong, and whatever else should be different. The sun and the moon have the same words for it (sunlight, scene.js)
const FARLIGHT = {
    lights: .06, // how much of it gets round to the fronts of things
    high: 60, // how many degrees it stands above the horizon
    reach: 180, // how far to the side it has lost half of its strength
    shadowed: false, // it has long shadows of its own, painted already (shadows.js)
    against: 0, // how dark whatever stands right in front of it looks
    row: null, // where in the picture it is seen, if that isn't just where it stands
  },
  SKYLIGHTS = [],
  casts = (source) => {
    SKYLIGHTS.push(source);
  };
const lookUp = (t, L) => {
  SHINE = SKYLIGHTS.flatMap((source) => source(t, L)).map((it) => ({ ...FARLIGHT, ...it })).filter((it) =>
    it.strong > .01 || it.against > .01
  );
  LAMPS = [];
};
// and there was light: once, when everything has been painted. At night the colours of the picture are dimmed ones (moonlit, night.js); here the real ones come back wherever something shines on them
// the row of the ground that is this many metres away. For whatever flies: groundedAt(rowAt(300), ...), or it would be taken for a part of the mountains behind it
const rowAt = (metres) => SCENE.horizon + oy + LENS * 10 / metres;
const LENS = 1630,
  FARLIGHTS = 12,
  AWAY =
    `// away: how many metres off a dot is. The ground: the nearer to the horizon, the further. A landscape says so itself, in steps of two kilometres (afar, draw.js). LENS: how many rows of the picture there are to a radian
const float LENS = ${LENS}.; const int CLOUD = ${CLOUDY};   // CLOUD: in front of every mountain, but light goes through it, and it has no edges
bool isSky(int d) { return d == 0 || d == CLOUD; }
float away(int d) { return d == 0 ? 1e9 : d < 128 ? 2000. * (float(120 - (d & 254)) * .5 + 1.) : LENS * 10. / max(float(d >> 1) - HORIZON * .5, 3.); }
`,
  LIGHTUP = shader(
    EDGES + `
// FAR: x, how strong, how much gets round to the fronts, how high (sine). HUE: its colour, and how far it reaches to the side. ROWS: the row where it stands, how dark things look against it, the row where it is seen, and whether its shadows are painted already
// Lights endlessly far away: the sun, the moon, a flare. One rule for whatever is in the picture, from the lawn to the mountains. All their rays are parallel, so on the picture they all run towards one point: where the light stands (ROWS.x: its row, which is far above the picture if it is high up).
${AWAY}// how much of the light gets here: along the ray, is there anything it would have to pass through? It gets further away on its way: something stands in its way if it isn't nearer than we are, but nearer than the ray is by then. The glow around a light is wide, so what is close by hides more of it
float sees(vec2 to, float own) {
  vec2 way = to - vec2(P); float far = length(way), hidden = 0.; way /= far;
  for (float k = 1.5; k < min(far, 160.); k *= 1.35) { ivec2 q = P + ivec2(floor(way * k + .5)); if (q.y < 0 || q.x < 0 || q.x >= VIEW.x) break; float z = away(at(q.x, q.y)); if (z > own * .985 && z < own / (1. - k / far)) hidden += 1. / (1. + k / 5.); }
  return clamp(1. - hidden / 2.8, 0., 1.);
}
uniform float GILT, FRONTS, HALO, GLOOM; uniform int GLOOMY; uniform vec3 DARK;   // of the sun or the moon: see scene.js
uniform sampler2D PAINT, SUM; uniform float N, LAMPS; uniform int MANY; uniform vec4 FAR[${FARLIGHTS}], HUE[${FARLIGHTS}], ROWS[${FARLIGHTS}]; layout(location = 0) out vec4 OUT; layout(location = 1) out vec4 SAME;
// what falls on a dot is what falls around it on the same thing, too: that softens where shadows end. The bright edges are added as they are. By day a lamp hardly shows. NEAR: which dots around it. On the ground only those beside it: a shadow there, of a tyre say, is long and just a few rows high
const ivec2 NEAR[8] = ivec2[8](ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1), ivec2(2, 1), ivec2(-2, 1), ivec2(2, -1), ivec2(-2, -1));
vec3 falls(int deep) {
  vec4 here = texelFetch(SUM, P, 0); vec3 all = here.rgb * 1.5; float n = 1.5; bool lies = isFlat(deep);
  for (int i = 0; i < 8; i++) {
    ivec2 q = clamp(P + (lies ? ivec2(NEAR[i].x + NEAR[i].y, 0) : NEAR[i]), ivec2(0), VIEW - 1); vec3 l = texelFetch(SUM, q, 0).rgb; if (l == here.rgb) { all += l; n += 1.; continue; }
    int d = at(q.x, q.y); if (d == deep || lies && isFlat(d) && abs(d - deep) < 9) { all += l; n += 1.; }
  }
  all /= n; return here.a > 0. ? all * (1. + here.a / max(.001, max(all.r, max(all.g, all.b)))) : all;
}
void main() {
  vec4 was = texelFetch(PAINT, P, 0); OUT = was; SAME = texelFetch(DEEP, P, 0); int deep = at(P.x, P.y); if (deep == 0) return;
  if (deep == CLOUD) {   // it shades itself, but light gets caught in it, everywhere, and most of all close to where it comes from
    vec3 caught = vec3(0); float close = 0.; for (int i = 0; i < MANY; i++) { float q = (FAR[i].x - float(P.x)) / HUE[i].w, off = length(vec2(FAR[i].x, ROWS[i].z) - vec2(P)) / HALO, l = FAR[i].y / (1. + q * q), g = pow(1. + off * off, -1.5); caught += HUE[i].rgb * l * (.12 + g); close = max(close, min(1., l) * g); }
    float own = max(was.r, max(was.g, was.b)); vec3 day = was.rgb * mix(vec3(1), vec3(1.05, .84, .62), close * .8), dark = was.rgb * (1. + caught * 1.3) + caught * own * own * .5; dark = mix(dark, dot(dark, vec3(.3, .5, .2)) * vec3(.98, 1.06, 1.3), .55);   // by a low sun they turn golden, by the moon silver
    OUT = vec4(min(vec3(1), mix(day, dark, N)), was.a); return;
  }
  vec3 sum = falls(deep) * mix(.7, 1., LAMPS); float gilt = 0., dark = 0., gleam = 0., far = 0.; vec3 spill = vec3(0), air = vec3(0);   // gilt: how much of an edge it is, in their light. dark: how much it stands against the light. gleam: how much of the glow behind it spills over its edge
  if (MANY > 0) {
    bool lies = isFlat(deep), faces = !lies || rowOf(deep) != P.y;   // faces: we see its face, turned away from a low light: anything that stands, and slopes, but not water or a road
    float z = away(deep), size = z / LENS, round_ = min(1., .16 / size); if (lies && faces) far = 1. - round_;   // size: how many metres one dot is. round_: edges are round, a hand's breadth or so. Up close that is a whole bright dot, on a mountain it is nothing
    for (int i = 0; i < MANY; i++) {
      vec2 to = vec2(FAR[i].x, ROWS[i].x); float high = FAR[i].w, q = (to.x - float(P.x)) / HUE[i].w, l = FAR[i].y / (1. + q * q), off = length(vec2(to.x, ROWS[i].z) - vec2(P)) / HALO, glare = pow(1. + off * off, -1.5);   // glare: how close to the light we are looking
      float edge = onEdge(P, deep, to.x > float(P.x) ? 1 : -1), share = FAR[i].z;
      if (edge > 0.) {
        if (isSky(at(P.x, P.y - 1)) || isSky(at(P.x + (to.x > float(P.x) ? 1 : -1), P.y))) { gleam += edge * glare * l; spill += HUE[i].rgb * edge * glare * l; }   // the sky right behind it glows, and that spills over the edge
        edge *= max(lies ? 0. : max(high, glare), round_) * sees(to, z);   // and this is light that falls on it. Whatever stands has a top, which is like the ground: the higher the light, the more of it. And a low one skims off it, straight at us
      }
      if (lies) share = high * (ROWS[i].w == 0. && l > .1 ? .15 + .85 * sees(to, z) : 1.);   // the ground, and every slope: the higher the light, the more of it. The long shadows of the sun and the moon are painted already.
      share = mix(share, share * .55 + .8 / (1. + off * off * 1.8), far * N);   // by night a slope far away is brightest around whatever lights it up, and dim everywhere else
      sum += HUE[i].rgb * l * (share + 1.9 * edge); gilt = max(gilt, (min(edge, 1.) + (lies ? 0. : FRONTS)) * l); if (faces) dark = max(dark, glare * (1. - round_) * ROWS[i].y);
      air += HUE[i].rgb * (1. - exp(-z / 60000.)) * glare * ROWS[i].y;   // the air between here and there glows too, the more of it the further
    }
    gilt = min(gilt, 1.);
  }
  vec3 c = floor(was.rgb * 255. + .5); c *= mix(vec3(1), vec3(.52, .42, .6), min(1., dark)); vec3 own = c; { int m = made(P.x, P.y); if (rowOf(deep) > GLOOMY && m != ${LAMP} && m != ${K.GLOW}) c *= vec3(1. - GLOOM, 1. - GLOOM, 1. - GLOOM * .9); }   // what glows by itself needs no town (SCENE.gloom)
  c = mix(c, DARK, .88 * N * far);   // what lies far away is as dark as the night sky, whatever shines. Light only ever adds to that
  { float a = max(air.r, max(air.g, air.b)); if (a > 0.) c = mix(c, mix(air / a, vec3(1, .72, .62), .5) * mix(225., 60., N), min(1., a) * .55); } if (gleam > 0.) c = mix(c, mix(spill / gleam, mix(vec3(1, .95, .8), vec3(.94, .97, 1), N), .4 + .25 * N) * 255., min(1., gleam * 1.3) * .85); OUT = vec4(floor(c) / 255., was.a);
  float l = max(sum.r, max(sum.g, sum.b)), seen = smoothstep(0., 1.5, l * 14.), steps = max(1., l * 14.); if (l < .001) return;   // seen: faint light fades in from nothing. Any threshold here would show as an edge right across the picture
  vec3 back = 1. / mix(vec3(1), vec3(.3, .38, .6), N), off = vec3(5, 8, 22) * N;
  float room = steps * mix(.42, .85, LAMPS) / (14. * l) * (1. - max(c.r, max(c.g, c.b)) / 300.), less = 1. - .3 * N * min(l * room, 1.);   // the light takes over from the blue of the night rather than coming on top of it
  vec3 lit = clamp(c * less + ((own - off) * back + 6.) * sum * room, 0., 255.), hue = sum / l;
  lit *= mix(vec3(1), hue, min(1., steps / 14.) * .3 * smoothstep(150., 235., max(c.r, max(c.g, c.b))));   // what is white already can't get any brighter: it takes on the colour of the light
  lit = mix(lit, hue * max(lit.r, max(lit.g, lit.b)), gilt * GILT);   // and an edge turns gold, or silver, whatever it is made of
  OUT = vec4(floor(mix(c, lit, seen) + .5) / 255., 1);
}`,
    BOX,
    '',
  );
LIGHTUP.onto = () => [LAYER.lit];
function lightUp() {
  flush();
  addUp();
  if (!usable(LIGHTUP)) return;
  const far = SHINE.slice(0, FARLIGHTS),
    FAR = new Float32Array(FARLIGHTS * 4),
    HUE = new Float32Array(FARLIGHTS * 4),
    ROWS = new Float32Array(FARLIGHTS * 4);
  far.forEach(({ x, colour, strong, lights, high, reach, shadowed, against, row }, i) => {
    const angle = high * TURN / 360, stands = SCENE.horizon + oy - LENS * Math.tan(angle);
    FAR.set([x, strong, lights, Math.sin(angle)], i * 4);
    HUE.set([...colour, reach], i * 4);
    ROWS.set([stands, against, row ?? stands, +shadowed], i * 4);
  });
  washing();
  paintOn(LAYER.lit);
  using(LIGHTUP, {
    AREA: [0, 0, W, H],
    DEEP: LAYER.now.depth,
    HORIZON: deepAt(SCENE.horizon + oy),
    PAINT: LAYER.now.colour,
    SUM: LAYER.sum.light,
    N: NIGHT.level,
    LAMPS: NIGHT.lamps,
    GILT: skylight('gilt'),
    FRONTS: skylight('fronts'),
    HALO: skylight('halo'),
    GLOOM: clamp(SCENE.gloom(clock)) * NIGHT.level,
    GLOOMY: SCENE.gloomy + oy,
    DARK: midnight(pack([150, 150, 150])), // the colour of the sky at night
    MANY: far.length,
    FAR,
    HUE,
    ROWS,
  });
  mixing(null);
  quad();
}
