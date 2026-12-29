/* ---------- the school bus: click it, and down come the windows ---------- */
const RIDERS = [[K.HONEY, K.RED], [K.INK, K.TEAL], [K.AUBURN, K.PLUM], [K.BLOND, K.PINK], [K.BROWN, K.MOSS], [K.HONEY, K.DENIM], [K.BROWN, K.CREAM]];
const WAVERS = [1, 3, 6];                           // the rest stay behind the glass
const busArt = sheet(114, 46, 4, 42, (p, open, f) => {                           // open: how far the windows are down, 0 to 4; f: which way the hands are waving
  p.poly([[17, -34], [20, -37], [101, -37], [104, -34], [104, -6], [17, -6]], K.GOLD, (x, y) => y < -35 ? 7 : 5.4); p.poly([[1, -8], [1, -16], [4, -19], [18, -20], [18, -6], [2, -6]], K.GOLD, (x, y) => y < -17 ? 6.4 : 5); p.box(20, -38, 101, -37, K.SNOW, 6);
  p.box(0, -8, 105, -5, K.INK, 2); for (const y of [-18, -12]) p.box(20, y, 104, y + 1, K.INK, 1.6); p.box(1, -15, 3, -9, K.GREY, 3); p.box(2, -17, 5, -15, K.GLOW, 7); p.box(103, -16, 104, -12, K.RED, 5); p.box(8, -14, 16, -13, K.INK, 2);   // bumper, rails, grille, lights
  p.poly([[17, -31], [23, -31], [23, -20], [15, -20]], K.INK, 2.6); p.line(18, -22, 21, -29, K.DENIM, 6); p.ell(20.5, -23.4, 1.8, 2, K.SKINA, 4.6); p.box(19, -26, 23, -25, K.DENIM, 3);   // the driver, in a cap
  letters('SCHOOL BUS', 43, -36, (x, y) => p.put(x, y, K.INK, 1));
  RIDERS.forEach(([hair, top], i) => {
    const down = WAVERS.includes(i) ? open : 0, x = 27 + i * 11, sill = -20, glass = -30 + Math.round(down * 2.2); p.box(x - 1, -31, x + 9, sill, K.INK, 1); p.box(x, -30, x + 8, sill, K.INK, 2.6);
    const lift = down ? (f + i & 1 ? 1 : 0) : 0, hx = x + 3.4, hy = -24.4 - lift; if (down > 1) p.box(x + 1, -22, x + 6, sill, top, 5); p.ell(hx, hy - .8, 2.9, 2.8, hair, down ? 4 : 2.4); p.ell(hx, hy + .4, 2.2, 2.2, K.SKINA, down ? 5.8 : 2.6, 0, .4);
    if (down > 1) { eyes(p, [hx - 1, hx + 1], hy + .4); p.put(hx, hy + 2, K.RED, 5); }
    if (glass < sill) { p.line(x, glass, x + 7, glass, K.GREY, 6); if (down < 3) { p.line(x + 5, Math.min(sill - 1, glass + 5), x + 7, glass + 1, K.DENIM, 6); } }
    if (down > 3) { const w = [-1.4, 0, 1.4, 0][f + i & 3]; p.tube(x + 6.4, -20.5, x + 7.4, -25, 1.1, 1, top, 6); p.ell(x + 7.6 + w, -27.4, 1.3, 1.4, K.SKINA, 6.4); }   // a hand out in the breeze
  });
  p.ell(25, -15, 2.6, 2.6, K.RED, 5); p.put(24, -15, K.SNOW, 7); p.put(25, -15, K.SNOW, 7); if (open) p.box(f & 1 ? 21 : 98, -39, f & 1 ? 24 : 101, -37, K.RED, 7);   // stop sign, and red lights taking turns
  tyres(p, [13, 84], -4.4, 5.4, null, [2.6, K.GREY, 5], [K.INK, 2], .8);
});
const pupils = (...at) => driveBy('schoolbus', 38, cast, [103, -14])(...at);
function schoolBus(x, y, bump, L) {
  const a = ago('schoolbus'), open = during(a, 7, .7), down = Math.round(open * 4), f = down ? Math.floor(a * 7) & 3 : 0, p = busArt(down, f);
  pupils(p, x, y, bump, L);
}
drives({wait: 20, speed: 46, draw: schoolBus, daytime: true});
clicks({
  schoolbus({n, z, cx}) { takeTurns(n, ['HI! HI! HI!', 'HI KORY!', 'WE LEARNED LONG DIVISION!'], .6); hearts(cx, z.y0); },
});
