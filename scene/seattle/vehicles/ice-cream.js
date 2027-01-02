/* ---------- the ice cream truck. gags/treats.js handles what happens when it stops ---------- */
const homeArt = portrait(98, 74, (p) => iceCream(p, 96)),
  iceTruck = driveBy('car9', 50);
const TREAT = stops(4.8),
  vendor = sheet(22, 20, 11, 15, (p, glad, f) => {
    // The seller: a friendly face, a paper hat, and a white apron over a pink shirt.
    p.box(-3, -1, 4, 3, K.PINK, 5);
    p.box(-1, -1, 2, 3, K.SNOW, 6);
    p.ell(0.5, -4, 2.9, 2.8, K.SKINA, 5.8, 0, 0.4);
    p.box(-2, -8, 3, -6, K.SNOW, 7);
    p.box(-2, -7, 3, -6, K.PINK, 5);
    eyes(p, [-1, 1], -5, f === 3);
    p.box(0, -3, 2, -2, K.RED, 4.6);
    for (const x of [-3, 3]) {
      p.put(x, -6, K.BROWN, 4);
      p.put(x, -5, K.BROWN, 3.4);
    }
    if (!glad) return;
    const w = f === 1 ? 1 : 0;
    p.tube(-2, 1, -5, 2 - w, 1, 0.9, K.PINK, 5.6);
    for (const [y, a, b] of [
      [-1, -8, -4],
      [0, -7, -5],
      [1, -7, -5],
    ])
      p.box(a, y - w, b, y + 1 - w, K.TAN, y ? 5.6 : 4.4); // a short cone
    p.ell(-6, -3.4 - w, 2.8, 2.6, K.PINK, 6);
    p.put(-7, -5 - w, K.SNOW, 7);
    p.put(-6, -5 - w, K.SNOW, 7);
    p.put(-5, -3 - w, K.RED, 5);
    p.put(-7, -3 - w, K.GOLD, 7);
    p.put(-6, 2 - w, K.SKINA, 6);
    p.put(-5, 2 - w, K.SKINA, 6);
  });
const JINGLE = drawing(4, 6, 0, 4, (p) => {
  for (const [x, y] of [
    [2, 0],
    [2, -1],
    [2, -2],
    [2, -3],
    [2, -4],
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [3, -4],
  ])
    p.put(x, y, 0, 1);
});
function serve(x, y) {
  const a = clock - TREAT.at,
    glad = a > -1 && a < TREAT.stay - 0.5,
    f = glad ? Math.floor(a * 4) & 1 : clock % 3.9 < 0.15 ? 3 : 0;
  cast(vendor(glad, f), x + 54, y - 25, 1);
  if (a < -1 || a > TREAT.stay) return;
  for (let i = 0; i < 3; i++) {
    const q = mod((a + 1) / 2.4 - i / 3, 1),
      u = x + 20 - i * 4 + Math.sin(q * 6 + i) * 3,
      v = y - 48 - q * 20,
      shade = ink([DAFF, WHITE, BLOOM][i], 7),
      l = Math.min(16, ((1 - q) * 22) | 0);
    stencil(JINGLE, u, v, shade, l);
  } // the jingle
}
// A second truck in mint. It stops right behind the first and has lower prices (gags/treats.js).
const PRICEWAR = act(0),
  WARDECK = [],
  MINT = () => {
    const swap = { [BLOOM]: SAGE, [K.PINK]: K.TEAL, [TAIL]: K.PLUM, [CRIMSON]: K.PLUM };
    return LUT.map((c, v) =>
      v && swap[madeOf(v)] !== undefined ? LUT[dye(swap[madeOf(v)], shadeIn(v))] : c,
    );
  };
let mint = null,
  mintAt = -1;
const CATCHESUP = 5;
function rivalTruck(x, y, L) {
  const a = clock - PRICEWAR.at;
  if (a < 0 || PRICEWAR.at < 0 || a > PRICEWAR.stay + 20) return;
  if (mintAt !== NIGHT.no) {
    mintAt = NIGHT.no;
    mint = MINT();
  }
  const X = x + 104 + (1 - clamp(a / CATCHESUP)) ** 2 * PRICEWAR.behind;
  throwShade(homeArt, X, y - 2, 1, L);
  groundedAt(y, () =>
    blit(homeArt, X, y + (a < CATCHESUP - 0.6 && (clock * 9) & 1 ? 1 : 0), 1, mint),
  );
  inBeat(X, () => {
    tailLights(X, y, tailOf(homeArt));
    headlamps(X, y, headOf(homeArt), 8);
    splashes(homeArt, X, y, L);
  });
  serve(X, y);
  zone('rivaltruck', X, y - 50, X + 84, y);
}
drives({
  wait: 13,
  speed: 72,
  body: 96,
  long: 215,
  pullsIn: 160,
  art: homeArt,
  draw(x, y, bump, L) {
    iceTruck(homeArt, x, y, bump, L);
    serve(x, y + bump);
    rivalTruck(x, y, L);
  },
});
