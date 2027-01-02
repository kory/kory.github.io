/* ---------- after dark: the garden lantern, the lights on the tables, and moonlight on the mountains ---------- */
const wavers = (t) => 1 + Math.sin(t * 7) * 0.04 + Math.sin(t * 11.3) * 0.04;
const TABLELAMP = fixture({ power: POWER.FLAME, light: [50 * 1.35, 1.15], flicker: wavers }),
  CANDLE = fixture({ power: POWER.FLAME, light: [44 * 1.35, 1.15], flicker: wavers });
function tableLights(t, L) {
  if (NIGHT.level < 0.3) return;
  TABLELAMP.shine(236 - L, 399 + oy, 413 + oy);
  CANDLE.shine(157 - L, 392 + oy, 406 + oy);
}
function tableLamps(t, L) {
  // The lamps themselves, in front of the people who sit there.
  const n = NIGHT.level;
  if (n < 0.3) return;
  const a = (16 * n) | 0,
    lift = Math.sin(t * 9) > 0.3 ? 1 : 0;
  let x = 236 - L,
    y = 406 + oy;
  fill(x - 2, x + 3, y - 7, y - 1, ink(LAMP, 6), a);
  fill(x, x + 1, y - 7, y - 1, ink(LAMP, 7), a);
  fill(x - 3, x + 4, y - 1, y + 1, ink(DARK, 2), a);
  fill(x - 3, x + 4, y - 8, y - 7, ink(DARK, 3), a);
  fill(x - 1, x + 2, y - 10, y - 9, ink(DARK, 4), a);
  for (const u of [-2, 2]) put(x + u, y - 9, ink(DARK, 4), a);
  halo(x, y - 4, 20, 16, WARMTH, 7 * n);
  x = 157 - L;
  y = 397 + oy;
  fill(x, x + 2, y - 4, y, ink(LAMP, 5), a);
  put(x, y - 5 - lift, ink(LAMP, 7), a);
  put(x, y - 5, ink(LAMP, 7), a);
  halo(x, y - 5, 17, 14, WARMTH, 7 * n);
}
function lantern(t, L) {
  // Its glow on the post and the ground, and the light that it casts.
  const dusk = 4.5 + 2.5 * NIGHT.lamps,
    l = 1 + Math.sin(t * 1.3) * 0.06,
    c = pack([255, 196, 108]);
  GARDENLAMP.carries(() => {
    sheen(432 - L, 356 + oy, 36, 32, c, dusk * l);
    sheen(446 - L, 396 + oy, 50, 21, c, dusk * 0.45 * l);
    light(432 - L, 356 + oy, 104, WARMTH, 0.85 * NIGHT.lamps, 397 + oy);
  });
}
// The lantern across the street, beside the steps of the yellow house. It lights the path, the bushes and the front of the house.
let yardLampOn = true;
function yardLantern(t, L) {
  const [lx, foot] = YARDLAMP,
    x = lx + 1 - L,
    y = foot - 20 + oy;
  if (!onScreen(x, 110)) return;
  groundedAt(foot + oy, () => {
    if (yardLampOn) YARDLIGHT.shine(x, y, foot + oy, { much: NIGHT.lamps });
    else fill(lx - 2 - L, lx + 4 - L, foot - 23 + oy, foot - 16 + oy, ink(SLATE, 2));
  });
}
