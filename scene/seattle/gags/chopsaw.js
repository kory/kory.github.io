/* ---------- every third time or so there is no Bel Air in the garage door, but somebody with a chop saw and a plan ---------- */
const SAWYER = {h: 26, top: K.RED, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN, silver: 1, slim: 1.2, push: 1}, SAWING = act(25.2, {deck: [], cut: 0}), CUTS = [6, 10.2, 14.4], CUTTING = 1.7, PLANK = 27;
// where he works: just outside the garage. As on the far side of the street
const BENCH = [283, 250], INGARAGE = [287, 242];
const sawArt = sheet(30, 30, 12, 27, (p, down) => {   // a stand with crossed legs, the table, and the arm with the blade. down: 0 up, 3 all the way through
  p.line(-7, 0, 6, -10, K.GREY, 4); p.line(7, 0, -6, -10, K.GREY, 5); p.box(-9, -12, 10, -10, K.INK, 4); p.box(-9, -12, 10, -11, K.GREY, 5); p.box(-9, -15, -7, -12, K.INK, 3);   // the fence
  const y = -21 + down * 2; p.tube(8, -13, 5, y + 1, 1.2, 1, K.INK, 4); p.ell(0, y, 4.6, 4.6, K.GREY, 6.4, 0, .4); p.ell(0, y, 1.2, 1.2, K.INK, 3); p.poly([[-5, y + .5], [-4.6, y - 3], [0, y - 5.4], [4.6, y - 3], [5, y + .5]], K.GOLD, 5); p.box(2, y - 5, 7, y - 2, K.GOLD, 4); p.box(-7, y - 5, -3, y - 3, K.INK, 3);   // blade, guard, motor, handle
});
function chopping(t, L) {
  const s = SAWING, a = t - s.at; if (!playing(s, t)) return; const out = smooth(1.2, 3.6, a) * (1 - smooth(21.4, 23.6, a)), moving = out > 0 && out < 1; if (out <= 0) return;
  const x = lerp(INGARAGE[0], BENCH[0], out) - L, y = Math.round(lerp(INGARAGE[1], BENCH[1], out)) + oy, now = CUTS.findIndex(c => a >= c && a < c + CUTTING), q = now < 0 ? 0 : (a - CUTS[now]) / CUTTING, down = now < 0 ? 0 : Math.round(3 * smooth(0, .3, q) * (1 - smooth(.75, 1, q))), done = CUTS.filter(c => a > c + CUTTING * .72).length, bench = x + 15;
  if (NIGHT.level) light(288 - L, 230 + oy, 44, [1, .78, .48], .9 * out * NIGHT.level, y + 2);   // the bulb in the garage
  const man = pose(SAWYER, moving ? footing(t * 1.1) : -1, person), draw = () => {
    place(man, x, y, 1, 270, L, .4, 6, down && t * 22 & 1 ? 1 : 0); groundedAt(y + 1, () => blit(sawArt(down), bench, y + 1, FLUT));
    if (!moving && a < 21) { const left = PLANK - done * 6; groundedAt(y + 1, () => { fill(bench - left + 4, bench + 4, y - 13, y - 11, folk(K.TAN, 6)); fill(bench - left + 4, bench + 4, y - 11, y - 10, folk(K.TAN, 3)); }); }   // what is left of the plank
  };
  if (out < .12) within(278 - L, 296 - L, draw); else draw();                     // he comes out of the dark
  if (!moving) CUTS.forEach((c, i) => { const f = a - c - CUTTING * .72; if (f < 0 || a > 21.6) return; const fall = Math.min(1, f / .35), X = bench + 6 + i * 4 + fall * 4, Y = lerp(y - 12, y + 1 + i % 2, fall * fall); fill(X, X + 5, Y - 2, Y, folk(K.TAN, 6)); fill(X, X + 5, Y, Y + 1, folk(K.TAN, 3)); });   // and what isn't
  if (down > 1) stream(t, 26, .8, (k, i) => put(bench + 3 + k * (8 + cell(i, 731) * 14), y - 13 - arch(k) * (3 + cell(i, 732) * 8) + k * k * 10, folk(K.TAN, 5 + (i & 1)), 15 * (1 - k) | 0), 730);   // sawdust
  zoneAt('sawyer', x, y, 6, 26, 1); zone('chopsaw', bench - 9, y - 25, bench + 11, y + 1);
}
onto('lawn', chopping, 2);
const TODAY = () => { const s = SAWING; if (!s.deck.length) s.deck = shuffled([true, false, false]); return s.deck.pop(); };
gag('garage', {
  hello: 'RATTLE RATTLE!', where: ['lawn'], hint: 'WONDER WHAT IS IN THAT GARAGE.', on: () => playing(SAWING), during: 'VRRRRR!',
  when: () => playing(SAWING) || !shutter.open && !GARAGE.out && !engaged(['lawn']) && TODAY(), otherwise: e => { shutter.secs = 10; rollOut(e); },
  start() {
    Object.assign(SAWING, {at: clock}); Object.assign(shutter, {open: true, at: clock, secs: 23.6});   // the car is parked elsewhere for as long as it takes (chevy.js)
    play([['sawyer', 'MEASURE ONCE.', 4], ['chopsaw', 'VRRRRRRRRR!', CUTS[0] + .1], ['sawyer', 'CUT TWICE.', CUTS[0] + 2], ['chopsaw', 'VRRRRRRRRR!', CUTS[1] + .1], ['sawyer', 'CUT IT AGAIN.', CUTS[1] + 2], ['chopsaw', 'VRRRRRRRRR!', CUTS[2] + .1], ['sawyer', 'STILL TOO SHORT.', CUTS[2] + 2.1], ['kory', 'HE IS PRUNING. IT IS NOT GETTING BETTER.', CUTS[2] + 4.4], ['sawyer', 'IT IS A COASTER NOW.', CUTS[2] + 6.8]]);
  },
});
clicks({sawyer: lines('I WATCHED ONE VIDEO.', 'THE DECK WILL BE DONE BY JUNE. I DID NOT SAY WHICH ONE.', 'I HAVE ALL TEN FINGERS. SO FAR.', 'SMELL THAT? THAT IS CEDAR. AND REGRET.'), chopsaw: lines('VRRRR!', 'CLICK.')});
