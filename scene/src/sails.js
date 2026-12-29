/* ---------- small craft: sailboats running before the wind, somebody surfing behind one of them, and the water taxi to downtown ---------- */
const SAILS = [{x: 176, v: .55, y: 7, c: K.TEAL}, {x: 566, v: .8, y: 12, c: K.GOLD}, {x: -70, v: .7, y: 5, c: K.PLUM}, {x: 336, v: .62, y: 12, c: K.RED, surf: 1}], sailArt = sheet(16, 16, 7, 13, (p, i, lean) => {   // heading right, the wind behind; lean: how far it heels. Small: the ferry is longer than ten of these
  const {c} = SAILS[i], u = y => y < -6 ? lean : 0; p.box(-4, -1, 4, 0, K.SNOW, 7); p.box(-3, 0, 3, 1, c, 3);
  for (let y = -9; y < -1; y++) { const w = Math.round((y + 10) * .45); p.box(-w + u(y), y, u(y), y + 1, K.SNOW, w > 2 ? 5.4 : 6.6); p.put(u(y), y, K.BROWN, 3); }                                      // mainsail and mast
  for (const [y, w] of [[-8, 2], [-7, 3], [-6, 3], [-5, 3], [-4, 2]]) { p.box(1 + u(y), y, 1 + w + u(y), y + 1, c, 5.6 - (y + 8) * .3); if (w > 2) p.put(2 + u(y), y, K.SNOW, 7); }                          // a striped spinnaker, full of wind
});
const WIPEOUT = act(4.6), surferArt = sheet(10, 10, 5, 8, (p, f) => {     // five dots tall: 0 and 1 riding, 2 and 3 on the way down, 4 just a head and a hand
  if (f === 4) { p.put(0, -1, K.SKINA, 6); p.put(0, -2, K.BLOND, 6); p.put(2, -2, K.SKINA, 7); p.put(2, -1, K.SKINA, 6); return; }
  if (f > 1) { const d = f === 2 ? 1 : -1; for (const [x, y, m] of [[-1, -3, K.INK], [0, -3, K.INK], [2, -3, K.SKINA], [-2, -4, K.SKINA], [-2, -2, K.SKINA], [1, -5, K.SKINA], [1, -1, K.SKINA]]) p.put(x * d, y, m, m === K.INK ? 4 : 7); p.line(-3, -1, -1, 0, K.GOLD, 7); return; }
  p.box(-3, 0, 3, 1, K.GOLD, 7); p.put(-1, -1, K.INK, 3); p.put(1, -1, K.INK, 3); p.box(-1 + f, -3, 1 + f, -1, K.INK, 4); p.put(f, -4, K.SKINA, 7); p.put(f, -5, K.BLOND, 6); p.put(2, -3, K.SKINA, 7); p.put(-2, -3 - f, K.SKINA, 6);
});
const wake = (x, y, long, t, seed, d = 1) => { for (let i = 0; i < long; i++) if (cell(i + seed, t * 3 | 0) > .35 + i / long * .4) put(x - i * d, y + (i & 1), ink(WHITE, 7), 11 - i / long * 8 | 0); };
function sails(t, L, wtop) {
  SAILS.forEach((o, i) => {
    const X = mod(o.x + t * o.v + 290, 1030) - 290 - L, y = wtop + o.y + (Math.sin(t * .9 + i * 2) > .5 ? 1 : 0); if (!onScreen(X, 40)) return; const gust = ago('sail' + i) < 2.6 ? 2 : 0, lean = Math.round(.4 + Math.sin(t * .8 + i) * .5 + gust * .7);
    blit(sailArt(i, lean), Math.round(X), y, FAINT); wake(X - 4, y + 1, 5 + gust * 3, t, i * 30); shipLights(t, X, y, 1, [[0, -10, MASTHEAD, 1]]); zoneAt('sail' + i, X, y, 5, 10, 3);
    if (!o.surf || NIGHT.level > .5) return; const a = t - WIPEOUT.at, down = playing(WIPEOUT, t), sx = X - 14 + Math.sin(t * .7), sy = y + 1;                  // out behind, by day only
    if (!down || a > 4) { along(X - 4, y - 1, sx + 3, sy - 3, 7, (u, v) => put(u, v, ink(SLATE, 5), 9)); cast(surferArt(t * 2.4 & 1), sx, sy, 1); wake(sx - 3, sy + 1, 5, t, 200); }
    else if (a < .8) cast(surferArt(a * 8 & 1 ? 3 : 2), sx - a * 4, sy - arch(a / .8) * 6, 1); else { cast(surferArt(4), sx - 3, sy + (Math.sin(t * 4) > 0 ? 1 : 0), 1); grid(sx - 9, sx - 5, sy, sy + 1, (u, v) => put(u, v, folk(K.GOLD, 6))); }
    zoneAt('surfer', sx, sy, 4, 6, 5);
  });
}
// the King County water taxi, from photos: a bare metal catamaran, white above with long dark windows and a sky blue roof, and an open deck at the back for whoever likes the wind
const TAXIGLASS = [[-5, -1, -5], [-5, -1, -4], [1, 6, -5], [1, 6, -4], [-1, 5, -8]], TAXI = drawing(30, 20, 13, 16, p => {
  p.box(-10, 0, 10, 1, K.INK, 1.4); p.box(-11, -1, 10, 0, K.GREY, 2); p.box(-11, -2, 11, -1, K.GREY, 2.8); p.box(-11, -3, 12, -2, K.GREY, 4.4); p.box(-11, -5, -10, -3, K.GREY, 3);                          // the hull
  p.box(-7, -6, 9, -3, K.SNOW, 6); p.box(9, -4, 11, -3, K.SNOW, 5.6); p.box(-10, -7, 7, -6, K.SNOW, 7); p.box(-2, -9, 6, -7, K.SNOW, 6.4); p.put(6, -8, K.SNOW, 6); for (const [a, b, y] of TAXIGLASS) p.box(a, y, b, y + 1, K.INK, 1.6);
  p.box(-8, -10, 6, -9, K.DENIM, 7); p.put(6, -9, K.DENIM, 6); p.put(-7, -9, K.GREY, 4); p.put(-7, -8, K.GREY, 4); for (const [x, m] of [[-6, K.RED], [-5, K.GOLD], [-4, K.TEAL]]) { p.put(x, -8, K.SKINA, 5); p.put(x, -7, m, 5); }        // blue roof; three people on the back deck
  p.put(-1, -5, K.DENIM, 7); p.line(1, -11, 2, -13, K.GREY, 5); p.put(0, -11, K.GREY, 4);
}), TAXILIGHTS = [[-3, -5, WARMTH, 1], [3, -5, WARMTH, 1], [1, -13, MASTHEAD, 1], [11, -3, STARBOARD, 1]];
function waterTaxi(t, L, wtop) {
  const [x, d] = shuttle(t, 318, 1, 2.4), X = Math.round(x - L), y = wtop + 10, n = NIGHT.level; if (!onScreen(X, 40)) return; cast(TAXI, X, y, d); if (n) for (const [a, b, v] of TAXIGLASS) for (let u = a; u < b; u++) put(X + d * u, y + v, WARMTH, 15 * n | 0);
  wake(X - 10 * d, y, 18, t, 90, d); shipLights(t, X, y, 2, d < 0 ? turned(TAXILIGHTS, 1) : TAXILIGHTS); zoneAt('watertaxi', X, y, 12, 12, 3);
}
hintAt('surfer', 1, `BET HE FALLS IF YOU ${TAP} HIM.`);
clicks({
  sail: lines('RIDING THE GRADIENT!', 'ZERO EMISSIONS. ZERO GPUS.', 'STOCHASTIC WIND DESCENT.', 'HARD TO PORT! AND TO CORE ML!'),
  surfer({n, cx, z}) { if (playing(WIPEOUT)) { say('GLUB GLUB.', n); return; } WIPEOUT.at = clock; takeTurns(n, ['WIPEOUT!', 'FOUND A LOCAL MINIMUM!', 'I OVERFIT TO SMALL WAVES!', 'COWABUNGAAAA!']); burst(cx - 3, z.y1, 14, () => ({t0: clock + .7, vx: rnd(-11, 11), vy: rnd(-22, -8), g: 60, life: .8, c: ink(WHITE, 7)})); },
  watertaxi: e => { toots('', z => z.x0 + 7, 1, [-9, -2], 7)(e); takeTurns(e.n, ['NEXT STOP: VASHON! SET YOUR WATCH BACK TO 1974.', 'MISSED THE LAST BOAT? CONGRATS, YOU LIVE ON VASHON NOW.', 'ONLY NINE HIPPIES LEFT ON VASHON. THE REST WORK AT MICROSOFT.', 'LOWER LATENCY THAN THE BRIDGE.', 'VASHON: HALF COMMUNE, HALF MILLION DOLLAR CHICKEN COOP.', 'KOMBUCHA IS ALLOWED ON BOARD. SAYING "BRIDGE" IS NOT.', 'NEXT STOP: DOWNTOWN! PLEASE PUT YOUR SHOES BACK ON.', 'VASHON GOATS HAVE A LONGER WAITLIST THAN H100S.', 'VASHON FARM STANDS RUN ON THE HONOR SYSTEM. SO DO BENCHMARKS.', 'KEEP VASHON WEIRD! THEY ARE WAY AHEAD OF YOU.']); },
});
