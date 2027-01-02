/* ---------- somebody learns to park and needs eleven tries. The neighbours hold up scorecards ---------- */
const PARKING_ = stops(24.5),
  TRIALS = act(0, { judges: [], at_: 0, last: 0 }),
  TRIES = 11,
  ONETRY = 1.35,
  INTHEGAP = 13,
  NAILED = TRIES * ONETRY + 0.6,
  WRONG = NAILED + 3.4;
const roofSign = drawing(33, 10, 16, 9, (p) => {
  p.box(-15, -9, 16, 0, K.GOLD, 6);
  p.box(-15, -1, 16, 0, K.GOLD, 3);
  letters('LEARNER', -13, -7, (x, y) => p.put(x, y, K.INK, 1));
});
const scoreCard = sheet(15, 24, 7, 22, (p, text) => {
  p.box(0, -11, 1, 0, K.TAN, 4);
  p.box(-7, -20, 8, -11, K.SNOW, 7);
  p.box(-7, -12, 8, -11, K.SNOW, 4);
  letters(text, text.length > 2 ? -5 : -3, -18, (x, y) =>
    p.put(x, y, text === '0' ? K.RED : K.INK, text === '0' ? 5 : 1),
  );
});
const JUDGES = [
  { h: 23, top: K.PLUM, leg: K.DENIM, skin: K.SKINC, hair: K.INK, lead: 1 },
  { h: 22, top: K.TEAL, leg: K.TAN, skin: K.SKINA, hair: K.GREY, bun: 1, lead: 1 },
  { h: 25, top: K.GOLD, leg: K.INK, skin: K.SKINB, hair: K.BROWN, lead: 1 },
];
// The distance between the car and its first position. It moves in and out a little differently each time.
const wiggles = (a) => {
  if (a < 0) return [0, 0];
  if (a > TRIES * ONETRY)
    return [0, -INTHEGAP * smooth(0, 0.8, a - TRIES * ONETRY) * (1 - smooth(20.6, 21.6, a))];
  const n = Math.floor(a / ONETRY),
    q = a / ONETRY - n,
    side = n & 1 ? -1 : 1;
  return [Math.sin(q * TURN) * side * (7 + cell(n, 981) * 7), -arch(q) * (4 + cell(n, 982) * 5)];
};
const LEARNER = {
  wait: 12,
  speed: 54,
  body: 56,
  often: 0.8,
  draw(x, y, bump, L) {
    const art = (LEARNER.art ||= MODELS.find((m) => m.body === mini).art),
      a = playing(PARKING_) ? stoodFor(PARKING_) : -1,
      [dx, dy] = wiggles(a),
      X = x + dx,
      Y = y + Math.round(dy);
    driveBy('learner', 30)(art, X, Y, bump, L);
    inBeat(X, () => groundedAt(Y, () => blit(roofSign, X + 31, Y - 22 + bump)));
    if (a > 0 && a < TRIES * ONETRY) {
      const n = Math.floor(a / ONETRY),
        q = a / ONETRY - n;
      if (TRIALS.last !== n && q > 0.5) {
        TRIALS.last = n;
        if (n % 3 === 1)
          spray(
            X + (n & 1 ? 2 : 54),
            Y - 8,
            6,
            [-20, 20],
            [-26, -8],
            [ink(K.GOLD, 7), ink(K.GREY, 6)],
            { g: 90, life: 0.5 },
          );
      }
      for (const u of [6, 50]) amber(X + u, Y - 10);
    }
  },
};
drives(LEARNER);
afoot((t) => {
  const j = TRIALS,
    a = t - j.at;
  if (!playing(j, t)) return [];
  return j.judges.map(({ way, door }, i) => {
    const o = thereAndBack(way, a, { sets: i * 0.3, home: j.stay - way.long / 50 - 0.4, back: 50 }),
      b = t - j.stands;
    if (!o) return null;
    const text =
        b > 6.2 && b < 8.8
          ? ['2', '3.5', '1'][i]
          : b > 10 && b < 12.4
            ? ['4', '3', '0'][i]
            : b > NAILED && b < WRONG
              ? ['9.5', '10', '9'][i]
              : b > WRONG + 0.8 && b < WRONG + 3.4
                ? '0'
                : null,
      up = o.moving ? 0 : text ? 1 : 0;
    return {
      ...o,
      who: JUDGES[i],
      name: 'judge' + i,
      door,
      hop: b > NAILED && b < NAILED + 1.6 ? Math.abs(Math.sin(t * 9 + i)) * 4 : 0,
      then(X, Y) {
        if (up) blit(scoreCard(text), X + 6, Y - 9);
      },
    };
  });
});
// The place with enough room, which may be outside the picture.
const noRoom = ({ n }) => {
  const mid_ = lookingAt().M + W / 2,
    aims = gapsFor(62)
      .map(([a, b]) => clamp(mid_, a, b) - mid_)
      .sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  say(
    aims === undefined || Math.abs(aims) < W / 2 - 40
      ? nextLine(
          ['NO ROOM HERE. ONCE AROUND THE BLOCK!', 'TOO LATE. I ONLY KNOW HOW TO GO FORWARD.'],
          'noroom',
        )
      : `THERE IS A GAP FURTHER ${aims > 0 ? 'RIGHT' : 'LEFT'}. SHOW ME!`,
    n,
  );
};
gag('learner', {
  colour: 'gold',
  title: 'LOCAL SEARCH',
  about: 'A student driver needs eleven tries to park, and the neighbors give scores.',
  hint: 'SOMEBODY IS LEARNING TO DRIVE. OH NO.',
  hinted: { passing: true },
  where: ['road', 'farwalk'],
  rides: LEARNER,
  on: [PARKING_, TRIALS],
  during: ['DO NOT RUSH ME!', 'MIRROR. SIGNAL. PANIC.'],
  hello: 'I CAN PARK. WATCH THIS.',
  cannot: noRoom,
  start({ n }) {
    const free = gapsFor(62),
      fits = (at) => free.some(([a, b]) => at >= a && at <= b);
    let room = false;
    for (let u = 4; u < W - 60; u += 4) room ||= fits(inView(u)) && reachable(inView(u));
    if (!room) return false; // There has to be a gap, and it must not be too late to brake.
    const park = parkAt(PARKING_, inView(W * 0.45), fits);
    if (!park) return false;
    const at = park.still - clock,
      doors = [...new Set([...doorsInView(6), 0, 1, 2])].filter((i) => !occupied(i)).slice(0, 3);
    const judges = doors.map((door, i) => ({
      door,
      way: wayTo(doorstep(door, i * 3), [park.at + 6 + i * 20, 303 + (i & 1)]),
    }));
    Object.assign(TRIALS, {
      at: clock + 1.2,
      judges,
      stands: park.still,
      last: -1,
      stay: at + WRONG + 4 + Math.max(...judges.map((j) => j.way.long)) / 50,
    });
    play([
      [n, 'I CAN PARK. WATCH THIS.'],
      [
        'judge0',
        nextLine(['OH, GOOD. IT IS STARTING.', 'I BROUGHT THE CARDS.'], 'judge'),
        at + 2.4,
      ],
      [n, 'ALMOST!', at + 5.2, { up: -22, beside: -1 }],
      [
        'kory',
        nextLine(['ELEVEN EPOCHS. THE LOSS WENT UP.', 'GRADIENT DESCENT, WITH A BUMPER.'], 'tries'),
        at + 8,
      ],
      [n, 'NAILED IT!', at + NAILED, { up: -22, beside: -1 }],
      [
        'judge2',
        park.at < HYDRANTAT && park.at + 56 > HYDRANTAT ? 'THAT IS A FIRE HYDRANT.' : 'BEAUTIFUL.',
        at + NAILED + 1.4,
        { up: -22, beside: 1 },
      ],
      [n, 'OH. WRONG STREET.', at + WRONG, { up: -22, beside: -1 }],
      ['judge2', 'BOO!', at + WRONG + 1.6],
    ]);
  },
});
clicks({
  judge: lines(
    'I TAKE OFF A POINT PER HUBCAP.',
    'I AM VERY FAIR.',
    'I GAVE THE GARBAGE TRUCK A TEN.',
  ),
});
