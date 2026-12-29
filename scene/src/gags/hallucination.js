/* ---------- ask the angel three times and the facts start to slip ---------- */
const dream = act(20), PURPLE = () => { const out = LUT.slice(); for (let s = 0; s < 8; s++) out[1 + GREEN * 8 + s] = pack(mix(bytes(DAY.things[1 + LILAC * 8 + s]), moonlit(DAY.things[1 + LILAC * 8 + s]), NIGHT.level)); return out; };
const LABELS = {pup: 'CAT', kory: 'GIRAFFE', picnic: 'PIZZA', angel: 'TOASTER', car6: 'WHALE', car7: 'BANANA', sun: 'FRIED EGG', ferry: 'SHOE', carrier: 'STAPLER', patio0: 'TACO', lamp: 'BROCCOLI', delorean: 'HAMSTER', car1: 'PICKLE', door1: 'FRIDGE', bunny0: 'POTATO', car2: 'SPOON', monger: 'WIZARD', bench: 'PIANO'};
function hallucinate(t) {                            // everything sways, and an object detector is very sure of itself
  const a = t - dream.at, lit = (m, q) => DAY.folk[1 + m * 8 + q]; if (!playing(dream, t)) return; const deep = during(a, dream.stay, 1) * 3; for (let y = 0; y < H; y++) { const s = Math.round(Math.sin(y * .05 + t * 3) * deep), i = y * W; if (s > 0) buf.copyWithin(i + s, i, i + W - s); else if (s < 0) buf.copyWithin(i, i - s, i + W); }
  Object.entries(LABELS).forEach(([name, label], i) => {
    const z = zoneOf(name); if (!z || a < .5 + i * .22 || a > dream.stay - .4 || !onScreen(middle(z), -12)) return; const c = lit([K.TEAL, K.GOLD, K.PINK, K.SNOW, K.RED][i % 5], 7), [x0, y0, x1, y1] = [z.x0 - 1, z.y0 - 1, z.x1 + 1, z.y1 + 1].map(Math.round);
    along(x0, 0, x1, 0, x1 - x0, x => { put(x, y0, c); put(x, y1, c); }); along(y0, 0, y1, 0, y1 - y0, y => { put(x0, y, c); put(x1, y, c); });
    const text = label + ' ' + (99 + cell(i, 170) * .99).toFixed(1) + '%', x = clamp(x0, 1, W - text.length * 4 - 3), y = name === 'picnic' || name === 'car6' ? y1 - 7 : Math.max(1, y0 - 7); grid(x, x + text.length * 4 + 1, y, y + 7, (u, v) => put(u, v, c)); letters(text, x + 1, y + 1, (u, v) => put(u, v, lit(K.INK, 0)));
  });
  const sign = 'HALLUCINATING' + '.'.repeat(1 + (t * 3 | 0) % 3), x = Math.round(W / 2 - 58), y = W > H ? 62 : 116; grid(x, x + 116, y, y + 26, (u, v) => put(u, v, lit(K.INK, 0), 13)); letters(sign, 0, 0, (u, v) => grid(0, 2, 0, 2, (p, q) => put(x + 4 + u * 1.72 + p, y + 4 + v * 2 + q, lit(K.PINK, 7)))); letters('CONFIDENCE: 100%', x + 26, y + 18, (u, v) => put(u, v, lit(K.TEAL, 7)));
}
onto('light', hallucinate, 1);
hintAt('angel', 3, `${TAP} THE ANGEL 3 TIMES. TRUST NOTHING.`, {first: 5});
clicks({
  angel({n, z, cx}) { const answer = what => () => { if (!playing(dream)) say(what, n); }; buildUp(n, n, [answer('ASK ME ANYTHING.'), answer('ARE YOU SURE? ASK AGAIN.')], () => { dream.at = clock; play([[n, 'THIS IS AN UNEDITED PHOTO. I AM 100% SURE.', .3], ['pup', 'MEOW!', 5.4], ['cat', 'WOOF!', 6], ['car7', 'I HAVE ALWAYS BEEN PURPLE.', 7.4], ['picnic', 'STRAWBERRY HAS TWO RS.', 10.6], ['kory', 'I HAVE ALWAYS HAD SIX FINGERS.', 13.4], ['patio1', 'AS CITED IN A PAPER I JUST MADE UP.', 16.2], [n, 'SORRY FOR THE CONFUSION!', dream.stay + .2]]); }); sparkle(cx, z.y0 + 7, 28, [12, 22], [.9, 1.7], v => v - 4); },
});
