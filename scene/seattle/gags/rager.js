/* ---------- when the little ones are in bed, a teenager comes out of the baseball house and looks at a phone. The parents are away. After three clicks there is a party ---------- */
const PARTYLIGHTS = fixture();
const TEEN = { h: 22, top: K.PLUM, leg: K.INK, skin: K.SKINB, hair: K.INK, slim: 0.9 },
  RAGER = act(60, { over: 0 }),
  RAID = stops(12),
  PHONE = pack([170, 215, 255]),
  DISCO = packed([255, 70, 170], [70, 220, 255], [190, 110, 255]),
  partyHouse = () => DOORS.findIndex((d) => d.x === 343);
const CROWD = Array.from({ length: 13 }, (_, i) => ({
  h: 19 + cell(i, 500) * 4,
  top: [K.RED, K.TEAL, K.GOLD, K.PINK, K.MOSS, K.SNOW, K.DENIM][i % 7],
  leg: i % 3 ? K.DENIM : K.INK,
  skin: [K.SKINA, K.SKINB, K.SKINC, K.SKIND, K.SKINE][i % 5],
  hair: [K.INK, K.BROWN, K.BLOND, K.AUBURN][i % 4],
  long: i & 1,
  x: 318 + ((i * 37) % 104),
  y: 253 + cell(i, 502) * 15,
  late: 1.6 + i * 0.55,
}));
function teenager(t, L) {
  const i = partyHouse(),
    on = NIGHT.on && !raining(t),
    at = Math.max(NIGHT.at, on ? DRIZZLE.at + DRIZZLE.stay : DRIZZLE.began),
    a = t - at,
    out = on ? clamp((a - 10) / 1.8) : TEEN.out ? 1 - clamp(a / 1.8) : 0;
  if (on && out === 1) TEEN.out = true;
  if (!on && out === 0) TEEN.out = false;
  if (!out) return;
  if (out < 1 && TEEN.door !== at) {
    TEEN.door = at;
    openUp(i);
  }
  if (out < 0.2) {
    throughDoor(i, pose(TEEN, footing(t * 0.9), person), 1 - out / 0.2, -1, L);
    return;
  }
  const x = lerp(347, 360, (out - 0.2) / 0.8) - L,
    y = 251 + oy,
    moving = out < 1,
    d = moving ? (on ? 1 : -1) : (t * 0.13) % 1 < 0.7 ? 1 : -1;
  named('teen', () => place(pose(TEEN, moving ? footing(t * 0.9) : -1, person), x, y, d, L));
  if (moving) return;
  const X = x + d * 4,
    Y = y - 12;
  dots(
    X,
    Y,
    [
      [0, 0],
      [0, 1],
    ],
    PHONE,
  );
  halo(X, Y, 5, 5, PHONE, 6, y + 1);
}
// While the teenager is outside, nobody else is home: nobody answers the door or appears at the windows.
const NOTHOME = [
  'NOBODY IS HOME. I AM JUST A BACKGROUND PROCESS.',
  'I AM IN CHARGE. WHERE DO WE KEEP FORKS?',
  '404. PARENTS NOT FOUND.',
  'THEY WILL BE BACK. PROBABLY. I GIVE IT 80 PERCENT.',
];
Object.assign(DOORS[partyHouse()], {
  empty: () => TEEN.out,
  noAnswer(silent) {
    if (!silent && !playing(RAGER)) say(nextLine(NOTHOME), 'teen', 0.8);
  },
});
const atTheParty = ([x0, y0, x1, y1]) => x0 > 300 && x1 < 400 && y0 > 217 && y1 < 246; // All windows of the brick house, on both sides of the door. The blue building next to it is only the garage.
const isOver = (at) => {
  RAGER.over = at;
  RAGER.stay = Math.min(RAGER.stay, at - RAGER.at + 10);
}; // By then the last guest has left.
const partying = (t) =>
  playing(RAGER, t)
    ? smooth(1.5, 3.5, t - RAGER.at) * (RAGER.over ? 1 - smooth(0, 1.6, t - RAGER.over) : 1)
    : 0;
function rager(t, L) {
  if (!playing(RAGER, t)) return;
  const a = t - RAGER.at,
    on = partying(t),
    { over } = RAGER;
  if (a > 17 && !over && firstIn(RAGER, 'police')) summon(COPS, breaksItUp);
  if ((a > 50 || !NIGHT.on || raining(t)) && !over) isOver(t);
  // Three colours take turns slowly in every window and on the lawn.
  PARTYLIGHTS.carries(() =>
    DISCO.forEach((c, i) => {
      const l = on * Math.max(0, Math.sin(t * 2.2 + (i / 3) * TURN));
      light(318 + i * 34 - L, 230 + oy, 125, c, l, 252 + oy);
      light(310 + i * 42 - L, 238 + oy, 90, c, l * 0.8, 268 + oy);
      for (const w of LIGHTS) if (atTheParty(w)) stencil(w.glass, w[0] - L, w[1] + oy, c, l * 12);
    }),
  );
  if (on > 0.3 && PARTYLIGHTS.on > 0.5)
    stream(t, 9, 0.3, (q, i) => {
      const x = 304 + cell(i, 503) * 92 + Math.sin(q * 7 + i) * 4 - L,
        y = 224 - q * 46 + oy,
        c = DISCO[i % 3],
        l = ((1 - q) * 16) | 0;
      dots(
        x,
        y,
        [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
          [2, -4],
          [2, -3],
          [2, -2],
          [2, -1],
          [2, 0],
          [3, -4],
          [4, -3],
        ],
        c,
        l,
      );
    });
  [...CROWD.entries()]
    .sort(([, p], [, q]) => p.y - q.y)
    .forEach(([i, o]) => {
      const side = i & 1 ? 1 : -1,
        gate = streetEnds()[side > 0 ? 1 : 0] + side * 40,
        long = Math.abs(gate - o.x),
        k = clamp((a - o.late) / (long / 82)),
        away = over ? clamp((t - over - cell(i, 504) * 0.9) / (long / 105)) : 0,
        q = k * (1 - away);
      if (q <= 0) return;
      const x = lerp(gate, o.x, q) - L,
        y = lerp(282, o.y, smooth(0.6, 1, q)) + oy,
        moving = q < 1,
        d = away ? side : -side,
        hop = moving ? 0 : Math.abs(Math.sin(t * 5.2 + i * 0.7)) * 3.4;
      named('guest' + i, () =>
        place(
          moving
            ? striding(o, long * q)
            : pose(o, 90 + ((t * 6 + i) & 3), () => resident(o, (t * 6 + i) & 3)),
          x,
          y,
          moving ? d : 1,
          L,
          hop,
        ),
      );
    });
}
function breaksItUp() {
  if (RAGER.over) return;
  const wait = pullUp(RAID, clamp(330, inView(40), inView(W - 120)));
  if (wait === null) return;
  RAID.stay = 12;
  isOver(clock + wait + 2.6);
  play(
    [
      ['police', 'SEATTLE POLICE. WHOSE HOUSE IS THIS?', 0.5],
      ['guest1', 'RUN!!!', 2.4],
      ['teen', 'WHAT PARTY?', 4.6],
      ['police', 'YOUR HOUSE WAS PURPLE.', 6.6],
      ['teen', 'IT IS A VERY SMART HOME.', 9],
    ],
    wait,
  );
}
function cops(x, y, bump, L) {
  patrolCar(x, y, bump, L, playing(RAID) ? 4 : 0);
}
const COPS = { oneWay: true, wait: 16, speed: 66, draw: cops, long: 90 };
onto('lawn', rager, 1);
onto('lawn', teenager, 2);
function itIsOn() {
  Object.assign(RAGER, { at: clock, over: 0, stay: 60 });
  comesOut(0, 9.6);
  play([
    ['teen', 'OK. BUT JUST A FEW FRIENDS.'],
    ['guest3', 'WOOOOO!', 5],
    ['teen', 'THE GUEST LIST IS UNBOUNDED.', 7.2],
    ['door0', 'SOME OF US HAVE STANDUP AT 9!', 10.4],
    ['kory', 'IS THAT MUSIC, OR A FAN FAILING?', 13.2],
    ['guest5', 'TURN UP THE TEMPERATURE!', 16],
  ]);
}
gag('teen', {
  colour: 'magenta',
  title: 'JUST A FEW FRIENDS',
  about: 'The teenager throws a house party, until the police turn up.',
  clue: 'AFTER DARK, THAT TEENAGER IS PLANNING SOMETHING.',
  where: () => ['road', plotOf(partyHouse())],
  hint: 'THAT TEENAGER IS PLANNING SOMETHING.',
  clicks: 3,
  before: ['WHAT.', 'MY PARENTS ARE IN SPOKANE ALL WEEKEND.'],
  busy: 'NOT YET. TOO MANY WITNESSES.',
  start: itIsOn,
  on: RAGER,
  during: ({ n }) =>
    say(RAGER.over ? 'THEY WERE HERE WHEN I GOT HOME.' : 'WHAT? I CANNOT HEAR YOU!', n),
});
clicks({
  guest: lines(
    'WOOOOO!',
    'WHO LIVES HERE?',
    'I WAS TOLD THERE WOULD BE SNACKS.',
    'THIS PARTY DOES NOT SCALE!',
  ),
});
occupies(() => partyHouse(), RAGER);
