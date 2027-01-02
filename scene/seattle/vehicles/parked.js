/* ---------- the cars at the kerb, and ordinary traffic ---------- */
// The cars of the neighbourhood: the size of the drawing, the body, the length, and the colour. They drive by and they park, all equally likely. Most come in two colours.
// The scale is 15.4 dots to a metre, based on the real lengths of the van and the truck.
const MODELS = [
  [84, 40, classicFord, 78],
  [90, 40, truck, 82, SLATE],
  [90, 43, bus, 68, SAGE],
  [90, 43, bus, 68, SLATE],
  [76, 34, wagon, 73, CLAY],
  [76, 34, wagon, 73, NAVY, true],
  [76, 34, wagon, 73, BLUE, true],
  [64, 34, beetle, 62, BLUE],
  [64, 34, beetle, 62, DAFF],
  [64, 34, beetle, 62, SAGE],
  [58, 30, mini, 56, SLATE],
  [58, 30, mini, 56, TULIP, true],
  [58, 30, mini, 56, BUTTER],
  [80, 34, brick, 74, BUTTER],
  [80, 34, brick, 74, SAGE],
  [78, 34, prius, 71, WHITE],
  [78, 34, prius, 71, GLACIER],
  [78, 42, offroader, 66, GREEN],
  [78, 42, offroader, 66, CLAY],
  [52, 32, pint, 44, DAFF],
  [52, 32, pint, 44, LILAC],
  [78, 32, sedan, 71, WHITE],
  [78, 32, sedan, 71, SAGE],
].map(([w, h, body, long, ...how]) => ({
  body,
  w: long,
  art: portrait(w, h, (p) => body(p, long, ...how)),
}));
ordinary(...MODELS.map(({ art }) => art));
MODELS.push({ body: 'model s', w: 79, art: modelS });
// The spaces at the kerb: from, to, and the row. Cars can face in either direction, because nobody here gets a ticket for that.
const KERB = [
  { id: 0, x0: -34, x1: 51, y: 304 },
  { id: 1, x0: 54, x1: 140, y: 304 },
  { id: 2, x0: 482, x1: 590, y: 304 },
  { id: 3, x0: 594, x1: 684, y: 304 },
  { id: 5, x0: 536, x1: 624, y: 344, ours: true },
];
const parkedIn = ({ id, x0, x1, y }, { art, body, w }) => ({
  id,
  art,
  body,
  w,
  y,
  h: art.oy - inked(art)[2],
  turned: Math.random() < 0.5,
  x: Math.round(lerp(x0, x1 - w, rnd(0.3, 0.7))),
});
// The cars on the far side and on ours. The van and the truck only leave for their own gags (minivan.js, pickup.js, gags/store.js).
const FLEET = [],
  VAN = {
    id: 6,
    art: vanArt,
    x: 203,
    y: 343,
    w: 79,
    h: 27,
    doors: [
      [21, 31],
      [32, 50, 'slides'],
    ],
    moves(t, x, y) {
      slideDoor(t, x, y);
      carLoad(6, t, x, y);
    },
  },
  PARKED = [
    VAN,
    {
      id: 7,
      art: truckArt,
      x: 424,
      y: 343,
      w: 82,
      h: 30,
      doors: [
        [21, 34],
        [35, 49],
      ],
      moves(t, x, y) {
        tailgate(t, x, y);
        carLoad(7, t, x, y);
      },
    },
  ];
const sideOf = (spot) => (spot.ours ? PARKED : FLEET),
  taken = (spot) => sideOf(spot).some((c) => c.id === spot.id),
  allCars = () => [...FLEET, ...PARKED];
// Chooses a car that isn't here yet and that fits. No model appears twice.
const newcomer = (spot) => {
  const all = MODELS.filter(
    (m) => m.w <= spot.x1 - spot.x0 && !allCars().some((c) => c.body === m.body),
  );
  return all[(Math.random() * all.length) | 0];
};
{
  // Different cars on each visit, and always one free space for gags that need it.
  const gap = KERB[(Math.random() * KERB.length) | 0];
  for (const spot of shuffled([...KERB]))
    if (spot !== gap) sideOf(spot).push(parkedIn(spot, newcomer(spot)));
}
const beforeVan = (room, otherwise) =>
  onScreen(VAN.x - lookingAt().M, 20, -30) ? VAN.x - room : otherwise;
const carZone = (id, x, y, w, h) => {
  const n = 'car' + id,
    a = ago(n);
  zone(n, x, y - h, x + w, y);
  if (a < 1.25) torch(x, y - h * 0.5, 110, HEADLIGHT, 1.2 * during(a, 1.25, 0.35, 0.5), y + 1);
  if (a < 1.25 && ((a * 4) | 0) % 2 === 0) {
    sheen(x, y - h * 0.5, 7, 5, BEAM, 13); // Twice a second and no faster. The light that it throws on other things doesn't blink.
    put(x + w - 2, y - h * 0.55, ink(TAIL, 7));
    put(x + w - 2, y - h * 0.55 + 1, ink(TAIL, 7));
  }
};
const HONKS = new Map([
    [beetle, 'MEEP MEEP!'],
    [wagon, 'HONK HONK!'],
    [bus, 'AROOOGA!'],
    [mini, 'BEEP BEEP!'],
    [prius, '...'],
    [classicFord, 'HOOONK!'],
  ]),
  CARTALK = ['BEEP!', 'I HAVE NOT MOVED SINCE MARCH.', 'MY ALARM IS JUST LONELY.'],
  DRIVETALK = [
    'BEEP BEEP!',
    'CIRCLING THE BLOCK. IT IS CALLED A TRAINING LOOP.',
    'MY GPS IS HALLUCINATING A BRIDGE.',
    'NO PARKING ANYWHERE. I LIVE IN HERE NOW.',
  ];
clicks({
  car({ n, i }) {
    // Moving cars say other things than parked ones.
    const c = allCars().find((c) => c.id === +i),
      honk = c && HONKS.get(c.body),
      talk = c ? CARTALK : DRIVETALK;
    takeTurns(n, honk ? [honk, ...talk] : talk, 0, n + (c ? honk || '' : 'drives'));
  },
  bike: lines('DING DING!'),
});
