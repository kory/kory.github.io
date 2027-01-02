/* ---------- paints one frame, back to front. L, M and N are the left edge in the world for the sky, the street and our garden ---------- */
// Everything distant or slow: the sky, mountains, water, houses and windows. Gags can add drawings at each drawOnto.
const LANTERNOFF = drawing(6, 9, 0, 0, (p) =>
  p.box(0, 0, 6, 9, SLATE, (x, y) => 1 + ((x + y) & 1)),
);
function paintFar(t, { L, M, midShift, living: s }) {
  const shore = HORIZON + oy - 1;
  spotAt('peaks', 0, 0, HORIZON - 46, W, HORIZON - 8);
  paintSky(t, L);
  dreamSky(t);
  nightSky(t, L, () => northernLights(t, L));
  theSun(t, L);
  if (playing(dream, t)) theSun(t, L, 74);
  const star = firstStar(t, L);
  drawOnto('behindRange', t, L);
  theRange(L);
  drawOnto('mountains', t, L);
  drawClouds(t, L);
  paintWater(t, L, shore);
  sunOnWater(t, L, shore);
  moonOnWater(t, L, shore, starX() - L);
  auroraOnWater(t, L, shore);
  farShore(L, shore);
  inBeat(0, () => carrier(t, L, shore));
  drawOnto('behindShip', t, L, shore);
  inBeat(20, () => freighter(t, L, shore));
  drawOnto('offshore', t, L, shore);
  sails(t, L, shore);
  inBeat(40, () => waterTaxi(t, L, shore));
  inBeat(60, () => ferry(t, L, shore));
  drawOnto('sea', t, L, shore);
  mirrored(t, shore, L);
  star();
  const near = planeIsNear(t);
  if (near) flock(t, L);
  inBeat(0, () => plane(t, L));
  if (!near) flock(t, L); // The geese are further away than the plane, except when the plane is right above us.

  for (const z of ZONES) z.behind = M; // Everything so far was behind the houses, so a click on a house no longer reaches a boat.
  drawOnto('trees', t, M);
  LIGHTS.forEach(({ 0: x0, 1: y0, 2: x1, 3: y1, gone }, i) => {
    if (!gone) spotAt('window' + i, M, x0 - 1, y0 - 1, x1, y1);
  });
  FLEET.forEach((c) => spotAt('car' + c.id, M, c.x, c.y - c.h, c.x + c.w, c.y));
  layer(mid, midShift, t);
  for (const c of FLEET) parkedShade(c, M);
  lamps(t, M);
  onlyToday(t, () => indoors(s, M));
  chevyGarage(t, M);
  gulls(s, M);
  drawOnto('houses', t, M); // Whatever a crane carries past the birds on the roofs is nearer than they are.
}
// Everything that stands or moves on the street and in our garden. The order of these calls doesn't matter, because the engine sorts them from far to near (inDepth, gpu.js).
function paintNear(t, view) {
  const s = view.living;
  inDepth(() => theStreet(t, s, view));
  raisedBy(NARROW, () => {
    layer(near, view.nearShift, t);
    inDepth(() => theGarden(t, s, view));
  });
} // s: the time for everybody who is alive.
// Each is a separate thing (apart, gpu.js), so that its depth doesn't affect its neighbours.
function theStreet(t, s, { M, N, midShift, nearShift }) {
  const unlit = parkedInks(),
    parked = (c, inks) =>
      facing(c.turned, c.x - M, c.w, () =>
        inBeat(c.x, () => {
          blit(c.art, c.x - M, c.y + oy, 1, inks);
          if (c.moves) c.moves(t, c.x - M, c.y + oy);
        }),
      );
  // Across the street.
  apart(
    () => paperclips(t, oy, FAR),
    () => flags(t, M),
    () => eagle(s, M),
    () => yardLantern(t, M),
    () => doors(t, M),
    () => drawOnto('lawn', s, M),
    () => walkers(0, t, M),
    () => drawOnto('farPavement', s, M),
    () => drawOnto('verge', s, M),
    () => drawTree(TREES[3], midShift, t),
    ...FLEET.map((c) => () => {
      inWorld('parkedCar', t, () => parked(c, unlit), c, M);
      if (ago('car' + c.id) < 1.25)
        facing(c.turned, c.x - M, c.w, () => carZone(c.id, c.x - M, c.y + oy, c.w, c.h * 0.9));
    }),
    () => smokeFrom(46, 187, t, M),
    () => smokeFrom(398, 191, t + 9, M),
    () => smokeFrom(183, 169, t + 4, M, { row: 243 }),
    () => smokeFrom(-23, 170, t + 13, M, { row: 243 }),
    () => paperclips(t, oy, STREETWARD),
    () => drawOnto('gutter', s, M),
    () => passing(t, M),
    () => drawOnto('road', s, M),
  );

  // Our side of the street.
  raisedBy(NARROW, () => {
    for (const c of PARKED) parkedShade(c, M);
    apart(
      ...PARKED.map(
        (c) => () =>
          inWorld(
            'parkedCar',
            t,
            () => {
              parked(c, c.id === 7 && playing(dream, t) ? parkedInks(PURPLE()) : unlit);
              facing(c.turned, c.x - M, c.w, () => carZone(c.id, c.x - M, c.y + oy, c.w, c.h));
            },
            c,
            M,
          ),
      ),
      () => {
        throwShade(bikeArt, 423 - N, 356 + oy, 1, N);
        blit(bikeArt, 423 - N, 356 + oy);
        spotAt('bike0', N, 415, 343, 431, 358);
      },
      () => bunnies(0, s, M),
      () => drawOnto('kerb', s, M),
      () => drawTree(TREES[0], nearShift, t),
      () => paperclips(t, oy + NARROW, PAVEMENT),
      () => climber(s, N, false),
      () => walkers(1, t, N),
      () => drawOnto('pavement', s, N),
    );
  });
}
function theGarden(t, s, { N, nearShift }) {
  apart(
    () => {
      if (lampOn) lantern(t, N);
      else groundedAt(398 + oy, () => spun(LANTERNOFF, 429 - N, 351 + oy, 0, 1, 1));
    },
    () => climber(s, N, true),
    () => tableLights(t, N),
    () => inBeat(HOME.x, () => driveway(t, N)),
    () => bunnies(1, s, N),
    () => patio(s, N),
    () => cat(s, N),
    () => picnic(s, N),
    () => tableLamps(t, N),
  );
  if (!BED.mom) {
    zone('picnic', spot[0] - 36, spot[1] - 27, spot[0] + (seated() ? 8 : 34), spot[1] + 6);
    if (!kidsOut()) ZONES[ZONES.length - 1].head = spot[0];
  }
  if (seated()) zoneAt('kory', spot[0] + 16, spot[1], 7, 27, 1);
  apart(
    ...[1, 2, 4].map((i) => () => drawTree(TREES[i], nearShift, t)),
    () => birds(s, N, true),
    () => drawOnto('path', s, N),
    () => {
      if (!petting(t)) kory(s, N);
    },
    () => pupRun(s, N),
    () => {
      if (petting(t)) kory(s, N);
    },
    () => birdhouse(t, N),
    () => birds(s, N, false),
    () => drawOnto('hands', s, N),
    () => paperclips(t, oy + NARROW, GARDEN),
    () => petals(t, N),
    () => fireflies(t, N),
    () => butterflies(t, N),
  );
  spotAt('birdhouse', N, 363, 343, 374, 364);
  raisedBy(-NARROW, () =>
    apart(
      () => onlyToday(t, () => clipsAloft(t, oy)),
      () => drawOnto('air', s, N),
    ),
  );
}
// Falling petals, in front of the tree they come from: [tree, the range where they start, how far they fall].
const FALLING = [
  [4, 484, 584, 338, 368, 58],
  [1, 319, 405, 298, 336, 90],
];
function petals(t, L) {
  for (let i = 0; i < 40; i++) {
    const q = (t * (0.035 + cell(i, 60) * 0.03) + cell(i, 61)) % 1;
    if (q >= 0.9) continue;
    const [tree, x0, x1, y0, y1, drop] = FALLING[i & 1],
      c = (q) => (i & 1 ? ink(WHITE, q) : ink(K.PINK, q));
    const x =
        lerp(x0, x1, cell(i, 62)) +
        q * drop * adrift() * (0.6 + cell(i, 63)) +
        Math.sin(t * 1.3 + i) * 5 -
        L,
      y = lerp(y0, y1, cell(i, 64)) + q * drop + oy;
    groundedAt(TREES[tree].y + 1 + oy, () => {
      put(x, y, c(6));
      if (Math.sin(t * 4 + i) > 0) put(x + 1, y, c(5));
    });
  }
}
