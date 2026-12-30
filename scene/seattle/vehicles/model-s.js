/* ---------- a red Model S: no grille, a black glass roof all the way back, handles that hide, and a small white sticker on the bumper that says sorry. One of the ordinary cars, and in trouble at the march (gags/protest.js) ---------- */
const modelS = portrait(82, 34, p => {
  p.poly([[1, -7], [1, -12], [4, -15], [12, -17], [24, -19], [35, -26], [42, -28], [50, -28], [60, -26], [70, -21], [77, -19], [79, -17], [79, -8], [76, -5], [4, -5]], TAIL, (x, y) => y < -25 ? 6 : y < -17 ? 5.2 : 4.4 + (y + 16) * -.12);
  p.poly([[27, -19], [36, -26], [43, -28], [50, -28], [59, -26], [68, -21], [66, -19]], DARK, 1.4); p.line(30, -20, 38, -26, GLASS, 5); p.line(47, -19, 47, -26, TAIL, 3); p.line(37, -27, 58, -27, SLATE, 4); p.line(27, -19, 67, -19, SLATE, 6);   // one long window with chrome all round it
  p.line(5, -15, 25, -18, TAIL, 7); p.line(6, -12, 76, -12, TAIL, 6); for (const x of [33, 52]) p.line(x, -15, x + 4, -15, TAIL, 7); p.line(47, -18, 46, -7, TAIL, 2.6); p.box(1, -8, 5, -7, DARK, 2);
  p.box(2, -14, 6, -12, LAMP, 7); p.box(74, -17, 79, -15, TAIL, 7); p.box(77, -19, 80, -18, TAIL, 7); p.box(72, -11, 76, -9, WHITE, 7); p.box(8, -6, 73, -4, DARK, 1.4);
  for (const x of [16, 63]) { p.ell(x, -5, 6, 6, DARK, .8); p.ell(x, -5, 4.2, 4.2, SLATE, 4.6); for (let a = 0; a < 5; a++) p.line(x, -5, x + Math.cos(a * 1.257) * 4, -5 + Math.sin(a * 1.257) * 4, DARK, 2); p.put(x, -5, WHITE, 7); }
});
ordinary(modelS);
