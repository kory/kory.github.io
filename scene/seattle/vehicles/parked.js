/* ---------- at the kerb, and whoever drives by on an ordinary day ---------- */
// who lives around here: how big the drawing is, which body, how long it is, its colour. They drive by, every one as likely as any other, and they park. Two colours of most, one of a few
// All to one scale, 15.4 dots to a metre: that is how long the van and the truck are, which are the real ones
const MODELS = [
  [84, 40, classicFord, 78], [90, 40, truck, 82, SLATE], [90, 43, bus, 68, SAGE], [90, 43, bus, 68, SLATE], [76, 34, wagon, 73, CLAY], [76, 34, wagon, 73, NAVY, true], [76, 34, wagon, 73, BLUE, true], [64, 34, beetle, 62, BLUE], [64, 34, beetle, 62, DAFF], [64, 34, beetle, 62, SAGE], [58, 30, mini, 56, SLATE], [58, 30, mini, 56, TULIP, true], [58, 30, mini, 56, BUTTER],
  [80, 34, brick, 74, BUTTER], [80, 34, brick, 74, SAGE], [78, 34, prius, 71, WHITE], [78, 34, prius, 71, GLACIER], [78, 42, offroader, 66, GREEN], [78, 42, offroader, 66, CLAY], [52, 32, pint, 44, DAFF], [52, 32, pint, 44, LILAC], [78, 32, sedan, 71, WHITE], [78, 32, sedan, 71, SAGE],
].map(([w, h, body, long, ...how]) => ({body, w: long, art: portrait(w, h, p => body(p, long, ...how))}));
ordinary(...MODELS.map(({art}) => art)); MODELS.push({body: 'model s', w: 79, art: modelS});
// where there is room at the kerb: from, to, and the row. Which way they point is anybody's guess: on this street nobody has ever got a ticket for that
const KERB = [{id: 0, x0: -34, x1: 51, y: 304}, {id: 1, x0: 54, x1: 140, y: 304}, {id: 2, x0: 482, x1: 590, y: 304}, {id: 3, x0: 594, x1: 684, y: 304}, {id: 5, x0: 536, x1: 624, y: 344, ours: true}];
const parkedIn = ({id, x0, x1, y}, {art, body, w}) => ({id, art, body, w, y, h: art.oy - inked(art)[2], turned: Math.random() < .5, x: Math.round(lerp(x0, x1 - w, rnd(.3, .7)))});
// over there, and on our side. The van and the truck never move: they have things to do (minivan.js, pickup.js)
const FLEET = [], VAN = {id: 6, art: vanArt, x: 203, y: 343, w: 79, h: 27, moves(t, x, y) { slideDoor(t, x, y); carLoad(6, t, x, y); }}, PARKED = [VAN, {id: 7, art: truckArt, x: 424, y: 343, w: 82, h: 30, moves(t, x, y) { tailgate(t, x, y); carLoad(7, t, x, y); }}];
const sideOf = spot => spot.ours ? PARKED : FLEET, taken = spot => sideOf(spot).some(c => c.id === spot.id), allCars = () => [...FLEET, ...PARKED];
// somebody who isn't here yet, and who fits in there. Never two of a kind
const newcomer = spot => { const all = MODELS.filter(m => m.w <= spot.x1 - spot.x0 && !allCars().some(c => c.body === m.body)); return all[Math.random() * all.length | 0]; };
{ // other cars every time the page opens, and always one gap: somebody will need it
  const gap = KERB[Math.random() * KERB.length | 0]; for (const spot of shuffled([...KERB])) if (spot !== gap) sideOf(spot).push(parkedIn(spot, newcomer(spot)));
}
const beforeVan = (room, otherwise) => { const van = VAN.x - lookingAt().M; return onScreen(van, 20, -30) ? van - room : otherwise; };
const carZone = (id, x, y, w, h) => { const n = 'car' + id, a = ago(n); zone(n, x, y - h, x + w, y); if (a < 1.25) torch(x, y - h * .5, 110, HEADLIGHT, 1.2 * during(a, 1.25, .35, .5), y + 1); if (a < 1.25 && (a * 4 | 0) % 2 === 0) { sheen(x, y - h * .5, 7, 5, BEAM, 13);   // twice a second, no faster, and what it lights up never blinks at all
  put(x + w - 2, y - h * .55, ink(TAIL, 7)); put(x + w - 2, y - h * .55 + 1, ink(TAIL, 7)); } };
const HONKS = new Map([[beetle, 'MEEP MEEP!'], [wagon, 'HONK HONK!'], [bus, 'AROOOGA!'], [mini, 'BEEP BEEP!'], [prius, '...'], [classicFord, 'HOOONK!']]), CARTALK = ['BEEP!', 'I HAVE NOT MOVED SINCE MARCH.', 'MY ALARM IS JUST LONELY.'], DRIVETALK = ['BEEP BEEP!', 'CIRCLING THE BLOCK. IT IS CALLED A TRAINING LOOP.', 'MY GPS IS HALLUCINATING A BRIDGE.', 'NO PARKING ANYWHERE. OUT OF MEMORY.'];
clicks({
  car({n, i}) {                                      // whoever is on the road doesn't talk like somebody who has been parked for months
    const c = allCars().find(c => c.id === +i), honk = c && HONKS.get(c.body), talk = c ? CARTALK : DRIVETALK; takeTurns(n, honk ? [honk, ...talk] : talk, 0, n + (c ? honk || '' : 'drives'));
  },
  bike: lines('DING DING!'),
});
