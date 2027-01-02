/* ---------- the graphics card (WebGL 2). This file doesn't know what it is painting ----------
   A frame is a list of strokes: a dot (put), a drawing (blit), a glow, a shadow. They are collected and sent to the card together (flush), which paints them in the order they were added.
     brush(glsl, helpers)   defines a new kind of stroke with a few lines of shader code that run for each dot. Returns a function (x, y, w, h, {c, c2, l, k, k2, art, row, flip, overlay}) that paints with it
     shader(glsl), wash     a complete shader that is run on a part of the picture. It can read what has been painted so far (PICTURE)
   Four layers are painted together: colour, depth (with the kind of paint), glow, and how much that glow covers. The last value of each layer is its opacity, so a stroke can change one layer and leave another alone.
   In a shader, P is the dot on the screen. Finish with paint(colour, opacity), shine(colour, strength), retouch(colour) or outshine(before, after). cell, bay, noise and smoke are the same as in maths.js.
   docs/how-to/write-a-shader.md is a guide, and docs/explanation/rendering.md explains the design ---------- */
const gl = cv.getContext('webgl2', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
});
// Adding up light needs more precise numbers than colours do. Nearly every graphics card supports this, but it has to be requested first.
// This lets us ask whether a shader is ready without waiting for it. It only works for shaders that are built after this line.
let sideBySide = null;
const finer = () => {
  sideBySide = gl.getExtension('KHR_parallel_shader_compile');
  gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
};

const ABOVE = 64; // Depths count rows from this far above the picture (deepAt, draw.js).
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
// Row 0 is the top row on every layer, as in the code. Only the last step, onto the page, flips the picture.
const BOX = `
uniform ivec4 AREA; void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4((vec2(AREA.xy) + c * vec2(AREA.zw - AREA.xy)) / vec2(VIEW) * 2. - 1., 0, 1);
}`;

/* ---------- shaders and textures: created when they are first needed, and again if the card loses them ---------- */
const MADE = []; // Everything that lives on the graphics card. Each object is added when it is created, and `on` holds what the card returned for it. This is how all of them can be restored after a loss. lost() resets anything else.
const shader = (frag, vert = BOX, layers = LAYERS) => {
  const it = { frag, vert, layers, on: null };
  MADE.push(it);
  return it;
};
// Hands a shader to the browser, which compiles it in the background. Any question about it would force everything to wait, so questions come later (compiled).
function build(it) {
  const id = (it.id = gl.createProgram());
  if (typeof it.frag === 'function') it.frag = it.frag();
  const head = COMMON + it.layers + '\n#define P ivec2(gl_FragCoord.xy)\n';
  it.parts = [
    [gl.VERTEX_SHADER, COMMON + it.vert],
    [gl.FRAGMENT_SHADER, head + it.frag],
  ].map(([kind, code]) => {
    const s = gl.createShader(kind);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(id, s);
    return s;
  });
  gl.linkProgram(id);
}
// The page never waits for a shader. The first picture appears when the shaders it needs are ready (builtFirst). The others follow one by one, and whatever they paint is missing until then.
const buildFirst = (list) =>
  list.forEach((it) => {
    it.first = true;
    build(it);
  });
// A browser that can't tell us gets 1.5 seconds.
const done = (it) =>
  sideBySide
    ? gl.getProgramParameter(it.id, sideBySide.COMPLETION_STATUS_KHR)
    : it.first || performance.now() - it.since > 1500;
const builtFirst = async (soFar) => {
  // soFar: called with the share that is ready, from 0 to 1.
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
  list.forEach(compiled); // All of them before the first stroke, because any question to the card waits until it has painted everything.
};
const buildRest = () => {
  const next = MADE.find((it) => it.vert && !it.on);
  if (!next) return;
  if (usable(next)) warmUp(next);
  setTimeout(buildRest, 50);
};
// A compiled shader isn't quite ready. The card finishes its work when the shader paints for the first time, and everything waits for that. Each shader therefore paints nothing once, long before it is needed.
function warmUp(it) {
  const targets = it.onto?.() || (it.layers === LAYERS ? [LAYER.now, LAYER.after] : null); // onto: what it paints on, if that is something special.
  if (!LAYER || !targets) return;
  const { id, slots } = compiled(it);
  it.strokes ? reading(LISTED, new Uint8Array(SIZE)) : reading(NOLIST); // One stroke without any dots.
  for (const on of targets) {
    paintOn(on);
    gl.useProgram(id);
    for (const { unit } of Object.values(slots)) {
      if (unit === undefined) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textured(RANDOM)); // Any texture except the one that is being painted on.
    }
    if (slots.AREA) gl.uniform4iv(slots.AREA.at, NOTHING);
    mixing(it.onto ? null : 'over');
    quad();
  }
  gl.flush();
}
// While the first shaders are compiled, the first frame is run once without painting. This prepares every drawing, sheet and shadow that it needs (loop.js).
let rehearsing = null; // The brushes that were needed.
const rehearse = () => {
  const needed = (rehearsing = new Set());
  render(clock);
  rehearsing = null;
  BRUSHES.forEach((it, k) => (it.lot = needed.has(k) ? 0 : 1));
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
    throw new Error(
      [...parts.map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(id), it.frag].join('\n'),
    );
  }
  const slots = {};
  let unit = 0;
  gl.useProgram(id);
  for (let i = 0, n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const { name, type } = gl.getActiveUniform(id, i),
      at = gl.getUniformLocation(id, name);
    const how = {
      [gl.FLOAT]: '1fv',
      [gl.FLOAT_VEC2]: '2fv',
      [gl.FLOAT_VEC3]: '3fv',
      [gl.FLOAT_VEC4]: '4fv',
      [gl.INT]: '1iv',
      [gl.INT_VEC2]: '2iv',
      [gl.INT_VEC4]: '4iv',
    }[type];
    slots[name.replace('[0]', '')] =
      type === gl.SAMPLER_2D ? { unit: unit++, at } : { at, how: 'uniform' + how };
    if (type === gl.SAMPLER_2D) gl.uniform1i(at, unit - 1);
  }
  return (it.on = { id, slots });
}
// Uses a shader with these values: numbers, lists of numbers or textures, under their names in the shader.
const ONE = [0];
function using(it, values) {
  const { id, slots } = compiled(it);
  gl.useProgram(id);
  for (const name in slots) {
    const { unit, at, how } = slots[name],
      v = name in values ? values[name] : EVERYWHERE[name]();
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
  dots: ['RG8', 'RG', 'UNSIGNED_BYTE'], // Paint, with two bytes for each dot.
  colour: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE'],
  depth: ['RGB10_A2', 'RGBA', 'UNSIGNED_INT_2_10_10_10_REV'],
  number: ['R32F', 'RED', 'FLOAT'],
  numbers: ['RGBA32F', 'RGBA', 'FLOAT'],
  light: ['RGBA16F', 'RGBA', 'HALF_FLOAT'],
};
// A texture. data: a typed array, a function that returns one, or nothing. smooth: mixes neighbouring colours.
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
  const [inside, format, type] = KINDS[it.kind],
    how = it.smooth ? gl.LINEAR : gl.NEAREST,
    born = !it.on;
  if (born) it.on = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, it.on);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const data = typeof it.data === 'function' ? it.data() : it.data;
  if (DEV && data !== null && !ArrayBuffer.isView(data))
    throw new Error('not a texture: ' + it.kind + ' ' + it.w + 'x' + it.h);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl[inside], it.w, it.h, 0, gl[format], gl[type], raw(data));
  if (born) {
    for (const k of ['MIN_FILTER', 'MAG_FILTER'])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], how);
    for (const k of ['WRAP_S', 'WRAP_T'])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
  }
  it.fresh = false;
  return it.on;
}
// Changes a part of it immediately.
const update = (it, x, y, w, h, data) => {
  const [, format, type] = KINDS[it.kind];
  gl.bindTexture(gl.TEXTURE_2D, textured(it));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl[format], gl[type], raw(data));
};
const RANDOM = texture('number', 256, 256, RT),
  SMOKES = texture('number', 256, 256, SMOKE);
const EVERYWHERE = { RANDOM: () => RANDOM, SMOKES: () => SMOKES, VIEW: () => [W, H] }; // Values that every shader can use.
// A short list of colours that changes at night (fadesAtNight), as a texture one dot high.
const inksOf = new Map();
const liveInks = (list) => {
  let it = inksOf.get(list);
  if (!it) {
    inksOf.set(
      list,
      (it = Object.assign(
        texture('colour', list.length, 1, () => Uint32Array.from(list)),
        { night: NIGHT.no },
      )),
    );
  }
  if (it.night !== NIGHT.no) {
    it.night = NIGHT.no;
    it.fresh = true;
  }
  return it;
};

/* ---------- lists of numbers that a shader reads: the corners of a model, the dots of a tree, the strokes of a frame ---------- */
// feed({size, ways, data, each}, ...). size: the bytes of one entry. ways: its contents in the order of the shader's locations, as [how many, type, first byte]. data: the numbers, if they never change. each: one entry for each copy (quad(n)) and not for each corner.
// Without a list, it is for shaders that need no input.
const feed = (...lists) => {
  const it = { lists, on: null, from: 0 };
  MADE.push(it);
  return it;
};
// Sets the first entry to be read.
const readFrom = (it, first) => {
  let i = 0;
  it.from = first;
  it.lists.forEach(({ size, ways }, k) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, it.all[k]);
    for (const [n, type, at] of ways) {
      if (type === 'FLOAT')
        gl.vertexAttribPointer(i++, n, gl.FLOAT, false, size, first * size + at);
      else gl.vertexAttribIPointer(i++, n, gl[type], size, first * size + at);
    }
  });
};
// The next thing to be painted reads from this list. fresh: new numbers, if they change all the time.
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
  if (it.from) readFrom(it, 0); // New numbers are read from the start.
  gl.bindBuffer(gl.ARRAY_BUFFER, it.all[0]);
  gl.bufferData(gl.ARRAY_BUFFER, fresh, gl.STREAM_DRAW);
}

/* ---------- surfaces to paint on: one texture, or several at once ---------- */
// easel({colour, depth}) creates one. Its textures are then it.colour and it.depth.
const easel = (named) => {
  const it = { ...named, layers: Object.values(named), on: null };
  MADE.push(it);
  return it;
};
const forget = (it) => {
  for (const q of [it, ...(it.layers || [])]) {
    // All layers of an easel are deleted with it.
    const at = MADE.indexOf(q);
    if (at < 0) continue;
    MADE.splice(at, 1);
    if (q.on) q.layers ? gl.deleteFramebuffer(q.on) : gl.deleteTexture(q.on);
    if (q.near) gl.deleteRenderbuffer(q.near);
  }
};
let looked = false; // Whether nothing has been painted since the depth was last copied (lookAgain).
function paintOn(it, w = W, h = H) {
  looked = false;
  if (!it.on) {
    const ids = it.layers.map(textured);
    it.on = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, it.on);
    ids.forEach((id, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, id, 0),
    );
    gl.drawBuffers(ids.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (it.models) {
      // Used by models to sort their own faces.
      gl.bindRenderbuffer(gl.RENDERBUFFER, (it.near = gl.createRenderbuffer()));
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, it.near);
    }
  } else gl.bindFramebuffer(gl.FRAMEBUFFER, it.on);
  gl.viewport(0, 0, w, h);
}
// The surfaces that a frame is painted on, one after the other.
// now: the picture while it is being painted. sum: how much light falls where. lit: the picture with that light. after: the same with all glows, for whatever is drawn last.
// before: a copy from just before a wash. seen: the depths at the time of the last copy (lookAgain). shade: how many leaves are between the ground and the light.
let LAYER = null,
  EASEL = null;
function newLayers() {
  if (LAYER) {
    for (const it of Object.values(LAYER)) forget(it);
  }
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
// From here on, everything is painted on this surface.
const paintingOn = (it) => {
  flush();
  EASEL = it;
};
// Everything drawn inside is hidden, dot by dot, by anything nearer that has already been painted (a larger FOOT). Flat things hide nothing.
let hides = false;
const lookAgain = () => {
  // Copies the depth of everything that has been painted so far.
  flush();
  if (looked) return;
  paintOn(EASEL);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.bindTexture(gl.TEXTURE_2D, textured(LAYER.seen.depth));
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
  looked = true;
};
const behindNearer = (draw) => {
  if (!turns) lookAgain(); // Inside inDepth, things are sorted in another way.
  forNow(() => {
    hides = true;
    draw();
  });
};
/* ---------- painting from far to near ----------
   Everything drawn inside inDepth is collected first and then painted in the order of the rows it stands on. The order of your calls only matters for things on the same row.
   Something without a row of its own stays with whatever was drawn just before it. Flat things are painted before everything that stands on them. Trees and models are sorted in the same way (inTurn). */
const SHADOWS = 10000,
  STANDING = 20000;
let turns = null; // {row: the last row, others: [number of the stroke it replaces] -> what to do}
// Each function draws a separate thing. Within one, a part without a position belongs to the last part that had one, such as a phone and the hand that holds it. It never belongs to a neighbour. If nothing else is known, it stands at its own lower edge.
// Everything added with onto, and everybody on foot, is kept separate automatically.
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
// Something that the card draws in one step. deep: the row where it stands (deepAt). lies: it is a shadow on the ground.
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
  const n = strokes,
    { others } = turns,
    line = BYROW.subarray(0, n),
    was = turns;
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
    const i = line[k] & 32767,
      other = others.get(i);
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
const NOLIST = feed(); // For shaders that need no input.
// Runs a shader over the picture, or over the part [x0, y0, x1, y1]. If it uses PICTURE, it receives everything painted so far.
function wash(it, values = {}, area = [0, 0, W, H]) {
  const a = [
    Math.max(0, area[0] | 0),
    Math.max(0, area[1] | 0),
    Math.min(W, area[2] | 0),
    Math.min(H, area[3] | 0),
  ];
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
// Runs a shader that fills a surface of its own, w by h. Another shader can then use the result.
function workOut(it, on, w, h, values = {}, { n = 1, add = false, wipe = true } = {}) {
  if (!usable(it)) return;
  reading(NOLIST);
  paintOn(on, w, h);
  using(it, { AREA: [0, 0, w, h], VIEW: [w, h], ...values });
  if (add && wipe) gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
  mixing(add ? 'add' : null);
  quad(n);
}

/* ---------- drawings, stored side by side on two large textures: one for paints (Sprite), one for finished colours (image) ---------- */
const shelves = (kind, w, h) => {
  const on = { sheet: texture(kind, w, h), era: 0 };
  on.sheet.lost = () => clearOut(on);
  clearOut(on);
  return on;
};
// Empties it. Everything that was stored there is outdated (era) and gets a new place when it is needed.
const clearOut = (on) => {
  on.era++;
  on.x = on.y = on.tall = 0;
};
const ATLAS = shelves('dots', 2048, 2048),
  IMAGES = shelves('colour', 2048, 1024);
// Starts over at the beginning of a frame, before a texture is full. In the middle of a frame this would disturb the order from far to near.
const tidyShelves = () => {
  freshInks();
  for (const on of [ATLAS, IMAGES]) {
    if (on.y > on.sheet.h * 0.8) clearOut(on);
  }
};
// The place of a drawing. After the texture has been emptied, drawings that are still in use are uploaded again.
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
  const slot = (p.slot = { era: on.era, u: on.x, v: on.y });
  update(on.sheet, slot.u, slot.v, w, h, data);
  on.x += w;
  on.tall = Math.max(on.tall, h);
  return slot;
}
const spriteAt = (p) => shelved(ATLAS, p, p.w, p.h, p.d);
// Finished paint, w by h. The value 0 is transparent.
const image = (w, h, paint) => ({ w, h, paint, slot: null });
const imageAt = (p) => shelved(IMAGES, p, p.w, p.h, p.paint);
// The sets of colours used in this frame, one in each row. sent: how many of them the card already has. A set must not change until the next frame.
const PALETTE = {
  rows: new Map(),
  sent: 0,
  all: new Uint32Array(INKCOUNT * 64),
  sheet: texture('colour', INKCOUNT, 64),
};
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
  PALETTE.rows.set(inks, (row = PALETTE.rows.size));
  for (let i = 0, at = row * INKCOUNT, n = Math.min(INKCOUNT, inks.length); i < n; i++)
    PALETTE.all[at + i] = inks[i];
  return row;
}

/* ---------- strokes ---------- */
const MOST = 20000,
  EACH = 16, // The number of values in a stroke, with four bytes each.
  SIZE = EACH * 4,
  LIST = new ArrayBuffer(MOST * SIZE),
  SHORTS = new Int16Array(LIST),
  WHOLES = new Uint32Array(LIST),
  FLOATS = new Float32Array(LIST);
const TURN_OF = new Int32Array(MOST),
  BYROW = new Uint32Array(MOST),
  SORTED = new ArrayBuffer(MOST * SIZE),
  SORTEDWHOLES = new Uint32Array(SORTED);
let strokes = 0,
  cut = null; // cut: [x0, x1] while something only shows between two edges (within).
// The two basic strokes: a box in one colour, and a drawing. All others are created with brush().
const BLOCK = 0,
  PICTURED = 1,
  BRUSHES = [
    {
      glsl: 'if (L >= 16.) solid(C, 0); else paint(C, L / 16.);',
      helpers: '',
      solid: true,
      lot: 0,
    },
    {
      glsl: 'int v = sprite(AT); if (v == 0) discard; solid(ink(v), v);',
      helpers: '',
      solid: true,
      lot: 0,
    },
  ];
const NOTHING = [0, 0, 0, 0];
// kind: the brush. l: 0 to 16. k: four numbers for the brush. overlay: it lies on top of what is there, like a shadow or a stain. It has no depth of its own, doesn't count for the size of things (measured), and isn't affected by mirroring, the party or effects.
// Rounds a position to a dot and a sixteenth of the way to the next one. Everything uses this function. Otherwise people and scenery would hop against each other when the view slides.
const dotAt = (x) => Math.round(x * 16) >> 4,
  pastDot = (x) => (Math.round(x * 16) & 15) / 16;
// x and y don't have to be whole numbers. The stroke is painted on the nearest dot, and the remainder is stored with it (slide). The last step corrects for it (show).
// Floating things, such as sparks or foam, have no depth of their own. If they don't move with the scenery, they still have to record their position between two dots, or they would hop. front: the nearest thing painted so far. bed: how far the scenery has moved. Things that move with the scenery are always a whole number of dots away from it.
const BEHIND = { front: 0, bed: 0 };
const inStepWithBed = (x, y, off = x - BEHIND.bed) =>
  Math.abs(off - Math.round(off)) < 1e-6 && y === Math.round(y);
// Measures the area that something takes up on the screen, including everything that belongs to it. Only solid paint counts. Light, smoke and water don't.
let extent = null;
const measured = (draw) => {
  const mine = [Infinity, Infinity, -Infinity, -Infinity],
    around = extent;
  forNow(() => {
    extent = mine;
    draw();
  });
  if (!(mine[0] < mine[2])) return null;
  if (around) {
    // It is a part of something larger that is also being measured.
    for (const k of [0, 1]) around[k] = Math.min(around[k], mine[k]);
    for (const k of [2, 3]) around[k] = Math.max(around[k], mine[k]);
  }
  return mine;
};
function stroke(kind, x, y, w, h, c, l, k, c2, u, v, row, flip, overlay, k2 = NOTHING) {
  if (leading?.to && !overlay) [x, y, flip] = goesAlong(x, y, w, h, flip); // A detail of somebody who takes part in an effect (effects.js).
  if (!overlay) y += hop;
  if (mirror && !overlay) {
    x = mirror - x - w + 1;
    flip = !flip;
  }
  const along = inStepWithBed(x, y),
    x16 = Math.round(x * 16),
    y16 = Math.round(y * 16),
    slide = (x16 & 15) | ((y16 & 15) << 4);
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
    deep = says
      ? (FOOT ?? (turns?.row || Math.max(BEHIND.front, deepAt(y + h))))
      : overlay && FOOT !== null
        ? FOOT
        : 0;
  if (turns) {
    // First everything flat on the ground, then the shadows on it, then everything that stands.
    if (overlay && FOOT === null) TURN_OF[strokes] = SHADOWS + deepAt(y);
    else if (isFlat(deep)) TURN_OF[strokes] = deepAt(y);
    else TURN_OF[strokes] = STANDING + (deep ? (turns.row = deep) : turns.row || deepAt(y + h));
  }
  const i = strokes++ * EACH,
    s = i * 2;
  SHORTS[s] = x;
  SHORTS[s + 1] = y;
  SHORTS[s + 2] = w;
  SHORTS[s + 3] = h;
  SHORTS[s + 4] = u;
  SHORTS[s + 5] = v;
  SHORTS[s + 6] = cut ? cut[0] : 0;
  SHORTS[s + 7] = cut ? cut[1] : W;
  // The layout of these values is defined in STROKES below, which also reads them.
  WHOLES[i + 4] = c;
  WHOLES[i + 5] =
    kind |
    (flip ? 256 : 0) |
    (veil ? veil.side << 9 : 0) |
    (row << 16) |
    (slide << 22) |
    (says ? 1 << 30 : 0) |
    (hides ? 1 << 31 : 0);
  WHOLES[i + 6] = deep | ((l * 256) << 16);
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
// Inside a brush: AT is the dot within the stroke, BIG the stroke's size, C and C2 its colours, L its opacity, K and K2 four numbers each, and FLIPPED whether it is mirrored. sprite(at) and picture(at) read from art, and ink(i) from row.

// Compiling all brushes takes a while, and most belong to gags that nobody has clicked yet. They are divided into two groups by the rehearsal (rehearse). Group 0 is needed for the first picture. Group 1 is compiled afterwards, and whatever it paints is missing until then.
const brush = (glsl, helpers = '') => {
  const kind =
    BRUSHES.push({ glsl, helpers, solid: (glsl + helpers).includes('solid('), lot: 0 }) - 1;
  return (
    x,
    y,
    w,
    h,
    {
      c = 0,
      l = 16,
      k = NOTHING,
      k2 = NOTHING,
      c2 = 0,
      art,
      row,
      flip = false,
      overlay = false,
    } = {},
  ) => {
    const slot = !art ? null : art.paint ? imageAt(art) : spriteAt(art),
      inks = row ? inkRow(row) : 0;
    stroke(
      kind,
      x,
      y,
      w,
      h,
      c,
      l,
      k,
      c2,
      slot ? slot.u : 0,
      slot ? slot.v : 0,
      inks,
      flip,
      overlay,
      k2,
    );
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
  ),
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
${BRUSHES.map((b) => (b.lot === lot ? b.helpers : '')).join('')}
${BRUSHES.map((b, i) => (b.lot === lot ? `void brush${i}() {${b.glsl}\n}` : '')).join('\n')}
void main() {
  if (P.x < ART.z || P.x >= ART.w) discard;
  if (PLACED ? HIDES : STANDS > 0) {   // is something nearer in front of it?
    int d = deepOf(texelFetch(SEEN, P, 0)); if (!isFlat(d) && d > STANDS + 2) discard; }
  if (VEIL > 0u) { float k = clamp((RING.x - texelFetch(DIST, P, 0).r) / ${RING}., 0., 1.); if (RING.y != 1.) k = 1. - k; if ((k > .3 + bay(P.x, P.y) * .4) != (VEIL == 2u)) discard; }
  AT = P - PLACE.xy; BIG = PLACE.zw; if (FLIPPED) AT.x = BIG.x - 1 - AT.x;
  C = rgbOf(HOW.x); C2 = rgbOf(HOW.w); L = float(HOW.z >> 16) / 256.; SLIDE = SLID;
  switch (KIND) {
    ${BRUSHES.map((b, i) => (b.lot === lot ? `case ${i}: brush${i}(); break;` : '')).join('\n    ')}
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
  ways: [
    [4, 'SHORT', 0],
    [4, 'SHORT', 8],
    [4, 'UNSIGNED_INT', 16],
    [4, 'FLOAT', 32],
    [4, 'FLOAT', 48],
  ],
});
function paintStrokes(from, n) {
  const all = new Uint32Array(from, 0, n * EACH),
    kindOf = (i) => all[i * EACH + 5] & 255,
    lotOf = (i) => BRUSHES[kindOf(i)].lot;
  if (rehearsing) {
    for (let i = 0; i < n; i++) rehearsing.add(kindOf(i));
    return;
  }
  const {
    sent,
    rows: { size },
  } = PALETTE;
  if (size > sent) {
    update(
      PALETTE.sheet,
      0,
      sent,
      INKCOUNT,
      size - sent,
      PALETTE.all.subarray(sent * INKCOUNT, size * INKCOUNT),
    );
    PALETTE.sent = size;
  }
  reading(LISTED, new Uint8Array(from, 0, n * SIZE));
  paintOn(EASEL);
  mixing('over');
  for (let i = 0; i < n;) {
    // In the original order, as many at a time as belong to the same group.
    const lot = lotOf(i),
      first = i;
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
// An empty background: sky above the horizon, flat ground or water below.
const wipe = () => workOut(GROUND, EASEL, W, H, { FIRST: Math.max(0, SCENE.horizon + oy) });
// Every dot lies somewhere between its own position and the next one to the right and down (slide). Up to four dots can therefore reach the same spot on the screen. The nearest one wins, and its neighbours fill any gap.
const FINISH = shader(
  `uniform sampler2D PAINT, DEEP, GLOWS, COVERS; uniform int ZOOM, NUDGE; out vec4 OUT; void main() {
  vec2 at = (vec2(clamp(ivec2(P.x + NUDGE, VIEW.y * ZOOM - 1 - P.y), ivec2(0), VIEW * ZOOM - 1)) + .5) / float(ZOOM); ivec2 p = ivec2(at), best = p; vec2 f = fract(at), own = slideOf(texelFetch(DEEP, p, 0)); int most = -1;
  for (int i = 0; i < 4; i++) { ivec2 o = ivec2(i & 1, i >> 1), q = p - o; if (q.x < 0 || q.y < 0) continue; vec4 d = texelFetch(DEEP, q, 0); vec2 in_ = f + vec2(o) - slideOf(d); int near = (deepOf(d) ^ 1) + 1; if (in_.x >= 0. && in_.y >= 0. && in_.x < 1. && in_.y < 1. && near >= most) { most = near; best = q; } }
  if (most < 0) best = max(p - ivec2(f.x < own.x, f.y < own.y), ivec2(0));
  OUT = vec4(texelFetch(PAINT, best, 0).rgb * (1. - texelFetch(COVERS, best, 0).r) + texelFetch(GLOWS, best, 0).rgb, 1); }`,
  BOX,
  '',
);
// Copies the picture to the page and adds the glows.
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

/* ---------- reading the depth at one spot and the eight dots around it, for clicks ---------- */
function whatIsAt(x, y) {
  const dots = new Uint32Array(9); // Ten bits each (depthOf).
  flush();
  paintOn(LAYER.now);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.readPixels(
    clamp((x | 0) - 1, 0, W - 3),
    clamp((y | 0) - 1, 0, H - 3),
    3,
    3,
    gl.RGBA,
    gl.UNSIGNED_INT_2_10_10_10_REV,
    dots,
  );
  return { deep: dots[4] & 4095, around: Array.from(dots, (d) => d & 4095) };
}
// The browser can take the graphics card away, for example while a phone sleeps. When it returns, everything is created again.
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
