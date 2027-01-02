/* ---------- everything that stands still: a few big painted sheets, one behind the other, whose leaves rustle; and trees that bend ---------- */
const CLUMP = (() => {
  const v = SMOKE.slice(0, 65536), o = [...v].sort((a, b) => a - b), lo = o[2000], hi = o[63000];
  return v.map((q) => clamp((q - lo) / (hi - lo), 0, .999));
})();
// which paints are made of these materials: a table to look them up in
const kinds = (...list) => new Uint8Array(INKCOUNT).map((_, v) => v && list.includes(madeOf(v))),
  LEAFY = kinds(FIR, HEDGE, LEAF),
  FLAT = kinds(GRASS, WALK, STREET);
// the big sheets, from back to front, and the trees that stand in front of them. Make a sheet with paintedSheet() and paint on it while loading. lies: which paints lie flat on the ground. open: the row where open ground begins: whatever is painted like that further up is a roof. stands(v, x, y, foot): the row where something upright stands, if that isn't simply where the ground below it ends
const SHEETS = [],
  TREES = [],
  paintedSheet = (more) => {
    const p = Object.assign(new Sprite(SCENE.wide, SCENE.tall, -SCENE.left, 0), { lies: FLAT }, more);
    // paint something on it that stands on the ground, all of it on the same spot: a bird bath, a lamp post. People walk round it, and whoever is behind it is hidden
    // name: if it can be clicked, all of it can, without saying where it is
    p.standing = (draw, name) => {
      const q = new Sprite(p.w, p.h, p.ox, p.oy);
      draw(q);
      const foot = Math.floor(q.d.findLastIndex((v) => v) / p.w);
      if (name) {
        const [a, b, c] = inked(q);
        (p.named ||= []).push({ name, x0: a - p.ox, x1: b + 1 - p.ox, y0: c, foot });
      }
      p.upright ||= new Uint16Array(p.d.length);
      p.stood ||= new Uint16Array(p.d.length);
      q.d.forEach((v, i) => {
        if (v) {
          p.d[i] = p.stood[i] = v;
          p.upright[i] = foot;
        }
      });
      q.lamps?.forEach((dots, source) => p.lamp(dots, source));
    };
    SHEETS.push(p);
    return p;
  };
// how far the leaves at (x, y) of a painted sheet have been blown aside just now, in dots: for whatever sits in them, or hangs there. The same sum as in LAYERED. STORMY: how much further that is in a storm, at most, than in a breeze
const STORMY = 6;
const bentBy = (x, y, t) => {
  const T = airTime(t), g = WIND.speed, gust = Math.max(0, Math.sin(T * .37 - x * .006));
  const sway = (.5 + .5 * Math.sin(T * .6 - x * .012) + g * (.5 + .9 * gust) * (1 + Math.max(0, g - 1) * 1.6)) *
    (.6 + .4 * Math.sin(T * 2.1 + x * .05));
  return Math.floor(SCENE.bend(y) * Math.min(STORMY, sway) + .5);
};
// everything about a sheet on one texture: its paint, how deep it is, and, wherever a leaf could reach, which clump it stirs with
function bake(p) {
  const { w, h, d } = p,
    deep = depths(p),
    all = new Uint8Array(w * h * 4),
    bends = Float32Array.from({ length: h }, (_, y) => SCENE.bend(y));
  for (let y = 0; y < h; y++) {
    const reach = Math.ceil(bends[y] * STORMY);
    for (let x = 0; x < w; x++) {
      const i = y * w + x, v = d[i];
      let near = LEAFY[v];
      for (let g = 1; g <= reach; g++) near |= LEAFY[d[i - g]];
      all[i * 4] = v & 255;
      all[i * 4 + 1] = deep[i] & 255;
      all[i * 4 + 2] = deep[i] >> 8 | v >> 8 << 4; // the rest of both of them
      if (reach && near && (!v || LEAFY[v])) all[i * 4 + 3] = 1 + CLUMP[(y * 3 & 255) << 8 | x * 3 & 255] * 254;
    }
  }
  p.deep = deep;
  // where something painted on it touches the ground: [x0, y, x1], for whoever has to walk round it (afoot.js)
  const feet = new Uint8Array(w * h);
  deep.forEach((v, i) => {
    if (v && !(v & 1) && v >> 1 < h) feet[(v >> 1) * w + i % w] = 1;
  });
  p.feet = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0, from = -1; x <= w; x++) {
      const on = x < w && feet[y * w + x];
      if (on && from < 0) from = x;
      if (!on && from >= 0) {
        p.feet.push([from - p.ox, y, x - p.ox]);
        from = -1;
      }
    }
  }
  p.front = deep.reduce((a, v) => Math.max(a, v), 0);
  p.sheet = texture('colour', w, h, all);
  p.bytes = all;
  p.bends = texture('number', h, 1, bends);
}
// take a piece out of a painted sheet, all of the paints in which, between [x0, y0, x1, y1] in the world: a drawing of its own, that turns round (x, y). back() puts it where it was
// which: the paints, or a function of the dot. under: what comes to light where it was (removable); otherwise there is nothing there, and whatever is further away shows
function liftOut(p, [x0, y0, x1, y1], which, x, y, under = null) {
  if (!p.sheet) bake(p);
  const w = x1 - x0, h = y1 - y0, art = new Sprite(w, h, x - x0, y - y0), part = new Uint8Array(w * h * 4), kept = [];
  const all = (each) => {
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) each((v + y0) * p.w + u + x0 + p.ox, v * w + u);
  };
  const paste = () => {
    p.standers = null; // its shadow goes, and comes back, with it (shadeSheet)
    all((i, k) => part.set(p.bytes.subarray(i * 4, i * 4 + 4), k * 4));
    update(p.sheet, x0 + p.ox, y0, w, h, part);
  };
  all((i, k) => {
    if (typeof which === 'function' ? !which(i, k) : !which[p.d[i]]) return;
    kept.push([i, p.d[i], p.deep[i], ...p.bytes.subarray(i * 4, i * 4 + 3)]);
    art.d[k] = p.d[i];
    p.d[i] = p.deep[i] = 0;
    p.bytes.fill(0, i * 4, i * 4 + 3);
    if (under) p.d[i] = under[k];
  });
  if (under) {
    const deep = depths(p);
    for (const [i] of kept) {
      const v = p.d[i], far = p.deep[i] = Math.min(deep[i], y - 1 << 1); // it stood behind it, whatever it looks like
      p.bytes.set([v & 255, far & 255, far >> 8 | v >> 8 << 4], i * 4);
    }
  }
  paste();
  const back = () => {
    for (const [i, paint, deep, ...bytes] of kept) {
      p.d[i] = paint;
      p.deep[i] = deep;
      p.bytes.set(bytes, i * 4);
    }
    paste();
  };
  return { art, back };
}
// something on a painted sheet that may have to go one day, a whole house for example: paint() paints it, somewhere within the box. lift(x, y) takes it out again later (liftOut), and whatever had been painted there before is back in its place
const removable = (p, box, paint) => {
  const [x0, y0, x1, y1] = box,
    now = () =>
      Uint16Array.from({ length: (x1 - x0) * (y1 - y0) }, (_, k) => p.at(x0 + k % (x1 - x0), y0 + Math.floor(k / (x1 - x0))));
  // painted on an empty spot, so that it is known for every dot whether it belongs to this. By its colour alone nobody could tell its roof from the one behind it
  const under = now(),
    put_ = (all) => all.forEach((v, k) => p.d[(y0 + Math.floor(k / (x1 - x0))) * p.w + x0 + p.ox + k % (x1 - x0)] = v);
  put_(new Uint16Array(under.length));
  paint();
  const mine = now(), with_ = mine.map((v, k) => v || under[k]);
  put_(with_);
  // is this dot still the one that was painted here? Along its upper edges the light may have made it brighter since
  const same = (i, was) => {
    const v = p.d[i];
    return v === was || v && !p.d[i - p.w] && madeOf(v) === madeOf(was) && shadeIn(v) > shadeIn(was);
  };
  const lift = (x, y) => {
    const piece = liftOut(p, box, (i, k) => mine[k] && same(i, mine[k]), x, y, under);
    mine.forEach((v, k) => piece.art.d[k] = v); // all of it, also what a bush in front of it was hiding
    return piece;
  };
  return { lift };
};
// how deep the painted backdrop is, dot by dot, worked out once from the bottom up: the ground lies flat, and whatever is on it stands where the ground below it ends
function depths(p) {
  const { w, h, d, lies, stands, bare, ox, upright, stood, open = 0 } = p, out = new Uint16Array(w * h);
  for (let x = 0; x < w; x++) {
    for (let y = h - 1, foot = 0, hill = 0; y >= 0; y--) { // hill: where the bare land behind everything stands. A house in front of it is another matter
      const i = y * w + x, v = d[i];
      if (bare && (lies[bare[i]] || !hill)) hill = y;
      if (!v) {
        foot = 0;
        continue;
      }
      if (upright?.[i] && stood[i] === v) { // painted as something that stands (standing), and nothing else has been painted over it since
        foot = y; // what shows above it is further back
        out[i] = upright[i] * 2;
        continue;
      }
      const flat = lies[v] && y >= open;
      if (flat || !foot) foot = y;
      out[i] = flat ? y * 2 + 1 : (stands ? stands(v, x - ox, y, foot) : bare && v === bare[i] ? hill : foot) * 2;
    }
  }
  return out;
}
const LEAFYINKS = texture('byte', INKCOUNT, 1, LEAFY.map((v) => v * 255));
const LAYERED = shader(`
uniform sampler2D SHEET, BENDS, INKS, LEAFYINKS; uniform ivec2 FROM; uniform float T, SLIDE, GALE; uniform int MORE;
int paintAt(vec4 q) { return int(q.r * 255. + .5) | int(q.b * 255. + .5) >> 4 << 8; }
void main() {
  ivec2 at = P + FROM; vec4 here = texelFetch(SHEET, at, 0); int was = paintAt(here), v = was;
  if (here.a > 0.) {
    float x = float(at.x), sway = (.5 + .5 * sin(T * .6 - x * .012) + GALE * (.5 + .9 * max(0., sin(T * .37 - x * .006))) * (1. + max(0., GALE - 1.) * 1.6)) * (.6 + .4 * sin(T * 2.1 + x * .05));
    int g = int(floor(texelFetch(BENDS, ivec2(at.y, 0), 0).r * min(sway, ${STORMY}.) + (here.a * 255. - 1.) / 254.));
    // a leaf that has moved here is still as far away as it was
    if (g != 0) { vec4 from = texelFetch(SHEET, at - ivec2(g, 0), 0); int q = paintAt(from); if (q == 0 || texelFetch(LEAFYINKS, ivec2(q, 0), 0).r > 0.) { v = q; here = from; } }
  }
  if (v == 0) discard;   // and where one has gone, whatever is behind it shows
  paint(texelFetch(INKS, ivec2(v, 0), 0).rgb, 1.);
  DEPTH = depthOf((int(here.g * 255. + .5) | (int(here.b * 255. + .5) & 15) << 8) + MORE, vec2(SLIDE, 0), v);
}`);
// the lamps painted on a sheet go out, or on again: all that run on the same source
function switchLamps(p, source) {
  p.switched ||= new Map();
  let it = p.switched.get(source);
  if (!it) {
    const dots = [];
    p.lamps.get(source).forEach((lamp, i) => {
      const off = darkened(p.d[i], lamp);
      if (off !== p.d[i]) dots.push([i, p.d[i], off]);
    });
    const xs = dots.map(([i]) => i % p.w), ys = dots.map(([i]) => Math.floor(i / p.w));
    it = { out: false, dots, around: [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1] };
    p.switched.set(source, it);
  }
  it.out = isOut(source);
  if (!it.dots.length) return;
  for (const [i, on, off] of it.dots) {
    const v = p.d[i] = it.out ? off : on;
    p.bytes[i * 4] = v & 255;
    p.bytes[i * 4 + 2] = p.bytes[i * 4 + 2] & 15 | v >> 8 << 4;
  }
  const [x0, y0, x1, y1] = it.around, w = x1 - x0, part = new Uint8Array(w * (y1 - y0) * 4);
  for (let y = y0; y < y1; y++) part.set(p.bytes.subarray((y * p.w + x0) * 4, (y * p.w + x1) * 4), (y - y0) * w * 4);
  update(p.sheet, x0, y0, w, y1 - y0, part);
}
function layer(p, shift, t) { // foliage rustles in small clumps; everything else holds still
  if (!p.sheet) bake(p);
  p.lamps?.forEach((_, source) => {
    if (isOut(source) !== !!p.switched?.get(source)?.out) switchLamps(p, source);
  });
  p.top = oy; // the row where it begins
  const left = Math.round(cx - W / 2) - dotAt(-shift) + p.ox;
  flush();
  BEHIND.front = Math.max(BEHIND.front, p.front + (oy + ABOVE << 1));
  BEHIND.bed = -shift;
  wash(LAYERED, {
    SHEET: p.sheet,
    BENDS: p.bends,
    INKS: liveInks(LUT),
    LEAFYINKS,
    FROM: [left, -oy],
    T: airTime(t),
    GALE: WIND.speed,
    MORE: oy + ABOVE << 1,
    SLIDE: pastDot(-shift),
  }, [
    -left,
    oy,
    p.w - left,
    p.h + oy,
  ]);
  for (const z of p.named || []) {
    ZONES.push({
      name: z.name,
      x0: z.x0 + p.ox - left,
      x1: z.x1 + p.ox - left,
      y0: z.y0 + oy,
      y1: z.foot + 1 + oy,
      deep: deepAt(z.foot + oy),
    });
  }
  shadeSheet(p, -left); // and what stands on it throws a shadow on it
  lookAgain();
}
/* ---------- trees: a list of joints, bent by the wind (the card works that out), and thousands of dots that each belong to one of them ---------- */
// the paint of a dot says one more thing: whether it is a leaf
const LEAFBIT = 8192;
// once: where every joint sits in still air, which bough it moves with, and all its dots. One dot: joint, how far along it, how far to the side; or bough, x, y; and its paint
function rest(T) {
  const dots = [],
    box = T.box = [Infinity, Infinity, -Infinity, -Infinity], // how far the leaves reach, from the foot of the trunk
    dot = (joint, leaf, x, y, v) => {
      dots.push(joint, x, y, v + (leaf ? LEAFBIT : 0));
      if (leaf) {
        [box[0], box[1], box[2], box[3]] = [
          Math.min(box[0], x),
          Math.min(box[1], y),
          Math.max(box[2], x + 1),
          Math.max(box[3], y + 1),
        ];
      }
    };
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
            ? dye(K.PINK, s)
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
    if (dots[i + 3] < LEAFBIT) continue;
    dots[i + 1] -= T[dots[i]].ex;
    dots[i + 2] -= T[dots[i]].ey;
  }
  T.dots = Float32Array.from(dots);
  T.many = dots.length / 4;
  T.layers = layersOf(T, dots);
  T.sheet = texture(
    'numbers',
    T.length,
    2,
    Float32Array.from([...T.flatMap((b) => [b.a, b.len, b.par, 0]), ...T.flatMap((b) => [b.r, b.ph, b.d, 0])]),
  ); // what the wind needs to know about every joint
  T.still = true;
}
// how many leaves lie on top of each other where this one is, for every dot: one at the edge of a tree, eight or more in the middle. To see something through them, all of them have to go (TREE)
function layersOf(T, dots) {
  const at = new Map(), spots = [], key = (x, y) => Math.round(y) * 4096 + Math.round(x);
  for (let i = 0; i < dots.length; i += 4) {
    const [n, u, v, paint] = dots.slice(i, i + 4), b = T[n], leaf = paint >= LEAFBIT;
    const spot = key(leaf ? b.ex + u : lerp(b.sx, b.ex, u) + v, leaf ? b.ey + v : lerp(b.sy, b.ey, u));
    spots.push(spot);
    if (leaf || b.r < 1) at.set(spot, (at.get(spot) || 0) + 1);
  }
  return Float32Array.from(spots, (spot) => { // and around it, because of the wind
    let sum = 0, many = 0;
    for (let v = -2; v <= 2; v++) {
      for (let u = -2; u <= 2; u++) {
        const n = at.get(spot + v * 4096 + u);
        if (n) [sum, many] = [sum + n, many + 1];
      }
    }
    return many ? Math.max(1, sum / many) : 1;
  });
}
// where a dot of a tree is just now, in this wind: from the foot of the trunk, y upwards negative. For the tree, and for its shadow (shadows.js)
const INTHEWIND = `
layout(location = 0) in vec4 DOT; uniform sampler2D JOINTS; uniform float T, WIND, GALE;
// how much the wind turns one joint. Whatever grows on it turns along
float sway(int i) { vec4 q = texelFetch(JOINTS, ivec2(i, 1), 0); return (WIND * .016 * (1. + GALE * 1.5) + sin(T * (1.1 + q.x * .1) + q.y) * .012 * (1. + GALE * 1.6)) * (7. - q.z) * .55; }
bool leaf() { return (int(DOT.w) & ${LEAFBIT}) != 0; }
vec2 inTheWind() {
  int me = int(DOT.x), i = me; float turn = 0.; for (int n = 0; n < 24; n++) { int up = int(texelFetch(JOINTS, ivec2(i, 0), 0).z); if (up < 0) break; turn += sway(i); i = up; }
  // from this joint down to the ground, adding up every piece of wood on the way
  vec2 tip = vec2(0), start = vec2(0); i = me; for (int n = 0; n < 24; n++) { vec4 b = texelFetch(JOINTS, ivec2(i, 0), 0); vec2 piece = vec2(cos(b.x + turn), sin(b.x + turn)) * b.y; tip += piece; if (i != me) start += piece; if (b.z < 0.) break; turn -= sway(i); i = int(b.z); }
  return leaf() ? floor(tip + DOT.yz + GALE * vec2(sin(T * 5.3 + DOT.y * 1.9 + DOT.z * 2.7), sin(T * 4.1 + DOT.y * 2.3 - DOT.z) * .6) * (.5 + WIND * .35) + .5) :   // in a gale every leaf flutters as well
    floor(mix(start, tip, DOT.y) + vec2(DOT.z, 0));
}
void dotAt_(vec2 at) { gl_PointSize = 1.; gl_Position = vec4((at + .5) / vec2(VIEW) * 2. - 1., 0, 1); }`;
const TREE = shader(
  `
flat in int PAINT; uniform sampler2D INKS; uniform int DEEP; uniform float SLIDE;
void main() {
  int v = PAINT & ${LEAFBIT - 1}; paint(texelFetch(INKS, ivec2(v, 0), 0).rgb, 1.);
  DEPTH = depthOf(DEEP, vec2(SLIDE, 0), (v - 1) >> 3 == ${K.PINK} ? ${
    dye(BLOOM)
  } : v);   // to the light, a pink blossom is a blossom like any other
}`,
  `${INTHEWIND}
layout(location = 1) in float LAYERS; uniform sampler2D SPARE; uniform int FOOTROW, SPAREAT, SPARECELL; uniform ivec2 FROM; flat out int PAINT;
void main() {
  PAINT = int(DOT.w); vec2 at = vec2(FROM) + inTheWind(); dotAt_(at);
  // a leaf or a twig that hides something worth seeing (inview.js) may have to go for a while. Always the same ones first. gone: how much of what is behind should show. The more layers, the more of them have to go for that
  if (leaf() || texelFetch(JOINTS, ivec2(int(DOT.x), 1), 0).x < 1.) {
    vec2 q = vec2(at.x + float(SPAREAT), at.y) / float(SPARECELL) - .5, f = fract(q); ivec2 i = ivec2(floor(q)), most = textureSize(SPARE, 0) - 1; vec4 open = vec4(0);
    for (int n = 0; n < 4; n++) open[n] = texelFetch(SPARE, clamp(i + ivec2(n & 1, n >> 1), ivec2(0), most), 0).r;
    float gone = mix(mix(open.x, open.y, f.x), mix(open.z, open.w, f.x), f.y), foot = texelFetch(SPARE, clamp(ivec2(q + .5), ivec2(0), most), 0).g * 510.;
    if (gone > 0. && float(FOOTROW) > foot && cell(gl_VertexID & 255, gl_VertexID >> 8) < pow(gone, 1. / LAYERS)) gl_Position = vec4(2, 2, 0, 1); }
}`,
);
function drawTree(T, shift, t) {
  const X = T.x - Math.round(cx - W / 2) + dotAt(-shift), Y = T.y + oy;
  if (!onScreen(X, 190)) return;
  if (!T.still) rest(T);
  T.deep = deepAt(Y);
  // a click goes through the leaves to whatever is behind them, and only if there is nothing, it is for the tree (findZone, clicks.js). Unless the tree is solid
  if (T.name) {
    ZONES.push({ name: T.name, x0: X + T.box[0], y0: Y + T.box[1], x1: X + T.box[2], y1: Y + T.box[3], deep: T.deep, tree: T });
  }
  treeShade(T, X, Y, t);
  inTurn(deepAt(Y), () => treeAt(T, X, Y, shift, t));
}
// all its dots, ready to be drawn
function dotsOf(T) {
  if (!T.still) rest(T);
  if (!T.on) {
    T.on = gl.createVertexArray();
    gl.bindVertexArray(T.on);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, T.dots, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, T.layers, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 4, 0);
  }
  gl.bindVertexArray(T.on);
}
function treeAt(T, X, Y, shift, t) {
  dotsOf(T);
  if (!usable(TREE)) return;
  paintOn(EASEL);
  using(TREE, {
    JOINTS: T.sheet,
    SPARE: THINNED.sheet,
    SPAREAT: THINNED.at,
    SPARECELL: CELL,
    FOOTROW: Y,
    T: airTime(t),
    WIND: wind(T.x, t),
    GALE: WIND.speed,
    INKS: liveInks(LUT),
    FROM: [X, Y],
    DEEP: deepAt(Y),
    SLIDE: pastDot(-shift),
  });
  mixing('over');
  gl.drawArrays(gl.POINTS, 0, T.many);
}
// a tree throws the shadow of its own leaves: the same dots as the tree, in the same wind (INTHEWIND, backdrop.js), laid down on the ground away from the light. First it is counted how many are in the way of the light, and then the ground gets that much darker, once
const LEAFSHADE = shader(
    `flat in float MUCH; out vec4 SUM; void main() { SUM = vec4(MUCH); }`,
    `${INTHEWIND}
uniform ivec2 FROM; uniform float LEAN, DOWN; flat out float MUCH;
void main() { vec2 at = inTheWind(); float up = max(0., -at.y); MUCH = leaf() ? .0625 : .75; dotAt_(vec2(FROM) + floor(vec2(at.x + LEAN * up, up * DOWN) + .5)); }`,
    '',
  ),
  INTHESHADE = shader(`uniform sampler2D SHADE, SEEN; uniform int DEEP; uniform float DARK; uniform vec3 INK;
void main() {
  float n = texelFetch(SHADE, P, 0).r * 16.; int d = deepOf(texelFetch(SEEN, P, 0)); if (n < .5 || !isFlat(d) && d > DEEP + 2) discard;   // not on what stands nearer to us
  paint(INK, floor(DARK * (1. - pow(.9, n)) + .5) / 16.);
}`);
// whatever the card draws by itself throws its shadow like this. count(): draw it once more, laid down on the ground, on a layer that counts how much is in the way (16 is opaque). Then the ground there gets darker, once. y: the row where it stands
function layShade(y, area, count) {
  const dark = 8 * gloom(), deep = deepAt(y);
  if (dark < 1) return;
  inTurn(deep, () => {
    if (!usable(INTHESHADE)) return;
    paintOn(LAYER.shade);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    mixing('add');
    count();
    wash(INTHESHADE, {
      SHADE: LAYER.shade.leaves,
      SEEN: LAYER.seen.depth,
      DEEP: deep,
      DARK: dark,
      INK: bytes(DUSK).map((v) => v / 255),
    }, area);
  }, true);
}
// how a shadow falls from there: how far to the side and how far down the picture for each dot of height. x: in the world, tall: about how high it is
const slant = (x, y, tall) => ({ LEAN: fan(x, y - levelGround) * SHORT, DOWN: shadowFalls(y - oy, SHORT, tall) });
function treeShade(T, X, Y, t) {
  layShade(Y, [X - 190, Y, X + 190, Y + 70], () => {
    if (!usable(LEAFSHADE)) return;
    dotsOf(T);
    using(LEAFSHADE, {
      JOINTS: T.sheet,
      T: airTime(t),
      WIND: wind(T.x, t),
      GALE: WIND.speed,
      FROM: [X, Y],
      ...slant(T.x, Y, 64),
    });
    gl.drawArrays(gl.POINTS, 0, T.many);
  });
}
