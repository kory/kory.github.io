/* ---------- one frame, back to front. L, M and N: the world x of the left edge, for the sky, the street and our garden ---------- */
// everything far or slow: sky, mountains, water, houses, windows. The places where gags can add something are the ones named in drawOnto
const LANTERNOFF = drawing(6, 9, 0, 0, p => p.box(0, 0, 6, 9, SLATE, (x, y) => 1 + (x + y & 1)));
function paintFar(t, {L, M, midShift}) {
  const shore = HORIZON + oy - 1; spotAt('peaks', 0, 0, HORIZON - 46, W, HORIZON - 8);
  paintSky(t, L); dreamSky(t); nightSky(t, L, () => northernLights(t, L)); theSun(t, L); if (playing(dream, t)) theSun(t, L, 74); const star = firstStar(t, L); theRange(L); drawOnto('mountains', t, L); { const v = HORIZON + oy - PANO.h + 1; if (hillArt) auroraWash(t, v, v + PANO.h, [hillArt, dotAt(X0 - L - look * .7), v]); }
  drawClouds(t, L); paintWater(t, L, shore); sunOnWater(t, L, shore); moonOnWater(t, L, shore, starX() - L); auroraOnWater(t, L, shore); farShore(L, shore);
  inBeat(0, () => carrier(t, L, shore)); drawOnto('behindShip', t, L, shore); inBeat(20, () => freighter(t, L, shore)); drawOnto('offshore', t, L, shore); sails(t, L, shore); inBeat(40, () => waterTaxi(t, L, shore)); inBeat(60, () => ferry(t, L, shore)); drawOnto('sea', t, L, shore); star(); const near = planeIsNear(t); if (near) flock(t, L); inBeat(0, () => plane(t, L)); if (!near) flock(t, L);   // the geese are further off than the plane only when it is right overhead

  for (const z of ZONES) z.behind = M;                // so far it has all been behind the houses, and a click on a house is not a click on the boat
  drawOnto('trees', t, M); LIGHTS.forEach(([x0, y0, x1, y1], i) => spotAt('window' + i, M, x0 - 1, y0 - 1, x1, y1)); FLEET.forEach((c, i) => spotAt('car' + i, M, c.x, c.y - c.h, c.x + c.w, c.y));
  layer(mid, midShift, t); windowLight(M); groundShade(M); shadeTrees(0, 318, M); for (const c of FLEET) parkedShade(c, M, c.y, .4);
  auroraWash(t, shore, H); lamps(t, M); ages(t, () => indoors(t, M)); chevyGarage(t, M); drawOnto('houses', t, M); gulls(t, M);
}
// and everything that moves
function paintNear(t, {L, M, N, midShift, nearShift}) {
  // across the street
  for (const d of DOORS) lamp(d.x + 4 - M, d.foot - 14 + oy, 52, .34, d.foot + 6 + oy);   // every porch
  paperclips(t, oy, FAR); flags(t, M); eagle(t, M); doors(t, M); drawOnto('lawn', t, M); walkers(0, t, M); const unlit = parkedInks(); drawOnto('farPavement', t, M); drawOnto('verge', t, M); ages(t, () => { for (const c of FLEET) facing(c.turned, c.x - M, c.w, () => blit(c.art, c.x - M, c.y + oy, unlit)); }, () => FLEET.forEach((c, i) => antique(c, M, i)));
  drawTree(TREES[3], midShift, t); smokeFrom(46, 187, t, M); smokeFrom(398, 191, t + 9, M); smokeFrom(183, 169, t + 4, M); smokeFrom(-23, 170, t + 13, M); paperclips(t, oy, STREETWARD); drawOnto('gutter', t, M); passing(t, M); drawOnto('road', t, M);
  FLEET.forEach((c, i) => { if (ago('car' + i) < 1.1) facing(c.turned, c.x - M, c.w, () => carZone(i, c.x - M, c.y + oy, c.w, c.h * .9)); });

  // our side of the street
  oy -= NARROW;
  for (const c of PARKED) parkedShade(c, M, c.y - 18); shadeTrees(318, 372, M);
  ages(t, () => { for (const c of PARKED) facing(c.turned, c.x - M, c.w, () => inBeat(c.x, () => { blit(c.art, c.x - M, c.y + oy, c.id === 7 && playing(dream, t) ? parkedInks(PURPLE()) : unlit); if (c.moves) c.moves(t, c.x - M, c.y + oy); carZone(c.id, c.x - M, c.y + oy, c.w, c.h); })); }, () => PARKED.forEach((c, i) => antique(c, M, 4 + i))); throwShade(bikeArt, 410 - M, 354 + oy, 1, 346, M); stamp(bikeArt, 410 - M, 354 + oy);
  spotAt('bike0', M, 402, 341, 418, 356);
  bunnies(0, t, M); drawOnto('kerb', t, M); drawTree(TREES[0], nearShift, t); paperclips(t, oy + NARROW, PAVEMENT); climber(t, N, false); walkers(1, t, N); drawOnto('pavement', t, N);

  // our garden
  layer(near, nearShift, t); shadeTrees(372, 999, N); spotAt('urn', N, 141, 353, 163, 391); spotAt('lamp', N, 424, 343, 441, 399); spotAt('birdhouse', N, 363, 343, 374, 364);
  if (lampOn) { lantern(t, N); lamp(432 - N, 356 + oy, 104, .85, 397 + oy); } else spun(LANTERNOFF, 429 - N, 351 + oy, 0, 1, 1, LUT);
  climber(t, N, true); tableLights(t, N); inBeat(HOME.x, () => driveway(t, N)); bunnies(1, t, N); patio(t, N); cat(t, N); picnic(t, N); tableLamps(t, N); zone('picnic', spot[0] - 36, spot[1] - 27, spot[0] + (seated() ? 8 : 34), spot[1] + 6); if (!kidsOut()) ZONES[ZONES.length - 1].head = spot[0]; if (seated()) zoneAt('kory', spot[0] + 16, spot[1], 7, 27, 1); for (const i of [4, 2, 1]) drawTree(TREES[i], nearShift, t);
  birds(t, N, true); drawOnto('path', t, N); if (!petting(t)) kory(t, N); pupRun(t, N); spotAt('angel', N, 201, 374, 223, 410); spotAt('bath', N, 394, 374, 424, 405);   // these stand in front of the dog, so they get the click
  if (petting(t)) kory(t, N); birdhouse(t, N); birds(t, N, false); drawOnto('hands', t, N); paperclips(t, oy + NARROW, GARDEN); fireflies(t, N); petals(t, N); butterflies(t, N);
  spotAt('blossom1', N, 291, 296, 405, 376, PINKS); spotAt('leaves2', N, -40, 335, 46, 392, MAPLES); spotAt('leaves0', N, 222, 255, 352, 340, GREENS); spotAt('blossom3', N, 480, 333, 592, 390, ROSES); spotAt('bench', N, 498, 387, 527, 403); spotAt('leaves4', N, 510, 200 + NARROW, 625, 275 + NARROW, GREENS);
  oy += NARROW; clipsAloft(t, oy);

  drawOnto('air', t, N);
}
function petals(t, L) { for (let i = 0; i < 40; i++) { const q = (t * (.035 + cell(i, 60) * .03) + cell(i, 61)) % 1, x = (i & 1 ? 319 : 480) + cell(i, 62) * 100 - q * 60 * (.6 + cell(i, 63)) + Math.sin(t * 1.3 + i) * 5 - L, y = 290 + cell(i, 64) * 40 + q * 90 + oy; if (q < .9) { const c = q => i & 1 ? ink(WHITE, q) : folk(K.PINK, q); put(x, y, c(6)); if (Math.sin(t * 4 + i) > 0) put(x + 1, y, c(5)); } } }
