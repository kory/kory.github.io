/* ---------- the angel's hallucination after dark: the sky slowly turns into a painting by Van Gogh, and back. The daytime version is in gags/hallucination.js ---------- */
const deepness = (t) =>
  playing(dream, t) ? during(t - dream.at, dream.stay, 4, 4) * smooth(0.5, 1, NIGHT.level) : 0;
const NIGHTBLUES = [0x101c4c, 0x1a3478, 0x24509c, 0x3a72b8, 0x5e9aca, 0x96c4d4, 0xcfe0b8],
  STARLIGHT = [0xb8681c, 0xe09a26, 0xf4c63c, 0xfbe27a, 0xfff4c0, 0xfffbe4, 0xfffbe4],
  PAINTS = [NIGHTBLUES, STARLIGHT].map((l) => l.map((c) => pack(rgb(c))));
// The two large swirls and the stars: the position across (in widths of 580 dots, so .5 is the middle of the street) and down, the size compared to the height of the sky, the direction, and the amount of gold.
const WHIRLS = [
  [0.43, 0.46, 0.5, 1, 0.16],
  [0.61, 0.66, 0.36, -1, 0.1],
  [0.2, 0.3, 0.3, 1, 0.9],
  [0.86, 0.26, 0.36, -1, 1],
  [0.07, 0.66, 0.2, 1, 0.9],
  [0.33, 0.13, 0.15, -1, 0.95],
  [0.55, 0.15, 0.17, 1, 0.95],
  [0.71, 0.2, 0.14, 1, 0.9],
  [0.77, 0.7, 0.18, -1, 0.9],
  [0.95, 0.72, 0.17, 1, 0.9],
  [0.28, 0.72, 0.16, -1, 0.9],
  [-0.06, 0.3, 0.28, -1, 0.9],
  [1.07, 0.3, 0.3, 1, 0.9],
  [1.19, 0.64, 0.34, -1, 0.9],
  [1.32, 0.24, 0.28, 1, 0.95],
];
const glslOf = (v) => v.toFixed(4),
  DREAMT = shader(`uniform float A, HIGH, L, LEFT; uniform sampler2D PAINTS;
const float WHIRLS[${WHIRLS.length * 5}] = float[](${WHIRLS.flat().map(glslOf)});
void main() {
  float x = float(P.x) + LEFT, y = float(P.y), best = 0., q = 0., round_ = 0.; int k = -1;   // which whirl this dot of sky belongs to: how far round it, how far out
  for (int i = 0; i < ${WHIRLS.length}; i++) { float r = WHIRLS[i * 5 + 2] * min(HIGH, 150.) * (i < 2 ? 1.05 : .95); vec2 d = vec2((x - WHIRLS[i * 5] * 580.) / (i < 2 ? 1.45 : 1.), y - WHIRLS[i * 5 + 1] * HIGH); float far = length(d), near = 1. - far / r; if (near > best) { best = near; k = i; q = far; round_ = atan(d.y, d.x) / TURN; } }
  float band, along, tone, gold = 0., many = 0.;
  if (k >= 0) {                                      // strokes going round and round
    float way = WHIRLS[k * 5 + 3], warm = WHIRLS[k * 5 + 4], s = q / 2.6 - (k < 2 ? round_ * 6. * way : 0.) + A * (k < 2 ? .35 : 0.); many = max(5., nearest(q * .75)); band = mod(floor(s), k < 2 ? 6. : 48.) + float(k * 50); along = round_ * many * way - A * (1.1 + 5. / (q + 6.));   // where a round is complete, everything has come round a whole number of times, so there is no seam
    tone = k < 2 ? 3.2 + sin(s * TURN / 6.) * 2.3 : max(0., 6.4 - q * .3); gold = warm * (k < 2 ? (q < 7. ? 6. : 1.) : q < 5. ? 9. : 1.5 - q * .055 + ((int(band) & 1) == 1 ? .25 : -.2));
  } else { float wave = y + sin(x * .021 + A * .35) * 9. + sin(x * .05 - A * .5 + y * .03) * 4.; band = floor(wave / 2.7) + 700.; along = x / 9. - A * 1.5 + band * .37; tone = 1.5 + sin(wave * .085 + 1.) * 1.2 + y / HIGH * 1.6; }   // and the wind between them, rolling by
  float at = along + cell(int(band), 250), grain = cell(int(many > 0. ? mod(floor(at), many) : floor(at)), int(band) & 1023); int shade = clamp(int(nearest(tone + (grain - .5) * 2.4 - (fract(at) < .1 ? .8 : 0.))), 0, 6);
  paint(texelFetch(PAINTS, ivec2(gold > 5. ? 5 : shade, gold > .35 + grain * .5 ? 1 : 0), 0).rgb, L / 16.);
}`),
  DREAMPAINT = texture('colour', 7, 2, Uint32Array.from(PAINTS.flat()));
function dreamSky(t) {
  const l = 8 * deepness(t),
    h = Math.min(H, HORIZON + oy + 2);
  if (l > 0.1)
    wash(
      DREAMT,
      {
        A: t - dream.at,
        HIGH: h,
        LEFT: Math.round(cx - W / 2) - SCENE.sit(false).home + 290,
        L: l,
        PAINTS: DREAMPAINT,
      },
      [0, 0, W, h],
    );
}
// By day, the colours become slightly wrong.
const trippy = (c) => {
  const [r, g, b] = bytes(c);
  return pack(mix([r, g, b], [g, b, r], 0.8));
};
