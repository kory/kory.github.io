/* ---------- a car that hasn't moved for 72 hours. A parking officer leaves a ticket, and then a tow truck takes the car away. Sometimes it is the pink truck with toes on its roof, which is now in a museum. All are drawn from photos ---------- */
const CITED = stops(12),
  HOOKING = stops(9),
  TOWJOB = {
    car: null,
    at: -99,
    plan: null,
    ticket: Infinity,
    hooked: Infinity,
    stands: null,
    owner: null,
    toes: false,
    caller: null,
  },
  STEPSBY = 62,
  BEHINDTRUCK = 7;
// The officer's three-wheeler, hardly three metres long: a tall white cab, a black frame that slopes down to the nose, a box at the back, and an amber light on the roof.
const meterMaidArt = drawing(56, 38, 5, 34, (p) => {
  p.poly(
    [
      [2, -5],
      [2, -10],
      [12, -27],
      [30, -27],
      [30, -4],
      [6, -4],
    ],
    K.SNOW,
    (x, y) => 6.4 + (y + 12) * -0.02,
  );
  p.box(29, -16, 45, -5, K.SNOW, 6);
  p.box(29, -16, 45, -15, K.SNOW, 7);
  p.poly(
    [
      [31, -16],
      [33, -18],
      [42, -18],
      [44, -16],
    ],
    K.SNOW,
    6.6,
  ); // cab, box, and the lid on it
  p.box(10, -29, 31, -27, K.SNOW, 7);
  p.box(10, -27, 31, -26, K.INK, 2);
  p.box(23, -31, 28, -29, K.GLOW, 6); // the roof sticks out, and the lamp
  p.box(14, -25, 23, -16, K.INK, 2.4);
  p.line(15, -18, 19, -24, K.DENIM, 5);
  p.box(25, -25, 29, -17, K.INK, 2.4);
  p.poly(
    [
      [9, -21],
      [12, -25],
      [12, -16],
      [6, -16],
    ],
    K.INK,
    2.4,
  ); // windows
  p.line(11, -27, 1, -10, K.INK, 1);
  p.line(12, -27, 2, -10, K.INK, 1);
  p.line(13, -26, 13, -4, K.INK, 1);
  p.box(-2, -10, 3, -6, K.INK, 1.4);
  p.box(3, -4, 45, -3, K.INK, 2);
  p.put(-1, -9, K.GLOW, 7); // the black frame, and the bumper
  p.box(7, -11, 10, -8, K.DENIM, 4);
  p.put(8, -10, K.SNOW, 7);
  letters('PARKING', 15, -13, (x, y) => p.put(x, y, K.INK, 2));
  p.box(44, -10, 45, -8, K.RED, 5);
  p.ell(6, -3, 3, 3, K.INK, 1.4);
  p.ell(6, -3, 1.4, 1.4, K.GREY, 5);
  p.ell(37, -4, 5.4, 4.6, K.SNOW, 3.4);
  p.ell(37, -3.6, 4.2, 4, K.INK, 1.4);
  p.ell(37, -3.6, 2.4, 2.2, K.GREY, 6);
});
// The usual tow truck: white with a red stripe, a boom over a low bed, and a bar with amber lights.
const towTruckArt = drawing(100, 50, 6, 46, (p) => {
  p.poly(
    [
      [1, -6],
      [1, -18],
      [4, -20],
      [17, -22],
      [24, -35],
      [27, -36],
      [42, -36],
      [44, -34],
      [44, -6],
    ],
    K.SNOW,
    (x, y) => (y < -34 ? 7 : 6 + (y + 16) * -0.04),
  );
  p.box(44, -20, 84, -6, K.SNOW, 5.4);
  p.box(44, -21, 84, -20, K.GREY, 6);
  p.box(1, -11, 84, -9, K.RED, 5);
  p.box(0, -6, 84, -4, K.INK, 2);
  p.poly(
    [
      [19, -22],
      [25, -33],
      [30, -33],
      [30, -22],
    ],
    K.INK,
    2.4,
  );
  p.box(32, -33, 41, -22, K.INK, 2.4);
  p.line(22, -24, 26, -31, K.DENIM, 5);
  p.box(31, -35, 32, -7, K.GREY, 5);
  p.box(34, -20, 38, -19, K.INK, 3);
  p.box(-1, -10, 4, -5, K.GREY, 4);
  p.box(0, -18, 4, -14, K.GLOW, 7);
  p.box(82, -16, 84, -12, K.RED, 5);
  p.box(27, -39, 40, -36, K.GLOW, 5);
  p.box(32, -39, 35, -36, K.INK, 2);
  letters('TOWING', 53, -19, (x, y) => p.put(x, y, K.INK, 1));
  p.box(46, -25, 54, -21, K.GREY, 4);
  p.box(47, -24, 53, -23, K.GREY, 2);
  p.line(56, -22, 84, -35, K.INK, 3, 2);
  p.line(66, -22, 73, -29, K.GREY, 4);
  p.ell(84, -35, 2, 2, K.GREY, 6);
  for (const x of [15, 68]) {
    p.ell(x, -6, 7.6, 7, K.INK, 2);
    p.ell(x, -5.4, 6, 5.6, K.INK, 1.2);
    p.ell(x, -5.4, 3, 3, K.GREY, 6);
    p.ell(x, -5.4, 1.2, 1.2, K.INK, 2);
  }
});
// The pink Toe Truck, which has the shape of a large foot on wheels.
const toeTruckArt = drawing(108, 78, 6, 74, (p) => {
  const pink = (x, y) => 5.6 - (y + 30) * 0.05 - (x > 40 && y > -20 ? 0.4 : 0);
  p.poly(
    [
      [1, -6],
      [0, -18],
      [4, -33],
      [8, -44],
      [16, -50],
      [30, -48],
      [42, -38],
      [47, -20],
      [84, -19],
      [84, -6],
    ],
    K.PINK,
    pink,
  );
  p.box(0, -6, 84, -4, K.INK, 2);
  p.box(-2, -9, 6, -5, K.GREY, 5);
  const toe = (x, y, rx, ry) => {
    p.ell(x, y, rx, ry, K.PINK, 5.6);
    p.ell(x - 0.5, y - ry * 0.45, rx * 0.55, ry * 0.36, K.SNOW, 6);
  }; // The big toe is at the front, with painted nails.
  p.ell(20, -50, 15, 6, K.PINK, 5.2);
  toe(11, -58, 7.4, 9);
  toe(21, -55, 4.4, 6);
  toe(28, -53, 4, 5.4);
  toe(34.5, -50, 3.6, 4.8);
  toe(40, -46, 3.2, 4.2);
  p.poly(
    [
      [5, -32],
      [20, -33],
      [20, -21],
      [2, -21],
    ],
    K.INK,
    2,
  );
  p.poly(
    [
      [23, -33],
      [36, -33],
      [42, -21],
      [23, -21],
    ],
    K.INK,
    2,
  );
  p.line(6, -24, 11, -31, K.DENIM, 5);
  p.line(27, -23, 32, -31, K.DENIM, 5);
  const black = (x, y) => p.put(x, y, K.INK, 1);
  letters("LINCOLN'S", 7, -19, black);
  letters('TOE TRUCK', 47, -17, black);
  p.ell(2, -14, 1.8, 1.8, K.GLOW, 7);
  p.box(82, -17, 84, -12, K.RED, 5);
  p.line(62, -19, 84, -36, K.INK, 3, 2);
  p.line(70, -19, 76, -30, K.GREY, 4);
  p.ell(84, -36, 2, 2, K.GREY, 6);
  p.box(56, -22, 62, -19, K.GREY, 4);
  p.box(48, -25, 54, -22, K.GLOW, 5);
  p.box(48, -22, 54, -20, K.INK, 2); // the boom, and the amber lamp
  for (const x of [17, 68]) {
    p.ell(x, -6, 8, 7.4, K.PINK, 3);
    p.ell(x, -5.4, 6, 5.6, K.INK, 1.4);
    p.ell(x, -5.4, 3, 3, K.SNOW, 6);
    p.ell(x, -5.4, 1.4, 1.4, K.GREY, 4);
  }
});
const amber = (x, y) => {
  const n = 0.6 + 0.4 * Math.sin(clock * 5);
  sheen(x, y, 13, 9, pack([255, 176, 50]), 8 * n);
  if (NIGHT.lamps) light(x, y, 60, [1, 0.68, 0.2], 0.6 * n * NIGHT.lamps, y + 40);
}; // It fades in and out and never flashes.
const cites = driveBy('parking', 30),
  hauls = driveBy('towtruck', 34);
const METERMAID = {
  wait: 11,
  speed: 56,
  body: 46,
  doors: [[13, 29]],
  draw(x, y, bump, L) {
    cites(meterMaidArt, x, y, bump, L);
    if (playing(CITED)) amber(x + 25, y - 30);
  },
};
drives(METERMAID);
// The car on the hook. It hangs by the end nearer to the truck and swings out from the kerb behind it.
const TOWTRUCK = {
  wait: 14,
  speed: 56,
  body: 85,
  long: 190,
  draw(x, y, bump, L) {
    hauls(TOWJOB.toes ? toeTruckArt : towTruckArt, x, y, bump, L);
    amber(...(TOWJOB.toes ? [x + 51, y - 24] : [x + 33, y - 38]));
    const j = TOWJOB,
      c = j.car;
    if (!c || j.stands === null) return; // The truck hasn't arrived yet.
    const s = stoodFor(HOOKING),
      tail = x + 85;
    if (clock < HOOKING.at || s < 0.8) return;
    if (j.hooked === Infinity) {
      j.hooked = clock;
      const i = FLEET.indexOf(c);
      if (i >= 0) FLEET.splice(i, 1);
    }
    const X = tail + BEHINDTRUCK,
      flip = c.turned !== ONROAD.turned,
      away = Math.abs(j.stands - (x + L)),
      Y = Math.round(lerp(c.y + oy, y, smooth(3, 50, away))),
      lift = smooth(1.4, 3.4, s) * 0.1,
      pivot = X + c.w - 13,
      from = (flip ? X + c.w - 1 : X) - pivot;
    const ax = pivot + Math.cos(lift) * from,
      ay = Y + Math.sin(lift) * from,
      near = Y - 7 - Math.sin(lift) * (c.w - 13);
    throwShade(c.art, flip ? X + c.w - 1 : X, Y - 1, flip ? -1 : 1, L);
    groundedAt(Y, () => {
      spun(c.art, ax, ay + (away > 4 ? bump : 0), lift, flip ? -1 : 1, 1, parkedInks());
    });
    streak(tail - 1, y - 35, X + 7, near - 2, ink(K.INK, 2));
    streak(tail - 4, y - 6, X + 9, near + 4, ink(K.GREY, 4));
    streak(tail - 4, y - 5, X + 9, near + 5, ink(K.INK, 2));
    zone('towed', X, Y - 24, X + c.w, Y);
  },
};
// The ticket under the wiper.
onto('road', (t, L) => {
  const { car: c, ticket, hooked } = TOWJOB;
  if (!c || t < ticket || hooked < t) return;
  const x = c.x + Math.round(c.w * (c.turned ? 0.64 : 0.29)) - L,
    y = c.y + oy - Math.round(c.h * 0.78);
  groundedAt(c.y + 1 + oy, () => {
    fill(x, x + 5, y, y + 3, ink(K.GOLD, 7));
    fill(x, x + 5, y + 1, y + 2, ink(K.INK, 2));
  });
});
const WARDEN = { ...OFFICER, skin: K.SKINB, lead: 1 }, // Parking enforcement is part of the police here.
  badged = (X, Y, d) => {
    put(X + d, Y - 14, ink(K.GOLD, 7));
    put(X + d, Y - 19, ink(K.GOLD, 7));
    fill(X - 2, X + 3, Y - 10, Y - 9, ink(K.INK, 1));
    put(X + d, Y - 10, ink(K.GREY, 6));
  },
  pad = drawing(5, 6, 2, 4, (p) => {
    p.box(-1, -3, 2, 1, K.INK, 2);
    p.put(0, -2, K.TEAL, 7);
  });
// Chooses a parked car that is clearly visible. The officer stops behind it, or otherwise just ahead of it. side: on which side of the car that is. The truck stops ahead of the car, and may be partly outside the picture.
const mostlySeen = (c) => {
  const l = c.x - lookingAt().M;
  return Math.min(l + c.w, W) - Math.max(l, 0) >= c.w * 0.75;
};
function overdue(wanted) {
  // wanted: the car that somebody has reported.
  const { M } = lookingAt(),
    body = bodyOf(METERMAID),
    ok = [];
  for (const c of FLEET.includes(wanted) ? [wanted] : FLEET) {
    if (c === MOVER.car) continue; // The car is moving into its spot or out of it.
    const l = c.x - M,
      r = l + c.w;
    if (!mostlySeen(c)) continue;
    const spots = [
        [c.x + c.w + 16, 1],
        [c.x - 16 - body, -1],
      ]
        .filter(([at]) => reachable(at))
        .sort(([, a]) => (a === (ONROAD.turned ? -1 : 1) ? -1 : 1)),
      ways = [...(l > 50 ? [false] : []), ...(W - r > 50 ? [true] : [])];
    if (spots.length && ways.length)
      ok.push({
        c,
        at: spots[0][0],
        side: spots[0][1],
        turned: ways[(Math.random() * ways.length) | 0],
      });
  }
  return ok[(Math.random() * ok.length) | 0];
}
const EXCUSED = [
  ['IT IS A CLASSIC!', 'IT IS A CLASSIC CASE.'],
  ['I WAS GOING TO MOVE IT!', 'IT SAYS THAT ON ALL OF THEM.'],
  ['IT WAS ONLY 71 HOURS!', 'ROUNDED UP. INT8.'],
];
function writesUp(wanted = null, caller = null) {
  const pick = overdue(wanted);
  if (!pick) return false;
  const { c, at, side, turned } = pick,
    { M } = lookingAt(),
    wait = pullUp(CITED, at);
  if (wait === null) return false;
  const still = wait + BRAKE,
    out = ONROAD.turned === side < 0 ? -5 : bodyOf(METERMAID) + 5,
    spot = [side > 0 ? c.x + c.w + 6 : c.x - 6, 325],
    way = route([[at + fromNose(18), 338], [at + fromNose(out), 338], spot]),
    facing_ = -side;
  const plan = errand(
      [
        { way, speed: 30, doing: 'out' },
        { at: spot, d: facing_, secs: 4.6, doing: 'writes' },
        { at: spot, d: facing_, secs: 1.2, doing: 'sticks' },
        { way, from: 1, to: 0, speed: 34, doing: 'back' },
      ],
      true,
    ),
    t = getsOut(TOWJOB, CITED, clock + still, plan, {
      car: c,
      hooked: Infinity,
      owner: null,
      stands: null,
      caller,
    });
  TOWJOB.ticket = clock + t('sticks') + 0.5;
  play([
    [
      'parking',
      caller === null ? 'THAT ONE HAS NOT MOVED IN 72 HOURS.' : 'SOMEBODY CALLED ABOUT THIS ONE.',
      wait + 0.2,
    ],
    ['warden', 'NO GRADIENT UPDATES SINCE MONDAY.', t('writes') + 0.4],
    ['warden', 'FLAGGED AS STALE.', t('sticks') + 0.3],
    ['kory', 'THE CITY HAS A GARBAGE COLLECTOR.', t('back') + 0.8],
  ]);
  TOWJOB.toes = Math.random() < 1 / 6;
  summon(TOWTRUCK, hooksUp, ['road', 'farwalk'], turned);
  return true;
}
const ownerOf = (c, caller) => doorsBy(c.x + c.w / 2).find((i) => i !== caller);
function hooksUp() {
  const j = TOWJOB,
    c = j.car,
    { M } = lookingAt(),
    at = ONROAD.turned ? c.x + c.w + BEHINDTRUCK : c.x - BEHINDTRUCK - 85,
    wait = FLEET.includes(c) ? pullUp(HOOKING, at) : null;
  if (wait === null) {
    j.car = null;
    return;
  } // Another gag was faster.
  j.stands = at;
  const still = wait + BRAKE,
    door = ownerOf(c, j.caller),
    d = DOORS[door],
    way = wayTo(doorstep(door), [c.x + c.w * 0.5, 307]),
    [cry, back] = nextLine(EXCUSED, 'excused'),
    leaves = still + 4.4;
  leavesAt(HOOKING, clock + still + 4.6);
  const comes = clock + leaves - way.long / STEPSBY + 0.6,
    plan = errand([
      { way, speed: STEPSBY, doing: 'runs' },
      {
        at: way.at(1) && [way.at(1).x, way.at(1).y],
        d: ONROAD.turned ? 1 : -1,
        secs: 5,
        doing: 'shouts',
      },
      { way, from: 1, to: 0, speed: 24, doing: 'home' },
    ]);
  j.owner = {
    at: Math.max(clock + 0.2, comes),
    plan,
    door,
    who: { ...HOMES[door % HOMES.length], h: 22, bold: 1 },
  };
  const runs = j.owner.at - clock + way.long / STEPSBY;
  play([
    [
      'towtruck',
      j.toes ? 'THIS LITTLE PIGGY GETS TOWED.' : 'ORPHANED PROCESS. I WILL TAKE IT FROM HERE.',
      wait + 0.3,
    ],
    ['towed', 'BEEP! BEEP! BEEP!', still + 2],
    ['carowner', 'HEY! THAT IS MY CAR!', Math.max(0.6, runs - 1)],
    ['carowner', cry, runs + 1.4],
    ['towtruck', back, runs + 3.4],
    [
      'kory',
      nextLine(
        ['MEMORY FREED.', 'EVICTED FROM THE CACHE.', 'HE SHOULD HAVE SET A KEEPALIVE.'],
        'freed',
      ),
      runs + 5.6,
    ],
    ...(j.caller === null
      ? []
      : [
          [
            'door' + j.caller,
            nextLine(
              ['NO IDEA WHO CALLED. TERRIBLE.', 'OH NO. ANYWAY, I HAVE GUESTS COMING.'],
              'innocent',
            ),
            runs + 8,
          ],
        ]),
  ]);
}
afoot((t) => {
  const j = TOWJOB,
    all = [],
    o = j.plan?.now(t - j.at);
  if (o) {
    const working = o.doing === 'writes' || o.doing === 'sticks';
    all.push({
      ...o,
      who: WARDEN,
      name: 'warden',
      then: !working
        ? badged
        : (X, Y, d, L, [x, y]) => {
            badged(X, Y, d);
            blit(pad, x + d, y + ((t * 3) & 1 && o.doing === 'writes' ? 1 : 0));
          },
    });
  }
  const w = j.owner,
    q = w?.plan.now(t - w.at);
  if (!q) return all;
  all.push({
    ...q,
    who: w.who,
    door: w.door,
    name: 'carowner',
    hop: q.doing === 'shouts' && q.since < 3 ? Math.abs(Math.sin(t * 8)) * 3 : 0,
  });
  return all;
});
// Sometimes this happens by itself: a neighbour comes to the door and reports the car. It is never the owner. If only one door is visible, the car belongs to the next house (ownerOf).
const REPORTS = [
  [
    'HELLO, PARKING? THAT CAR HAS BEEN HERE FOR 72 HOURS.',
    'NO, I AM NOT COUNTING. I HAVE A SPREADSHEET.',
  ],
  ['HI, IT IS ME AGAIN. YES, ABOUT A CAR.', 'IT IS IN MY SPOT. THE PUBLIC ONE.'],
  ['I WOULD LIKE TO REPORT A MEMORY LEAK.', 'IT IS BLUE? OR GREEN. IT HAS WHEELS.'],
];
function callsItIn() {
  const c = shuffled(FLEET.filter((c) => c !== MOVER.car && mostlySeen(c)))[0],
    owner = c && doorsBy(c.x + c.w / 2)[0],
    near = c ? doorsBy(c.x + c.w / 2, doorsInView()) : [],
    door = near.find((i) => i !== owner) ?? near[0];
  if (door === undefined || !answer(door, true)) return;
  const [calls, adds] = nextLine(REPORTS, 'reports');
  say(calls, 'door' + door, 0.8);
  say(adds, 'door' + door, 3.6);
  summon(METERMAID, () => writesUp(c, door), ['road', 'farwalk']);
}
surprise(callsItIn);
const TICKETED = [
  'IT IS NOT PERSONAL. IT IS A CRON JOB.',
  'I CHALK TIRES. I AM THE ORIGINAL CHECKPOINT.',
  'THREE WHEELS. ONE JOB.',
];
gag('parking', {
  colour: 'teal',
  title: 'GARBAGE COLLECTED',
  about: 'A car stood there for more than 72 hours. It got a ticket, and then it got towed.',
  kinds: {
    plain: ['TERMINATED', 'By an ordinary tow truck.'],
    toes: [
      'THE TOE TRUCK',
      'By the pink one with the toes, out of retirement for a day.',
      'KEEP CALLING PARKING. SOMETIMES THEY SEND AN OLD FRIEND.',
    ],
  },
  kind: () => (TOWJOB.owner ? (TOWJOB.toes ? 'toes' : 'plain') : null),
  where: ['road', 'farwalk'],
  rides: HOOKING,
  cast: ['warden', 'towed', 'carowner', 'towtruck'],
  hint: 'THAT CAR HAS NOT MOVED IN 72 HOURS. SOMEBODY SHOULD TELL PARKING.',
  hinted: { passing: true },
  hello: 'LET ME CHECK MY LOGS.',
  on: [
    CITED,
    METERMAID,
    TOWTRUCK,
    () => TOWJOB.owner && clock < TOWJOB.owner.at + TOWJOB.owner.plan.secs,
  ],
  during: TICKETED,
  busy: TICKETED,
  cannot: 'EVERYBODY HERE HAS MOVED. FOR ONCE.',
  start: () => writesUp(),
});
clicks({
  warden: lines(...TICKETED),
  towtruck: ({ n }) =>
    takeTurns(
      n,
      TOWJOB.toes
        ? ['YES, IT IS A FOOT.', 'I BRAKE FOR PEDICURES.', 'NEED A TOE?']
        : [
            'NOTHING PERSONAL. FIRST IN, FIRST OUT.',
            'THE FEE DOUBLES AT MIDNIGHT. EXPONENTIAL BACKOFF.',
          ],
      0,
      n + TOWJOB.toes,
    ),
  towed: lines('BEEP!', 'I WAS HAPPY THERE.'),
  carowner: lines('I ONLY WENT IN FOR THREE DAYS!', 'WHERE DO THEY TAKE THEM?'),
});
