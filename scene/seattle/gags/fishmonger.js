/* ---------- a fishmonger throws a salmon, as at Pike Place Market, but another customer always catches it ---------- */
const MONGER = {
    h: 21,
    top: K.TEAL,
    leg: K.INK,
    skin: K.SKINA,
    hair: K.BROWN,
    apron: 1,
    hat: K.GOLD,
    poses: {},
  },
  FISH = { at: -99 },
  salmonArt = drawing(9, 3, 4, 1, (p) => {
    for (let i = -4; i <= 4; i++)
      for (let v = -1; v <= 1; v++)
        if (i > 2 || i < -3 || Math.abs(v) <= 1 - Math.abs(i) * 0.1 || !v)
          p.put(i, v, v < 0 ? K.GREY : K.PINK, i < -3 ? 3 : 6);
  }),
  salmon = (x, y, a) => spun(salmonArt, x, y, a);
const ICE = drawing(20, 12, 10, 10, (p) => {
  p.box(-8, -6, 8, 0, K.DENIM, 5);
  p.box(-9, -8, 9, -5, K.SNOW, 6);
  for (const [x, m] of [
    [-6, K.PINK],
    [-1, K.GREY],
    [4, K.PINK],
  ]) {
    p.box(x, -8, x + 4, -7, m, 6);
    p.put(x, -8, K.INK, 1);
  }
});
const packing = (t) => {
  const a = t - HOMETIME.at;
  return HOMETIME.on ? Math.max(0, a - 2.6) * 32 : Math.max(0, 9 - a) * 32;
}; // How far he has gone along the pavement. He goes home at nightfall or in the rain, and comes back later.
function fishmonger(t, L) {
  const gone = packing(t),
    X = 203 - gone - L,
    Y = 293 + oy + Math.round(smooth(0, 14, gone) * 6),
    a = t - FISH.at; // He pushes the stand along the gutter, because people walk on the sidewalk.
  if (gone > 700) return;
  if (HOMETIME.on && firstIn(FISH, 'shuts', HOMETIME.at) && t - HOMETIME.at < 1)
    say(HOMETIME.rain ? 'THE FISH LOVE THIS. I DO NOT.' : 'SOLD OUT! GOODNIGHT!', 'monger', 0.8);
  if (!onScreen(X, 24)) return;
  const away = cooking(timeOf(COOK, t)) > 0;
  if (gone && !away) {
    const f = (t * 7) & 3;
    place(
      once(MONGER.poses, 'walk' + f, () => resident(MONGER, f, true)),
      X + 13,
      Y,
      1,
      L,
    );
  } else if (!away)
    place(
      once(MONGER.poses, a < 1.4 ? 1 : 0, () => resident(MONGER, 0, a >= 1.4)),
      X + 9,
      Y - 2,
      1,
      L,
    );
  const bump = gone && (t * 9) & 1 ? 1 : 0;
  place(ICE, X, Y, 1, L, (gone ? 1 : 0) + bump);
  if (gone) for (const u of [-6, 5]) fill(X + u, X + u + 2, Y - 1, Y + 1, ink(K.INK, 2));
  if (!away) zoneAt('monger', X + 3, Y, 13, 23, 0); // The ice chest has wheels.
}
function flyingFish(t, L) {
  // It flies over the traffic.
  const X = 203 - L,
    Y = 293 + oy,
    a = t - FISH.at;
  if (a > 0.3 && a < 1.7 && FISH.to) {
    const [x1, y1] = FISH.to;
    salmon(...inAnArc((a - 0.3) / 1.4, [X + 12, Y - 20], [x1 - L, y1 + oy], 34), a * 9);
  }
}
onto('farPavement', fishmonger, -2);
onto('road', flyingFish, 1);
gag('monger', {
  hint: 'I HEAR THE FISH ARE FLYING TODAY.',
  minor: true,
  title: 'CATCH OF THE DAY',
  about: 'The fishmonger throws a salmon, and a gull gets it first.',
  on: () => clock - FISH.at < 2,
  start({ n }) {
    if (cooking(timeOf(COOK)) > 0) {
      takeTurns(
        n,
        [
          'DO YOU MIND? I AM SEARING.',
          'MEDIUM RARE IS 83 DEGREES. JUNCTION TEMPERATURE.',
          'BEST GRILL I EVER HAD. IT ALSO WRITES EMAILS.',
        ],
        0,
        'chef',
      );
      return;
    }
    if (packing(clock)) {
      say(
        HOMETIME.on
          ? HOMETIME.rain
            ? 'CLOSED! BACK WHEN IT DRIES UP. SO, JULY.'
            : 'CLOSED! EVEN THE FISH ARE ASLEEP.'
          : 'FRESH FISH IN A MINUTE!',
        n,
      );
      return;
    }
    if (clock - FISH.at < 3) return;
    const i = (Math.random() * 2) | 0;
    FISH.at = clock;
    FISH.to = GULLS[i].now;
    takeTurns(n, [
      'ONE KING SALMON, FLYING AWAY!',
      'SO FRESH IT OWES ME MONEY!',
      'HE WAS THIS BIG! HE IS STILL THIS BIG!',
    ]);
    say('MINE!', 'gull' + i, 1.7);
  },
});
sighting('packing', {
  minor: true,
  title: 'OUT OF STOCK',
  about: 'The fishmonger packs up and wheels his stall home.',
  clue: 'WATCH THE FISH STALL WHEN IT GETS DARK. OR WET.',
  on: () => HOMETIME.on && packing(clock) > 20 && packing(clock) < 300 && visible(zoneOf('monger')),
});
