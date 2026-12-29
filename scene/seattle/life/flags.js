/* ---------- flags on two porches, blowing the way the clouds go, and the eagle who approves of both ---------- */
const FLAGS = [{x: 247, y: 233}, {x: 82, y: 234}], TWELVE = drawing(7, 5, 0, 0, p => pattern(['.#..##.', '##....#', '.#...#.', '.#..#..', '###.###']).forEach(([x, y]) => { p.d[y * 7 + x] = 1; }));
// both are worked out backwards, from each dot on the screen to its place on the flag, so that no stripe is ever torn. K: the time, and how hard it flaps
const cloth = (m, q) => `solid(ink(${1 + m * 8} + clamp(int(floor(${q.toFixed(1)} + ripple * .6 + .5)), 0, 7)), 0);`;
const STARSANDSTRIPES = brush(`                      // by the book: thirteen stripes, red at the top and red at the bottom; the blue as deep as seven of them and two fifths as long as the flag; stars in staggered rows
  float px = float(AT.x) - 6., ripple = sin(px * .34 - K.x * 4.2 * K.y); int v = AT.y - 2 - int(nearest(px * .07 + ripple * max(0., px) * .045 * K.y)), u = AT.x - 6 + int(nearest(float(v) * .45)); if (v < 0 || v > 12 || u < 0 || u > 23) discard;
  if (u < 10 && v < 7) { if (v > 0 && v < 6 && u > 0 && u < 9 && (u + v & 1) == 0) ${cloth(K.SNOW, 7)} else ${cloth(K.DENIM, 1)} } else if ((v & 1) == 1) ${cloth(K.SNOW, 6)} else ${cloth(K.RED, 4)}`),
  TWELVES = brush(`                                   // navy and green, for the twelves
  vec2 p = vec2(AT) - vec2(6, 2); float u = p.x, v = p.y, ripple = 0.; for (int i = 0; i < 4; i++) { ripple = sin(u * .55 - K.x * 4.6 * K.y + v * .12); v = (p.y - u * .1 - ripple * u * .045 * K.y) / .92; u = (p.x + v * .45) / .96; }
  if (v < -.5 || v >= 10. || u < -.5 || u >= 17.) discard; if (v < 1. || v >= 9.) ${cloth(K.MOSS, 7)} else ${cloth(K.DENIM, 1)}`);
function flags(t, L) {
  FLAGS.forEach((o, i) => ages(t, () => inBeat(o.x, () => flag(o, i, t, L)), () => { if (!i) flag(o, i, t, L); }));   // the twelves came later
}
function flag({x, y}, i, t, L) {
    const X = x - L, Y = y + oy; if (!onScreen(X + 12, 20)) return; const cheer = ago('flag' + i) < 2 ? 2 : 1, ripple = Math.round(Math.sin(5 - t * 4.6 * cheer) * .45 * cheer);
    streak(X, Y, X + 9, Y - 18, folk(K.TAN, 3)); put(X + 9, Y - 18, folk(K.TAN, 7));   // the pole, leaning out from the porch
    (i ? TWELVES : STARSANDSTRIPES)(X + 3, Y - 19, i ? 26 : 30, i ? 16 : 20, {row: FLUT, k: [t, cheer, 0, 0]}); if (i) stencil(TWELVE, X + 11, Y - 14 + ripple, folk(K.SNOW, 7));   // the number rides along, upright, so it can always be read
    zone('flag' + i, X, Y - 19, X + (i ? 25 : 33), Y - 1);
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
  const X = lerp(x0, x1, q) - L, Y = lerp(y0, y1, q) - arch(k) * 12 + oy + (k < 1 ? Math.sin(t * 2) : 0); if (!onScreen(X, 20)) return;
  const flapping = k < .3 || k > .82 || t % 3 < 1; groundedAt(210 + oy, () => cast(eagleArt(k < 1 ? flapping ? t * 7 & 3 : 3 : saluting(t) && !(shout && t * 3 & 1) ? 6 : shout ? 5 : 4), X, Y, d)); zoneAt('eagle', X, Y, k < 1 ? 13 : 8, 17, 3);
}
hintAt('eagle', 1, 'IS THAT A BALD EAGLE?');
clicks({
  eagle({n, cx, z}) { say('GO HAWKS!', n); say('GO HAWKS!', 'picnic', 1.5); glitter(cx, z); if (clock - EAGLE.at > FLIGHT_TIME) EAGLE.next = clock + 1.5; },
});
gag('flag', {
  hint: `FEELING PATRIOTIC? ${TAP} THE FLAG 3 TIMES.`, hinted: {name: 'flag0'}, clicks: 3, anytime: true, when: ({i}) => !+i, always() { SALUTE.at = clock; hush(); },
  otherwise: ({n, cx, z}) => { takeTurns(n, ['GO HAWKS!', 'I\'M JUST HERE SO I WON\'T GET FINED.', 'YOU KNOW WHY I\'M HERE.', 'BEAST MODE!', 'WHY NOT US?', 'YOU MAD, BRO?', 'THE SEPARATION IS IN THE PREPARATION.', 'LEGION OF BOOM!', 'TAKE CARE OF Y\'ALL CHICKEN.', 'WE SHOULD HAVE RUN THE BALL.']); glitter(cx, z); },
  before: [['MURICA!!!', 'WHAT THE HECK IS A KILOMETER?', 'CELSIUS? SORRY, I ONLY SPEAK FREEDOM UNITS.', 'THESE COLORS DO NOT RUN. THEY RENDER AT 60 FPS.', 'I MEASURE LATENCY IN BALD EAGLES PER FOOTBALL FIELD.', 'ONE NATION, UNDER 128 KILOBYTES.', 'WE HOLD THESE WEIGHTS TO BE SELF EVIDENT.', 'GIVE ME LIBERTY OR GIVE ME MORE GPUS!', 'LIFE, LIBERTY, AND THE PURSUIT OF LOWER LOSS.', 'WE WENT TO THE MOON WITH 4 KILOBYTES OF RAM.', 'FREE REFILLS ARE A CONSTITUTIONAL RIGHT.']],
  start({n, cx, z}) {
    say('RAAAAAH! FREEDOM!', n); const colours = packed([255, 62, 72], [255, 255, 255], [84, 140, 255]); [[.5, -34, 92], [1.3, 26, 112], [2.1, -8, 78], [2.95, 56, 94], [3.75, -62, 114], [4.55, 4, 104]].forEach(([wait, u, v], n) => {
      flare(cx + u, [[1, .22, .25], [.85, .85, .9], [.3, .5, 1.1]][n % 3], 1, wait); burst(cx + u, z.y0, 1, () => ({t0: clock + wait - .5, vy: -v / .5, life: .5, c: colours[1], trail: 9})); for (const [count, speed, c] of [[30, 118, n], [18, 66, n + 1]]) burst(cx + u, z.y0 - v, count, (k, a) => ({t0: clock + wait, vx: Math.cos(a) * speed * rnd(.92, 1.08), vy: Math.sin(a) * speed * rnd(.92, 1.08), g: 26, life: rnd(1.3, 1.8), c: colours[c % 3], trail: 9, drag: 1, flash: !k}));
    });   // fireworks, naturally
    if (visible(zoneOf('eagle'))) { poked.eagle = clock + .9; say('SCREEEEEEE!', 'eagle', .9); }
  },
});
