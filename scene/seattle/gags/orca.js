/* ---------- an orca in the Sound: a fin rolling by, now and then; click it and up it comes ---------- */
const ORCA = {at: -99, x: 0, left: 0, rests: 14}, orcaArt = sheet(28, 28, 14, 14, (p, f) => {   // f: 0 climbing out, 6 nose down
  const a = lerp(.9, -.9, f / 6), at = (u, w) => [-Math.cos(a) * u - Math.sin(a) * w, -Math.sin(a) * u + Math.cos(a) * w], tube = (u0, w0, u1, w1, r0, r1, m, q) => p.tube(...at(u0, w0), ...at(u1, w1), r0, r1, m, q);   // u: toward the nose, w: toward the belly
  tube(-5, 0, 0, 0, 1.1, 2.7, K.INK, 2); tube(0, 0, 5.5, .3, 2.7, 1.5, K.INK, 2); tube(-2, 1.7, 5, 1.4, .8, .9, K.SNOW, 6.6); tube(-5, 0, -8, -1.6, .9, .6, K.INK, 2); tube(-5, 0, -8, 1.4, .9, .6, K.INK, 2); tube(0, -2, -1.6, -5.4, 1, .5, K.INK, 1.6); p.put(...at(3.6, -.6), K.SNOW, 7);
});
// left: how long it is still around. It stays at least ENJOYS seconds after every click, so that there is time for the next one. rests: until it comes back
const LINGER_S = 20, ENJOYS = 11, LEAPS_ = 2.1, SWIMSIN = [338, 262];
function orca(t, L, wtop) {
  const o = ORCA, a = t - o.at, y = wtop + 17, dt = clamp(t - (o.last ?? t), 0, .2); o.last = t;
  if (a < LEAPS_) {                                   // up, over, and in again, nose first. What is under water can't be seen
    const k = a / LEAPS_, X = o.x - k * 16 - L, jumps = (x, j, high) => { if (j > 0 && j < 1) tucked(orcaArt(Math.round(j * 6)), x, Math.round(y + 15 - arch(j) * (high + 15)), y + 2, FLUT); }; jumps(X, k, 24); if (o.pod) for (const [u, lag, h] of [[17, .22, 18], [-15, .34, 14]]) jumps(X + u, (a - lag) / 1.6, h); zoneAt('orca', X, y, 11, 26, 2); return;
  }
  if (o.left <= 0) { o.rests -= dt; if (o.rests > 0) return; Object.assign(o, {left: LINGER_S, x: SWIMSIN[0]}); }
  o.left -= dt; if (o.left <= 0) o.rests = rnd(20, 34); o.x -= dt * (o.x > SWIMSIN[1] ? 3.6 : 1); const X = o.x - L, up = Math.round(Math.max(0, Math.sin(t * 2.1)) * 5 * smooth(0, 1.5, o.left)); if (!onScreen(X, 8)) return; zoneAt('orca', X, y, 9, 10, 4);
  for (let v = 0; v < up; v++) fill(X, X + 3 - (v >> 1), y - v, y - v + 1, folk(K.INK, 1)); if (up) { fill(X - 4, X + 3, y + 1, y + 2, folk(K.INK, 1)); fill(X + 3, X + 6, y + 1, y + 2, folk(K.INK, 2)); } speckle(X - 7, y + 2, 16, ink(WHITE, 7), {l: [9, 9], seed: 2, tick: t * 5 | 0});
  if (up > 3) stream(t, 9, 1.6, (r, i) => { put(X - 4 + (cell(i, 98) - .5) * 5 * r, y - 1 - r * 8, ink(WHITE, 7), (1 - r) * 13 | 0); }, 97);   // it breathes
}
onto('sea', orca, -1);
hintAt('orca', 1, `IS THAT A FIN? QUICK, ${TAP} IT!`, {passing: true});
const breach = ({z, cx}, pod) => { ORCA.at = clock; ORCA.pod = pod; ORCA.left = Math.max(ORCA.left, ENJOYS); for (const wait of [.15, 1.8]) burst(cx - wait * 8, z.y1 - 2, 22, () => ({t0: clock + wait, vx: rnd(-20, 20), vy: rnd(-34, -12), g: 70, life: 1, c: ink(WHITE, 7), s: 2})); };
gag('orca', {
  title: 'THE WHOLE POD', about: 'A whole pod of orcas jumps out of the water.', kind: () => ORCA.pod ? '' : null,
  hint: 'THAT ORCA HAS FRIENDS. 3 TIMES!', hinted: {passing: true}, clicks: 3, where: ['water'], on: () => clock - ORCA.at <= 2,
  before: [e => { breach(e, false); takeTurns(e.n, ['SPLOOOOSH!', 'WAIT TILL YOU MEET MY POD.'], .5); }], start(e) { breach(e, true); say('THE WHOLE POD IS UP!', e.n, .4); },
});
sighting('breach', {minor: true, title: 'JUST THE ONE ORCA', about: 'An orca jumps out of the water.', clue: `IS THAT A FIN? QUICK, ${TAP} IT!`, on: () => clock - ORCA.at <= 2 && !ORCA.pod});
