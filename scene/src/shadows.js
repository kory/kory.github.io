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
