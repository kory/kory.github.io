/* ---------- Kory on his front path ---------- */
const host = creature('kory', 28, 44, 13, 40, (p, f) => {
  // 0 standing, 1 blink, 2 and 3 waving
  for (const k of [-1, 1]) {
    p.tube(k * 2, -14, k * 2.3, -2, 2, 1.7, K.DENIM, k < 0 ? 4.4 : 3.6);
    p.box(k * 2.4 - 2, -2, k * 2.4 + 2, 0, K.INK, 3.4);
  }
  p.tube(-3.6, -23, -5.6, -18.4, 1.7, 1.5, K.MOSS, 2.8);
  p.tube(-5.6, -18.4, -4.8, -14.4, 1.4, 1.2, K.MOSS, 2.6);
  p.ell(-4.6, -13.2, 1.3, 1.3, K.SKINA, 5.4);
  p.poly(
    [
      [-4.6, -24],
      [4.6, -24],
      [4.4, -13],
      [-4.4, -13],
    ],
    K.MOSS,
    2.9,
  );
  p.line(-4, -13, 3, -13, K.MOSS, 1.6);
  p.box(-1.4, -26, 1.6, -23.4, K.SKINA, 4);
  if (f > 1 && f < 4) {
    const h = f === 2 ? 7.4 : 9.4;
    p.tube(3.8, -22.6, 7, -20.6, 1.7, 1.5, K.MOSS, 3.2);
    p.tube(7, -20.6, h, -26, 1.4, 1.2, K.MOSS, 3.4);
    p.ell(h + 0.2, -27.6, 1.5, 1.6, K.SKINA, 6);
  } else if (f < 4) {
    p.tube(3.6, -23, 5.6, -18.4, 1.7, 1.5, K.MOSS, 2.4);
    p.tube(5.6, -18.4, 4.8, -14.4, 1.4, 1.2, K.MOSS, 2.2);
    p.ell(4.8, -13.2, 1.3, 1.3, K.SKINA, 5);
  }
  p.ell(0, -30, 4, 4.4, K.SKINA, 5.8, 0, 0.5);
  for (const k of [-1, 1]) p.put(k < 0 ? -5 : 4, -30, K.SKINA, 4.4);
  p.ell(0, -33.4, 4.2, 2, K.HONEY, 5);
  p.box(-4, -34, -3, -31, K.HONEY, 4);
  p.box(3, -34, 4, -31, K.HONEY, 3.6);
  p.box(-2, -36, 3, -34, K.HONEY, 6); // short, brushed up at the front
  eyes(p, [-2, 1], -31, f === 1);
  p.put(0, -29, K.SKINA, 4);
  p.box(-2, -28, 2, -27, K.SNOW, 7);
  if (f === 4) {
    p.tube(3.8, -22.6, 9.4, -25.4, 1.7, 1.4, K.MOSS, 3.4);
    p.tube(9.4, -25.4, 6, -30.6, 1.4, 1.1, K.MOSS, 4);
    p.tube(6, -31, 2.8, -32.6, 1.1, 0.9, K.SKINA, 6.4);
  } // saluting
});
const crouch = creature('crouching', 34, 34, 20, 30, (p, f) => {
  // down on one knee, scratching behind the ears
  const h = f ? 1.4 : 0;
  p.tube(2, -8, 4.6, -1.8, 2.1, 1.9, K.DENIM, 3.2);
  p.tube(4.6, -1.8, 9, -1.4, 1.8, 1.5, K.DENIM, 3);
  p.box(8, -3, 11, 0, K.INK, 3);
  p.tube(1, -8.4, -4.6, -8.4, 2.3, 2, K.DENIM, 4.6);
  p.tube(-4.6, -8.4, -4.4, -1.8, 1.9, 1.6, K.DENIM, 4.2);
  p.box(-8, -2, -3, 0, K.INK, 3.4);
  p.tube(1.6, -10, -0.6, -17, 3.7, 4.1, K.MOSS, 2.9);
  p.tube(2.6, -17, 1, -10.6, 1.6, 1.4, K.MOSS, 2.2);
  p.ell(-1, -9.8, 1.4, 1.3, K.SKINA, 5);
  p.box(-3, -22, 0, -19, K.SKINA, 4);
  p.ell(-2.4, -25, 4, 4.3, K.SKINA, 5.8, 0, 0.5);
  p.put(2, -25, K.SKINA, 4);
  p.ell(-2, -28.2, 4.2, 2, K.HONEY, 5);
  p.box(1, -29, 2, -26, K.HONEY, 3.8);
  p.box(-5, -30, 0, -29, K.HONEY, 6);
  eyes(p, [-5, -2], -26, f);
  p.box(-5, -23, -2, -22, K.SNOW, 7);
  p.tube(-2.6, -17.6, -7, -15.4, 1.7, 1.5, K.MOSS, 3.6);
  p.tube(-7, -15.4, -11.4 - h, -16.6 + h * 0.5, 1.4, 1.2, K.MOSS, 3.8);
  p.ell(-12.6 - h, -16.8 + h * 0.5, 1.5, 1.4, K.SKINA, 6);
});
let petted = -1;
const AROUNDHIM = [462, 384, 478, 393]; // He steps aside for people who want to get past.
function kory(t, L) {
  const X = 470 - L,
    Y = 391 + oy;
  if (!atPost() || !onScreen(X, 20)) return;
  const a = ago('kory'),
    f = saluting(t) ? 4 : a < 3.4 ? 2 + (Math.floor(a * 5) & 1) : t % 4.3 < 0.16 ? 1 : 0,
    pets = petting(t) && !saluting(t) && !receiving(t),
    scratch = Math.floor(t * 4) & 1,
    p = pets ? crouch(scratch) : host(f);
  if (pets && petted !== ((t / 26) | 0)) {
    petted = (t / 26) | 0;
    hearts(X - 14, Y - 20);
  }
  zoneAt('kory', X, Y, 7, pets ? 30 : 37, 1);
  place(p, X, Y, 1, L);
  if (!pets) wornThere(t, X + 1, Y - 36);
}
