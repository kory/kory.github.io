/* ---------- a kraken under the container ship. The water darkens and boils, then the arms and the head appear. It squeezes the ship and then lets go ---------- */
const KRAKEN = act(14.5),
  GLOWWORM = pack([130, 255, 220]);
const armsUp = (a) => {
    const k = clamp((a - 1) / 1.5),
      over = k < 1 ? 1 - (1 - k) ** 3 * Math.cos(k * 5) : 1;
    return over * (1 - smooth(8.6, 11.8, a));
  },
  headUp = (a) => smooth(2.3, 4, a) * (1 - smooth(8.6, 11.4, a)),
  squeeze = (a) => during(a - 3.6, 5.2, 0.8, 0.9);
// Its skin in four kinds of light: 6 is normal, 10 the bright side, 3 and 2 around the eyes. After dark it keeps some of its colour.
const skins = () =>
  [6, 10, 3, 2].flatMap((lit) => [
    ...litInks(lit * NIGHT.level).slice(dye(K.PLUM), dye(K.PLUM, 8)),
  ]);
let SKINS = [];
// One arm: a curve that gets thinner from the water upwards. The shader follows the curve for every dot, and parts nearer to the tip are drawn on top.
// K: the length, the bend, how tightly the tip curls, and the phase of its movement. K2: the thickness, how far it sways, where it begins above the bottom of the box (the water surface), and the side it leans to (1 or -1).
const ALONGARM = (each) => `
  float thick_ = K2.x, sway = K2.y, side = K2.w, surface = float(BIG.y - 1); vec2 at = vec2(AT), p = vec2(float(BIG.x / 2), surface - K2.z);
  for (int n = 0; n < 100; n++) { float s = float(n) * .7, q = s / K.x; if (q >= 1.) break; float r = max(.8, thick_ * (1. - q * .86)), way = -1.5708 + side * (K.y * q + K.z * q * q * q * q) + sin(K.w + q * 3.4) * sway * q; p += vec2(cos(way), sin(way)) * .7; if (p.y > surface + r && q > .1) break;
    bool sucker = p.y < surface - 1. && r > 1.3 && int(s / 3.5) != int(floor((s - .7) / 3.5)); vec2 on = p + vec2(sin(way), -cos(way)) * side * r * .75, d = at - floor(p), e = at - floor(on); ${each} }`,
  ARM = brush(
    `int v = -1; ${ALONGARM(`
    if (dot(d, d) <= r * r + .4) v = (d.x * side < -r * .4 ? 8 : 0) + clamp(int(floor(4.9 - d.x / r * 1.5 - d.y / r * 1.3 - (int(s) % 5 == 0 ? .7 : 0.))), 0, 7);
    if (sucker && e.x >= 0. && e.y >= 0. && e.x <= (r > 2.6 ? 1. : 0.) && e.y <= (r > 2.6 ? 1. : 0.)) v = 32;`)} if (v < 0) discard; solid(ink(v), 0);`,
  ),
  SUCKERLIGHT = brush(
    `float l = 0.; ${ALONGARM(`if (dot(d, d) <= r * r + .4) l = 0.; if (sucker) { float f = max(0., 1. - dot(e, e) / 16.); l += f * f * 6.; }`)} if (l < .1) discard; shine(ink(32), min(l, 16.));`,
  );
// bend: the curve along the arm. curl: how tightly the tip rolls in. side: the direction.
function arm(x, y, long, thick, side, bend, curl, sway, t, lag, out = 1) {
  // out: how much of it is out of the water. The lower end sinks as well, and nothing is visible below the surface.
  if (out <= 0.001) return;
  const surface = y + 1,
    night = NIGHT.level > 0.4,
    reach = Math.ceil(long + thick + 3),
    begins = -1 - (1 - smooth(0, 0.45, out)) * (thick * 2 + 3); // Suckers along the inside, which glow after dark.
  for (const draw of night ? [ARM, SUCKERLIGHT] : [ARM])
    draw(x - reach, surface - reach, reach * 2 + 1, reach + 1, {
      row: SKINS,
      k2: [thick, sway, -begins, side > 0 ? 1 : -1],
      k: [long, bend, curl, (t * 2.1 + lag) % TURN],
    });
  speckle(x - thick - 3, surface, thick * 2 + 7, ink(WHITE, 7), {
    gaps: Array(2).fill(0.35 + 0.6 * (1 - Math.min(1, out * 2.5))),
    l: [14, 14],
    seed: (lag * 9) | 0,
    tick: (t * 6) | 0,
    zig: true,
  }); // Foam where it breaks the surface.
}
const kraken = (t, L, wtop) => [freighterX(t, L), wtop + 8];
const HEAD =
    brush(`                                      // broad and domed, blotchy, a little lighter along the edge
  vec2 p = vec2(AT) - vec2(19, 21); float wide = p.y < 0. ? 18. * sqrt(max(0., 1. - p.y * p.y / 441.)) : 18. * (1. - sin(min(p.y, 30.) / 30. * 3.1416) * .1); if (abs(p.x) > wide || float(AT.y) > K.x) discard;
  float s = 4.7 - p.x / 18. * 1.7 - p.y / 21. * 1.6 + (noise(p.x * .22 + 40., p.y * .2) > .66 ? -1.1 : 0.) + (abs(p.x) > wide - 1.6 ? 1.2 : 0.) + (bay(AT.x, AT.y) - .5) * .8; solid(ink(clamp(int(floor(s + .5)), 0, 7)), 0);`),
  EYE =
    brush(`                                        // K: which one, how far open, where it looks, and the row where the hull hides it
  vec2 p = vec2(AT) - vec2(5, 5); if (p.y > K.w) discard; float brow = p.x * K.x * -.42; if (floor(-2. + brow) == p.y) { solid(ink(25), 0); return; }
  if (length(p / vec2(5, 4. * K.y)) > 1.) discard; solid(ink(p.y < -1.4 - brow ? 18 : abs(p.x - K.z) < 1.2 ? 40 : 32 + (p.y < 1. ? 7 : 5)), 0);`);
function krakenBehind(t, L, wtop) {
  if (!playing(KRAKEN, t)) return;
  SKINS = [...skins(), NIGHT.level > 0.4 ? GLOWWORM : ink(K.PINK, 7)];
  const a = t - KRAKEN.at,
    [X, y] = kraken(t, L, wtop),
    up = armsUp(a),
    head = headUp(a),
    dark = during(a, KRAKEN.stay, 1.2, 2.6);
  puff(X, y + 1, 78, 13, pack([14, 12, 40]), 10 * dark);
  for (let i = 0; i < 48 * dark; i++) {
    const q = (t * (1.2 + cell(i, 270)) + cell(i, 271)) % 1;
    put(
      X + (cell(i, 272) - 0.5) * 148,
      y + 7 - cell(i, 273) * 13 - q * 3,
      ink(WHITE, 7),
      ((1 - q) * 14) | 0,
    );
  } // A shadow, and then the water starts to boil.
  if (up > 0.001)
    for (const [u, long, thick, side, bend, curl, lag] of [
      [-54, 54, 4.2, 1, 0.5, 5.4, 0],
      [54, 56, 4.2, -1, 0.4, 5.6, 1.2],
    ])
      arm(X + u, y - 2, long * up, thick, side, bend, curl, 0.5, t, lag, up);
  if (head > 0.001) {
    // The head is broad and round, with two eyes that hardly ever blink.
    const cy = y + 24 - head * 50 + Math.sin(t * 1.7) * 1.2,
      rx = 18,
      ry = 21;
    HEAD(X - rx - 1, cy - ry, rx * 2 + 3, 65, { row: SKINS, k: [y + 2 - cy + ry, 0, 0, 0] });
    // The eyes disappear before the hull stops hiding them, so they are never visible below the ship.
    const wink = t % 3.7 < 0.16 ? 0.15 : 1,
      look = Math.sin(t * 0.9) * 1.4;
    for (const s of [-1, 1]) {
      const ex = X + s * 8.5,
        ey = Math.round(cy + 1);
      if ((NIGHT.level || head > 0.6) && ey < y - 20)
        halo(ex, ey, 10, 8, pack([255, 214, 90]), (3 + 6 * NIGHT.level) * head);
      EYE(ex - 5, ey - 5, 11, 10, {
        row: [
          ...SKINS.slice(0, 32),
          ...DAY.paints.slice(dye(K.GOLD), dye(K.GOLD, 8)),
          DAY.paints[dye(K.INK)],
        ],
        k: [s, wink, look, y - 14 - ey],
      });
    } // It frowns.
    zone('kraken', X - rx, cy - ry, X + rx, Math.min(y - 18, cy + 10));
  }
}
const heave = (t) => {
  if (!playing(KRAKEN, t)) return [0, 0];
  const s = squeeze(t - KRAKEN.at);
  return [Math.round(s * (3 + Math.sin(t * 4) * 1)), s * Math.sin(t * 2.2) * 3];
}; // How far the ship is lifted and tilted.
function krakenInFront(t, L, wtop) {
  if (!playing(KRAKEN, t)) return;
  const a = t - KRAKEN.at,
    [X, y] = kraken(t, L, wtop),
    up = armsUp(a),
    grip = squeeze(a);
  if (up <= 0.001) return;
  arm(X - 27, y + 4, 44 * up, 3.9, 1, 1.7 + grip * 0.5, 4.6, 0.3 - grip * 0.15, t, 3, up);
  arm(X + 27, y + 4, 42 * up, 3.9, -1, 1.7 + grip * 0.5, 4.4, 0.3 - grip * 0.15, t, 5.5, up); // Two arms across the decks.
  const swing = smooth(4.6, 5.3, a) - smooth(6.2, 7.2, a) * 0.8;
  arm(
    X + 70,
    y + 3,
    36 * up,
    3.4,
    1,
    0.2 + swing * 1.75,
    1.6 - swing * 1.3,
    0.3 * (1 - swing),
    t,
    7,
    up,
  ); // One arm slaps the water.
  const splash = (from, u0, wide, high, count) => {
    const q = a - from;
    if (q < 0 || q > 1.8) return;
    for (let i = 0; i < count; i++) {
      const vx = (cell(i, 274) - 0.5) * 2 * wide,
        vy = high * (0.3 + 0.7 * cell(i, 275)),
        h = vy * q - 46 * q * q;
      if (h > 0) {
        const x = X + u0 + (cell(i, 276) - 0.5) * wide * 1.3 + vx * q;
        fill(x, x + (h > 6 ? 2 : 1), y + 4 - h, y + 6 - h, ink(WATER, 7), 15 - q * 5);
      }
    }
  }; // Water splashes up and falls back.
  for (const [from, u] of [
    [1.1, -54],
    [1.16, 54],
    [1.22, -27],
    [1.28, 27],
    [1.34, 70],
  ])
    splash(from, u, 18, 48, 16);
  splash(2.7, 0, 36, 52, 40);
  splash(5.2, 98, 34, 58, 50);
  splash(11, 0, 32, 40, 36);
}
// Containers that it knocks off the ship. Each one tumbles overboard, floats for a while, and sinks.
const AFLOAT = 50,
  crates = sheet(7, 5, 3, 2, (p, m) => {
    p.box(-2, -1, 3, 0, m, 6);
    p.box(-2, 0, 3, 2, m, 4.4);
    p.put(0, 0, m, 2.6);
  });
function overboard(t, L, wtop) {
  for (const o of OVERBOARD) {
    const q = t - o.at;
    if (q < 0 || q > AFLOAT) continue;
    const [u, v, m] = TOPS[LOOSE[o.i]],
      high = 4 - v,
      falls = (14 + Math.sqrt(196 + 92 * high)) / 46,
      k = Math.min(1, q / falls),
      x =
        freighterX(o.at, L) +
        u +
        o.way * 9 * Math.min(q, falls) +
        o.way * 1.2 * Math.max(0, q - falls) ** 0.6,
      row = wtop + 13;
    if (k < 1) {
      spun(crates(m), x, lerp(wtop + 4, row, k) - high - 14 * q + 23 * q * q, o.way * q * 5);
      continue;
    }
    const a = q - falls,
      sinks = smooth(AFLOAT - 9 - falls, AFLOAT - 2 - falls, a) * 4,
      y = row + (Math.sin(t * 1.3 + o.i * 2) > 0.4 ? 1 : 0);
    if (a < 1.5)
      for (let i = 0; i < 22; i++) {
        const s = (cell(i, 820 + o.i) - 0.5) * 40,
          h = (16 + cell(i, 830) * 22) * a - 46 * a * a;
        if (h > 0) put(x + s * a, row - h, ink(WHITE, 7), 15 - a * 8);
      }
    groundedAt(row, () => within(-99, W + 99, () => tucked(crates(m), x, y + sinks - 1, y + 1, 1)));
    speckle(x - 4, row + 1, 9, ink(WHITE, 7), {
      gaps: [0.5, 0.5],
      l: [11, 5],
      seed: o.i * 9,
      tick: (t * 3) | 0,
    });
    zoneAt('cargo', x, row, 6, 5, 3);
  }
}
onto('behindShip', krakenBehind);
onto('offshore', krakenInFront);
onto('offshore', overboard);
const horn = toots('', (z) => middle(z) - 21, 1, [-9, 3], 5);
gag('freighter', {
  finishes: true,
  colour: 'violet',
  title: 'SUPPLY CHAIN ISSUES',
  about: 'A kraken grabs the container ship, and containers go overboard.',
  where: ['water'],
  hint: `NEVER ${TAP} THE CONTAINER SHIP 3 TIMES.`,
  hinted: { first: 4 },
  clicks: 3,
  on: KRAKEN,
  during: 'A LITTLE HELP HERE?',
  before: [
    (e) => {
      horn(e);
      takeTurns(e.n, [
        'BWOOOOOOMP!',
        'THESE ARE THE ORIGINAL CONTAINERS.',
        'IT WORKED ON MY SHIP.',
        'YOUR PACKAGE IS IN HERE. SOMEWHERE.',
        'NO, WE DO NOT RUN DOCKER. WE ARE THE DOCKER.',
      ]);
    },
    (e) => {
      horn(e);
      say('SOMETHING MOVED DOWN THERE.', e.n);
    },
  ],
  start({ n }) {
    KRAKEN.at = clock;
    const from = OVERBOARD.length,
      some = Math.min(LOOSE.length - from, Math.random() < 0.7 ? 2 : 1);
    for (let k = 0; k < some; k++)
      OVERBOARD.push({ i: from + k, at: clock + 4.5 + k * 0.9, way: (from + k) & 1 ? -1 : 1 }); // One or two containers, as long as there are any.
    play(
      [
        [n, 'RELEASE THE KRAKEN!'],
        some && [n, some > 1 ? 'NOT THE H100S!' : 'THAT ONE WAS INSURED. I HOPE.', 5],
        ['kraken', 'I JUST WANTED A HUG.', 7.4],
        [n, 'NEVER MIND.', 9.9],
        ['kory', 'TRACKING SAYS: DELAYED. REASON: KRAKEN.', 12],
      ].filter(Boolean),
    );
  },
});
clicks({
  kraken: lines('BLUB.', 'GRRRBLBLBLBL!'),
  cargo: lines(
    'YOUR PACKAGE IS OUT FOR DELIVERY.',
    'DROPOUT. 100 PERCENT.',
    'CONTAINER HAS STOPPED RESPONDING.',
    'IT CONTAINS LIFE JACKETS. ONLY LIFE JACKETS.',
  ),
});
