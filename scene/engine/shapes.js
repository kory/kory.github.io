/* ---------- shapes that the graphics card fills in. Each call is one stroke, whatever its size, so never draw a shape dot by dot ----------
   These are for shapes that change from frame to frame. Use a Sprite (sprites.js) for a picture that stays the same.
     fill(x0, x1, y0, y1, c, l)                 a rectangle
     oval(x, y, rx, ry, c, l), shade(...)       an oval, and one that darkens the ground
     streak(x0, y0, x1, y1, c, l, l2, wide)     a line whose opacity changes from l to l2. It can also sag
     speckle(x, y, w, c, ...)                   a row of dots that come and go, for foam and glitter
     tucked(art, x, y, row, d, inks)            the part of a drawing above a row
     stencil(art, x, y, c, l)                   a drawing in a single colour
     words(text, x, y, c, l)                    small text
     spun(art, x, y, angle, sx, sy, inks)       a drawing, rotated and stretched
     pen(x, y, inks)                            the tools of a Sprite (tube, ell, poly, line, put), painting directly onto the screen ---------- */
const fill = (x0, x1, y0, y1, c, l = 16) => {
  if (l >= 1 && x1 > x0 && y1 > y0) {
    stroke(
      BLOCK,
      x0,
      y0,
      Math.round(x1 - x0),
      Math.round(y1 - y0),
      c,
      Math.min(16, l | 0),
      NOTHING,
      0,
      0,
      0,
      0,
      false,
      false,
    );
  }
};
const TINTED = `if (L >= 16.) solid(C, 0); else paint(C, floor(L) / 16.);`;
const OVAL = brush(
    `vec2 q = (vec2(AT) - ceil(K.xy)) / K.xy; if (dot(q, q) >= 1.) discard; ${TINTED}`,
  ),
  oval = (x, y, rx, ry, c, l = 16, overlay = false) => {
    const a = Math.ceil(rx),
      b = Math.ceil(ry);
    if (l >= 1)
      OVAL(x - a, y - b, a * 2 + 1, b * 2 + 1, {
        c,
        l: Math.min(16, l | 0),
        k: [rx, ry, 0, 0],
        overlay,
      });
  },
  shade = (x, y, rx, ry) => oval(x, y, rx, ry, DUSK, 7 * gloom(), true); // For things that are too small or too fast for a shadow of their own.
// One dot for every step along the longer side. K: both ends within the box. K2: the opacity at the far end, the width, and how far it sags.
const STREAK = brush(`
  vec2 d = K.zw - K.xy; bool steep = abs(d.y) > abs(d.x); if (steep) d = d.yx; vec2 a = steep ? K.yx : K.xy; ivec2 at = steep ? AT.yx : AT; if (abs(d.x) < .001) d.x = .001;
  float q = clamp((float(at.x) - floor(a.x)) / d.x, 0., 1.); int side = at.y - int(floor(a.y + d.y * q + (steep ? 0. : K2.z * sin(q * 3.1416)))); if (side < 0 || side >= int(K2.y)) discard; float l = floor(mix(L, K2.x, q)); if (l < 1.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`),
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
          k2: [clamp(l2, 0, 16), wide, sag, 0],
        },
      );
    }
  };
// gaps: the share of missing dots at each end. l: the opacity at each end. tick: a new pattern whenever this changes. zig: every other dot is one row lower. back: from right to left.
const SPECKLE = brush(`
  if (K2.z > 0. && (AT.x & 1) != AT.y) discard; float q = float(AT.x) / float(max(1, BIG.x - 1)); if (cell(AT.x + int(K2.x), int(K2.y)) <= mix(K.x, K.y, q)) discard;
  float l = floor(mix(K.z, K.w, q)); if (l < 1.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`),
  speckle = (
    x,
    y,
    w,
    c,
    { gaps = [0.5, 0.5], l = [7, 7], seed = 0, tick = 0, zig = false, back = false } = {},
  ) =>
    SPECKLE(back ? x - w + 1 : x, y, Math.max(1, Math.round(w)), zig ? 2 : 1, {
      c,
      k: [...gaps, ...l],
      k2: [seed & 255, tick & 255, +zig, 0],
      flip: back,
    });
const STENCIL = brush(`if (sprite(AT) == 0) discard; ${TINTED}`),
  stencil = (art, x, y, c, l = 16) => {
    art = readable(art);
    l *= share;
    if (l >= 1) STENCIL(x - art.ox, y - art.oy, art.w, art.h, { art, c, l: Math.min(16, l | 0) });
  };
const TUCKED = brush(
    `int v = sprite(AT); if (v == 0 || float(AT.y) >= K.x) discard; solid(ink(v), v);`,
  ),
  tucked = (art, x, y, row, d = 1, inks = LUT) => {
    // Only shows the part above this row, for example somebody behind a roof.
    art = asPowered(art);
    TUCKED(d > 0 ? x - art.ox : x + art.ox - art.w + 1, y - art.oy, art.w, art.h, {
      art,
      row: inks,
      flip: d < 0,
      k: [Math.ceil(row - y + art.oy), 0, 0, 0],
    });
  };
const WORDS = new Map(),
  textArt = (text, paint = 1) => {
    const key = paint + ' ' + text;
    if (WORDS.size > 300) WORDS.clear();
    if (!WORDS.has(key)) {
      WORDS.set(
        key,
        drawing(text.length * 4, 5, 0, 0, (p) =>
          letters(text, 0, 0, (x, y) => (p.d[y * p.w + x] = paint)),
        ),
      );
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
// K: the rotation and stretching, from the screen back to the drawing. K2: the centre, and the size of the drawing.
const SPUN = brush(`
  vec2 at = vec2(AT) + .5; ivec2 p = ivec2(floor(vec2(dot(at, K.xy), dot(at, K.zw)) + K2.xy)), big = ivec2(K2.zw);
  if (p.x < 0 || p.y < 0 || p.x >= big.x || p.y >= big.y) discard; int v = sprite(p); if (v == 0) discard; solid(ink(v), v);`),
  spun = (art, x, y, angle, sx = 1, sy = 1, inks = LUT) => {
    art = readable(art);
    const c = Math.cos(angle),
      s = Math.sin(angle),
      { w, h, ox, oy: up } = art,
      [a, b, wide, tall] = boundsOf(
        [
          [-ox, -up],
          [w - ox, -up],
          [-ox, h - up],
          [w - ox, h - up],
        ].map(([u, v]) => [u * sx * c - v * sy * s, u * sx * s + v * sy * c]),
      );
    SPUN(x + a, y + b, wide, tall, {
      art,
      row: inks,
      k: [c / sx, s / sx, -s / sy, c / sy],
      k2: [ox + (a * c + b * s) / sx, up + (b * c - a * s) / sy, w, h],
    });
  };
// The same shading as in Sprite. C is a material here, and L a shade. K2: the thickness at both ends (TUBE), or the strength of the shading (BALL).
const TUBE = brush(`
  vec2 at = vec2(AT), d = K.zw - K.xy, r = K2.xy; float q = clamp(dot(at - K.xy, d) / max(dot(d, d), 1e-4), 0., 1.), R = mix(r.x, r.y, q); vec2 off = at - K.xy - d * q; if (length(off) > R) discard;
  solid(tone(L + (-off.x * .5 - off.y) / R * 1.2 + (bay(AT.x, AT.y) - .5) * .7), 0);`),
  BALL = brush(
    `vec2 q = (vec2(AT) + .5 - K.xy) / K.zw; if (dot(q, q) > 1.) discard; solid(tone(L + (-q.x * .8 - q.y * 1.5) * K2.x + (bay(AT.x, AT.y) - .5) * .9), 0);`,
  ),
  FACE = brush(`
  float y = float(AT.y) + .5; bool in_ = false; vec2 p[4] = vec2[4](K.xy, K.zw, K2.xy, K2.zw);   // the corners
  for (int i = 0; i < 4; i++) { vec2 a = p[i], b = p[i + 1 & 3]; if ((b.y <= y) != (a.y <= y) && floor(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x) + .5) <= float(AT.x)) in_ = !in_; }
  if (!in_) discard; solid(tone(L + (bay(AT.x, AT.y) - .5) * .8), 0);`);
const pen = (X, Y, inks = LUT) => ({
  put: (x, y, m, s) =>
    put(X + Math.floor(x), Y + Math.floor(y), inks[dye(m, clamp(Math.round(s), 0, 7))]),
  line: (x0, y0, x1, y1, m, s) => {
    const fx = X - Math.floor(X),
      fy = Y - Math.floor(Y);
    streak(
      Math.floor(X) + Math.floor(x0) + fx,
      Math.floor(Y) + Math.floor(y0) + fy,
      X + Math.floor(x1),
      Y + Math.floor(y1),
      inks[dye(m, clamp(Math.round(s), 0, 7))],
    );
  },
  tube(x0, y0, x1, y1, r0, r1, m, s = 4) {
    const r = Math.max(r0, r1),
      [x, y, w, h] = boundsOf([
        [x0 - r, y0 - r],
        [x0 + r, y0 + r],
        [x1 - r, y1 - r],
        [x1 + r, y1 + r],
      ]);
    TUBE(X + x, Y + y, w, h, {
      c: m,
      l: s,
      row: inks,
      k: [x0 - x, y0 - y, x1 - x, y1 - y],
      k2: [r0, r1, 0, 0],
    });
  },
  ell(cx, cy, rx, ry, m, s = 3.5, _rough = 0, k = 1) {
    const x = Math.floor(cx - rx),
      y = Math.floor(cy - ry);
    BALL(X + x, Y + y, Math.ceil(rx * 2) + 2, Math.ceil(ry * 2) + 2, {
      c: m,
      l: s,
      row: inks,
      k: [cx - x, cy - y, rx, ry],
      k2: [k, 0, 0, 0],
    });
  },
  poly(P, m, s) {
    // Three corners or four.
    if (DEV && P.length > 4)
      throw new Error('pen.poly: four corners at the most. For more, draw it once as a Sprite');
    const [x, y, w, h] = boundsOf(P),
      at = [0, 1, 2, 3].flatMap((i) => {
        const [a, b] = P[Math.min(i, P.length - 1)];
        return [Math.round((a - x) * 8) / 8, Math.round((b - y) * 8) / 8];
      });
    FACE(X + x, Y + y, w, h, {
      c: m,
      l: s,
      row: inks,
      k: at.slice(0, 4),
      k2: at.slice(4),
    });
  },
});
