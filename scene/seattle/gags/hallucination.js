/* ---------- after three clicks, the angel starts to hallucinate ---------- */
const dream = act(20),
  PURPLE = () => {
    const out = LUT.slice();
    for (let s = 0; s < 8; s++)
      out[dye(GREEN, s)] = pack(
        mix(bytes(DAY.paints[dye(LILAC, s)]), moonlit(DAY.paints[dye(LILAC, s)]), NIGHT.level),
      );
    return out;
  };
const LABELS = {
  pup: 'CAT',
  kory: 'GIRAFFE',
  picnic: 'PIZZA',
  angel: 'TOASTER',
  car6: 'WHALE',
  car7: 'BANANA',
  sun: 'FRIED EGG',
  ferry: 'SHOE',
  carrier: 'STAPLER',
  patio0: 'TACO',
  lamp: 'BROCCOLI',
  delorean: 'HAMSTER',
  car1: 'PICKLE',
  door1: 'FRIDGE',
  bunny0: 'POTATO',
  car2: 'SPOON',
  monger: 'WIZARD',
  bench: 'PIANO',
};
const SWAYING = shader(
  `uniform sampler2D PICTURE; uniform float T, DEEP; void main() { int s = int(nearest(sin(float(P.y) * .05 + T * 3.) * DEEP)), x = P.x - s; if (s == 0 || x < 0 || x >= VIEW.x) discard; retouch(texelFetch(PICTURE, ivec2(x, P.y), 0).rgb); }`,
);
function hallucinate(t) {
  // By day everything sways, and an object detector labels things wrongly but with confidence.
  const a = t - dream.at,
    lit = (m, q) => DAY.paints[dye(m, q)];
  if (!playing(dream, t)) return;
  const deep = during(a, dream.stay, 1) * 3;
  wash(SWAYING, { T: t, DEEP: deep });
  Object.entries(LABELS).forEach(([name, label], i) => {
    const z = zoneOf(name);
    if (!z || a < 0.5 + i * 0.22 || a > dream.stay - 0.4 || !onScreen(middle(z), -12)) return;
    const c = lit([K.TEAL, K.GOLD, K.PINK, K.SNOW, K.RED][i % 5], 7),
      x0 = z.x0 - 1,
      y0 = z.y0 - 1,
      x1 = x0 + Math.round(z.x1 - z.x0 + 2),
      y1 = y0 + Math.round(z.y1 - z.y0 + 2);
    for (const y of [y0, y1]) fill(x0, x1 + 1, y, y + 1, c);
    for (const x of [x0, x1]) fill(x, x + 1, y0, y1 + 1, c);
    const text = label + ' ' + (99 + cell(i, 170) * 0.99).toFixed(1) + '%',
      x = clamp(x0, 1, W - text.length * 4 - 3),
      y = name === 'picnic' || name === 'car6' ? y1 - 7 : Math.max(1, y0 - 7);
    fill(x, x + text.length * 4 + 1, y, y + 7, c);
    words(text, x + 1, y + 1, lit(K.INK, 0));
  });
  const sign = 'HALLUCINATING' + '.'.repeat(1 + (((t * 3) | 0) % 3)),
    x = onGlass((W / 2 - 58) | 0),
    y = W > H ? 62 : 116;
  fill(x, x + 116, y, y + 26, lit(K.INK, 0), 13);
  spun(textArt(sign, dye(K.PINK, 7)), x + 4, y + 4, 0, 1.72, 2, DAY.paints);
  words('CONFIDENCE: 100%', x + 26, y + 18, lit(K.TEAL, 7));
}
onto('light', hallucinate, 1);
gag('angel', {
  colour: 'violet',
  title: 'HALLUCINATION',
  about: 'The angel makes things up, and the whole picture goes wrong for a while.',
  dry: true,
  hint: `${TAP} THE ANGEL 3 TIMES. TRUST NOTHING.`,
  hinted: { first: 5 },
  clicks: 3,
  on: dream,
  before: ['ASK ME ANYTHING.', 'ARE YOU SURE? ASK AGAIN.'],
  always({ z, cx }) {
    sparkle(cx, z.y0 + 7, 28, [12, 22], [0.9, 1.7], (v) => v - 4);
  },
  start({ n }) {
    dream.at = clock;
    play([
      [n, 'THIS IS AN UNEDITED PHOTO. I AM 100% SURE.', 0.3],
      ['pup', 'MEOW!', 5.4],
      ['cat', 'WOOF!', 6],
      ['car7', 'I HAVE ALWAYS BEEN PURPLE.', 7.4],
      ['picnic', 'STRAWBERRY HAS TWO RS.', 10.6],
      ['kory', 'I HAVE ALWAYS HAD SIX FINGERS.', 13.4],
      ['patio1', 'AS CITED IN A PAPER I JUST MADE UP.', 16.2],
      [n, 'SORRY FOR THE CONFUSION!', dream.stay + 0.2],
    ]);
  },
});
