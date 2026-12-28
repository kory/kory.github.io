/* ---------- long evening shadows, fanning out from the spot where the sun is going down ---------- */
const DUSK = pack([34, 20, 52]), WARM = pack([255, 150, 84]); let shadeMap = null, mark = null, stampNo = 0;
const fan = (x, base) => clamp((x - SUN[0]) / (base - HORIZON), -2.2, 2.2);
function bakeShadows() {                             // the houses and firs, laid down across the lawns
  const top = 244, deep = 40, stretch = .36; shadeMap = new Uint8Array(WORLD * deep); const solid = (x, y) => { const v = mid.at(x, y); return v && v - 1 >> 3 !== FAR; };
  for (let j = 0; j < deep; j++) for (let i = 0; i < WORLD; i++) { const X = i + X0, y = top + j, bx = SUN[0] + (X - SUN[0]) * (top - HORIZON) / (y + 1 - HORIZON), up = top - 2 - (j + 1) / stretch; shadeMap[j * WORLD + i] = up > 120 && solid(bx, up) ? 5 : 1; } shadeMap.top = top; shadeMap.deep = deep;
}
function groundShade(L) {
  const {top, deep} = shadeMap; for (let j = 0; j < deep; j++) { const Y = top + j + oy; if (Y < 0 || Y >= H) continue; for (let x = 0; x < W; x++) { const a = x + L - X0; if (a < 0 || a >= WORLD) continue; const v = mid.d[(top + j) * WORLD + a], m = v - 1 >> 3; if (!v || (m !== GRASS && m !== WALK && m !== HEDGE && m !== STREET && m !== TULIP && m !== DAFF && m !== BLOOM && m !== LILAC && m !== LEAF)) continue; const k = shadeMap[j * WORLD + a], i = Y * W + x; if (k > 1) buf[i] = blend(buf[i], DUSK, k); else buf[i] = blend(buf[i], WARM, 2); } }
}
const newShade = () => { if (!mark || mark.length !== W * H) mark = new Uint16Array(W * H); stampNo = stampNo % 65000 + 1; }, darken = (x, y, l) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (mark[i] === stampNo) return; mark[i] = stampNo; buf[i] = blend(buf[i], DUSK, l); };
function throwShade(p, X, Y, d, base, L, k = .42, l = 6) { // any drawing, tipped over onto the ground away from the sun
  newShade(); const lean = fan(X + L, base) * k; for (let b = 0; b < p.h; b++) { const up = p.oy - b; if (up < 0) continue; const dy = up * k, dx = lean * up, near = l - (up > 16 ? 2 : up > 9 ? 1 : 0); for (let a = 0; a < p.w; a++) if (p.d[b * p.w + a]) { darken(X + d * (a - p.ox) + dx, Y + dy, near); darken(X + d * (a - p.ox) + dx + .5, Y + dy, near); } }
}
function treeShade(T, base, rx, L) {                 // trunk, then a dappled pool where the leaves are
  newShade(); const X = T.x - L, Y = T.y + oy, f = fan(T.x, base); for (let i = 0; i < 12; i++) for (let j = -1; j < 2; j++) darken(X + j + f * i, Y + i, 6); const cy = Y + 22, cxx = X + f * 22; for (let y = -10; y <= 10; y++) for (let x = -rx; x <= rx; x++) { const e = Math.hypot(x / rx, y / 10); if (e < 1 && noise(x * .22 + T.x, y * .5) + (1 - e) * .5 > .56) darken(cxx + x + f * y, cy + y, 5); }
}
/* ---------- and the lights: windows and the lantern ---------- */
function lamps(t, L) {                               // windows warm up one by one, and flicker like people live there
  const c = pack([255, 176, 84]); for (const l0 of LIGHTS) {
    const [x0, y0, x1, y1, p] = l0, id = x0 * 7 + y0; if (!l0.glass) windowPaint(l0); if (!l0.glass.length) continue;
    const on = l0[5] ? 0 : still.matches ? 1 : smooth(1 + cell(id, 1) * 9, 2.2 + cell(id, 1) * 9, t), l = Math.min(1.25, p) * on * (.92 + Math.sin(t * 1.7 + id) * .05 + (cell(id, t * 2 | 0) > .93 ? -.12 : 0)); if (l < .05) continue;
    for (const [x, y, b] of l0.glass) put(x - L, y + oy, ink(LAMP, clamp(Math.round(2.4 + l * 3.6 - (y - y0) * .16 + b), 0, 7)), clamp(l * 15, 0, 16) | 0);
    for (const [x, y, q, b] of l0.halo) { const a = q * l + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
  }
}
function windowPaint(l) {                            // the glass you can actually see, and the glow around it
  const [x0, y0, x1, y1] = l; l.glass = []; l.halo = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (mid.is(x, y, GLASS)) l.glass.push([x, y, bay(x, y)]);
  if (l.glass.length < (x1 - x0) * (y1 - y0) * .25) l.glass = [];   // mostly behind a bush
  for (let y = y0 - 7; y < y1 + 12; y++) for (let x = x0 - 9; x < x1 + 9; x++) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1 + 1) / 9, Math.max(y0 - y, 0, y - y1 + 1) / 11); if (d > 0 && d < 1) l.halo.push([x, y, (1 - d) * 3.4, bay(x, y) - .6]); }
}
let GLOW = null;
function lantern(t, L) {
  if (!GLOW) { GLOW = []; for (let y = 322; y < 424; y++) for (let x = 392; x < 500; x++) { const d = Math.hypot((x - 432) / 34, (y - 356) / 30), g = Math.hypot((x - 446) / 48, (y - 396) / 20), q = Math.max((1 - d) * 7, (1 - g) * 3), b = bay(x, y) - .6; if (q * 1.06 + b >= 1 && (x < 430 || x > 433 || y < 361)) GLOW.push([x, y, q, b]); } }
  const c = pack([255, 196, 108]), l = 1 + Math.sin(t * 1.3) * .06; for (const [x, y, q, b] of GLOW) { const a = q * l + b | 0; if (a > 0) put(x - L, y + oy, c, a); }
}
