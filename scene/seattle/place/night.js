/* ---------- after dark: the garden lantern, the lights on the tables, moonlight on the mountains ---------- */
function tableLights(t, L) {
  const n = NIGHT.level; if (n < .3) return; const wave = 1 + Math.sin(t * 7) * .04 + Math.sin(t * 11.3) * .04;
  for (const [x, y, rx, ry, candle] of [[236, 406, 50, 22, 0], [157, 399, 44, 21, 1]]) { lamp(x - L, y - 7 + oy, rx * 1.35, 1.15 * wave, y + 7 + oy); }
}
function tableLamps(t, L) {                          // the lamps themselves, in front of whoever is sitting there
  const n = NIGHT.level; if (n < .3) return; const a = 16 * n | 0, lift = Math.sin(t * 9) > .3 ? 1 : 0; let x = 236 - L, y = 406 + oy;
  fill(x - 2, x + 3, y - 7, y - 1, ink(LAMP, 6), a); fill(x, x + 1, y - 7, y - 1, ink(LAMP, 7), a); fill(x - 3, x + 4, y - 1, y + 1, ink(DARK, 2), a); fill(x - 3, x + 4, y - 8, y - 7, ink(DARK, 3), a); fill(x - 1, x + 2, y - 10, y - 9, ink(DARK, 4), a); for (const u of [-2, 2]) put(x + u, y - 9, ink(DARK, 4), a); halo(x, y - 4, 20, 16, WARMTH, 7 * n);
  x = 157 - L; y = 397 + oy; fill(x, x + 2, y - 4, y, ink(LAMP, 5), a); put(x, y - 5 - lift, ink(LAMP, 7), a); put(x, y - 5, ink(LAMP, 7), a); halo(x, y - 5, 17, 14, WARMTH, 7 * n);
}
function lantern(t, L) {
  const l = 1 + Math.sin(t * 1.3) * .06, c = pack([255, 196, 108]), dusk = 4.5 + 2.5 * NIGHT.level; sheen(432 - L, 356 + oy, 36, 32, c, dusk * l); sheen(446 - L, 396 + oy, 50, 21, c, dusk * .45 * l);
}

let RANGELIT = null; function moonOnRange(L) {        // and on the mountains: snow shines, bare rock only a little, more on the slopes that face the moon, and the ridge gets a silver line
  const n = NIGHT.level; if (n < .1 || !PANO || !hillCol) return; const {w, h, d} = PANO, mx = moonX(), X = X0 - L - look * .7, Y = HORIZON + oy - h + 1;
  if (!RANGELIT || RANGELIT.mx !== mx) {
    RANGELIT = Object.assign(new Sprite(w, h), {mx}); const crest = new Array(w).fill(h); for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (d[y * w + x]) { crest[x] = y; break; } const high = x => crest[clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) { const aside = x + X0 - mx, near = 1 / (1 + (aside / 135) ** 2), toward = clamp(aside / 25, -1, 1), foot = foothills[x]; for (let y = crest[x]; y < h; y++) {
      const v = d[y * w + x]; let l; if (y >= foot) l = (y - foot < 1 ? 5 : 1.6 * (1 - (y - foot) / 30)) * near; else { if (!v) continue; const m = v - 1 >> 3, s = (v - 1 & 7) / 7, edge = y - crest[x], face = clamp(.62 - (high(x + 4) - high(x - 4)) * toward * .07, .2, 1.15); l = (m === 3 ? 2 + s * 10 : 1 + s * 3.4) * face * near * (1 - (y - crest[x]) / h * .5) + (edge < 1 ? 5 * near : 0); }
      const a = l + bay(x, y) - .5 | 0; if (a > 0) RANGELIT.d[y * w + x] = Math.min(13, a); } }
  }
  stain(RANGELIT, X, Y, SILVER, n);
}
