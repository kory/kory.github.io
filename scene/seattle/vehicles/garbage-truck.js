/* ---------- the garbage truck: click it and it pulls over, two bins come running, the collector tips them in, and the blade sweeps it all away ---------- */
const DUMP = act(12, {again: Infinity}), garbageArt = sheet(150, 66, 6, 56, (p, f, full, blade) => {      // one of Seattle's own rear loaders, from a photo. full: how much is in the hopper, 0 to 2. blade: where the sweeping blade is, 0 to 8
  const G = K.KELLY, on = f; p.box(4, -9, 104, -6, K.INK, 1.6); p.box(30, -17, 106, -6, K.INK, 1.2);
  p.box(20, -35, 22, -9, K.INK, 2); p.box(22, -33, 28, -12, K.INK, 1); p.ell(25, -22, 2.6, 2.6, K.GREY, 3); p.box(23, -31, 24, -26, K.GREY, 4); p.box(26, -17, 28, -13, K.SNOW, 5); p.box(19, -12, 36, -9, K.INK, 1);                               // the works, out in the open behind the cab
  p.poly([[23, -36], [23, -41], [25, -43], [35, -43], [35, -26], [29, -26], [29, -36]], G, 4); for (const [x, y] of [[26, -40], [31, -40], [31, -34], [31, -29]]) p.box(x, y, x + 2, y + 1, K.INK, 1);
  p.poly([[0, -8], [0, -19], [3, -28], [5, -30], [18, -30], [19, -28], [19, -8]], K.SNOW, (x, y) => y < -28 ? 7 : 6.2 + (y + 20) * -.05); p.poly([[1, -19], [3.4, -27], [5, -27], [3.6, -19]], K.INK, 2); p.box(6, -27, 14, -19, K.INK, 2); p.box(16, -27, 18, -19, K.INK, 3); p.line(4, -28, 4, -9, K.GREY, 5); p.line(15, -28, 15, -9, K.GREY, 5);
  p.ell(11, -23, 2.3, 2.5, K.SKINA, 5.8); p.box(8, -26, 13, -24, K.GOLD, 6); eyes(p, [9, 11], -23); p.box(8, -21, 14, -19, K.MOSS, 7); p.box(5, -26, 6, -20, K.INK, 1); p.box(7, -16, 10, -14, G, 6); p.box(10, -16, 13, -14, K.GOLD, 6); p.box(12, -12, 14, -11, K.GREY, 3);                               // the driver, in lime
  p.box(-2, -9, 5, -5, K.INK, 2.4); p.box(-1, -13, 1, -10, K.GLOW, 7); p.box(6, -8, 14, -7, K.GREY, 6); p.box(6, -6, 14, -5, K.GREY, 5); p.box(7, -32, 11, -30, K.GOLD, on ? 7 : 4);
  p.poly([[36, -16], [36, -42], [87, -42], [100, -20], [100, -16]], G, (x, y) => 4.2 + (y < -40 ? 1.2 : 0) - (y + 30) * .02); p.box(36, -45, 79, -42, G, 5.6); p.box(36, -42, 79, -41, G, 2); p.line(36, -42, 36, -17, G, 1.6); p.poly([[84, -42], [88, -42], [101, -20], [97, -20]], G, 2.4); p.line(79, -44, 88, -45, K.GREY, 5);
  p.box(39, -36, 45, -20, G, 2); for (let y = -35; y < -21; y += 3) p.box(40, y, 44, y + 1, K.INK, 1);
  const lime = (x, h, w = 1) => p.box(x, -20 - h, x + w, -20, K.MOSS, 7); p.box(48, -20, 95, -19, K.MOSS, 7); lime(53, 15); p.box(51, -33, 56, -32, K.MOSS, 7); p.box(52, -34, 55, -33, K.MOSS, 6); p.put(53, -36, K.MOSS, 7); p.put(52, -21, K.MOSS, 7); p.put(54, -21, K.MOSS, 7); [[58, 4], [61, 11], [64, 7], [67, 14], [70, 9], [73, 12], [76, 6], [79, 9], [82, 5], [85, 7], [88, 3], [91, 4]].forEach(([x, h]) => lime(x, h, 2));   // the skyline, needle and all
  for (let x = 37; x < 99; x++) p.box(x, -18, x + 1, -16, (x - 37) % 8 < 4 ? K.RED : K.SNOW, 6);
  for (let k = 0; k < 4; k++) { p.box(34, -14 + k * 2.4, 70, -13 + k * 2.4, K.SNOW, 6); p.box(34, -13 + k * 2.4, 70, -12 + k * 2.4, K.GREY, 2.4); } p.box(43, -14, 44, -4, K.GREY, 2);                                                                     // fuel tanks along the side
  p.poly([[87, -43], [97, -43], [107, -41], [115, -35], [120, -28], [122, -20], [101, -20]], G, 3.4); for (const [a, b, c, d] of [[88, -43, 98, -43], [98, -43, 108, -41], [108, -41, 116, -34], [116, -34, 122, -21]]) p.line(a, b, c, d, G, 6.6, 2);
  for (const [a, b, c, d] of [[91, -36, 103, -26], [95, -25, 104, -37]]) p.line(a, b, c, d, G, 5.6); for (let k = 0; k < 5; k++) p.box(93 + k * 1.6, -38 + k * 2.6, 95 + k * 1.6, -36 + k * 2.6, k & 1 ? K.SNOW : K.RED, 6); p.poly([[98, -24], [102, -28], [103, -26], [100, -22]], K.RED, 5);
  p.poly([[101, -21], [122, -21], [122, -16], [115, -8], [109, -8]], K.GOLD, (x, y) => 5.6 + (y < -19 ? 1 : 0) - (x + y & 7 ? 0 : 1.4)); p.line(106, -17, 113, -10, K.TAN, 3); p.line(112, -19, 118, -13, K.TAN, 3); p.box(119, -20, 122, -17, K.RED, on ? 7 : 5);   // the yellow tail
  p.poly([[106, -38], [113, -34], [118, -28], [121, -20], [105, -20], [103, -28]], K.INK, 1.2); { const [tx, ty] = blade < 3 ? [lerp(110, 120, blade / 3), lerp(-29, -22, blade / 3)] : [lerp(120, 105, (blade - 3) / 5), -21];                      // the open hopper, what's in it, and the blade that comes down behind it and drags it in
    [[106, 3, K.SNOW], [111, 2.6, K.GREY], [116, 2.8, K.TEAL], [108, 2.8, K.SNOW], [113, 3, K.TAN], [117, 2.2, K.SNOW]].slice(0, full * 3).forEach(([x, q, m], k) => { const at = blade > 3 ? Math.min(x, tx - 2) : x; if (at > 103) p.ell(at, -21 - (k > 2 ? 3 : 0), q, q * .8, m, 5.4, .3, 1); });
    p.line(108, -36, tx, ty, K.GREY, 5, 2); p.line(tx - 2, ty, tx + 1, ty, K.SNOW, 6, 2); p.line(105, -35, (108 + tx) / 2, (ty - 36) / 2, K.SNOW, 6); }
  p.box(106, -9, 108, -5, K.INK, 2); p.box(106, -7, 131, -6, K.GREY, 5); p.box(106, -6, 131, -5, K.INK, 2); p.line(122, -21, 122, -31, K.GOLD, 6);                                                                                // a step to ride on, and a rail to hold
  p.poly([[14, -7], [16, -12], [21, -14], [26, -12], [29, -7]], K.INK, 2.6); tyres(p, [22, 79, 95], -5.2, 6.2, null, [3.4, K.GREY, 6], [K.INK, 1.6]); for (const x of [22, 79, 95]) p.ell(x, -5.2, 1.4, 1.4, K.INK, 2);
}), hauler = driveBy('garbage', 45, cast, [120, -19]);
// a wheeled bin, hung from its lip. k: how far it has been tipped, 0 to 12. lid: how wide it hangs open
const wheelie = sheet(56, 56, 24, 34, (p, m, k, lid) => {
  const a = k / 12 * 2.35, q = swung(a); p.poly([q(0, 0), q(0, 11), q(15, 9.4), q(15, 1.4)], m, (x, y) => 4.4 - (x * Math.cos(a) - y * Math.sin(a)) * .16); for (const w of [3, 6]) p.line(...q(4, w), ...q(12, w), m, 2.4);
  p.poly([q(-1, -1), q(-1, 12), q(1, 12), q(1, -1)], m, 6.4); p.ell(...q(15, 8.4), 2.2, 2.2, K.INK, 2); p.ell(...q(15, 8.4), .8, .8, K.GREY, 5); const [hx, hy] = q(-1, 11), b = lerp(Math.atan2(q(-1, 0)[1] - hy, q(-1, 0)[0] - hx), k > 5 ? Math.PI * .62 : -Math.PI * .7, lid / 3); p.line(hx, hy, hx + Math.cos(b) * 12, hy + Math.sin(b) * 12, m, 7, 2);
});
// the collector: a lime vest with silver stripes. step: 0 standing, 1 to 4 walking. arm: 0 down, 1 holding on to something, 2 up
const crew = sheet(26, 34, 12, 31, (p, step, arm) => {
  const s = step ? Math.sin(step / 4 * TURN) * 4 : 0; for (const d of [-1, 1]) { p.tube(d * .8, -11, d * 1.2 + d * s, -1, 1.8, 1.5, K.INK, d < 0 ? 2 : 3); p.box(d * 1.2 + d * s - 1, -1, d * 1.2 + d * s + 3, 1, K.BROWN, 3); }
  p.box(-3, -21, 4, -10, K.MOSS, (x) => 7 - (x < -1 ? 1 : 0)); p.box(-3, -14, 4, -13, K.SNOW, 7); p.box(-1, -21, 0, -10, K.SNOW, 6); p.box(2, -21, 3, -10, K.SNOW, 7); const [hx, hy] = [[2 - s * .5, -11], [8, -16], [6, -28]][arm]; p.tube(0, -19, hx, hy, 1.5, 1.2, K.TEAL, 3); p.ell(hx, hy, 1.5, 1.5, K.GOLD, 5);
  p.ell(1, -25, 3.2, 3.4, K.SKINC, 5.6); p.box(-2, -30, 5, -27, K.GOLD, 6.4); p.box(4, -28, 7, -27, K.GOLD, 5); p.box(-2, -27, -1, -24, K.BROWN, 3); eyes(p, [2, 4], -25);
});
const BINS = [{m: K.DENIM, park: 148, push: 2.1, hook: 2.7, home: 5}, {m: K.KELLY, park: 170, push: 6, hook: 6.8, home: 9.1}], tipped = (a, b) => Math.min(smooth(b.hook, b.hook + .8, a), 1 - smooth(b.hook + 1.6, b.hook + 2.2, a));
const LITTER = [[K.SNOW, 7], [K.SNOW, 6], [K.GREY, 5], [K.TEAL, 6], [K.PINK, 6], [K.GOLD, 6]];
function collect(a, x, y, t, real, edge) {                       // everything that happens behind the truck, a seconds after it stops
  // the bins keep to the spot where the truck comes to rest, even while it is still rolling up or already leaving. They come out from behind the white van, and go back there
  const slowing = clamp(real / BRAKE), rest = x - (real < BRAKE ? 64 * (BRAKE / 2 - real + BRAKE * (slowing ** 3 - slowing ** 4 / 2)) : 0), from = Math.max(-.4, DUMP.called - DUMP.at); if (real >= BRAKE && real < DUMP.stay - BRAKE) DUMP.x = x; const spot = real >= DUMP.stay - BRAKE ? mirror ? 2 * x - DUMP.x : DUMP.x : rest;
  if (real > from && real < 14) for (const b of BINS) {
    if (real > b.home + 2.6) continue; const tip = tipped(a, b), shaking = a > b.hook + .75 && a < b.hook + 1.55, u = real < b.push ? lerp(edge - spot, b.park, settle(clamp((real - from) / (1.7 - from)))) : a < b.home && a > 0 ? lerp(b.park, 124, smooth(b.push, b.hook - .05, a)) : lerp(124, edge - spot, clamp((real - b.home) / 2.6) ** 1.5);
    const rolling = real < 1.6 || real > b.push && real < b.hook || real > b.home, k = clamp(Math.round(tip * 12) + (shaking && t * 14 & 1 ? -1 : 0), 0, 12), bx = spot + u - tip * 3, by = y - 15 - tip * 9 - (rolling && t * 12 & 1 ? 1 : 0);
    if (tip) { streak(x + 114, y - 12, bx, by + 1, folk(K.GOLD, 3)); streak(x + 114, y - 13, bx, by, folk(K.GOLD, 6)); } else throwShade(wheelie(b.m, 0, 0), bx, y + 1, 1, 0); cast(wheelie(b.m, k, tip > .55 ? shaking && t * 11 & 1 ? 2 : 3 : tip > .3 ? 1 : 0), bx, by, 1);
    for (let i = 0; i < 34; i++) { const q = (a - b.hook - .62 - cell(i, 280) * .75) / .38; if (q < 0 || q > 1) continue; const [m, l] = LITTER[i % 6], px = bx - 3 - cell(i, 281) * 5 - q * (3 + cell(i, 282) * 5), py = by - 4 + q * q * 13 - cell(i, 283) * 3, big = i % 5 === 0 ? 3 : i & 1 ? 2 : 1; for (let w = 0; w < big; w++) fill(px, px + big, py + w, py + w + 1, folk(m, clamp(l - w, 0, 7))); }   // bags, papers, somebody's side project
  }
  // hop down, fetch one, fetch the other, pull the lever, hop back on
  const legs = [[0, 127], [.5, 127], [.9, 138], [1.95, 163], [2.1, 163], [2.7, 139], [4.9, 139], [5.9, 185], [6, 185], [6.8, 139], [9, 139], [9.3, 134], [10.9, 134], [11.3, 127], [99, 127]], {k, from: [, u0], to: [, u1]} = legAt(legs, a), u = lerp(u0, u1, k);
  const off = a > .5 && a < 11.3, walking = u0 !== u1, hop = a > .5 && a < .9 ? arch((a - .5) / .4) * 5 + 7 * (1 - (a - .5) / .4) : a > 10.9 && a < 11.3 ? arch((a - 10.9) / .4) * 5 + 7 * (a - 10.9) / .4 : off ? 0 : 7, face = walking && u1 > u0 && a > .9 ? 1 : -1;
  const holding = !off || BINS.some(b => a > b.push && a < b.hook + .2 || a > b.hook + 1.8 && a < b.home) || a > 9.3 && a < 9.9, art = crew(walking && !(hop > 0) ? 1 + (Math.floor(t * 9) & 3) : 0, holding ? 1 : a > 9.9 && a < 10.8 ? 2 : 0); if (off && !hop) throwShade(art, x + u, y + 1, face, 0); cast(art, x + u, y - hop, face);
}
function garbageTruck(x, y, bump, L) {           // DUMP.again: when the blade has to come down once more
  const a = clock - DUMP.at, busy = a >= 0 && a < DUMP.stay, sweep = busy ? clamp((a - (a > DUMP.again - .7 ? DUMP.again : 9.5)) / 1.3) : 0, blade = Math.round((sweep < .8 ? sweep / .8 : (1 - sweep) / .2) * 8), full = !busy || sweep >= .8 ? 0 : a > BINS[1].hook + 1.1 ? 2 : a > BINS[0].hook + 1.1 ? 1 : 0, shudder = sweep > 0 && sweep < 1 && clock * 16 & 1 ? 1 : 0;
  hauler(garbageArt(busy ? clock * 5 & 1 : 0, full, blade), x, y, bump - shudder, L); if (sweep > 0 && sweep < 1) stream(clock, 12, .9, (q, i) => { puff(x + 21 + q * 9 + cell(i, 285) * 3, y - 37 - q * 17, 2 + q * 4, 2 + q * 3, folk(K.GREY, 3), 6 * (1 - q)); }, 284);   // the engine working for it
  const van = VAN.x + 44 - L; collect(busy ? a : 0, x, y + bump, clock, a, mirror ? mirror + 40 : van > x + 150 && van < W ? van : W + 40);   // out from behind the white van, or from wherever nobody can see
}
const HAULER = {wait: 14, speed: 64, body: 131, draw: garbageTruck, long: 150};
drives(HAULER);
const RUBBISH = ['GARBAGE COLLECTION DAY! BRING OUT YOUR CODE!', 'YOU WROTE THIS BY HAND? AWW. IN IT GOES.', 'SIX MONTHS OF YOUR WORK? CLAUDE REDID IT AT LUNCH.', 'DO NOT CRY. CLAUDE KEPT ONE OF YOUR COMMENTS.', 'GARBAGE IN, CLAUDE OUT.', 'ONE MAN\'S TRASH IS CLAUDE\'S CONTEXT WINDOW.', 'YOUR CLEVER ONE-LINER? CLAUDE CALLED IT "A GOOD START".', 'I USED TO COME WEEKLY. NOW I COME EVERY COMMIT.', 'CAREFUL, THAT BAG IS YOUR ENTIRE 2023.', 'CLAUDE SAYS YOU\'RE ABSOLUTELY RIGHT. THEN IT CALLED ME.', 'RELAX. NEXT WEEK I HAUL AWAY WHAT CLAUDE WROTE.'];
// it drives on to the gap before the white van, where you can see what happens. rewrite: and somebody has more to throw away (gags/rewrite.js)
function cleanUp(x, rewrite) {
  const park = parkAt(DUMP, x, ONROAD.turned ? clamp(95 - lookingAt().M, 66, W - 136) : beforeVan(178, W - 190), 64); if (!park) return false; const {wait} = park, far = wait > 2; Object.assign(DUMP, {called: clock, stay: 12, again: Infinity}); if (far) say('LOOKING FOR PARKING. THIS IS SEATTLE.', 'garbage');
  if (rewrite) oldCode(park.at); else takeTurns('garbage', RUBBISH, far ? wait + 1.1 : .5);
}
gag('garbage', {
  title: 'CLAUDE REWROTE IT', about: 'Somebody runs after the garbage truck to throw out their old code. Claude has rewritten it.', clue: `${TAP} THE GARBAGE TRUCK A FEW TIMES. SOMEBODY HAS OLD CODE.`, kind: () => REWRITE.at > DUMP.called ? '' : null,
  hello: 'BACKING UP! BEEP. BEEP.', where: ['road'],
  hint: 'GOT ANY OLD CODE TO DUMP?', hinted: {passing: true}, on: () => clock < DUMP.at + DUMP.stay, during: ({n}) => clock < DUMP.at ? say('STILL LOOKING FOR PARKING.', n) : takeTurns(n, RUBBISH),
start: ({z}) => cleanUp(z.x0, Math.random() < .3),
});
