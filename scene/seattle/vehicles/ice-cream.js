/* ---------- the ice cream truck: click it and it pulls over, and the vendor waves you a cone ---------- */
const homeArt = portrait(72, 48, p => iceCream(p, 70)), iceTruck = driveBy('car9', 34);
const TREAT = stops(4.8), vendor = sheet(22, 20, 11, 15, (p, glad, f) => {   // a cheerful face, a paper hat, a white apron over a pink shirt
  p.box(-3, -1, 4, 3, K.PINK, 5); p.box(-1, -1, 2, 3, K.SNOW, 6); p.ell(.5, -4, 2.9, 2.8, K.SKINA, 5.8, 0, .4); p.box(-2, -8, 3, -6, K.SNOW, 7); p.box(-2, -7, 3, -6, K.PINK, 5);
  eyes(p, [-1, 1], -5, f === 3); p.box(0, -3, 2, -2, K.RED, 4.6); for (const x of [-3, 3]) { p.put(x, -6, K.BROWN, 4); p.put(x, -5, K.BROWN, 3.4); } if (!glad) return;
  const w = f === 1 ? 1 : 0; p.tube(-2, 1, -5, 2 - w, 1, .9, K.PINK, 5.6); for (const [y, a, b] of [[-1, -8, -4], [0, -7, -5], [1, -7, -5]]) p.box(a, y - w, b, y + 1 - w, K.TAN, y ? 5.6 : 4.4);   // a short cone
  p.ell(-6, -3.4 - w, 2.8, 2.6, K.PINK, 6); p.put(-7, -5 - w, K.SNOW, 7); p.put(-6, -5 - w, K.SNOW, 7); p.put(-5, -3 - w, K.RED, 5); p.put(-7, -3 - w, K.GOLD, 7); p.put(-6, 2 - w, K.SKINA, 6); p.put(-5, 2 - w, K.SKINA, 6); });
const JINGLE = drawing(4, 6, 0, 4, p => { for (const [x, y] of [[2, 0], [2, -1], [2, -2], [2, -3], [2, -4], [0, 0], [1, 0], [0, 1], [1, 1], [3, -4]]) p.put(x, y, 0, 1); });
function serve(x, y) {
  const a = ago('car9'), glad = a > .5 && a < 4.4, f = glad ? Math.floor(a * 4) & 1 : clock % 3.9 < .15 ? 3 : 0; cast(vendor(glad, f), x + 38, y - 17, 1); if (a > 4.5) return;
  for (let i = 0; i < 3; i++) { const q = a / 2.4 - i * .4; if (q < 0 || q > 1) continue; const u = x + 14 - i * 4 + Math.sin(q * 6 + i) * 3, v = y - 32 - q * 20, shade = ink([DAFF, WHITE, BLOOM][i], 7), l = Math.min(16, (1 - q) * 22 | 0); stencil(JINGLE, u, v, shade, l); }   // the jingle
}
drives({wait: 13, speed: 72, art: homeArt, draw(x, y, bump, L) { iceTruck(homeArt, x, y, bump, L); serve(x, y + bump); }});
clicks({
  car9({n, z, cx}) { hail(TREAT); takeTurns(n, ['ICE CREAM!', 'TODAY ONLY: FROZEN WEIGHTS!', 'NO FINE TUNING. THESE WEIGHTS ARE FROZEN.', 'ONE SCOOP OR THREE?', 'BRAIN FREEZE IS JUST A COLD START.']); spray(cx, z.y0, 16, [-22, 22], [-36, -16], paints(6, TULIP, DAFF, WHITE, SLATE), {g: 50, s: 2}); },
});
