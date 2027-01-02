/* ---------- two graphics cards run at the same time. The snow on the mountains melts, people put on sunglasses, and the fishmonger starts a barbecue ---------- */
const MELT = act(54, { at: -999 }),
  SINGED = pack([255, 112, 40]),
  heat = (t) => during(t - MELT.at, MELT.stay, 9, 9),
  scorching = (t) => {
    const a = t - MELT.at;
    return a > 3 && a < MELT.stay - 5;
  };
const thawing = (when, c) => ((c & 0xffffff) | (Math.max(1, when * 255) << 24)) >>> 0; // The colour of the rock under the snow. The mask says where it is.
const BARE = brush(
  `vec4 rock = picture(AT); if (rock.a == 0. || rock.a > K.x) discard; paint(mix(rock.rgb, C, K.y), K.z / 16.);`,
);
const SHIMMER = shader(
  `uniform sampler2D PICTURE; uniform float T, HEAT, FEET; void main() { float v = FEET - float(P.y); int s = int(nearest(sin(v * .42 + T * 7.) * 1.5 * HEAT * (1. - v / 62.))); if (s == 0) discard; retouch(texelFetch(PICTURE, clamp(P + ivec2(s, 0), ivec2(0), VIEW - 1), 0).rgb); }`,
);
let THAW = null;
function meltdown(t, L) {
  // Every dot of snow turns into rock, starting at the bottom, and returns in the opposite order.
  const k = heat(t);
  if (k < 0.01 || !PANO) return;
  const { w, h, d } = PANO,
    X = X0 - L - look * 0.7,
    Y = HORIZON + oy - h + 1;
  if (!THAW) {
    THAW = image(w, h, new Uint32Array(w * h));
    const dark = rgb(0x3a3860),
      lite = rgb(0x82749c),
      warm = rgb(0xe2a890);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = d[y * w + x];
        if (v && madeOf(v) === 3 && y < foothills[x])
          THAW.paint[y * w + x] = thawing(
            clamp(
              0.12 + (1 - y / h) * 0.6 + (noise(x * 0.13, y * 0.2) - 0.5) * 0.5 + bay(x, y) * 0.06,
              0.05,
              0.97,
            ),
            pack(mix(mix(dark, lite, shadeIn(v) / 7), warm, 0.2)),
          );
      }
  }
  BARE(X, Y, w, h, {
    art: THAW,
    c: pack(moonlit(pack([112, 100, 128]))),
    k: [k, (12 * NIGHT.level) / 16, (13 + 2 * NIGHT.level) | 0, 0],
    overlay: true,
  });
}
function hotStuff(t, L) {
  // The cards glow, and the air above them shimmers.
  const k = heat(t);
  if (k < 0.01) return;
  const n = clamp(PARCEL.home, 1, 4),
    x = 482 + (n - 1) * 3.5 - L,
    y = 390 + oy;
  halo(x, y - 2, 16 + n * 3.5, 17, SINGED, 9 * k + Math.sin(t * 5));
  for (let i = 0; i < n; i++)
    fill(480 - L + i * 7, 485 - L + i * 7, y - 5 + (i & 1), y - 4 + (i & 1), SINGED, 12 * k);
  light(x, y - 6, 92, SINGED, 0.9 * k, y + 4);
  wash(SHIMMER, { T: t, HEAT: k, FEET: Math.round(y) }, [
    Math.max(2, Math.round(x - 19)),
    Math.round(y) - 61,
    Math.min(W - 2, Math.round(x + 19)),
    Math.round(y) - 7,
  ]);
}
// The fishmonger comes over to our side.
const CHEF = TALLNESS.map((h) => ({
    h,
    top: K.TEAL,
    leg: K.INK,
    skin: K.SKINA,
    hair: K.BROWN,
    apron: 1,
    hat: K.GOLD,
  })),
  GRILLING = { ...CHEF[3], push: 1 },
  PACE = 36;
let cooksWay = null;
const trip = () => (cooksWay ||= wayTo([212, 316], [508, 389])),
  crossing = () => trip().long / PACE,
  SETS_OFF = 4;
const cooking = (t) => {
  const a = t - MELT.at;
  return MELT.chef && a > SETS_OFF && a < MELT.stay
    ? clamp((a - SETS_OFF) / crossing()) - clamp((a - (MELT.stay - crossing())) / crossing())
    : 0;
}; // 0 at his stand, 1 at the grill.
const COOK = afoot((t) => {
  const q = cooking(t);
  if (!q) return [];
  const home = t - MELT.at > MELT.stay - crossing(),
    there = q === 1,
    { x, y, d, walked } = strides(trip(), q * trip().long, home),
    o = CHEF[stageOf(y)],
    p = there ? pose(GRILLING, -1, person) : striding(o, walked);
  return [
    {
      x,
      y,
      p,
      d: there ? -1 : d,
      name: 'monger',
      tall: o.h,
      then(X, Y, _, L) {
        if (!there) return;
        const hx = X - p.hand[0],
          hy = Y + p.hand[1],
          flick = Math.sin(t * 0.8 - 0.4) > 0.9 ? -3 : 0;
        {
          const end = (i) => hy + 1 + i * (flick ? 0.1 : 0.5) + (flick * i) / 9;
          streak(hx, end(0), hx - 6, end(6), ink(K.INK, 3));
          streak(hx - 7, end(7), hx - 8, end(8), ink(K.GREY, 7));
        }
        for (const [u, v] of PARCEL.home > 2
          ? [
              [-22, 0],
              [-9, 1],
            ]
          : [[-22, 0]])
          salmon(X + u, Y - 6 + v, Math.sin(t * 0.8 + u) > 0.92 ? 0.5 : 0);
        stream(t, 12, 0.4, (r, i) => {
          puff(
            X - 15 + Math.sin(i * 5 + t) * 9 * r + cell(i, 300) * 10 - 5,
            Y - 10 - r * 40,
            2 + r * 6,
            2 + r * 4,
            ink(K.SNOW, 5),
            6 * (1 - r),
          );
        });
        if (NIGHT.level) halo(493 - L, Y - 5, 22, 9, SINGED, 7 * NIGHT.level);
      },
    },
  ]; // The food on the grill.
});
const tooMany = (wait) => {
  MELT.chef = !packing(clock) && !HOMETIME.on; // If he has gone home, nobody cooks.
  // This starts when the power is back.
  MELT.at = clock + wait;
  play(
    [
      [kidsVoice(), 'DADDY? WHERE DID THE SNOW GO?', 5],
      ['kory', 'IT IS A SPACE HEATER THAT DOES MATH.', 9],
      ...(MELT.chef
        ? [
            ['monger', 'NOBODY MOVE. THAT IS A PERFECT SEAR.', SETS_OFF + crossing() + 0.4],
            ['monger', 'ORDER UP! THERMAL THROTTLED SALMON!', SETS_OFF + crossing() + 6],
            ['kory', 'FINALLY. A MODEL THAT PUTS FOOD ON THE TABLE.', SETS_OFF + crossing() + 10.6],
          ]
        : []),
      ['picnic', 'I MISS THE MOUNTAINS.', MELT.stay - 14],
      ['kory', 'FINE. I WILL UNPLUG ONE.', MELT.stay - 10],
    ],
    wait,
  );
};
onto('mountains', meltdown);
onto('path', hotStuff);
