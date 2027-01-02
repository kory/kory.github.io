/* ---------- the mail carrier comes every day, either on foot along one of the sidewalks or in the truck. It is always the same person, so he never appears twice. Every dog knows him ---------- */
// The route on foot. side: 0 across the street, where he goes from door to door, or 1 on ours. d: the direction. way, s: his path and how far he has walked. todo: the doors he still has to visit. drops: when he arrived at a door.
const MAIL = {
  on: false,
  out: Math.random() < 0.45,
  next: 8 + Math.random() * 30,
  side: 0,
  d: 1,
  way: null,
  s: 0,
  leg: '',
  todo: [],
  drops: -99,
  talks: -99,
  last: 0,
  told: false,
};
const MAILRUN = act(0, { kind: '', trip: NaN, way: null, side: 0, d: 1 }),
  MAILSTOP = stops(6.4),
  MAILROWS = [295, 370]; // He has his own row on each sidewalk, so nobody walks through him. Across the street it is the far edge, behind the fish stand.
// A large bag on the hip with a wide strap, a flap, a white emblem that resembles an eagle, and a letter sticking out.
const satchel = (p, { H, hip, sh }) => {
  const m = K.DENIM,
    wide = Math.round(H * 0.37),
    tall = Math.round(H * 0.34),
    x = Math.round(-H * 0.27),
    y = Math.round(hip - H * 0.13);
  for (const k of [0, 1])
    p.line(sh[0] + H * 0.06 + k, sh[1] - 1, x + wide - 3 + k, y, m, k ? 1 : 2.4);
  p.line(sh[0] - H * 0.05, sh[1], x + 1, y, m, 1);
  p.box(x + 2, y - 3, x + 5, y, K.SNOW, 7);
  p.box(x + 5, y - 2, x + 7, y, K.CREAM, 5);
  p.box(x, y, x + wide, y + tall - 1, m, 0);
  p.box(x + 1, y + tall - 1, x + wide - 1, y + tall, m, 0);
  const flap = Math.round(tall * 0.4);
  p.box(x + 1, y + 1, x + wide - 1, y + tall - 1, m, 3.4);
  p.box(x + 1, y, x + wide - 1, y + flap, m, 5.6);
  p.box(x + 1, y + flap, x + wide - 1, y + flap + 1, m, 1);
  const u = x + (wide >> 1),
    v = y + flap + 2,
    big = tall > 8;
  p.box(u - 2, v, u + 2, v + 1, K.SNOW, 7);
  if (big) (p.box(u - 3, v + 1, u, v + 2, K.SNOW, 7), p.put(u + 2, v, K.SNOW, 7));
};
const POSTIE = {
    h: 23,
    top: K.POSTAL,
    leg: K.INK,
    bare: 1,
    skin: K.SKINB,
    hair: K.BROWN,
    helmet: K.SNOW,
    wears: satchel,
    lead: 1,
    bold: 1,
  },
  POSTIES = [POSTIE, { ...POSTIE, h: 28 }],
  FLEEING = POSTIES.map((o) => ({ ...o, lead: 0, run: 1 })); // He wears shorts all year and never a raincoat.
const MAILDOGS = [
    { l: 13, tall: 0.5, c: K.HONEY, collar: K.RED },
    { l: 11, tall: 0.3, c: K.AUBURN, sock: K.SNOW, perk: 1 },
    { l: 15, tall: 0.52, c: K.CREAM, fluff: 1 },
    { l: 8, tall: 0.42, c: K.GREY, fluff: 1, perk: 1 },
    { l: 12, tall: 0.5, c: K.INK, sock: K.TAN, perk: 1 },
  ],
  DOGGAP = 14;
const POSTMARK = [
  '#.#..##..#...#..##..#.#',
  '#.#.#....##.##.#..#.#.#',
  '#.#..#...#.#.#.####.#.#',
  '#.#...#..#...#.#..#.#.#',
  '###.##...#...#.#..#.#.###',
]; // US MAIL
const mailTruck = portrait(68, 40, (p) => {
  // The truck has a sloping nose and a large flat side.
  const white = (x, y) => (y < -32 ? 7 : 6.3 - (y + 32) * 0.05);
  p.box(3, -8, 66, -4, K.INK, 1.4);
  p.poly(
    [
      [0, -7],
      [0, -14],
      [2, -17],
      [12, -20],
      [19, -32],
      [22, -34],
      [66, -34],
      [68, -32],
      [68, -7],
    ],
    K.SNOW,
    white,
  );
  p.line(22, -34, 66, -34, K.SNOW, 7);
  p.poly(
    [
      [13, -20],
      [19, -31],
      [21, -31],
      [21, -20],
    ],
    K.INK,
    3,
  );
  p.line(15, -22, 19, -29, K.GREY, 5);
  p.box(24, -30, 34, -19, K.INK, 2.4); // windshield, and the big door window
  p.box(26, -22, 32, -19, K.DENIM, 5);
  p.ell(28.6, -25, 2.2, 2.4, K.SKINB, 5.4);
  p.box(26, -28, 32, -26, K.DENIM, 4);
  p.box(24, -26, 27, -25, K.DENIM, 3);
  p.put(27, -25, K.INK, 1); // him, in his cap
  p.box(24, -19, 34, -18, K.GREY, 5);
  p.line(22, -32, 22, -9, K.GREY, 4);
  p.line(36, -32, 36, -9, K.GREY, 4);
  p.box(33, -15, 35, -14, K.INK, 2);
  p.box(1, -16, 68, -14, K.DENIM, 2.6);
  p.box(0, -13, 68, -12, K.RED, 4.4);
  p.poly(
    [
      [56, -31],
      [66, -31],
      [63, -25],
      [53, -25],
    ],
    K.DENIM,
    2.6,
  );
  p.line(54, -26, 61, -29, K.SNOW, 7);
  p.line(58, -29, 65, -30, K.SNOW, 7); // The stripes, and an emblem that resembles an eagle.
  p.box(10, -28, 12, -21, K.INK, 2);
  p.box(0, -12, 2, -10, K.GLOW, 7);
  p.box(67, -18, 68, -14, K.RED, 6);
  p.box(-1, -8, 5, -6, K.INK, 3);
  p.box(64, -8, 69, -6, K.INK, 3);
  const mark = logo(40, 25, (...dot) => p.put(...dot));
  pattern(POSTMARK).forEach(([u, v]) => mark(u, v - 23, K.DENIM, 2));
  tyres(p, [13, 53], -5, 5.4, null, [3, K.GREY, 5], [K.INK, 1.6]);
});
// The letters he loses while he runs.
const letters_ = (x, y, d) =>
  stream(clock, 9, 0.8, (q, i) => {
    const X = Math.round(x - d * (3 + q * 34)),
      Y = Math.round(y - arch(q) * (7 + cell(i, 861) * 9) + q * (11 + cell(i, 862) * 3)),
      m = ink(K.SNOW, 7);
    if ((clock * 5 + i) & 1) {
      fill(X, X + 4, Y, Y + 2, m);
      put(X + 1, Y, ink(K.GREY, 4));
    } else fill(X, X + 3, Y, Y + 1, m);
  });
const mailTruckIsOut = () => ONROAD.c === MAILTRUCK || sentFor(MAILTRUCK);
const TRUCKTALK = [
    'BUILT IN 1987. STILL IN PRODUCTION.',
    'NO AC. NO AIRBAGS. STILL SHIPS.',
    'LATENCY: 3 TO 5 BUSINESS DAYS.',
    'THE STEERING WHEEL IS ON THE WRONG SIDE. ON PURPOSE.',
  ],
  MAILTALK = [
    'YOU HAVE 1 NEW MESSAGE. ON PAPER.',
    'NEITHER SNOW NOR RAIN NOR RATE LIMITS.',
    'IT IS ALL COUPONS. IT IS ALWAYS COUPONS.',
    'I AM THE ORIGINAL PACKET DELIVERY.',
    'YOUR SPAM FILTER IS THE RECYCLING BIN.',
  ];

/* On foot. */
// leg: '' along the sidewalk, 'up' to a door, 'down' back from it.
const mailSpot = () => (MAIL.way ? strides(MAIL.way, MAIL.s, MAIL.leg === 'down') : null),
  mailBusy = (i) => occupied(i) || visited(i);
const mailOn = (x) => {
  // He continues to the next path, or leaves the street.
  const m = MAIL,
    [lo, hi] = streetEnds(),
    y = MAILROWS[m.side],
    o = DOORS[m.todo[0]];
  Object.assign(m, {
    s: 0,
    leg: '',
    way: route([
      [x, y],
      [o ? o.way(y - NARROW) : m.d > 0 ? hi + 34 : lo - 34, y],
    ]),
  });
};
afoot((t) => {
  const m = MAIL,
    r = MAILRUN,
    dt = tick(m, t),
    [lo, hi] = streetEnds();
  if (r.kind === 'foot' && playing(r, t)) {
    // Every dog chases him. They come from the nearer end of the street, and he runs to the other.
    const a = t - r.at,
      s = Math.max(0, a - 2) * 66,
      him = strides(r.way, s),
      row = MAILROWS[r.side],
      runs = a > 2,
      tall = POSTIES[r.side].h;
    return [
      {
        ...him,
        d: runs ? him.d : -r.d,
        p: runs
          ? pose(FLEEING[r.side], footing(s / stride(tall) / 1.5), person)
          : pose(POSTIES[r.side], -1, person),
        hop: runs ? 0 : Math.abs(Math.sin(a * 9)) * 2,
        name: 'mailman',
        tall,
        then(X, Y, d) {
          if (runs) letters_(X, Y - 14, d);
        },
      },
      ...MAILDOGS.map((o, k) => {
        const from = r.from - r.d * k * DOGGAP,
          ran = a * 112,
          x =
            r.d > 0
              ? Math.min(from + ran, him.x - 15 - k * DOGGAP)
              : Math.max(from - ran, him.x + 15 + k * DOGGAP);
        return {
          x,
          y: row + [0, 1.4, -0.8, 1, -1.4][k],
          d: r.d,
          p: pose(o, footing(Math.abs(x) / (o.l * 1.35) + k * 0.3 + (runs ? 0 : t)), dog),
          name: 'maildog' + k,
          tall: 12,
          hop: Math.abs(Math.sin(t * 9 + k * 2)) * 1.6,
        };
      }),
    ];
  }
  if (!m.on) {
    if (mailTruckIsOut()) m.next = Math.max(m.next, t + 15);
    const out = m.out && !mailTruckIsOut();
    m.out = false;
    if ((t < m.next && !out) || elsewhere(t) || playing(r, t)) return []; // out: he is already on the street when the page opens.
    Object.assign(m, {
      on: true,
      side: Math.random() < 0.5 ? 0 : 1,
      d: Math.random() < 0.5 ? -1 : 1,
      drops: -99,
      told: false,
    });
    m.todo = m.side ? [] : DOORS.map((_, i) => i).sort((a, b) => (DOORS[a].x - DOORS[b].x) * m.d);
    const from = out ? lerp(lo, hi, rnd(0.1, 0.9)) : m.d > 0 ? lo - 24 : hi + 24;
    m.todo = m.todo.filter((i) => (DOORS[i].x - from) * m.d > 12);
    mailOn(from);
  }
  const stands = t - m.talks < 3 || inLine('mailman'),
    drops = t - m.drops < 1.8,
    o = POSTIES[m.side];
  let step = 0;
  if (!stands && !drops) {
    const { x, y } = mailSpot(),
      busy = m.todo.length && mailBusy(m.todo[0]);
    if (busy && !m.leg) {
      m.todo.shift();
      mailOn(x);
    } else if (busy && m.leg === 'up') m.leg = 'down'; // Somebody else is at this door, so he skips it.
    const how = m.leg ? '' : heeds(t, x, y, m.d, m.side ? 20 : 30);
    step = how === 'wait' ? 0 : dt * (how ? 36 : 15);
    m.s += m.leg === 'down' ? -step : step;
    if (m.leg === 'down' && m.s <= 0) {
      const at = m.way.at(0).x;
      m.todo.shift();
      mailOn(at);
    } else if (m.leg !== 'down' && m.s >= m.way.long) {
      const door = DOORS[m.todo[0]];
      if (!door) {
        Object.assign(m, { on: false, way: null, next: t + rnd(45, 110) });
        return [];
      }
      if (!m.leg) {
        const at = m.way.at(1);
        Object.assign(m, {
          leg: 'up',
          s: 0,
          way: wayTo([at.x, at.y], [door.x + 5, door.foot + NARROW + 6]),
        });
      } else {
        m.s = m.way.long;
        m.leg = 'down';
        m.drops = t;
        if (!m.told && onScreen(x - lookingAt().M, -10) && !showtime()) {
          m.told = true;
          byThemselves([
            [
              'mailman',
              nextLine(
                [
                  'FINAL NOTICE. AGAIN.',
                  'IT IS FOR THE PEOPLE WHO MOVED OUT IN 2004.',
                  'RETURN TO SENDER? I NEVER RETURN ANYTHING.',
                ],
                'drops',
              ),
            ],
          ]);
        }
      }
    }
  }
  const { x, y, d } = mailSpot(),
    art = pose(o, step > 0 ? footing(m.s / stride(o.h)) : -1, person);
  return [
    {
      x,
      y,
      d: m.leg ? d : m.d,
      p: art,
      name: 'mailman',
      today: true,
      tall: o.h,
      then(X, Y, d) {
        // The next letter in his hand.
        if (m.leg === 'down' && !(t - m.drops < 1)) return;
        const [hx, hy] = art.hand,
          x0 = X + Math.round(d * hx) - (d > 0 ? 1 : 3),
          y0 = Y + Math.round(hy);
        fill(x0, x0 + 5, y0 - 3, y0, ink(K.SNOW, 7));
        fill(x0, x0 + 5, y0 - 1, y0, ink(K.GREY, 5));
      },
    },
  ];
});
// He also has mail for Kory. This is checked last, when it is known who is visible.
onto('air', () => {
  const m = MAIL,
    t = clock;
  if (!m.on || !m.side || m.told || !m.way) return;
  const { x } = mailSpot(),
    z = zoneOf('kory');
  if (visible(z) && Math.abs(middle(z) + lookingAt().N - x) < 2 && !showtime()) {
    m.told = true;
    m.drops = t;
    byThemselves(
      nextLine(
        [
          [
            ['mailman', '3 BILLS AND A PIZZA COUPON.'],
            ['kory', 'THE COUPON EXPIRED IN 2019.', 2.6],
            ['pup', 'WOOF! IT IS HIM! IT IS HIM!', 5.4],
          ],
          [
            ['mailman', 'YOU WERE PRE-APPROVED. AGAIN.'],
            ['kory', 'BY WHOM? I WAS NOT EVEN PRE-TRAINED.', 2.6],
            ['pup', 'WOOF! HE CAME BACK! HE ALWAYS COMES BACK!', 5.6],
          ],
        ],
        'mailbox',
      ).filter(([who]) => visible(zoneOf(who))),
    );
  }
});

/* In the truck. x and everything behind it lies to the right. */
const MAILTRUCK = {
  wait: 12,
  speed: 62,
  body: 68,
  pullsIn: 200,
  long: 170,
  get often() {
    return MAIL.on || playing(MAILRUN) ? 0 : 1;
  },
  draw(x, y, bump, L) {
    driveBy('mailtruck', 33, [68, -16])(mailTruck, x, y, bump, L);
    if (MAILRUN.kind !== 'truck' || MAILRUN.trip !== ONROAD.trip) return;
    const b = clock - MAILSTOP.at,
      away = b > MAILSTOP.stay - BRAKE,
      late =
        (W + 120) * (1 - smooth(0.2, 4.4, b)) + smooth(MAILSTOP.stay - 1, MAILSTOP.stay + 2, b) * 9;
    if (b < 0) return;
    MAILDOGS.forEach((o, k) => {
      const X = x + 80 + k * DOGGAP + late,
        Y = y + Math.round(pulledIn(clock)) + 2 + (k & 1) /* The dogs stay on the road. */,
        hop = Math.round(Math.abs(Math.sin(clock * 9 + k * 2)) * 1.6),
        p = pose(o, footing((clock * 70) / (o.l * 1.35) + k * 0.3), dog);
      if (X > W + 40) return;
      throwShade(p, X, Y, -1, L);
      zoneAt('maildog' + k, X, Y, 8, 13, 1);
      cast(p, X, Y - hop, -1);
    });
    if (away) letters_(x + 66, y - 18, -1);
  },
};
drives(MAILTRUCK);
const BYDOGS = ['OH NO.', 'THEY FOUND ME.'];
gag(['mailman', 'mailtruck'], {
  colour: 'blue',
  title: 'TAIL LATENCY',
  about: 'Every dog in the neighborhood goes after the mail.',
  kinds: {
    foot: ['FETCH', 'He was on foot.', `CATCH THE MAILMAN ON THE SIDEWALK. ${TAP} HIM TWICE.`],
    truck: [
      'PREFETCH',
      'He was in the truck. It did not help.',
      `CATCH THE MAIL TRUCK. ${TAP} IT.`,
    ],
  },
  kind: () => MAILRUN.kind,
  where: ({ n }) => (n === 'mailtruck' ? ['road'] : [MAIL.side ? 'nearwalk' : 'farwalk']),
  apart: true,
  clicks: ({ n }) => (n === 'mailtruck' ? 1 : 2),
  hint: `THE DOGS DO NOT TRUST THE MAILMAN. ${TAP} HIM TWICE.`,
  hinted: { passing: true },
  on: MAILRUN,
  during: BYDOGS,
  hello: 'OH NO.',
  always: () => {
    MAIL.talks = clock;
  },
  before: [MAILTALK],
  busy: ({ n }) => takeTurns(n, n === 'mailtruck' ? TRUCKTALK : MAILTALK),
  start({ n, z }) {
    const r = MAILRUN,
      { M } = lookingAt(),
      ends = streetEnds();
    if (n === 'mailtruck') {
      const park = parkAt(MAILSTOP, inView(ONROAD.turned ? W * 0.5 : W * 0.3));
      if (!park) return false;
      leavesAt(MAILSTOP, park.still + 3.8);
      const { wait } = park,
        to = ONROAD.turned ? W - (park.at - M) : park.at - M + 68;
      Object.assign(r, {
        at: clock,
        kind: 'truck',
        trip: ONROAD.trip,
        stay: wait + MAILSTOP.stay + (to + 100) / MAILTRUCK.speed,
      });
      play([
        [n, 'WAIT. DO YOU HEAR THAT?', wait + 0.3],
        ['maildog0', 'WOOF! WOOF! WOOF!', wait + 3.2],
        [n, 'NOT THE DOGS! ANYTHING BUT THE DOGS!', wait + 4.6],
        ['maildog2', 'WE JUST WANT TO TALK!', wait + 6.6],
        ['kory', 'TAIL LATENCY IS UP AGAIN.', wait + 9.4],
      ]);
      return;
    }
    const { x, y } = mailSpot(),
      d = x - M < W / 2 ? 1 : -1,
      side = MAIL.side,
      row = MAILROWS[side],
      out = [d > 0 ? ends[1] + 110 : ends[0] - 110, row],
      way = side ? route([[x, y], out]) : wayTo([x, y], out);
    Object.assign(r, {
      at: clock,
      kind: 'foot',
      side,
      d,
      way,
      from: d > 0 ? M - 24 : M + W + 24,
      stay: 2 + Math.min(way.long, (d > 0 ? M + W - x : x - M) + 130) / 66,
    });
    Object.assign(MAIL, { on: false, way: null, next: clock + r.stay + rnd(50, 110) });
    play([
      [n, 'NICE DOGGY. NICE... DOGGIES?'],
      ['maildog0', 'WOOF! WOOF! WOOF!', 1.6],
      [n, 'NOBODY SAID ANYTHING ABOUT DOGS!', 2.6],
      ['maildog2', 'WE JUST WANT TO TALK!', 4.6],
      ['kory', 'THIS IS WHY I USE EMAIL.', 7],
    ]);
  },
});
clicks({
  maildog: lines(
    'HE SMELLS LIKE OTHER DOGS.',
    'WE HAVE NEVER CAUGHT HIM. NOBODY KNOWS WHAT HAPPENS THEN.',
    'IT WORKS EVERY TIME. HE ALWAYS LEAVES.',
  ),
});
