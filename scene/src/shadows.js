/* ---------- long evening shadows, fanning out from the spot where the sun is going down, and after dark from under the moon ---------- */
const DUSK = pack([34, 20, 52]), WARM = pack([255, 150, 84]); let shadeMap = null, moonMap = null, mark = null, stampNo = 0;
const moonX = () => Math.round(home + W * .055), source = () => NIGHT.level > .5 ? moonX() : SUN[0], gloom = () => Math.abs(1 - 2 * NIGHT.level);   // where the light comes from; between the two there are no shadows at all
const fan = (x, base) => clamp((x - source()) / (base - HORIZON), -2.2, 2.2);
const solid = (x, y) => { const v = mid.at(x, y); return v && v !== backdrop[mid.index(x, y)]; };   // a house or a tree, not the hillside
function shadowsFrom(sx) {                           // the houses and firs, laid down across the lawns, away from a light at sx
  const top = 244, deep = 40, stretch = .36, map = new Uint8Array(WORLD * deep);
  for (let j = 0; j < deep; j++) for (let i = 0; i < WORLD; i++) { const X = i + X0, y = top + j, bx = sx + (X - sx) * (top - HORIZON) / (y + 1 - HORIZON), up = top - 2 - (j + 1) / stretch; map[j * WORLD + i] = up > 120 && solid(bx, up) ? 5 : 1; } return Object.assign(map, {top, deep, sx});
}
function bakeShadows() { shadeMap = shadowsFrom(SUN[0]); }
function groundShade(L) {
  const night = NIGHT.level > .5; if (night && (!moonMap || moonMap.sx !== moonX())) moonMap = shadowsFrom(moonX()); const map = night ? moonMap : shadeMap, dark = Math.round(5 * gloom()), {top, deep} = map; for (let j = 0; j < deep; j++) { const Y = top + j + oy; if (Y < 0 || Y >= H) continue; for (let x = 0; x < W; x++) { const a = x + L - X0; if (a < 0 || a >= WORLD) continue; const v = mid.d[(top + j) * WORLD + a], m = v - 1 >> 3; if (!v || (m !== GRASS && m !== WALK && m !== HEDGE && m !== STREET && m !== TULIP && m !== DAFF && m !== BLOOM && m !== LILAC && m !== LEAF)) continue; const k = map[j * WORLD + a], i = Y * W + x; if (k > 1) buf[i] = blend(buf[i], DUSK, dark); else if (NIGHT.level < .5) buf[i] = blend(buf[i], WARM, 2); } }
}
const newShade = () => { if (!mark || mark.length !== W * H) mark = new Uint16Array(W * H); stampNo = stampNo % 65000 + 1; }, darken = (x, y, l) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (mark[i] === stampNo) return; mark[i] = stampNo; buf[i] = blend(buf[i], DUSK, l); };
const place = (p, x, y, d, base, L, k, l, lift = 0) => { throwShade(p, x, y, d, base, L, k, l); cast(p, x, y - lift, d); };   // somebody or something, and its shadow. lift: how high off the ground
function throwShade(p, X, Y, d, base, L, k = .42, l = 6) { // any drawing, tipped over onto the ground away from the sun
  newShade(); l = Math.round(l * gloom()); if (l < 1) return; const lean = fan(X + L, base) * k; for (let b = 0; b < p.h; b++) { const up = p.oy - b; if (up < 0) continue; const dy = up * k, dx = lean * up, near = l - (up > 16 ? 2 : up > 9 ? 1 : 0); for (let a = 0; a < p.w; a++) if (p.d[b * p.w + a]) { darken(X + d * (a - p.ox) + dx, Y + dy, near); darken(X + d * (a - p.ox) + dx + .5, Y + dy, near); } }
}
const parkedShade = (c, L, base, k) => throwShade(c.art, c.x - L + (c.turned ? c.w - 1 : 0), c.y - 1 + oy, c.turned ? -1 : 1, base, L, k);
function treeShade(T, base, rx, L) {                 // trunk, then a dappled pool where the leaves are
  newShade(); const X = T.x - L, Y = T.y + oy, f = fan(T.x, base); for (let i = 0; i < 12; i++) for (let j = -1; j < 2; j++) darken(X + j + f * i, Y + i, 6); const cy = Y + 22, cxx = X + f * 22; for (let y = -10; y <= 10; y++) for (let x = -rx; x <= rx; x++) { const e = Math.hypot(x / rx, y / 10); if (e < 1 && noise(x * .22 + T.x, y * .5) + (1 - e) * .5 > .56) darken(cxx + x + f * y, cy + y, 5); }
}
/* ---------- and the lights: windows and the lantern ---------- */
const shadeAt = (l, t) => { const a = t - (l.at ?? -99); return l[5] ? smooth(0, 1.1, a) + Math.sin(clamp((a - 1.1) / .4) * TURN / 2) * -.05 : 1 - smooth(0, .28, a); };   // how far down the shade is (porch lamps and door panes have none, they just go out): drawn slowly, a small bounce, and up again with a snap
function lamps(t, L) {                               // windows warm up one by one, and flicker like people live there
  const c = pack([255, 176, 84]); for (const l0 of LIGHTS) {
    const [x0, y0, x1, y1, p] = l0, tall = y1 - y0 > 4, down = tall ? shadeAt(l0, t) : 0, hem = y0 + down * (y1 - y0), id = x0 * 7 + y0; if (!l0.glass) windowPaint(l0); if (!l0.glass.length) continue;
    const on = l0[5] && !tall ? 0 : still.matches ? 1 : smooth(1 + cell(id, 1) * 9, 2.2 + cell(id, 1) * 9, t), l = Math.min(1.25, p) * on * (.92 + Math.sin(t * 1.7 + id) * .05 + (cell(id, t * 2 | 0) > .93 ? -.12 : 0)) * (1 - brownout(t) * .94); if (l < .05 && !down) continue;
    for (const [x, y, b] of l0.glass) if (y < hem) put(x - L, y + oy, ink(y >= hem - 1 ? WOOD : TRIM, y >= hem - 1 ? 4 : clamp(Math.round(5.2 + l * 1.4 - (y - y0) * .06 + b * .5), 0, 7))); else put(x - L, y + oy, ink(LAMP, clamp(Math.round(2.4 + l * 3.6 - (y - y0) * .16 + b), 0, 7)), clamp(l * 15, 0, 16) | 0);
    for (const [x, y, q, b] of l0.halo) { const a = q * l * (1 - down * .7) + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
    if (down) { const x = (x0 + x1 >> 1) - L, y = Math.round(hem) + oy; put(x, y, ink(WOOD, 5)); if (hem < y1 - 1) put(x, y + 1, ink(DAFF, 7)); }   // the pull ring
  }
}
function windowPaint(l) {                            // the glass you can actually see, and the glow around it
  const [x0, y0, x1, y1] = l; l.glass = []; l.halo = []; grid(x0, x1, y0, y1, (x, y) => { if (mid.is(x, y, GLASS)) l.glass.push([x, y, bay(x, y)]); });
  if (l.glass.length < (x1 - x0) * (y1 - y0) * .25) l.glass = [];   // mostly behind a bush
  grid(x0 - 9, x1 + 9, y0 - 7, y1 + 12, (x, y) => { const d = Math.hypot(Math.max(x0 - x, 0, x - x1 + 1) / 9, Math.max(y0 - y, 0, y - y1 + 1) / 11); if (d > 0 && d < 1) l.halo.push([x, y, (1 - d) * 3.4, bay(x, y) - .6]); });
}
let GLOW = null;
function lantern(t, L) {
  if (!GLOW) { GLOW = []; grid(392, 500, 322, 424, (x, y) => { const d = Math.hypot((x - 432) / 34, (y - 356) / 30), g = Math.hypot((x - 446) / 48, (y - 396) / 20), q = Math.max((1 - d) * 7, (1 - g) * 3), b = bay(x, y) - .6; if (q * 1.06 + b >= 1 && (x < 430 || x > 433 || y < 361)) GLOW.push([x, y, q, b]); }); }
  const c = pack([255, 196, 108]), l = 1 + Math.sin(t * 1.3) * .06; for (const [x, y, q, b] of GLOW) { const a = q * l + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
}

/* ---------- moonlight: a path of glitter on the water, and a silver edge on every roof and treetop, brightest right below it ---------- */
const SILVER = pack([214, 228, 255]); function moonOnWater(t, L, wtop) {
  const n = NIGHT.level; if (n < .1) return; const mx = moonX() - L; halo(mx, wtop + 12, 70, 20, SILVER, 4 * n, mx, 0);
  const sky = HORIZON + oy; for (let j0 = 0; j0 < 300; j0++) { const i = j0 >> 1, again = j0 & 1;   // every star again, upside down, trembling, and twinkling when it does; the brighter ones smear into a short streak
    const [x0, y, l] = twinkle(i, t), x = again ? mod(x0 + W * .37, W) : x0; if (l < 4) continue; const k = 2 + (again ? cell(i, 263) : 1 - y / sky) * (SEA - 7), long = l > 11 ? 4 : l > 7 ? 3 : 2; for (let j = 0; j < long; j++) if (cell(i * 5 + j, t * 2.5 + cell(i, 261) * 4 | 0) > .22) { const u = x + Math.sin(t * 1.9 + i + j * 1.4) * 1.3; put(u, wtop + k + j, STARS, Math.min(16, l * (1.25 - j * .24)) | 0); if (l > 7 && !j) put(u + 1, wtop + k, STARS, l * .7 | 0); }
  }
  const sx = starX() - L; for (let k = 2; k < SEA - 4; k++) if (cell(k, t * 2.6 + cell(k, 262) * 3 | 0) > .3) { const u = sx + Math.sin(k * 1.1 + t * 1.7) * (.6 + k * .06); put(u, wtop + k, STARS, 11 * n * (1 - k / SEA * .6) | 0); if (k & 1) put(u + 1, wtop + k, STARS, 6 * n | 0); }   // the evening star has a path of its own
  for (let k = 1; k < SEA; k++) { const wide = 3 + k * .62 + Math.sin(k * 1.3 + t * 1.1) * 1.6, sway = Math.sin(k * .8 + t * 1.4) * (1 + k * .06); for (let u = -wide * 2.4; u <= wide * 2.4; u++) { const off = Math.abs(u) / wide, odds = off < 1 ? .6 - off * .24 : .4 / (off * off * 1.6); if (cell(Math.round(u) + 600 >> 1, k * 7 + (t * 3 + cell(k, 260) * 3 | 0)) < odds) put(mx + u + sway, wtop + k, SILVER, (off < 1 ? 14 - off * 6 : 6) * (1 - k / SEA * .35) * n | 0); } }
}
let EDGES = null; function moonEdges(L) {
  const n = NIGHT.level; if (n < .1) return; if (!EDGES) { EDGES = []; for (let x = X0; x < X0 + WORLD; x++) for (let y = 120; y < 262; y++) if (solid(x, y) && !solid(x, y - 1)) { const m = mid.at(x, y) - 1 >> 3; if (m !== DARK && m !== GRASS && m !== LAMP && m !== WOOD) EDGES.push([x, y, m === FIR || m === HEDGE || m === LEAF ? 5 : 9]); } }
  const mx = moonX(); for (const [x, y, l] of EDGES) { const a = l * n / (1 + ((x - mx) / 170) ** 2) + bay(x, y) - .5 | 0; if (a > 0) put(x - L, y + oy, SILVER, a); }
}

let RANGELIT = null; function moonOnRange(L) {        // and on the mountains: snow shines, bare rock only a little, more on the slopes that face the moon, and the ridge gets a silver line
  const n = NIGHT.level; if (n < .1 || !PANO || !hillCol) return; const {w, h, d} = PANO, mx = moonX(), X = X0 - L - Math.round(look * .7), Y = HORIZON + oy - h + 1;
  if (!RANGELIT || RANGELIT.mx !== mx) {
    RANGELIT = Object.assign([], {mx}); const crest = new Array(w).fill(h); for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (d[y * w + x]) { crest[x] = y; break; } const high = x => crest[clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) { const aside = x + X0 - mx, near = 1 / (1 + (aside / 135) ** 2), toward = clamp(aside / 25, -1, 1), foot = foothills[x]; for (let y = crest[x]; y < h; y++) {
      const v = d[y * w + x]; let l; if (y >= foot) l = (y - foot < 1 ? 5 : 1.6 * (1 - (y - foot) / 30)) * near; else { if (!v) continue; const m = v - 1 >> 3, s = (v - 1 & 7) / 7, edge = y - crest[x], face = clamp(.62 - (high(x + 4) - high(x - 4)) * toward * .07, .2, 1.15); l = (m === 3 ? 2 + s * 10 : 1 + s * 3.4) * face * near * (1 - (y - crest[x]) / h * .5) + (edge < 1 ? 5 * near : 0); }
      const a = l + bay(x, y) - .5 | 0; if (a > 0) RANGELIT.push(x, y, Math.min(13, a)); } }
  }
  for (let i = 0; i < RANGELIT.length; i += 3) { const x = RANGELIT[i] + X, y = RANGELIT[i + 1] + Y; if (x >= 0 && x < W && y >= 0 && y < H) { const at = y * W + x; buf[at] = blend(buf[at], SILVER, RANGELIT[i + 2] * n | 0); } }
}
