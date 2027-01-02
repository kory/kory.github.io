/* ---------- the carrier's other job. After three clicks, something appears over the Sound. A click while the saucer holds a bunny also starts a fight ---------- */
const BATTLE = act(13, { rescue: -99, hit: 0, fall: null }),
  TRACER = pack([255, 214, 90]),
  PLASMA = pack([90, 255, 210]),
  EMBER = packed([255, 240, 190], [255, 170, 60], [240, 80, 40]);
const boom = (x, y, n = 44, reach, row) => {
  burst(x, y, 1, () => ({ c: EMBER[0], trail: 1, flash: 1, life: 0.4, row }));
  flare(x, [1, 0.62, 0.3], 1.2, 0, reach);
  burst(x, y, n, (k, a) => ({
    vx: Math.cos(a) * rnd(12, 90),
    vy: Math.sin(a) * rnd(12, 80),
    g: 40,
    life: rnd(0.7, 1.5),
    c: EMBER[k % 3],
    trail: 5,
    drag: 1,
    row,
  }));
};
const smoking = (x, y, t, n, back) => {
  for (let i = 0; i < n; i++) {
    const r = 1 + i * 0.22,
      [u, v] = back(i);
    puff(u, v - i * 0.3, r + 1, r + 1, ink(SIDE, 3 + (i & 1)), 14 - (i / n) * 10);
  }
};
const rocket = (x0, y0, x1, y1, q) => {
  const at = (k) => inAnArc(k, [x0, y0], [x1, y1], 34);
  smoking(0, 0, 0, Math.ceil(q * 26), (i) => at(Math.max(0, q - 0.03 - i * 0.034)));
  const [x, y] = at(q);
  dots(x, y, CROSS, EMBER[1], 13);
  put(x, y, EMBER[0]);
  put(x + 1, y, EMBER[0]);
};
// An explosion in the sky lights the whole street in its colour. It rises softly and fades slowly, never flickers, and comes at most twice a second, which is safe for people with photosensitive epilepsy. It is off for visitors who prefer reduced motion. The light is strongest right below it, and changes bright areas the least.
const FLARES = [],
  flare = (x, tint, strong = 1, wait = 0, reach) => {
    FLARES.push({ x, tint, strong, t0: clock + wait, reach });
    if (FLARES.length > 24) FLARES.shift();
  };
const swell = (a) => smooth(0, 0.24, a) * (1 - smooth(0.26, 1.3, a)); // How one explosion lights its surroundings: softly, and once. It must never flash.
casts((t) =>
  still.matches
    ? []
    : FLARES.filter((f) => !f.reach && t >= f.t0 && t - f.t0 < 1.3).map(
        ({ x, tint, strong, t0 }) => ({ x, colour: tint, strong: swell(t - t0) * strong * 0.85 }),
      ),
);
const openWater = (x, L) => (nearestOpen(x + L, [HORIZON + 2, HORIZON + 9]) ?? x + L) - L; // A spot without a tree or chimney in front of it, as near as possible to where it would have come down.
// A spot for a landing: nothing in front of it, no ship near it, and nobody fighting there. The large ships are much further out.
const freeWater = (x, half = 12, rows = [2, 8, 12]) => {
  // half: its width to either side.
  const { L } = lookingAt(),
    ships = ZONES.filter((z) => /^(ferry|watertaxi|sail|kraken)/.test(z.name));
  return playing(BATTLE) || playing(KRAKEN)
    ? null
    : nearestOpen(
        x,
        rows.map((v) => HORIZON + v),
        {
          half,
          far: W * 0.45,
          step: 5,
          ok: (at) =>
            !ships.some((z) => {
              const room = (/sail/.test(z.name) ? -2 : 10) + half;
              return at - L > z.x0 - room && at - L < z.x1 + room;
            }),
        },
      );
};
// The fall, b seconds after it was hit: down in an arc, into the water at full speed, up again like a cork, and then slowly under. fall: where it begins, and where it comes to rest in the world.
const STRUCK = 5.6,
  PLUNGES = 1.79,
  wreckAt = (b, wtop) => {
    const { x, y, rest } = BATTLE.fall,
      glide = 2.5,
      splash = x + (rest - x) / (1 + 1 / (PLUNGES * glide)),
      deep = wtop + 8,
      s = b - PLUNGES,
      rock = (q) => Math.sin((STRUCK + q) * 15) * 5;
    if (s < 0) return [lerp(x, splash, b / PLUNGES), lerp(y, deep, (b / PLUNGES) ** 2), rock(b)];
    const fades = (k) => Math.exp(-s * k),
      down = smooth(1.7, 5.4, s),
      speed = (2 * (deep - y)) / PLUNGES;
    return [
      splash + (((splash - x) / PLUNGES) * (1 - fades(glide))) / glide - (s - 1 + fades(1)) * 1.5,
      deep +
        (speed / 5.5) * fades(2.2) * Math.sin(s * 5.5) -
        2 * (1 - fades(3)) +
        Math.sin(s * 3.4) * (1 - fades(0.8)) * (1 - down) +
        down * 17,
      lerp(5 + down * 6, rock(PLUNGES), fades(4)) + Math.sin(s * 5) * 4 * (fades(1.1) - fades(6)),
    ];
  };
function goesUnder(t, L, wtop) {
  // in a ring of bubbles
  const b = t - BATTLE.at - STRUCK,
    s = b - PLUNGES,
    water = wtop + 9;
  if (!BATTLE.fall || s < 0 || s > 6.6) return;
  const [X, y, tilt] = wreckAt(b, wtop),
    x = X - L;
  saucer(x, y, t, tilt, water);
  if (y < water + 4) zoneAt('ufo', x, y, 14, 8, 5);
  const fade = smooth(0, 0.25, s) * (1 - smooth(5, 6.6, s));
  for (const back of [true, false])
    speckle(x, water + 1, 21, ink(WHITE, 7), {
      gaps: [0.45, 0.45],
      l: [13 * fade, 3 * fade],
      seed: 60,
      tick: (t * 4) | 0,
      back,
    });
  if (s < 1.2) {
    const x0 = wreckAt(PLUNGES, wtop)[0] - L;
    for (let i = 0; i < 40; i++) {
      const u = x0 + (cell(i, 216) - 0.5) * 52 * s,
        v = wtop + 6 - (14 + cell(i, 217) * 38) * s + 40 * s * s;
      if (v < water + 2)
        fill(
          Math.round(u),
          Math.round(u) + 2,
          Math.round(v),
          Math.round(v) + 1,
          ink(WATER, 7),
          s > 0.9 ? 8 : 16,
        );
    }
  } // the splash
  if (s > 1)
    stream(t, 9, 0.9, (q, i) =>
      put(
        x + (cell(i, 215) - 0.5) * 20,
        water + 1 - q * 5,
        ink(WATER, 7),
        ((1 - q) * 13 * fade * smooth(1, 1.8, s)) | 0,
      ),
    );
}
function battle(t, L, wtop) {
  if (!still.matches)
    for (const { x, tint, strong, t0, reach } of FLARES)
      if (reach && t >= t0 && t - t0 < 1.3)
        light(x, wtop - 24, reach * 2, tint, swell(t - t0) * strong, wtop + 10); // It is far out, and so are its effects.
  if (!playing(BATTLE, t)) return;
  const a = t - BATTLE.at,
    gx = carrierX(t, L) - 22,
    gy = wtop - 5,
    hx = clamp(gx - 105, 46, W - 46),
    hy = Math.max(34, wtop * 0.52),
    b = a - STRUCK;
  const path = (a) => {
    const k = smooth(0, 1.6, a);
    return [
      hx - (1 - k) * 220 + Math.sin(a * 3.1) * 20 * k,
      hy - (1 - k) * 50 + Math.cos(a * 4.3) * 8 * k,
    ];
  };
  if (b > 0 && BATTLE.hit < 1) {
    const [x, y] = path(STRUCK);
    BATTLE.hit = 1;
    BATTLE.fall = { x: x + L, y, rest: openWater(hx - 46, L) + L };
    if (b < 0.5) boom(x, y, 60, 90, wtop + 9);
  }
  const falling = (q) => {
      const [X, Y] = wreckAt(q, wtop);
      return [X - L, Y];
    },
    [x, y] = b > 0 ? falling(b) : path(a),
    sunk = b > PLUNGES;
  if (b > 0 && !sunk) smoking(x, y, t, 22, (i) => falling(Math.max(0, b - i * 0.06)));
  if (!sunk) {
    saucer(x, y, t, b > 0 ? wreckAt(b, wtop)[2] : Math.sin(a * 3) * 1.2, wtop + 9);
    zoneAt('ufo', x, y, 14, 8, 5);
  }
  for (let i = 0; i < 26; i++) {
    const q = (a - 1.7 - i * 0.14) / 0.34;
    if (q <= 0 || q >= 1) continue;
    const [u, v] = path(1.7 + i * 0.14 + 0.2),
      mx = u + (cell(i, 210) - 0.5) * 44 + 8,
      my = v + (cell(i, 211) - 0.5) * 26,
      from = i & 1 ? gx : gx + 14;
    streak(
      lerp(from, mx, q),
      lerp(gy, my, q),
      lerp(from, mx, q + 0.07),
      lerp(gy, my, q + 0.07),
      TRACER,
    );
    if (q > 0.8) sheen(mx, my, 5, 5, EMBER[1], 10 * (1 - q) * 5);
  } // plenty of misses
  for (let i = 0; i < 4; i++) {
    const q = (a - 2.3 - i * 0.8) / 0.22;
    if (q < 0 || q > 1) continue;
    const sx = gx - 34 + i * 17;
    streak(x, y + 3, sx, wtop + 6, PLASMA, 14);
    sheen(sx, wtop + 5, 9, 6, PLASMA, 12);
  }
  const q = (a - STRUCK + 1.1) / 1.1;
  if (q > 0 && q < 1) rocket(gx + 8, gy, ...path(STRUCK), q);
}
function bunnyRescue(t, x, y) {
  // The rocket that hits the bunny thief. Returns true from the moment of impact.
  const q = (t - BATTLE.rescue) / 1.5,
    z = zoneOf('carrier');
  if (q < 0 || q > 4) return;
  if (q < 1) {
    rocket(z ? middle(z) - 14 : W + 10, z ? z.y0 + 4 : H * 0.3, x, y, q);
    return;
  }
  if (BATTLE.hit < 3) {
    BATTLE.hit = 3;
    boom(x, y);
    UFO.at = Math.min(UFO.at, t - 7.3);
  }
  smoking(x, y, t, 14, (i) => [x + i * 3, y - i * 1.4]);
}
onto('offshore', battle, 1);
onto('offshore', goesUnder); // Everything is as far away as the carrier, so the water taxi and the ferry pass in front of it.
gag('carrier', {
  finishes: true,
  colour: 'navy',
  title: 'TOP GUN: OFF BY ONE',
  about: 'The aircraft carrier takes on a UFO.',
  kinds: {
    battle: ['WE COME IN PEACE', 'The carrier fights a UFO and shoots it down.'],
    rescue: [
      'SAVING PRIVATE BUNNY',
      'The carrier saved a bunny while a UFO was stealing it.',
      `A UFO HAS A BUNNY? QUICK, ${TAP} THE CARRIER!`,
    ],
  },
  kind: () => (playing(BATTLE) ? 'battle' : 'rescue'),
  dry: true,
  where: ['water', 'sky'],
  hint: `${TAP} THE CARRIER 3 TIMES. THEN LOOK UP.`,
  clicks: 3,
  on: () => playing(BATTLE) || clock - BATTLE.rescue < 3,
  during: 'WE ARE A LITTLE BUSY!',
  before: [
    ({ n }) => {
      if (playing(JET)) {
        say('ONE AT A TIME, PLEASE!', n);
        return;
      }
      JET.at = clock;
      takeTurns(n, ['CLEARED FOR TAKEOFF!', 'GRADIENT ASCENT!', 'SHOOOOM!']);
    },
  ],
  start({ n }) {
    BATTLE.at = clock;
    BATTLE.hit = 0;
    BATTLE.fall = null;
    play([
      [n, 'BATTLE STATIONS!', 0.3],
      ['ufo', 'WE COME IN PEACE!', 1.9],
      ['ufo', 'MOSTLY!', 4],
      [n, 'ANOMALY DETECTED. ANOMALY REMOVED.', 7.7],
      ['kory', 'THAT WAS NOT IN THE TRAINING DATA.', 9.6],
    ]);
  },
  joins: () => clock - UFO.at > 0.5 && clock - UFO.at < 7, // somebody is stealing a bunny
  joinIn({ n }) {
    BATTLE.rescue = clock;
    BATTLE.hit = 0;
    play([
      [n, 'HANDS OFF OUR BUNNY!'],
      ['ufo', 'FINE! KEEP YOUR RABBIT!', 1.9],
      ['bunny1', 'THANK YOU FOR YOUR SERVICE.', 4.2],
    ]);
  },
});
sighting('jet', {
  minor: true,
  title: 'GRADIENT ASCENT',
  about: 'A jet takes off from the aircraft carrier.',
  clue: `${TAP} THE CARRIER. ONCE.`,
  on: JET,
});
