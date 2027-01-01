/* ---------- an orca in the Sound: a fin rolling by, now and then; click it and up it comes ---------- */
const ORCA = {at: -99, x: 0, d: -1, left: 0, rests: 14}, orcaArt = sheet(28, 28, 14, 14, (p, f) => {   // f: 0 climbing out, 6 nose down
  const a = lerp(.9, -.9, f / 6), at = (u, w) => [-Math.cos(a) * u - Math.sin(a) * w, -Math.sin(a) * u + Math.cos(a) * w], tube = (u0, w0, u1, w1, r0, r1, m, q) => p.tube(...at(u0, w0), ...at(u1, w1), r0, r1, m, q);   // u: toward the nose, w: toward the belly
  tube(-5, 0, 0, 0, 1.1, 2.7, K.INK, 2); tube(0, 0, 5.5, .3, 2.7, 1.5, K.INK, 2); tube(-2, 1.7, 5, 1.4, .8, .9, K.SNOW, 6.6); tube(-5, 0, -8, -1.6, .9, .6, K.INK, 2); tube(-5, 0, -8, 1.4, .9, .6, K.INK, 2); tube(0, -2, -1.6, -5.4, 1, .5, K.INK, 1.6); p.put(...at(3.6, -.6), K.SNOW, 7);
});
// left: how long it is still around. It stays at least ENJOYS seconds after every click, so that there is time for the next one. rests: until it comes back
// pool: the only stretch of open water this near, between two roofs, with room for the whole orca. It goes back and forth in there, and never swims or jumps behind a roof. d: which way
const LINGER_S = 24, ENJOYS = 12, LEAPS_ = 2.1, FAR_ = 16; let POOL = null; const pool = () => POOL ||= (([a, b]) => [a + 13, b - 13])(openStretch(340, [10, 14, 18].map(v => HORIZON + v)));
function orca(t, L, wtop) {
  const o = ORCA, a = t - o.at, y = wtop + 17, dt = tick(o, t);
  if (a < LEAPS_) {                                   // up, over, and in again, nose first. What is under water can't be seen
    const k = a / LEAPS_, X = o.x + o.d * k * FAR_ - L, jumps = (x, j, high) => { if (j > 0 && j < 1) tucked(orcaArt(Math.round(j * 6)), x, Math.round(y + 15 - arch(j) * (high + 15)), y + 2, FLUT, -o.d); }; jumps(X, k, 24); if (o.pod) for (const [u, lag, h] of [[12, .22, 18], [-12, .34, 14]]) jumps(X + u, (a - lag) / 1.6, h); zoneAt('orca', X, y, 14, 28, 6); o.up = true; return;
  }
  if (o.up) { o.up = false; o.x += o.d * FAR_; }      // it goes on from where it came down
  if (o.left <= 0) { o.rests -= dt; if (o.rests > 0) return; Object.assign(o, {left: LINGER_S, x: pool()[1], d: -1}); }
  o.left -= dt; if (o.left <= 0) o.rests = rnd(20, 34); o.x += o.d * dt * 3; if (o.x < pool()[0]) o.d = 1; else if (o.x > pool()[1]) o.d = -1;
  const X = o.x - L, up = Math.round((2.6 + Math.sin(t * 2.1) * 2.4) * smooth(0, 1.5, o.left)), back = o.d; if (!onScreen(X, 8)) return; zoneAt('orca', X, y, 13, 13, 6);   // generous, because it is small and on the move
  for (let v = 0; v < up; v++) { const wide = 3 - (v >> 1); fill(back < 0 ? X : X - wide + 1, back < 0 ? X + wide : X + 1, y - v, y - v + 1, folk(K.INK, 1)); } if (up) { fill(X - 4, X + 4, y + 1, y + 2, folk(K.INK, 1)); fill(back < 0 ? X + 4 : X - 6, back < 0 ? X + 6 : X - 4, y + 1, y + 2, folk(K.INK, 2)); } speckle(X - 7, y + 2, 16, ink(WHITE, 7), {l: [9, 9], seed: 2, tick: t * 5 | 0});
  if (up > 3) stream(t, 9, 1.6, (r, i) => { put(X + o.d * 4 + (cell(i, 98) - .5) * 5 * r, y - 1 - r * 8, ink(WHITE, 7), (1 - r) * 13 | 0); }, 97);   // it breathes
}
onto('sea', orca, -1);
hintAt('orca', 1, `IS THAT A FIN? QUICK, ${TAP} IT!`, {passing: true});
const breach = ({z, cx}, pod) => {                   // towards the far end of the pool, so that it always comes down in open water. A splash as it leaves, and one where it lands
  const o = ORCA, x = clamp(cx + lookingAt().L, ...pool()), d = x > (pool()[0] + pool()[1]) / 2 ? -1 : 1; Object.assign(o, {at: clock, x, d, pod, up: false, left: Math.max(o.left, ENJOYS)});
  for (const [wait, u] of [[.15, 0], [1.8, d * FAR_]]) burst(x - lookingAt().L + u, z.y1 - 4, 22, () => ({t0: clock + wait, vx: rnd(-20, 20), vy: rnd(-34, -12), g: 70, life: 1, c: ink(WHITE, 7), s: 2}));
};
gag('orca', {
  colour: 'navy', title: 'THE WHOLE POD', about: 'A whole pod of orcas jumps out of the water.', kind: () => ORCA.pod ? '' : null,
  hint: 'THAT ORCA HAS FRIENDS. 3 TIMES!', hinted: {passing: true}, clicks: 3, where: ['water'], on: () => clock - ORCA.at <= 2,
  before: [e => { breach(e, false); takeTurns(e.n, ['SPLOOOOSH!', 'WAIT TILL YOU MEET MY POD.'], .5); }], start(e) { breach(e, true); say('THE WHOLE POD IS UP!', e.n, .4); },
});
sighting('breach', {minor: true, title: 'JUST THE ONE ORCA', about: 'An orca jumps out of the water.', clue: `IS THAT A FIN? QUICK, ${TAP} IT!`, on: () => clock - ORCA.at <= 2 && !ORCA.pod});
