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
  const l = 1 + Math.sin(t * 1.3) * .06, c = pack([255, 196, 108]), dusk = 4.5 + 2.5 * NIGHT.lamps; sheen(432 - L, 356 + oy, 36, 32, c, dusk * l); sheen(446 - L, 396 + oy, 50, 21, c, dusk * .45 * l);
}
// the one across the street, beside the steps of the yellow house: it shines on the path, the bushes and the front of the house
let yardLampOn = true;
function yardLantern(t, L) {
  const [lx, foot] = YARDLAMP, x = lx + 1 - L, y = foot - 20 + oy, on = NIGHT.lamps * (1 + Math.sin(t * 1.1 + 2) * .05); if (!onScreen(x, 110)) return;
  groundedAt(foot + oy, () => { if (yardLampOn) { sheen(x, y, 24, 21, WARMTH, 2.5 + 7 * on); lamp(x, y, 96, on, foot + oy); } else fill(lx - 2 - L, lx + 4 - L, foot - 23 + oy, foot - 16 + oy, ink(SLATE, 2)); });
}
