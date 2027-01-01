/* ---------- the graphics card (WebGL 2). Nothing here knows what it is painting ----------
   A frame is a long list of strokes, painted in the order they were asked for: one dot (put), a drawing (blit), a glow, a shadow. They are collected and sent off together (flush).
     brush(glsl, helpers)   a new kind of stroke, a few lines of shader that decide about one dot (and functions of its own, if it needs any). Gives a function: (x, y, w, h, {c, l, k, c2, art, row, flat}) => paints with it
     shader(glsl) and wash  a whole shader of its own, laid over part of the picture. For skies, water, and whatever has to look at the picture as it is so far (PICTURE)
   There are four layers, painted together: colour, depth (and which paint it was), glow, and how much that glow covers. The last number of each only says how solid the stroke is there, so that it can cover one layer and leave another alone.
   In a shader: P is the dot on the screen; paint(colour, how solid), shine(colour, how strong) and outshine(colour before, colour after) do the work; cell, bay, noise and smoke are the same as in maths.js ---------- */
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
// adding up light takes finer numbers than colours do. Nearly every card can paint with them, but it has to be asked first
// and asking whether a shader is done, without waiting for it, only works for those that are built after this
let sideBySide = null;
const finer = () => {
  sideBySide = gl.getExtension('KHR_parallel_shader_compile');
  return gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
};

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D RANDOM, SMOKES; uniform ivec2 VIEW;
const float TURN = 6.2832;
float cell(int x, int y) { return texelFetch(RANDOM, ivec2(x & 255, y & 255), 0).r; }
const float BAYS[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
float bay(int x, int y) { return (BAYS[(x & 3) + ((y & 3) << 2)] + .5) / 16.; }
float noise(float x, float y) {
  ivec2 i = ivec2(floor(vec2(x, y))); vec2 f = fract(vec2(x, y)); f = f * f * (3. - 2. * f);
  return mix(mix(cell(i.x, i.y), cell(i.x + 1, i.y), f.x), mix(cell(i.x, i.y + 1), cell(i.x + 1, i.y + 1), f.x), f.y);
}
float smoke(float x, float y) { return texelFetch(SMOKES, ivec2(floor(vec2(x, y))) & 255, 0).r; }
int paintOf(vec4 d) { return int(d.r * 255. + .5) | int(d.g * 255. + .5) << 8; }   // two bytes (dots)
int deepOf(vec4 d) { return int(d.r * 1023. + .5) | (int(d.g * 1023. + .5) & 3) << 10; }
vec2 slideOf(vec4 d) { int g = int(d.g * 1023. + .5); return vec2(g >> 2 & 15, g >> 6 & 7) / vec2(16, 8); }
float nearest(float v) { return floor(v + .5); }
`;
const LAYERS = `
layout(location = 0) out vec4 COLOUR; layout(location = 1) out vec4 DEPTH; layout(location = 2) out vec4 GLOW; layout(location = 3) out vec4 COVER;
#define DIMGLOW(much) GLOW = COVER = vec4(0, 0, 0, much)
#define SAMEGLOW DIMGLOW(0.)
#define NOGLOW DIMGLOW(1.)
void paint(vec3 c, float a) { a = min(a, 1.); COLOUR = vec4(c * a, a); DEPTH = vec4(0); if (a >= 1.) NOGLOW; else SAMEGLOW; }
void outshine(vec3 was, vec3 now) { paint(now, 1.); DIMGLOW(clamp(dot(now - was, vec3(.3, .59, .11)) * 2., 0., 1.)); }   // for light over the whole picture: the brighter a dot gets, the less is left of the glow of any lamp on it
void shine(vec3 c, float l) { if (l < .1) discard; float b = floor(min(255., l * 15.94)) / 255.; COLOUR = vec4(0); DEPTH = vec4(0); GLOW = vec4(c * b, b); COVER = vec4(b, 0, 0, b); }
// how deep it is, how far it really is past this dot (slide), and what it is made of: 12 bits, 4 and 3, and 10, on a layer that has 10 bits for each
vec4 depthOf(int deep, vec2 slide, int what) { ivec2 q = ivec2(slide * vec2(16, 8)); return vec4(float(deep & 1023), float(deep >> 10 & 3 | q.x << 2 | q.y << 6), float(max(what - 1, 0) >> 3), 1023.) / 1023.; }
`;
// everything is upright: row 0 is the top one, on the layers just as in the code. Only the very last step, onto the page, turns it over
const BOX = `
uniform ivec4 AREA; void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4((vec2(AREA.xy) + c * vec2(AREA.zw - AREA.xy)) / vec2(VIEW) * 2. - 1., 0, 1);
}`;

/* ---------- shaders and textures: made the first time they are needed, and made again if the card forgets them ---------- */
const MADE = []; // everything that lives on the card
const shader = (frag, vert = BOX, layers = LAYERS) => {
  const it = { frag, vert, layers, on: null };
  MADE.push(it);
  return it;
};
// hand it to the browser, which builds it in the background. Asking anything about it makes everything wait until it is done, so that comes later (compiled)
function build(it) {
  const id = it.id = gl.createProgram();
  if (it === STROKES) it.frag = strokesCode();
  const head = COMMON + it.layers + '\n#define P ivec2(gl_FragCoord.xy)\n';
  it.parts = [[gl.VERTEX_SHADER, COMMON + it.vert], [gl.FRAGMENT_SHADER, head + it.frag]].map(([kind, code]) => {
    const s = gl.createShader(kind);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(id, s);
    return s;
  });
  gl.linkProgram(id);
}
// The page never stands still for a shader. The first picture comes as soon as all it needs is done (builtFirst). The other shaders follow one by one, and until one is done, whatever it paints is left out
const buildFirst = (list) =>
  list.forEach((it) => {
    it.first = true;
    build(it);
  });
// a browser that can't be asked gets a good second
const done = (it) =>
  sideBySide ? gl.getProgramParameter(it.id, sideBySide.COMPLETION_STATUS_KHR) : it.first || performance.now() - it.since > 1500;
const builtFirst = async (soFar) => { // soFar: is told how many of them are done, 0 to 1
  const list = MADE.filter((it) => it.first);
  for (let n; (n = list.filter(done).length) < list.length;) {
    soFar(n / list.length);
    await new Promise((ok) => setTimeout(ok, 8));
  }
  list.forEach(compiled); // all before the first stroke: any question to the card waits until it has painted everything so far
};
const buildRest = () => {
  const next = MADE.find((it) => it.vert && !it.on);
  if (!next) return;
  if (usable(next)) warmUp(next);
  setTimeout(buildRest, 50);
};
// built is not ready: the card does the last part of the work when a shader paints for the first time, and everything waits for that. So each of them paints nothing at all once, long before somebody asks for it
function warmUp(it) {
  if (it.layers !== LAYERS || !LAYER) return;
  const { id, slots } = it.on;
  washing();
  for (const on of [LAYER.now, LAYER.after]) {
    paintOn(on);
    gl.useProgram(id);
    for (const { unit } of Object.values(slots)) {
      if (unit === undefined) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textured(RANDOM)); // anything but what is being painted on
    }
    if (slots.AREA) gl.uniform4iv(slots.AREA.at, NOTHING);
    mixing('over');
    quad();
  }
  gl.flush();
}
function usable(it) {
  if (it.on || it.first) return true;
  if (!it.id) {
    build(it);
    it.since = performance.now();
    return false;
  }
  return done(it) && !!compiled(it);
}
function compiled(it) {
  if (it.on) return it.on;
  if (!it.id) build(it);
  const { id, parts } = it;
  if (DEV && !gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error([...parts.map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(id), it.frag].join('\n'));
  }
  const slots = {};
  let unit = 0;
  gl.useProgram(id);
  for (let i = 0, n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const { name, type } = gl.getActiveUniform(id, i), at = gl.getUniformLocation(id, name);
    const how = {
      [gl.FLOAT]: '1fv',
      [gl.FLOAT_VEC2]: '2fv',
      [gl.FLOAT_VEC3]: '3fv',
      [gl.FLOAT_VEC4]: '4fv',
      [gl.INT]: '1iv',
      [gl.INT_VEC2]: '2iv',
      [gl.INT_VEC4]: '4iv',
    }[type];
    slots[name.replace('[0]', '')] = type === gl.SAMPLER_2D ? { unit: unit++, at } : { at, how: 'uniform' + how };
    if (type === gl.SAMPLER_2D) gl.uniform1i(at, unit - 1);
  }
  return it.on = { id, slots };
}
// use a shader, with these values: numbers, lists of numbers, or textures, by the names they have in there
const ONE = [0];
function using(it, values) {
  const { id, slots } = compiled(it);
  gl.useProgram(id);
  for (const name in slots) {
    const { unit, at, how } = slots[name], v = name in values ? values[name] : EVERYWHERE[name]();
    if (unit !== undefined) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textured(v));
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      ONE[0] = +v;
      gl[how](at, ONE);
    } else gl[how](at, v);
  }
}
const KINDS = {
  byte: ['R8', 'RED', 'UNSIGNED_BYTE'],
  dots: ['RG8', 'RG', 'UNSIGNED_BYTE'], // paint: two bytes each
  colour: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE'],
  depth: ['RGB10_A2', 'RGBA', 'UNSIGNED_INT_2_10_10_10_REV'],
  number: ['R32F', 'RED', 'FLOAT'],
  numbers: ['RGBA32F', 'RGBA', 'FLOAT'],
  light: ['RGBA16F', 'RGBA', 'HALF_FLOAT'],
};
// a texture. data: a typed array, a function that makes one, or nothing. smooth: colours in between are mixed
const texture = (kind, w, h, data = null, smooth = false) => {
  const it = { kind, w, h, data, smooth, on: null, fresh: true };
  MADE.push(it);
  return it;
};
const raw = (data) =>
  data instanceof Uint32Array || data instanceof Uint16Array
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
    : data instanceof Uint8ClampedArray
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
    : data;
function textured(it) {
  if (it.on && !it.fresh) return it.on;
  const [inside, format, type] = KINDS[it.kind], how = it.smooth ? gl.LINEAR : gl.NEAREST, born = !it.on;
  if (born) it.on = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, it.on);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const data = typeof it.data === 'function' ? it.data() : it.data;
  if (DEV && data !== null && !ArrayBuffer.isView(data)) throw new Error('not a texture: ' + it.kind + ' ' + it.w + 'x' + it.h);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl[inside], it.w, it.h, 0, gl[format], gl[type], raw(data));
  if (born) {
    for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], how);
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
  }
  it.fresh = false;
  return it.on;
}
// part of it, straight away
const update = (it, x, y, w, h, data) => {
  const [, format, type] = KINDS[it.kind];
  gl.bindTexture(gl.TEXTURE_2D, textured(it));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl[format], gl[type], raw(data));
};
const RANDOM = texture('number', 256, 256, RT), SMOKES = texture('number', 256, 256, SMOKE);
const EVERYWHERE = { RANDOM: () => RANDOM, SMOKES: () => SMOKES, VIEW: () => [W, H] }; // what every shader can ask for
// a short list of colours that change at night (fadesAtNight), as a texture one dot high
const inksOf = new Map();
const liveInks = (list) => {
  let it = inksOf.get(list);
  if (!it) {
    inksOf.set(
      list,
      it = Object.assign(texture('colour', list.length, 1, () => Uint32Array.from(list)), { night: NIGHT.no }),
    );
  }
  if (it.night !== NIGHT.no) {
    it.night = NIGHT.no;
    it.fresh = true;
  }
  return it;
};

/* ---------- something to paint on: one texture, or several at once ---------- */
const easel = (...layers) => {
  const it = { layers, on: null };
  MADE.push(it);
  return it;
};
const forget = (it) => {
  for (const q of [it, ...it.layers]) {
    const at = MADE.indexOf(q);
    if (at < 0) continue;
    MADE.splice(at, 1);
    if (q.on) q === it ? gl.deleteFramebuffer(q.on) : gl.deleteTexture(q.on);
    if (q.near) gl.deleteRenderbuffer(q.near);
  }
};
function paintOn(it, w = W, h = H) {
  if (!it.on) {
    const ids = it.layers.map(textured);
    it.on = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, it.on);
    ids.forEach((id, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, id, 0));
    gl.drawBuffers(ids.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (it.models) { // what is in front of what, for models
      gl.bindRenderbuffer(gl.RENDERBUFFER, it.near = gl.createRenderbuffer());
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, it.near);
    }
  } else gl.bindFramebuffer(gl.FRAMEBUFFER, it.on);
  gl.viewport(0, 0, w, h);
}
// now: this frame. lit: the same once the light has fallen on it. before: how it looked just before a wash. sum: how much light falls where. shade: how many leaves are between a dot of ground and the light
let LAYER = null, EASEL = null;
function newLayers() {
  if (LAYER) {
    for (const it of [LAYER.now, LAYER.lit, LAYER.after, LAYER.sum, LAYER.before, LAYER.seen, LAYER.shade]) {
      forget(it);
    }
  }
  const sheet = (kind = 'colour') => texture(kind, W, H), now = easel(sheet(), sheet('depth'), sheet(), sheet());
  now.models = true;
  LAYER = {
    now,
    sum: easel(texture('light', W, H)),
    before: easel(sheet()),
    seen: easel(sheet('depth')),
    shade: easel(sheet('byte')),
  };
  LAYER.lit = easel(sheet(), sheet('depth'));
  LAYER.after = { layers: [...LAYER.lit.layers, ...now.layers.slice(2)], on: null };
  MADE.push(LAYER.after);
}
// from here on, everything is painted on this one
const paintingOn = (it) => {
  flush();
  EASEL = it;
};
// everything painted in there is hidden, dot by dot, by what has been painted already and stands nearer to us (a bigger FOOT). What lies flat on the ground hides nobody
let hides = false;
const lookAgain = () => { // remember how deep everything is that has been painted so far
  flush();
  paintOn(EASEL);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.bindTexture(gl.TEXTURE_2D, textured(LAYER.seen.layers[0]));
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
};
const behindNearer = (draw) => {
  if (!turns) lookAgain(); // in there, what is painted along the way sorts itself (inDepth)
  const was = hides;
  hides = true;
  draw();
  hides = was;
};
/* ---------- from the furthest to the nearest ----------
   Whatever is painted in there waits until all of it is known, and is then painted by the row its foot is on: the nearer, the later. In what order it was said makes no difference, except between things on the same row
   What knows no row of its own goes with whatever was painted just before it. What lies on the ground comes before everything that stands on it. Trees and models wait in the same line (inTurn) */
const SHADOWS = 10000, STANDING = 20000;
let turns = null; // {row: the last one, others: [which stroke it is in place of] -> what to do}
const inDepth = (draw) => {
  if (turns) return draw();
  lookAgain();
  turns = { row: 0, others: new Map() };
  draw();
  flush();
  turns = null;
};
// something the card draws by itself, in one go. deep: which row it stands on (deepAt). lies: it is a shadow, on the ground
const inTurn = (deep, draw, lies = false) => {
  if (!turns) {
    flush();
    return draw();
  }
  if (strokes === MOST) flush();
  TURN_OF[strokes] = lies ? SHADOWS + deep : STANDING + (turns.row = deep);
  turns.others.set(strokes++, draw);
};
const byDepth = () => {
  const n = strokes, { others } = turns, line = BYROW.subarray(0, n), was = turns;
  for (let i = 0; i < n; i++) line[i] = TURN_OF[i] * 32768 + i;
  line.sort();
  strokes = 0;
  turns = null;
  let ready = 0;
  const out = () => {
    if (ready) paintStrokes(SORTED, ready);
    ready = 0;
  };
  for (let k = 0; k < n; k++) {
    const i = line[k] & 32767, other = others.get(i);
    if (other) {
      out();
      other();
    } else {
      for (let j = 0; j < 12; j++) SORTEDWHOLES[ready * 12 + j] = WHOLES[i * 12 + j];
      ready++;
    }
  }
  out();
  PALETTE.rows.clear();
  others.clear();
  turns = was;
};
const quad = (n = 1) => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
const MIXED = { over: ['ONE', 'ONE_MINUS_SRC_ALPHA'], add: ['ONE', 'ONE'] };
const mixing = (how) => {
  if (!how) return gl.disable(gl.BLEND);
  gl.enable(gl.BLEND);
  gl.blendFunc(...MIXED[how].map((k) => gl[k]));
};
let bare = null; // no list of strokes: a shader that works everything out by itself
const washing = () => {
  bare ||= gl.createVertexArray();
  gl.bindVertexArray(bare);
};
// lay a shader over the picture, or over [x0, y0, x1, y1] of it. If it asks for PICTURE, it gets what has been painted so far
function wash(it, values = {}, area = [0, 0, W, H]) {
  const a = [Math.max(0, area[0] | 0), Math.max(0, area[1] | 0), Math.min(W, area[2] | 0), Math.min(H, area[3] | 0)];
  if (a[2] <= a[0] || a[3] <= a[1] || !usable(it)) return;
  flush();
  if (compiled(it).slots.PICTURE) {
    paintOn(EASEL);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindTexture(gl.TEXTURE_2D, textured(LAYER.before.layers[0]));
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
  }
  washing();
  paintOn(EASEL);
  using(it, { AREA: a, PICTURE: LAYER.before.layers[0], ...values });
  mixing('over');
  quad();
}
// a shader that fills an easel of its own, w by h: something worked out beforehand, for another one to use
function workOut(it, on, w, h, values = {}, { n = 1, add = false, wipe = true } = {}) {
  if (!usable(it)) return;
  washing();
  paintOn(on, w, h);
  using(it, { AREA: [0, 0, w, h], VIEW: [w, h], ...values });
  if (add && wipe) gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  mixing(add ? 'add' : null);
  quad(n);
}

/* ---------- drawings, side by side on two big textures: one of paints (Sprite), one of finished colours (image) ---------- */
const shelves = (kind, w, h) => ({ sheet: texture(kind, w, h), era: 1, x: 0, y: 0, tall: 0 });
const ATLAS = shelves('dots', 2048, 2048), IMAGES = shelves('colour', 2048, 1024);
// where a drawing is. When the shelves are full they are cleared, and whatever is still in use comes back by itself
function shelved(on, p, w, h, data) {
  const s = p.slot;
  if (s && s.era === on.era) return s;
  if (on.x + w > on.sheet.w) {
    on.x = 0;
    on.y += on.tall;
    on.tall = 0;
  }
  if (on.y + h > on.sheet.h) {
    flush();
    on.era++;
    on.x = on.y = on.tall = 0;
  }
  const slot = p.slot = { era: on.era, u: on.x, v: on.y };
  update(on.sheet, slot.u, slot.v, w, h, data);
  on.x += w;
  on.tall = Math.max(on.tall, h);
  return slot;
}
const spriteAt = (p) => shelved(ATLAS, p, p.w, p.h, p.d);
// finished paint, w by h. Where it is 0 there is nothing
const image = (w, h, paint) => ({ w, h, paint, slot: null });
const imageAt = (p) => shelved(IMAGES, p, p.w, p.h, p.paint);
// the sets of colours in use, one in each row
const PALETTE = { rows: new Map(), all: new Uint32Array(INKCOUNT * 64), sheet: texture('colour', INKCOUNT, 64) };
function inkRow(inks) {
  let row = PALETTE.rows.get(inks);
  if (row !== undefined) return row;
  if (PALETTE.rows.size === 64) flush();
  PALETTE.rows.set(inks, row = PALETTE.rows.size);
  for (let i = 0, at = row * INKCOUNT, n = Math.min(INKCOUNT, inks.length); i < n; i++) PALETTE.all[at + i] = inks[i];
  return row;
}

/* ---------- strokes ---------- */
const MOST = 20000,
  SIZE = 48,
  LIST = new ArrayBuffer(MOST * SIZE),
  SHORTS = new Int16Array(LIST),
  WHOLES = new Uint32Array(LIST),
  FLOATS = new Float32Array(LIST);
const TURN_OF = new Int32Array(MOST),
  BYROW = new Uint32Array(MOST),
  SORTED = new ArrayBuffer(MOST * SIZE),
  SORTEDWHOLES = new Uint32Array(SORTED);
let strokes = 0, list = null, cut = null; // cut: [x0, x1], while something shows only between two edges (within)
const BRUSHES = [];
const NOTHING = [0, 0, 0, 0];
// kind: which brush. l: 0 to 16. k: four numbers for the brush. flat: it stays put at a party and in a mirror
// where something is: on which dot, and how far on towards the next one, to the nearest sixteenth. Everything goes by this, or the scenery and whoever stands in it would hop against each other as the view slides
const dotAt = (x) => Math.round(x * 16) >> 4, pastDot = (x) => (Math.round(x * 16) & 15) / 16;
// x and y needn't be whole: the stroke is painted on the dot they fall in, and what is left over goes along with it (slide), for the last step to put right (show)
// whatever floats about (sparks, foam, the lamp on a mast) knows no foot of its own. If it doesn't move along with the scenery behind it, it still has to say where between two dots it is, or it would hop. front: the nearest thing painted so far. bed: how far the scenery has slid. Whoever moves along is a whole number of dots away from that, exactly; being nearly there is a coincidence, and over again a moment later
const BEHIND = { front: 0, bed: 0 };
const inStepWithBed = (x, y, off = x - BEHIND.bed) => Math.abs(off - Math.round(off)) < 1e-6 && y === Math.round(y);
// how much room something takes up on the screen, with everything that belongs to it: a ladder, a sign, a hat. Light, smoke and water don't count, only what is solid
let extent = null;
const measured = (draw) => {
  const was = extent, mine = extent = [Infinity, Infinity, -Infinity, -Infinity];
  draw();
  extent = was;
  return mine[0] < mine[2] ? mine : null;
};
function stroke(kind, x, y, w, h, c, l, k, c2, u, v, row, flip, still) {
  if (bent?.c && !still) { // a detail of somebody who bows goes along with them (together, draw.js)
    if (bent.back) {
      x = 2 * bent.x - x - w + 1;
      flip = !flip;
    }
    const dx = x + w / 2 - bent.px, dy = (y + h / 2 - bent.py) * bent.low;
    if (bent.dips) y += Math.round(dipAt(bent, x + w / 2, bent.py - y - h / 2));
    else if (dy < 0) {
      x += Math.round(dx * bent.c - dy * bent.s - dx);
      y += Math.round(dx * bent.s + dy * bent.c - dy / bent.low);
    }
  }
  if (!still) y += hop;
  if (mirror && !still) {
    x = mirror - x - w + 1;
    flip = !flip;
  }
  const along = inStepWithBed(x, y), x16 = Math.round(x * 16), y16 = Math.round(y * 16), slide = x16 & 15 | (y16 & 15) << 4;
  x = x16 >> 4;
  y = y16 >> 4;
  if (x >= W || y >= H || x + w <= 0 || y + h <= 0) return;
  if (extent && !still && l >= 16 && (kind < 2 || BRUSHES[kind - 2].solid)) {
    extent[0] = Math.min(extent[0], x);
    extent[1] = Math.min(extent[1], y);
    extent[2] = Math.max(extent[2], x + w);
    extent[3] = Math.max(extent[3], y + h);
  }
  if (strokes === MOST) flush();
  if (FOOT !== null) BEHIND.front = Math.max(BEHIND.front, FOOT);
  const says = !still && (FOOT !== null || !along),
    deep = says ? FOOT ?? Math.max(BEHIND.front, deepAt(y + h)) : still && FOOT !== null ? FOOT : 0; // still: a shadow. It falls behind whatever stands in front of it
  if (turns) {
    // first whatever lies on the ground, then the shadows that fall on it, then everything that stands there
    if (still && FOOT === null) TURN_OF[strokes] = SHADOWS + deepAt(y);
    else if (deep & 1) TURN_OF[strokes] = deepAt(y);
    else TURN_OF[strokes] = STANDING + (turns.row = deep || turns.row);
  }
  const i = strokes++ * 12, s = i * 2;
  SHORTS[s] = x;
  SHORTS[s + 1] = y;
  SHORTS[s + 2] = w;
  SHORTS[s + 3] = h;
  SHORTS[s + 4] = u;
  SHORTS[s + 5] = v;
  SHORTS[s + 6] = cut ? cut[0] : 0;
  SHORTS[s + 7] = cut ? cut[1] : W;
  WHOLES[i + 4] = c;
  WHOLES[i + 5] = kind | (flip ? 256 : 0) | (veil ? veil.side << 9 : 0) | row << 16 | slide << 22 |
    (says ? 1 << 30 : 0) | (hides ? 1 << 31 : 0);
  WHOLES[i + 6] = deep | l * 256 << 16;
  WHOLES[i + 7] = c2;
  FLOATS[i + 8] = k[0];
  FLOATS[i + 9] = k[1];
  FLOATS[i + 10] = k[2];
  FLOATS[i + 11] = k[3];
}
// In a brush: AT is the dot within the stroke, BIG how big that is, C and C2 its colours, L how solid, K the four numbers; sprite(at) and picture(at) look into art, ink(i) into row

const brush = (glsl, helpers = '') => {
  const kind = BRUSHES.push({ glsl, helpers, solid: glsl.includes('solid(') }) + 1;
  return (x, y, w, h, { c = 0, l = 16, k = NOTHING, c2 = 0, art, row, flip = false, flat = false } = {}) => {
    const slot = !art ? null : art.paint ? imageAt(art) : spriteAt(art), inks = row ? inkRow(row) : 0;
    stroke(kind, x, y, w, h, c, l, k, c2, slot ? slot.u : 0, slot ? slot.v : 0, inks, flip, flat);
  };
};
const STROKES = shader(
  '',
  `
layout(location = 0) in ivec4 A; layout(location = 1) in ivec4 B; layout(location = 2) in uvec4 D; layout(location = 3) in vec4 E;
flat out ivec4 PLACE; flat out ivec4 ART; flat out uvec4 HOW; flat out vec4 K;
void main() {
  PLACE = A; ART = B; HOW = D; K = E; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4((vec2(A.xy) + c * vec2(A.zw)) / vec2(VIEW) * 2. - 1., 0, 1);
}`,
);
const strokesCode = () => `
flat in ivec4 PLACE; flat in ivec4 ART; flat in uvec4 HOW; flat in vec4 K;
uniform sampler2D DRAWINGS, PICTURES, INKS, DIST, SEEN; uniform vec2 RING;
ivec2 AT, BIG; vec3 C, C2; float L; vec2 SLIDE;
vec3 rgbOf(uint c) { return vec3(float(c & 255u), float(c >> 8 & 255u), float(c >> 16 & 255u)) / 255.; }
int sprite(ivec2 at) { return paintOf(texelFetch(DRAWINGS, ART.xy + at, 0)); }
vec4 picture(ivec2 at) { return texelFetch(PICTURES, ART.xy + at, 0); }
vec4 pictureAt(ivec2 at) { return texelFetch(PICTURES, at, 0); }
vec3 ink(int i) { return texelFetch(INKS, ivec2(i, int(HOW.y >> 16 & 63u)), 0).rgb; }
vec3 tone(float s) { return ink(1 + int(HOW.x) * 8 + clamp(int(floor(s + .5)), 0, 7)); }   // for brushes whose colour is a material
void placed(int what) { if ((HOW.y >> 30 & 1u) == 1u) DEPTH = depthOf(int(HOW.z & 65535u), SLIDE, what); }   // it has a place of its own, and doesn't go by whatever is under it
void solid(vec3 c, int what) { paint(c, 1.); placed(what); }
${BRUSHES.map((b) => b.helpers).join('')}
${BRUSHES.map((b, i) => `void brush${i + 2}() {${b.glsl}\n}`).join('\n')}
void main() {
  if (P.x < ART.z || P.x >= ART.w) discard;
  bool says = (HOW.y >> 30 & 1u) == 1u; if (says ? HOW.y >> 31 == 1u : (HOW.z & 65535u) > 0u) { int d = deepOf(texelFetch(SEEN, P, 0)); if ((d & 1) == 0 && d > int(HOW.z & 65535u) + 2) discard; }
  uint side = HOW.y >> 9 & 3u;
  if (side > 0u) { float k = clamp((RING.x - texelFetch(DIST, P, 0).r) / ${RING}., 0., 1.); if (RING.y != 1.) k = 1. - k; if ((k > .3 + bay(P.x, P.y) * .4) != (side == 2u)) discard; }
  AT = P - PLACE.xy; BIG = PLACE.zw; if ((HOW.y & 256u) != 0u) AT.x = BIG.x - 1 - AT.x;
  C = rgbOf(HOW.x); C2 = rgbOf(HOW.w); L = float(HOW.z >> 16) / 256.; SLIDE = vec2(HOW.y >> 22 & 15u, HOW.y >> 26 & 15u) / 16.;
  switch (int(HOW.y & 255u)) {
    case 0: if (L >= 16.) solid(C, 0); else paint(C, L / 16.); break;
    case 1: { int v = sprite(AT); if (v == 0) discard; solid(ink(v), v); break; }
    ${BRUSHES.map((_, i) => `case ${i + 2}: brush${i + 2}(); break;`).join('\n    ')}
  }
  if (DEPTH.a == 0. && COLOUR.a >= .5) placed(0);   // half solid is solid enough
}`;
function flush() {
  if (!strokes) return;
  if (turns) return byDepth();
  const n = strokes;
  strokes = 0;
  paintStrokes(LIST, n);
  PALETTE.rows.clear();
}
function paintStrokes(from, n) {
  if (!list) {
    list = { ways: gl.createVertexArray(), all: gl.createBuffer() };
    gl.bindVertexArray(list.ways);
    gl.bindBuffer(gl.ARRAY_BUFFER, list.all);
    for (const [i, type, at] of [[0, gl.SHORT, 0], [1, gl.SHORT, 8], [2, gl.UNSIGNED_INT, 16], [3, gl.FLOAT, 32]]) {
      gl.enableVertexAttribArray(i);
      if (type === gl.FLOAT) gl.vertexAttribPointer(i, 4, type, false, SIZE, at);
      else gl.vertexAttribIPointer(i, 4, type, SIZE, at);
      gl.vertexAttribDivisor(i, 1);
    }
  }
  if (PALETTE.rows.size) {
    update(PALETTE.sheet, 0, 0, INKCOUNT, PALETTE.rows.size, PALETTE.all.subarray(0, PALETTE.rows.size * INKCOUNT));
  }
  gl.bindVertexArray(list.ways);
  gl.bindBuffer(gl.ARRAY_BUFFER, list.all);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(from, 0, n * SIZE), gl.STREAM_DRAW);
  paintOn(EASEL);
  using(STROKES, {
    DRAWINGS: ATLAS.sheet,
    PICTURES: IMAGES.sheet,
    INKS: PALETTE.sheet,
    DIST: SPREAD.sheet || RANDOM,
    RING: [SPREAD.r, SPREAD.mode],
    SEEN: LAYER.seen.layers[0],
  });
  mixing('over');
  quad(n);
}

/* ---------- the start and the end of a frame ---------- */
const GROUND = shader(`uniform int FIRST, UP;
void main() { COLOUR = NOGLOW; DEPTH = P.y < FIRST ? vec4(0, 0, 0, 1) : depthOf(clamp(P.y + 64, 1, 2000) * 2 + 1, vec2(0), 0); }`);
// a clean background: sky above the horizon, flat ground or water below
function wipe() {
  washing();
  paintOn(EASEL);
  using(GROUND, { AREA: [0, 0, W, H], FIRST: Math.max(0, SCENE.horizon + oy) });
  mixing(null);
  quad();
}
// every dot is somewhere between where it was painted and one further right and down (slide). So up to four of them can reach this spot on the screen: the nearest one wins, and where something has just moved away, whatever is beside it fills in
const FINISH = shader(
  `uniform sampler2D PAINT, DEEP, GLOWS, COVERS; uniform int ZOOM, NUDGE; out vec4 OUT; void main() {
  vec2 at = (vec2(clamp(ivec2(P.x + NUDGE, VIEW.y * ZOOM - 1 - P.y), ivec2(0), VIEW * ZOOM - 1)) + .5) / float(ZOOM); ivec2 p = ivec2(at), best = p; vec2 f = fract(at), own = slideOf(texelFetch(DEEP, p, 0)); int most = -1;
  for (int i = 0; i < 4; i++) { ivec2 o = ivec2(i & 1, i >> 1), q = p - o; if (q.x < 0 || q.y < 0) continue; vec4 d = texelFetch(DEEP, q, 0); vec2 in_ = f + vec2(o) - slideOf(d); int near = (deepOf(d) ^ 1) + 1; if (in_.x >= 0. && in_.y >= 0. && in_.x < 1. && in_.y < 1. && near >= most) { most = near; best = q; } }
  if (most < 0) best = max(p - ivec2(f.x < own.x, f.y < own.y), ivec2(0));
  OUT = vec4(texelFetch(PAINT, best, 0).rgb * (1. - texelFetch(COVERS, best, 0).r) + texelFetch(GLOWS, best, 0).rgb, 1); }`,
  BOX,
  '',
);
// onto the page, glows last of all
function show() {
  flush();
  washing();
  using(FINISH, {
    AREA: [0, 0, W, H],
    PAINT: LAYER.after.layers[0],
    DEEP: LAYER.after.layers[1],
    GLOWS: LAYER.after.layers[2],
    COVERS: LAYER.after.layers[3],
    ZOOM: zoomed,
    NUDGE: slid(),
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, W * zoomed, H * zoomed);
  mixing(null);
  quad();
}

/* ---------- looking back: how deep, and which paint, is at one spot (and the eight around it)? For clicks ---------- */
function whatIsAt(x, y) {
  const dots = new Uint32Array(9); // ten bits each: see depthOf
  flush();
  paintOn(LAYER.now);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.readPixels(clamp((x | 0) - 1, 0, W - 3), clamp((y | 0) - 1, 0, H - 3), 3, 3, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, dots);
  return { deep: dots[4] & 4095, paints: Array.from(dots, (d) => 1 + (d >> 20 & 1023) * 8) };
}
// the card can be taken away (a phone asleep, a driver starting over). When it comes back, everything on it is made again
if (gl) {
  finer();
  cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
  cv.addEventListener('webglcontextrestored', () => {
    finer();
    for (const it of MADE) {
      it.on = it.id = null;
      it.fresh = true;
    }
    for (const it of [ATLAS, IMAGES]) it.era++, it.x = it.y = it.tall = 0;
    for (const T of TREES) T.on = null;
    strokes = 0;
    list = bare = lightList = null;
    if (ready) render(clock);
    buildRest();
  });
}
