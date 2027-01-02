/* ---------- cars for rides and food delivery. They are private cars with only a card in the rear window. gags/rides.js says what they stop for ---------- */
const LOGOS = {
  // The lettering follows the real logos.
  uber: [
    '#.#.#..........',
    '#.#.##...#..#.#',
    '#.#.#.#.###.##.',
    '#.#.#.#.#...#..',
    '###.##...##.#..',
  ],
  lyft: ['#......#.#.', '#.#.#.#..##', '#.#.#.##.#.', '#.#.#.#..#.', '.#.##.#..##', '...##......'],
  eats: [
    '###......#.....',
    '#....##.###..##',
    '##..#.#..#..#..',
    '#...#.#..#....#',
    '###..##..##.##.',
  ],
};
// A card behind the glass with rounded corners. It is never mirrored, whichever way the car drives (logo).
const sticker = (p, x, y, art, colour, card, round = 0, below = 1) => {
  const wide = Math.max(...art.map((r) => r.length)) + 2 + round * 2,
    tall = art.length + 1 + below,
    dot = logo(x, wide, (...a) => p.put(...a));
  grid(0, wide, 0, tall, (u, v) => {
    const off = Math.min(v, tall - 1 - v),
      side = Math.min(u, wide - 1 - u);
    if (side + off < 1 + round) return;
    const on = art[v - 1]?.[u - 1 - round] === '#';
    dot(u, y + v, ...(on ? colour : card));
  });
};
// Every one of them is a Prius. The card is in the rear window, and the driver sits in front.
const hired = (colour, name, print, card, [skin, hair, shirt], round = 0) =>
  portrait(78, 34, (p) => {
    prius(p, 71, colour);
    p.ell(31, -18.6, 1.6, 1.9, skin, 4.4);
    p.ell(31.3, -20.2, 1.8, 1.1, hair, 1.4);
    p.box(29, -17, 34, -16, shirt, 4);
    sticker(p, 40, -22, LOGOS[name], print, card, round, 0);
  });
const eatsArt = hired(GLACIER, 'eats', [WHITE, 7], [EMERALD, 4], [CLAY, DARK, NAVY]),
  rideArts = [
    hired(SLATE, 'uber', [DARK, 0], [WHITE, 7], [CEDAR, DARK, GREEN]),
    hired(BRICK, 'lyft', [MAGENTA, 5], [WHITE, 7], [CREAM, CLAY, SAGE], 1),
  ];
// The light inside is on while they look for a house number.
const cabinLight = (x, y) => {
  if (NIGHT.lamps) light(x, y, 20, [1, 0.92, 0.78], 1.75 * NIGHT.lamps, y + 20, { inside: true });
};
const EATSCAR = {
  wait: 12,
  speed: 74,
  body: 71,
  pullsIn: 320,
  name: 'eats',
  tall: 30,
  art: eatsArt,
  doors: [[22, 39]],
  get often() {
    return NIGHT.level > 0.5 ? 1 : 0;
  },
  more(x, y) {
    const a = clock - DINNER.at;
    if (DINNER.plan && a > -0.5 && a < DINNER.plan.secs + 0.5)
      fill(x + 27, x + 35, y - 23, y - 16, ink(GLASS, 2));
    cabinLight(x + 49, y - 20);
  },
}; // Nobody orders food before dark.
const RIDECARS = ['uber', 'lyft'].map((name, i) => ({
  wait: 11,
  speed: 78,
  body: 71,
  pullsIn: 320,
  name,
  tall: 26,
  art: rideArts[i],
  doors: [
    [22, 39],
    [40, 54],
  ],
  often: 0.6,
  more(x, y) {
    cabinLight(x + 49, y - 20);
  },
}));
drives(EATSCAR);
RIDECARS.forEach(drives);
