/* ---------- at the kerb, and whoever drives by on an ordinary day ---------- */
// who lives around here: how big the drawing is, which body, how long it is, its colour. They drive by, every one as likely as any other, and they park. Two colours of most, one of a few
const MODELS = [
  [92, 40, classicFord, 86], [90, 40, truck, 82, SLATE], [84, 38, bus, 62, SAGE], [84, 38, bus, 62, SLATE], [72, 32, wagon, 70, CLAY], [72, 32, wagon, 70, NAVY, true], [72, 32, wagon, 70, BLUE, true], [60, 32, beetle, 58, BLUE], [60, 32, beetle, 58, DAFF], [60, 32, beetle, 58, SAGE], [58, 30, mini, 56, SLATE], [58, 30, mini, 56, TULIP, true], [58, 30, mini, 56, BUTTER],
  [78, 32, brick, 72, BUTTER], [78, 32, brick, 72, SAGE], [90, 38, prius, 84, WHITE], [90, 38, prius, 84, GLACIER], [78, 42, offroader, 66, GREEN], [78, 42, offroader, 66, CLAY], [52, 32, pint, 44, DAFF], [52, 32, pint, 44, LILAC], [82, 34, sedan, 76, WHITE], [82, 34, sedan, 76, SAGE],
].map(([w, h, body, long, ...how]) => ({body, w: long, art: portrait(w, h, p => body(p, long, ...how))}));
ordinary(...MODELS.map(({art}) => art)); MODELS.push({body: 'model s', w: 90, art: modelS});
// where there is room at the kerb: from, to, and the row. Which way they point is anybody's guess: on this street nobody has ever got a ticket for that
const KERB = [{id: 0, x0: -4, x1: 80, y: 304}, {id: 1, x0: 80, x1: 170, y: 304}, {id: 2, x0: 482, x1: 590, y: 304}, {id: 3, x0: 594, x1: 684, y: 304}, {id: 5, x0: 536, x1: 624, y: 344, ours: true}];
const parkedIn = ({id, x0, x1, y}, {art, body, w}) => ({id, art, body, w, y, h: art.oy - inked(art)[2], turned: Math.random() < .5, x: Math.round(lerp(x0, x1 - w, rnd(.3, .7)))});
// over there, and on our side. The van and the truck never move: they have things to do (minivan.js, pickup.js)
const FLEET = [], VAN = {id: 6, art: vanArt, x: 203, y: 343, w: 79, h: 27, moves: slideDoor}, PARKED = [VAN, {id: 7, art: truckArt, x: 424, y: 343, w: 82, h: 30, moves: tailgate}];
const sideOf = spot => spot.ours ? PARKED : FLEET, taken = spot => sideOf(spot).some(c => c.id === spot.id), allCars = () => [...FLEET, ...PARKED];
// somebody who isn't here yet, and who fits in there. Never two of a kind
const newcomer = spot => { const all = MODELS.filter(m => m.w <= spot.x1 - spot.x0 && !allCars().some(c => c.body === m.body)); return all[Math.random() * all.length | 0]; };
{ // other cars every time the page opens, and always one gap: somebody will need it
  const gap = KERB[Math.random() * KERB.length | 0]; for (const spot of shuffled([...KERB])) if (spot !== gap) sideOf(spot).push(parkedIn(spot, newcomer(spot)));
}
const beforeVan = (room, otherwise) => { const van = VAN.x - lookingAt().M; return onScreen(van, 20, -30) ? van - room : otherwise; };
const carZone = (id, x, y, w, h) => { const n = 'car' + id, a = ago(n); zone(n, x, y - h, x + w, y); if (a < 1.1 && (a * 6 | 0) % 2 === 0) { pool(x + 2, y - h * .5, 13, 4, 5, pack([255, 240, 170]), 13); put(x + w - 2, y - h * .55, ink(TAIL, 7)); put(x + w - 2, y - h * .55 + 1, ink(TAIL, 7)); } };
const HONKS = new Map([[beetle, 'MEEP MEEP!'], [wagon, 'HONK HONK!'], [bus, 'AROOOGA!'], [mini, 'BEEP BEEP!'], [prius, '...'], [classicFord, 'HOOONK!']]), CARTALK = ['BEEP!', 'I HAVE NOT MOVED SINCE MARCH.', 'MY ALARM IS JUST LONELY.'];
clicks({
  car({n, i}) { const c = allCars().find(c => c.id === +i), honk = c && HONKS.get(c.body); takeTurns(n, honk ? [honk, ...CARTALK] : CARTALK, 0, n + (honk || '')); },
  bike: lines('DING DING!'),
});
