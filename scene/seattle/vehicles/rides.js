/* ---------- people who drive other people, and their dinner. Their own cars, nothing painted on them: only a sticker in the back window gives them away. What they stop for: gags/rides.js ---------- */
const LOGOS = {                                        // letter by letter, after the real ones
  uber: ['#.#.#..........', '#.#.##...#..#.#', '#.#.#.#.###.##.', '#.#.#.#.#...#..', '###.##...##.#..'],
  lyft: ['#......#.#.', '#.#.#.#..##', '#.#.#.##.#.', '#.#.#.#..#.', '.#.##.#..##', '...##......'],
  eats: ['###......#.....', '#....##.###..##', '##..#.#..#..#..', '#...#.#..#....#', '###..##..##.##.'],
};
// a card behind the glass: its rounded corners, and what is printed on it. Never mirrored, whichever way the car is going (logo)
const sticker = (p, x, y, art, colour, card, round = 0, below = 1) => {
  const wide = Math.max(...art.map(r => r.length)) + 2 + round * 2, tall = art.length + 1 + below, dot = logo(x, wide, (...a) => p.put(...a));
  grid(0, wide, 0, tall, (u, v) => { const off = Math.min(v, tall - 1 - v), side = Math.min(u, wide - 1 - u); if (side + off < 1 + round) return; const on = art[v - 1]?.[u - 1 - round] === '#'; dot(u, y + v, ...(on ? colour : card)); });
};
// every one of them is a Prius, of course. The card is in the back window; in front sits whoever drives
const hired = (colour, name, print, card, [skin, hair, shirt], round = 0) => portrait(78, 34, p => {
  prius(p, 71, colour); p.ell(31, -18.6, 1.6, 1.9, skin, 4.4); p.ell(31.3, -20.2, 1.8, 1.1, hair, 1.4); p.box(29, -17, 34, -16, shirt, 4); sticker(p, 40, -22, LOGOS[name], print, card, round, 0);
});
const eatsArt = hired(GLACIER, 'eats', [WHITE, 7], [EMERALD, 4], [CLAY, DARK, NAVY]), rideArts = [hired(SLATE, 'uber', [DARK, 0], [WHITE, 7], [CEDAR, DARK, GREEN]), hired(BRICK, 'lyft', [MAGENTA, 5], [WHITE, 7], [CREAM, CLAY, SAGE], 1)];
// the light is on in there: they are looking for a house number
const cabinLight = (x, y) => { if (NIGHT.lamps) light(x, y, 20, [1, .92, .78], 1.75 * NIGHT.lamps, y + 20, {inside: true}); };
const EATSCAR = {wait: 12, speed: 74, body: 71, pullsIn: 320, name: 'eats', tall: 30, art: eatsArt, doors: [[22, 39]], get often() { return NIGHT.level > .5 ? 1 : 0; }, more(x, y) { const a = clock - DINNER.at; if (DINNER.plan && a > -.5 && a < DINNER.plan.secs + .5) fill(x + 27, x + 35, y - 23, y - 16, ink(GLASS, 2)); cabinLight(x + 49, y - 20); }};   // nobody orders before dark
const RIDECARS = ['uber', 'lyft'].map((name, i) => ({wait: 11, speed: 78, body: 71, pullsIn: 320, name, tall: 26, art: rideArts[i], doors: [[22, 39], [40, 54]], often: .6, more(x, y) { cabinLight(x + 49, y - 20); }}));
drives(EATSCAR); RIDECARS.forEach(drives);
