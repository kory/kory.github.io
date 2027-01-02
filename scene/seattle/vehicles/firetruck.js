const SIREN = pack([255, 80, 70]);
/* ---------- a long Seattle ladder truck that bends in the middle and has a second driver at the back. After a click it stops, raises the ladder, and a firefighter at the top uses the hose ---------- */
const rescue = driveBy('firetruck', 42, [191, -13]);
const ALARM = stops(12.6 + 2.2),
  SHOW = 7,
  engineArt = sheet(208, 58, 8, 50, (p, f) => {
    // f: which light is on.
    const shutter = (a, b, top = -24, foot = -9) => {
      p.box(a, top, b, foot, K.GREY, 5.4);
      for (let y = top + 1; y < foot; y += 2) p.box(a, y, b, y + 1, K.GREY, 3.4);
      p.box(((a + b) >> 1) - 1, foot - 2, ((a + b) >> 1) + 2, foot - 1, K.INK, 2);
    };
    const crew = (x, y) => {
      p.ell(x, y, 2.2, 2.4, K.SKINA, 5.4);
      p.box(x - 3, y - 4, x + 3, y - 2, K.GOLD, 6);
      p.box(x - 2, y - 5, x + 2, y - 4, K.GOLD, 7);
      eyes(p, [x - 1, x + 0.4], y);
    };
    // The front part: a large square red cab with a gold stripe.
    p.box(40, -14, 68, -7, K.INK, 2);
    p.poly(
      [
        [0, -8],
        [0, -28],
        [3, -32],
        [42, -32],
        [42, -6],
        [2, -6],
      ],
      K.RED,
      5,
    );
    p.poly(
      [
        [3, -29],
        [14, -29],
        [14, -19],
        [1, -19],
      ],
      K.INK,
      2,
    );
    for (const [a, b] of [
      [17, 26],
      [30, 39],
    ])
      p.box(a, -29, b, -19, K.INK, 2);
    for (const x of [15, 28, 41]) p.line(x, -30, x, -8, K.RED, 2);
    crew(9, -21.6);
    crew(21, -21.6);
    crew(34, -21.6);
    p.line(5, -21, 8, -27, K.DENIM, 6);
    p.box(-2, -27, 0, -20, K.GREY, 6);
    p.box(0, -16, 26, -14, K.GOLD, 6);
    p.box(24, -18, 42, -16, K.GOLD, 6);
    p.box(-1, -14, 2, -11, K.GLOW, 7);
    p.box(-5, -10, 4, -6, K.GREY, 6.6);
    p.box(-5, -8, 4, -7, K.GREY, 3);
    p.ell(21, -12, 2, 2, K.GOLD, 5); // stripe, headlight, chrome, badge
    p.box(5, -36, 20, -33, K.GREY, 4);
    p.box(5, -36, 11, -34, f ? K.RED : K.SNOW, f ? 7 : 5);
    p.box(13, -36, 20, -34, f ? K.SNOW : K.RED, f ? 5 : 7);
    p.box(28, -34, 34, -32, K.RED, 7);
    // The trailer, attached above the rear wheels of the front part.
    p.box(46, -24, 192, -15, K.RED, 4.8);
    p.box(72, -16, 192, -7, K.RED, 4.2);
    p.box(46, -26, 192, -24, K.GREY, 6);
    for (const [a, b] of [
      [73, 87],
      [90, 104],
      [107, 121],
      [124, 138],
    ])
      shutter(a, b);
    shutter(178, 189, -22);
    p.box(46, -20, 72, -18, K.GOLD, 6);
    for (const [a, b] of [
      [87, 90],
      [104, 107],
      [121, 124],
      [138, 178],
      [189, 192],
    ])
      p.box(a, -20, b, -18, K.GOLD, 6);
    p.box(72, -8, 192, -6, K.INK, 1.6);
    p.box(141, -16, 150, -11, K.GREY, 5);
    p.box(190, -15, 193, -10, K.RED, 7);
    p.poly(
      [
        [168, -26],
        [170, -38],
        [186, -38],
        [188, -26],
      ],
      K.RED,
      5,
    );
    p.box(171, -36, 178, -28, K.INK, 2);
    p.box(180, -36, 186, -28, K.INK, 2);
    crew(175, -30);
    p.box(172, -41, 184, -39, K.GREY, 4);
    p.box(174, -41, 178, -39, f ? K.SNOW : K.RED, 7); // the little cab at the back
    p.box(48, -30, 60, -26, K.GREY, 3.4);
    tyres(p, [18, 49, 62, 162], -5.6, 6, [-7, 7.4, 7, 1.8], [3.4, K.RED, 5.4], [K.GREY, 6]); // the turntable; black tyres on red wheels
  });
const LADDERSIGN = drawing(65, 8, 0, 0, (p) => {
  p.box(0, 0, 65, 7, K.RED, 4);
  p.box(0, 7, 65, 8, K.RED, 2);
  letters('CITY OF SEATTLE', 2, 1, (u, v) => p.put(u, v, K.GLOW, 7));
});
function ladderTruck(x, y, bump, L) {
  if (onCall('fire')) answers(x, ALARM, L);
  const f = (clock * 5) & 1,
    Y = y + bump,
    real = onCall('fire') && !CALLOUT.coming;
  rescue(engineArt(f), x, y, bump, L);
  for (const [u, v] of [
    [f ? 8 : 16, -35],
    [f ? 182 : 176, -40],
  ]) {
    sheen(x + u, Y + v, 9, 7, SIREN, 9);
  }
  for (const u of [12, 179]) beacon(x + u, y - 38, 110, [[1, 0.2, 0.16]], 0.88, y + 1);
  const a = stoodFor(ALARM),
    up = during(a, standsFor(ALARM), 1.7, 1.5),
    lean = -up * 1.12,
    long = 112 + up * 34,
    rail = ink(K.SNOW, 6),
    rung = ink(K.GREY, 5),
    px = x + 54,
    py = Y - 29,
    cos = Math.cos(lean),
    sin = Math.sin(lean),
    at = (u, w) => [px + cos * u + sin * w, py + sin * u - cos * w]; // The ladder lies on the trailer and swings up from the turntable. u: along it. w: across.
  for (const w of [0, 5]) streak(...at(0, w), ...at(long, w), rail);
  for (let u = 0; u <= long; u += 6)
    streak(...at(u + (up > 0.5 ? 0 : 1), 1), ...at(u + (up > 0.5 ? 0 : 4), 4), rung);
  spun(LADDERSIGN, ...at(26, 6), lean); // The sign on the ladder, which moves up with it.
  if (up < 0.03) return;
  {
    const ends = long * (1 - Math.min(1, up * 1.3)),
      c = ink(K.CREAM, 5);
    let from = at(long - 3, 2.5);
    for (let u = long - 9; u > ends; u -= 6) {
      const to = at(u, 2.5 + Math.sin(u * 0.21) * 0.9);
      streak(...from, ...to, c);
      from = to;
    }
  } // The hose along the ladder. It is pulled up as the ladder rises.
  const [X, V] = at(long, 2),
    wet = a - 2.2,
    wave = (clock * 6) & 1,
    block = (u0, u1, v0, v1, c) => fill(X + u0, X + u1 + 1, V + v0, V + v1 + 1, c);
  zoneAt('firefighter', X, V, 9, 9, 8);
  block(-2, 2, 0, 5, ink(K.GOLD, 4));
  block(-2, 2, 2, 2, ink(K.SNOW, 7));
  block(-1, 1, -4, -1, ink(K.SKINA, 6));
  for (const u of [-1, 1]) put(X + u, V - 3, ink(K.INK, 1));
  block(-3, 3, -5, -5, ink(K.GOLD, 5));
  block(-2, 2, -7, -6, ink(K.GOLD, 7));
  if (wet < 0 || wet > SHOW) {
    dots(
      X,
      V,
      [
        [3, 1],
        [4, 0 - wave],
        [5 - wave, -2 - wave],
      ],
      ink(K.GOLD, 5),
    );
    put(X + 5 - wave, V - 3 - wave, ink(K.SKINA, 6));
  } // The firefighter waves.
  dots(
    X,
    V,
    [
      [-3, 1],
      [-4, 1],
      [-5, 0],
      [-4, 0],
    ],
    ink(K.GOLD, 5),
  );
  dots(
    X,
    V,
    [
      [-6, 0],
      [-7, 0],
      [-8, -1],
      [-9, -1],
      [-10, -1],
      [-8, 0],
      [-9, 0],
    ],
    ink(K.INK, 3),
  );
  dots(
    X,
    V,
    [
      [-11, -1],
      [-11, -2],
      [-11, 0],
    ],
    ink(K.RED, 6),
  ); // the nozzle in both hands
  if (wet > SHOW + 1.2) return;
  if (real) {
    const [u, v] = middleOf(CALLOUT.pane);
    hose(X - 12, V - 1, X - 12 - across(u - L), v + oy - V + 1, 12, wet, 0.55);
  } else hose(X - 12, V - 1, 128 + Math.sin(clock * 0.8) * 16, y - 6 - V, 34, wet);
}
// K: how far the water reaches, its starting angle, how it falls, and how much has flowed. K2: how far the front and the end of the stream have got (0 to 1), and the row of the nozzle.
const WATERJET = brush(`
  float q = (K.x + 1. - float(AT.x)) / K.x; if (q < K2.y || q > K2.x) discard; float w = float(AT.y) - K2.z + K.y * q - K.z * q * q, thick = 1.2 + q * 3.4; if (abs(w) > thick) discard;
  float n = cell(int(q * 420.) - int(K.w) >> 1, int(nearest(w)) + 40); if (n < q * .72) discard; paint(ink((n > .55 || abs(w) < .8 ? ${dye(WATER, 7)} : ${dye(WATER, 4)})), floor(16. - q * 4.) / 16.);`),
  RAINBOW = brush(
    `float r = length(vec2(AT) - vec2(44, 44)); int band = int(floor((r - 36.) / 1.3)), all[6] = int[6](${[K.PLUM, K.DENIM, K.TEAL, K.GOLD, K.TAN, K.RED].join()}); if (r < 36. || band > 5 || L < 1.) discard; paint(ink(1 + all[band] * 8 + 6), floor(L) / 16.);`,
  );
function hose(x, y, far, fall, high, wet, much = 1) {
  // A strong stream that is thick at the nozzle and breaks up on the way down. Where it lands there is spray and a small rainbow.
  const flight = 1.1,
    path = (q) => [x - far * q, y - high * q + (fall + high) * q * q],
    front = wet / flight,
    back = (wet - SHOW) / flight + 0.1;
  const drop = fall + high,
    top = Math.floor(y - (high * high) / 4 / drop - 7);
  WATERJET(x - far - 1, top, far + 3, Math.max(0, fall) + y - top + 7, {
    c: ink(WATER, 7),
    row: LUT,
    k2: [clamp(front), clamp(back), Math.round(y - top), 0],
    k: [far, high, drop, Math.floor(clock * 380) % 65536],
  });
  if (front < 1) return;
  const [u, v] = path(1),
    full = Math.min(1, front - 1, Math.max(0, 1.12 - back) * 3);
  if (full <= 0) return;
  stream(
    clock,
    150,
    1.7,
    (q, i) => {
      const a = -0.35 - cell(i, 93) * 2.45,
        r = (8 + cell(i, 94) * 26) * much;
      if (cell(i, 95) < full * much)
        put(
          u + Math.cos(a) * r * q * 1.3,
          v + Math.sin(a) * r * q + 20 * q * q,
          ink(WATER, i % 3 ? 7 : 4),
          (15 - q * 9) | 0,
        );
    },
    92,
  );
  puff(u, v - 6, 34 * much, 18, ink(WHITE, 6), 4 * full);
  RAINBOW(u - 44, v - 40, 89, 45, { row: LUT, l: full * 6 * (1 - NIGHT.level) * clearSky() }); // The stream catches the sunlight.
}
const LADDERTRUCK = { wait: 13, speed: 84, body: 193, draw: ladderTruck, long: 210 };
drives(LADDERTRUCK);
gag(['firetruck', 'firefighter'], {
  colour: 'red',
  title: 'FIREWALL',
  about: 'The fire department at work.',
  kinds: {
    drill: [
      'MAKE IT RAIN',
      'The fire truck puts up its ladder and sprays water. Nothing is on fire.',
      `${TAP} THE FIRE TRUCK. IT IS NOT ALWAYS A REAL FIRE.`,
    ],
    call: [
      'MY GPU IS ON FIRE',
      'A house really is on fire, and they put it out.',
      'NOW AND THEN THERE IS A REAL FIRE. KEEP TRYING THE TRUCK.',
    ],
  },
  kind: () => (onCall('fire') ? 'call' : 'drill'),
  hello: 'A REAL ONE! HANG ON!',
  where: ['road'],
  hint: `QUICK! ${TAP} THE FIRE TRUCK!`,
  hinted: { passing: true },
  cast: ['caller'],
  on: () => onCall('fire') || playing(ALARM),
  during: () =>
    say(
      !onCall('fire')
        ? 'WEE-OO! WEE-OO!'
        : CALLOUT.coming
          ? 'MOVE! MOVE! MOVE!'
          : 'WE HAVE GOT THIS!',
      'firetruck',
    ),
  start() {
    if (dispatched('fire', 'firetruck')) return;
    if (!hail(ALARM)) return false;
    play([
      ['firetruck', 'GOING UP!'],
      ['firefighter', 'MAKE IT RAIN!', 2 + BRAKE],
    ]);
  },
});
