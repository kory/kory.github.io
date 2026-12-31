/* ---------- a blue recycling bin, occupied ---------- */
const BIN = hinge(4.6), binArt = drawing(14, 16, 7, 14, p => { p.poly([[-4, -10], [4, -10], [3, 0], [-3, 0]], K.DENIM, x => 5.4 - x * .3); for (const x of [-1, 1]) p.line(x, -8, x, -5, K.SNOW, 6); p.box(-4, -1, -2, 1, K.INK, 1); }), raccoonArt = creature(18, 16, 9, 14, (p, blink) => {
  p.tube(0, 0, 0, -4, 3, 2.8, K.GREY, 3); p.ell(0, -7, 3.6, 2.9, K.GREY, 4.4); for (const k of [-1, 1]) { p.ell(k * 2.8, -9.6, 1.2, 1.2, K.GREY, 3); p.box(k * 2 - 1, -8, k * 2 + 1, -6, K.INK, .6); if (!blink) p.put(k < 0 ? -2 : 1, -7, K.SNOW, 7); p.ell(k * 2.6, -2, 1, .9, K.INK, 2); } p.box(-1, -6, 1, -4, K.SNOW, 6); p.put(0, -5, K.INK, 0); p.put(-1, -5, K.INK, 0);
});
function recycling(t, L) {
  const X = 182 - L, Y = 294 + oy; if (!onScreen(X, 12)) return; const o = ajar(BIN, t, .35, .3), peek = BIN.open ? 0 : during((t + 9) % 23, 2.6, .4), up = Math.round(o * 9 + peek * 4), lid = Math.max(o, peek * .4); throwShade(binArt, X, Y, 1, L);
  if (up) { const p = raccoonArt(t % 2.6 < .14); blit(p, X, Y - 5 - up + 5, FLUT); } cast(binArt, X, Y, 1); streak(X + 4, Y - 11, X + 4 - Math.cos(lid * 1.9) * 9, Y - 11 - Math.sin(lid * 1.9) * 9, folk(K.DENIM, 7)); zoneAt('bin', X, Y, 6, 13 + up, 1);
}
onto('farPavement', (t, L) => ages(t, () => recycling(t, L)), -3);
hintAt('bin', 1, 'SOMEBODY LIVES IN THE RECYCLING.');
gag('bin', {
  minor: true, title: 'GARBAGE IN, DINNER OUT', about: 'A raccoon lives in the recycling bin.', on: () => BIN.open,
  start({n, cx, z}) { if (flip(BIN)) { takeTurns(n, ["ONE MODEL'S TRASH IS ANOTHER'S TRAINING DATA.", 'GARBAGE IN, DINNER OUT.', 'DO YOU MIND? I AM FINE-TUNING.'], .3); spray(cx, z.y0, 8, [-18, 18], [-34, -18], paints(6, DAFF, WHITE, LEAF), {g: 70, s: 2}); } else say('CLUNK!', n); },
});
