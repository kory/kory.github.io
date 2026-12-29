/* ---------- at the kerb, and whoever drives by on an ordinary day ---------- */
const carArt = portrait(58, 30, p => mini(p, 57, TAIL, true));
// at the kerb on our side
const PARKED = [{id: 5, art: carArt, x: 546, y: 344, w: 57, h: 21, turned: true}, {id: 6, art: vanArt, x: 203, y: 343, w: 79, h: 27, moves: slideDoor}, {id: 7, art: truckArt, x: 398, y: 343, w: 82, h: 30, moves: tailgate}];
ordinary(...shuffled([portrait(92, 40, p => classicFord(p, 86)), portrait(72, 32, p => wagon(p, 70, SAGE)), portrait(60, 32, p => beetle(p, 58, BLUE)), portrait(72, 32, p => wagon(p, 70, CLAY)), portrait(58, 30, p => mini(p, 56, SLATE)), portrait(60, 32, p => beetle(p, 58, DAFF)), portrait(72, 32, p => wagon(p, 70, NAVY, true)), portrait(58, 30, p => mini(p, 56, TULIP, true))]));
const beforeVan = (room, otherwise) => { const van = zoneOf('car6'); return van ? van.x0 - room : otherwise; };
const carZone = (id, x, y, w, h) => { const n = 'car' + id, a = ago(n); zone(n, x, y - h, x + w, y); if (a < 1.1 && (a * 6 | 0) % 2 === 0) { pool(x + 2, y - h * .5, 13, 4, 5, pack([255, 240, 170]), 13); put(x + w - 2, y - h * .55, ink(TAIL, 7)); put(x + w - 2, y - h * .55 + 1, ink(TAIL, 7)); } };
clicks({
  car: lines('BEEP!'),
  car0: lines('MEEP MEEP!'),
  car1: lines('HONK HONK!'),
  car2: lines('AROOOGA!'),
  car5: lines('BEEP BEEP!'),
  bike: lines('DING DING!'),
});
