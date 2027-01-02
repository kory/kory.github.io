/* ---------- a plain white truck for moving furniture (gags/furniture.js) ---------- */
const boxTruckArt = portrait(104, 56, (p) => {
  p.poly(
    [
      [1, -8],
      [1, -18],
      [4, -21],
      [8, -33],
      [11, -36],
      [27, -36],
      [27, -8],
    ],
    WHITE,
    (x, y) => (y < -33 ? 7 : 6 + (y + 16) * -0.06),
  );
  p.poly(
    [
      [7, -21],
      [11, -32],
      [20, -32],
      [20, -21],
    ],
    GLASS,
    1.6,
  );
  p.line(10, -23, 14, -30, GLASS, 5);
  p.box(22, -34, 23, -9, WHITE, 3.6);
  p.box(17, -18, 20, -17, DARK, 2);
  p.box(3, -25, 6, -20, DARK, 2); // cab
  p.box(29, -50, 103, -9, WHITE, (x, y) => (y < -48 ? 7 : 6.2 + (y + 30) * -0.03));
  for (let x = 36; x < 102; x += 11) p.line(x, -47, x, -11, WHITE, 5);
  p.line(29, -50, 102, -50, SLATE, 5);
  p.line(29, -10, 102, -10, SLATE, 4);
  p.box(29, -50, 30, -9, SLATE, 5);
  p.box(101, -50, 103, -9, SLATE, 4); // the box, ribs and corners
  centred('HEAVY', 65, -42, (x, y) => p.put(x, y, NAVY, 2));
  centred('WEIGHTS', 65, -34, (x, y) => p.put(x, y, NAVY, 2));
  p.box(40, -26, 90, -25, TAIL, 5);
  centred('WE MOVE THEM', 65, -22, (x, y) => p.put(x, y, SLATE, 4));
  p.box(0, -9, 104, -6, DARK, 1.6);
  p.box(1, -16, 4, -13, LAMP, 7);
  p.box(101, -14, 104, -10, TAIL, 5);
  for (const x of [15, 80, 92]) {
    p.ell(x, -6, 7, 7, DARK, 1);
    p.ell(x, -5, 5.6, 5.6, DARK, 0.6);
    p.ell(x, -5, 2.6, 2.6, SLATE, 5);
  }
});
const BOXTRUCK = {
  wait: 14,
  speed: 64,
  body: 104,
  pullsIn: 120,
  long: 125,
  name: 'boxtruck',
  tall: 50,
  art: boxTruckArt,
  more(x, y, bump) {
    tailDoor(x + 103, y + bump, 48, unloads(HAUL));
  },
};
drives(BOXTRUCK);
