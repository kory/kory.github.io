/* A West Seattle sunset, looking over the neighbours' roofs to the Olympic Mountains.
   The skyline is the real one, worked out from elevation data and drawn taller than life. Everything is painted in code, pixel by pixel. */
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const TURN = 6.2832, mod = (v, n) => (v % n + n) % n;   // once around a circle; a remainder that is never negative
const along = (x0, y0, x1, y1, n, f) => { for (let i = 0; i <= n; i++) f(lerp(x0, x1, i / n), lerp(y0, y1, i / n), i / n); };   // n steps from here to there
const groove = (v, every, deep) => Math.floor(v) % every === 0 ? -deep : 0;                // the dark line between boards, bricks, shingles
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RT = (() => { const r = seeded(7), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })(), cell = (x, y) => RT[(x & 255) + ((y & 255) << 8)];
const ranged = R => (a, b) => a + R() * (b - a);                                          // anywhere between two numbers, from a seeded R
const once = (kept, key, make) => kept[key] || (kept[key] = make());                    // draw it the first time, reuse it ever after
const during = (a, end, rise, fall = rise, start = 0) => Math.min(smooth(start, start + rise, a), 1 - smooth(end - fall, end, a));   // 0, up to 1, and back to 0 by the end
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v); return lerp(lerp(cell(i, j), cell(i + 1, j), f), lerp(cell(i, j + 1), cell(i + 1, j + 1), f), g); }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(x & 3) + ((y & 3) << 2)];
const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], pack = c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
const tint = hex => pack(rgb(hex));
const capped = (r, g, b) => ((b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r) | 0xff000000) >>> 0;   // one colour from three numbers that may have grown too bright
const blend = (a, b, t) => ((((a & 0xff00ff) * (16 - t) + (b & 0xff00ff) * t) / 16 & 0xff00ff) | (((a & 0xff00) * (16 - t) + (b & 0xff00) * t) / 16 & 0xff00) | 0xff000000) >>> 0;

/* ---------- materials: dark to light, as the dusk paints them ---------- */
const RAMP = {FIR: [0x101b1a, 0x4e6541], SIDE: [0x463e4e, 0xcfc0be], TRIM: [0x6b606a, 0xf0e6df], ROOF: [0x241d28, 0x7a6264], GRASS: [0x1b2e19, 0x7c924b], STREET: [0x37313c, 0x938487], WALK: [0x4a4248, 0xb1a09d], BRICK: [0x371c1f, 0xa8684e], WOOD: [0x241817, 0x89634d], HEDGE: [0x112117, 0x607b41], BLUE: [0x0b1e5a, 0x5f99f5], GREEN: [0x0d1e18, 0x608265], WHITE: [0x55505d, 0xf7f3f1], DARK: [0x0c0a10, 0x3f3a44], BLOOM: [0x82354f, 0xc9b7bc], CLAY: [0x542b21, 0xd89171], SLATE: [0x273346, 0x8da2b3], GLASS: [0x191c29, 0xa7847b], LAMP: [0xbc6b22, 0xffe9a4], TAIL: [0x540e0e, 0xff6749], FERRY: [0x394848, 0xf8f6ef], SAND: [0x3e332b, 0x9d846f], LEAF: [0x264322, 0xafb766], TULIP: [0x6f1a30, 0xc96d77], DAFF: [0x825c14, 0xc9b864], LILAC: [0x422d68, 0xac8ec4], SAGE: [0x2a3a34, 0xb4c69c], NAVY: [0x1c2c48, 0x82a4c4], BUTTER: [0x5c4230, 0xf4cf8c], STONE: [0x322c34, 0xbcaea6], CEDAR: [0x4a2d20, 0xd2a072], CREAM: [0x6e5f50, 0xfff0cc]};
const palette = (ramps, bend) => { const out = new Uint32Array(256); Object.values(ramps).forEach((ends, m) => { const [a, b] = ends.map(rgb); for (let s = 0; s < 8; s++) out[1 + m * 8 + s] = pack(mix(a, b, Math.pow(s / 7, bend))); }); return out; };
const LUT = palette(RAMP, 1.15), numbered = ramps => Object.fromEntries(Object.keys(ramps).map((name, m) => [name, m]));
const {FIR, SIDE, TRIM, ROOF, GRASS, STREET, WALK, BRICK, WOOD, HEDGE, BLUE, GREEN, WHITE, DARK, BLOOM, CLAY, SLATE, GLASS, LAMP, TAIL, FERRY, SAND, LEAF, TULIP, DAFF, LILAC, SAGE, NAVY, BUTTER, STONE, CEDAR, CREAM} = numbered(RAMP);

const ink = (m, q) => LUT[1 + m * 8 + q];                    // a colour for things
const FOLK = {SKINA: [0xa87464, 0xffe0cc], SKINB: [0xa06c58, 0xffd6bc], SKINC: [0xb48274, 0xffeade], BROWN: [0x2c1a18, 0x8a5a3c], BLOND: [0x8a5c2c, 0xf4cc7c], GREY: [0x6a6470, 0xe4dce0], INK: [0x15121c, 0x5a5468], RED: [0x7a1c2c, 0xf4705c], TEAL: [0x12504e, 0x6cd0b8], GOLD: [0x9a5e14, 0xffd060], PLUM: [0x482a62, 0xb884d8], DENIM: [0x1c2c50, 0x7090c4], CREAM: [0x9a8478, 0xfff2de], PINK: [0x9c3a62, 0xffa8c0], TAN: [0x7a4a24, 0xe8ac60], SNOW: [0xa498a4, 0xffffff], MOSS: [0x2c4424, 0x9cc068], HONEY: [0x47331f, 0xa37a50], AUBURN: [0x6c2a16, 0xe27c42], CLAUDE: [0x8a3c28, 0xf09474], GLOW: [0x9a5e14, 0xffd060], KELLY: [0x0a3420, 0x34ac62], SKIND: [0x7c4c38, 0xdca27a], SKINE: [0x9c6e52, 0xf6d2ae]}, K = numbered(FOLK), FLUT = palette(FOLK, 1);
const folk = (m, q) => FLUT[1 + m * 8 + q];                  // a colour for people and animals

class Sprite {                                       // a sheet of paint; coordinates may be shifted so drawings can use the photo's own positions
  constructor(w, h, ox = 0, oy = 0) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.d = new Uint8Array(w * h); }
  index(x, y) { x = Math.floor(x) + this.ox; y = Math.floor(y) + this.oy; return x >= 0 && y >= 0 && x < this.w && y < this.h ? y * this.w + x : -1; }
  put(x, y, m, s) { const i = this.index(x, y); if (i >= 0) this.d[i] = 1 + m * 8 + clamp(Math.round(s), 0, 7); }
  at(x, y) { const i = this.index(x, y); return i < 0 ? 0 : this.d[i]; }
  is(x, y, m) { return this.at(x, y) - 1 >> 3 === m; }
  ell(cx, cy, rx, ry, m, s = 3.5, rough = 0, k = 1) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, d = u * u + v * v; if (d <= 1 - rough * cell(x * 3, y * 5)) this.put(x, y, m, s + (-u * .8 - v * 1.5) * k + (bay(x, y) - .5) * .9); } }
  tube(x0, y0, x1, y1, r0, r1, m, s = 4) { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1); for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) { const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), u = x - x0 - dx * t, v = y - y0 - dy * t, q = lerp(r0, r1, t), d = Math.hypot(u, v) / q; if (d <= 1) this.put(x, y, m, s + (-u * .5 - v) / q * 1.2 + (bay(x, y) - .5) * .7); } }
  poly(P, m, s) {                                    // filled shape; s is a shade, or a function of position
    const ys = P.map(p => p[1]), f = typeof s === 'function' ? s : () => s; for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const X = []; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length], Y = y + .5; if ((b <= Y) !== (d <= Y)) X.push(a + (Y - b) / (d - b) * (c - a)); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++) this.put(x, y, m, f(x, y) + (bay(x, y) - .5) * .8); }
  }
  line(x0, y0, x1, y1, m, s, w = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; along(x0, y0, x1, y1, n, (x, y) => { for (let j = 0; j < w; j++) this.put(x, y + j, m, s); }); }
  box(x0, y0, x1, y1, m, s) { this.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m, s); }
}
const drawing = (w, h, ox, oy, draw) => { const p = new Sprite(w, h, ox, oy); draw(p); return p; };   // for things that always look the same
const sheet = (w, h, ox, oy, draw) => { const kept = {}; return (...how) => kept[how] ||= drawing(w, h, ox, oy, p => draw(p, ...how)); };   // for things with a few poses: each is drawn once, the first time somebody asks for it
const grid = (x0, x1, y0, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) f(x, y); };   // every dot in a box
