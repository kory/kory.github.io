/* ---------- Ken's Yard Service: a white pickup with a large sign in the bed, drawn from a photo. What he does is in gags/yardwork.js ---------- */
const yardTruckArt = portrait(88, 48, (p) => {
  p.poly(
    [
      [1, -7],
      [1, -15],
      [4, -18],
      [20, -20],
      [28, -31],
      [31, -32],
      [43, -32],
      [45, -30],
      [45, -20],
      [86, -20],
      [87, -18],
      [87, -7],
    ],
    WHITE,
    (x, y) => (y < -30 ? 7 : y < -18 ? 6.4 : 6 + (y + 16) * -0.12),
  );
  p.box(2, -7, 87, -5, DARK, 1.6);
  p.poly(
    [
      [22, -20],
      [29, -29],
      [40, -29],
      [40, -20],
    ],
    GLASS,
    1.6,
  );
  p.line(25, -22, 30, -27, GLASS, 5);
  p.box(42, -31, 43, -7, WHITE, 3.4);
  p.box(24, -19, 25, -8, WHITE, 3.8);
  p.box(37, -17, 40, -16, DARK, 2);
  p.box(19, -22, 22, -19, DARK, 2); // cab, door, handle, mirror
  p.line(3, -12, 85, -12, WHITE, 7);
  p.line(3, -11, 85, -11, WHITE, 3.6);
  p.box(52, -16, 56, -13, WHITE, 5);
  p.box(1, -16, 4, -13, LAMP, 7);
  p.box(0, -10, 4, -8, SLATE, 5);
  p.box(84, -17, 87, -12, TAIL, 5); // the trim along the side, the filler cap, lamps
  p.box(43, -41, 87, -21, WHITE, 7);
  p.line(43, -41, 86, -41, SLATE, 5);
  p.line(86, -41, 86, -21, SLATE, 4);
  p.line(43, -21, 86, -21, SLATE, 3);
  const green = (x, y) => p.put(x, y, GREEN, 3); // the board
  letters("KEN'S YARD", 46, -39, green);
  letters('SERVICE', 57, -31, green);
  p.ell(50.5, -28.5, 4.6, 4.6, GREEN, 3, 0, 0);
  letters('K', 49, -31, (x, y) => p.put(x, y, WHITE, 7));
  p.line(57, -24, 83, -24, TAIL, 5);
  for (const x of [14, 70]) {
    p.ell(x, -6, 7, 7, DARK, 1);
    p.ell(x, -5, 5.6, 5.6, DARK, 0.6);
    p.ell(x, -5, 2.8, 2.8, SLATE, 4);
  }
});
const YARDTRUCK = {
  wait: 13,
  speed: 70,
  body: 88,
  pullsIn: 120,
  name: 'yardtruck',
  tall: 40,
  art: yardTruckArt,
};
drives(YARDTRUCK);
