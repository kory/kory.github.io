/* ---------- things that grow ---------- */
function conifer(p, cx, base, h, seed, m = FIR, full = .42) { const R = seeded(seed), top = base - h; for (let y = 0; y < h; y++) { const t = y / h, w = h * full * .5 * Math.pow(t, .82) * (.72 + .5 * Math.abs(((t * (6 + h / 12) + noise(seed, y * .1)) % 1) - .1)) + .5; for (let x = -w; x <= w; x++) if (Math.abs(x) < w * .72 || R() < .62) p.put(cx + x, top + y, m, 1.6 - x / w * 1.5 + R() * 1.6 - .6 - t * .6); } p.box(cx - h * .012 - .5, base - 2, cx + h * .012 + 1, base + 2, WOOD, 1); }
function blob(p, cx, cy, rx, ry, seed, m = HEDGE, s = 2.6) { const R = seeded(seed); for (let i = 0; i < 16; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * .72; p.ell(cx + Math.cos(a) * q * rx, cy + Math.sin(a) * q * ry, rx * (.28 + R() * .2) + 1, ry * (.3 + R() * .22) + 1, m, s + R() - .5 - Math.sin(a) * q, .4, 1.1); } }
const tuft = (p, R, x, y, n, h, m, w = 1) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2; p.line(x, y, x + a * h * w, y - h * (1 - a * a * .45), m, 3 + R() * 3); } };   // a fan of long leaves
const blobs = (p, list, seed, s) => { for (const [x, y, a, b, m] of list) blob(p, x, y, a, b, x + seed, m, s); };
const scatter = (R, n, x, y, a, b, f) => { for (let i = 0; i < n; i++) { const k = R() * 6.28, q = Math.sqrt(R()); f(x + Math.cos(k) * q * a, y + Math.sin(k) * q * b); } };   // evenly over an oval
function grow(x, y, a, len, r, depth, seed, spread, up, more) {   // a bare tree as a list of joints, so the wind can bend it
  const R = seeded(seed), out = []; const go = (par, a, len, r, d) => { const id = out.length; out.push({par, a, len, r, d, ph: R() * 6.28, bloom: 0}); if (d <= 0) return; const n = d > depth - 1 ? 3 : 2 + (R() < .45); for (let i = 0; i < n; i++) go(id, a + (i - (n - 1) / 2) * spread * (.75 + R() * .7) + (R() - .5) * .34 + (-Math.PI / 2 - a) * up, len * (.66 + R() * .24), Math.max(.4, r * (.58 + R() * .12)), d - 1); }; if (more.limbs) { out.push({par: -1, a, len, r, d: 6, ph: 0, bloom: 0}); for (const l of more.limbs) go(0, ...l); } else go(-1, a, len, r, depth); return Object.assign(out, {x, y}, more);
}

/* ---------- the neighbourhood, in the photo's own coordinates (halved) ---------- */
const X0 = -56, WORLD = 744, TALL = 448;             // as much street as an ordinary wide screen can show
const SOW = -210, SOWN = 940;                        // seeds were scattered over a longer street once; keeping that span keeps every plant where it grew
const mid = new Sprite(WORLD, TALL, -X0, 0), near = new Sprite(WORLD, TALL, -X0, 0), LIGHTS = [];
const strip = (y0, y1, m, shade) => grid(X0, X0 + WORLD, y0, y1, (x, y) => mid.put(x, y, m, shade(x, y)));   // right across the picture: lawns, pavements, the street
const siding = (s, dir = 0) => (x, y) => s + groove(y, 3, 1.1) + dir * x + noise(x * .2, y * .2) * .5, shingle = s => (x, y) => s + groove(y, 3, .7) + (cell(x >> 1, y / 3 | 0) - .5) * 1.1;
// the neighbours' houses, as they are but freshly painted: white siding, brown roofs, brackets under the eaves
const shake = q => (x, y) => {                          // cedar shingles: narrow upright pieces with a dark gap between each and the next, staggered from row to row, not quite level along the bottom
  const row = Math.floor(y / 4), at = Math.floor(x) + (row & 1) * 2, k = Math.floor(at / 4), gap = cell(k, row + 281) > .8 ? 1 : 0, piece = mod(at, 4) < gap ? k - 1 : k, down = mod(Math.floor(y), 4);
  if (down === 3 && cell(piece, row + 320) > .12) return q - 1.7; if (mod(at, 4) === gap) return q - 1.6; return q + .7 + (cell(piece, row + 300) - .5) * 1.5 + (down === 0 ? .4 : 0);
};
const pane = (p, x0, y0, x1, y1, q, lit) => { p.box(x0, y0, x1, y1, GLASS, q); if (lit) LIGHTS.push([x0, y0, x1, y1, lit]); };   // glass, and the light behind it
function sash(p, x, y, w, h, lit = 0, frame = TRIM) { p.box(x - 2, y - 2, x + w + 2, y + h + 1, frame, frame === TRIM ? 5 : 2.6); p.box(x - 3, y + h + 1, x + w + 3, y + h + 2, frame, frame === TRIM ? 6 : 4.4); pane(p, x, y, x + w, y + h, (a, b) => 2 + (a - x + y + h - b) * .1, lit); const k = Math.round(h * .38); p.box(x, y + k, x + w, y + k + 1, TRIM, 4); for (let a = x + 2; a < x + w; a += 3) p.box(a, y, a + 1, y + k, TRIM, 3.6); }
function row3(p, x, y, w, h, n, lit, frame) { for (let i = 0; i < n; i++) sash(p, x + i * (w + 3), y, w, h, lit * (i === 1 ? 1 : .85), frame); }
const slope = (cx, half, peak, eave) => x => Math.round(peak + Math.abs(x + .5 - cx) / half * (eave - peak));   // how high a gable's edge is at x
const verge = (p, cx, half, at, light, dark, m = TRIM) => { for (let x = cx - half; x < cx + half; x++) { const y = at(x); p.box(x, y - 2, x + 1, y, ROOF, 3); p.box(x, y, x + 1, y + 2, m, x < cx ? light : dark); } };   // the boards along it, and the roof just above
const behind = (p, cx, long, out, peak, eave) => { p.poly([[cx, peak], [cx + long, peak], [cx + long + out, eave], [cx, eave]], ROOF, shingle(3)); p.box(cx, peak - 1, cx + long, peak, ROOF, 5); };   // the rest of the roof, going away to the right
const front = (p, cx, w, peak, eave, foot, m, shade) => p.poly([[cx, peak], [cx + w, eave], [cx + w, foot], [cx - w, foot], [cx - w, eave]], m, shade);
const ivy = (seed, n, x, foot, wide, taper, tall) => { const R = seeded(seed); for (let i = 0; i < n; i++) { const q = R(), y = foot - q * tall; mid.put(x + R() * (wide - q * taper), y, R() < .3 ? LEAF : HEDGE, 3 + R() * 2.4); } };
const plainWindow = (p, x, y, w, h, lit) => { p.box(x - 1, y - 1, x + w + 1, y + h + 1, TRIM, 6); pane(p, x, y, x + w, y + h, 3, lit); p.box(x, y + (h >> 1), x + w, y + (h >> 1) + 1, TRIM, 5); };
// a knee brace: a post on the wall at x, an arm tight against the underside of the roof and sloping with it, and a strut between them. under: where that underside is. On one house they are all seen from the same side: they lean right on the left of the street, left on the right
const brace = (p, x, under, w, h) => { const d = x < 316 ? 1 : -1, foot = under(x) + h; for (let i = 0; i <= w; i++) { const top = under(x + d * i), strut = Math.round(lerp(foot, under(x + d * w), i / w)); for (let y = top; y <= Math.max(top, strut); y++) { const wood = !i || y === top || y === strut; p.put(x + d * i, y, wood ? TRIM : WOOD, wood ? y === strut && i ? 6 : 7 : 1.2); } p.put(x + d * i, Math.max(top, strut) + 1, WOOD, 2.2); } };
function gable(p, cx, peak, half, eaveY, m, q = 4) { const at = x => peak + Math.abs(x - cx) / half * (eaveY - peak); p.poly([[cx - half + 4, eaveY + 1], [cx, peak + 2], [cx + half - 4, eaveY + 1]], m, shake(q)); for (let x = cx - half; x <= cx + half; x++) { const y = at(x); p.box(x, y - 2, x + 1, y, ROOF, 3); p.box(x, y, x + 1, y + 2.6, TRIM, x < cx ? 6.4 : 5.4); p.put(x, y + 3, m, 1); } const under = x => Math.round(at(x) + 2.6); if (half > 11) { const big = half > 20, w = big ? 4 : 3, h = big ? 6 : 5, off = Math.round(half * (1 - (h + 3) / (eaveY - peak))); for (const x of big ? [cx - off, cx, cx + off] : [cx - off, cx + off]) brace(p, x, under, w, x === cx ? h + 1 : h); } if (half <= 20) p.box(cx, peak + 2, cx + 1, peak + 7, TRIM, 6.6); }
function roof(p, x0, x1, r0, r1, ridge, eaveY) { p.poly([[r0, ridge], [r1, ridge], [x1, eaveY], [x0, eaveY]], ROOF, shingle(3.2)); p.box(r0, ridge - 1, r1, ridge, ROOF, 5); p.box(x0, eaveY, x1, eaveY + 2, TRIM, 6); for (let x = x0 + 2; x < x1 - 1; x += 4) p.box(x, eaveY + 2, x + 2, eaveY + 4, TRIM, 3.6); }
function pillar(p, x, top, foot) { const pier = foot - 11; p.poly([[x - 1.6, top], [x + 1.6, top], [x + 2.8, pier], [x - 2.8, pier]], TRIM, (a) => 5.8 - (a - x) * .5); p.box(x - 3, top, x + 3, top + 1, TRIM, 6.6); p.box(x - 4, pier, x + 4, foot, TRIM, (a) => 4.8 - (a - x) * .25); p.box(x - 5, pier - 1, x + 5, pier + 1, TRIM, 6); }
const DOORS = [], brickWalk = y => 348 + 46 * smooth(246, 276, y);
function door(p, x, y, foot, m = WOOD, way = () => x + 4) { DOORS.push({x, y, foot, m, way, at: -99, visits: 0});   // way: the middle of its path, at any height
  p.box(x - 2, y - 2, x + 10, foot, TRIM, 5); p.box(x, y, x + 8, foot, m, (a) => 5 + groove(a - x, 3, 1.4)); pane(p, x + 1, y + 1, x + 7, y + 5, 3, .9); p.box(x + 3, y + 1, x + 4, y + 5, m, 4); p.put(x + 6, y + 10, DAFF, 6); pane(p, x + 11, y + 2, x + 13, y + 5, 4, 1.25); }
function porch(p, x0, x1, top, foot, m) { p.box(x0, top, x1, foot, m, (x, y) => 2.2 + groove(y, 3, .8) - Math.max(0, 5 - (y - top)) * .24); }
function rails(p, x0, x1, foot) { p.box(x0, foot - 8, x1, foot - 7, TRIM, 6.4); for (let x = x0; x < x1; x += 2) p.box(x, foot - 7, x + 1, foot - 1, TRIM, 5); p.box(x0, foot - 1, x1, foot, TRIM, 5); }
function steps(p, x0, x1, y) { for (let i = 0; i < 4; i++) p.box(x0 - i * .5, y + i * 2, x1 + i * .5, y + 2 + i * 2, WALK, (a, b) => Math.floor(b - y) % 2 ? 3 : 5.6); for (const x of [x0 - 5, x1 + 1]) { p.box(x, y - 1, x + 4, y + 8, WALK, 4); p.box(x - 1, y - 2, x + 5, y - 1, TRIM, 5); p.ell(x + 2, y - 4, 2.6, 2.4, LEAF, 4); p.put(x + 1, y - 5, TULIP, 6); p.put(x + 3, y - 4, TULIP, 6); } }

// the brick patio is a rounded pool of old bricks that narrows into a path and bends away toward the house
const patioX = y => 167 + Math.pow(clamp((y - 415) / 32), 1.6) * 35, patioHalf = y => Math.max(y > 412 ? 15 : 0, 43 * Math.sqrt(Math.max(0, 1 - ((y - 410) / 17) ** 2)));
// one dot of old brick, every red, pink and grey. run: along the row; course: across the rows
const wornBrick = (p, x, y, run, course) => { const row = Math.floor(course / 3), k = run + (row & 1) * 3, tone = cell(Math.floor(k / 6), row + 50), joint = Math.floor(course) % 3 === 2 || Math.floor(k) % 6 === 0; p.put(x, y, joint ? BRICK : tone > .88 ? SIDE : tone > .55 ? CLAY : BRICK, joint ? 1.8 : tone > .88 ? 3 : tone > .55 ? 2.2 + tone * 2 : 4 + tone * 4); };
function japaneseMaple(p, x, y) {                    // low and weeping: lacy layers of dark red over a twisted little trunk, with gaps to see through
  const R = seeded(19); for (const [a, b, c, d, r] of [[0, 0, -2, -7, 1.8], [-2, -7, 3, -13, 1.5], [-2, -7, -11, -12, 1.2], [3, -13, 13, -15, 1.1], [3, -13, -3, -20, 1.1]]) p.tube(x + a, y + b, x + c, y + d, r, r * .8, WOOD, 4.4);
  for (const [a, b, w] of [[-1, -27, 7], [-8, -23, 9], [8, -23, 9], [-1, -20, 9], [-15, -16, 8], [15, -17, 9], [3, -14, 8], [-20, -9, 5], [21, -10, 6]]) for (let u = -w; u <= w; u += .5) {   // each layer: an arch of leaves, light along the top, hanging in threads
    const sag = (u / w) ** 2 * 4.5, long = (2 + R() * 4.5) * (1.1 - Math.abs(u / w) * .5), X = x + a + u, Y = y + b + sag; for (let k = 0; k < long; k++) if (k < 2 || R() < .72) p.put(X + Math.sign(u) * k * .3, Y + k, R() < .14 ? TAIL : TULIP, (k < 1 ? 5 : 3.4 - k * .55) - (R() < .3 ? 1.4 : 0));
  }
}
const soil = (p, x, y, red = smooth(338, 352, x) * (1 - smooth(500, 512, x))) => p.put(x, y, bay(x + 1, y) < red ? CLAY : WOOD, (red > .5 ? .6 : 1.2) + noise(x * .4, y * .5) * 1.6 + (cell(x, y) > .86 ? 1.6 : 0));   // dark earth, red bark toward the path
const bricks = (x, y) => 2.8 + (Math.floor(y) % 2 ? .8 : 0) + ((Math.floor(x) + (Math.floor(y) >> 1) * 2) % 5 === 0 ? -.9 : 0);
function flue(p, x0, x1, top, foot) { p.box(x0, top, x1, foot, BRICK, bricks); p.box(x0 - 1, top - 1, x1 + 1, top + 1, WALK, 4.6); }
function planter(p, x0, x1, y) { p.box(x0, y, x1, y + 3, TRIM, 4.4); for (let x = x0; x < x1; x += 2) { p.box(x, y - 2 - (x >> 1 & 1), x + 2, y, LEAF, 4.4); p.put(x, y - 3 - (x >> 1 & 1), x % 3 ? TULIP : BLOOM, 6); } }
function rock(p, R, x, y, a, b, m) {                 // rough and angular: a dark seat, a broad face, a paler top where the sky lands
  const between = ranged(R), ring = Array.from({length: 7}, (_, i) => [Math.cos(i * .9) * between(.8, 1.1), Math.sin(i * .9) * between(.8, 1.1)]), at = (k, dx, dy) => ring.map(([u, v]) => [x + dx + u * a * k, y + dy + v * b * k]);
  p.ell(x + .5, y + b * .5, a + .8, b * .7, DARK, 1.4); p.poly(at(1, 0, 0), m, 3.2); p.poly(at(.66, -a * .14, -b * .3), m, 5.4);
}
function vent(p, x0, x1, y, q, inset) { p.box(x0, y, x1, y + 6, TRIM, q); for (let x = x0 + inset; x <= x1 - inset; x += 2) p.box(x, y + 1, x + 1, y + 5, DARK, 3); }
function craftsman(p, m, g, d) {                          // white gables, a porch with a railing
  flue(p, 43, 49, 188, 206); p.poly([[49, 192], [129, 191], [156, 217], [98, 223], [20, 222]], ROOF, shingle(3)); p.box(49, 191, 129, 192, ROOF, 5); p.box(26, 221, 102, 246, m, siding(4)); p.box(101, 217, 155, 245, m, siding(4.9)); gable(p, 128, 191, 30, 218, g, 4.6);
  sash(p, 124, 203, 8, 8, .8); sash(p, 109, 222, 7, 11, .7); row3(p, 128, 222, 8, 12, 2, 1); planter(p, 126, 149, 238); p.box(101, 243, 155, 246, WALK, 3);
  porch(p, 27, 88, 223, 246, m); sash(p, 35, 227, 13, 11, .9); door(p, 62, 226, 246, d); gable(p, 53, 202, 38, 221, g, 4.4); vent(p, 47, 59, 211, 5.6, 1); p.box(17, 220, 89, 223, TRIM, 6.2); rails(p, 28, 56, 246); rails(p, 77, 84, 246); for (const x of [27, 56, 80]) pillar(p, x, 223, 247); p.box(22, 246, 90, 248, WALK, 3);
}
function bungalow(p, ox, lit, m, g, d) {                  // a big front window, a small porch, one steep gable
  const X = x => x + ox; p.box(X(165), 212, X(246), 246, m, siding(4.9)); p.box(X(243), 210, X(262), 244, m, siding(5.2)); porch(p, X(214), X(244), 215, 245, m); roof(p, X(161), X(250), X(186), X(252), 191, 212); vent(p, X(184), X(195), 201, 5, 2); gable(p, X(253), 190, 14, 212, g, 4.8);
  row3(p, X(171), 221, 8, 12, 3, lit); planter(p, X(170), X(203), 237); if (d !== undefined) door(p, X(217), 222, 245, d); else sash(p, X(218), 222, 8, 11, .6); sash(p, X(234), 222, 8, 11, .7); sash(p, X(249), 218, 8, 10, .7); p.box(X(212), 214, X(246), 217, TRIM, 6); rails(p, X(232), X(242), 245); for (const x of [213, 230, 244]) pillar(p, X(x), 217, 246); p.box(X(165), 244, X(262), 246, WALK, 3);
}
function rambler(p) {                            // brick, a wide hip roof, the car tucked in the drive
  p.poly([[270, 217], [296, 206], [322, 206], [322, 218]], ROOF, shingle(3)); p.box(270, 217, 302, 219, TRIM, 5.4); p.box(275, 219, 301, 241, SAGE, siding(3)); p.box(300, 217, 406, 246, BRICK, bricks); flue(p, 394, 403, 192, 212); p.poly([[294, 218], [328, 197], [368, 196], [411, 218]], ROOF, (x, y) => shingle(3.3)(x, y) - (x - 350) * .01); p.box(328, 196, 368, 197, ROOF, 5); p.box(294, 217, 411, 219, TRIM, 6); for (let x = 296; x < 410; x += 4) p.box(x, 219, x + 2, 220, TRIM, 3.6);
  // from the photo: one long band under the eave, dark-framed windows and then a smooth cream panel, all resting on the same sill, with brick below. (Cream only goes up to 6: it is the last colour that fits)
  p.box(303, 220, 341, 235, WOOD, 2.6); for (const x of [305, 316]) { pane(p, x, 222, x + 9, 234, 3, 1.1); p.box(x, 222, x + 9, 223, WOOD, 1); } p.box(327, 220, 340, 234, CREAM, (x, y) => y < 222 ? 3.4 : y < 223 ? 4.8 : (y - 222) % 4 === 3 ? 5 : 5.9); p.box(302, 235, 342, 236, BRICK, 5.4); p.box(302, 236, 342, 237, BRICK, 1);
  p.box(341, 221, 353, 246, BRICK, 1.2); door(p, 343, 224, 246, WOOD, brickWalk); row3(p, 359, 223, 10, 12, 3, .8, WOOD); planter(p, 357, 398, 239);
  p.box(277, 224, 297, 242, TRIM, 5); p.box(278, 225, 296, 242, BUTTER, (x, y) => 5.8 + groove(y, 4, 1.6)); for (let x = 279; x < 293; x += 4) pane(p, x, 226, x + 3, 229, 3, .5);
}
function garage(p, m) {                          // just a garage at the back of a lawn: dark boards, one little window
  p.box(408, 217, 418, 242, m, siding(1.6)); p.box(417, 217, 482, 242, m, siding(2.7)); roof(p, 406, 485, 413, 478, 204, 216); sash(p, 446, 223, 7, 7, .5); p.box(417, 240, 482, 242, WALK, 2.4);
  for (let x = 484; x < 516; x += 3) { p.box(x, 224, x + 2, 241, WOOD, 4.4); p.put(x, 223, WOOD, 6); } p.box(484, 227, 516, 228, WOOD, 5.6);
}
function creamHouse(p) {                         // turned side-on: gables and bay windows, but its door is round the corner
  p.box(534, 210, 676, 246, BUTTER, siding(5)); flue(p, 648, 655, 180, 200); roof(p, 556, 684, 572, 672, 188, 210); gable(p, 556, 186, 32, 212, BUTTER, 5); row3(p, 549, 201, 6, 8, 2, .8); row3(p, 541, 220, 8, 12, 3, 1);
  p.poly([[596, 219], [604, 211], [640, 211], [648, 219]], ROOF, shingle(3.6)); p.box(598, 219, 646, 246, BUTTER, siding(5.6)); p.box(595, 218, 649, 220, TRIM, 6); row3(p, 603, 223, 10, 13, 3, 1.1); planter(p, 601, 643, 239); row3(p, 657, 222, 7, 12, 2, .7); p.box(534, 243, 676, 246, WALK, 3);
}
function dutchColonial(p) {                      // down the block, 1920s to the bone: a gambrel roof like a barn's, cream clapboards, green shutters, a fanlight in the attic and a brick chimney at the end
  const cx = 460, edge = [[0, 175], [11, 182], [18, 199], [21, 202]], at = x => { const d = Math.abs(x + .5 - cx), k = Math.max(1, edge.findIndex(([u]) => u >= d)), [a, y0] = edge[k - 1], [b, y1] = edge[k]; return Math.round(lerp(y0, y1, (d - a) / (b - a))); };
  flue(p, 436, 442, 174, 224); p.poly([[cx, 175], [cx + 34, 175], [cx + 46, 182], [cx + 54, 202], [cx, 202]], ROOF, shingle(3.2)); p.box(cx, 174, cx + 34, 175, ROOF, 5); p.box(cx - 17, 200, cx + 20, 215, CREAM, siding(4.9));
  for (let x = cx - 21; x < cx + 21; x++) { const y = at(x), d = Math.abs(x + .5 - cx); if (d < 18) p.box(x, y, x + 1, 201, CREAM, siding(5)); if (d < 17) p.put(x, y + 2, CREAM, 2.6); } verge(p, cx, 21, at, 6.4, 5.4);
  p.box(cx - 19, 200, cx + 19, 203, ROOF, shingle(3.4)); p.box(cx - 19, 203, cx + 19, 204, TRIM, 6);                                                                             // the little skirt of roof between the floors
  p.box(cx - 4, 180, cx + 4, 184, TRIM, 6); p.box(cx - 2, 179, cx + 2, 180, TRIM, 6); pane(p, cx - 3, 181, cx + 3, 183, 3, .7); p.box(cx, 180, cx + 1, 183, TRIM, 5);
  for (const x of [cx - 11, cx + 5]) { for (const u of [x - 3, x + 7]) p.box(u, 187, u + 2, 196, GREEN, (a, b) => 3.6 + (b & 1)); plainWindow(p, x, 187, 6, 9, .9); p.box(x + 3, 187, x + 4, 191, TRIM, 4.4); }
}
function farHouse(p, x, y, w, s) { p.poly([[x, y], [x + w * .2, y - w * .24], [x + w * .82, y - w * .24], [x + w, y]], ROOF, shingle(1.8)); p.box(x + w * .06, y, x + w * .94, y + w * .3, SIDE, siding(s)); p.box(x + w * .22, y + 2, x + w * .34, y + w * .17, GLASS, 2.4); if (s > 3) LIGHTS.push([x + w * .22 | 0, y + 2, x + w * .34 | 0, y + w * .17 | 0, .8]); }

function whiteHouse(p, x, y) {                        // the one behind the garage, from a photo: a wide grey roof along the back, and a white front whose gable sits off to the left, one long slope and one short
  p.poly([[x + 1, y], [x + 45, y], [x + 46, y + 13], [x - 1, y + 13]], STREET, shingle(3.4)); p.box(x + 1, y - 1, x + 45, y, STREET, 5.4); p.box(x + 28, y + 13, x + 45, y + 30, WHITE, siding(3.4)); flue(p, x + 31, x + 34, y - 5, y + 5);
  p.poly([[x + 19, y + 1], [x + 30, y + 11], [x + 30, y + 34], [x + 1, y + 34], [x + 1, y + 17]], WHITE, (a, b) => b < y + 17 ? shake(4.4)(a, b) : siding(6)(a, b));                                                             // the face
  for (const [a, b, c, d] of [[19, 0, -1, 17], [19, 0, 32, 12]]) { p.line(x + a, y + b - 1, x + c, y + d - 1, ROOF, 2); p.line(x + a, y + b, x + c, y + d, WHITE, 7, 2); p.line(x + a, y + b + 2, x + c, y + d + 2, WHITE, 2.4); }   // roof edge, white boards, the shadow under them
  p.box(x + 14, y + 7, x + 24, y + 14, TRIM, 6); pane(p, x + 15, y + 8, x + 18, y + 13, 3, .9); pane(p, x + 20, y + 8, x + 23, y + 13, 3, .9);                                      // a pair of windows under the peak
  p.box(x + 1, y + 17, x + 30, y + 19, TRIM, 7); p.box(x + 1, y + 19, x + 30, y + 20, SLATE, 3); for (let a = x + 3; a < x + 30; a += 4) p.box(a, y + 19, a + 2, y + 20, TRIM, 4.4);   // shingles upstairs, boards downstairs, and a broad band with little blocks between the floors
  sash(p, x + 5, y + 22, 4, 6, .8); sash(p, x + 12, y + 22, 4, 6, 1);                                                                                                          // downstairs windows
  p.poly([[x + 30, y + 19], [x + 32, y + 21], [x + 21, y + 28], [x + 18, y + 28]], STREET, 4.4); p.line(x + 30, y + 21, x + 19, y + 28, WHITE, 7); p.box(x + 21, y + 24, x + 25, y + 32, DARK, 3);   // the little roof over the way in, and the door
  blobs(p, [[x - 1, y + 27, 4, 5, LEAF], [x + 37, y + 18, 9, 7, HEDGE], [x + 44, y + 22, 9, 6, FIR], [x + 31, y + 25, 7, 5, HEDGE], [x + 2, y + 33, 8, 4, SAGE], [x + 14, y + 35, 9, 4, HEDGE]], 1300, 3);   // trees in front of it
}

// everybody on this street drives something with a bit of character
// each is measured in lengths and heights of itself, from its back wheels' shadow: car.box(.1, .5, .2, .3, ...) is a box a tenth of the way along and half way up. dash: a few pixels to the right, whatever the size
const chassis = (p, L, h) => {
  const X = q => q * L, Y = q => -q * h, P = pts => pts.map(([q, r]) => [X(q), Y(r)]);
  return {X, Y, box: (a, b, c, d, ...how) => p.box(X(a), Y(b), X(c), Y(d), ...how), line: (a, b, c, d, ...how) => p.line(X(a), Y(b), X(c), Y(d), ...how), dash: (a, b, dots, d, ...how) => p.line(X(a), Y(b), X(a) + dots, Y(d), ...how),
    poly: (pts, ...how) => p.poly(P(pts), ...how), ell: (a, b, ...how) => p.ell(X(a), Y(b), ...how), put: (a, b, ...how) => p.put(X(a), Y(b), ...how), wheel: (a, b, ...how) => wheel(p, X(a), Y(b), ...how)};
};
function wheel(p, cx, cy, r, hub = SLATE, spokes = 5) { p.ell(cx, cy, r + .7, r + .7, DARK, .6, 0, .2); p.ell(cx, cy, r * .66, r * .66, hub, 5, 0, .5); if (spokes) for (let k = 0; k < spokes; k++) { const a = k * TURN / spokes - .9; p.put(cx + Math.cos(a) * r * .46, cy + Math.sin(a) * r * .46, DARK, 2); } p.put(cx, cy, hub, 7); }
const paint = (Y, mid = 4.2) => (a, b) => mid + (b < Y(.62) ? 1.6 : 0) - Math.max(0, b - Y(.5)) * .16;
function truck(p, L, m) {                      // a Ford Ranger: four doors, raked windshield, a short bed with high sides, black wheels
  const h = L * .36, car = chassis(p, L, h), {X, Y} = car;
  car.poly([[.004, .3], [.002, .54], [.02, .62], [.06, .66], [.2, .72], [.33, .97], [.37, 1], [.55, 1], [.595, .97], [.61, .78], [.985, .78], [1, .74], [1, .34], [.96, .24], [.04, .24]], m, (a, b) => 4 + (b < Y(.95) ? 2 : b < Y(.68) ? 1.3 : 0) - Math.max(0, b - Y(.52)) * .13);
  car.poly([[.235, .73], [.34, .93], [.415, .94], [.415, .73]], DARK, 3); car.poly([[.435, .73], [.435, .94], [.545, .94], [.575, .9], [.585, .73]], DARK, 3); for (const q of [.32, .47]) car.dash(q, .76, 4, .91, SLATE, 3.4, 2);   // windows
  for (const [q, top] of [[.235, .7], [.425, .72], [.612, .78]]) car.line(q, top, q, .3, m, 1.4); for (const q of [.36, .535]) car.dash(q, .63, 3, .63, DARK, 2);   // doors, and the gap to the bed
  car.line(.62, .8, .985, .8, DARK, 2.4); car.box(.225, .8, .262, .71, DARK, 2.6); car.box(.175, .63, .215, .58, DARK, 2);   // bed rail, mirror, fender vent
  car.poly([[.0, .5], [.028, .5], [.04, .32], [.0, .28]], DARK, 2); car.poly([[.006, .53], [.02, .61], [.085, .64], [.075, .55]], LAMP, 6.6); car.put(.075, .48, CLAY, 6.6);                       // grille, headlight, marker
  car.box(.865, .7, .93, .64, TAIL, 5.4); car.box(.955, .69, 1, .46, TAIL, 4.8); car.box(.97, .6, 1, .54, TAIL, 7); car.box(.95, .33, 1.012, .24, DARK, 2.4); car.box(.03, .27, .95, .2, DARK, 1.2); car.box(.265, .2, .63, .14, DARK, 3.4);   // the red FX4 badge, tail light, bumper, sills, side step
  for (const q of [.165, .79]) { p.ell(X(q) + .5, Y(.27) + .5, h * .275, h * .28, DARK, 3, 0, .2); car.ell(q, .24, h * .24, h * .24, DARK, .4, 0, .1); car.wheel(q, .17, h * .195, DARK, 0); for (let k = 0; k < 6; k++) p.put(X(q) + Math.cos(k * 1.05) * h * .1, Y(.17) + Math.sin(k * 1.05) * h * .1, SLATE, 3.4); car.put(q, .17, SLATE, 5); }
}
function wagon(p, L, m, kayak) {               // the official car of the Pacific Northwest
  const h = L * .3, car = chassis(p, L, h), {Y} = car; car.poly([[0, .24], [.006, .5], [.04, .58], [.21, .66], [.34, .95], [.43, 1.01], [.8, 1], [.9, .93], [.965, .66], [.995, .55], [1, .26], [.97, .14], [.03, .14]], m, paint(Y)); car.poly([[.245, .67], [.355, .9], [.46, .93], [.46, .67]], DARK, 3); car.poly([[.48, .67], [.48, .93], [.66, .93], [.66, .67]], DARK, 3); car.poly([[.68, .67], [.68, .93], [.8, .92], [.86, .86], [.92, .68]], DARK, 3); for (const q of [.34, .54, .74]) car.dash(q, .71, 3, .88, SLATE, 3.4);
  for (const q of [.47, .67]) car.line(q, .64, q, .24, m, 1.6); for (const q of [.41, .61]) car.dash(q, .57, 2, .57, m, 1); car.box(.02, .26, .985, .12, DARK, 2.2); car.line(.38, 1.09, .86, 1.07, DARK, 3); for (const q of [.42, .62, .82]) car.put(q, 1.05, DARK, 3); car.poly([[.01, .46], [.03, .57], [.09, .59], [.08, .48]], LAMP, 6.4); car.poly([[.955, .64], [.99, .57], [.995, .44], [.96, .46]], TAIL, 4.6);
  if (kayak) { car.poly([[.2, 1.24], [.3, 1.13], [.92, 1.13], [1.02, 1.26], [.92, 1.33], [.3, 1.33]], DAFF, (a, b) => 5.4 - (b - Y(1.24)) * .7); car.box(.55, 1.35, .68, 1.28, DARK, 2); } for (const q of [.18, .815]) car.wheel(q, .14, h * .235);
}
function bus(p, L, m) {                        // an old camper, surfboard up top
  const h = L * .47, car = chassis(p, L, h), {X, Y} = car, shape = [[.03, .16], [0, .3], [.005, .5], [.05, .84], [.1, .95], [.17, 1], [.92, 1], [.975, .94], [1, .8], [1, .22], [.97, .14]]; car.poly(shape, WHITE, (a, b) => 5.2 + (b < Y(.93) ? 1.4 : 0)); car.poly([[.03, .16], [0, .3], [.005, .5], [.02, .56], [1, .56], [1, .22], [.97, .14]], m, (a, b) => 5.4 - (b - Y(.5)) * .16); car.line(.02, .565, 1, .565, WHITE, 7);
  car.poly([[.06, .62], [.09, .86], [.2, .88], [.2, .62]], DARK, 3); for (const q of [.24, .43, .62, .81]) { car.box(q, .88, q + .155, .62, DARK, 3); p.line(X(q) + 2, Y(.65), X(q) + 5, Y(.84), SLATE, 3.4); car.box(q, .88, q + .045, .62, CLAY, 5); } car.line(.215, .92, .215, .2, m, 1.6); car.line(.605, .92, .605, .2, m, 1.6); car.line(.17, .47, .2, .47, WHITE, 6); car.line(.55, .47, .59, .47, WHITE, 6); car.ell(.035, .42, 1.7, 1.9, LAMP, 6.6); car.box(.98, .5, 1, .38, TAIL, 5); car.box(-.01, .22, 1, .15, WHITE, 5);
  for (const q of [.35, .75]) p.box(X(q), Y(1.08), X(q) + 1, Y(1), DARK, 3); car.poly([[.14, 1.12], [.26, 1.08], [.9, 1.08], [1, 1.13], [.88, 1.2], [.26, 1.2]], TULIP, 5.4); car.line(.2, 1.14, .95, 1.14, WHITE, 7); for (const q of [.17, .81]) car.wheel(q, .12, h * .155, WHITE, 0);
}
function mini(p, L, m, stripes) {
  const h = L * .37, car = chassis(p, L, h), {Y} = car; car.poly([[0, .24], [0, .48], [.03, .6], [.21, .66], [.31, .94], [.37, 1], [.87, .99], [.945, .92], [.985, .62], [1, .5], [.995, .22], [.97, .14], [.03, .14]], m, paint(Y)); car.poly([[.28, .9], [.37, 1], [.87, .99], [.95, .91], [.93, .88], [.32, .88]], WHITE, 6.4); car.poly([[.235, .68], [.325, .87], [.92, .87], [.96, .68]], DARK, 2.8); for (const q of [.33, .62]) car.dash(q, .71, 3, .84, SLATE, 3.4, 2);
  car.line(.565, .87, .565, .24, m, 1.4); car.line(.49, .55, .53, .55, WHITE, 6); if (stripes) { car.line(.05, .64, .19, .69, WHITE, 7); car.line(.27, .36, .72, .36, WHITE, 6); } car.ell(.06, .5, 2.1, 2.1, WHITE, 6); car.put(.06, .5, LAMP, 7); car.box(.96, .56, .995, .38, TAIL, 6); car.box(.01, .22, .99, .12, DARK, 2); for (const q of [.18, .82]) { car.ell(q, .18, h * .27, h * .27, DARK, 2.4, 0, .2); car.wheel(q, .14, h * .21, WHITE); }
}
function beetle(p, L, m) {
  const h = L * .4, car = chassis(p, L, h), {Y} = car; car.poly([[.1, .16], [.08, .5], [.17, .62], [.27, .68], [.35, .92], [.45, 1.01], [.56, 1.01], [.7, .92], [.86, .66], [.93, .42], [.92, .16]], m, paint(Y)); for (const q of [.17, .82]) car.ell(q, .27, h * .37, h * .3, m, 4.4, 0, 1); car.poly([[.31, .69], [.38, .88], [.45, .93], [.5, .93], [.5, .69]], DARK, 3); car.poly([[.52, .69], [.52, .93], [.6, .92], [.71, .8], [.75, .69]], DARK, 3); car.line(.36, .72, .42, .88, SLATE, 3.4); car.line(.51, .66, .51, .24, m, 1.6); car.box(.3, .2, .68, .13, DARK, 3); car.ell(.06, .42, 1.8, 1.9, LAMP, 6.4); car.put(.96, .36, TAIL, 6); car.box(-.01, .24, .06, .18, WHITE, 6); for (const q of [.17, .82]) car.wheel(q, .14, h * .2, WHITE, 0);
}
function iceCream(p, L) {                      // hear the jingle, run for your shoes
  const h = L * .43, car = chassis(p, L, h), {X, Y} = car; car.poly([[0, .2], [0, .44], [.09, .5], [.17, .8], [.22, .84], [.22, 1], [.98, 1], [1, .96], [1, .2], [.97, .14], [.03, .14]], WHITE, (a, b) => 5.4 + (b < Y(.94) ? 1.2 : 0)); car.box(0, .4, 1, .24, BLOOM, 4.4); car.line(0, .42, 1, .42, SLATE, 6); car.poly([[.105, .52], [.18, .77], [.27, .77], [.27, .52]], DARK, 3); car.line(.15, .56, .2, .73, SLATE, 4); car.line(.285, .8, .285, .18, WHITE, 3);
  car.box(.42, .82, .8, .5, DARK, 2.4); car.box(.42, .86, .8, .83, LAMP, 6); for (let k = 0; k < 9; k++) car.poly([[.4 + k * .047, .96], [.4 + k * .047 + .047, .96], [.4 + k * .047 + .04, .8], [.4 + k * .047 - .012, .8]], k % 2 ? WHITE : TAIL, 6); car.box(.4, .5, .82, .46, WHITE, 7); for (const [q, m] of [[.68, TULIP], [.74, DAFF]]) car.ell(q, .55, 1.2, 1.2, m, 6);
  p.poly([[X(.6) - 3.4, Y(1.1)], [X(.6) + 3.4, Y(1.1)], [X(.6) + .6, Y(.99)], [X(.6) - .6, Y(.99)]], BUTTER, 5); car.ell(.6, 1.17, 3.8, 3.2, BLOOM, 5.4); p.ell(X(.6) - .5, Y(1.27), 2.6, 2.2, WHITE, 6); car.ell(.6, 1.34, 1, 1, TAIL, 5.4); car.ell(.02, .36, 1.4, 1.6, LAMP, 6.8); car.box(.985, .36, 1, .27, TAIL, 5); car.box(-.005, .2, 1, .13, DARK, 2.4); for (const q of [.17, .8]) car.wheel(q, .1, h * .15, WHITE);
}
function odyssey(p, L) {                       // a white 2016 Odyssey: the zigzag window line, silver wheels, a rail for the sliding door
  const h = L * .345, car = chassis(p, L, h), {X, Y} = car;
  car.poly([[0, .28], [.004, .48], [.04, .59], [.17, .69], [.32, .95], [.4, 1.01], [.52, 1.03], [.84, 1.02], [.925, .97], [.955, .86], [.985, .62], [1, .5], [.995, .22], [.965, .14], [.03, .14], [.004, .2]], WHITE, (a, b) => b < Y(.92) ? 7 : b < Y(.5) ? 6.2 : 5.4 - (b - Y(.5)) * .16);
  const dusk = (a, b) => 3.4 + (Y(.66) - b) * .16; car.poly([[.205, .69], [.33, .91], [.4, .94], [.4, .67]], DARK, dusk); car.poly([[.415, .67], [.415, .945], [.63, .95], [.63, .66]], DARK, dusk); car.poly([[.645, .66], [.645, .95], [.83, .94], [.895, .9], [.925, .62], [.76, .58], [.715, .66]], DARK, dusk);   // the window line steps down at the back
  for (const [q, w] of [[.3, 2], [.49, 3], [.77, 2]]) for (let k = 0; k < w; k++) p.line(X(q) + k, Y(.72), X(q) + k + h * .14, Y(.89), SLATE, 3); car.box(.63, .95, .645, .66, DARK, 1); car.box(.4, .95, .415, .66, DARK, 1);
  for (const q of [.4, .64]) car.line(q, .63, q, .21, WHITE, 2.4); car.line(.655, .53, .94, .53, WHITE, 1.8); car.line(.07, .42, .95, .44, WHITE, 3.6); car.line(.25, .24, .73, .24, WHITE, 3); for (const q of [.34, .435]) car.dash(q, .54, 3, .54, WHITE, 1.6);
  car.box(.215, .76, .25, .67, WHITE, 5); car.line(.215, .67, .245, .67, WHITE, 2); car.box(.02, .17, .975, .1, DARK, 2); car.box(.002, .4, .03, .31, DARK, 2.4); car.line(.002, .42, .035, .42, SLATE, 6); car.put(.05, .27, LAMP, 5);
  car.poly([[.012, .47], [.025, .56], [.12, .63], [.115, .52]], SLATE, 6.4); car.poly([[.03, .5], [.04, .55], [.085, .57], [.08, .51]], LAMP, 6.6); car.poly([[.945, .74], [.972, .74], [.993, .52], [.955, .5]], TAIL, 4.4);
  for (const q of [.17, .805]) { const cx = X(q), cy = Y(.15), r = h * .205; p.ell(cx, cy, r + .9, r + .9, DARK, .4, 0, .2); p.ell(cx, cy, r * .74, r * .74, SLATE, 5, 0, .5); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - .94; p.put(cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5, DARK, 3); } p.put(cx, cy, SLATE, 7); }
}
function classicFord(p, L) {                   // a late seventies F-150: one long bed, red over cream over red, white roof, chrome, and whitewall tyres
  const h = L * .36, car = chassis(p, L, h), {X, Y} = car, red = (a, b) => 3.6 + (b < Y(.67) ? 1.2 : 0) - Math.max(0, b - Y(.45)) * .1;
  car.poly([[0, .3], [0, .64], [.02, .69], [.29, .73], [.355, .96], [.545, .96], [.565, .72], [.99, .72], [1, .69], [1, .3], [.97, .23], [.03, .23]], TAIL, red); car.poly([[.35, .95], [.365, 1.02], [.54, 1.02], [.555, .95]], WHITE, 6.6);
  car.box(.005, .6, .998, .41, WHITE, 6); car.line(.01, .62, .99, .62, SLATE, 7); car.line(.01, .41, .99, .41, SLATE, 6);                                   // the cream band between two strips of chrome
  car.poly([[.31, .74], [.367, .94], [.392, .94], [.392, .74]], DARK, 3); car.poly([[.408, .74], [.408, .94], [.532, .94], [.545, .74]], DARK, 3); car.dash(.45, .77, 4, .92, SLATE, 3.4, 2);
  car.line(.4, .72, .4, .27, TAIL, 1.4); car.line(.567, .72, .567, .27, DARK, 2); car.box(.5, .68, .535, .65, SLATE, 7); car.box(.29, .84, .32, .72, SLATE, 7);              // door, handle, big square mirror
  car.box(-.002, .64, .022, .5, LAMP, 7); car.box(0, .48, .03, .43, CLAY, 6.6); car.box(-.03, .4, .05, .28, SLATE, 7); car.box(-.03, .32, .05, .28, SLATE, 4); car.box(.965, .36, 1.02, .27, SLATE, 6); car.box(.975, .62, 1.002, .44, TAIL, 7);
  car.box(.04, .25, .96, .2, DARK, 1.4);
  for (const q of [.175, .775]) { p.poly(Array.from({length: 13}, (_, i) => [X(q) + Math.cos(i * TURN / 24) * h * .3, Y(.23) - Math.sin(i * TURN / 24) * h * .33]), TAIL, 4.4); car.ell(q, .24, h * .24, h * .24, DARK, .4, 0, .1); for (const [r, m, k] of [[.215, DARK, .8], [.165, WHITE, 7], [.105, DARK, 2], [.08, SLATE, 6]]) car.ell(q, .19, h * r, h * r, m, k, 0, .2); car.put(q, .19, WHITE, 7); }
}
const portrait = (w, h, draw) => drawing(w + 10, h, 4, h - 3, draw);
const FLEET = [{x: 12, y: 304, w: 56, h: 22, art: portrait(56, 30, p => beetle(p, 56, SAGE))}, {x: 85, y: 305, w: 73, h: 24, turned: true, art: portrait(76, 36, p => wagon(p, 73, BLUE, true))}, {x: 494, y: 304, w: 62, h: 31, turned: true, art: portrait(62, 42, p => bus(p, 62, SLATE))}, {x: 598, y: 304, w: 54, h: 20, art: portrait(54, 28, p => mini(p, 54, BUTTER))}];
let backdrop;                                       // what the hill looked like before anything stood on it: it throws no shadows
{ // the far side of the hill: trees and hedges in rows, hazier the further off, and back fences where there is a gap between two houses
  const R = seeded(12), G = seeded(90), ridge = x => { const gap = smooth(296, 322, x) * (1 - smooth(418, 446, x)); return 194 + gap * 7 - noise(x * .05, 3) * 5 * (1 - gap * .7) - noise(x * .21, 8) * 4 * (1 - gap * .6); };
  for (let x = SOW; x < SOW + SOWN; x++) for (let y = ridge(x); y < 262; y++) mid.put(x, y, SAGE, 1 + noise(x * .3, y * .3) * 1.4 + (y - ridge(x) < 1.5 ? 1.4 : 0));
  for (const [down, m, s, size] of [[6, SAGE, 2.2, 3.4], [12, HEDGE, 2.8, 4.6], [20, SAGE, 2.4, 5.4], [29, HEDGE, 3.4, 6]]) for (let x = SOW; x < SOW + SOWN; x += 6 + G() * 5) blob(mid, x, ridge(x) + down + G() * 3, size + 3 + G() * 3, size * (.8 + G() * .3), x + 1500 | 0, G() < .25 ? LEAF : m, s);
  grid(SOW, SOW + SOWN, 226, 250, (x, y) => mid.put(x, y, WOOD, y < 228 ? 6 : 4.2 + cell(x >> 2, 77) * 1.4 - (mod(x, 4) === 0 ? 1.8 : 0) - (y - 228) * .05 - (y === 232 ? .8 : 0)));
  backdrop = mid.d.slice();
  for (const [x, y, w, s] of [[560, 199, 42, 3.6], [640, 202, 38, 2.8]]) farHouse(mid, x, y, w, s);
  // the next street's houses, their roofs just showing over the first row
  const beyond = (cx, peak, half, eave, long, m, lit) => {
    mid.poly([[cx, peak], [cx + long, peak], [cx + long + half * .8, eave], [cx, eave]], STREET, shingle(2.6)); mid.box(cx, peak - 1, cx + long, peak, STREET, 4.6); { const board = siding(m === WHITE ? 3.8 : 4.6); mid.box(cx - half + 3, eave - 1, cx + long + half * .8 - 2, eave + 22, m, (x, y) => board(x, y) - ((y - eave) % 3 === 0 ? 1.3 : 0)); for (const x of [cx - half + 2, cx + half - 3]) mid.box(x, eave, x + 1, eave + 22, TRIM, 5); }   // clapboards with a shadow under every third, and white corner boards
    gable(mid, cx, peak - 1, half, eave, m, m === WHITE ? 4 : 5);                       // plain little windows, so there is plenty of wall between them
    if (half > 12) plainWindow(mid, cx - 2, peak + 6, 4, 5, lit); plainWindow(mid, cx - 7, eave + 5, 4, 7, lit); plainWindow(mid, cx + 3, eave + 5, 4, 7, lit * .8); blobs(mid, [[cx - half + 2, eave + 21, 6, 4, HEDGE], [cx - 1, eave + 23, 9, 4, LEAF], [cx + half, eave + 21, 7, 5, HEDGE]], cx + 1700, 3);
  };
  for (const h of [[416, 194, 10, 203, 12, BUTTER, .7], [690, 190, 14, 202, 30, BLUE, .8]]) beyond(...h);
  for (const [x0, x1, y] of [[184, 224, 185], [84, 118, 186], [612, 650, 184]]) { mid.poly([[x0 + 5, y], [x1 - 5, y], [x1 + 4, y + 12], [x0 - 4, y + 12]], STREET, shingle(2.2)); mid.box(x0 + 5, y - 1, x1 - 5, y, STREET, 4.2); flue(mid, x1 - 12, x1 - 8, y - 4, y + 4); }   // only the tops of these
  for (let i = 0; i < 64; i++) { const x = SOW + R() * SOWN, h = 8 + R() * 13; if (x > 306 && x < 436) continue; const fir = R() < .6; if (x > 142 && x < 188) continue; fir ? conifer(mid, x, 203, h * 1.2, i, FIR, .5) : blob(mid, x, 199, h * .55, h * .42, i, HEDGE, 1.6); }
  for (const [x, h] of [[193, 22], [221, 28], [245, 34], [261, 36], [-60, 34], [588, 30], [606, 38], [690, 30]]) conifer(mid, x, 205, h, x + 400, FIR, .5);
  whiteHouse(mid, 267, 185);
  flue(mid, -25, -20, 174, 188); mid.box(-26, 178, -19, 179, BRICK, 5); mid.box(-24, 171, -21, 173, CLAY, 5);
  { const cx = -32, peak = 184, eave = 200, half = 15, at = slope(cx, half, peak, eave);                                                    // at the far left, half behind the big evergreen: cedar shingles from top to bottom, white trim, down to the ground
    behind(mid, cx, 30, 14, peak, eave); front(mid, cx, half - 2, peak, eave, 246, CEDAR, shake(4.6)); mid.box(cx + half - 2, eave, cx + 20, 230, CEDAR, shake(3.4));
    mid.box(cx - half + 2, eave, cx - half + 4, 246, TRIM, 6); mid.box(cx - half + 2, 204, cx + half - 2, 206, TRIM, 6); mid.box(cx - half + 2, 206, cx + half - 2, 207, CEDAR, 1.4); verge(mid, cx, half, at, 6.4, 5.6); for (let x = cx - half; x < cx + half; x++) mid.put(x, at(x) + 2, CEDAR, 1.4);
    for (const [x, y, w, h, q] of [[cx - 2, 193, 5, 7, .8], [cx - 8, 210, 6, 10, .9], [cx, 210, 6, 10, .7]]) { plainWindow(mid, x, y, w, h, q); mid.box(x - 2, y + h + 1, x + w + 2, y + h + 2, TRIM, 7); mid.box(x + (w >> 1), y, x + (w >> 1) + 1, y + (h >> 1), TRIM, 4.6); }
    for (const [x, y, h] of [[cx - 6, 193, 7], [cx + 5, 193, 7], [cx - 12, 210, 10], [cx + 8, 210, 10]]) { mid.box(x, y, x + 2, y + h, GREEN, (a, b) => 4 + (b & 1) * 1.2); mid.box(x, y - 1, x + 2, y, GREEN, 6); }                                // shutters
    for (const [x0, x1, y] of [[cx - 4, cx + 5, 202], [cx - 10, cx + 8, 222]]) { mid.box(x0, y, x1, y + 1, WOOD, 4.4); for (let x = x0; x < x1; x++) { mid.put(x, y - 1, LEAF, 4 + (x & 1)); if (mod(x, 3) === 0) mid.put(x, y - 2, x & 1 ? TULIP : BLOOM, 6); } }   // window boxes
    for (let x = cx - half + 4; x < cx + half - 2; x += 3) mid.put(x, 207, TRIM, 4.4); for (const d of [-1, 1]) brace(mid, cx + d * 10, x => at(x) + 2, 3, 5); mid.box(cx, 185, cx + 1, 190, TRIM, 6); mid.box(cx - 2, 188, cx + 3, 189, TRIM, 5.4);   // little blocks under the band, brackets, and a cross-tie at the peak
    ivy(77, 90, cx - half + 3, 236, 5, 3, 32); }                                                                     // ivy up the corner
  blobs(mid, [[150, 200, 9, 7, HEDGE], [184, 197, 10, 7, SAGE]], 1900, 2.2);                        // a small Tudor in the gap between the first two houses: steep gable, dark timbers over cream stucco, and its garden
  { const cx = 167, peak = 180, eave = 201, half = 14, beam = (a, b, c, d) => mid.line(a, b, c, d, WOOD, 2); mid.box(180, 174, 186, 192, BRICK, bricks); mid.box(179, 173, 187, 175, WALK, 4.6); for (const x of [181, 184]) { mid.box(x, 170, x + 2, 173, CLAY, 5); mid.put(x, 170, CLAY, 7); } mid.box(179, 178, 187, 179, BRICK, 5.4);
    behind(mid, cx, 18, 12, peak + 1, eave); front(mid, cx, half - 1, peak, eave, 222, CREAM, (x, y) => 5 + noise(x * .5, y * .5) * .8);
    beam(155, 202, 179, 202); beam(155, 203, 179, 203); beam(160, 191, 174, 191); beam(167, 183, 167, 191); for (const x of [159, 175]) beam(x, 197, x, 201); beam(161, 201, 163, 192); beam(173, 201, 171, 192); for (const x of [157, 163, 170]) beam(x, 204, x, 220);
    verge(mid, cx, half, slope(cx, half, peak, eave), 5, 4, WOOD); mid.box(cx, 176, cx + 1, 180, WOOD, 4.6); mid.box(cx - 1, 188, cx + 2, 189, WOOD, 3); for (let x = 156; x < 179; x++) if (mod(x, 4) === 0) mid.put(x, 204, WOOD, 4.4);          // a finial, and carved ends under the big beam
    ivy(78, 70, 157, 218, 6, 4, 22);
    mid.box(163, 192, 172, 200, WOOD, 2); for (const x of [164, 168]) { pane(mid, x, 193, x + 3, 199, 3, .9); mid.box(x, 195, x + 3, 196, TRIM, 4.6); } mid.box(163, 200, 172, 201, LEAF, 5); for (const x of [163, 166, 168, 171]) mid.put(x, 200, TULIP, 6); mid.box(163, 201, 172, 202, WOOD, 4.6); }   // two little casements and a flower box
  blobs(mid, [[153, 213, 7, 6, HEDGE], [161, 216, 8, 5, LEAF], [156, 221, 9, 6, HEDGE]], 1950, 3); { const R = seeded(31); scatter(R, 16, 157, 213, 8, 5, (x, y) => mid.put(x, y, BLOOM, 5 + R() * 2)); }
}
const WIRES = [[-96, 168], [53, 176], [202, 166], [381, 159], [445, 169], [566, 165], [668, 169]];   // where the power line hangs from
{ // telephone poles
  for (const [x, t] of [[53, 171], [202, 161], [372, 167], [381, 154], [445, 164], [-96, 163], [566, 160], [668, 164]]) { mid.box(x, t, x + 1.4, 205, WOOD, 1.4); mid.box(x - 4, t + 5, x + 5, t + 6, WOOD, 1.4); if (cell(x, 2) > .4) mid.box(x + 2, t + 9, x + 4, t + 14, DARK, 2); }
  const wire = (x0, y0, x1, y1, sag = 5) => { along(x0, y0, x1, y1, Math.max(x1 - x0, Math.abs(y1 - y0)), (x, y, q) => mid.put(Math.round(x), y + arch(q) * sag, DARK, 2)); }; WIRES.reduce((a, b) => (wire(...a, ...b), b)); wire(372, 172, 445, 175); wire(372, 172, 381, 159, 2);   // the short pole's own lines: on to the next, and up to its tall neighbour
}
conifer(mid, 139, 207, 61, 5, FIR, .66); { const R = seeded(8); for (let i = 0; i < 900; i++) { const t = Math.pow(R(), .7), y = 147 + t * 56, w = 4 + 15 * Math.pow(t, .7); mid.put(139 + (R() - .5) * 2 * w, y, FIR, 1 + R() * 2.4); } }   // the great dark tree
dutchColonial(mid); garage(mid, NAVY); craftsman(mid, SAGE, CEDAR, BRICK); bungalow(mid, 0, 1, BUTTER, CLAY, NAVY); rambler(mid); creamHouse(mid); bungalow(mid, 520, 1, SAGE, SIDE);
{ // the edge of the photo: one big old evergreen with a ragged outline, and shrubs crowding its feet
  const R = seeded(29), cx = -3, base = 236, h = 88; blobs(mid, [[-52, 226, 15, 15, HEDGE], [-34, 232, 13, 12, SAGE], [-46, 238, 14, 8, FIR]], 700, 2.4);
  mid.tube(cx, base, cx + 1, base - h + 6, 2.4, .8, WOOD, 2); for (let y = 3; y < h - 9; y += 3.4) { const t = y / h; for (const d of R() < .5 ? [-1, 1] : [1, -1]) {
    const len = (3 + Math.pow(t, .75) * 27) * (.5 + R() * .62), y0 = base - h + y, drop = len * (.16 + R() * .2); mid.tube(cx, y0, cx + d * len, y0 + drop, 2 + t, 1.1, FIR, 2.2 - d * .7);
    for (let q = .25; q <= 1; q += 3 / (len + 3)) mid.ell(cx + d * len * q, y0 + drop * q + 1.6 + R() * 2, 2.6 + R() * 1.8, 1.8 + R() * 1.3, FIR, 2.1 - d * .8 + R() * 1.2, .55); } }
  mid.line(cx + .5, base - h - 4, cx + .5, base - h + 6, FIR, 2.4); blob(mid, -16, 238, 13, 9, 731, HEDGE, 2.8); blob(mid, 6, 240, 11, 7, 733, LEAF, 2.2);
}
for (const [x, h, f] of [[500, 86, .62], [486, 50, .6]]) conifer(mid, x, x > 400 ? 214 : 226, h, x + 77, FIR, f); blob(mid, 499, 158, 19, 20, 5, FIR, 1.5); blob(mid, 494, 178, 21, 12, 6, FIR, 1.4); blobs(mid, [[488, 217, 13, 6, HEDGE], [507, 217, 14, 7, SAGE], [524, 217, 12, 7, HEDGE]], 1200, 3);   // the big one, and shrubs at its feet
{ // yards, the wall, the pavement and the street
  const lawn = (y0, y1, s) => strip(y0, y1, GRASS, (x, y) => s + noise(x * .12, y * .3) * 2.4 + (cell(x, y) - .5) * 1.4 - 1);
  for (let x = X0; x < X0 + WORLD; x++) { const t = 243 + noise(x * .07, 40) * 2.4; for (let y = t; y < 271; y++) mid.put(x, y, GRASS, 2.2 + noise(x * .1, y * .22) * 2.6 + (cell(x, y) - .5) * 1.3 - (y > 266 ? 1 : 0)); }
  strip(270, 276, WALK, (x, y) => 1.4 + (y === 270 ? 1.8 : 0) + noise(x * .3, y) * .8 - ((x + (y & 2) * 3) % 9 === 0 ? .8 : 0)); strip(276, 284, WALK, (x, y) => 3 + noise(x * .1, y * .4) * .9 - ((x + (y - 276) * .6 | 0) % 24 === 0 ? 1.6 : 0)); lawn(284, 297, 2.6);
  strip(296, 345, STREET, (x, y) => { const u = x + (y - 296) * .55 + 2000, row = y < 312 ? 0 : 1, slab = u % 74 < 1 || y === 312; return y < 298 ? 4.6 : 3.1 + (y - 296) * .02 + (cell(Math.floor(u / 74), row + 40) - .5) * 1.1 + noise(x * .05, y * .14) * 1.3 + (cell(x, y) - .5) * .5 - (slab ? 1.7 : 0); });   // concrete slabs, each its own shade, joints running true
  mid.poly([[280, 243], [298, 243], [312, 297], [222, 297]], WALK, (x, y) => 2.7 + noise(x * .1, y * .2) * 1.2 - (Math.abs(x - 289 + (y - 243) * .42) < 1.6 ? 1.2 : 0)); for (const c of [66, 221]) { mid.poly([[c - 7, 248], [c + 7, 248], [c + 9, 276], [c - 9, 276]], WALK, (x, y) => 3.4 + groove(y, 5, 1.2)); steps(mid, c - 7, c + 7, 244); } lawn(346, 372, 2.6); mid.poly([[73, 346], [113, 346], [118, 358], [62, 358]], WALK, (x, y) => 3.8 + noise(x * .1, y * .3));  strip(345, 347, WALK, (x, y) => y === 345 ? 4 : 2.4);
  for (let y = 246; y < 277; y++) { const c = brickWalk(y), w = 4.5 + (y - 246) / 15; for (let x = c - w; x < c + w; x++) mid.put(x, y, WALK, Math.abs(x - c) > w - 1.2 ? 2.4 : 4 + noise(x * .2, y * .5) - (y % 7 === 0 ? 1 : 0)); }   // the brick house's curving walk
  mid.poly([[407, 243], [411, 243], [446, 276], [440, 276]], WALK, 5); mid.poly([[411, 243], [413, 244], [450, 276], [446, 276]], WALK, 2);   // the low wall beside the garage lawn
  mid.box(236, 256, 237, 270, DARK, 3); pane(mid, 235, 252, 238, 256, 4, 1.2); mid.box(234, 251, 239, 252, DARK, 3);
  const R = seeded(31); blobs(mid, [[156, 236, 14, 13], [136, 240, 9, 8], [98, 246, 12, 8], [170, 249, 8, 5], [238, 243, 10, 7], [309, 237, 9, 10], [230, 268, 8, 7], [331, 245, 9, 6], [366, 248, 11, 5], [12, 246, 16, 12], [130, 258, 11, 9], [474, 245, 12, 5], [500, 250, 16, 7], [-30, 246, 15, 9], [-150, 246, 13, 8], [-190, 243, 14, 10], [560, 247, 12, 8], [640, 246, 14, 9], [700, 248, 14, 9]], 900); for (let i = 0; i < 26; i++) blob(mid, SOW + R() * SOWN, 266 + R() * 4, 5 + R() * 6, 2.4 + R() * 2, i, HEDGE, 2);
}
strip(357, 378, WALK, (x, y) => (y === 357 ? 5.4 : 3.8) + noise(x * .1, y * .4 + 9) * .9 - ((x + (y - 357) * .6 + 2000 | 0) % 28 === 0 ? 1.7 : 0));
const PROPS = [], standing = draw => {                // things a dog can run behind: painted into the garden, and remembered so they can go back on top
  const p = new Sprite(WORLD, TALL, -X0, 0), dots = []; draw(p); p.d.forEach((v, i) => { if (v) { near.d[i] = v; dots.push([i % WORLD + X0, i / WORLD | 0, v]); } }); PROPS.push(dots);
};
{ // our own front garden, left to right: urn, patio, angel, heather, magnolia, birdbath, lamp, the curving path
  const R = seeded(4), P = near, stone = (x, y, a, b, m = WALK, q = 5) => { P.ell(x, y + 1, a, b, DARK, 1); P.ell(x, y, a, b, m, q, .12); };
  const pathC = y => 456 + Math.pow(Math.max(0, 414 - y) / 44, 1.5) * 22;
  for (let x = X0; x < X0 + WORLD; x++) { const t = 370 + noise(x * .05, 60) * 3; for (let y = t; y < TALL; y++) { const green = clamp(smooth(118, 100, x) + smooth(500, 524, x)); if (bay(x, y) < green) P.put(x, y, HEDGE, 2 + noise(x * .22, y * .25) * 3); else soil(P, x, y); } }
  for (let i = 0; i < 40; i++) { const x = R() < .55 ? SOW + R() * 320 : 540 + R() * 190; blob(P, x, 384 + R() * 32, 9 + R() * 14, 6 + R() * 7, i + 50, HEDGE, 2.4); }
  for (let y = 392; y < TALL; y++) for (let x = 112; x < 222; x++) { const out = Math.abs(x - patioX(y)) - patioHalf(y); if (out > (noise(x * .25, y * .4) - .5) * 5) continue; const far = Math.hypot((x - 168) * .62, y - 366); wornBrick(P, x, y, Math.atan2((x - 168) * .62, y - 366) * 42 + 200, far); }   // the brick patio, laid in curves
  for (const [x, y] of [[136, 402], [178, 404]]) { P.ell(x, y, 6, 2.2, TRIM, 5); for (let i = -5; i <= 5; i += 2) P.line(x + i, y - 1, x + i, y - 10 + Math.abs(i) * .5, TRIM, 5); P.line(x - 5, y - 8, x, y - 11, TRIM, 6); P.line(x, y - 11, x + 5, y - 8, TRIM, 6); for (const k of [-4, 4]) P.line(x + k, y, x + k, y + 9, TRIM, 4); } P.ell(157, 401, 12, 4, TRIM, 6, 0, .4); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26); P.put(157 + Math.cos(a) * q * 10, 401 + Math.sin(a) * q * 3, TRIM, 2.4); } P.line(157, 405, 157, 414, TRIM, 4, 1); P.ell(157, 415, 5, 1.6, TRIM, 4);
  tuft(P, R, 136, 386, 13, 17, BUTTER, .7); tuft(P, R, 172, 385, 13, 16, BUTTER, .7); tuft(P, R, 190, 383, 11, 12, BUTTER, .7); grid(164, 202, 370, 390, (x, y) => { if (P.is(x, y, BUTTER)) soil(P, x, y); }); japaneseMaple(P, 184, 389); tuft(P, R, 128, 394, 15, 15, LEAF, 1.1); tuft(P, R, 165, 395, 17, 13, SAGE, 1.2);
  P.poly([[143, 364], [161, 364], [157, 372], [147, 372]], CLAY, 5.4); P.box(141, 362, 163, 365, CLAY, (x) => 6.4 - (x - 141) * .08); P.box(149, 372, 155, 380, CLAY, 4); P.poly([[148, 380], [156, 380], [160, 389], [144, 389]], CLAY, 4.6); P.box(143, 389, 161, 391, CLAY, 3.6);   // the urn
  for (const [x, y, a, b, m] of [[232, 382, 15, 9, LILAC], [262, 383, 17, 10, BLOOM], [282, 387, 11, 7, LILAC]]) { blob(P, x, y, a, b, x, HEDGE, 2.4); for (let i = 0; i < a * b * 1.1; i++) { const q = Math.sqrt(R()), k = R() * 6.28, u = x + Math.cos(k) * q * a, v = y + Math.sin(k) * q * b - 1; if (P.is(u, v, HEDGE)) P.put(u, v, m, 3 + R() * 4); } }   // heather
  for (const [x, y, a, b] of [[216, 393, 5, 2.6], [248, 394, 5, 2.4], [294, 386, 6, 4], [306, 390, 4, 2.4], [204, 392, 4, 2.4]]) stone(x, y, a, b, SIDE, 5.6);
  blob(P, 318, 380, 18, 9, 71, HEDGE, 3.4); blob(P, 344, 379, 15, 11, 72, HEDGE, 3); blob(P, 372, 377, 20, 12, 73, FIR, 2.6); blob(P, 392, 380, 16, 10, 74, FIR, 2.2); blob(P, 418, 378, 10, 7, 75, LEAF, 3); for (let i = 0; i < 26; i++) { const x = 304 + R() * 50, y = 373 + R() * 12; if (P.is(x, y, HEDGE)) { P.put(x, y, BLOOM, 6); P.put(x + 1, y, BLOOM, 4); } }
  for (const [x, i] of [[262, 0], [278, 1], [296, 2], [314, 3], [333, 4], [355, 5], [371, 6], [388, 7], [405, 8], [422, 9]]) stone(x, 406 + (i % 3) * 1.8, 5 + cell(i, 4) * 1.6, 2.8, i % 3 === 1 ? SIDE : WALK, 5);   // stepping stones
  standing(P => { const x = 410; P.ell(x, 403, 7, 2, WALK, 3); P.tube(x, 402, x, 391, 3, 2, WALK, 4.6); P.ell(x, 388.5, 14, 4, WALK, 5.4); P.ell(x, 387, 12, 2.6, SLATE, 6); for (let i = 0; i < 9; i++) P.put(x - 9 + i * 2.2, 386 + (i * 5 % 3), WHITE, 6); });   // birdbath
  for (let y = 371; y < TALL; y++) { const c = pathC(y), w = 15 + (y - 371) * .06; for (let x = c - w - 2; x < c + w + 2; x++) { const e = Math.abs(x - c); if (e > w) P.put(x, y, CLAY, 5.6 - (y % 3 === 0 ? 2.4 : 0)); else P.put(x, y, WALK, y < 376 ? 6 - (y === 375 ? 3 : 0) : 3.4 + cell(Math.floor((x - c + 40 + (Math.floor(y / 4) & 1) * 3) / 6), y >> 2) * 2.4 - (y % 4 === 0 || Math.floor(x - c + 40 + (Math.floor(y / 4) & 1) * 3) % 6 === 0 ? 1.8 : 0)); } }
  tuft(P, R, 446, 388, 13, 13, BUTTER, .7); for (let i = 0; i < 70; i++) { const y = 380 + R() * 34, x = pathC(y) + 19 + R() * 11; P.ell(x, y, 1.4 + R() * 2, 1.2 + R() * 1.2, [SIDE, WALK, SLATE][i % 3], 4 + R() * 2); }
  blob(P, 534, 384, 25, 15, 81, SAGE, 3.4); scatter(R, 300, 534, 383, 25, 15, (x, y) => { if (P.is(x, y, SAGE)) { P.put(x, y, LILAC, 4 + R() * 3); P.put(x, y - 1, LILAC, 6); } }); blob(P, 520, 408, 18, 8, 82, HEDGE, 3.2); blob(P, 556, 404, 16, 9, 83, HEDGE, 2.8);
  { const x = 431; P.box(x, 361, x + 2, 398, DARK, (a) => 4 - (a - x) * 2); P.box(x - 4, 366, x + 6, 367, DARK, 4); P.box(x - 3, 351, x + 5, 361, LAMP, 6.6); P.box(x - 3, 351, x - 2, 361, DARK, 4); P.box(x + 4, 351, x + 5, 361, DARK, 3); P.box(x, 351, x + 1, 354, DARK, 4); P.box(x - 4, 349, x + 6, 351, DARK, 5); P.box(x - 2, 347, x + 4, 349, DARK, 5); P.box(x, 345, x + 2, 347, DARK, 5); P.box(x - 2, 360, x + 4, 362, DARK, 3); P.box(x - 2, 396, x + 4, 399, DARK, 3); }   // the lamp post
  standing(P => { const x = 212, y = 377; for (const k of [-1, 1]) { P.ell(x + k * 6.5, y + 11, 4, 6, WHITE, 3.8); for (let i = 0; i < 4; i++) P.tube(x + k * (4 + i * 1.7), y + 10, x + k * (4.6 + i * 2), y + 20 - i * 2, 1.2, .7, WHITE, 2.6 + (i & 1) * 1.8); } P.poly([[x - 3, y + 5], [x + 3, y + 5], [x + 5.5, y + 30], [x - 5.5, y + 30]], WHITE, (a) => 4.6 - (a - x) * .3 + Math.sin(a * 1.6) * .7); P.box(x - 1, y + 3, x + 2, y + 7, WHITE, 3.4); P.ell(x + 1, y + 1.4, 3.1, 3.5, WHITE, 5.6); P.ell(x + .6, y, 3.4, 2.2, WHITE, 4); P.tube(x - 3, y + 8, x + 1, y + 10, 1.3, 1.2, WHITE, 6); P.tube(x + 3, y + 8, x, y + 11, 1.3, 1.2, WHITE, 5); for (const k of [-.4, 2]) P.put(x + k, y + 2, WHITE, 2); P.box(x - 7, y + 30, x + 7, y + 33, WALK, 4); });   // the stone angel
}
const flower = (p, x, y, m, h) => { for (let i = 0; i < h; i++) p.put(x, y - i, LEAF, 3); p.put(x - 1, y - 1, LEAF, 4); p.put(x, y - h, m, 3.4); p.put(x + 1, y - h, m, 2.4); p.put(x, y - h - 1, m, 4.6); p.put(x + 1, y - h - 1, m, 3.4); };
{ // spring: flowering bushes, tulips along the path, daffodils in the grass
  const R = seeded(77), dots = (p, cx, cy, rx, ry, n, m) => { scatter(R, n, cx, cy, rx, ry, (x, y) => { const v = 3 + R() * 4; if (!p.at(x, y)) return; p.put(x, y, m, v); p.put(x + 1, y, m, v - 1); if (R() < .5) p.put(x, y - 1, m, v + 1); }); };
  for (const [x, y, a, b, m] of [[156, 234, 14, 12, TULIP], [98, 245, 11, 7, LILAC], [136, 239, 8, 7, BLOOM], [238, 241, 9, 6, LILAC], [331, 243, 9, 6, LILAC], [366, 247, 10, 4, BLOOM], [12, 243, 15, 10, BLOOM], [130, 257, 10, 8, DAFF], [474, 244, 11, 4, LILAC], [500, 249, 15, 6, BLOOM], [-30, 245, 14, 8, LILAC], [-150, 245, 12, 7, TULIP], [560, 246, 11, 7, TULIP], [640, 245, 13, 8, LILAC]]) dots(mid, x, y, a, b, a * b * .42, m);
  mid.tube(-3, 229, 10, 235, 2.1, 1.7, WOOD, 3.4); mid.tube(10, 235, 31, 237, 1.7, 1, WOOD, 4); mid.line(-2, 230, 10, 236, WOOD, 1.6); { const R = seeded(44); for (let x = -4; x < 34; x++) for (let k = 0; k < 3; k++) if (R() < .7) mid.put(x, 233 + clamp((x + 3) / 13) * 3 - R() * 5, FIR, 1.6 + R() * 2.6); }   // one stout low limb of the big evergreen, for a swing

  for (let x = SOW; x < SOW + SOWN; x += 7 + R() * 9) { if ([-2, 0, 3].some(k => mid.is(x + k, 262, WALK) || mid.is(x + k, 268, WALK))) continue; { const fy = 270 - Math.pow(R(), 1.5) * 19, fx = x + (R() - .5) * 9; if ([-2, 0, 3].every(k => mid.is(fx + k, fy, GRASS) || mid.is(fx + k, fy, HEDGE))) flower(mid, fx, fy, [TULIP, DAFF, BLOOM, TULIP][Math.floor(R() * 3.99)], 2 + (R() * 2 | 0)); } }
  for (let i = 0; i < 150; i++) { const x = SOW + R() * SOWN, y = 250 + R() * 14; if (mid.is(x, y, GRASS)) { mid.put(x, y, R() < .6 ? DAFF : WHITE, 6); mid.put(x, y + 1, LEAF, 4); } } for (let i = 0; i < 110; i++) { const x = SOW + R() * SOWN, y = R() < .5 ? 286 + R() * 9 : 347 + R() * 9; if (mid.is(x, y, GRASS)) mid.put(x, y, R() < .5 ? WHITE : DAFF, 6); }
  for (let i = 0; i < 85; i++) { const x = SOW + R() * SOWN, y = 377 + R() * 42; if ((x > 118 && x < 226) || (x > 402 && x < 505) || (x > 226 && x < 402 && y > 398) || near.is(x, y, LILAC)) continue; const m = [TULIP, TULIP, DAFF, LILAC, BLOOM][Math.floor((noise(x * .05, 9) * .45 + R() * .55) * 4.99)], h = 5 + R() * 4; for (let k = 0; k < h; k++) near.put(x, y - k, LEAF, 3); near.put(x - 1, y - 2, LEAF, 5); near.put(x + 1, y - 3, LEAF, 4); near.ell(x + .5, y - h - 1, 1.5, 1.7, m, 3); }
  for (let i = 0; i < 34; i++) near.put(143 + R() * 19, 358 + R() * 5, LEAF, 3 + R() * 3); for (let i = 0; i < 22; i++) near.ell(142 + R() * 21, 356 + R() * 5, 1.6, 1.5, [TULIP, DAFF, BLOOM, LILAC][i & 3], 5);   // the urn, overflowing
}
{ // the yard stands above the pavement: plants spilling over the lip, the shadow it throws on the pavement below, and a few low shrubs; the path goes out between them
  const edge = x => 372 + noise(x * .05, 60) * 1.6, top = 477, gate = x => Math.abs(x - top) < 15.5 || Math.abs(x - 78) < 35;   // where the path and the driveway go out
  for (let x = X0; x < X0 + WORLD; x++) if (!gate(x)) for (let y = 366; y < edge(x); y++) mid.put(x, y, WALK, 2.8 - (y - 366) * .55 + noise(x * .1, y * .4) * .4);
  const rim = drawing(WORLD, TALL, -X0, 0, p => {
    for (const [x, y, a, b, m] of [[140, 375, 13, 8, FIR], [160, 375, 12, 8, HEDGE], [226, 376, 14, 7, HEDGE], [290, 375, 14, 7, SAGE], [346, 374, 17, 8, HEDGE], [412, 375, 13, 7, HEDGE], [430, 374, 11, 7, FIR], [445, 374, 9, 7, HEDGE], [452, 378, 4, 4, FIR], [560, 375, 13, 7, HEDGE]]) blob(p, x, y, a, b, x + 500, m, m === FIR ? 2.6 : 3.1);
    for (let x = 124, k = 0; x < 560; k++) { const a = 7 + cell(k, 36) * 6, b = 3 + cell(k, 37) * 2; x += a * .8; if (Math.abs(x - top) > 16 + a * 1.2 && (x < 480 || x > 548)) blob(p, x, edge(x) + b * .8, a, b, k + 900, [HEDGE, FIR, HEDGE, LEAF, FIR][k % 5], 3.2); x += a * (cell(k, 38) < .3 ? 1.5 : .6); }   // low mounds spilling over the lip, with a gap here and there
  });
  const behind = [WOOD, HEDGE, FIR, LEAF, SAGE]; for (let x = 100; x < 562; x++) { let y = 360; while (y < 380 && !rim.at(x, y) && !near.at(x, y)) y++; for (const [up, q] of [[1, .3], [2, 1]]) if (y > 365 && !gate(x)) mid.put(x, y - up, WALK, q); }   // darkest right under the lip, following its outline
  rim.d.forEach((v, i) => { const was = near.d[i], m = was - 1 >> 3; if (v && (!was || behind.includes(m) || m === CLAY && i % WORLD + X0 > 330)) near.d[i] = v; });   // clay is bark on the right, but the urn on the left
}
{ // right of the path: open bark under the little flowering tree, a white iron bench, and the low cobble wall beside the trunk that holds up the bed
  const R = seeded(61), between = ranged(R);
  grid(498, 622, 362, 412, (x, y) => { if (near.is(x, y, LILAC) || near.is(x, y, SAGE)) near.put(x, y, HEDGE, 2.4 + noise(x * .3, y * .3) * 2); });
  for (let x = 493; x < 622; x++) for (let y = Math.ceil(371 + noise(x * .05, 60) * 1.6); y < (x < 541 ? 414 : 430); y++) if (!near.is(x, y, WALK) && !near.is(x, y, SIDE) && !near.is(x, y, SLATE) && (x < 548 || y > 376 + (noise(x * .16, 77) - .3) * 9)) soil(near, x, y, 1);
  // along the pavement behind the tree: thick shrubs, all the way along the raised bed
  blobs(near, [[503, 375, 8, 5, FIR], [514, 374, 12, 7, HEDGE], [529, 373, 13, 8, FIR], [544, 374, 13, 8, HEDGE], [558, 373, 12, 8, LEAF], [570, 374, 11, 8, FIR], [584, 374, 13, 8, HEDGE], [599, 373, 13, 8, FIR], [614, 374, 13, 8, HEDGE], [538, 377, 11, 5, LEAF], [520, 377, 10, 4, HEDGE]], 800, 3.2);
  // the cobble wall, just right of the trunk and running the same way as the path: we see the face that looks at the path, and the bed is level with its top
  const line = y => 541 - (y - 389) * .42, deep = y => 5 + (y - 374) * .09;   // where its foot is, and how much of the face shows
  for (let y = 375; y < 417; y++) for (let x = Math.floor(line(y)) - 1; x < line(y) + deep(y) + 1; x++) near.put(x, y, x < line(y) ? DARK : WOOD, 1.2);
  for (let y = 376; y < 416; y += 2.7) for (let k = 0; k < 3; k++) { const a = between(1.4, 2.1); near.ell(line(y) + (k + .5) / 3 * deep(y) + between(-.4, .4), y + k % 2 * 1.3, a, a * .85, [STONE, WALK, SIDE, SAND, STONE, TRIM][R() * 6 | 0], 3.4 + k * .9 + between(-.4, .4)); }
  // beyond the wall: a little lawn with a sweeping, rounded edge, a border of bark all round it, and flowers in the bark
  const turf = (x, y) => {                           // how far inside the grass
    const a = x - line(y) - deep(y) - 7 - 5 * Math.sin((y - 384) * .13), b = Math.min(y - 386 - 2.5 * Math.sin((x - 560) * .075), 425 - y) * 1.6, r = 24; return (a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b)) + noise(x * .13, y * .13) * 1.4 - .7;
  };
  for (let y = 380; y < 430; y++) for (let x = 530; x < X0 + WORLD; x++) { const t = turf(x, y), crest = Math.hypot((x - 600) / 60, (y - 397) / 20); if (t > 0) near.put(x, y, GRASS, 3.9 - Math.min(crest, 1.6) * 1.1 + noise(x * .12, y * .3) * 1.8 + (cell(x, y) - .5) * 1.4 - (t < 1.5 ? 1.2 : 0)); else if (x > 622 && y > 383) soil(near, x, y, 1); }   // it swells a little in the middle
  const beds = []; for (let i = 0; i < 2600 && beds.length < 64; i++) { const x = Math.round(between(545, 688)), y = Math.round(between(385, 424)), t = turf(x, y); if (t < -1.5 && t > -13 && x > line(y) + deep(y) + 2 && beds.every(([u, v]) => Math.hypot(u - x, (v - y) * 1.5) > 4.4)) beds.push([x, y]); }
  beds.sort((a, b) => a[1] - b[1]).forEach(([x, y], k) => flower(near, x, y, [TULIP, DAFF, LILAC, WHITE, BLOOM][k * 3 % 5], k % 3 ? 2 : 3));
  for (let i = 0; i < 26; i++) { const x = between(552, 686), y = between(390, 421); if (turf(x, y) > 3) near.put(x, y, R() < .6 ? WHITE : DAFF, 6); }   // daisies
  const x = 512, y = 402, iron = (pts, q = 6.4) => pts.forEach(([a, b], i) => i && near.line(x + pts[i - 1][0], y + pts[i - 1][1], x + a, y + b, WHITE, q));   // the bench, from behind
  for (let u = -13; u <= 15; u++) near.put(x + u, y + 1, WOOD, .4);
  for (const d of [-1, 1]) {
    iron([[0, -11], [d * 3, -14], [d * 8, -14], [d * 11, -11], [d * 12, -6]]); for (const u of [3, 5.5, 8]) near.line(x + d * 5.5, y - 7, x + d * u + (u - 5.5) * d * .8, y - 12, WHITE, 5); iron([[d * 12, -8], [d * 14, -8], [d * 14, -5]], 5.4); iron([[d * 11, -5], [d * 12, -2], [d * 11, 0], [d * 13, 0]], 5.6);
  }
  near.line(x, y - 11, x, y - 6, WHITE, 5.4); near.line(x - 12, y - 6, x + 12, y - 6, WHITE, 7); near.line(x - 12, y - 5, x + 12, y - 5, WHITE, 4);
}
{ // the driveway, climbing gently from the pavement up to the house, cut into the raised yard between two low concrete walls. It is off to our left, so we see a little of the left wall's face, and of the right one only the top
  const left = y => 61 - (y - 372) * .42, right = y => 109 - (y - 372) * .16, face = y => 2 + 4 * smooth(370, 386, y) - 2.5 * smooth(405, 440, y);   // the two edges, coming in at a slant like the path; and how much of the left wall's face shows
  for (let y = 371; y < TALL; y++) { const a = left(y), b = right(y), f = face(y), foot = a + f, shade = 1 + f * .4; for (let x = Math.floor(a - 4); x < b + 4; x++) {
    const rough = noise(x * .3, y * .3) * .8 + (cell(x, y) - .5) * .5, q = (x + .5 - a) / f, joint = mod(y - q * f * 1.1, 15) < 1;   // q: from the top of the wall to its foot
    if (x < a) near.put(x, y, WALK, 5.6 + rough); else if (x < foot) near.put(x, y, q > 1 - 1.3 / f ? DARK : WALK, q > 1 - 1.3 / f ? 1 : 3.1 - q * 1.7 + rough * .7 - (joint ? 1 : 0));
    else if (x < b - 1) near.put(x, y, x < foot + shade ? STREET : WALK, x < foot + shade ? 1.8 + rough : 3.3 + smooth(376, 430, y) * 1.1 + rough - (Math.round(y - x * .1) % 17 === 0 ? 1.4 : 0)); else near.put(x, y, WALK, x < b ? 1.4 : 6 + rough * .6);
  } }
}
{ // next door, left of the driveway: steps up beside the wall, then beds behind a low wall: grasses, small conifers, a dark red mound, a golden one, and a row of tall evergreens by the house
  const R = seeded(83), between = ranged(R), wall = y => 57 - (y - 372) * .42, stair = y => wall(y) - 14;
  grid(X0, 58, 372, TALL, (x, y) => {
    if (x >= wall(y)) return;
    const k = y - 373, d = stair(y) - x, tread = [7, 5.8, 5.7, 5.6, 2.2];   // four even steps up from the pavement, a small landing, and three more to the left
    if (d < 0 && k >= 0 && y < 414) near.put(x, y, WALK, d > -1.2 ? 6.8 : k < 20 ? tread[k % 5] : k > 39 ? 2.4 : 5.2);
    else if (d >= 0 && y > 399 && y < 414) near.put(x, y, WALK, y === 413 ? 2.4 : y === 400 ? 6.8 : d < 15 ? tread[(d + 4 | 0) % 5] : 5.2); else if (y < 376) near.put(x, y, WALK, y < 373 ? 5.6 : 3.6 - (mod(x, 19) < 1 ? 1.4 : 0)); else soil(near, x, y, 0);
  });
  blobs(near, [[-46, 384, 13, 8, HEDGE], [-24, 382, 11, 6, SAGE], [-8, 383, 10, 6, HEDGE], [13, 384, 9, 5, LEAF], [-38, 402, 15, 9, HEDGE], [-16, 407, 12, 8, FIR]], 950, 3);
  for (const [x, y, h] of [[31, 385, 21], [-30, 386, 23], [-52, 388, 20]]) near.ell(x, y - h / 2, 3.8, h / 2, FIR, 2.8, .4);
  for (const [x, y, h] of [[20, 393, 13], [6, 395, 11], [-22, 397, 14]]) { tuft(near, R, x, y, 13, h, LEAF, .8); tuft(near, R, x, y, 6, h * .8, DAFF, .6); }
  blobs(near, [[17, 425, 9, 5, TULIP], [2, 424, 8, 5, DAFF], [-12, 424, 10, 6, HEDGE], [-34, 424, 16, 8, SAGE]], 970, 2.6);
  for (let y = 436; y < 465; y += 7) { const x = wall(y) - 6, h = 19; near.ell(x + .5, y - h / 2, 5, h / 2 + 1, FIR, 1); near.ell(x, y - h / 2, 4.4, h / 2, HEDGE, 3.4, .35); }
  for (const [x, y, k] of [[38, 383, 0], [33, 393, 1]]) blob(near, x, y, 5, 3.4, k + 990, [LEAF, SAGE][k], 3.4);   // green beside the steps
}
const rimLight = p => { const src = p.d.slice(), w = p.w; for (let y = 1; y < p.h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = src[i]; if (v && !src[i - w] && y < 262) { const s = (v - 1 & 7) + 2; p.d[i] = (v - 1 & ~7) + 1 + Math.min(7, s); } } }; rimLight(mid);
const NARROW = 18;                                  // a slimmer street: everything on our side moves up, and the sky gets the room
mid.d.copyWithin((345 - NARROW) * mid.w, 345 * mid.w);
const TREES = [grow(289, 354, -1.62, 27, 2.8, 6, 21, .62, .1, {leaf: 1}), grow(337, 398, -1.36, 25, 2.8, 6, 9, .56, .2, {bloom: 1, white: .86, lush: 1, pale: 1}), grow(0, 395, -1.5, 15, 2.8, 5, 12, .6, .1, {maple: 1, lush: 1.2}), grow(566, 292, -1.55, 23, 2.4, 6, 33, .56, .1, {leaf: 1}),
  grow(533, 397, -1.57, 14, 3.2, 0, 3, .5, .1, {bloom: 1, pink: 1, white: .28, lush: .8, pale: 1, limbs: [[-2.72, 15, 1.7, 4], [-2.3, 14, 1.8, 4], [-1.9, 13, 1.8, 4], [-1.57, 11, 1.6, 4], [-1.24, 13, 1.8, 4], [-.84, 14, 1.8, 4], [-.42, 15, 1.7, 4]]})];   // the last one: a low, even umbrella in pink and white flower. limbs: angle, length, thickness, how often it forks

