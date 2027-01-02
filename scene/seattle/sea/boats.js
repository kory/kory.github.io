/* The positions of the ships when the page opens, which differ on each visit. long: the length. y: the row. d: the direction. 0 means that either is possible.
   A visible ship is complete, has at least a third of the picture ahead of it, and isn't hidden by a roof, a tree or another ship. If there is no such place, it waits just outside the picture. */
const CRAFT = {
  carrier: { long: 108, y: 8, d: -1 },
  freighter: { long: 88, y: 6, d: 1 },
  ferry: { long: 62, y: 13, d: 0 },
  watertaxi: { long: 26, y: 10, d: 0 },
  sail0: { long: 12, y: 7, d: 1 },
  sail1: { long: 12, y: 12, d: 1 },
  sail2: { long: 12, y: 5, d: 1 },
  sail3: { long: 30, y: 12, d: 1 },
};
const AHEAD = 1 / 3;
let moored = null;
const setsSail = () => {
  const { L } = lookingAt(),
    all = {},
    there = [],
    open = (x, long, y) => {
      let n = 0;
      for (let u = 0; u < long; u += 3)
        if (!SHEETS[0].at(Math.round(x - long / 2 + u), HORIZON + y - 4)) n++;
      return n / Math.ceil(long / 3);
    };
  const names = Object.keys(CRAFT);
  for (const name of [...shuffled(names.slice(0, 3)), ...shuffled(names.slice(3))]) {
    // The large ships first.
    const { long, y, d: way } = CRAFT[name],
      d = way || (Math.random() < 0.5 ? -1 : 1),
      back = long / 2 + 4,
      ahead = Math.max(W * AHEAD, back),
      lo = L + (d > 0 ? back : ahead),
      hi = L + W - (d > 0 ? ahead : back);
    const free = (x) =>
      open(x, long, y) > 0.6 && there.every((o) => Math.abs(o.x - x) > (o.long + long) / 2 + 8);
    let x = null;
    for (let k = 0; k < 60 && x === null && lo < hi; k++) {
      const at = Math.round(rnd(lo, hi));
      if (free(at)) x = at;
    }
    if (x === null)
      x = Math.round(d > 0 ? L - long / 2 - rnd(4, 40) : L + W + long / 2 + rnd(4, 40));
    else there.push({ x, long });
    all[name] = { x, d };
  }
  return all;
};
const berth = (name) => (moored ||= setsSail())[name];
const FERRYLIGHTS = [
    ...[-18, -8, 2, 12].map((u) => [u, -9, WARMTH, 2]),
    [-28, -4, PORT, 1.5],
    [27, -4, STARBOARD, 1.5],
    [-18, -19, MASTHEAD, 1.5],
    [17, -19, MASTHEAD, 1.5],
  ],
  FREIGHTLIGHTS = [
    [-28, -17, WARMTH, 2],
    [-28, -21, MASTHEAD, 1.5],
    [43, -11, MASTHEAD, 1.5],
    [-23, -17, STARBOARD, 1.5],
    [-40, -4, WARMTH, 1.5],
    [-6, -4, WARMTH, 1.5],
    [22, -4, WARMTH, 1.5],
  ],
  CARRIERLIGHTS = [
    ...[-48, -36, -24, -12, 0, 32, 48].map((u) => [u, -8, WARMTH, 1.5]),
    [14, -14, WARMTH, 2.5],
    [18, -14, WARMTH, 2.5],
    [16, -21, PORT, 2],
    [-50, -7, STARBOARD, 1.5],
  ];
/* ---------- the ferry: green and white, with lights at night ---------- */
const CARDECK = [
    [-18, 18, -3],
    [-18, -7, -6],
    [-4, 5, -6],
    [8, 18, -6],
  ],
  FERRYBOAT = drawing(70, 30, 34, 24, (p) => {
    // The type that runs from West Seattle to Vashon, drawn from photos. Both ends look the same.
    const G = K.KELLY;
    p.box(-25, 0, 25, 1, G, 0.6);
    p.box(-29, -1, 29, 0, G, 2);
    p.box(-27, -2, 27, -1, G, 3.2);
    p.box(-27, -8, 27, -2, K.SNOW, 6.2);
    p.box(-27, -8, 27, -7, K.SNOW, 7); // green hull, white sides
    for (const d of [-1, 1]) {
      const at = (a, b, y, m, q) => p.box(d > 0 ? a : -b, y, d > 0 ? b : -a, y + 1, m, q);
      [
        [24, 27, -3],
        [23, 27, -4],
        [22, 27, -5],
        [21, 26, -6],
      ].forEach(([a, b, y], k) => at(a, b, y, K.INK, 1 + k * 0.4));
      at(23, 27, -9, G, 3.6); // The opening for the cars, and the rail above it.
      at(14, 21, -11, K.SNOW, 6.4);
      at(14, 21, -12, K.SNOW, 6.8);
      at(14, 21, -13, K.INK, 2);
      for (const x of [16, 19]) at(x, x + 1, -13, K.SNOW, 6);
      at(13, 22, -14, G, 4.8);
      for (let y = -18; y < -14; y++) at(17, 18, y, K.INK, 2);
      at(16, 19, -17, K.INK, 3);
    } // A bridge and a mast at each end.
    p.box(-22, -10, 22, -8, K.SNOW, 6.4);
    p.box(-22, -11, 22, -10, K.SNOW, 7);
    for (let x = -20; x < 20; x += 3) p.box(x, -9, x + 2, -8, K.GLOW, 7);
    for (const [a, b, y] of CARDECK)
      for (let x = a; x < b; x++) if (mod(x - a, 3) < 2) p.put(x, y, K.INK, 2);
    for (const x of [-7, 2]) {
      p.box(x, -12, x + 5, -11, G, 3.4);
      p.box(x, -14, x + 5, -12, K.SNOW, 6.4);
      p.box(x, -15, x + 5, -14, K.INK, 2);
      p.box(x + 1, -17, x + 2, -15, K.INK, 2);
      p.put(x + 2, -13, G, 4);
    } // two funnels, green at the foot, black on top
  });
// The brightness of every dot at night, which comes from the car deck.
const HULLSHINE = drawing(54, 13, 27, 12, (p) => {
    for (const [v, l, wide] of [
      [-8, 5, 27],
      [-7, 6, 26],
      [-6, 6, 20],
      [-5, 6, 21],
      [-4, 7, 22],
      [-3, 8, 23],
      [-11, 4, 22],
      [-10, 5, 22],
      [-9, 5, 22],
    ])
      for (let i = -wide; i < wide; i++) p.d[p.index(i, v)] = l;
  }),
  DECKSHINE = drawing(60, 14, 30, 13, (p) => {
    const lit = (u, v, l) => {
      const i = p.index(u, v);
      if (i >= 0) p.d[i] = l;
    };
    for (let u = -20; u < 20; u += 3) for (const v of [0, 1]) lit(u + v, -9, 16);
    for (const [a, b, v] of CARDECK)
      for (let u = a; u < b; u++) if (mod(u - a, 3) < 2) lit(u, v, 15);
    for (const u of [-26, -25, -24, 23, 24, 25]) for (const v of [-4, -3]) lit(u, v, 10);
  });
function ferry(t, L, wtop) {
  inWorld('ferry', t, () => ferryToday(t, L, wtop), t, L, wtop);
}
function ferryToday(t, L, wtop) {
  const [x, d] = shuttle(t, berth('ferry').x, berth('ferry').d, 0.63),
    X = x - L,
    y = wtop + 13 + bobbing(t);
  if (!onScreen(X, 40, 64)) return;
  zoneAt('ferry', X, y, 29, 18, 2);
  cast(FERRYBOAT, X, y, 1);
  speckle(X - d * 28, y, 22, ink(FERRY, 6), {
    gaps: [0.4, 0.4],
    l: [8, 2],
    tick: (t * 3) | 0,
    zig: true,
    back: d > 0,
  });
  speckle(X - 27, y + 1, 54, ink(FERRY, 7), { gaps: [0.55, 0.55], seed: 13, tick: (t * 2) | 0 });
  const n = NIGHT.lamps;
  if (n) {
    // The car deck is lit from end to end and lights the white hull and the water.
    stain(HULLSHINE, X, y, blend(DAY.paints[dye(K.SNOW, 6)], WARMTH, 5), n, false);
    stain(DECKSHINE, X, y, WARMTH, n, false);
    for (let j = 2; j < 9; j++)
      speckle(X - 25 + Math.round(Math.sin(t * 2 + j) * 1.4), y + j, 50, WARMTH, {
        gaps: [0.78, 0.78],
        l: [(9 - j) * n, (9 - j) * n],
        seed: j * 7,
        tick: (t * 3) | 0,
      });
  }
  shipLights(t, X, y, 2, turned(FERRYLIGHTS, d));
}
/* ---------- an aircraft carrier on its way to Bremerton. A click launches a jet ---------- */
const CARRIER = drawing(112, 28, 54, 22, (p) => {
    p.poly(
      [
        [-50, -8],
        [50, -8],
        [49, -3],
        [47, 1],
        [-43, 1],
        [-45, -3],
      ],
      K.GREY,
      (x, y) => 2.6 - (y + 8) * 0.22,
    );
    p.box(-51, -9, 51, -7, K.GREY, 4.4);
    p.box(-20, -7, 6, -5, K.INK, 3);
    p.box(20, -7, 40, -5, K.INK, 3);
    for (const x of [-30, 12, 44]) p.box(x, -5, x + 5, -3, K.INK, 2);
    p.box(27, -5, 30, -3, K.SNOW, 6);
    p.box(-43, 0, 47, 1, K.INK, 1.6);
    p.box(12, -15, 21, -9, K.TAN, 5);
    p.box(13, -17, 19, -15, K.TAN, 6);
    p.box(13, -14, 20, -13, K.INK, 2);
    p.line(16, -21, 16, -17, K.GREY, 4);
    p.box(24, -14, 26, -9, K.TAN, 4.6);
    p.box(23, -15, 27, -13, K.TAN, 6);
    for (const x of [30, 35, 40, -2, 4]) {
      p.box(x, -10, x + 4, -9, K.GREY, 6);
      p.put(x + 3, -11, K.GREY, 6);
    } // the tower and its mast; jets parked along the deck
  }),
  JET = act(6),
  BURNER = pack([255, 170, 80]);
// A fighter that faces left: the nose at 0, two tails, and a tail hook.
const HORNET = drawing(20, 11, 1, 6, (p) => {
  p.poly(
    [
      [0, 0],
      [4, -1],
      [14, -1.4],
      [16, 0],
      [15, 1.6],
      [5, 1.6],
    ],
    K.GREY,
    (x, y) => 5 - y * 1.3,
  );
  p.box(3, -2, 7, -1, K.TEAL, 5);
  p.put(4, -2, K.SNOW, 7);
  p.box(7, -2, 13, -1, K.GREY, 5.4);
  p.poly(
    [
      [6, 1],
      [12, 1],
      [13, 3],
      [10, 3],
    ],
    K.GREY,
    2,
  );
  p.poly(
    [
      [11, -1],
      [14, -5],
      [16, -5],
      [15, -1],
    ],
    K.GREY,
    3.6,
  );
  p.poly(
    [
      [12, -1],
      [15, -4],
      [17, -4],
      [16, -1],
    ],
    K.GREY,
    5.2,
  );
  p.box(13, 0, 17, 1, K.GREY, 3);
  p.box(16, -1, 17, 1, K.INK, 2);
  p.put(0, 0, K.INK, 3);
});
const carrierX = (t, L) => mod(berth('carrier').x - t * 0.4 + 300, 1120) - 300 - L,
  jetX = (a, X) => {
    const k = clamp(a / 1.1),
      b = Math.max(0, a - 1.1);
    return X + 6 - k * k * 56 - b * 95 - b * b * 10;
  },
  roaring = (a) => during(a, 5, 0.8, 2.4);
function carrier(t, L, wtop) {
  inWorld('carrier', t, () => carrierToday(t, L, wtop), t, L, wtop);
}
const JETPATH = brush(
  `float k = float(AT.y) + 2., t = K.x, wide = 1.5 + k * .24, u = float(AT.x) - 14. - sin(k * 1.4 + t * 5.) * (.6 + k * .1); if (abs(u) > wide || cell(int(nearest(u)) + 40, int(k) * 3 + int(t * 5.)) <= .28 + k * .008) discard; float l = floor((1. - k / 31.) * (1. - abs(u) / (wide + 2.)) * K.y); if (l < 1.) discard; paint(k < 8. && abs(u) < 1.6 ? C2 : C, min(l, 16.) / 16.);`,
);
function carrierToday(t, L, wtop) {
  const X = carrierX(t, L),
    y = wtop + 8;
  if (onScreen(X, 56)) {
    zoneAt('carrier', X, y, 54, 13, 3);
    zoneAt('carrier', X + 19, y, 10, 23, 0);
    blit(CARRIER, X, y, 1, FAINT);
    speckle(X - 44, y + 1, 108, ink(FERRY, 7), {
      gaps: [0.55, 0.55],
      l: [6, 6],
      seed: 16,
      tick: 9 + ((t * 2) | 0),
    });
    shipLights(t, X, y, 2, CARRIERLIGHTS);
  }
  const a = t - JET.at;
  if (a < 0 || a > 6) return;
  const b = Math.max(0, a - 1.1),
    k = clamp(a / 1.1),
    jx = jetX(a, X),
    jy = y - 11 + Math.min(2, b * 9) * (b < 0.5 ? 1 : 0) - Math.max(0, b - 0.25) ** 1.6 * 15,
    tilt = clamp(b - 0.25, 0, 0.9) * 0.45;
  if (a < 1.4)
    for (let i = 0; i < 26; i++) {
      const r = cell(i, 99);
      put(
        X + 8 - r * k * 54 + Math.sin(i) * 2,
        y - 10 - cell(i, 100) * 5 * a,
        ink(WHITE, 7),
        ((1.4 - a) * 8) | 0,
      );
    } // Steam from the catapult.
  if (b) streak(jx + 9, jy + 9 * tilt, jx + 33, jy + 33 * tilt, ink(WHITE, 7), 6, 1);
  {
    const inks = litInks(7 * NIGHT.level);
    spun(HORNET, jx, jy, Math.atan(tilt), 1, 1, inks);
  }
  {
    const roar = roaring(a),
      v = Math.round(jy + 9 * tilt),
      fx = jx + 12,
      low = roar * clamp(1.15 - (wtop + 4 - v) / 90, 0.25, 1),
      bright = lerp(0.5, 1, NIGHT.level);
    sheen(fx, wtop + 9, 44, 12, BURNER, 6.5 * low * bright);
    JETPATH(fx - 14, wtop + 2, 29, 28, { c: BURNER, c2: WARMTH, k: [t, 17 * low * bright, 0, 0] }); // Its light on the water, broken up by ripples.
    light(jx + 12, v, 165, [1, 0.6, 0.26], 2.2 * roar, wtop + 3);
    sheen(jx + 11, v, 15, 10, BURNER, (7 + 7 * NIGHT.level) * roar);
    streak(jx + 13, v + 3 * tilt * 0.6, jx + 17, v + 7 * tilt * 0.6, BURNER, 10 * roar, 2 * roar);
    streak(jx + 10, v, jx + 12, v + 2 * tilt * 0.6, pack([255, 246, 214]), 16 * roar, 12 * roar);
  } // the afterburner
  for (const [u, v, c] of [
    [6, 2, [255, 64, 56]],
    [9, -4, [72, 255, 130]],
  ]) {
    const x = jx + u - v * tilt,
      w = jy + v + u * tilt,
      c_ = pack(c);
    put(x, w, c_);
    if (NIGHT.lamps) sheen(x, w, 4, 4, c_, 8 * NIGHT.lamps);
  } // Red on the nearer wing and green on the other. They never blink.
}
/* ---------- a container ship with a full load ---------- */
// lost: how many containers have fallen overboard (gags/kraken.js), in the order of LOOSE. It is always the top one of a stack.
const LOOSE = [4, 2, 8, 1, 6, 5],
  TOPS = [],
  freighterArt = sheet(98, 28, 48, 22, (p, lost) => {
    // It faces right, so we see the starboard side. It is slightly shorter than the carrier.
    const paint = [
        K.RED,
        K.TEAL,
        K.GOLD,
        K.DENIM,
        K.RED,
        K.MOSS,
        K.CREAM,
        K.TEAL,
        K.DENIM,
        K.TAN,
        K.RED,
        K.GREY,
      ],
      R = seeded(41);
    p.poly(
      [
        [-44, -5],
        [37, -5],
        [40, -7],
        [46, -7],
        [42, 1],
        [-42, 1],
        [-44, -2],
      ],
      K.DENIM,
      (x, y) => 2.8 - (y + 5) * 0.16 + (x > 38 ? 0.8 : 0),
    );
    p.box(-42, 0, 42, 1, K.RED, 3);
    p.line(-44, -5, 37, -5, K.SNOW, 5);
    p.line(40, -7, 45, -7, K.SNOW, 6);
    p.put(41, -4, K.INK, 1); // blue hull, red at the waterline, a flared bow and an anchor
    const stack = (x, high, i) => {
      const less = i !== undefined && LOOSE.indexOf(i) >= 0 && LOOSE.indexOf(i) < lost;
      for (let j = 0; j < high; j++) {
        const m = paint[(R() * paint.length) | 0],
          y = -7 - j * 2;
        if (i !== undefined && j === high - 1) TOPS[i] = [x + 2, y, m];
        if (less && j === high - 1) continue;
        p.box(x, y, x + 4, y + 1, m, 6);
        p.box(x, y + 1, x + 4, y + 2, m, 4);
      }
    };
    [3, 3].forEach((n, i) => stack(-43 + i * 5, n));
    [4, 4, 5, 4, 5, 4, 4, 3, 4, 3, 3].forEach((n, i) => stack(-18 + i * 5, n, i)); // The containers.
    p.box(-32, -17, -24, -5, K.SNOW, (x) => (x > -26 ? 5 : 6.4));
    p.box(-34, -18, -22, -16, K.SNOW, 6.6);
    p.box(-33, -17, -23, -16, K.INK, 2);
    for (let y = -14; y < -6; y += 2) for (let x = -31; x < -25; x += 2) p.put(x, y, K.INK, 2);
    p.line(-28, -21, -28, -18, K.GREY, 4); // The bridge, which is higher than all containers.
    p.box(-22, -14, -19, -5, K.CREAM, 5);
    p.box(-22, -15, -19, -13, K.RED, 4.4);
    p.line(43, -11, 43, -7, K.GREY, 5); // funnel, and the mast at the bow
  });
const BRIDGESHINE = drawing(8, 10, 32, 15, (p) => {
  for (let v = -14; v < -6; v += 2)
    for (let u = -31; u < -25; u += 2) if (cell(u + 60, 50 - v) > 0.3) p.d[p.index(u, v)] = 15;
}); // A light is on in the bridge.
const OVERBOARD = []; // {i: the entry of LOOSE, at: when it was knocked off, way: to which side}. When the ship is out of sight, it is loaded again.
const freighterX = (t, L) => mod(berth('freighter').x + t * 0.36 + 340, 1110) - 340 - L;
const HEELING = shader(
  `uniform sampler2D PICTURE; uniform vec4 SHIP; uniform ivec4 AREA_; void main() { int by = int(nearest((float(P.x) - SHIP.x - SHIP.y) / SHIP.y * SHIP.z)), from = P.y - by; if (by == 0 || from < AREA_.y || from >= AREA_.w) discard; retouch(texelFetch(PICTURE, ivec2(P.x, from), 0).rgb); }`,
);
function heel(X, y, list, half, up) {
  // A tilted ship, drawn column by column. half: half its length. up: its height.
  if (!list) return;
  const x0 = dotAt(X) - half,
    y0 = dotAt(y) - up,
    box = [x0, y0, x0 + half * 2 + 1, y0 + up + 6];
  wash(HEELING, { SHIP: [x0, half, list, 0], AREA_: box }, box);
}
function freighter(t, L, wtop) {
  inWorld('freighter', t, () => freighterToday(t, L, wtop), t, L, wtop);
}
function freighterToday(t, L, wtop) {
  // It is large and slow.
  const X = freighterX(t, L),
    [lift, list] = heave(t),
    y = wtop + 6 + (Math.sin(t * 0.32) > 0.7 ? 1 : 0) - lift;
  if (!onScreen(X, 54)) {
    OVERBOARD.length = 0;
    return;
  }
  zoneAt('freighter', X, y, 44, 17, 2);
  blit(freighterArt(OVERBOARD.filter((o) => t >= o.at).length), X, y, 1, FAINT);
  stain(BRIDGESHINE, X, y, WARMTH, NIGHT.lamps, false);
  shipLights(t, X, y, 2, FREIGHTLIGHTS);
  speckle(X - 47, y + 1, 91, ink(SIDE, 7), {
    gaps: [0.5, 0.5],
    l: [6, 6],
    seed: 43,
    tick: 40 + ((t * 2) | 0),
    zig: true,
  });
  streak(X + 42, y - 1 + ((t * 3) & 1), X + 46, y + 1, ink(WHITE, 7), 9); // the bow wave
  stream(t, 7, 0.22, (q, i) => {
    puff(X - 21 - q * 11, y - 16 - q * 6, 1 + q * 3, 1 + q * 2, ink(SIDE, 3), 6 * (1 - q));
  });
  heel(X, y, list, 48, 26);
}
