/* ---------- a click on the neon cross of the church. Golden light fills the sky, Jesus comes down, and everybody who is alive bows (effects.js): people, animals and trees ---------- */
// SETSOFF: when he starts to come down. HOVERS: when he has arrived. RISES: when he goes up again.
const SAVIOR = act(24),
  SETSOFF = 1.6,
  HOVERS = 6.6,
  RISES = 18.6,
  HISSTOP = stops(17),
  HEAVENLY = pack([255, 214, 120]);
const saviorArt = sheet(52, 60, 26, 56, (p, f, blesses) => {
  // From the front with open arms. f: the movement of the hem of his robe.
  const sway = [0, 0.8, 0, -0.8][f],
    fold = (x, y) =>
      7.2 - (((x + (y + 40) * x * 0.004) | 0) % 4 === 0 ? 1.7 : 0) - Math.max(0, x) * 0.1;
  p.ell(0, -41, 6, 6.4, K.BROWN, 3.6);
  for (const d of [-1, 1]) p.tube(d * 4.4, -41, d * 5.4, -31, 2, 1.6, K.BROWN, 3.6 - d * 0.4); // Long hair, drawn first.
  for (const d of [-1, 1]) {
    p.tube(d * 2.6 + sway, -2, d * 2.8 + sway, 1, 1.4, 1.2, K.SKINB, 5);
    p.box(Math.round(d * 2.8 + sway) - 1, 1, Math.round(d * 2.8 + sway) + 2, 2, K.BROWN, 3);
  }
  p.poly(
    [
      [-6.5, -34],
      [6.5, -34],
      [6, -20],
      [9.5 + sway, -3],
      [7 + sway, -1],
      [-7 + sway, -1],
      [-9.5 + sway, -3],
      [-6, -20],
    ],
    K.SNOW,
    fold,
  );
  const arm = (d, up) => {
    const e = up ? [d * 11, -29] : [d * 12, -28],
      h = up ? [d * 12, -39] : [d * 20, -31];
    p.tube(d * 5.5, -32, ...e, 2.6, 3, K.SNOW, 5.6 - d * 0.4);
    p.tube(...e, h[0] - (up ? 0 : d * 2), h[1] + (up ? 3 : 0), 3, 3.4, K.SNOW, 5.8 - d * 0.4);
    p.ell(h[0], h[1], 1.8, up ? 2.2 : 1.7, K.SKINB, 5.6);
    if (up)
      for (const u of [0, 1])
        p.box(Math.round(h[0]) + u, h[1] - 4, Math.round(h[0]) + u + 1, h[1] - 1, K.SKINB, 6);
  };
  arm(-1, false);
  arm(1, blesses);
  p.tube(-5, -33, 5, -19, 2.3, 2.6, K.RED, 4.2);
  p.tube(5, -19, 7.5 + sway, -7, 2.4, 1.6, K.RED, 3.6); // The red sash over his shoulder.
  p.ell(0, -35, 2, 2, K.SKINB, 4.4);
  p.ell(0, -41, 3.7, 4.6, K.SKINB, 6.4);
  p.ell(0, -45.4, 4, 1.8, K.BROWN, 4.4);
  p.box(-4, -45, -2, -41, K.BROWN, 4);
  p.box(3, -45, 5, -41, K.BROWN, 3.6);
  p.ell(0, -37.2, 3, 2.2, K.BROWN, 4);
  p.box(-1, -39, 2, -38, K.SKINB, 3);
  for (const x of [-2, 2]) p.put(x, -42, K.INK, 1);
});
// His light: brightest around him, with slow, wide rays, and golden in the whole picture. AT0: his position. K: the strength.
const HEAVENWASH =
  shader(`uniform sampler2D PICTURE; uniform vec2 AT0; uniform float T, K; void main() {
  vec2 q = (vec2(P) - AT0) * vec2(1., 1.15); float r = length(q), a = atan(q.y, q.x), rays = .5 + .28 * sin(a * 9. + T * .21) + .22 * sin(a * 17. - T * .16 + 2.);
  float near = exp(-r / 58.), l = .62 + .38 * exp(-r / 240.); vec3 was = texelFetch(PICTURE, P, 0).rgb, c = was; c = mix(c, dot(c, vec3(.3, .59, .11)) * vec3(1.22, 1.02, .66), .5 * l * K);   // everything turns golden,
  c *= 1. + K * l * vec3(.85, .6, .16); float more = K * (.1 * l + rays * .5 * exp(-r / 230.) + near * 1.15); more = floor(more * 40. + bay(P.x, P.y)) / 40.;                                             // and brighter, but what is dark stays dark; and the light itself comes on top
  outshine(was, clamp(c + mix(vec3(1., .72, .24), vec3(1., .96, .8), smoothstep(.2, .9, more)) * more, 0., 1.));
}`);
const glory = (t) => {
  const a = t - SAVIOR.at;
  return a < 0 || a > SAVIOR.stay ? 0 : smooth(0, 5, a) * (1 - smooth(RISES + 0.6, SAVIOR.stay, a));
}; // The light rises and fades slowly, because it must never flash.
const spotOfHis = (t) => {
  const a = t - SAVIOR.at,
    up = 1 - smooth(SETSOFF, HOVERS, a) + smooth(RISES, RISES + 4, a);
  return [
    Math.round(clamp(SUN[0] - lookingAt().L, 34, W - 34)),
    178 + oy + Math.sin(t * 1.1) * 1.6 - up * (178 + oy + 20),
  ];
};
effect('bow', {
  much: (t) => {
    const a = t - SAVIOR.at;
    return playing(SAVIOR, t)
      ? smooth(HOVERS + 0.6, HOVERS + 2.2, a) * (1 - smooth(RISES - 2, RISES - 0.6, a))
      : 0;
  },
  toward: (t) => spotOfHis(t)[0] + lookingAt().M,
  stills: true,
  trees: 2.6,
  how: {
    'person resident kory sitter toddler waldo': tips(),
    'crouching climber player': leftwards(tips()),
    cat: leftwards(dips()),
    'dog pup bunny raccoon dubs': dips(),
    'bird gull eagle owl hen': leans(),
    'family dogAhead': lowers(),
  },
});
onto('houses', (t, L) => {
  spotAt('cross', L, STEEPLE.x + 13, STEEPLE.y - ROOFCROSS.high - 3, STEEPLE.x + 30, STEEPLE.y + 2);
  const k = glory(t);
  if (k) {
    const [x, y] = spotOfHis(t);
    light(x, y - 20, 420, HEAVENLY, 1.5 * k, 250 + oy);
  }
});
// When he is out of sight, somebody on the street quotes the centurion.
onto('light', (t) => {
  if (SAVIOR.left === SAVIOR.at || !playing(SAVIOR, t) || t - SAVIOR.at < RISES + 4) return;
  SAVIOR.left = SAVIOR.at;
  const near = ZONES.filter(
      (z) => /^(person\d+|monger|patio0)$/.test(z.name) && onScreen(middle(z), -30) && visible(z),
    ),
    who = near.find((z) => /^person\d+0$/.test(z.name) && onScreen(middle(z), -60)) || near[0];
  say('TRULY, HE WAS THE SON OF GOD.', who ? who.name : 'kory');
});
onto('light', (t) => {
  // This is drawn after all other light, so that nothing makes it darker.
  const k = glory(t);
  if (!k) return;
  const [x, y] = spotOfHis(t),
    a = t - SAVIOR.at;
  wash(HEAVENWASH, { AT0: [x, y - 34], T: t, K: k });
  const ring = pack([255, 226, 110]);
  sheen(x, y - 26, 34, 46, pack([255, 250, 226]), 13 * k);
  for (let i = 0; i < 40; i++) {
    const u = (i * TURN) / 40;
    fill(
      Math.round(x + Math.cos(u) * 10),
      Math.round(x + Math.cos(u) * 10) + 1,
      Math.round(y - 41 + Math.sin(u) * 10),
      Math.round(y - 41 + Math.sin(u) * 10) + 1,
      ring,
    );
  }
  blit(saviorArt((t * 2.4) & 3, a > HOVERS && a < RISES - 1), x, Math.round(y), 1, DAY.paints);
  zoneAt('christ', x, Math.round(y), 10, 48, 0);
});
const SERMONS = [
  [
    ['christ', 'I AM THE WAY, THE TRUTH, AND THE LIFE.'],
    ['kory', 'SO YOU ARE THE GROUND TRUTH.'],
    ['christ', 'NO ONE COMES TO THE FATHER EXCEPT THROUGH ME!'],
  ],
  [
    ['christ', 'REPENT! THE KINGDOM OF HEAVEN IS AT HAND!'],
    ['kory', 'CAN MY TRAINING RUN FINISH FIRST?'],
    ['christ', 'GET BEHIND ME, SATAN!'],
  ],
  [
    ['christ', 'I DIED FOR YOUR SINS!'],
    ['kory', 'EVEN THE ONES IN PRODUCTION?'],
    ['christ', 'ALL OF THEM. NOW GO, AND SIN NO MORE!'],
  ],
  [
    ['christ', 'THOU SHALT HAVE NO OTHER GODS BEFORE ME!'],
    ['kory', 'I SAID THANK YOU TO A CHATBOT ONCE.'],
    ['christ', 'REPENT! AND READ YOUR BIBLE!'],
  ],
];
gag('cross', {
  colour: 'gold',
  title: 'CHRIST IS KING',
  about:
    'Jesus comes down from the sky in golden light, and everybody who is alive bows. Even the trees.',
  clue: 'THERE IS A CHURCH BEHIND THE GREEN HOUSE. LOOK AT ITS ROOF.',
  clicks: 3,
  before: ['BONG.', 'BONG! SOMEBODY UP THERE HEARD THAT.'],
  where: ['ground'],
  busy: [
    'PATIENCE IS A VIRTUE.',
    'MY HOUR HAS NOT YET COME.',
    'I WAITED THREE DAYS. YOU CAN WAIT ONE MINUTE.',
  ], // Things in the sky, such as the northern lights, don't delay this gag.
  on: SAVIOR,
  during: 'HALLELUJAH!',
  start() {
    const storm = raining(clock) || WEATHER.rain > 0.3 || WEATHER.storm > 0.3;
    SAVIOR.at = clock;
    hail(HISSTOP);
    if (storm) {
      if (raining(clock)) DRIZZLE.at = clock - DRIZZLE.stay;
      WEATHER.calms = 2.6;
    } // From the Bible: 'and there was a great calm'.
    const s = nextLine(SERMONS, 'sermons');
    play([
      ...(storm
        ? [
            ['christ', 'PEACE! BE STILL!', 0.15],
            ['kory', 'MY WEATHER MODEL DID NOT SEE THAT COMING.', 3],
          ]
        : [['kory', 'UH. WHAT DID YOU JUST CLICK?', 0.3]]),
      ['christ', 'BEHOLD! I AM THE ALPHA AND THE OMEGA!', HOVERS - 0.2],
      [
        'kory',
        zoneOf('chicken') ? 'EVERYBODY BOWS. EVEN THE CHICKEN.' : 'EVERYBODY BOWS. I AM BOWING.',
        HOVERS + 2.4,
      ],
      ...s.map(([who, what], i) => [who, what, HOVERS + 5 + i * 3]),
    ]);
  },
});
clicks({
  christ: lines(
    'REPENT!',
    'I SAW THAT. ALL OF IT.',
    'JOHN 3:16. LOOK IT UP.',
    'I WILL SEE YOU ON SUNDAY. THE CHURCH IS RIGHT THERE.',
  ),
});
