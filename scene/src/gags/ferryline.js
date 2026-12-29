/* ---------- the ferry line: the whole street, bumper to bumper, one car that thinks it is special, and the law ---------- */
const LINEUP = stops(31), GAP = 70, CUTTER = portrait(58, 30, p => mini(p, 56, DAFF, true)), INLINE = COMMUTERS.slice(0, 7), LINELONG = INLINE.reduce((n, art) => n + art.w - 4, GAP), SIREN_ON = 13.6, TOWED = 23.6;
function ferryLine(x, y, bump, L) {                  // x is where the gap is: one car ahead of it, the rest behind
  const van = PARKED[1].x - L, room = van > 70 && van < W ? van - 70 : W * .2, a = LINE.off ? LINE.froze : clock - LINEUP.at; if (x < room + 40 && LINE.due) { LINE.due = false; if (hail(LINEUP)) { LINEUP.stay = 31; uproar(); } }
  if (LINE.due && !LINE.told && x < W - 20) { LINE.told = true; play([['inline0', 'BEEP BEEP! FERRY LINE, COMING THROUGH!']], 0, 'line'); for (const wait of [0, .8, 1.6]) sparkle(x - 36 - wait * 62, y - 24, 14, [12, 26], [.7, 1.2], undefined, wait); }   // look here, not at the boat
  let back = GAP; INLINE.forEach((art, i) => { const X = i ? x + back : x + 2 - art.w; if (i) back += art.w - 4; onTheRoad('inline' + i, art, X, y, bump, L); });
  // down the outside, past everybody, and in. Then come the blue lights, and it leaves on the end of a rope
  if (a < 3.4 || a > TOWED + 5) return; const come = settle(clamp((a - 3.4) / 3)), far = Math.max(60, W + 40 - x), away = clamp((a - TOWED) / 4) ** 1.7 * (x + 190), X = x + 3 + far * (1 - come) - away, Y = y + Math.round(7 * Math.max(smooth(0, .16, 1 - come), smooth(0, 24, away)));
  onTheRoad('cutter', CUTTER, X, Y, 0, L);
  if (a > SIREN_ON) { const near = settle(clamp((a - SIREN_ON) / 3)), C = x - 88 + (W + 130 - x) * (1 - near) - away; if (away) along(C + 78, Y - 6, X + 1, Y - 6, 12, (u, v) => put(u, v, ink(DARK, 2))); if (C < W + 20) patrolCar(Math.round(C), y + 8, clock * 9 & 1 && (near < 1 || away) ? 1 : 0, L, 0, Math.round(during(a - SIREN_ON - 3, TOWED - SIREN_ON - 3, .7) * 4)); }
}
const LINE = {wait: 17, speed: 62, long: LINELONG, due: false, draw: ferryLine, art: INLINE[INLINE.length - 1]};
const callOff = () => {                              // the kraken has the ferry, so there is nothing to line up for: whoever was coming just drives on
  GUEST.next = GUEST.next.filter(c => c !== LINE); LINE.due = false; LINE.told = LINE.off = true; callOffLines('line'); const a = LINE.froze = clock - LINEUP.at; if (road.stop === LINEUP && a < LINEUP.stay - BRAKE) LINEUP.stay = Math.max(a, BRAKE) + BRAKE;
};
const uproar = () => {
  play([['inline1', 'WE LEFT AT 5 AM.', 1.6], ['inline1', 'HEY!!!', 5.6], ['inline0', 'HOOOONK!', 6.3], ['inline2', 'THERE IS A LINE!', 6.9], ['inline4', 'HONK! HONK!', 7.5], ['cutter', 'MY MODEL FOUND A SHORTCUT.', 8.8], ['inline1', 'I HAVE SEEN CRIMES. NEVER ONE LIKE THIS.', 10.6], ['kory', 'SOMEBODY CALL THE POLICE!', 12.4], ['police', 'WEE-OO! WEE-OO!', SIREN_ON + .9], ['police', 'CUTTING THE FERRY LINE? THAT IS 10 TO LIFE.', SIREN_ON + 3.4], ['cutter', 'BUT MY MODEL SAID IT WAS FINE!', SIREN_ON + 6], ['police', 'TELL IT TO THE JUDGE.', SIREN_ON + 8.2], ['inline1', 'JUSTICE.', TOWED + 1.4], ['ferry', 'SORRY, WE ARE FULL. NEXT BOAT IN 90 MINUTES.', TOWED + 3.2], ['inline1', 'I LOVE LIVING HERE.', TOWED + 6]], 0, 'line'); 
};
clicks({
  cutter: lines('EXCUSE ME. VERY IMPORTANT BATCH JOB.', 'IT IS CALLED PRIORITY QUEUEING.'),
  inline: lines('HONK!', 'FIRST IN, FIRST OUT!', 'WE HAVE SNACKS FOR THREE DAYS.', 'I HAVE NOT MOVED SINCE FREMONT.'),
});
