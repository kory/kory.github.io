/* ---------- a power failure, caused by a transformer or a storm. A Seattle City Light truck drives into the alley, and its bucket rises behind the roofs. The crew also connects the new house (developer.js). Truck and crew are drawn from photos ---------- */
const BLACKOUT = act(0, { kind: 'boom', up: 0, piece: null, pole: 2 }),
  DEADPOLE = { x: 202, top: 161, foot: 205 },
  FIXES = { rises: 1.6, upright: [2, 3.6], strung: [3.6, 5.6], light: 6.4, sinks: 8, over: 10.2 },
  HELDUP = 8,
  UPTHERE = [15, -3];
const fixing = (t) => (BLACKOUT.up && t >= BLACKOUT.up ? t - BLACKOUT.up : -1);
const powerless = (t) =>
  playing(BLACKOUT, t)
    ? smooth(0.15, 0.5, t - BLACKOUT.at) * (1 - smooth(FIXES.light, FIXES.light + 1.2, fixing(t)))
    : 0; // How dark the houses are.
const atHouse = (i) => POLES[i][0] === DEADPOLE.x,
  alleySide = (i = BLACKOUT.pole) => (atHouse(i) ? ['road', plotOf(OLDHOUSE.door)] : ['road']); // One of the poles stands right behind the yellow house.
// The pole that was clicked, or the one nearest to the middle of the picture.
const whichPole = (n) => {
  const { M } = lookingAt(),
    at = /^pole(\d)$/.exec(n);
  return at
    ? +at[1]
    : POLES.map((p, i) => i)
        .filter((i) => !atHouse(i) || (!DEAL.walk && !playing(DEAL)))
        .sort((a, b) => Math.abs(POLES[a][0] - M - W / 2) - Math.abs(POLES[b][0] - M - W / 2))[0];
};
// The truck is orange, with a long hood and lockers along its side. The folded boom leads from the back to beyond the nose, around an orange elbow, and back to a white bucket.
const bucketTruckArt = drawing(136, 76, 12, 72, (p) => {
  const O = K.UTILITY,
    side = (x, y) => 5.4 + (y + 20) * -0.05;
  p.poly(
    [
      [4, -9],
      [4, -25],
      [30, -28],
      [34, -41],
      [47, -41],
      [48, -39],
      [48, -9],
    ],
    O,
    side,
  );
  p.box(33, -42, 48, -41, O, 7);
  p.line(5, -25, 30, -28, K.INK, 3); // hood and cab
  p.poly(
    [
      [33, -28],
      [36, -39],
      [45, -39],
      [45, -28],
    ],
    K.INK,
    2.4,
  );
  p.line(37, -30, 41, -37, K.DENIM, 5);
  p.box(46, -39, 47, -10, O, 3);
  p.box(37, -44, 40, -42, K.GLOW, 6);
  p.box(43, -44, 46, -42, K.GLOW, 6);
  p.box(39, -24, 42, -23, K.INK, 3);
  p.box(1, -26, 5, -10, K.GREY, 5.6);
  for (const y of [-24, -21, -18, -15, -12]) p.box(2, y, 4, y + 1, K.GREY, 2.6);
  p.box(0, -18, 3, -15, K.GLOW, 7);
  p.box(-3, -11, 7, -6, K.INK, 2);
  p.box(-2, -25, -1, -11, K.RED, 6); // grille, lamp, bumper, and the marker on it
  p.box(50, -47, 53, -10, K.GREY, 6);
  p.box(50, -38, 53, -18, K.GREY, 4.4);
  p.box(51, -49, 54, -47, K.GREY, 5);
  p.box(22, -9, 54, -6, K.INK, 2);
  p.box(28, -10, 46, -7, K.GREY, 5); // the exhaust, the step
  p.box(54, -29, 111, -9, O, side);
  p.box(54, -35, 72, -29, O, 6);
  p.box(74, -34, 111, -29, O, 6);
  p.box(54, -29, 111, -28, O, 3);
  p.box(54, -35, 72, -34, O, 7);
  p.box(74, -34, 111, -33, O, 7);
  for (const x of [58, 106]) p.box(x, -28, x + 1, -10, O, 2.6);
  for (const x of [55, 108]) p.box(x, -21, x + 2, -19, K.GREY, 6); // the lockers
  const dark = (x, y) => p.put(x, y, K.INK, 1);
  letters('SEATTLE', 69, -26, dark);
  letters('CITY LIGHT', 63, -19, dark);
  for (const x of [60, 66]) {
    p.box(x, -12, x + 3, -11, K.RED, 5);
    p.box(x + 3, -12, x + 6, -11, K.SNOW, 7);
  }
  p.box(110, -19, 112, -14, K.RED, 5);
  p.box(54, -8, 112, -6, K.INK, 2); // right in the middle of them
  p.box(92, -44, 102, -33, O, 4.6);
  p.poly(
    [
      [98, -45],
      [98, -38],
      [66, -41],
      [66, -48],
    ],
    O,
    side,
  );
  p.poly(
    [
      [66, -47],
      [66, -42],
      [14, -48],
      [14, -53],
    ],
    K.SNOW,
    6,
  );
  p.line(14, -48, 66, -42, K.GREY, 4); // the lower part of the boom
  p.poly(
    [
      [34, -58],
      [34, -64],
      [104, -56],
      [104, -51],
    ],
    K.SNOW,
    6.6,
  );
  p.line(34, -58, 104, -51, K.GREY, 4);
  p.poly(
    [
      [-8, -67],
      [-3, -69],
      [34, -65],
      [34, -57],
      [12, -60],
      [20, -53],
      [20, -47],
      [-4, -50],
      [-9, -56],
    ],
    O,
    (x, y) => 5.6 + (y + 58) * -0.1,
  );
  p.put(-3, -62, K.INK, 2);
  p.put(-1, -54, K.INK, 2);
  p.put(28, -61, K.INK, 2); // the upper one, and the elbow
  p.box(102, -58, 114, -44, K.SNOW, 6.6);
  p.box(102, -58, 114, -57, K.GREY, 5);
  p.box(112, -57, 114, -44, K.SNOW, 5);
  p.box(105, -52, 107, -50, K.TEAL, 3);
  p.box(108, -52, 111, -51, K.DENIM, 3);
  p.box(108, -50, 110, -49, K.DENIM, 3);
  p.box(105, -36, 109, -34, K.GLOW, 6); // the bucket, with their logo
  p.ell(15, -8, 9, 8, O, 4);
  for (const x of [15, 84, 99]) {
    p.ell(x, -6, 7.4, 7, K.INK, 1.2);
    p.ell(x, -6, 3.4, 3.4, K.INK, 3.4);
    p.ell(x, -6, 1.4, 1.4, K.GREY, 5);
  }
});
const bucketsBy = driveBy('citylight', 50),
  BUCKETTRUCK = {
    wait: 13,
    speed: 58,
    body: 112,
    long: 140,
    often: 0.6,
    draw(x, y, bump, L) {
      bucketsBy(bucketTruckArt, x, y, bump, L);
      if (playing(BLACKOUT)) {
        amber(x + 41, y - 43);
        amber(x + 107, y - 35);
      }
    },
  };
const CREWTRUCK = { ...BUCKETTRUCK, wait: 6, speed: 118 },
  crewDrives = () => [BUCKETTRUCK, CREWTRUCK].includes(ONROAD.c); // It drives faster than usual.
drives(BUCKETTRUCK);
const LINECREW = [
  {
    h: 15,
    top: K.GOLD,
    leg: K.GOLD,
    skin: K.SKINA,
    hair: K.BROWN,
    helmet: K.SNOW,
    bold: 1,
    push: 1,
  },
  {
    h: 15,
    top: K.KELLY,
    leg: K.MOSS,
    skin: K.SKINC,
    hair: K.INK,
    helmet: K.GOLD,
    bold: 1,
    lead: 1,
  },
];
// The boom in two parts, and the bucket with both workers. x, y: the floor of the bucket. base: the position of the truck, which is hidden.
function bucketUp(x, y, base, t, busy) {
  const inks = litInks(Math.round(11 * NIGHT.level)),
    glows = (m, q) => inks[dye(m, q)],
    [bx, by] = base,
    side = Math.sign(bx - x),
    ex = bx + side * 5,
    ey = Math.min(by - 6, y - 7),
    arm = (x0, y0, x1, y1, m) => {
      for (const [d, q] of [
        [-1, 7],
        [0, 6],
        [1, 4],
      ])
        streak(x0 + d, y0, x1 + d, y1, glows(m, q));
    },
    half = lerp(by, ey, 0.55);
  arm(bx, by, lerp(bx, ex, 0.55), half, K.UTILITY);
  arm(lerp(bx, ex, 0.55), half, ex, ey, K.SNOW); // The lower part is orange, the upper part white, and the elbow orange.
  for (const d of [-1, 0, 1])
    streak(
      ex,
      ey + d,
      x + side * 7,
      y - 2 + d,
      glows(d > 0 ? K.GREY : K.SNOW, d > 0 ? 4 : 7 + Math.min(0, d)),
    );
  fill(ex - 2, ex + 3, ey - 2, ey + 4, glows(K.UTILITY, 5));
  fill(ex - 2, ex + 3, ey - 2, ey - 1, glows(K.UTILITY, 7));
  LINECREW.forEach((o, i) => {
    const u = x + (i ? 3 : -3),
      hop = busy && (t * 3 + i) & 1 ? 1 : 0;
    tucked(pose(o, -1, person), u, y + 1 - hop, y - 4, i ? -side : side, inks);
    zone('lineman' + i, u - 3, y - 17, u + 3, y);
  });
  if (NIGHT.level > 0.1) sheen(x, y - 8, 30, 22, pack([255, 240, 205]), 6 * NIGHT.level); // their work light
  fill(x - 7, x + 8, y - 5, y + 3, glows(K.SNOW, 6));
  fill(x - 7, x + 8, y - 5, y - 4, glows(K.GREY, 4));
  fill(x + 6, x + 8, y - 4, y + 3, glows(K.GREY, 5));
  fill(x - 7, x + 8, y + 2, y + 3, glows(K.GREY, 4));
}
const cable = (x0, y0, x1, y1, sag) => {
  let [a, b] = [x0, y0];
  for (let i = 1; i <= 14; i++) {
    const [u, v] = inAnArc(i / 14, [x0, y0], [x1, y1], -sag);
    streak(a, b, u, v, ink(DARK, 4));
    [a, b] = [u, v];
  }
};
const deadPoleArt = drawing(14, 50, 6, 46, (p) => {
  p.box(0, -44, 1.4, 0, WOOD, 3);
  p.box(-4, -39, 5, -38, WOOD, 3);
  hangsCan(p, 2, -35);
});
onto('trees', (t, M) => {
  const b = BLACKOUT,
    on = playing(b, t),
    [x_, top_] = POLES[on ? b.pole : 2],
    X = x_ - M,
    Y = DEADPOLE.foot + oy,
    top = top_ + oy;
  const afloat = ZONES.filter((z) =>
    /^(ferry|freighter|carrier|watertaxi|sail\d|surfer|orca|ufo|cargo|blimp)/.test(z.name),
  );
  POLES.forEach(([x, y], i) => zone('pole' + i, x - M - 6, y + oy - 3, x - M + 8, y + oy + 18));
  WIRES.forEach(([c, d], k) => {
    if (!k) return;
    const [a, b_] = WIRES[k - 1];
    for (let u = a + 10; u < c - 9; u += 8) {
      const q = (u - a) / (c - a),
        v = lerp(b_, d, q) + arch(q) * 5 + oy,
        near = POLES.reduce(
          (n, p, i) => (Math.abs(p[0] - u) < Math.abs(POLES[n][0] - u) ? i : n),
          0,
        );
      if (!afloat.some((z) => z.x0 < u - M + 4 && z.x1 > u - M - 4 && z.y0 < v + 2 && z.y1 > v - 1))
        zone('pole' + near, u - M - 4, v - 1, u - M + 4, v + 2);
    }
  }); // The poles and the wires. A click on a boat right behind a wire counts for the boat.
  const storms = on && b.kind === 'storm',
    f = fixing(t),
    a = t - b.at;
  if (storms && f < FIXES.light && !b.piece) {
    b.piece = DOWNLINE.lift(DEADPOLE.x, DEADPOLE.foot);
    perches(1);
  }
  if (b.piece && !(storms && f < FIXES.light)) {
    b.piece.back();
    b.piece = null;
    perches(0);
  }
  if (!on) {
    const over = overdraws(t);
    if (over && !elsewhere(t)) {
      const pole = whichPole('');
      BLACKOUT.found = over.found;
      acting(alleySide(pole), () => strikes('plug', pole), PART.file);
    } else stormsOut(t, X);
    return;
  }
  if (a > HELDUP) sendAway(CREWTRUCK); // If something blocks the way, they come through the alley from the other end.
  if (
    !b.up &&
    a > 3 &&
    !inTheQueue(CREWTRUCK) &&
    !(crewDrives() && ONROAD.shown < W + bodyOf(ONROAD.c))
  )
    acting(alleySide(), () => comesUp(t), PART.file); // The truck has driven around the corner.
  groundedAt(Y + 8, () => {
    const lean = storms
        ? 0.46 *
          (smooth(0, 0.9, a) + Math.sin(a * 7) * 0.12 * Math.exp(-a * 1.4)) *
          (1 - smooth(...FIXES.upright, f))
        : 0,
      [tx, ty] = [X + Math.sin(lean) * 39, Y - Math.cos(lean) * 39];
    if (b.piece) {
      spun(deadPoleArt, X, Y, lean, 1, 1);
      const [x0, y0] = [WIRES[1][0] - M, WIRES[1][1] + oy],
        [x1, y1] = [WIRES[3][0] - M, WIRES[3][1] + oy],
        k = smooth(...FIXES.strung, f),
        sway = Math.sin(t * 1.7) * 4 * (1 - k);
      cable(x0, y0, tx, ty, 5 + 9 * (1 - k));
      cable(x1, y1, lerp(x1 - 74 + sway, tx, k), lerp(Y + 14, ty, k), lerp(-16, 5, k));
      if (k < 0.05) {
        const ex = tx + 9 + Math.sin(t * 2.3) * 4,
          ey = ty + 19;
        cable(tx, ty, ex, ey, 2);
        if (f < 0)
          stream(
            t,
            7,
            0.9,
            (r, i) =>
              gleam(
                ex + (cell(i, 881) - 0.5) * 14 * r,
                ey + r * r * 24,
                pack([255, 226, 150]),
                15 * (1 - r),
              ),
            880,
          );
      } // The loose end of the wire.
    }
    const [cx_, cy_] = [X + Math.sin(lean) * 32 + 4, Y - Math.cos(lean) * (Y - top - 12)],
      glow = smooth(0, 0.25, a) * (1 - smooth(0.5, 2.2, a));
    if (glow > 0) {
      sheen(cx_, cy_, 34, 30, pack([170, 220, 255]), 13 * glow);
      sheen(cx_, cy_, 9, 9, pack([255, 250, 230]), 16 * glow);
    } // A single flash that rises and fades.
    if (a < 1.6)
      for (let i = 0; i < 34; i++) {
        const u = cx_ + (cell(i, 883) - 0.5) * 70 * a,
          v = cy_ - (cell(i, 884) * 34 - 8) * a + 30 * a * a;
        gleam(Math.round(u), Math.round(v), pack([255, 220, 130]), 16 * (1 - a / 1.6));
      }
    if (f < FIXES.upright[1])
      stream(
        t,
        7,
        2.6,
        (r, i) =>
          puff(
            cx_ + (cell(i, 886) - 0.5) * 6 + r * 10,
            cy_ - 3 - r * 30,
            2 + r * 6,
            2 + r * 5,
            ink(K.GREY, 3),
            9 * (1 - r) * smooth(0.3, 1.4, a),
          ),
        885,
      );
    if (f >= 0) {
      const k = smooth(0, FIXES.rises, f) * (1 - smooth(FIXES.sinks, FIXES.over - 0.2, f)),
        [u, v] = UPTHERE;
      if (k > 0)
        bucketUp(
          X + u,
          lerp(Y + 30, top + v + 12, k),
          [X + 50, Y + 20],
          t,
          f > FIXES.rises && f < FIXES.light,
        );
    }
  });
});
// Things that overload the transformer: the time when it happens, or false, and the crew's comment.
const OVERDRAWN = [
  { when: () => !DELIVERY.hot && DELIVERY.at + PLUGGED, found: 'FOUND IT. ONE GUY. ONE GPU.' },
  {
    when: () => GREENERY.kind === 'war' && GREENERY.at + BLOWN,
    found: 'FOUND IT. 40,000 TINY LIGHTS.',
  },
];
const overdraws = (t) =>
  OVERDRAWN.find((o) => {
    const at = o.when();
    if (at === false || t < at || t > at + 1 || o.last === at) return false;
    o.last = at;
    return true;
  });
// Sometimes when the street is flooded.
function stormsOut(t, X) {
  const b = BLACKOUT;
  if (
    !(raining(t) && DRIZZLE.pours && WEATHER.storm > 0.6) ||
    showtime() ||
    !onScreen(X, -10) ||
    DEAL.walk ||
    playing(DEAL) ||
    !firstIn(b, 'storm', DRIZZLE.began)
  )
    return;
  if (Math.random() < 0.6) acting(alleySide(2), () => strikes('storm'), PART.file);
}
function strikes(kind, pole = 2, truck = false) {
  // truck: the crew's own truck was clicked, so they already know.
  const name = 'pole' + pole;
  Object.assign(BLACKOUT, { pole, at: clock, stay: Infinity, kind, up: 0 });
  if (!crewDrives())
    summon(
      CREWTRUCK,
      () => play([['citylight', 'CITY LIGHT. WE TAKE THE ALLEY.', 0.4]]),
      alleySide(),
    );
  const crew = truck ? [['citylight', 'ON OUR WAY.', 0.9]] : [];
  play(
    kind === 'plug'
      ? [[name, 'BZZZZT. POP!']]
      : kind === 'storm'
        ? [
            [name, 'CREEEEAK. SNAP.'],
            ['picnic', 'THERE GOES THE POWER.', 1.8],
            ['kory', 'SINGLE POINT OF FAILURE. IT WAS A STICK.', 4],
          ]
        : [
            [name, 'BZZZZT. POP!'],
            ...crew,
            ...nextLine(
              [
                [
                  ['kory', 'I DID NOT SAVE THE CHECKPOINT.', 1.8],
                  ['picnic', 'WAS THAT YOU AGAIN?', 4.2],
                ],
                [
                  ['picnic', 'THE TRANSFORMER BLEW UP.', 1.8],
                  ['kory', 'THE OTHER KIND.', 4],
                ],
              ],
              'blown',
            ),
          ],
  );
  hold(9);
}
function comesUp(t) {
  const b = BLACKOUT,
    { kind } = b;
  b.up = t + 0.6;
  b.stay = b.up + FIXES.over - b.at;
  const at = (s) => 0.6 + s;
  play([
    [
      'lineman0',
      kind === 'storm'
        ? 'FOUND IT. THE POLE IS HORIZONTAL.'
        : kind === 'plug'
          ? b.found
          : nextLine(['FOUND IT. A SQUIRREL.', 'ATTENTION IS ALL IT NEEDED.'], 'found'),
      at(1.5),
    ],
    [
      'lineman1',
      nextLine(
        [
          'DID THEY TRY TURNING IT OFF AND ON?',
          'WHO LABELED THIS WIRE? "MISC"?',
          'I LOVE WORKING IN THE CLOUD.',
        ],
        'wires',
      ),
      at(3.6),
    ],
    ['lineman0', 'CLEAR! HIT IT!', at(FIXES.light - 0.8)],
    ['kory', 'RESUMING FROM EPOCH ZERO.', at(FIXES.light + 1.6)],
  ]);
  hold(FIXES.over + 0.6);
}
gag(['pole', 'citylight'], {
  colour: 'orange',
  title: 'SINGLE POINT OF FAILURE',
  about:
    'The power goes out on the whole street, until the crew from City Light fixes it from the alley.',
  kinds: {
    boom: [
      'THE OTHER KIND OF TRANSFORMER',
      'The transformer on the pole blew up.',
      `${TAP} ANY POWER POLE.`,
    ],
    storm: [
      'OVERHEAD LINES',
      'The big storm took a whole pole down.',
      'BIG STORMS AND OLD POLES DO NOT MIX.',
    ],
  },
  kind: () => (BLACKOUT.kind === 'plug' ? null : BLACKOUT.kind), // These are already in the book (OVERDRAWN).

  where: ({ n }) => alleySide(whichPole(n)),
  rides: [BUCKETTRUCK, CREWTRUCK],
  cast: ['lineman0', 'lineman1'],
  hint: `THOSE POWER POLES ARE HUMMING. ${TAP} ONE.`,
  on: BLACKOUT,
  during: ({ n }) => say(n !== 'citylight' ? 'BZZT.' : 'ON OUR WAY.', n),
  busy: 'BZZZ.',
  when: ({ n }) => !(atHouse(whichPole(n)) && (DEAL.walk || playing(DEAL))),
  otherwise: 'BZZZ.',
  start: ({ n }) => strikes('boom', whichPole(n), n === 'citylight'),
});
clicks({
  lineman: lines(
    '60,000 VOLTS. ONE SANDWICH.',
    'WE KEEP THE LIGHTS ON. LITERALLY.',
    'NICE VIEW FROM THE ALLEY.',
  ),
});
/* The new house needs power too. The crew appears beside it, and a wire leads to it while it stands. */
const PLUGSIN = { x: 279, top: 180, wall: [253, 168] };
onto('trees', (t, M) => {
  const s = DEAL;
  if (!s.T || !playing(s, t)) return;
  const { T } = s,
    from = T.power - 5.2,
    a = t - s.at - from,
    falls = t - s.at - T.hits2[0],
    k = smooth(0, 2.4, a) * (1 - smooth(8, 10.6, a));
  if (a < 0 || falls > 0.5) return;
  groundedAt(DEADPOLE.foot + 8 + oy, () => {
    const q = smooth(3, 5, a) * (1 - smooth(0, 0.5, falls)),
      x = PLUGSIN.x + 9 - M,
      y = 168 + oy,
      [u, v] = PLUGSIN.wall;
    if (q > 0) cable(x, y, lerp(x, u - M, q), lerp(y + 24, v + oy, q), 4);
    if (k > 0)
      bucketUp(
        PLUGSIN.x - M,
        lerp(DEADPOLE.foot + 34, PLUGSIN.top, k) + oy,
        [PLUGSIN.x + 30 - M, DEADPOLE.foot + 26 + oy],
        t,
        a > 2.4 && a < 7,
      );
  });
  if (a > 5.2 && firstIn(s, 'plugged')) {
    say(
      nextLine(['ONE BLACK BOX, PLUGGED IN.', 'IT DRAWS MORE THAN THE BLOCK.'], 'plugged'),
      'lineman0',
    );
  }
});
sighting('hookup', {
  minor: true,
  title: 'PLUG AND PRAY',
  about: 'City Light connects the new house to the grid.',
  clue: 'THREE STORIES NEED A LOT OF POWER. WATCH THE ALLEY.',
  on: () =>
    DEAL.T &&
    playing(DEAL) &&
    Math.abs(clock - DEAL.at - DEAL.T.power - 0.5) < 1.5 &&
    onScreen(PLUGSIN.x - lookingAt().M, -10),
});
