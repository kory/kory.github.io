/* ---------- a fishmonger, Pike Place style: the salmon flies, and somebody always gets there first ---------- */
const MONGER = {h: 21, top: K.TEAL, leg: K.INK, skin: K.SKINA, hair: K.BROWN, apron: 1, hat: K.GOLD, poses: {}}, FISH = {at: -99}, salmonArt = drawing(9, 3, 4, 1, p => { for (let i = -4; i <= 4; i++) for (let v = -1; v <= 1; v++) if (i > 2 || i < -3 || Math.abs(v) <= 1 - Math.abs(i) * .1 || !v) p.put(i, v, v < 0 ? K.GREY : K.PINK, i < -3 ? 3 : 6); }), salmon = (x, y, a) => spun(salmonArt, x, y, a);
const ICE = drawing(20, 12, 10, 10, p => { p.box(-8, -6, 8, 0, K.DENIM, 5); p.box(-9, -8, 9, -5, K.SNOW, 6); for (const [x, m] of [[-6, K.PINK], [-1, K.GREY], [4, K.PINK]]) { p.box(x, -8, x + 4, -7, m, 6); p.put(x, -8, K.INK, 1); } });
const packing = t => { const a = t - HOMETIME.at; return HOMETIME.on ? Math.max(0, a - 2.6) * 32 : Math.max(0, 9 - a) * 32; };   // how far down the pavement he has gone: off home at nightfall or in the rain, and back afterwards
function fishmonger(t, L) {
  const gone = packing(t), X = 203 - gone - L, Y = 293 + oy + Math.round(smooth(0, 14, gone) * 6), a = t - FISH.at;   // he wheels it home along the gutter: the sidewalk belongs to whoever is out for a walk
  if (gone > 700) return;
  if (HOMETIME.on && FISH.shut !== HOMETIME.at) { FISH.shut = HOMETIME.at; if (t - HOMETIME.at < 1) say(HOMETIME.rain ? 'THE FISH LOVE THIS. I DO NOT.' : 'SOLD OUT! GOODNIGHT!', 'monger', .8); } if (!onScreen(X, 24)) return;
  const away = cooking(timeOf(COOK, t)) > 0; if (gone && !away) { const f = t * 7 & 3; place(once(MONGER.poses, 'walk' + f, () => resident(MONGER, f, true)), X + 13, Y, 1, L); } else if (!away) place(once(MONGER.poses, a < 1.4 ? 1 : 0, () => resident(MONGER, 0, a >= 1.4)), X + 9, Y - 2, 1, L);
  const bump = gone && t * 9 & 1 ? 1 : 0; place(ICE, X, Y, 1, L, (gone ? 1 : 0) + bump); if (gone) for (const u of [-6, 5]) fill(X + u, X + u + 2, Y - 1, Y + 1, folk(K.INK, 2)); if (!away) zoneAt('monger', X + 3, Y, 13, 23, 0);   // the ice chest has wheels, luckily
}
function flyingFish(t, L) {                          // over the traffic
  const X = 203 - L, Y = 293 + oy, a = t - FISH.at; if (a > .3 && a < 1.7 && FISH.to) { const k = (a - .3) / 1.4, [x1, y1] = FISH.to; salmon(lerp(X + 12, x1 - L, k), lerp(Y - 20, y1 + oy, k) - arch(k) * 34, a * 9); }
}
onto('farPavement', fishmonger, -2); onto('road', flyingFish, 1);
hintAt('monger', 1, 'I HEAR THE FISH ARE FLYING TODAY.');
gag('monger', {
  minor: true, title: 'CATCH OF THE DAY', about: 'The fishmonger throws a salmon, and a gull gets it first.', on: () => clock - FISH.at < 2,
  start({n}) { if (cooking(timeOf(COOK)) > 0) { takeTurns(n, ['DO YOU MIND? I AM SEARING.', 'MEDIUM RARE IS 83 DEGREES. JUNCTION TEMPERATURE.', 'BEST GRILL I EVER HAD. IT ALSO WRITES EMAILS.'], 0, 'chef'); return; } if (packing(clock)) { say(HOMETIME.on ? HOMETIME.rain ? 'CLOSED! BACK WHEN IT DRIES UP. SO, JULY.' : 'CLOSED! EVEN THE FISH ARE ASLEEP.' : 'FRESH FISH IN A MINUTE!', n); return; } if (clock - FISH.at < 3) return; const i = Math.random() * 2 | 0; FISH.at = clock; FISH.to = GULLS[i].now; takeTurns(n, ['ONE KING SALMON, FLYING AWAY!', 'FRESH DATA, STRAIGHT FROM THE SOUND!', 'CATCH OF THE EPOCH!']); say('MINE!', 'gull' + i, 1.7); },
});
sighting('packing', {minor: true, title: 'OUT OF STOCK', about: 'The fishmonger packs up and wheels his stall home.', clue: 'WATCH THE FISH STALL WHEN IT GETS DARK. OR WET.', on: () => HOMETIME.on && packing(clock) > 20 && packing(clock) < 300 && visible(zoneOf('monger'))});
