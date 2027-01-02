/* ---------- houses, from the 1920s and thereabouts: the parts, and a few whole ones ---------- */
const brickWalk = y => 348 + 46 * smooth(246, 276, y);   // the middle of the walk up to the brick house
const LIGHTS = [];                                   // every window there is: [x0, y0, x1, y1, how bright]
const pane = (p, x0, y0, x1, y1, q, lit) => { p.box(x0, y0, x1, y1, GLASS, q); if (lit) LIGHTS.push([x0, y0, x1, y1, lit]); };   // glass, and the light behind it
const siding = (s, dir = 0) => (x, y) => s + groove(y, 3, 1.1) + dir * x + noise(x * .2, y * .2) * .5, shingle = s => (x, y) => s + groove(y, 3, .7) + (cell(x >> 1, y / 3 | 0) - .5) * 1.1;
// each house is drawn at a place of its own; bungalow can be moved sideways (ox)
const shake = q => (x, y) => {                          // cedar shingles: narrow upright pieces with a dark gap between each and the next, staggered from row to row, not quite level along the bottom
  const row = Math.floor(y / 4), at = Math.floor(x) + (row & 1) * 2, k = Math.floor(at / 4), gap = cell(k, row + 281) > .8 ? 1 : 0, piece = mod(at, 4) < gap ? k - 1 : k, down = mod(Math.floor(y), 4);
  if (down === 3 && cell(piece, row + 320) > .12) return q - 1.7; if (mod(at, 4) === gap) return q - 1.6; return q + .7 + (cell(piece, row + 300) - .5) * 1.5 + (down === 0 ? .4 : 0);
};
function sash(p, x, y, w, h, lit = 0, frame = TRIM) { p.box(x - 2, y - 2, x + w + 2, y + h + 1, frame, frame === TRIM ? 5 : 2.6); p.box(x - 3, y + h + 1, x + w + 3, y + h + 2, frame, frame === TRIM ? 6 : 4.4); pane(p, x, y, x + w, y + h, (a, b) => 2 + (a - x + y + h - b) * .1, lit); const k = Math.round(h * .38); p.box(x, y + k, x + w, y + k + 1, TRIM, 4); for (let a = x + 2; a < x + w; a += 3) p.box(a, y, a + 1, y + k, TRIM, 3.6); }
function row3(p, x, y, w, h, n, lit, frame) { for (let i = 0; i < n; i++) sash(p, x + i * (w + 3), y, w, h, lit * (i === 1 ? 1 : .85), frame); }
const slope = (cx, half, peak, eave) => x => Math.round(peak + Math.abs(x + .5 - cx) / half * (eave - peak));   // how high a gable's edge is at x
const verge = (p, cx, half, at, light, dark, m = TRIM) => { for (let x = cx - half; x < cx + half; x++) { const y = at(x); p.box(x, y - 2, x + 1, y, ROOF, 3); p.box(x, y, x + 1, y + 2, m, x < cx ? light : dark); } };   // the boards along it, and the roof just above
const behind = (p, cx, long, out, peak, eave) => { p.poly([[cx, peak], [cx + long, peak], [cx + long + out, eave], [cx, eave]], ROOF, shingle(3)); p.box(cx, peak - 1, cx + long, peak, ROOF, 5); };   // the rest of the roof, going away to the right
const front = (p, cx, w, peak, eave, foot, m, shade) => p.poly([[cx, peak], [cx + w, eave], [cx + w, foot], [cx - w, foot], [cx - w, eave]], m, shade);
const ivy = (seed, n, x, foot, wide, taper, tall) => { const R = seeded(seed); for (let i = 0; i < n; i++) { const q = R(), y = foot - q * tall; SHEETS[0].put(x + R() * (wide - q * taper), y, R() < .3 ? LEAF : HEDGE, 3 + R() * 2.4); } };
const plainWindow = (p, x, y, w, h, lit) => { p.box(x - 1, y - 1, x + w + 1, y + h + 1, TRIM, 6); pane(p, x, y, x + w, y + h, 3, lit); p.box(x, y + (h >> 1), x + w, y + (h >> 1) + 1, TRIM, 5); };
// a knee brace: a post on the wall at x, an arm tight against the underside of the roof and sloping with it, and a strut between them. under: where that underside is. On one house they are all seen from the same side: they lean right on the left of the street, left on the right
const brace = (p, x, under, w, h) => { const d = x < 316 ? 1 : -1, foot = under(x) + h; for (let i = 0; i <= w; i++) { const top = under(x + d * i), strut = Math.round(lerp(foot, under(x + d * w), i / w)); for (let y = top; y <= Math.max(top, strut); y++) { const wood = !i || y === top || y === strut; p.put(x + d * i, y, wood ? TRIM : WOOD, wood ? y === strut && i ? 6 : 7 : 1.2); } p.put(x + d * i, Math.max(top, strut) + 1, WOOD, 2.2); } };
function gable(p, cx, peak, half, eaveY, m, q = 4) { const at = x => peak + Math.abs(x - cx) / half * (eaveY - peak); p.poly([[cx - half + 4, eaveY + 1], [cx, peak + 2], [cx + half - 4, eaveY + 1]], m, shake(q)); for (let x = cx - half; x <= cx + half; x++) { const y = at(x); p.box(x, y - 2, x + 1, y, ROOF, 3); p.box(x, y, x + 1, y + 2.6, TRIM, x < cx ? 6.4 : 5.4); p.put(x, y + 3, m, 1); } const under = x => Math.round(at(x) + 2.6); if (half > 11) { const big = half > 20, w = big ? 4 : 3, h = big ? 6 : 5, off = Math.round(half * (1 - (h + 3) / (eaveY - peak))); for (const x of big ? [cx - off, cx, cx + off] : [cx - off, cx + off]) brace(p, x, under, w, x === cx ? h + 1 : h); } if (half <= 20) p.box(cx, peak + 2, cx + 1, peak + 7, TRIM, 6.6); }
function roof(p, x0, x1, r0, r1, ridge, eaveY) { p.poly([[r0, ridge], [r1, ridge], [x1, eaveY], [x0, eaveY]], ROOF, shingle(3.2)); p.box(r0, ridge - 1, r1, ridge, ROOF, 5); p.box(x0, eaveY, x1, eaveY + 2, TRIM, 6); for (let x = x0 + 2; x < x1 - 1; x += 4) p.box(x, eaveY + 2, x + 2, eaveY + 4, TRIM, 3.6); }
function pillar(p, x, top, foot) { const pier = foot - 11; p.poly([[x - 1.6, top], [x + 1.6, top], [x + 2.8, pier], [x - 2.8, pier]], TRIM, (a) => 5.8 - (a - x) * .5); p.box(x - 3, top, x + 3, top + 1, TRIM, 6.6); p.box(x - 4, pier, x + 4, foot, TRIM, (a) => 4.8 - (a - x) * .25); p.box(x - 5, pier - 1, x + 5, pier + 1, TRIM, 6); }
function door(p, x, y, foot, m = WOOD, way = () => x + 4) { DOORS.push({x, y, foot, m, way, at: -99, visits: 0});   // way: the middle of its path, at any height
  p.box(x - 2, y - 2, x + 10, foot, TRIM, 5); p.box(x, y, x + 8, foot, m, (a) => 5 + groove(a - x, 3, 1.4)); pane(p, x + 1, y + 1, x + 7, y + 5, 3, .9); p.box(x + 3, y + 1, x + 4, y + 5, m, 4); p.put(x + 6, y + 10, DAFF, 6); pane(p, x + 11, y + 2, x + 13, y + 5, 4, 1.25); }
function porch(p, x0, x1, top, foot, m) { p.box(x0, top, x1, foot, m, (x, y) => 2.2 + groove(y, 3, .8) - Math.max(0, 5 - (y - top)) * .24); }
function rails(p, x0, x1, foot) { p.box(x0, foot - 8, x1, foot - 7, TRIM, 6.4); for (let x = x0; x < x1; x += 2) p.box(x, foot - 7, x + 1, foot - 1, TRIM, 5); p.box(x0, foot - 1, x1, foot, TRIM, 5); }
function steps(p, x0, x1, y) { for (let i = 0; i < 4; i++) p.box(x0 - i * .5, y + i * 2, x1 + i * .5, y + 2 + i * 2, WALK, (a, b) => Math.floor(b - y) % 2 ? 3 : 5.6); for (const x of [x0 - 5, x1 + 1]) { p.box(x, y - 1, x + 4, y + 8, WALK, 4); p.box(x - 1, y - 2, x + 5, y - 1, TRIM, 5); p.ell(x + 2, y - 4, 2.6, 2.4, LEAF, 4); p.put(x + 1, y - 5, TULIP, 6); p.put(x + 3, y - 4, TULIP, 6); } }
const bricks = (x, y) => 2.8 + (Math.floor(y) % 2 ? .8 : 0) + ((Math.floor(x) + (Math.floor(y) >> 1) * 2) % 5 === 0 ? -.9 : 0);
// one dot of old brick, every red, pink and grey. run: along the row; course: across the rows
const wornBrick = (p, x, y, run, course) => { const row = Math.floor(course / 3), k = run + (row & 1) * 3, tone = cell(Math.floor(k / 6), row + 50), joint = Math.floor(course) % 3 === 2 || Math.floor(k) % 6 === 0; p.put(x, y, joint ? BRICK : tone > .88 ? SIDE : tone > .55 ? CLAY : BRICK, joint ? 1.8 : tone > .88 ? 3 : tone > .55 ? 2.2 + tone * 2 : 4 + tone * 4); };
function flue(p, x0, x1, top, foot) { p.box(x0, top, x1, foot, BRICK, bricks); p.box(x0 - 1, top - 1, x1 + 1, top + 1, WALK, 4.6); }
function planter(p, x0, x1, y) { p.box(x0, y, x1, y + 3, TRIM, 4.4); for (let x = x0; x < x1; x += 2) { p.box(x, y - 2 - (x >> 1 & 1), x + 2, y, LEAF, 4.4); p.put(x, y - 3 - (x >> 1 & 1), x % 3 ? TULIP : BLOOM, 6); } }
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
const WISP = brush(`vec2 q = vec2(AT) - ceil(K.x) - K2.xy; if (dot(q, q) >= K.x * K.x || bay(P.x + int(K.z), P.y) >= K.y) discard; paint(C, 6. / 16.); placed(0);`);   // K.z: so that its dots stay put in the world. K2: where between two dots the middle is, across and down
// speed: how much of its way up it gets in a second. since, until: only what left the chimney between these two moments
function smokeFrom(x, y, t, L, {c = pack([186, 160, 172]), speed = .07, since = -Infinity, until = Infinity, row = y + 60} = {}) { const grain = mod(-dotAt(-L), 4); behindNearer(() => groundedAt(row + oy, () => stream(t, 13, speed, (q, i) => { const left = t - q / speed; if (left < since || left > until) return; const r = 1 + q * 6, a = Math.ceil(r); const u = x + q * q * 34 * (.7 + wind(x, t) * .6) + Math.sin(q * 7 + i) * 2, v = y + oy - q * 34; WISP(Math.floor(u) - L - a, Math.floor(v) - a, a * 2 + 2, a * 2 + 2, {c, k: [r, (1 - q) * .62, grain, 0], k2: [u - Math.floor(u), v - Math.floor(v), 0, 0]}); }))); }
// a brick church from the 1920s, from a photo: a flat front that steps up to a crown in the middle, all of its edges capped with white stone, three stone ornaments, and a big arched window. On its roof stands a cross of neon tubes, red after dark. x, y: the left end, and the top of the crown
const CHURCHWIDE = 43, ROOFCROSS = {high: 12};
function church(p, x, y) {
  const top = u => { const d = Math.abs(u - 21); return y + (d < 3 ? 0 : d < 6 ? 1 : d < 9 ? 2 : d < 14 ? 5 : 8); };
  for (let u = 0; u < CHURCHWIDE; u++) for (let v = top(u); v < y + 50; v++) { const r = cell(x + u >> 1, v + 40); p.put(x + u, v, r > .8 ? WOOD : r < .1 ? CLAY : BRICK, bricks(x + u, v) + (r > .8 ? 1.4 : 0) + .3); }   // brown brick, with ochre ones here and there
  for (let u = 0; u < CHURCHWIDE; u++) { const v = top(u); p.put(x + u, v, TRIM, 6.6); p.put(x + u, v + 1, BRICK, 1.2); for (let w = v; w < Math.max(top(u - 1), top(u + 1)) && u > 0 && u < CHURCHWIDE - 1; w++) p.put(x + u, w, TRIM, 5.4); }                                       // white stone on every edge
  for (const u of [4, 36]) { p.box(x + u, y + 7, x + u + 3, y + 13, TRIM, 5.4); p.put(x + u + 1, y + 6, TRIM, 6.6); p.box(x + u + 1, y + 8, x + u + 2, y + 12, TRIM, 3.4); }
  p.box(x + 18, y + 3, x + 25, y + 5, TRIM, 6); p.box(x + 20, y + 5, x + 23, y + 9, TRIM, 5.4); p.box(x + 21, y + 5, x + 22, y + 8, TRIM, 3.4);
  const arch = (half, from, m, q) => { for (let v = from; v < y + 34; v++) { const k = clamp((from + half - v) / half), w = Math.round(half * Math.sqrt(1 - k * k)); p.box(x + 21 - w, v, x + 22 + w, v + 1, m, q); } };
  arch(8, y + 11, TRIM, 6.4); arch(7, y + 12, TRIM, 3.4); pane(p, x + 15, y + 13, x + 28, y + 33, 2.6); LIGHTS.push([x + 15, y + 13, x + 28, y + 28, .8]); for (let v = y + 13; v < y + 20; v++) { const k = (y + 19 - v) / 6, w = Math.round(6 * Math.sqrt(Math.max(0, 1 - k * k))); for (const d of [-1, 1]) for (let u = w + 1; u < 7; u++) p.put(x + 21 + d * u, v, TRIM, u === w + 1 ? 5.4 : 3.4); }
  for (const u of [18, 24]) p.box(x + u, y + 14, x + u + 1, y + 33, TRIM, 5); p.box(x + 15, y + 18, x + 28, y + 19, TRIM, 5);   // stone between the panes
  for (const u of [4, 36]) { p.box(x + u - 1, y + 18, x + u + 3, y + 24, TRIM, 6); p.box(x + u, y + 19, x + u + 2, y + 23, DARK, 3); }
  p.box(x + 20, y - ROOFCROSS.high, x + 23, y, SLATE, 2.6); p.box(x + 17, y - 9, x + 26, y - 6, SLATE, 2.6); p.box(x + 21, y - ROOFCROSS.high + 1, x + 22, y - 1, TRIM, 5.6); p.box(x + 18, y - 8, x + 25, y - 7, TRIM, 5.6); p.box(x + 20, y - 1, x + 23, y, DARK, 2);   // by day the tubes are only pale glass in a grey frame
}
// in the rain it lights up the mist around it, and that is in front of the clouds: draw this once the fog is there
const neonTubes = (x, y, a) => { fill(x + 20, x + 23, y - ROOFCROSS.high, y - 1, NEONRED, a); fill(x + 17, x + 26, y - 9, y - 6, NEONRED, a); fill(x + 21, x + 22, y - ROOFCROSS.high + 1, y - 1, NEONCORE, a); fill(x + 18, x + 25, y - 8, y - 7, NEONCORE, a); };
const neonMist = (x, y, on) => { neonTubes(x, y, 9 * on * WEATHER.rain); sheen(x + 21.5, y - 7, 19, 18, NEONRED, 5 * on * WEATHER.rain); };
// the tubes, once they are on: a steady light, at any hour of the night. foot: the row the church stands in
const NEONRED = pack([255, 44, 40]), NEONCORE = pack([255, 168, 150]);
function neonCross(x, y, on, foot) {
  if (on < .05) return; const a = 16 * on;
  groundedAt(foot, () => {
    neonTubes(x, y, a);
    halo(x + 21.5, y - 7, 17, 16, NEONRED, 7 * on * (1 - WEATHER.rain), foot);
  });
}
