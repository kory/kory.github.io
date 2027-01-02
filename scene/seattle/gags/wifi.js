/* ---------- the fiber line above the brick house has a crow on it. Each click brings more crows, until the line breaks and the whole street loses its internet connection. Everybody comes outside and meets the neighbours. Then a technician from Quantum Fiber repairs the line ---------- */
const OFFLINE = act(0, { crowd: [], fixed: Infinity, guy: null }),
  FIBERSTOP = stops(8),
  DASHES = 130;
// The line from pole to pole, right below the power lines, so that the crows are in front of the hills and not the water. Crows are added with each click. SNAPS: the seconds between the last landing and the break.
const SPAN = [
    [382, 162],
    [445, 172],
  ],
  FLOCKS = [1, 2, 3, 4],
  ALLOFTHEM = 5,
  CROWS = { n: 1, came: [-99], sag: 3, left: null },
  SNAPS3 = 2.2,
  LADDER = [399, 263],
  ROOFEDGE = 219,
  UPONTOP = [385, 199],
  UPTHEPOLE = 13,
  MENDS = { up: 0.8, climbs: 2.4, walks: 2, works: 3.4 };
const onLine = (q, sag) => inAnArc(q, ...SPAN, -sag),
  perch3 = (i) => [0.26, 0.5, 0.74, 0.05, 0.93][i];
const ladder = drawing(9, 54, 4, 52, (p) => {
  for (const x of [-3, 3]) p.box(x, -50, x + 1, 1, K.GREY, 6);
  for (let y = -47; y < 0; y += 5) p.box(-2, y, 3, y + 1, K.GREY, 4);
});
// A white pickup with a covered bed, drawn from a photo: purple and teal at the back, rainbow streamers, and a unicorn inside.
const fiberTruck = portrait(90, 44, (p) => {
  p.poly(
    [
      [1, -7],
      [1, -16],
      [4, -19],
      [21, -21],
      [29, -31],
      [32, -33],
      [87, -33],
      [89, -30],
      [89, -7],
    ],
    WHITE,
    (x, y) => (y < -31 ? 7 : y < -19 ? 6.4 : 6 + (y + 16) * -0.1),
  );
  p.poly(
    [
      [70, -7],
      [78, -20],
      [80, -33],
      [87, -33],
      [89, -30],
      [89, -7],
    ],
    K.PLUM,
    4,
  );
  p.poly(
    [
      [60, -7],
      [71, -20],
      [75, -33],
      [80, -33],
      [78, -20],
      [70, -7],
    ],
    K.TEAL,
    6,
  ); // the swoosh
  p.poly(
    [
      [22, -21],
      [30, -30],
      [43, -30],
      [43, -21],
    ],
    GLASS,
    1.6,
  );
  p.line(25, -23, 30, -29, GLASS, 5);
  p.poly(
    [
      [54, -30],
      [74, -30],
      [72, -23],
      [54, -23],
    ],
    GLASS,
    1.4,
  );
  p.line(54, -27, 72, -27, GLASS, 3);
  p.box(50, -33, 51, -7, WHITE, 3.4);
  p.box(50, -21, 89, -20, WHITE, 3.8); // windows, and the topper on its bed
  p.box(23, -20, 24, -8, WHITE, 3.8);
  p.box(2, -7, 89, -5, DARK, 1.6);
  p.box(0, -10, 4, -7, SLATE, 4);
  p.box(1, -17, 5, -13, LAMP, 7);
  p.box(87, -18, 89, -12, TAIL, 5);
  p.box(18, -24, 21, -20, DARK, 2);
  letters('QUANTUM', 25, -18, (x, y) => p.put(x, y, K.PLUM, 2));
  letters('FIBER', 29, -12, (x, y) => p.put(x, y, K.PLUM, 3));
  [K.TEAL, K.KELLY, K.GOLD, K.TAN, K.PINK, K.RED].forEach((m, i) => {
    p.box(54 + i * 2, -19, 56 + i * 2, -12 - (i & 1), m, 6);
  });
  p.tube(32, -23, 27, -21, 1.1, 0.8, K.SNOW, 6);
  p.ell(33, -24, 3.4, 2.6, K.SNOW, 6.6);
  p.tube(31, -25, 29, -29, 1.7, 1.6, K.SNOW, 7);
  p.ell(27.6, -29.6, 2.4, 1.7, K.SNOW, 7);
  p.put(27, -30, K.INK, 0);
  p.line(29, -32, 27, -35, K.GOLD, 7);
  [
    [31, -32, K.PINK],
    [32, -30, K.GOLD],
    [33, -28, K.TEAL],
    [30, -32, K.RED],
  ].forEach(([x, y, m]) => p.box(x, y, x + 2, y + 2, m, 6)); // The unicorn looks out of the window.
  for (const x of [14, 72]) {
    p.ell(x, -6, 7, 7, DARK, 1);
    p.ell(x, -5, 5.6, 5.6, DARK, 0.6);
    p.ell(x, -5, 3, 3, SLATE, 6);
    p.put(x, -5, DARK, 2);
  }
});
const FIBERTRUCK = {
    wait: 5,
    speed: 104,
    body: 90,
    pullsIn: 260,
    name: 'fibertruck',
    tall: 34,
    art: fiberTruck,
    doors: [[24, 49]],
  },
  FIBERGUY = { h: 25, top: K.PLUM, leg: K.INK, skin: K.SKINB, hair: K.INK, hat: K.TEAL, lead: 1 };
const INDOORSY = [
  { h: 25, top: K.GREY, leg: K.GREY, skin: K.SKINA, hair: K.BROWN, lead: 1 },
  { h: 23, top: K.PINK, leg: K.PINK, skin: K.SKINC, hair: K.INK, long: 1, lead: 1 },
  { h: 26, top: K.TEAL, leg: K.SNOW, skin: K.SKINA, hair: K.BLOND, lead: 1 },
  { h: 22, top: K.PLUM, leg: K.PLUM, skin: K.SKIND, hair: K.INK, bun: 1, lead: 1 },
  { h: 24, top: K.SNOW, leg: K.DENIM, skin: K.SKINB, hair: K.GREY, lead: 1 },
]; // Most of them wear pajamas.
const NOSIGNAL = fixture({ power: POWER.BATTERY, light: [14, 0.3] });
onto(
  'trees',
  todays((t, M) => {
    const c = CROWS,
      o = OFFLINE,
      on = playing(o, t),
      a = t - o.at;
    const snapped = on && a > SNAPS3 && t < o.fixed,
      mends = on ? smooth(o.fixed - 1.8, o.fixed - 0.1, t) : 1,
      fell = a - SNAPS3,
      n = on ? (a < SNAPS3 ? ALLOFTHEM : t > o.fixed + 6 ? 1 : 0) : c.n;
    c.sag += (2 + (snapped ? 0 : n) * 1.7 - c.sag) * Math.min(1, tick(c, t) * 5);
    groundedAt(206 + oy, () => {
      const [[x0, y0], [x1, y1]] = SPAN;
      if (!snapped) cable(x0 - M, y0 + oy, x1 - M, y1 + oy, c.sag);
      else
        [
          [x0, y0, 1],
          [x1, y1, -1],
        ].forEach(([x, y, d]) => {
          // Both halves swing down and hang there until they are joined. Light comes out of the ends.
          const turns =
              (TURN / 4) * (1 - Math.exp(-fell * 2.4) * Math.cos(fell * 5)) +
              Math.sin(t * 1.3 + d) * 0.05,
            [mx, my] = onLine(0.5, 3),
            ex = lerp(x + d * Math.cos(turns) * 31, mx, mends),
            ey = lerp(y + Math.sin(turns) * 31, my, mends);
          cable(x - M, y + oy, ex - M, ey + oy, 2);
          gleam(
            Math.round(ex - M),
            Math.round(ey + oy),
            pack([255, 90, 90]),
            12 + 4 * Math.sin(t * 2),
          );
        });
      const [cx3, cy3] = onLine(0.17, c.sag);
      if (!snapped) fill(cx3 - M - 4, cx3 - M + 4, cy3 + oy + 1, cy3 + oy + 4, ink(K.INK, 2)); // The box that joins the cable.
      const off = hiding(0.6, 3),
        sits = (i, came) => {
          const q = clamp((t - came) / 1.6),
            [u, v] = onLine(perch3(i), c.sag),
            flies = q < 1 || off > 0,
            X = u - M + (1 - q) ** 2 * (i & 1 ? 1 : -1) * 260 + off * off * W,
            Y = v + oy - (1 - q) * 70 - off * 60;
          if (off < 1 && onScreen(X, 20)) {
            cast(
              gull(flies ? (t * 9 + i) & 3 : (t * 0.7 + i * 0.37) % 1 < 0.2 ? 1 : 0, flies, true),
              X,
              Y,
              flies ? (i & 1 ? -1 : 1) : i % 3 ? 1 : -1,
            );
            zoneAt('crow' + i, X, Y, 7, 12, 2);
          }
        };
      for (let i = 0; i < n; i++)
        sits(i, on && t > o.fixed + 6 ? o.fixed + 6 : (c.came[i] ?? o.at));
      const gone =
        snapped && fell < 4
          ? { at: o.at + SNAPS3, from: 0, to: ALLOFTHEM }
          : c.left && t - c.left.at < 4
            ? c.left
            : null;
      if (gone)
        for (let i = gone.from; i < gone.to; i++) {
          const g = t - gone.at - cell(i, 971) * 0.4,
            [u, v] = onLine(perch3(i), 8),
            d = i & 1 ? -1 : 1;
          if (g > 0)
            blit(
              gull((t * 10 + i) & 3, true, true),
              u - M + d * (g * 50 + g * g * 40),
              v + oy - g * 42 - Math.sin(g * 7 + i) * 3,
              d,
            );
        } // All crows leave at once.
    });
    if (snapped && fell < 0.3)
      zone('fiberline', SPAN[0][0] - M, SPAN[0][1] + oy, SPAN[1][0] - M, SPAN[1][1] + oy + 12);
    else
      zone(
        'fiberline',
        SPAN[0][0] - M + 20,
        SPAN[0][1] + oy,
        SPAN[1][0] - M - 20,
        SPAN[0][1] + oy + 8,
      );
  }),
);
// The way up the ladder and over the roof to the pole. s: the seconds since the technician reached the ladder.
const upThere = (s) => {
  const { up, climbs, walks, works } = MENDS,
    down = up + climbs + walks + works,
    [x, y] = LADDER,
    at =
      s < up + climbs
        ? clamp((s - up) / climbs)
        : s < down + walks
          ? 1
          : 1 - clamp((s - down - walks) / climbs),
    over = smooth(0, 1, s < down ? (s - up - climbs) / walks : 1 - (s - down) / walks);
  const roof = clamp(over / 0.55),
    pole = clamp((over - 0.55) / 0.45); // Over the roof, and then up the pole.
  return {
    x: lerp(x, UPONTOP[0], roof),
    y: lerp(lerp(y, ROOFEDGE, at), UPONTOP[1], roof) - UPTHEPOLE * pole,
    climbs: at < 1,
    moves: (at > 0 && at < 1) || (over > 0 && over < 1),
    over,
    done: down + walks + climbs,
  };
};
onto('houses', (t, L) => {
  const g = OFFLINE.guy;
  if (!playing(OFFLINE, t) || !g) return;
  const s = t - g.there;
  if (s < 0 || s > g.stays) return;
  const k = smooth(0, MENDS.up, s) * (1 - smooth(g.stays - 0.7, g.stays, s)),
    [x, y] = LADDER,
    foot = y - NARROW + oy;
  groundedAt(foot + 1, () => tucked(ladder, x - L, foot + Math.round((1 - k) * 50), foot + 1));
  const o = upThere(s),
    X = Math.round(o.x - L),
    Y = Math.round(o.y + oy - (o.over > 0 ? 0 : NARROW * (1 - clamp((y - o.y) / (y - ROOFEDGE))))),
    p = o.climbs
      ? pose(FIBERGUY, o.moves ? footing(s * 1.6) : -1, person)
      : o.moves
        ? striding(FIBERGUY, s * 30)
        : pose(FIBERGUY, -1, person);
  groundedAt(foot + 3, () =>
    named('fiberguy', () => cast(p, X, Y - (o.moves ? (t * 7) & 1 : 0), -1)),
  );
});
function goesDown() {
  const o = OFFLINE,
    doors = [2, 2, 1, 1, 0].map((i) => (DOORS[i].gone ? 0 : i)),
    xs = shuffled([330, 352, 372, 392, 414, ...(LEMONCO.size > 1 ? [] : [436]), 530, 548]).sort(
      (a, b) => roomFor(b, 300, 10) - roomFor(a, 300, 10),
    ); // Not where something else stands.
  Object.assign(o, {
    at: clock,
    stay: Infinity,
    fixed: Infinity,
    guy: null,
    crowd: doors.map((door, i) => ({
      who: INDOORSY[i],
      door,
      sets: clock + SNAPS3 + 0.8 + i * 0.5,
      way: wayTo(doorstep(door), [xs[i], 299 + ((i * 3) % 8)]),
    })),
  });
  play([
    ['fiberline', 'TWANG.', SNAPS3 + 0.1],
    ['dweller0', 'THE WI-FI IS DOWN!', SNAPS3 + 1.6],
    [
      'dweller1',
      NIGHT.on ? 'IT IS SO DARK OUT HERE. WHO DID THAT?' : 'WHAT IS THAT BRIGHT THING?',
      6.2,
    ],
    ['dweller2', NIGHT.on ? 'IT COMES WITH THE PLANET.' : 'THE SUN. IT HAS NO ADS.', 8.8],
    ['dweller3', 'HELLO. DO YOU LIVE HERE?', 11.4],
    ['dweller4', 'NEXT DOOR. SINCE 2011.', 13.8],
    ['dweller0', nextLine(['WE SHOULD DO THIS MORE OFTEN.', 'YOU HAVE A FACE!'], 'outside'), 16.2],
  ]);
  summon(FIBERTRUCK, comesToFix, ['road'], false);
}
function comesToFix() {
  const o = OFFLINE,
    park = parkAt(FIBERSTOP, LADDER[0] - 64, (at, aside) =>
      roomFor(...besideCar(at, 36, true, aside), 6),
    );
  if (!park) {
    o.fixed = clock + 4;
    o.stay = clock + 12 - o.at;
    return;
  }
  const way = wayTo(besideCar(park.at, 36, true, park.aside), LADDER, { more: [park.box] }),
    sets = Math.max(park.still + STEPS_OUT, o.at + 18 - way.long / 46),
    there = sets + way.long / 46,
    { up, climbs, walks, works } = MENDS,
    stays = upThere(0).done + 0.7,
    fixed = there + up + climbs + walks + works;
  const plan = errand(
      [
        { way, speed: 46, doing: 'comes' },
        { secs: stays, doing: 'fixes' },
        { way, from: 1, to: 0, speed: 46, doing: 'goes' },
      ],
      true,
    ),
    end = sets + plan.secs;
  Object.assign(o, { guy: { plan, sets, there, stays }, fixed });
  waitsFor(FIBERSTOP, plan, sets);
  o.stay = Math.max(end, fixed + 12) + 0.5 - o.at;
  const a = clock;
  play([
    [
      'fiberguy',
      nextLine(['I AM BOTH LATE AND ON TIME.', 'I SAID BETWEEN 8 AND THURSDAY.'], 'superposed'),
      sets + 0.6 - a,
    ],
    [
      'fiberguy',
      nextLine(['TOO MANY CROWS. DENIAL OF SERVICE.', 'CROWS. IT IS ALWAYS CROWS.'], 'dos'),
      fixed - 3 - a,
    ],
    ['fiberguy', 'FIXED! HELLO? I NEED A SIGNATURE.', fixed + 0.3 - a],
    [
      'kory',
      nextLine(
        ['THE WI-FI IS UP. THE NEIGHBORS ARE DOWN.', 'SOCIAL NETWORK: HALF A MINUTE OF UPTIME.'],
        'uptime',
      ),
      fixed + 4 - a,
    ],
    ['crow0', 'CAW.', fixed + 8.2 - a],
  ]);
}
afoot((t) => {
  const o = OFFLINE;
  if (!playing(o, t)) return [];
  const all = o.crowd.flatMap(({ who, door, sets, way }, i) => {
    const e = thereAndBack(way, t, {
      sets,
      home: o.fixed + 0.5 + i * 0.08,
      speed: 64,
      back: DASHES,
      d: Math.sin(t * 0.5 + i * 2) > 0 ? 1 : -1,
    });
    if (!e) return [];
    return [
      {
        ...e,
        who,
        name: 'dweller' + i,
        door,
        then(X, Y, d, L, [hx, hy]) {
          if (e.home) return;
          const up = !e.there || t - sets < 7 ? 9 : 0,
            x = hx + d,
            y = hy - up;
          if (up) streak(X + d * 3, Y - 15, x, y + 1, ink(who.top, 5));
          fill(x - 1, x + 1, y - 4, y, ink(K.INK, 2));
          put(x, y - 3, ink(K.TEAL, 7));
          NOSIGNAL.shine(x, y - 2, Y + 1);
        },
      },
    ];
  });
  const g = o.guy;
  if (g) {
    const e = g.plan.now(t - g.sets);
    if (e && e.doing !== 'fixes')
      all.push({
        ...e,
        who: FIBERGUY,
        name: 'fiberguy',
        then: (X, Y, d) => {
          if (!e.inside) spun(ladder, X + d * 2, Y - 17, TURN / 4, 1, 0.8);
        },
      });
  } // The technician carries the ladder. Between the two ways they are at the top (upThere).
  return all;
});
const moreCrows = (e) => {
  const c = CROWS,
    n = FLOCKS[FLOCKS.indexOf(c.n) + 1] ?? 4;
  for (let i = c.n; i < n; i++) c.came[i] = clock + (i - c.n) * 0.25;
  c.n = n;
  c.left = null;
  say(
    { 2: 'CAW. I INVITED A FRIEND.', 3: 'IT IS A MESH NETWORK NOW.', 4: 'WE SCALE HORIZONTALLY.' }[
      n
    ],
    e.n,
  );
};
gag('crow', {
  colour: 'blue',
  title: 'OFFLINE MODE',
  about:
    'Too many crows sat on the fiber line. The Wi-Fi went down, and for a little while everybody on the street was outside and talking. Then Quantum Fiber came to fix it.',
  clue: 'THE CROW ON THE WIRE ABOVE THE BRICK HOUSE. 4 CLICKS.',
  hint: 'THAT WIRE CAN ONLY HOLD SO MANY CROWS. 4 CLICKS!',
  dry: true,
  finishes: true,
  clicks: 4,
  before: [moreCrows],
  where: ['farwalk', 'road'],
  on: OFFLINE,
  rides: [FIBERTRUCK, FIBERSTOP],
  during: 'CAW.',
  forgets: 24,
  forgotten() {
    const c = CROWS;
    c.left = { at: clock, from: 1, to: c.n };
    c.n = 1;
  },
  start({ n }) {
    const c = CROWS;
    for (let i = c.n; i < ALLOFTHEM; i++) c.came[i] = clock + (i - c.n) * 0.2;
    say('ONE MORE WILL FIT.', n);
    goesDown();
    c.n = 1;
    c.left = null;
  },
});
clicks({
  dweller: lines(
    'I HAD 40 TABS OPEN.',
    'IS THIS WHAT GRASS FEELS LIKE?',
    'DO I LOOK LIKE MY PICTURE?',
  ),
  fiberline: ({ n }) => {
    if (!playing(OFFLINE)) takeTurns(n, ['10 GIGABITS. 4 CROWS.', 'HUMMM.']);
  },
  fiberguy: lines('SOMEBODY HAS TO BE HOME ALL DAY.', 'THAT WILL BE 90 DOLLARS. A MONTH.'),
  fibertruck: lines(
    'WE ARE HERE AND NOT HERE. SINCE TUESDAY.',
    'THE UNICORN IS IN SALES.',
    'DO NOT LOOK AT THE SIGNAL. IT COLLAPSES.',
  ),
});
occupies(() => (playing(OFFLINE) ? [0, 1, 2] : null));
