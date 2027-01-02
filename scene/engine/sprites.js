/* ---------- drawings: a sheet of paint, and ways to create one ---------- */
class Sprite {
  // A sheet of paint. Its coordinates can be shifted, so that a drawing can use positions of its own.
  constructor(w, h, ox = 0, oy = 0) {
    this.w = w;
    this.h = h;
    this.ox = ox;
    this.oy = oy;
    this.d = new Uint16Array(w * h);
  }
  index(x, y) {
    x = Math.floor(x) + this.ox;
    y = Math.floor(y) + this.oy;
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? y * this.w + x : -1;
  }
  put(x, y, m, s) {
    const i = this.index(x, y);
    if (i >= 0) this.d[i] = dye(m, clamp(Math.round(s), 0, 7));
  }
  at(x, y) {
    const i = this.index(x, y);
    return i < 0 ? 0 : this.d[i];
  }
  is(x, y, m) {
    return madeOf(this.at(x, y)) === m;
  }
  ell(cx, cy, rx, ry, m, s = 3.5, rough = 0, k = 1) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx,
          v = (y + 0.5 - cy) / ry,
          d = u * u + v * v;
        if (d <= 1 - rough * cell(x * 3, y * 5))
          this.put(x, y, m, s + (-u * 0.8 - v * 1.5) * k + (bay(x, y) - 0.5) * 0.9);
      }
    }
  }
  tube(x0, y0, x1, y1, r0, r1, m, s = 4) {
    const dx = x1 - x0,
      dy = y1 - y0,
      L = dx * dx + dy * dy || 1,
      R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L),
          u = x - x0 - dx * t,
          v = y - y0 - dy * t,
          q = lerp(r0, r1, t),
          d = Math.hypot(u, v) / q;
        if (d <= 1) {
          this.put(x, y, m, s + ((-u * 0.5 - v) / q) * 1.2 + (bay(x, y) - 0.5) * 0.7);
        }
      }
    }
  }
  poly(P, m, s) {
    // A filled shape. s is a shade, or a function of the position.
    const ys = P.map((p) => p[1]),
      f = typeof s === 'function' ? s : () => s;
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const X = [];
      for (let i = 0; i < P.length; i++) {
        const [a, b] = P[i],
          [c, d] = P[(i + 1) % P.length],
          Y = y + 0.5;
        if (b <= Y !== d <= Y) X.push(a + ((Y - b) / (d - b)) * (c - a));
      }
      X.sort((a, b) => a - b);
      for (let i = 0; i + 1 < X.length; i += 2) {
        for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++)
          this.put(x, y, m, f(x, y) + (bay(x, y) - 0.5) * 0.8);
      }
    }
  }
  line(x0, y0, x1, y1, m, s, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    along(x0, y0, x1, y1, n, (x, y) => {
      for (let j = 0; j < w; j++) this.put(x, y + j, m, s);
    });
  }
  box(x0, y0, x1, y1, m, s) {
    this.poly(
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      m,
      s,
    );
  }
  // Everything that draw paints is the lit part of a lamp (fixtures.js). It becomes dark glass when the power fails. lamps: for each source, the dots and their paint.
  lit(draw, source) {
    const was = this.d,
      mine = (this.d = new Uint16Array(was.length));
    draw(this);
    this.d = was;
    mine.forEach((v, i) => {
      if (v) was[i] = v;
    });
    this.lamp(mine, source);
  }
  lamp(dots, source) {
    // This only records the position.
    this.lamps ||= new Map();
    if (!this.lamps.has(source)) this.lamps.set(source, new Uint16Array(this.d.length));
    const all = this.lamps.get(source);
    dots.forEach((v, i) => {
      if (v) all[i] = v;
    });
  }
}
// The paint of a dot without power. It stays the same unless it belongs to a lamp and nothing else has been painted over it.
const darkened = (v, lamp) =>
    lamp && madeOf(v) === madeOf(lamp) ? dye(SLATE, Math.max(0, shadeIn(v) - 4)) : v,
  // A drawing in its current state of power.
  asPowered = (p) => {
    if (!p.lamps) return p;
    const failed = [...p.lamps.keys()].filter(isOut);
    if (!failed.length) return p;
    return ((p.unlit ||= {})[failed.map((it) => it.name)] ||= Object.assign(
      new Sprite(p.w, p.h, p.ox, p.oy),
      {
        d: p.d.map((v, i) => failed.reduce((now, it) => darkened(now, p.lamps.get(it)[i]), v)),
        kind: p.kind,
      },
    ));
  };
// For pictures that never change.
// redraw: for a drawing with words, creates a second version with the words reversed. It is used when the drawing is mirrored (readable, draw.js).
let spelled = false,
  backwards = false;
const drawing = (w, h, ox, oy, draw) => {
  const p = new Sprite(w, h, ox, oy),
    was = spelled;
  spelled = false;
  draw(p);
  if (spelled && !backwards) {
    p.redraw = () => {
      backwards = true;
      const other = drawing(w, h, ox, oy, draw);
      backwards = false;
      return other;
    };
  }
  spelled ||= was;
  return p;
};
// A logo is never mirrored either. wide: its width. Returns a put() that counts from its left end.
const logo = (x, wide, dot) => {
  spelled = true;
  return (u, v, ...how) => dot(backwards ? x + wide - 1 - u : x + u, v, ...how);
};
// For pictures with a few poses. Each pose is drawn when it is first needed and then kept.
const sheet = (w, h, ox, oy, draw) => {
  const kept = {};
  return (...how) => (kept[how] ||= drawing(w, h, ox, oy, (p) => draw(p, ...how)));
};
// The same for a living thing. kind: the name that effects use for it (effects.js).
const KINDSALIVE = new Set(),
  living = (kind) => {
    KINDSALIVE.add(kind);
    return (p) => Object.assign(p, { kind });
  },
  creature = (kind, ...how) => {
    const art = sheet(...how),
      alive = living(kind);
    return (...pose) => alive(art(...pose));
  };
const portrait = (w, h, draw) => drawing(w + 10, h, 4, h - 3, draw);
// Two dots for eyes. shut: they are closed.
const eyes = (p, xs, y, shut) => {
  for (const x of xs) p.put(x, y, shut ? K.SKINA : K.INK, shut ? 2 : 1);
};
const pattern = (rows, mark = '#') =>
  rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === mark ? [[x, y]] : []))); // A small shape written as text, one string for each row. Returns the list of its dots for dots().
