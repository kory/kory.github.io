/* ---------- the truck's tailgate drops with a bounce, and there is a load of lumber ---------- */
const gate = hinge(9),
  BEDLIGHT = pack([255, 248, 226]);
function tailgate(t, tx, ty) {
  const a = since(gate, t);
  let o;
  if (gate.open) {
    const k = clamp(a / 0.45);
    o = k < 1 ? k * k : 1 - Math.abs(Math.sin((a - 0.45) * 11)) * 0.16 * Math.exp(-(a - 0.45) * 5);
  } else {
    o = 1 - smooth(0.55, 1.15, a);
  }
  if (o < 0.01) return;
  const hx = tx + 81,
    hy = ty - 11,
    len = 11,
    th = ((o - 1) * TURN) / 4,
    dx = Math.cos(th),
    dy = Math.sin(th);
  fill(hx + 3, hx + 3 + Math.ceil(len * dx), ty + 1, ty + 4, DUSK, 5);
  const on = Math.min(1, o * 1.5),
    glare = on * lerp(0.3, 1, NIGHT.level),
    inBed = litInks(15 * on * NIGHT.level, BEDLIGHT, 2),
    lit = (m, q) => inBed[dye(m, clamp(Math.round(q), 0, 7))]; // A lamp on the back of the cab that turns on when the tailgate opens.
  halo(hx + 13, ty + 2, 30, 6, BEDLIGHT, 7 * glare);
  halo(tx + 67, ty - 23, 22, 9, BEDLIGHT, 8 * glare);
  halo(hx + 5, hy - 5, 20, 13, BEDLIGHT, 6 * glare);
  halo(tx + 51, ty - 27, 9, 7, BEDLIGHT, 13 * glare);
  fill(tx + 50, tx + 52, ty - 28, ty - 26, BEDLIGHT, 16 * on);
  streak(tx + 53, ty - 23, tx + 79, ty - 23, BEDLIGHT, 11 * glare, 6 * glare);
  [ink(GREEN, 2), lit(GREEN, 4), lit(GREEN, 6)].forEach((c, i) => {
    const x = hx - dy * (2 - i),
      y = hy + dx * (2 - i);
    streak(x, y, x + dx * len, y + dy * len, c);
  });
  put(hx + dx * len, hy + dy * len, ink(DARK, 3));
  {
    const ex = hx + dx * len * 0.6,
      ey = hy + dy * len * 0.6;
    streak(hx - 1, hy - 8, ex, ey, ink(SLATE, 5));
  } // the cable that holds it
  // Long fir boards that slide out one after another, with a red flag on the longest.
  [
    [23, 0],
    [20, 1],
    [26, 0],
    [18, 1],
    [22, 0],
  ].forEach(([long, dark], k) => {
    const y0 = hy - 2 - k * 2,
      out = Math.round(
        long *
          (gate.open
            ? smooth(0.45 + k * 0.13, 1.5 + k * 0.13, a)
            : 1 - smooth(0, 0.4 + k * 0.03, a)),
      );
    if (out < 1) return;
    fill(hx, hx + out, y0, y0 + 1, lit(BUTTER, 6 - dark));
    fill(hx, hx + out, y0 + 1, y0 + 2, lit(BUTTER, 2 - dark));
    put(hx + out - 1, y0, lit(BUTTER, 7));
    put(hx + out - 1, y0 + 1, lit(BUTTER, 4));
    for (let i = 1; i < 5; i++) {
      const at = out - 4 - i * 4 - ((k * 2) % 5);
      if (at > 0) fill(hx + at, hx + at + 3, y0, y0 + 1, lit(BUTTER, 5 - dark));
    } // a little grain
    if (k === 2 && out > 20) {
      const x = hx + out - 1,
        y = y0 + 1,
        w = Math.sin(t * 6) > 0 ? 1 : 0;
      fill(x - 3, x + 1, y, y + 3, lit(TAIL, 5));
      fill(x - 3 + w, x + 1 + w, y + 3, y + 5, lit(TAIL, 5));
    }
  });
}
/* ---------- parked at the kerb, and driving by ---------- */
const truckArt = drawing(92, 42, 4, 36, (p) => {
  truck(p, 82, GREEN);
});
sighting('car7', {
  minor: true,
  title: 'TIMBER!',
  about: 'The tailgate of the green pickup drops open. There is lumber in the back.',
  clue: 'WHAT IS IN THE BACK OF THAT PICKUP?',
  on: () => gate.open,
  // gags/store.js opens it.
});
