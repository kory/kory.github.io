/* ---------- the graphics card (WebGL 2). Nothing here knows what it is painting ----------
   A frame is a long list of strokes, painted in the order they were asked for: one dot (put), a drawing (blit), a glow, a shadow. They are collected and sent off together (flush).
     brush(glsl, helpers)   a new kind of stroke, a few lines of shader that decide about one dot (and functions of its own, if it needs any). Gives a function: (x, y, w, h, {c, c2, l, k, k2, art, row, flip, overlay}) => paints with it
     shader(glsl) and wash  a whole shader of its own, laid over part of the picture. For skies, water, and whatever has to look at the picture as it is so far (PICTURE)
   There are four layers, painted together: colour, depth (and which paint it was), glow, and how much that glow covers. The last number of each only says how solid the stroke is there, so that it can cover one layer and leave another alone.
   In a shader: P is the dot on the screen; paint(colour, how solid), shine(colour, how strong), retouch(colour) and outshine(colour before, colour after) do the work; cell, bay, noise and smoke are the same as in maths.js ---------- */
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
// adding up light takes finer numbers than colours do. Nearly every card can paint with them, but it has to be asked first
// and asking whether a shader is done, without waiting for it, only works for those that are built after this
let sideBySide = null;
const finer = () => {
  sideBySide = gl.getExtension('KHR_parallel_shader_compile');
  gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
};

const ABOVE = 64; // a depth counts rows from this far above the picture (deepAt, draw.js)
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
int rowOf(int deep) { return (deep >> 1) - ${ABOVE}; }   // the same two as in draw.js: on which row it stands, and does it lie flat?
bool isFlat(int deep) { return (deep & 1) == 1; }
vec2 slideOf(vec4 d) { int g = int(d.g * 1023. + .5); return vec2(g >> 2 & 15, g >> 6 & 7) / vec2(16, 8); }
float sq(float v) { return v * v; }   // not pow(v, 2.): that may be anything at all where v is negative, and on some cards it is
float nearest(float v) { return floor(v + .5); }
`;
const LAYERS = `
layout(location = 0) out vec4 COLOUR; layout(location = 1) out vec4 DEPTH; layout(location = 2) out vec4 GLOW; layout(location = 3) out vec4 COVER;
#define DIMGLOW(much) GLOW = COVER = vec4(0, 0, 0, much)
#define SAMEGLOW DIMGLOW(0.)
#define NOGLOW DIMGLOW(1.)
void paint(vec3 c, float a) { a = min(a, 1.); COLOUR = vec4(c * a, a); DEPTH = vec4(0); if (a >= 1.) NOGLOW; else SAMEGLOW; }
void outshine(vec3 was, vec3 now) { paint(now, 1.); DIMGLOW(clamp(dot(now - was, vec3(.3, .59, .11)) * 2., 0., 1.)); }   // for light over the whole picture: the brighter a dot gets, the less is left of the glow of any lamp on it
void retouch(vec3 c) { paint(c, 1.); SAMEGLOW; }   // the same picture, only moved or tinted: every glow stays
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
const MADE = []; // everything that lives on the card. Whatever is made there is on this list by itself, with what the card gave for it in `on`. So nothing is missing when the card forgets it all. lost(): what else has to start over then
const shader = (frag, vert = BOX, layers = LAYERS) => {
  const it = { frag, vert, layers, on: null };
  MADE.push(it);
  return it;
};
// hand it to the browser, which builds it in the background. Asking anything about it makes everything wait until it is done, so that comes later (compiled)
function build(it) {
  const id = it.id = gl.createProgram();
  if (typeof it.frag === 'function') it.frag = it.frag();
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
  const warm = new Set();
  for (let n; (n = list.filter(done).length) < list.length;) {
    soFar(n / list.length);
    for (const it of list) {
      if (warm.has(it) || !done(it)) continue;
      warm.add(it);
      compiled(it);
      warmUp(it);
    }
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
  const targets = it.onto?.() || (it.layers === LAYERS ? [LAYER.now, LAYER.after] : null); // onto: what it paints on, if that is something else
  if (!LAYER || !targets) return;
  const { id, slots } = compiled(it);
  it.strokes ? reading(LISTED, new Uint8Array(SIZE)) : reading(NOLIST); // one stroke, no dots wide
  for (const on of targets) {
    paintOn(on);
    gl.useProgram(id);
    for (const { unit } of Object.values(slots)) {
      if (unit === undefined) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textured(RANDOM)); // anything but what is being painted on
    }
    if (slots.AREA) gl.uniform4iv(slots.AREA.at, NOTHING);
    mixing(it.onto ? null : 'over');
    quad();
  }
  gl.flush();
}
// while the first shaders are being built there is time to go through the whole first frame once, without painting anything: every drawing it needs, every sheet and every shadow is worked out by then (loop.js)
let rehearsing = null; // the brushes it has needed so far
const rehearse = () => {
  const needed = rehearsing = new Set();
  render(clock);
  rehearsing = null;
  BRUSHES.forEach((it, k) => it.lot = needed.has(k) ? 0 : 1);
};
function usable(it) {
  if (rehearsing) return false;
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
  data instanceof Uint32Array || data instanceof Uint16Array || data instanceof Uint8ClampedArray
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

/* ---------- lists of numbers for a shader to read: the corners of a model, the dots of a tree, the strokes of a frame ---------- */
// feed({size, ways, data, each}, ...): size: how many bytes one entry has. ways: what is in it, in the order of the shader's locations: [how many, type, at which byte]. data: the numbers, if they never change. each: one entry for every copy (quad(n)), and not for every corner
// Without any list it is for a shader that works everything out by itself
const feed = (...lists) => {
  const it = { lists, on: null, from: 0 };
  MADE.push(it);
  return it;
};
// which entry is the first to be read
const readFrom = (it, first) => {
  let i = 0;
  it.from = first;
  it.lists.forEach(({ size, ways }, k) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, it.all[k]);
    for (const [n, type, at] of ways) {
      if (type === 'FLOAT') gl.vertexAttribPointer(i++, n, gl.FLOAT, false, size, first * size + at);
      else gl.vertexAttribIPointer(i++, n, gl[type], size, first * size + at);
    }
  });
};
// the next thing to be painted reads from this. fresh: new numbers for it, if they change all the time
function reading(it, fresh = null) {
  const born = !it.on;
  if (born) it.on = gl.createVertexArray();
  gl.bindVertexArray(it.on);
  if (born) {
    let i = 0;
    it.all = it.lists.map(({ ways, data, each }) => {
      const all = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, all);
      if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const _ of ways) {
        gl.enableVertexAttribArray(i);
        if (each) gl.vertexAttribDivisor(i, 1);
        i++;
      }
      return all;
    });
    readFrom(it, 0);
  }
  if (!fresh) return;
  if (it.from) readFrom(it, 0); // new numbers are read from the start
  gl.bindBuffer(gl.ARRAY_BUFFER, it.all[0]);
  gl.bufferData(gl.ARRAY_BUFFER, fresh, gl.STREAM_DRAW);
}

/* ---------- something to paint on: one texture, or several at once ---------- */
// easel({colour, depth}): and then it.colour, it.depth are its textures
const easel = (named) => {
  const it = { ...named, layers: Object.values(named), on: null };
  MADE.push(it);
  return it;
};
const forget = (it) => {
  for (const q of [it, ...it.layers || []]) { // an easel goes with all its layers
    const at = MADE.indexOf(q);
    if (at < 0) continue;
    MADE.splice(at, 1);
    if (q.on) q.layers ? gl.deleteFramebuffer(q.on) : gl.deleteTexture(q.on);
    if (q.near) gl.deleteRenderbuffer(q.near);
  }
};
let looked = false; // has nothing been painted since the last look (lookAgain)?
function paintOn(it, w = W, h = H) {
  looked = false;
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
// what a frame is painted on, one after the other.
//   now: the picture as it is being painted    sum: how much light falls where    lit: the picture, once the light has fallen on it    after: the same, and the glows of now with it, for what comes last
//   before: how it looked just before a wash    seen: how deep everything was at the last look (lookAgain)    shade: how many leaves are between a dot of ground and the light
let LAYER = null, EASEL = null;
function newLayers() {
  if (LAYER) { for (const it of Object.values(LAYER)) forget(it); }
  const sheet = (kind = 'colour') => texture(kind, W, H),
    now = easel({ colour: sheet(), depth: sheet('depth'), glow: sheet(), cover: sheet() }),
    lit = easel({ colour: sheet(), depth: sheet('depth') });
  now.models = true;
  LAYER = {
    now,
    lit,
    after: easel({ colour: lit.colour, depth: lit.depth, glow: now.glow, cover: now.cover }),
    sum: easel({ light: texture('light', W, H) }),
    before: easel({ colour: sheet() }),
    seen: easel({ depth: sheet('depth') }),
    shade: easel({ leaves: sheet('byte') }),
  };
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
  if (looked) return;
  paintOn(EASEL);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.bindTexture(gl.TEXTURE_2D, textured(LAYER.seen.depth));
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
  looked = true;
};
const behindNearer = (draw) => {
  if (!turns) lookAgain(); // in there, what is painted along the way sorts itself (inDepth)
  forNow(() => {
    hides = true;
    draw();
  });
};
/* ---------- from the furthest to the nearest ----------
   Whatever is painted in there waits until all of it is known, and is then painted by the row its foot is on: the nearer, the later. In what order it was said makes no difference, except between things on the same row
   What knows no row of its own goes with whatever was painted just before it. What lies on the ground comes before everything that stands on it. Trees and models wait in the same line (inTurn) */
const SHADOWS = 10000, STANDING = 20000;
let turns = null; // {row: the last one, others: [which stroke it is in place of] -> what to do}
// in there, every draw is a thing of its own. Within one, whatever doesn't say where it stands goes with the last part that did: a phone with the hand that holds it. But never with a neighbour's: then it stands where its own lower edge is
// What a scene adds with onto, and people on foot, are kept apart by themselves
const apart = (...draws) => {
  for (const draw of draws) {
    if (turns) turns.row = 0;
    draw();
  }
};
const inDepth = (draw) => {
  if (turns) return draw();
  lookAgain();
  forNow(() => {
    turns = { row: 0, others: new Map() };
    draw();
    flush();
  });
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
      for (let j = 0; j < EACH; j++) SORTEDWHOLES[ready * EACH + j] = WHOLES[i * EACH + j];
      ready++;
    }
  }
  out();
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
const NOLIST = feed(); // for a shader that works everything out by itself
// lay a shader over the picture, or over [x0, y0, x1, y1] of it. If it asks for PICTURE, it gets what has been painted so far
function wash(it, values = {}, area = [0, 0, W, H]) {
  const a = [Math.max(0, area[0] | 0), Math.max(0, area[1] | 0), Math.min(W, area[2] | 0), Math.min(H, area[3] | 0)];
  if (a[2] <= a[0] || a[3] <= a[1] || !usable(it)) return;
  flush();
  if (compiled(it).slots.PICTURE) {
    paintOn(EASEL);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindTexture(gl.TEXTURE_2D, textured(LAYER.before.colour));
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
  }
  reading(NOLIST);
  paintOn(EASEL);
  using(it, { AREA: a, PICTURE: LAYER.before.colour, ...values });
  mixing('over');
  quad();
}
// a shader that fills an easel of its own, w by h: something worked out beforehand, for another one to use
function workOut(it, on, w, h, values = {}, { n = 1, add = false, wipe = true } = {}) {
  if (!usable(it)) return;
  reading(NOLIST);
  paintOn(on, w, h);
  using(it, { AREA: [0, 0, w, h], VIEW: [w, h], ...values });
  if (add && wipe) gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  mixing(add ? 'add' : null);
  quad(n);
}

/* ---------- drawings, side by side on two big textures: one of paints (Sprite), one of finished colours (image) ---------- */
const shelves = (kind, w, h) => {
  const on = { sheet: texture(kind, w, h), era: 0 };
  on.sheet.lost = () => clearOut(on);
  clearOut(on);
  return on;
};
// empty again: whatever was on it is out of date (era), and gets a new place when it is needed
const clearOut = (on) => {
  on.era++;
  on.x = on.y = on.tall = 0;
};
const ATLAS = shelves('dots', 2048, 2048), IMAGES = shelves('colour', 2048, 1024);
// start over with empty ones before they are full, at the beginning of a frame, when nothing is waiting to be painted. In the middle of one it would spoil the order from far to near
const tidyShelves = () => {
  freshInks();
  for (const on of [ATLAS, IMAGES]) {
    if (on.y > on.sheet.h * .8) clearOut(on);
  }
};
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
// the sets of colours in use in this frame, one in each row. sent: how many of them the card has already. A set must not change before the next frame
const PALETTE = { rows: new Map(), sent: 0, all: new Uint32Array(INKCOUNT * 64), sheet: texture('colour', INKCOUNT, 64) };
const freshInks = () => {
  PALETTE.rows.clear();
  PALETTE.sent = 0;
};
function inkRow(inks) {
  let row = PALETTE.rows.get(inks);
  if (row !== undefined) return row;
  if (PALETTE.rows.size === 64) {
    flush();
    freshInks();
  }
  PALETTE.rows.set(inks, row = PALETTE.rows.size);
  for (let i = 0, at = row * INKCOUNT, n = Math.min(INKCOUNT, inks.length); i < n; i++) PALETTE.all[at + i] = inks[i];
  return row;
}

/* ---------- strokes ---------- */
const MOST = 20000,
  EACH = 16, // how many numbers there are to a stroke, four bytes each
  SIZE = EACH * 4,
  LIST = new ArrayBuffer(MOST * SIZE),
  SHORTS = new Int16Array(LIST),
  WHOLES = new Uint32Array(LIST),
  FLOATS = new Float32Array(LIST);
const TURN_OF = new Int32Array(MOST),
  BYROW = new Uint32Array(MOST),
  SORTED = new ArrayBuffer(MOST * SIZE),
  SORTEDWHOLES = new Uint32Array(SORTED);
let strokes = 0, cut = null; // cut: [x0, x1], while something shows only between two edges (within)
// the two that everything else is made of, a box in one colour and a drawing. All others: brush()
const BLOCK = 0,
  PICTURED = 1,
  BRUSHES = [
    { glsl: 'if (L >= 16.) solid(C, 0); else paint(C, L / 16.);', helpers: '', solid: true, lot: 0 },
    { glsl: 'int v = sprite(AT); if (v == 0) discard; solid(ink(v), v);', helpers: '', solid: true, lot: 0 },
  ];
const NOTHING = [0, 0, 0, 0];
// kind: which brush. l: 0 to 16. k: four numbers for the brush. overlay: it is laid over what is there, like a shadow or a stain. So it has no depth of its own and doesn't change any, it doesn't count for the size of anything (measured), and it stays put in a mirror, at a party and when somebody bows
// where something is: on which dot, and how far on towards the next one, to the nearest sixteenth. Everything goes by this, or the scenery and whoever stands in it would hop against each other as the view slides
const dotAt = (x) => Math.round(x * 16) >> 4, pastDot = (x) => (Math.round(x * 16) & 15) / 16;
// x and y needn't be whole: the stroke is painted on the dot they fall in, and what is left over goes along with it (slide), for the last step to put right (show)
// whatever floats about (sparks, foam, the lamp on a mast) knows no foot of its own. If it doesn't move along with the scenery behind it, it still has to say where between two dots it is, or it would hop. front: the nearest thing painted so far. bed: how far the scenery has slid. Whoever moves along is a whole number of dots away from that, exactly; being nearly there is a coincidence, and over again a moment later
const BEHIND = { front: 0, bed: 0 };
const inStepWithBed = (x, y, off = x - BEHIND.bed) => Math.abs(off - Math.round(off)) < 1e-6 && y === Math.round(y);
// how much room something takes up on the screen, with everything that belongs to it: a ladder, a sign, a hat. Light, smoke and water don't count, only what is solid
let extent = null;
const measured = (draw) => {
  const mine = [Infinity, Infinity, -Infinity, -Infinity], around = extent;
  forNow(() => {
    extent = mine;
    draw();
  });
  if (!(mine[0] < mine[2])) return null;
  if (around) { // it is a part of something else that is being measured
    for (const k of [0, 1]) around[k] = Math.min(around[k], mine[k]);
    for (const k of [2, 3]) around[k] = Math.max(around[k], mine[k]);
  }
  return mine;
};
function stroke(kind, x, y, w, h, c, l, k, c2, u, v, row, flip, overlay, k2 = NOTHING) {
  if (bent?.c && !overlay) [x, y, flip] = bentStroke(x, y, w, h, flip); // a detail of somebody who bows (bow.js)
  if (!overlay) y += hop;
  if (mirror && !overlay) {
    x = mirror - x - w + 1;
    flip = !flip;
  }
  const along = inStepWithBed(x, y), x16 = Math.round(x * 16), y16 = Math.round(y * 16), slide = x16 & 15 | (y16 & 15) << 4;
  x = x16 >> 4;
  y = y16 >> 4;
  if (x >= W || y >= H || x + w <= 0 || y + h <= 0) return;
  if (extent && !overlay && l >= 16 && BRUSHES[kind].solid) {
    extent[0] = Math.min(extent[0], x);
    extent[1] = Math.min(extent[1], y);
    extent[2] = Math.max(extent[2], x + w);
    extent[3] = Math.max(extent[3], y + h);
  }
  if (strokes === MOST) flush();
  if (FOOT !== null) BEHIND.front = Math.max(BEHIND.front, FOOT);
  const says = !overlay && (FOOT !== null || !along),
    deep = says ? FOOT ?? (turns?.row || Math.max(BEHIND.front, deepAt(y + h))) : overlay && FOOT !== null ? FOOT : 0;
  if (turns) {
    // first whatever lies on the ground, then the shadows that fall on it, then everything that stands there
    if (overlay && FOOT === null) TURN_OF[strokes] = SHADOWS + deepAt(y);
    else if (isFlat(deep)) TURN_OF[strokes] = deepAt(y);
    else TURN_OF[strokes] = STANDING + (deep ? turns.row = deep : turns.row || deepAt(y + h));
  }
  const i = strokes++ * EACH, s = i * 2;
  SHORTS[s] = x;
  SHORTS[s + 1] = y;
  SHORTS[s + 2] = w;
  SHORTS[s + 3] = h;
  SHORTS[s + 4] = u;
  SHORTS[s + 5] = v;
  SHORTS[s + 6] = cut ? cut[0] : 0;
  SHORTS[s + 7] = cut ? cut[1] : W;
  // the order of all this: STROKES, below, which also takes it apart again
  WHOLES[i + 4] = c;
  WHOLES[i + 5] = kind | (flip ? 256 : 0) | (veil ? veil.side << 9 : 0) | row << 16 | slide << 22 |
    (says ? 1 << 30 : 0) | (hides ? 1 << 31 : 0);
  WHOLES[i + 6] = deep | l * 256 << 16;
  WHOLES[i + 7] = c2;
  FLOATS[i + 8] = k[0];
  FLOATS[i + 9] = k[1];
  FLOATS[i + 10] = k[2];
  FLOATS[i + 11] = k[3];
  FLOATS[i + 12] = k2[0];
  FLOATS[i + 13] = k2[1];
  FLOATS[i + 14] = k2[2];
  FLOATS[i + 15] = k2[3];
}
// In a brush: AT is the dot within the stroke, BIG how big that is, C and C2 its colours, L how solid, K and K2 four numbers each, FLIPPED whether it is turned round; sprite(at) and picture(at) look into art, ink(i) into row

// Building all brushes takes a while, and most of them are for gags that nobody has clicked yet. So there are two lots, and nobody has to say which is which, because the rehearsal finds out (rehearse): 0 is whatever the first picture needs, and 1 all the rest, which is built as soon as that is there. Until then, what it paints is left out
const brush = (glsl, helpers = '') => {
  const kind = BRUSHES.push({ glsl, helpers, solid: (glsl + helpers).includes('solid('), lot: 0 }) - 1;
  return (x, y, w, h, { c = 0, l = 16, k = NOTHING, k2 = NOTHING, c2 = 0, art, row, flip = false, overlay = false } = {}) => {
    const slot = !art ? null : art.paint ? imageAt(art) : spriteAt(art), inks = row ? inkRow(row) : 0;
    stroke(kind, x, y, w, h, c, l, k, c2, slot ? slot.u : 0, slot ? slot.v : 0, inks, flip, overlay, k2);
  };
};
const STROKES = [0, 1].map((lot) =>
  Object.assign(
    shader(
      () => strokesCode(lot),
      `
layout(location = 0) in ivec4 A; layout(location = 1) in ivec4 B; layout(location = 2) in uvec4 D; layout(location = 3) in vec4 E; layout(location = 4) in vec4 F;
flat out ivec4 PLACE; flat out ivec4 ART; flat out uvec4 HOW; flat out vec4 K; flat out vec4 K2;
void main() {
  PLACE = A; ART = B; HOW = D; K = E; K2 = F; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4((vec2(A.xy) + c * vec2(A.zw)) / vec2(VIEW) * 2. - 1., 0, 1);
}`,
    ),
    { strokes: true },
  )
);
const strokesCode = (lot) => `
flat in ivec4 PLACE; flat in ivec4 ART; flat in uvec4 HOW; flat in vec4 K; flat in vec4 K2;
// HOW is for the engine alone: what stroke() has put together. x and w: the two colours. y and z: everything below, a few bits each
#define KIND int(HOW.y & 255u)
#define FLIPPED ((HOW.y & 256u) != 0u)
#define VEIL (HOW.y >> 9 & 3u)
#define INKROW int(HOW.y >> 16 & 63u)
#define SLID vec2(HOW.y >> 22 & 15u, HOW.y >> 26 & 15u) / 16.
#define PLACED ((HOW.y >> 30 & 1u) == 1u)
#define HIDES (HOW.y >> 31 == 1u)
#define STANDS int(HOW.z & 65535u)
uniform sampler2D DRAWINGS, PICTURES, INKS, DIST, SEEN; uniform vec2 RING;
ivec2 AT, BIG; vec3 C, C2; float L; vec2 SLIDE;
vec3 rgbOf(uint c) { return vec3(float(c & 255u), float(c >> 8 & 255u), float(c >> 16 & 255u)) / 255.; }
int sprite(ivec2 at) { return paintOf(texelFetch(DRAWINGS, ART.xy + at, 0)); }
vec4 picture(ivec2 at) { return texelFetch(PICTURES, ART.xy + at, 0); }
vec3 ink(int i) { return texelFetch(INKS, ivec2(i, INKROW), 0).rgb; }
vec3 tone(float s) { return ink(1 + int(HOW.x) * 8 + clamp(int(floor(s + .5)), 0, 7)); }   // for brushes whose colour is a material
// what: the paint it is made of. 0 is for a plain colour, and some of those know it themselves (EDGELESS, colours.js)
void placed(int what) { uint m = HOW.x >> 24; if (PLACED) DEPTH = depthOf(STANDS, SLIDE, what == 0 && m < 255u ? 1 + int(m) * 8 : what); }   // it has a place of its own, and doesn't go by whatever is under it
void solid(vec3 c, int what) { paint(c, 1.); placed(what); }
${BRUSHES.map((b) => b.lot === lot ? b.helpers : '').join('')}
${BRUSHES.map((b, i) => b.lot === lot ? `void brush${i}() {${b.glsl}\n}` : '').join('\n')}
void main() {
  if (P.x < ART.z || P.x >= ART.w) discard;
  if (PLACED ? HIDES : STANDS > 0) {   // is something nearer in front of it?
    int d = deepOf(texelFetch(SEEN, P, 0)); if (!isFlat(d) && d > STANDS + 2) discard; }
  if (VEIL > 0u) { float k = clamp((RING.x - texelFetch(DIST, P, 0).r) / ${RING}., 0., 1.); if (RING.y != 1.) k = 1. - k; if ((k > .3 + bay(P.x, P.y) * .4) != (VEIL == 2u)) discard; }
  AT = P - PLACE.xy; BIG = PLACE.zw; if (FLIPPED) AT.x = BIG.x - 1 - AT.x;
  C = rgbOf(HOW.x); C2 = rgbOf(HOW.w); L = float(HOW.z >> 16) / 256.; SLIDE = SLID;
  switch (KIND) {
    ${BRUSHES.map((b, i) => b.lot === lot ? `case ${i}: brush${i}(); break;` : '').join('\n    ')}
  }
  if (DEPTH.a == 0. && COLOUR.a >= .5) placed(0);   // half solid is solid enough
}`;
function flush() {
  if (!strokes) return;
  if (turns) return byDepth();
  const n = strokes;
  strokes = 0;
  paintStrokes(LIST, n);
}
const LISTED = feed({
  size: SIZE,
  each: true,
  ways: [[4, 'SHORT', 0], [4, 'SHORT', 8], [4, 'UNSIGNED_INT', 16], [4, 'FLOAT', 32], [4, 'FLOAT', 48]],
});
function paintStrokes(from, n) {
  const all = new Uint32Array(from, 0, n * EACH), kindOf = (i) => all[i * EACH + 5] & 255, lotOf = (i) => BRUSHES[kindOf(i)].lot;
  if (rehearsing) {
    for (let i = 0; i < n; i++) rehearsing.add(kindOf(i));
    return;
  }
  const { sent, rows: { size } } = PALETTE;
  if (size > sent) {
    update(PALETTE.sheet, 0, sent, INKCOUNT, size - sent, PALETTE.all.subarray(sent * INKCOUNT, size * INKCOUNT));
    PALETTE.sent = size;
  }
  reading(LISTED, new Uint8Array(from, 0, n * SIZE));
  paintOn(EASEL);
  mixing('over');
  for (let i = 0; i < n;) { // in their order, as many at a time as belong to the same lot
    const lot = lotOf(i), first = i;
    while (i < n && lotOf(i) === lot) i++;
    if (!usable(STROKES[lot])) continue;
    using(STROKES[lot], {
      DRAWINGS: ATLAS.sheet,
      PICTURES: IMAGES.sheet,
      INKS: PALETTE.sheet,
      DIST: SPREAD.sheet || RANDOM,
      RING: [SPREAD.r, SPREAD.mode],
      SEEN: LAYER.seen.depth,
    });
    if (LISTED.from !== first) readFrom(LISTED, first);
    quad(i - first);
  }
}

/* ---------- the start and the end of a frame ---------- */
const GROUND = shader(`uniform int FIRST;
void main() { COLOUR = NOGLOW; DEPTH = P.y < FIRST ? vec4(0, 0, 0, 1) : depthOf(clamp(P.y + ${ABOVE}, 1, 2000) * 2 + 1, vec2(0), 0); }`);
// a clean background: sky above the horizon, flat ground or water below
const wipe = () => workOut(GROUND, EASEL, W, H, { FIRST: Math.max(0, SCENE.horizon + oy) });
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
  if (!usable(FINISH)) return;
  reading(NOLIST);
  using(FINISH, {
    AREA: [0, 0, W, H],
    PAINT: LAYER.after.colour,
    DEEP: LAYER.after.depth,
    GLOWS: LAYER.after.glow,
    COVERS: LAYER.after.cover,
    ZOOM: zoomed,
    NUDGE: slid(),
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, W * zoomed, H * zoomed);
  mixing(null);
  quad();
}

/* ---------- looking back: how deep is it at one spot (and at the eight around it)? For clicks ---------- */
function whatIsAt(x, y) {
  const dots = new Uint32Array(9); // ten bits each: see depthOf
  flush();
  paintOn(LAYER.now);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.readPixels(clamp((x | 0) - 1, 0, W - 3), clamp((y | 0) - 1, 0, H - 3), 3, 3, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, dots);
  return { deep: dots[4] & 4095, around: Array.from(dots, (d) => d & 4095) };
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
      it.lost?.();
    }
    strokes = 0;
    if (ready) render(clock);
    buildRest();
  });
}
