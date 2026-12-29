// wheels at every x: the arch above them [y, across, down, shade], the tyre, the hub [size, colour, shade], and a glint
const tyres = (p, xs, y, r, arch, [size, ...hub], glint, dark = .6) => { for (const x of xs) { if (arch) p.ell(x, ...arch.slice(0, 3), K.INK, arch[3]); p.ell(x, y, r, r, K.INK, dark); p.ell(x, y, size, size, ...hub); p.put(x, y, ...glint); } };
/* ---------- a Seattle ladder truck, the long kind that bends in the middle, with a second driver steering the back wheels. Click it and it stops, up goes the ladder, and the firefighter at the top turns on the hose ---------- */
const ALARM = stops(12.6), SHOW = 7, engineArt = sheet(208, 58, 8, 50, (p, f) => {   // f: which of the lights is lit
  const shutter = (a, b, top = -24, foot = -9) => { p.box(a, top, b, foot, K.GREY, 5.4); for (let y = top + 1; y < foot; y += 2) p.box(a, y, b, y + 1, K.GREY, 3.4); p.box((a + b >> 1) - 1, foot - 2, (a + b >> 1) + 2, foot - 1, K.INK, 2); };
  const crew = (x, y) => { p.ell(x, y, 2.2, 2.4, K.SKINA, 5.4); p.box(x - 3, y - 4, x + 3, y - 2, K.GOLD, 6); p.box(x - 2, y - 5, x + 2, y - 4, K.GOLD, 7); eyes(p, [x - 1, x + .4], y); };
  // the tractor: a big square cab, all red, with the gold stripe stepping up toward the back
  p.box(40, -14, 68, -7, K.INK, 2); p.poly([[0, -8], [0, -28], [3, -32], [42, -32], [42, -6], [2, -6]], K.RED, 5); p.poly([[3, -29], [14, -29], [14, -19], [1, -19]], K.INK, 2); for (const [a, b] of [[17, 26], [30, 39]]) p.box(a, -29, b, -19, K.INK, 2);
  for (const x of [15, 28, 41]) p.line(x, -30, x, -8, K.RED, 2); crew(9, -21.6); crew(21, -21.6); crew(34, -21.6); p.line(5, -21, 8, -27, K.DENIM, 6); p.box(-2, -27, 0, -20, K.GREY, 6);
  p.box(0, -16, 26, -14, K.GOLD, 6); p.box(24, -18, 42, -16, K.GOLD, 6); p.box(-1, -14, 2, -11, K.GLOW, 7); p.box(-5, -10, 4, -6, K.GREY, 6.6); p.box(-5, -8, 4, -7, K.GREY, 3); p.ell(21, -12, 2, 2, K.GOLD, 5);   // stripe, headlight, chrome, badge
  p.box(5, -36, 20, -33, K.GREY, 4); p.box(5, -36, 11, -34, f ? K.RED : K.SNOW, f ? 7 : 5); p.box(13, -36, 20, -34, f ? K.SNOW : K.RED, f ? 5 : 7); p.box(28, -34, 34, -32, K.RED, 7);
  // the trailer, hung over the tractor's back wheels
  p.box(46, -24, 192, -15, K.RED, 4.8); p.box(72, -16, 192, -7, K.RED, 4.2); p.box(46, -26, 192, -24, K.GREY, 6); for (const [a, b] of [[73, 87], [90, 104], [107, 121], [124, 138]]) shutter(a, b); shutter(178, 189, -22);
  p.box(46, -20, 72, -18, K.GOLD, 6); for (const [a, b] of [[87, 90], [104, 107], [121, 124], [138, 178], [189, 192]]) p.box(a, -20, b, -18, K.GOLD, 6); p.box(72, -8, 192, -6, K.INK, 1.6); p.box(141, -16, 150, -11, K.GREY, 5); p.box(190, -15, 193, -10, K.RED, 7);
  p.poly([[168, -26], [170, -38], [186, -38], [188, -26]], K.RED, 5); p.box(171, -36, 178, -28, K.INK, 2); p.box(180, -36, 186, -28, K.INK, 2); crew(175, -30); p.box(172, -41, 184, -39, K.GREY, 4); p.box(174, -41, 178, -39, f ? K.SNOW : K.RED, 7);   // the little cab at the back
  p.box(48, -30, 60, -26, K.GREY, 3.4); tyres(p, [18, 49, 62, 162], -5.6, 6, [-7, 7.4, 7, 1.8], [3.4, K.RED, 5.4], [K.GREY, 6]);   // the turntable; black tyres on red wheels
});
function ladderTruck(x, y, bump, L) {
  const f = clock * 5 & 1, Y = y + bump; rescue(engineArt(f), x, y, bump, L);
  for (const [u, v] of [[f ? 8 : 16, -35], [f ? 182 : 176, -40]]) halo(x + u, Y + v, 9, 7, SIREN, 9);
  const a = clock - ALARM.at, up = during(a, ALARM.stay - .4, 1.7, 1.5), lean = -up * 1.12, long = 112 + up * 34, rail = folk(K.SNOW, 6), rung = folk(K.GREY, 5), px = x + 54, py = Y - 29, cos = Math.cos(lean), sin = Math.sin(lean), at = (u, w) => [px + cos * u + sin * w, py + sin * u - cos * w];   // the ladder lies back over the trailer, and swings up from the turntable. u along it, w across
  for (let u = 0; u <= long; u += .7) { for (const w of [0, 5]) put(...at(u, w), rail); if (u % 6 < 1) for (let w = 1; w < 5; w++) put(...at(u + (up > .5 ? 0 : w), w), rung); }
  for (let u = 26; u <= 90; u += .5) for (let w = -1; w <= 6; w += .5) put(...at(u, w), folk(K.RED, w < 0 ? 2 : 4)); if (up < .02) letters('CITY OF SEATTLE', px + 28, py - 5, (u, v) => put(u, v, folk(K.GLOW, 7))); else letters('CITY OF SEATTLE', 0, 0, (u, v) => { for (const e of [0, .5]) for (const w of [0, .5]) put(...at(28 + u + e, 5 - v - w).map(Math.round), folk(K.GLOW, 7)); });   // the sign on its side, which goes up with it
  if (up < .03) return;
  const [X, V] = at(long, 2).map(Math.round), wet = a - 2.2, wave = clock * 6 & 1, block = (u0, u1, v0, v1, c) => grid(u0, u1 + 1, v0, v1 + 1, (u, v) => put(X + u, V + v, c)); zoneAt('firefighter', X, V, 9, 9, 8);
  block(-2, 2, 0, 5, folk(K.GOLD, 4)); block(-2, 2, 2, 2, folk(K.SNOW, 7)); block(-1, 1, -4, -1, folk(K.SKINA, 6)); for (const u of [-1, 1]) put(X + u, V - 3, folk(K.INK, 1)); block(-3, 3, -5, -5, folk(K.GOLD, 5)); block(-2, 2, -7, -6, folk(K.GOLD, 7));
  if (wet < 0 || wet > SHOW) { dots(X, V, [[3, 1], [4, 0 - wave], [5 - wave, -2 - wave]], folk(K.GOLD, 5)); put(X + 5 - wave, V - 3 - wave, folk(K.SKINA, 6)); }   // hello up there
  dots(X, V, [[-3, 1], [-4, 1], [-5, 0], [-4, 0]], folk(K.GOLD, 5)); dots(X, V, [[-6, 0], [-7, 0], [-8, -1], [-9, -1], [-10, -1], [-8, 0], [-9, 0]], folk(K.INK, 3)); dots(X, V, [[-11, -1], [-11, -2], [-11, 0]], folk(K.RED, 6)); for (let v = 0; v < 20; v++) put(X + 1 - Math.round(v * .5) - (v & 4 ? 1 : 0), V + 5 + v, folk(K.CREAM, 5));   // the nozzle in both hands, and the hose trailing down the ladder
  if (wet > SHOW + 1.2) return;
  hose(X - 12, V - 1, y - 6 - V, wet);
}
function hose(x, y, fall, wet) {                     // one strong stream, thick and white at the nozzle, breaking up as it arcs down; where it lands, spray, and a small rainbow in the mist
  const far = 128 + Math.sin(clock * .8) * 16, flight = 1.1, path = q => [x - far * q, y - 34 * q + (fall + 34) * q * q], front = wet / flight, back = (wet - SHOW) / flight + .1;
  for (let i = 0; i < 420; i++) {
    const q = i / 420; if (q > front || q < back) continue; const [u, v] = path(q), thick = 1.2 + q * 3.4, run = i - Math.floor(clock * 380); for (let w = -thick; w <= thick; w++) { const n = cell(run >> 1, Math.round(w) + 40); if (n < q * .72) continue; put(u, v + w, ink(n > .55 || Math.abs(w) < .8 ? WHITE : SLATE, 7), 16 - q * 4 | 0); }
  }
  if (front < 1) return; const [u, v] = path(1), full = Math.min(1, front - 1, Math.max(0, 1.12 - back) * 3); if (full <= 0) return;
  stream(clock, 150, 1.7, (q, i) => { const a = -.35 - cell(i, 93) * 2.45, r = 8 + cell(i, 94) * 26; if (cell(i, 95) < full) put(u + Math.cos(a) * r * q * 1.3, v + Math.sin(a) * r * q + 20 * q * q, ink(i % 3 ? WHITE : SLATE, 7), 15 - q * 9 | 0); }, 92);
  halo(u, v - 6, 34, 18, ink(WHITE, 6), 4 * full);
  for (let r = 0; r < 6; r++) for (let q = 0; q <= 110; q++) { const t = q / 110 * TURN / 2, R = 36 + r * 1.3; put(u + Math.cos(t) * R, v + 4 - Math.sin(t) * R, folk([K.PLUM, K.DENIM, K.TEAL, K.GOLD, K.TAN, K.RED][r], 6), full * 6 | 0); }
}
/* ---------- Seattle police: a dark blue Ford, a white stripe sweeping back from the bonnet. Click it: it stops, lights going, and the officer winds the window down to wave ---------- */
const PATROL = stops(6);
const patrolArt = sheet(96, 46, 8, 40, (p, down, f) => {                        // down: how far the window is, 0 to 4; f: the lights and the wave
  const blue = K.DENIM, on = down > 0, glass = (P) => p.poly(P, K.INK, 2);
  p.poly([[0, -8], [0, -15], [3, -19], [19, -22], [29, -31], [33, -32], [63, -32], [73, -23], [78, -21], [79, -8], [75, -5], [4, -5]], blue, (x, y) => y < -30 ? 4.4 : y < -21 ? 3.4 : 2.8 + (y + 21) * -.08);
  glass([[22, -22], [30, -30], [41, -30], [41, -22]]); glass([[44, -30], [57, -30], [57, -22], [44, -22]]); glass([[60, -30], [63, -30], [71, -23], [60, -22]]); p.line(47, -24, 51, -29, blue, 5); p.line(61, -24, 64, -28, blue, 5);
  const top = -30 + down * 2; p.ell(34, -25.4, 2.5, 2.7, K.SKINA, on ? 6 : 3.4); p.box(31, -29, 38, -27, blue, on ? 1.6 : 1); p.box(30, -27, 34, -26, K.INK, 0); p.put(34, -28, K.GLOW, 7); eyes(p, [33, 35], -25.6); if (on) p.box(33, -24, 36, -23, K.RED, 5); p.box(31, -23, 39, -22, blue, 2);   // the officer, cap and badge
  if (down < 4) { p.line(27, -23, 31, Math.min(-24, top - 1), blue, 5); if (down) p.line(26, top, 40, top, K.GREY, 6); } if (down > 2) { const w = [-1, 0, 1, 0][f]; p.tube(31, -21, 25, -23, 1.5, 1.3, blue, 4.6); p.tube(25, -23, 23 + w, -28, 1.2, 1.1, blue, 5); p.ell(22.8 + w * 1.8, -31, 2.1, 2.2, K.SKINA, 6.4); }   // the elbow on the sill, and a good big wave
  p.line(2, -18, 19, -21, K.SNOW, 6.4, 2); p.box(19, -21, 77, -19, K.SNOW, 6.4); letters('SEATTLEPOLICE', 16, -18, (x, y) => p.put(x, y, K.SNOW, 7));
  for (const x of [42, 58]) p.line(x, -31, x, -7, blue, 1); p.box(20, -25, 24, -22, K.INK, 2); p.box(76, -19, 79, -14, K.RED, 5.4); p.box(-1, -16, 4, -13, K.GLOW, on && f & 1 ? 7 : 6); p.box(2, -7, 78, -5, K.INK, 1.6);
  p.box(-5, -18, -3, -5, K.INK, 2.6); p.box(-5, -13, 0, -11, K.INK, 2); p.box(-5, -7, 1, -5, K.INK, 2.4);   // push bar
  p.box(38, -34, 56, -32, K.INK, 2); p.box(39, -36, 47, -34, K.RED, on && f & 1 ? 7 : 3); p.box(48, -36, 56, -34, blue, on && !(f & 1) ? 7 : 3);
  tyres(p, [15, 62], -4.8, 5.6, [-6, 7.4, 7, 1.6], [2.8, K.INK, 4], [K.SNOW, 6]);
});
function patrolCar(x, y, bump, L, lap, busting) {      // busting: on a job for the ferry line. How far the window is down, then
  const a = clock - PATROL.at, down = busting ?? Math.round(during(a, PATROL.stay, .9) * 4), working = down || busting !== undefined, f = working ? Math.floor(clock * 8) & 3 : 0; beat(patrolArt(down, f), x, y, bump, L); if (!working) return;
  const red = f & 1, c = pack(red ? [255, 60, 60] : [80, 130, 255]); halo(x + (red ? 43 : 52), y + bump - 35, 22, 16, c, 11); glow(x + 38, y + 3, [-60, 60, -4, 5], c, (i, j) => (1 - Math.hypot(i / 60, j / 6)) * 5);   // red, blue, and their light on the road
}
/* ---------- the ambulance: click it, and Claude wheels out a software engineer whose career has flatlined ---------- */
const SCENE = 10.8, MEDIC = {...stops(0), more: 0}, CASES = [["HI, I'M CLAUDE. WHERE DOES IT HURT?", "MY JOB SECURITY."], ["WE'RE LOSING THIS CAREER!", "WAIT! I CAN STILL REVIEW YOUR PULL REQUESTS!"], ["ENGINEER DOWN. ACUTE AUTOCOMPLETE.", "TELL MY KIDS I WROTE IT BY HAND."], ["NO PULSE. JUST VIBE CODING.", "WHO WROTE THIS? IT'S BEAUTIFUL."], ["CAUSE: REPLACED BY A 40 LINE PROMPT.", "GREAT. NOW I'M A MANAGER."], ["GOOD NEWS. IT STILL NEEDS A HUMAN.", "...TO CLICK 'APPROVE'?"]];
const ambulanceArt = sheet(116, 52, 8, 44, (p, f, open) => {                     // Seattle's own, from a photo. f: which light is lit; open: the back doors
  p.box(26, -38, 88, -6, K.RED, 4.6); p.box(26, -39, 88, -30, K.SNOW, 6.4); p.box(26, -40, 88, -38, K.SNOW, 7); letters('SEATTLE FIRE', 33, -37, (x, y) => p.put(x, y, K.RED, 4)); p.box(83, -38, 88, -32, K.GREY, 3);
  p.poly([[0, -8], [0, -17], [3, -20], [12, -22], [18, -30], [27, -30], [27, -6], [2, -6]], K.RED, 5); p.poly([[0, -13], [0, -17], [3, -20], [12, -22], [27, -21], [27, -13]], K.SNOW, 6); p.box(26, -20, 88, -12, K.SNOW, 6.4); letters('MEDIC ONE', 45, -18, (x, y) => p.put(x, y, K.RED, 4));   // white bonnet, white stripe
  p.poly([[14, -22], [19, -28], [26, -28], [26, -22]], K.INK, 2); p.line(20, -23, 23, -27, K.DENIM, 6); p.box(57, -29, 73, -21, K.INK, 1.6); p.line(60, -23, 64, -28, K.DENIM, 5); p.ell(81, -25, 3, 3, K.GOLD, 5); p.put(81, -25, K.RED, 5); for (const x of [38, 54]) p.line(x, -12, x, -8, K.RED, 2);
  p.box(-1, -15, 2, -12, K.GLOW, 7); p.box(-4, -10, 3, -6, K.GREY, 6.4); p.box(2, -7, 90, -5, K.GREY, 4); p.box(18, -33, 26, -31, K.INK, 2); p.box(18, -34, 22, -32, K.RED, f ? 7 : 3); p.box(22, -34, 26, -32, K.SNOW, f ? 4 : 7); p.box(82, -42, 87, -40, K.RED, f ? 3 : 7);
  if (open) { p.box(86, -37, 89, -7, K.INK, 1.4); p.poly([[89, -38], [97, -36], [97, -5], [89, -7]], K.RED, 5); p.box(91, -32, 95, -24, K.INK, 2); grid(90, 97, -21, -8, (x, y) => { if ((x + y & 7) < 3) p.put(x, y, K.GOLD, 6); }); } else p.box(87, -20, 89, -12, K.RED, 7);   // chevrons inside the doors
  tyres(p, [16, 70], -4.8, 5.6, [-7, 7, 6.6, 2.6], [3.2, K.SNOW, 5], [K.INK, 3]);
});
const medbot = sheet(34, 36, 18, 32, (p, f) => {                                 // Claude, in a medic's cap. 0 and 1 scuttling, 2 holding out the paddles, 3 very pleased
  const C = K.CLAUDE; for (const [k, x] of [-8, -4, 3, 7].entries()) p.box(x, -6, x + 2, f === 1 && k % 2 ? -1 : f === 0 && k % 2 === 0 ? -1 : 0, C, 3.4);
  p.box(-9, -20, 10, -5, C, 5); p.box(-9, -20, 10, -19, C, 6.4); p.box(-9, -6, 10, -5, C, 3.6); p.box(10, -14, 13, -10, C, 4.4);
  if (f === 2) { p.box(-13, -14, -9, -11, C, 4.6); p.box(-16, -17, -13, -9, K.SNOW, 6); p.box(-17, -17, -16, -9, K.RED, 6); } else p.box(-12, -14, -9, -10, C, 4.4);
  for (const x of [-5, 4]) if (f === 3) { p.put(x - 1, -13, K.INK, 0); p.put(x, -14, K.INK, 0); p.put(x + 1, -14, K.INK, 0); p.put(x + 2, -13, K.INK, 0); } else p.box(x, -16, x + 2, -12, K.INK, 0);
  p.box(-7, -23, 8, -20, K.SNOW, 6); p.box(-6, -27, 7, -23, K.SNOW, 7); p.box(0, -27, 1, -22, K.RED, 5); p.box(-2, -25, 3, -24, K.RED, 5);
});
const patient = sheet(44, 44, 20, 36, (p, f) => {                                // 0 flat out, 1 zapped, 2 sitting up, amazed
  const up = f === 2; p.box(-14, -10, 14, -7, K.SNOW, 6.4); p.box(-14, -7, 14, -6, K.GREY, 4); for (const [a, b] of [[-10, 8], [10, -8]]) p.line(a, -6, b, -2, K.GREY, 5); for (const x of [-10, 10]) p.ell(x, -1.4, 1.6, 1.6, K.INK, 2);
  p.line(13, -7, 13, -28, K.GREY, 5); p.box(10, -30, 16, -23, K.BROWN, 4); p.box(10, -30, 16, -29, K.SNOW, 6); p.line(10, -24, 4, -14, K.BROWN, 5);                                             // coffee, straight into the vein
  p.tube(-2, -12, 9, -12, 1.9, 1.6, K.DENIM, 3.6); p.box(9, -14, 12, -10, K.INK, 3);
  if (up) { p.tube(-4, -11, -5, -19, 3, 2.8, K.PLUM, 4.4); p.ell(-5, -24, 3.4, 3.6, K.SKINA, 6); p.ell(-5.4, -26.6, 3.7, 2, K.BROWN, 4); eyes(p, [-6, -3], -24); p.box(-5, -22, -3, -20, K.INK, 1); for (const x of [-7, -4]) p.box(x, -25, x + 3, -24, K.INK, 2); p.box(2, -18, 9, -13, K.GREY, 5); p.box(1, -18, 2, -13, K.TEAL, 7); p.tube(-3, -17, 3, -14, 1, 1, K.PLUM, 5); }
  else { p.tube(-9, -12, -1, -12, 2.4, 2.4, K.PLUM, 4.4); p.ell(-12, -12.4, 3.2, 3.2, K.SKINA, 5.8); p.ell(-14.4, -13, 1.8, 3, K.BROWN, 4); for (const x of [-13, -10]) p.put(x, -14, K.INK, 1); p.put(-9, -12, K.PINK, 5); p.box(-2, -18, 6, -13, K.GREY, 5); p.box(-1, -17, 5, -14, K.TEAL, 6); }
  if (f === 1) for (const [a, b] of [[-18, -17], [-15, -19], [-12, -20], [-9, -18]]) p.line(-13, -15, a, b, K.BROWN, 4);
});
function ambulance(x, y, bump, L) {
  const f = clock * 5 & 1, since = clock - MEDIC.at, a = since - Math.min(MEDIC.more, Math.floor(since / SCENE)) * SCENE, out = during(a - .7, 10, 1.4, 1.2), open = a > .3 && a < 11, Y = y + bump, zap = a > 5 && a < 5.5; clinic(ambulanceArt(+f, open), x, y, bump, L); if (a < 0 || a > 11.4) return;
  halo(x + (f ? 19 : 84), Y - (f ? 34 : 41), 10, 8, SIREN, 9); if (out < .04) return;
  const px = Math.round(x + 74 + out * 42), py = Math.round(y + 1 - out * 17), stance = a < 5 ? 0 : zap ? 1 : 2, hop = zap ? 5 : stance === 2 ? Math.max(0, Math.sin((a - 5.5) * 5) * 3 * Math.exp((5.5 - a) * 2)) : 0, bot = zap || a > 4.3 && a < 5 ? 2 : out < 1 ? +f : stance === 2 ? 3 : 0;
  // out of the doors and up onto the grass, where everybody can see
  if (px > x + 92) { cast(patient(stance), px, py - hop, 1); zoneAt('patient', px - 4, py, 13, 30, 0); }
  const bx = px + 32; cast(medbot(bot), bx, py, 1); zoneAt('medbot', bx, py, 11, 28, 0);
  // the heart monitor: flat, until it isn't
  if (px > x + 92) grid(0, 17, 0, 9, (i, j) => { const edge = !i || !j || i === 16 || j === 8, q = (i + Math.floor(clock * 14)) % 9, beatY = stance === 2 ? [4, 4, 4, 2, 6, 3, 4, 4, 4][q] : 4; put(px - 27 + i, py - 43 + j, edge ? folk(K.GREY, 6) : j === beatY ? ink(stance === 2 ? LEAF : TAIL, 7) : folk(K.INK, 0)); });
  if (zap) { halo(px - 6, py - 14, 30, 22, pack([255, 250, 190]), 15); for (let k = 0; k < 4; k++) { let u = px + 18, v = py - 14; for (let i = 0; i < 7; i++) { const U = u - 5, V = py - 14 + (cell(i + k * 9, clock * 24 | 0) - .5) * 16; along(u, v, U, V, 5, (m, n) => put(m, n, ink(LAMP, 7))); u = U; v = V; } } }
}
const soundAlarm = () => { if (hail(ALARM)) { play([['firetruck', 'GOING UP!'], ['firefighter', 'MAKE IT RAIN!', 2]]); } else say('WEE-OO! WEE-OO!', 'firetruck'); };
const callMedic = () => {                           // the whole little play. Another click, at any time, and there's another patient after this one
  let wait = 0; if (hail(MEDIC)) MEDIC.more = 0; else { const a = clock - MEDIC.at; if (MEDIC.more > a / SCENE) return; wait = ++MEDIC.more * SCENE - a; } MEDIC.stay = 11.4 + MEDIC.more * SCENE;
  const [verdict, last] = nextLine(CASES, 'cases'); say('NEE-NAW! NEE-NAW!', 'ambulance'); say(verdict, 'medbot', wait + 2.2); say('CLEAR!', 'medbot', wait + 4.4); say(last, 'patient', wait + 5.8);
};
drives({wait: 13, speed: 84, draw: ladderTruck, long: 210});
drives({wait: 12, speed: 86, draw: patrolCar});
drives({wait: 12, speed: 84, draw: ambulance});
hintAt('firetruck', 1, `QUICK! ${TAP} THE FIRE TRUCK!`, {passing: true});
hintAt('ambulance', 1, `QUICK! ${TAP} THE AMBULANCE!`, {passing: true});
hintAt('police', 1, `${TAP} THE POLICE CAR. SAY HI!`, {passing: true});
clicks({
  firetruck: soundAlarm,
  firefighter: soundAlarm,
  ambulance: callMedic,
  medbot: callMedic,
  patient: callMedic,
  police({n}) { hail(PATROL); takeTurns(n, ['EVENING! IS YOUR AI SAFE?', 'DO YOU KNOW HOW FAST YOU WERE TRAINING?', 'LICENSE AND MODEL WEIGHTS, PLEASE.', 'ANYTHING YOU SAY CAN AND WILL BE TRAINING DATA.', 'YOU WERE DOING 90 IN A RATE LIMITED ZONE.', 'PULL OVER! YOUR GRADIENT IS EXPLODING.', 'YOU HAVE THE RIGHT TO REMAIN DETERMINISTIC.', 'FREEZE! THE WEIGHTS, I MEAN.', 'STEP AWAY FROM THE PRODUCTION DATABASE.', 'SEND BACKUP. AND CHECKPOINTS.', 'RELAX, IT IS JUST A ROUTINE EVAL.', 'HAVE YOU BEEN PROMPTING TONIGHT?'], .7); },
  schoolbus({n, z, cx}) { takeTurns(n, ['HI! HI! HI!', 'HI KORY!', 'WE LEARNED LONG DIVISION!'], .6); hearts(cx, z.y0); },
});
