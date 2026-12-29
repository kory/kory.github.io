/* ---------- light. Every dot on the canvas has a colour and a depth: the row of the screen where the thing it belongs to touches the ground, and whether it lies flat or stands up (draw.js). So there is one pass at the very end, and one rule for everything: how far is it, really, from each light?
   What stands up shows us its front. A light in front of it lights that; a light behind it only catches its edges. The ground takes light from everywhere. Nothing here knows about cars, houses, trees or people.
     halo(x, y, rx, ry, colour, strong)               something that shines: draws its glow, and lights up whatever is around it
     light(x, y, reach, colour, strong, row)          the same without the glow. row: where on the ground it is, if not just below
     torch(x, y, reach, colour, strong, row, way)      one that shines in one direction: way is -1 for left, 1 for right
     beacon(x, y, reach, [colours], strong, row)      one that turns
     trail([[x, y, strong, row], ...], reach, colour)  a line of light, of any shape
     lamp(x, y, reach, strong, row)                   a homely one, after dark only
     casts((t, L) => [[x, tint, strong, soft]])       endlessly far away: the moon, fireworks. soft: how much of it gets round to the fronts
   In glow.js: sheen is a halo that doesn't light its surroundings, for whatever blinks, because light must never flash; beam is a headlamp. Glows are laid over the picture afterwards and never lit themselves. puff is smoke and steam, which is paint.
   Say it again on every frame. A colour is a packed one, or [red, green, blue] from 0 to 1 ---------- */
const ROW = 1.7; // one row of ground, further away, is as far as this many dots to the side
let SHINE = [], LAMPS = []; // what shines on this frame: from endlessly far away, and here
const tintOf = (c) => {
  if (typeof c !== 'number') return c;
  const all = bytes(c), most = Math.max(...all, 1);
  return all.map((v) => v / most);
};
function light(x, y, reach, colour, strong = 1, row = y + 5, way = 0) {
  if (mirror) {
    x = mirror - x;
    way = -way;
  }
  if (veil) strong *= veil.share(x, y);
  if (strong < lerp(.35, .02, Math.min(1, NIGHT.level * 5))) return;
  if (!onScreen(x, reach)) return; // it dissolves together with whatever carries it. By day the faint ones make no difference
  if (LAMPS.length < MANY) LAMPS.push([x, y, reach, tintOf(colour), strong, row, way]);
}
const WIDEST = .85, FULL = .98; // the cone of a torch: how straight ahead something has to be to get any light, and to get all of it (1 is dead ahead)
// how much light falls on every dot, added up lamp by lamp: each is a box around it, and looks at the depth of what it falls on
// an edge: whatever is just above, or beside it on the side of the light, is a good deal further away. 1 is the outermost dot, .45 the one inside it. Rows get shorter towards the horizon, so out on the water a couple of them are already a long way
const EDGES = `
uniform sampler2D DEEP; uniform float HORIZON;
int at(int x, int y) { return deepOf(texelFetch(DEEP, ivec2(clamp(x, 0, VIEW.x - 1), max(y, 0)), 0)); }
int beyond(int d) { return int(ceil(float(d) - clamp((float(d) - HORIZON) * .22, 3., 16.))); }
bool rim(ivec2 p, int a, int side) { return p.y >= 3 && (at(p.x, p.y - 1) < a && at(p.x, p.y - 2) < a || at(p.x + side, p.y) < a); }
float onEdge(ivec2 p, int d, int side) {
  int a = beyond(d); return rim(p, a, side) ? 1. : p.y >= 3 && (at(p.x, p.y - 2) < a && at(p.x, p.y - 3) < a || at(p.x + side * 2, p.y) < a) ? .45 : 0.;
}
`;
const LAMPLIGHT = shader(
  EDGES + `
flat in vec4 A; flat in vec4 TINT; flat in vec4 MORE; out vec4 SUM;
void main() {
  int deep = at(P.x, P.y); if (deep == 0) discard; bool lies = (deep & 1) == 1;
  float foot = float((deep >> 1) - 64), rr = 1. / (A.z * A.z), dh = foot - float(P.y) - (MORE.x - A.y), away = (MORE.x - foot) * ${ROW}, off = away * away + dh * dh, dx = float(P.x) - A.x;
  float near = 1. - off * rr - dx * dx * rr; if (near <= MORE.z) discard;
  float l = near * near, share = A.w * (lies || away >= 26. ? 1. : away < 0. ? max(.1, .6 + away * .045) : .6 + away * .015);
  if (MORE.y != 0.) { float ahead = (abs(dx) / sqrt(dx * dx + off + 1.) - ${WIDEST}) / ${
    (FULL - WIDEST).toFixed(2)
  }; if (ahead <= 0.) discard; l *= smoothstep(0., 1., ahead); }
  // whatever stands beside it is half lit; in front of it, a dark back with a bright edge
  l *= !lies && away < 0. ? share + A.w * 2. * onEdge(P, deep, dx > 0. ? -1 : 1) : share;
  SUM = vec4(TINT.rgb * l, 0);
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
  let n = 0;
  for (const [x, y, reach, [r, g, b], strong, row, way] of LAMPS) {
    LIGHTDATA.set([x, y, reach, strong, r, g, b, 0, row, way, Math.min(.9, Math.sqrt(.012 / strong)), 0], n++ * 12);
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
  using(LAMPLIGHT, { DEEP: LAYER.now.layers[1], HORIZON: deepAt(SCENE.horizon + oy) });
  gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  mixing('add');
  if (n) quad(n);
}
// it swells and fades slowly, about once a second, and never flashes, so that it is safe for people with photosensitive epilepsy. Several colours take turns
const beacon = (x, y, reach, colours, strong = 1, row) =>
  colours.forEach((c, i) =>
    light(x, y, reach, c, strong * (still.matches ? .5 : Math.max(0, Math.sin(clock * 5 + i / colours.length * TURN))), row)
  );
// a line is many spots, close enough together to melt into one: each gives its share. Keep them within a quarter of their reach of each other
const trail = (spots, reach, colour) =>
  spots.forEach(([x, y, strong, row], i) => {
    const [u, v] = spots[i ? i - 1 : Math.min(1, spots.length - 1)];
    light(x, y, reach, colour, strong * Math.min(1, Math.hypot(x - u, y - v) / reach * 1.25), row);
  });
const torch = (x, y, reach, colour, strong = 1, row, way = -1) => light(x, y, reach, colour, strong, row, way);
const lamp = (x, y, reach, strong = 1, row) => light(x, y, reach, WARMTH, strong * NIGHT.level, row);
const SKYLIGHTS = [],
  casts = (source) => {
    SKYLIGHTS.push(source);
  };
const lookUp = (t, L) => {
  SHINE = SKYLIGHTS.flatMap((source) => source(t, L)).filter(([, , strong]) => strong > .01);
  LAMPS = [];
};
// and there was light: once, when everything has been painted. At night the colours of the picture are dimmed ones (moonlit, night.js); here the real ones come back wherever something shines on them
const FARLIGHTS = 12,
  LIGHTUP = shader(
    EDGES + `
uniform sampler2D PAINT, SUM; uniform float N; uniform vec3 TINT; uniform int MANY; uniform vec4 FAR[${FARLIGHTS}], HUE[${FARLIGHTS}]; layout(location = 0) out vec4 OUT; layout(location = 1) out vec4 SAME;
void main() {
  vec4 was = texelFetch(PAINT, P, 0); OUT = was; SAME = texelFetch(DEEP, P, 0); int deep = at(P.x, P.y); if (deep == 0) return; vec3 sum = texelFetch(SUM, P, 0).rgb;
  // the ones endlessly far away differ only from left to right
  if (MANY > 0) {
    float most = 0.; int side = 0; for (int i = 0; i < MANY; i++) { float q = (FAR[i].x - float(P.x)) / 180., l = FAR[i].y / (1. + q * q); if (l > most) { most = l; side = FAR[i].x > float(P.x) ? 1 : -1; } }
    bool lies = (deep & 1) == 1, edge = !lies && rim(P, beyond(deep), side);
    for (int i = 0; i < MANY; i++) { float q = (FAR[i].x - float(P.x)) / 180.; sum += HUE[i].rgb * FAR[i].y / (1. + q * q) * (lies ? 1. : edge ? FAR[i].z + 1.9 : FAR[i].z); }
  }
  float l = max(sum.r, max(sum.g, sum.b)), steps = floor(l * 14. + bay(P.x, P.y)); if (steps < 1.) return;
  vec3 c = floor(was.rgb * 255. + .5), back = 1. / mix(vec3(1), vec3(.3, .38, .6) + TINT, N), off = vec3(5, 8, 22) * N;
  float room = steps * mix(.42, .85, N) / (14. * l) * (1. - max(c.r, max(c.g, c.b)) / 300.), less = 1. - .3 * N * min(l * room, 1.);   // the light takes over from the blue of the night rather than coming on top of it
  OUT = vec4(floor(clamp(c * less + ((c - off) * back + 6.) * sum * room, 0., 255.)) / 255., 1);
}`,
    BOX,
    '',
  );
function lightUp() {
  flush();
  addUp();
  const far = SHINE.slice(0, FARLIGHTS), FAR = new Float32Array(FARLIGHTS * 4), HUE = new Float32Array(FARLIGHTS * 4);
  far.forEach(([u, tint, strong, soft = .06], i) => {
    FAR.set([u, strong, soft, 0], i * 4);
    HUE.set(tint, i * 4);
  });
  washing();
  paintOn(LAYER.lit);
  using(LIGHTUP, {
    AREA: [0, 0, W, H],
    DEEP: LAYER.now.layers[1],
    HORIZON: deepAt(SCENE.horizon + oy),
    PAINT: LAYER.now.layers[0],
    SUM: LAYER.sum.layers[0],
    N: NIGHT.level,
    TINT: NIGHT.tint,
    MANY: far.length,
    FAR,
    HUE,
  });
  mixing(null);
  quad();
}
