/* ---------- at the kerb, and whoever drives by on an ordinary day ---------- */
const carArt = portrait(58, 30, p => mini(p, 57, TAIL, true));
// at the kerb on our side
const PARKED = [{id: 5, art: carArt, x: 546, y: 344, w: 57, h: 21, turned: true}, {id: 6, art: vanArt, x: 203, y: 343, w: 79, h: 27, moves: slideDoor}, {id: 7, art: truckArt, x: 424, y: 343, w: 82, h: 30, moves: tailgate}];
// who drives by: every one as likely as any other. Two colours of most, one of a few
ordinary(...[
  [92, 40, classicFord, 86], [90, 40, truck, 82, SLATE], [84, 38, bus, 62, SAGE], [72, 32, wagon, 70, CLAY], [72, 32, wagon, 70, NAVY, true], [60, 32, beetle, 58, BLUE], [60, 32, beetle, 58, DAFF], [58, 30, mini, 56, SLATE], [58, 30, mini, 56, TULIP, true],
  [78, 32, brick, 72, BUTTER], [78, 32, brick, 72, SAGE], [74, 34, hybrid, 66, WHITE], [74, 34, hybrid, 66, BLUE], [78, 42, offroader, 66, GREEN], [78, 42, offroader, 66, CLAY], [52, 32, pint, 44, DAFF], [52, 32, pint, 44, LILAC],
].map(([w, h, body, ...how]) => portrait(w, h, p => body(p, ...how))));
const beforeVan = (room, otherwise) => { const van = PARKED[1].x - lookingAt().M; return onScreen(van, 20, -30) ? van - room : otherwise; };
const carZone = (id, x, y, w, h) => { const n = 'car' + id, a = ago(n); zone(n, x, y - h, x + w, y); if (a < 1.1 && (a * 6 | 0) % 2 === 0) { pool(x + 2, y - h * .5, 13, 4, 5, pack([255, 240, 170]), 13); put(x + w - 2, y - h * .55, ink(TAIL, 7)); put(x + w - 2, y - h * .55 + 1, ink(TAIL, 7)); } };
clicks({
  car: lines('BEEP!', 'I HAVE NOT MOVED SINCE MARCH.', 'MY ALARM IS JUST LONELY.'),
  car0: lines('MEEP MEEP!'),
  car1: lines('HONK HONK!'),
  car2: lines('AROOOGA!'),
  car5: lines('BEEP BEEP!'),
  bike: lines('DING DING!'),
});
