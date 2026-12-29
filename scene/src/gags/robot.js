/* ---------- a delivery robot with one wheel against the kerb ---------- */
const ROBOT = act(34), robotArt = sheet(20, 26, 10, 24, (p, f) => {
  p.box(-6, -9, 6, -3, K.SNOW, 6); p.box(-6, -10, 5, -8, K.SNOW, 7); p.box(-7, -7, -5, -4, K.INK, 2); p.put(-7, -6, K.TEAL, 7); p.box(-5, -5, 6, -4, K.RED, 5); p.line(5, -10, 5, -20, K.GREY, 4); p.box(1, -20 + f, 5, -17 + f, K.RED, 6.4); for (const x of [-4, 0, 4]) { p.ell(x, -1.6, 1.8, 1.8, K.INK, 1.4); p.put(x - f, -2, K.GREY, 5); }
});
function robot(t, L) {
  const a = t - ROBOT.at, free = playing(ROBOT, t), x = !free ? 118 + Math.round(Math.abs(Math.sin(t * 2.4)) * 2) : a < 12 ? 118 - a * a * 6 : 700 - (a - 12) * 26.5, X = x - L, Y = 358 + oy + (free ? 0 : Math.sin(t * 2.4) > .9 ? -1 : 0); if (!onScreen(X, 12)) return;
  const p = robotArt((free ? t * 9 : t * 5) & 1); throwShade(p, X, Y, 1, 346, L, .4); const n = NIGHT.level; if (n) { pool(mid, x - 24, 360, 30, 8, NARROW, 15, L); shineOn(X, Y, 26, 18, 1.3); } cast(p, X, Y, 1); if (n) { for (const v of [0, 1]) put(X - 9, Y - 7 + v, BEAM, 16 * n | 0); halo(X - 10, Y - 6, 9, 6, BEAM, 12 * n); glow(X - 10, Y - 5, [-26, 0, -7, 7], BEAM, (i, j) => (1 + i / 26) * (1 - Math.abs(j) / (2 - i * .22)) * 7 * n); const c = pack(t * 2 & 1 ? [255, 80, 70] : [90, 230, 255]); put(X + 6, Y - 21, c, 16 * n | 0); halo(X + 6, Y - 21, 6, 6, c, 9 * n); }   // a headlamp, and a beacon on the flagpole
  zoneAt('robot', X, Y, 8, 18, 1);
}
onto('kerb', robot);
hintAt('robot', 1, 'THAT ROBOT COULD USE A HAND.');
clicks({
  robot({n, z, cx}) { if (!playing(ROBOT)) { ROBOT.at = clock; say('THANK YOU, HUMAN IN THE LOOP!', n); hearts(cx, z.y0); } else say('BEEP BOOP!', n); },
});
