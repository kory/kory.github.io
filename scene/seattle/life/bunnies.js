function cat(t, L) {
  const off = hiding(.3, 1.5), X = 195 - L - off * off * 40, Y = 421 + oy + off * 16; if (off === 1 || !onScreen(X, 16) || Y > H + 12) return; const awake = off > 0 || ago('cat') < 3.5, f = Math.floor(t * (awake ? 3 : .8)) & 1; zoneAt('cat', X, Y, 11, 9, 6); stamp(catArt(awake, f), X, Y);
  if (!awake) stream(t, 2, .35, (q, i) => { if (q < .85) dots(X - 9 - q * 4, Y - 6 - q * 9, [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]], ink(WHITE, 6), 12 * (1 - q) | 0); });   // z z z
}
/* ---------- bunnies, munching: two on the grass by the street, two on the lawn on the right ---------- */
const BUNNIES = [{side: 0, x: 142, y: 354, go: 17, coat: K.HONEY}, {side: 0, x: 188, y: 352, go: -13, coat: K.BLOND}, {side: 1, x: 566, y: 409, go: 15, coat: K.TAN}, {side: 1, x: 592, y: 401, go: -10, coat: K.SNOW}];
const bunny = creature(22, 22, 10, 18, (p, i, f) => {   // round all over, with big upright ears. 0 and 1 munching, 2 sitting up to look, 3 in mid hop
  const c = BUNNIES[i].coat, up = f === 2, hop = f === 3, x = up ? 1 : 2, y = up ? -8 : hop ? -5 : -4;               // x, y: the head
  p.ell(-4.4, -2.6, 1.7, 1.7, K.SNOW, 7); p.ell(-1.2, up ? -3.6 : -3, hop ? 3.8 : 3.2, up ? 3.7 : 3, c, 5); p.box(-3, -1, 1, 0, c, 6.4); p.box(2, -1, 4, 0, c, 6.4); p.ell(up ? 1.2 : .6, up ? -2.6 : -1.8, 1.3, 1.5, K.CREAM, 6);
  for (const [k, q] of [[-2, 4], [1, 6]]) if (hop) p.box(x - 5, y - 3 + (k > 0 ? 1 : -1), x, y - 1 + (k > 0 ? 1 : -1), c, q); else { p.box(x + k, y - 7, x + k + 2, y - 1, c, q); p.box(x + k + (k > 0 ? 0 : 1), y - 6, x + k + (k > 0 ? 1 : 2), y - 2, K.PINK, 5.4); }
  p.ell(x + .4, y + .3, 2.9, 2.6, c, 5.8); p.ell(x + 1.6, y + 1.4, 1.3, 1, K.CREAM, 6.6); p.box(x + 1, y - 1, x + 2, y + 1, K.INK, 0); p.put(x + 2, y + 1, K.PINK, 4.4); if (f < 2) { p.put(x + 3, y + 2, K.MOSS, 6); p.put(x + 4, y + 2 - f, K.MOSS, 7); }   // a blade of grass on its way in
});
function bunnies(side, now, L) {                       // munch, two hops along, munch, two hops back; startled, they jump
  BUNNIES.forEach((o, i) => {
    if (o.side !== side) return; const hops = t => (clamp((t + i * 4.3) % 14 - 6) - clamp((t + i * 4.3) % 14 - 13)) % 1 > 0, t = landed('bunny' + i, now, hops), q = (t + i * 4.3) % 14, out = clamp(q - 6) - clamp(q - 13), hopping = out % 1 > 0, a = ago('bunny' + i), leap = a < .7 ? arch(a / .7) * 9 : 0, lifted = i === 1 ? abduction(t) : 0, X = (o.now = o.x + o.go * out) - L, Y = o.y + oy; if (!onScreen(X, 12)) return; const down = lifted ? 0 : hiding(1 + i * .8, 1.1); if (down) { lyingAt(Y, () => oval(X, Y, 7 * Math.min(1, down * 4), 2 * Math.min(1, down * 4), folk(K.INK, 1))); if (down < 1) groundedAt(Y, () => tucked(bunny(i, 2), X, Y + Math.round(down * 17), Y + 1, FLUT, Math.sign(o.go))); if (down < .5) zoneAt('bunny' + i, X, Y, 7, 13, 2); return; }   // it is a rabbit hole
    const d = Math.sign(o.go) * (q > 13 ? -1 : 1), f = lifted ? 2 : hopping || leap ? 3 : a < 3 || (t + i * 2.7) % 7 < 1 ? 2 : Math.floor(t * 5 + i) & 1, p = bunny(i, f), high = leap + Math.abs(Math.sin(out * TURN)) * 3 + lifted * 46;
    zoneAt('bunny' + i, X, Y - high, 7, 13, 2); throwShade(p, X, Y, d, L); groundedAt(Y, () => cast(p, X, Math.round(Y - high), d));
  });
}
function butterflies(t, L) { if (fairWeather()) for (let i = 0; i < 4; i++) { const x = [60, 235, 340, 470][i] + Math.sin(t * .31 + i * 2) * 34 + Math.sin(t * 1.1 + i) * 6 - L, y = 268 + i * 34 + Math.sin(t * .8 + i * 3) * 11 + oy, f = Math.sin(t * 13 + i) > 0, m = [DAFF, LILAC, WHITE, TULIP][i]; put(x, y, ink(DARK, 1)); for (const k of [-1, 1]) { put(x + k, y - 1, ink(m, 6)); if (f) { put(x + k * 2, y - 1, ink(m, 5)); put(x + k * 2, y - 2, ink(m, 7)); } put(x + k, y, ink(m, 4)); } } }
clicks({
  cat: dearly('PURRRRR...', 'YOU MAY PET ME ONCE.', 'I PUSHED IT OFF THE TABLE FOR SCIENCE.', 'FIVE MORE HOURS.'),
});
const NIBBLES = ['NOM NOM NOM.', 'WE ARE GREAT AT MULTIPLYING. EVEN MATRICES.', 'I ONLY EAT ORGANIC TOKENS.', 'IT IS A RABBIT HOLE. BRING SNACKS.'];
gag('bunny', {
  ends() { const a = clock - UFO.at; if (a > 1.8 && a < 2.2) UFO.at = clock - 9.4; else if (a >= 2.2 && a < 7.2) UFO.at = clock - 8.8 + clamp((a - 2.2) / 1.8) * 1.6; },   // the bunny comes down again, from wherever it is
  colour: 'lime', title: 'JUST TAKING A SAMPLE', about: 'A UFO beams up a bunny, has a look at it, and puts it back.',
  dry: true,where: ['garden', 'sky'], hint: `DON'T BOTHER THAT BUNNY 3 TIMES.`, hinted: {name: 'bunny1'}, clicks: 3, apart: true, on: () => playing(UFO), during: NIBBLES, before: [NIBBLES], always({z, cx}) { hearts(cx, z.y0); }, start({n}) { UFO.at = clock; hold(UFO.stay); takeTurns(n, NIBBLES); }});   // bother the same one three times, and somebody notices
