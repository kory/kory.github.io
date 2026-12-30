/* ---------- shapes, worked out by the graphics card. One call is one stroke, however big it is. Nothing here, or in a scene, should go through a shape dot by dot ----------
   What an artist draws once, while loading or the first time it is needed, is a Sprite (sprites.js). These are for whatever changes from frame to frame
     fill(x0, x1, y0, y1, c, l)                 a box                        oval(x, y, rx, ry, c, l)            an oval; shade(...) is one of shadow
     streak(x0, y0, x1, y1, c, l, l2, wide)     a line, fading from l to l2; it can hang (sag)  speckle(x, y, w, c, ...)            foam, glitter: a row of dots that come and go
     pool(x, y, left, right, ry, c, strong)     light lying on the ground    spill(x, y, w, rows, slope, c, l)   light out of a door
     tucked(art, x, y, row, inks, d)            only what is above a row
     stencil(art, x, y, c, l)                   a drawing in one colour      words(text, x, y, c, l)             the little font
     spun(art, x, y, angle, sx, sy, inks)       a drawing, turned and stretched
     pen(x, y, inks)                            tube, ell, poly, line, put: the same as a Sprite has, but straight onto the screen ---------- */
const fill = (x0, x1, y0, y1, c, l = 16) => {
  if (l >= 1 && x1 > x0 && y1 > y0) {
    stroke(0, x0, y0, Math.round(x1 - x0), Math.round(y1 - y0), c, Math.min(16, l | 0), NOTHING, 0, 0, 0, 0, false, false);
  }
};
const TINTED = `if (L >= 16.) solid(C, 0); else paint(C, floor(L) / 16.);`;
const OVAL = brush(`vec2 q = (vec2(AT) - ceil(K.xy)) / K.xy; if (dot(q, q) >= 1.) discard; ${TINTED}`),
  oval = (x, y, rx, ry, c, l = 16, flat = false) => {
    const a = Math.ceil(rx), b = Math.ceil(ry);
    if (l >= 1) OVAL(x - a, y - b, a * 2 + 1, b * 2 + 1, { c, l: Math.min(16, l | 0), k: [rx, ry, 0, 0], flat });
  },
  shade = (x, y, rx, ry, l) => oval(x, y, rx, ry, DUSK, l, true);
const POOL = brush(
    `vec2 at = vec2(AT) - vec2(K.x, K.z) - SLIDE; float q = length(at / vec2(at.x < 0. ? K.x : K.y, K.z)); if (q >= 1.) discard; q = 1. - q * q; shine(C, q * q * K.w);`,
  ),
  pool = (x, y, left, right, ry, c, strong) => {
    if (strong > .1) {
      POOL(x - Math.ceil(left), y - Math.ceil(ry), Math.ceil(left) + Math.ceil(right) + 2, Math.ceil(ry) * 2 + 2, {
        c,
        k: [Math.ceil(left), right, Math.ceil(ry), strong],
      });
    }
  };
const SPILL = brush(
    `float i = float(AT.x) - K.x * float(AT.y); if (i < 0. || i >= K.y) discard; shine(C, K.z * (1. - float(AT.y) / float(BIG.y)));`,
  ),
  spill = (x, y, w, rows, slope, c, strong) => {
    if (strong > .1) SPILL(x, y, Math.ceil(w + slope * rows), rows, { c, k: [slope, w, strong, 0] });
  };
// one dot for every step along its longer side, the way it has always been drawn. K: both ends, within the box
const STREAK = brush(`
  vec2 d = K.zw - K.xy; bool steep = abs(d.y) > abs(d.x); if (steep) d = d.yx; vec2 a = steep ? K.yx : K.xy; ivec2 at = steep ? AT.yx : AT; if (abs(d.x) < .001) d.x = .001;
  float q = clamp((float(at.x) - floor(a.x)) / d.x, 0., 1.); int side = at.y - int(floor(a.y + d.y * q + (steep ? 0. : float(HOW.w >> 12) / 4. * sin(q * 3.1416)))); if (side < 0 || side >= int(HOW.w >> 8 & 15u)) discard; float l = floor(mix(L, float(HOW.w & 255u) / 8., q)); if (l < 1.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`),
  streak = (x0, y0, x1, y1, c, l = 16, l2 = l, wide = 1, sag = 0) => {
    const X = Math.floor(Math.min(x0, x1)),
      Y = Math.floor(Math.min(y0, y1)),
      fx = x0 - Math.floor(x0),
      fy = y0 - Math.floor(y0),
      a = [x0 - fx - X, y0 - fy - Y, x1 - fx - X, y1 - fy - Y],
      left = Math.min(0, Math.floor(a[2])),
      top = Math.min(0, Math.floor(a[3]));
    if (Math.max(l, l2) >= 1) {
      STREAK(
        X + left + fx,
        Y + top + fy,
        Math.ceil(Math.max(a[0], a[2])) - left + wide,
        Math.ceil(Math.max(a[1], a[3])) - top + wide + Math.ceil(sag),
        {
          c,
          l: clamp(l, 0, 16),
          k: [a[0] - left, a[1] - top, a[2] - left, a[3] - top],
          c2: clamp(l2, 0, 16) * 8 | wide << 8 | sag * 4 << 12,
        },
      );
    }
  };
// how many are missing: gaps, from one end to the other. l: how solid, likewise. tick: a new pattern whenever this number changes. zig: every other dot one row lower. back: from right to left
const SPECKLE = brush(`
  if (HOW.w >> 16 == 1u && (AT.x & 1) != AT.y) discard; float q = float(AT.x) / float(max(1, BIG.x - 1)); if (cell(AT.x + int(HOW.w & 255u), int(HOW.w >> 8 & 255u)) <= mix(K.x, K.y, q)) discard;
  float l = floor(mix(K.z, K.w, q)); if (l < 1.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`),
  speckle = (x, y, w, c, { gaps = [.5, .5], l = [7, 7], seed = 0, tick = 0, zig = false, back = false } = {}) =>
    SPECKLE(back ? x - w + 1 : x, y, Math.max(1, Math.round(w)), zig ? 2 : 1, {
      c,
      k: [...gaps, ...l],
      c2: seed & 255 | (tick & 255) << 8 | zig << 16,
      flip: back,
    });
const STENCIL = brush(`if (sprite(AT) == 0) discard; ${TINTED}`),
  stencil = (art, x, y, c, l = 16) => {
    art = readable(art);
    if (l >= 1) STENCIL(x - art.ox, y - art.oy, art.w, art.h, { art, c, l: Math.min(16, l | 0) });
  };
const TUCKED = brush(`int v = sprite(AT); if (v == 0 || float(AT.y) >= K.x) discard; solid(ink(v), v);`),
  tucked = (art, x, y, row, inks = FLUT, d = 1) =>
    // only what is above that row can be seen: somebody behind a roof
    TUCKED(d > 0 ? x - art.ox : x + art.ox - art.w + 1, y - art.oy, art.w, art.h, {
      art,
      row: inks,
      flip: d < 0,
      k: [Math.ceil(row - y + art.oy), 0, 0, 0],
    });
const WORDS = new Map(),
  textArt = (text, paint = 1) => {
    const key = paint + text;
    if (WORDS.size > 300) WORDS.clear();
    if (!WORDS.has(key)) {
      WORDS.set(key, drawing(text.length * 4, 5, 0, 0, (p) => letters(text, 0, 0, (x, y) => p.d[y * p.w + x] = paint)));
    }
    return WORDS.get(key);
  },
  words = (text, x, y, c, l) => stencil(textArt(text), x, y, c, l);
const boundsOf = (points) => {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]),
    x = Math.floor(Math.min(...xs)),
    y = Math.floor(Math.min(...ys));
  return [x, y, Math.ceil(Math.max(...xs)) - x + 1, Math.ceil(Math.max(...ys)) - y + 1];
};
// K: from the screen back to the drawing
const SPUN = brush(`
  vec2 at = vec2(AT) + .5 - vec2(HOW.x & 65535u, HOW.x >> 16); ivec4 art = ivec4(HOW.w & 255u, HOW.w >> 8 & 255u, HOW.w >> 16 & 255u, HOW.w >> 24), p = ivec4(floor(vec2(dot(at, K.xy), dot(at, K.zw))), 0, 0);
  p.xy += art.zw; if (p.x < 0 || p.y < 0 || p.x >= art.x || p.y >= art.y) discard; int v = sprite(p.xy); if (v == 0) discard; solid(ink(v), v);`),
  spun = (art, x, y, angle, sx = 1, sy = 1, inks = FLUT) => {
    art = readable(art);
    const c = Math.cos(angle),
      s = Math.sin(angle),
      { w, h, ox, oy: up } = art,
      [a, b, wide, tall] = boundsOf(
        [[-ox, -up], [w - ox, -up], [-ox, h - up], [w - ox, h - up]].map((
          [u, v],
        ) => [u * sx * c - v * sy * s, u * sx * s + v * sy * c]),
      );
    SPUN(x + a, y + b, wide, tall, {
      art,
      row: inks,
      c: -a | -b << 16,
      k: [c / sx, s / sx, -s / sy, c / sy],
      c2: (w | h << 8 | ox << 16 | up << 24) >>> 0,
    });
  };
// the same shading as in Sprite. C is a material here, L a shade
const TUBE = brush(`
  vec2 at = vec2(AT), d = K.zw - K.xy, r = vec2(HOW.w & 65535u, HOW.w >> 16) / 256.; float q = clamp(dot(at - K.xy, d) / max(dot(d, d), 1e-4), 0., 1.), R = mix(r.x, r.y, q); vec2 off = at - K.xy - d * q; if (length(off) > R) discard;
  solid(tone(L + (-off.x * .5 - off.y) / R * 1.2 + (bay(AT.x, AT.y) - .5) * .7), 0);`),
  BALL = brush(
    `vec2 q = (vec2(AT) + .5 - K.xy) / K.zw; if (dot(q, q) > 1.) discard; solid(tone(L + (-q.x * .8 - q.y * 1.5) * float(HOW.w) + (bay(AT.x, AT.y) - .5) * .9), 0);`,
  ),
  FACE = brush(`
  float y = float(AT.y) + .5; bool in_ = false; vec2 p[4]; for (int i = 0; i < 4; i++) p[i] = vec2(mod(K[i], 4096.), floor(K[i] / 4096.)) / 8.;
  for (int i = 0; i < 4; i++) { vec2 a = p[i], b = p[i + 1 & 3]; if ((b.y <= y) != (a.y <= y) && floor(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x) + .5) <= float(AT.x)) in_ = !in_; }
  if (!in_) discard; solid(tone(L + (bay(AT.x, AT.y) - .5) * .8), 0);`);
const pen = (X, Y, inks = FLUT) => ({
  put: (x, y, m, s) => put(X + Math.floor(x), Y + Math.floor(y), inks[1 + m * 8 + clamp(Math.round(s), 0, 7)]),
  line: (x0, y0, x1, y1, m, s) => {
    const fx = X - Math.floor(X), fy = Y - Math.floor(Y);
    streak(
      Math.floor(X) + Math.floor(x0) + fx,
      Math.floor(Y) + Math.floor(y0) + fy,
      X + Math.floor(x1),
      Y + Math.floor(y1),
      inks[1 + m * 8 + clamp(Math.round(s), 0, 7)],
    );
  },
  tube(x0, y0, x1, y1, r0, r1, m, s = 4) {
    const r = Math.max(r0, r1), [x, y, w, h] = boundsOf([[x0 - r, y0 - r], [x0 + r, y0 + r], [x1 - r, y1 - r], [x1 + r, y1 + r]]);
    TUBE(X + x, Y + y, w, h, {
      c: m,
      l: s,
      row: inks,
      k: [x0 - x, y0 - y, x1 - x, y1 - y],
      c2: (r0 * 256 | r1 * 256 << 16) >>> 0,
    });
  },
  ell(cx, cy, rx, ry, m, s = 3.5, rough = 0, k = 1) {
    const x = Math.floor(cx - rx), y = Math.floor(cy - ry);
    BALL(X + x, Y + y, Math.ceil(rx * 2) + 2, Math.ceil(ry * 2) + 2, {
      c: m,
      l: s,
      row: inks,
      k: [cx - x, cy - y, rx, ry],
      c2: k,
    });
  },
  poly(P, m, s) { // three corners or four
    const [x, y, w, h] = boundsOf(P), at = [0, 1, 2, 3].map((i) => P[Math.min(i, P.length - 1)]);
    FACE(X + x, Y + y, w, h, {
      c: m,
      l: s,
      row: inks,
      k: at.map(([a, b]) => Math.round((a - x) * 8) + Math.round((b - y) * 8) * 4096),
    });
  },
});
