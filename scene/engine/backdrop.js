/* ---------- everything that stands still: a few big painted sheets, one behind the other, whose leaves rustle; and trees that bend ---------- */
const wind = (x, t) => .5 + .5 * Math.sin(t * .6 - x * .012),
  CLUMP = (() => {
    const v = SMOKE.slice(0, 65536), o = [...v].sort((a, b) => a - b), lo = o[2000], hi = o[63000];
    return v.map((q) => clamp((q - lo) / (hi - lo), 0, .999));
  })();
// which paints are made of these materials: a table to look them up in
const kinds = (...list) => new Uint8Array(256).map((_, v) => v && list.includes(v - 1 >> 3)),
  LEAFY = kinds(FIR, HEDGE, LEAF),
  FLAT = kinds(GRASS, WALK, STREET);
// the big sheets, from back to front, and the trees that stand in front of them. Make a sheet with paintedSheet() and paint on it while loading. lies: which paints lie flat on the ground. stands(v, x, y, foot): the row where something upright stands, if that isn't simply where the ground below it ends
const SHEETS = [],
  TREES = [],
  paintedSheet = (more) => {
    const p = Object.assign(new Sprite(SCENE.wide, SCENE.tall, -SCENE.left, 0), { lies: FLAT }, more);
    SHEETS.push(p);
    return p;
  };
// everything about a sheet on one texture: its paint, how deep it is, and, wherever a leaf could reach, which clump it stirs with
function bake(p) {
  const { w, h, d } = p,
    deep = depths(p),
    all = new Uint8Array(w * h * 4),
    bends = Float32Array.from({ length: h }, (_, y) => SCENE.bend(y));
  for (let y = 0; y < h; y++) {
    const reach = Math.floor(bends[y] + .999);
    for (let x = 0; x < w; x++) {
      const i = y * w + x, v = d[i];
      let near = LEAFY[v];
      for (let g = 1; g <= reach; g++) near |= LEAFY[d[i - g]];
      all[i * 4] = v;
      all[i * 4 + 1] = deep[i] & 255;
      all[i * 4 + 2] = deep[i] >> 8;
      if (reach && near && (!v || LEAFY[v])) all[i * 4 + 3] = 1 + CLUMP[(y * 3 & 255) << 8 | x * 3 & 255] * 254;
    }
  }
  p.sheet = texture('colour', w, h, all);
  p.bends = texture('number', h, 1, bends);
}
// how deep the painted backdrop is, dot by dot, worked out once from the bottom up: the ground lies flat, and whatever is on it stands where the ground below it ends
function depths(p) {
  const { w, h, d, lies, stands, bare, ox } = p, out = new Uint16Array(w * h);
  for (let x = 0; x < w; x++) {
    for (let y = h - 1, foot = 0, hill = 0; y >= 0; y--) { // hill: where the bare land behind everything stands. A house in front of it is another matter
      const i = y * w + x, v = d[i];
      if (bare && (lies[bare[i]] || !hill)) hill = y;
      if (!v) {
        foot = 0;
        continue;
      }
      if (lies[v] || !foot) foot = y;
      out[i] = lies[v] ? y * 2 + 1 : (stands ? stands(v, x - ox, y, foot) : bare && v === bare[i] ? hill : foot) * 2;
    }
  }
  return out;
}
const LEAFYINKS = texture('byte', 256, 1, LEAFY.map((v) => v * 255));
const LAYERED = shader(`
uniform sampler2D SHEET, BENDS, INKS, LEAFYINKS; uniform ivec2 FROM; uniform float T, SLIDE; uniform int MORE;
void main() {
  ivec2 at = P + FROM; vec4 here = texelFetch(SHEET, at, 0); int was = int(here.r * 255. + .5), v = was;
  if (here.a > 0.) {
    float x = float(at.x), wind = .5 + .5 * sin(T * .6 - x * .012), sway = wind * (.6 + .4 * sin(T * 2.1 + x * .05));
    int g = int(floor(texelFetch(BENDS, ivec2(at.y, 0), 0).r * sway + (here.a * 255. - 1.) / 254.));
    if (g != 0) { int q = int(texelFetch(SHEET, at - ivec2(g, 0), 0).r * 255. + .5); if (q == 0 || texelFetch(LEAFYINKS, ivec2(q, 0), 0).r > 0.) v = q; }
  }
  if (v == 0 && was == 0) discard;
  if (v == 0) { COLOUR = vec4(0); NOGLOW; } else paint(texelFetch(INKS, ivec2(v, 0), 0).rgb, 1.);
  DEPTH = was == 0 ? vec4(0) : depthOf((int(here.g * 255. + .5) | int(here.b * 255. + .5) << 8) + MORE, vec2(SLIDE, 0), v);
}`);
function layer(p, shift, t) { // foliage rustles in small clumps; everything else holds still
  if (!p.sheet) bake(p);
  const left = Math.round(cx - W / 2) - dotAt(-shift) + p.ox;
  wash(LAYERED, {
    SHEET: p.sheet,
    BENDS: p.bends,
    INKS: liveInks(LUT),
    LEAFYINKS,
    FROM: [left, -oy],
    T: t,
    MORE: oy + 64 << 1,
    SLIDE: pastDot(-shift),
  }, [
    -left,
    oy,
    p.w - left,
    p.h + oy,
  ]);
}
/* ---------- trees: a list of joints, bent by the wind (the card works that out), and thousands of dots that each belong to one of them ---------- */
// once: where every joint sits in still air, which bough it moves with, and all its dots. One dot: joint, how far along it, how far to the side; or bough, x, y; and its paint
function rest(T) {
  const dots = [],
    dot = (joint, leaf, x, y, v) => dots.push(joint, x, y, v + (leaf ? 1024 : 0)),
    folks = 512;
  T.forEach((b, i) => {
    const p = T[b.par];
    b.sx = p ? p.ex : 0;
    b.sy = p ? p.ey : 0;
    b.ex = b.sx + Math.cos(b.a) * b.len;
    b.ey = b.sy + Math.sin(b.a) * b.len;
    b.limb = p && p.d < 3 ? p.limb : i;
    const n = Math.ceil(b.len) || 1, bark = (s) => 1 + (T.pale ? SIDE : WOOD) * 8 + s;
    for (let j = 0; j <= n; j++) {
      const q = j / n, r = b.r * (1 - q * .28);
      if (r < 1) dot(i, false, q, 0, bark(3));
      else for (let k = -r; k <= r; k++) dot(i, false, q, k, bark(clamp(Math.round(3.4 - k / r * 1.8), 0, 7)));
    }
    if (b.d >= 4) return;
    for (let j = 0; j < 5; j++) {
      const id = i * 7 + j, q = cell(id, 1), reach = 3 + b.d * 1.2;
      const x = Math.round(lerp(b.sx, b.ex, q) + (cell(id, 9) - .5) * reach * 2),
        y = Math.round(lerp(b.sy, b.ey, q) + (cell(id, 19) - .5) * reach * 1.7);
      const up = cell(id, 29) * 1.5 + cell(b.limb, 59) * 1.3 + 2.9 -
          (lerp(b.sy, b.ey, q) + (cell(id, 19) - .5) * reach * 1.7 - b.sy) * .06,
        petal = cell(id >> 1, 47) < (T.white || 0) ? WHITE : T.bloom ? BLOOM : LEAF,
        c = (v) => {
          const s = clamp(Math.round(v + (T.lush || 0)), 0, 7);
          return T.pink && petal === BLOOM
            ? folks + 1 + K.PINK * 8 + s
            : 1 + (T.maple && cell(id >> 1, 47) < (-20 - b.ey) / 30 ? CLAY : petal) * 8 + s;
        }; // the maple next door: coral at the top, still green below
      dot(b.limb, true, x, y, c(up));
      dot(b.limb, true, x + 1, y, c(up - .5));
      dot(b.limb, true, x, y - 1, c(up + .6));
      if (cell(id, 39) > .45) {
        dot(b.limb, true, x - 1, y, c(up));
        dot(b.limb, true, x, y + 1, c(up - 1.2));
      }
    }
  });
  for (let i = 0; i < dots.length; i += 4) {
    if (dots[i + 3] < 1024) continue;
    dots[i + 1] -= T[dots[i]].ex;
    dots[i + 2] -= T[dots[i]].ey;
  }
  T.dots = Float32Array.from(dots);
  T.many = dots.length / 4;
  T.sheet = texture(
    'numbers',
    T.length,
    2,
    Float32Array.from([...T.flatMap((b) => [b.a, b.len, b.par, 0]), ...T.flatMap((b) => [b.r, b.ph, b.d, 0])]),
  ); // what the wind needs to know about every joint
  T.still = true;
}
const TREE = shader(
  `
flat in int PAINT; uniform sampler2D INKS, FOLKS; uniform int DEEP; uniform float SLIDE;
void main() {
  int v = PAINT & 511; bool folk = (PAINT & 512) != 0; paint(texelFetch(INKS, ivec2(v, 0), 0).rgb, 1.); if (folk) paint(texelFetch(FOLKS, ivec2(v, 0), 0).rgb, 1.);
  DEPTH = depthOf(DEEP, vec2(SLIDE, 0), folk ? ${1 + BLOOM * 8} : v);
}`,
  `
layout(location = 0) in vec4 DOT; uniform sampler2D JOINTS; uniform ivec2 FROM; uniform float T, WIND; flat out int PAINT;
// how much the wind turns one joint. Whatever grows on it turns along
float sway(int i) { vec4 q = texelFetch(JOINTS, ivec2(i, 1), 0); return (WIND * .016 + sin(T * (1.1 + q.x * .1) + q.y) * .012) * (7. - q.z) * .55; }
void main() {
  PAINT = int(DOT.w); int me = int(DOT.x), i = me; float turn = 0.; for (int n = 0; n < 24; n++) { int up = int(texelFetch(JOINTS, ivec2(i, 0), 0).z); if (up < 0) break; turn += sway(i); i = up; }
  // from this joint down to the ground, adding up every piece of wood on the way
  vec2 tip = vec2(0), start = vec2(0); i = me; for (int n = 0; n < 24; n++) { vec4 b = texelFetch(JOINTS, ivec2(i, 0), 0); vec2 piece = vec2(cos(b.x + turn), sin(b.x + turn)) * b.y; tip += piece; if (i != me) start += piece; if (b.z < 0.) break; turn -= sway(i); i = int(b.z); }
  vec2 at = vec2(FROM) + ((PAINT & 1024) != 0 ? floor(tip + DOT.yz + .5) : floor(mix(start, tip, DOT.y) + vec2(DOT.z, 0)));
  gl_PointSize = 1.; gl_Position = vec4((at + .5) / vec2(VIEW) * 2. - 1., 0, 1);
}`,
);
function drawTree(T, shift, t) {
  const X = T.x - Math.round(cx - W / 2) + dotAt(-shift), Y = T.y + oy;
  if (!onScreen(X, 190)) return;
  if (!T.still) rest(T);
  flush();
  if (!T.on) {
    T.on = gl.createVertexArray();
    gl.bindVertexArray(T.on);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, T.dots, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  }
  gl.bindVertexArray(T.on);
  paintOn(EASEL);
  using(TREE, {
    JOINTS: T.sheet,
    T: t,
    WIND: wind(T.x, t),
    INKS: liveInks(LUT),
    FOLKS: liveInks(FLUT),
    FROM: [X, Y],
    DEEP: deepAt(Y),
    SLIDE: pastDot(-shift),
  });
  mixing('over');
  gl.drawArrays(gl.POINTS, 0, T.many);
}
