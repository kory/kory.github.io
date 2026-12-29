/* ---------- flags on two porches, blowing the way the clouds go, and the eagle who approves of both ---------- */
const FLAGS = [{x: 247, y: 233}, {x: 82, y: 234}], TWELVE = ['.#..##.', '##....#', '.#...#.', '.#..#..', '###.###'].flatMap((row, y) => [...row].flatMap((c, x) => c === '#' ? [[x, y]] : []));
const cloth = [(u, v) => u < 10 && v < 7 ? (v > 0 && v < 6 && u > 0 && u < 9 && u + v & 1 ^ 1 ? [K.SNOW, 7] : [K.DENIM, 1]) : v & 1 ? [K.SNOW, 6] : [K.RED, 4],   // by the book: thirteen stripes, red at the top and red at the bottom; the blue as deep as seven of them and two fifths as long as the flag; stars in staggered rows
  (u, v) => v < 1 || v > 8 ? [K.MOSS, 7] : [K.DENIM, 1]];                                                                               // navy and green, for the twelves
function flags(t, L) {
  FLAGS.forEach(({x, y}, i) => {
    const X = x - L, Y = y + oy; if (!onScreen(X + 12, 20)) return; const inks = NIGHT.level ? lamplight(X, Y + 20) : FLUT, dot = (u, v, [m, q]) => put(u, v, inks[1 + m * 8 + clamp(Math.round(q), 0, 7)]), cheer = ago('flag' + i) < 2 ? 2 : 1;
    for (let k = 0; k <= 20; k++) dot(X + k * .45, Y - k * .89, [K.TAN, k > 19 ? 7 : 3.4]); const tip = [X + 8.5, Y - 17];                                       // the pole, leaning out from the porch
    if (!i) for (let px = -6; px < 24; px++) for (let py = -2; py < 18; py++) {   // worked out backwards, from each dot on the screen to its place on the flag, so that no stripe is ever torn
      const roll = Math.sin(px * .34 - t * 4.2 * cheer), v = py - Math.round(px * .07 + roll * Math.max(0, px) * .045 * cheer), u = px + Math.round(v * .45); if (v < 0 || v > 12 || u < 0 || u > 23) continue; const [m, q] = cloth[0](u, v); dot(Math.round(tip[0]) + px, Math.round(tip[1]) + py, [m, q + roll * .6]); }
    else for (let v = 0; v < 10; v += .5) for (let u = 0; u < 17; u += .5) { const ripple = Math.sin(u * .55 - t * 4.6 * cheer + v * .12), [m, q] = cloth[i](u | 0, v | 0); dot(tip[0] - v * .45 + u * .96, tip[1] + v * .92 + u * .1 + ripple * u * .045 * cheer, [m, q + ripple * .6]); }
    if (i) for (const [a, b] of TWELVE) dot(X + 11 + a, Math.round(Y - 14.4 + b + (a > 2 ? .4 : 0) + Math.sin(5 - t * 4.6 * cheer) * .45 * cheer), [K.SNOW, 7]);   // the number rides along, upright, so it can always be read
    zone('flag' + i, X, Y - 19, X + (i ? 25 : 33), Y - 1);
  });
}

const saluting = t => t - SALUTE.at >= .5 && t - SALUTE.at < 5.5, SALUTE = {at: -99};   // everybody who hears the flag
const EAGLE = {side: 0, at: -99, next: 11, tops: null}, FLIGHT_TIME = 8, eagleArt = sheet(40, 34, 20, 24, (p, f) => {   // facing right. 0 to 3 the wings going round, 4 perched, 5 perched and shouting, 6 saluting
  if (f < 4) {
    const w = [-11, -5, 7, -4][f]; p.tube(-1, -5, -6, -5 + w * .7, 2.2, 1.7, K.BROWN, 2.6); p.tube(-6, -5 + w * .7, -9, -5 + w * 1.05, 1.6, .8, K.INK, 4);                 // the far wing
    p.poly([[-7, -6], [-13, -7], [-13, -3], [-7, -4]], K.SNOW, 6); p.ell(-1, -5, 7, 2.9, K.BROWN, 4); p.ell(6.4, -6.2, 2.8, 2.3, K.SNOW, 6.6); p.box(9, -7, 12, -5, K.GOLD, 6); p.put(11, -5, K.GOLD, 5); p.put(7, -7, K.INK, 0); p.box(-1, -3, 2, -2, K.GOLD, 5);
    p.tube(1.5, -6, -1, -6 + w * .8, 2.8, 2.3, K.BROWN, 5.4); p.tube(-1, -6 + w * .8, -4, -6 + w * 1.25, 2.2, 1, K.BROWN, 3); return;
  }
  const up = f === 5 ? 1 : 0; p.poly([[-5, -3], [-2, -4], [-4, 3], [-7, 2]], K.SNOW, 6); p.tube(-2, -4, 1, -10, 3.2, 3.4, K.BROWN, 4); p.tube(-3, -9, -5, -2, 2, 1.2, K.BROWN, 2.4); for (const x of [0, 2]) p.box(x, -2, x + 1, 0, K.GOLD, 5);
  p.ell(2.2, -13.6 - up, 2.9, 2.7, K.SNOW, 6.6); p.ell(1.4, -11.4, 2.8, 1.6, K.SNOW, 5.6); p.put(3, -14 - up, K.INK, 0); p.put(2, -15 - up, K.SNOW, 4); p.put(3, -15 - up, K.SNOW, 4); p.box(5, -14 - up, 8, -13 - up, K.GOLD, 6); p.put(7, -13 - up, K.GOLD, 5); if (up) { p.box(5, -12, 7, -11, K.GOLD, 5); p.put(5, -13, K.RED, 4); }
  if (f === 6) { p.tube(-1, -9, 7, -9.4, 2, 1.7, K.BROWN, 5.4); p.tube(7, -9.4, 4.6, -15.4, 1.6, 1, K.BROWN, 6); p.tube(4.6, -15.4, 3, -16.2, .9, .7, K.BROWN, 3); }   // one wing to the brow
});
function eagle(t, L) {                               // from the top of one big evergreen to the top of the other, and back
  const treetop = x => { let best = TALL, at = x; for (let u = x - 14; u < x + 15; u++) for (let y = 90; y < 220; y++) if (mid.is(u, y, FIR)) { if (y < best) { best = y; at = u; } break; } return [at, best + 2]; };
  const e = EAGLE; e.tops ||= [treetop(139), treetop(499)]; if (t < e.at) { e.at = -99; e.next = t + 11; } if (t > e.next) { e.at = t; e.next = t + FLIGHT_TIME + 15; e.side ^= 1; }
  const k = clamp((t - e.at) / FLIGHT_TIME), q = smooth(0, 1, k), [x0, y0] = e.tops[e.side ^ 1], [x1, y1] = e.tops[e.side], d = (e.side ? 1 : -1) * (k < 1 ? 1 : -1), shout = ago('eagle') < 1.6;
  const X = lerp(x0, x1, q) - L, Y = Math.round(lerp(y0, y1, q) - arch(k) * 12 + oy + (k < 1 ? Math.sin(t * 2) : 0)); if (!onScreen(X, 20)) return;
  const flapping = k < .3 || k > .82 || t % 3 < 1; cast(eagleArt(k < 1 ? flapping ? t * 7 & 3 : 3 : saluting(t) && !(shout && t * 3 & 1) ? 6 : shout ? 5 : 4), X, Y, d); zoneAt('eagle', X, Y, k < 1 ? 13 : 8, 17, 3);
}
hintAt('eagle', 1, 'IS THAT A BALD EAGLE?');
hintAt('flag0', 3, `FEELING PATRIOTIC? ${TAP} THE FLAG 3 TIMES.`);
clicks({
  eagle({n, cx, z}) { play([[n, 'GO HAWKS!'], ['picnic', 'GO HAWKS!', 1.5]]); sparkle(cx, z.y0 + 6, 16, [16, 30], [.8, 1.4]); if (clock - EAGLE.at > FLIGHT_TIME) EAGLE.next = clock + 1.5; },
  flag({n, i, cx, z}) {
    if (+i) { takeTurns(n, ['GO HAWKS!', 'I\'M JUST HERE SO I WON\'T GET FINED.', 'YOU KNOW WHY I\'M HERE.', 'BEAST MODE!', 'WHY NOT US?', 'YOU MAD, BRO?', 'THE SEPARATION IS IN THE PREPARATION.', 'LEGION OF BOOM!', 'TAKE CARE OF Y\'ALL CHICKEN.', 'WE SHOULD HAVE RUN THE BALL.']); sparkle(cx, z.y0 + 6, 16, [16, 30], [.8, 1.4]); return; }
    SALUTE.at = clock; const finale = every(n, 3); if (finale) say('RAAAAAH! FREEDOM!', n); else takeTurns(n, ['MURICA!!!', 'WHAT THE HECK IS A KILOMETER?', 'CELSIUS? SORRY, I ONLY SPEAK FREEDOM UNITS.', 'THESE COLORS DO NOT RUN. THEY RENDER AT 60 FPS.', 'I MEASURE LATENCY IN BALD EAGLES PER FOOTBALL FIELD.', 'ONE NATION, UNDER 128 KILOBYTES.', 'WE HOLD THESE WEIGHTS TO BE SELF EVIDENT.', 'GIVE ME LIBERTY OR GIVE ME MORE GPUS!', 'LIFE, LIBERTY, AND THE PURSUIT OF LOWER LOSS.', 'WE WENT TO THE MOON WITH 4 KILOBYTES OF RAM.', 'FREE REFILLS ARE A CONSTITUTIONAL RIGHT.']);
    hush(); if (!finale) return; const colours = [[255, 62, 72], [255, 255, 255], [84, 140, 255]].map(c => pack(c)); [[.5, -34, 92], [1.3, 26, 112], [2.1, -8, 78], [2.95, 56, 94], [3.75, -62, 114], [4.55, 4, 104]].forEach(([wait, u, v], n) => {
      flare(cx + u, [[1, .22, .25], [.85, .85, .9], [.3, .5, 1.1]][n % 3], 1, wait); burst(cx + u, z.y0, 1, () => ({t0: clock + wait - .5, vy: -v / .5, life: .5, c: colours[1], trail: 9})); for (const [count, speed, c] of [[30, 118, n], [18, 66, n + 1]]) burst(cx + u, z.y0 - v, count, (k, a) => ({t0: clock + wait, vx: Math.cos(a) * speed * rnd(.92, 1.08), vy: Math.sin(a) * speed * rnd(.92, 1.08), g: 26, life: rnd(1.3, 1.8), c: colours[c % 3], trail: 9, drag: 1, flash: !k}));
    });   // fireworks, naturally
    if (visible(zoneOf('eagle'))) { poked.eagle = clock + .9; say('SCREEEEEEE!', 'eagle', .9); }
  },
});
