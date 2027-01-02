/* ---------- a real emergency: a fire, somebody who has fainted on the lawn, or a burglar (gags/arrest.js). About every second click on the fire truck, the ambulance or the police car leads to one of these. Sometimes one happens by itself ---------- */
const CALLOUT = {
    kind: null,
    at: -99,
    there: Infinity,
    over: 0,
    coming: false,
    home: null,
    pane: null,
  },
  BYITSELF = act(5, { every: 230 }),
  GETS_THERE = 60;
// For each house: where somebody lies, where the caller stands and waves, and which windows can catch fire. During a fire, the caller waits on the pavement.
const HOUSECALLS = [
  {
    door: 0,
    lies: [86, 262],
    calls: [57, 262],
    panes: [
      [35, 227, 48, 238],
      [139, 222, 147, 234],
    ],
  },
  {
    door: 1,
    lies: [188, 263],
    calls: [167, 260],
    panes: [
      [182, 221, 190, 233],
      [171, 221, 179, 233],
    ],
  },
  {
    door: 2,
    lies: [347, 263],
    calls: [388, 270],
    panes: [
      [385, 223, 395, 235],
      [359, 223, 369, 235],
    ],
  },
];
const FIRES = [
  ['MY GPU IS ON FIRE!', 'TRIED TURNING IT OFF?', 'AND LOSE THE RUN?!'],
  ['I WAS ONLY MAKING TOAST!', 'YOUR TOAST IS OVERFITTED.', 'IT GENERALIZED TO THE CURTAINS.'],
  ['THE CHATBOT SAID IT WAS SAFE!', 'DID IT CITE A SOURCE?', 'A DRAGON.'],
  ['MY LAPTOP IS COMPILING!', 'HOW LONG HAS IT BEEN AT IT?', 'SINCE TUESDAY.'],
];
const FAINTS = [
  ['HELP! SOMEBODY OPENED THE CLOUD BILL!', 'HOW MANY ZEROS?', 'ALL OF THEM.'],
  ["HELP! IT'S THE TAB FINGER!", 'WHAT WERE YOU ACCEPTING?', 'EVERYTHING.'],
  ['HELP! TOO MUCH FRESH AIR!', 'FIRST TIME OUTSIDE?', 'SINCE 2019.'],
  [
    'HELP! SOMEBODY READ THE TERMS OF SERVICE!',
    'ALL OF THEM? NOBODY SURVIVES THAT.',
    'I... AGREE...',
  ],
];
// What somebody shouts, the response of the crew, and the reply. BRINGS: the vehicle that is sent for.
const CASEBOOK = { fire: FIRES, medic: FAINTS, arrest: CRIMES },
  BRINGS = { fire: () => LADDERTRUCK, medic: () => MEDICONE, arrest: () => PATROLCAR },
  IMPATIENT = {
    fire: 'ARE THEY RATE LIMITED?',
    medic: 'I AM NUMBER 4 IN THE QUEUE!',
    arrest: 'THEY ARE GETTING AWAY! VERY SLOWLY!',
  };
for (const kind of ['fire', 'medic', 'arrest'])
  surprise(() => {
    const turned = Math.random() < 0.5;
    if (emergencyCall(kind, turned ? -280 : W + 80, lookingAt().M, turned))
      summon(BRINGS[kind](), null, ['road'], turned);
  });
const onCall = (kind) => CALLOUT.kind === kind,
  middleOf = ([x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2];
// Where the vehicle would have to stop for this house, if all of it is visible from here.
const alongTheKerb = () => [
  ...farKerb(),
  { x: 190, w: 34 },
  { x: HYDRANTAT - 11, w: 22 },
  { x: LEMONS - 14, w: 28 },
]; // It avoids the parked cars, the fish stall, the hydrant and the lemonade.
// turned: it comes from the left, so its rear is on that side.
const parksAt = {
  fire: (h, pane, L, turned) => {
    const x = middleOf(pane)[0] - L;
    return turned ? (x < W - 14 && x > 84 ? x - 157 : null) : x > 14 && x + 84 < W ? x - 36 : null;
  },
  medic(h, pane, L, turned) {
    // As close as possible, with a gap to walk through.
    if (turned) {
      const x = h.lies[0] - L,
        near = x + 19,
        spots = [
          clamp(near, 59, W - 99),
          ...alongTheKerb().flatMap((c) => [c.x + c.w + 67 - L, c.x - L]),
        ].filter((s) => s >= 59 && s <= W - 99 && kerbFree(s + L, 97, alongTheKerb(), true));
      return x > 40 && x < W - 14 && spots.length
        ? openest(
            spots.map((s) => s + L),
            near + L,
            80,
          ) - L
        : null;
    }
    const x = h.lies[0] - L,
      near = x - 116,
      spots = [
        clamp(near, 2, W - 156),
        ...alongTheKerb().flatMap((c) => [c.x - 164 - L, c.x + c.w - 97 - L]),
      ].filter((s) => s >= 2 && s <= W - 156 && kerbFree(s + L, 97, alongTheKerb(), false));
    return x > 14 && x + 40 < W && spots.length
      ? openest(
          spots.map((s) => s + L),
          near + L,
          80,
        ) - L
      : null;
  },
  arrest(h, pane, L, turned) {
    // The officer shouldn't get out right next to a parked car.
    const x = h.lies[0] - L,
      back = turned ? bodyOf(PATROLCAR) - BEHINDCAR : BEHINDCAR,
      near = clamp(x - BEHINDCAR + (x > W - 100 ? -52 : 52), 6, W - 90),
      spots = Array.from({ length: (W - 95) >> 2 }, (_, i) => 6 + i * 4).filter((s) =>
        roomFor(s + back + L, 318, 8),
      );
    return x > 24 && x + 24 < W && spots.length
      ? openest(
          spots.map((s) => s + L),
          near + L,
          80,
        ) - L
      : null;
  },
};
function emergencyCall(kind, x, L, turned = ONROAD.turned) {
  // x: the current position of the vehicle. If there is no suitable house ahead, it turns round for one behind it.
  if (CALLOUT.kind) return false;
  const houses = HOUSECALLS.filter((h) => freeHouse(h.door)),
    reached = (turned) =>
      houses
        .flatMap((home) =>
          (kind === 'fire' ? home.panes : [null]).map((pane) => ({
            home,
            pane,
            turned,
            spot: parksAt[kind](home, pane, L, turned),
          })),
        )
        .filter((o) => o.spot !== null);
  const ahead = reached(turned).filter((o) => (turned ? o.spot - x : x - o.spot) > 62),
    behind = reached(!turned),
    all = ahead.length ? ahead : behind;
  if (!all.length) return false;
  const { home, pane, spot, turned: heads } = all[(Math.random() * all.length) | 0];
  Object.assign(CALLOUT, {
    kind,
    home,
    pane,
    spot: spot + L,
    turned: heads,
    at: clock,
    there: Infinity,
    over: Infinity,
    coming: true,
    script: nextLine(CASEBOOK[kind], 'cases' + kind),
  });
  openUp(home.door);
  say(CALLOUT.script[0], 'caller', 1.9);
  hold(ahead.length ? 7 : 14, ['road']);
  return true;
}
function answers(x, stop, L) {
  // the truck is coming, and pulls up in front of the house
  const o = CALLOUT;
  if (!o.coming || ONROAD.shown < 16) return;
  const spot = o.spot - L,
    c = BRINGS[o.kind]();
  const slows = brakingWay(c.speed),
    room = (from, turned) => (turned ? spot - from : from - spot);
  if (ONROAD.turned !== o.turned) {
    turnRound();
    return;
  } // the house is behind it
  if (room(x, o.turned) < slows - 12) {
    const other = parksAt[o.kind](o.home, o.pane, L, !o.turned);
    if (other !== null) Object.assign(o, { spot: other + L, turned: !o.turned });
    else if (!inTheQueue(c) && firstIn(o, 'again')) summon(c, null, ['road'], ONROAD.turned);
    return;
  } // It has already passed the house, so it approaches from the other side.
  const gap =
    o.kind === 'arrest'
      ? kerbSpot(o.spot, (at) => roomFor(at + fromNose(BEHINDCAR), 309, 8))
      : null;
  if (gap) o.spot = gap.at; // The other vehicles need more space behind them than any gap offers.
  const wait = pullUp(stop, o.spot, gap);
  if (wait === null) return;
  o.coming = false;
  o.there = stop.at + (o.kind === 'arrest' ? stop.backs : BRAKE);
  const [, ask, reply] = o.script,
    soon = Math.max(wait, o.at + 3.2 - clock);
  if (o.kind === 'fire') {
    o.over = o.there + 13;
    play([
      ['firefighter', ask, soon + 2.7],
      ['caller', reply, soon + 5.5],
      ['firefighter', 'THE FIRE IS OUT. SO IS THE WARRANTY.', soon + 9.3],
      ['caller', 'THANK YOU! AND SORRY!', soon + 11.9],
    ]);
    return;
  }
  if (o.kind === 'arrest') {
    arrested(o, stop, wait + stop.backs, ask, reply);
    return;
  }
  o.way = wayTo([o.spot + fromNose(116), 336], [o.home.lies[0] + 3, 276 + NARROW], {
    more: [[o.spot, 326, o.spot + 97, 337]],
    wide: 15,
  }); // the stretcher needs some room
  o.trip = o.way.long / 32;
  stop.more = 0;
  stop.stay = UNLOADED + o.trip * 2 + CARE + 2.4 + BRAKE * 2;
  o.over = o.there + UNLOADED + o.trip * 2 + CARE + 1.5;
  const seen = wait + BRAKE + UNLOADED + o.trip;
  play([
    ['medbot', ask, seen + 0.4],
    ['patient', reply, seen + 2.6],
    ['medbot', 'NO SCREENS FOR A WEEK.', seen + CARE - 2.7],
    ['patient', 'WHAT ABOUT A SMALL ONE?', seen + CARE + 0.3],
  ]);
}
/* The fire. */
const BLAZE = packed([255, 244, 190], [255, 206, 84], [255, 142, 40], [226, 72, 36]),
  SOOT = pack([44, 36, 48]),
  FUMES = pack([138, 130, 146]);
const burning = (t) =>
  onCall('fire') ? smooth(0, 2.6, t - CALLOUT.at) * (1 - smooth(3.4, 8.4, t - CALLOUT.there)) : 0;
const SOOTY = brush(
    `float l = floor(K.x * (1. - float(16 - AT.y) / 17.) * (1. - abs(float(AT.x) - 1.5 - K.y / 2.) / (K.y / 2. + 2.5) * .7) * 12.); if (l < 2.) discard; paint(C, l / 16.);`,
  ),
  FLAMES =
    brush(`                                     // K: how fierce, how wide the window is, and the time. Tongues of fire, highest in the middle, swaying at the top
  float j = float(29 - AT.y), i = float(AT.x) - 2. - (j > 9. ? nearest(sin(K.z * 5. + j * .4) * .8) : 0.); if (i < -1. || i > K.y) discard;
  float side = 1. - abs(i + .5 - K.y / 2.) / (K.y / 2. + 1.5) * .55, high = K.x * side * (9. + noise(i * .42 + 40., K.z * 3.4) * 19.), q = j / high + (bay(AT.x, AT.y) - .5) * .3; if (j >= high) discard;
  solid(ink(q < .3 ? 0 : q < .55 ? 1 : q < .82 ? 2 : 3), 0);`);
function blaze(t, L) {
  const [x0, y0, x1, y1] = CALLOUT.pane,
    k = burning(t),
    X = x0 - L,
    wide = x1 - x0,
    mx = X + wide / 2,
    soot = smooth(1, 5, t - CALLOUT.at) * (1 - smooth(0, 5, t - CALLOUT.over));
  if (!onScreen(mx, 60)) return;
  SOOTY(X - 2, y0 - 16 + oy, wide + 4, 17, { c: SOOT, k: [soot, wide, 0, 0] });
  const glass = LIGHTS.find((l) => l[0] === x0 && l[1] === y0)?.glass;
  if (glass) stencil(glass, X, y0 + oy, SOOT, soot * 13); // black above the window, for a while
  if (soot > 0.05) {
    const thick = Math.max(k, 0.35 * soot);
    stream(t, 15, 0.2, (q, i) =>
      puff(
        mx + Math.sin(q * 5 + i) * 3 + q * 16,
        y0 - 4 - q * 74 + oy,
        4 + q * 11,
        3 + q * 8,
        k > 0.4 || i & 1 ? FUMES : ink(WHITE, 6),
        14 * thick * (1 - q) * Math.min(1, q * 6),
      ),
    );
  } // smoke, then steam
  if (k < 0.02) return;
  light(mx, y1 - 7 + oy, 105, [1, 0.55, 0.18], k * (1.15 + Math.sin(t * 2.1) * 0.07), 253 + oy);
  FLAMES(X - 2, y1 - 30 + oy, wide + 4, 30, { row: BLAZE, k: [k, wide, t, 0] });
  stream(
    t,
    7,
    0.7,
    (q, i) =>
      put(
        mx + (cell(i, 610) - 0.5) * wide + Math.sin(q * 8 + i) * 4,
        y0 - q * 34 + oy,
        BLAZE[1 + (i & 1)],
        ((1 - q) * 15 * k) | 0,
      ),
    611,
  ); // sparks
}
/* The caller comes out of the door, waves the crew over, and goes back in when it is over. */
const CALLERPOSES = {};
function outside(t, L) {
  const o = CALLOUT,
    a = t - o.at,
    { door, calls } = o.home,
    [x1, y1] = o.kind === 'fire' ? [calls[0], 281] : calls,
    d = DOORS[door],
    x0 = d.x + 4,
    long = Math.hypot(x1 - x0, y1 - d.foot) / 30,
    home = clamp((t - o.over) / long),
    k = clamp((a - 0.5) / long) * (1 - home);
  if (a < 0.4 || home === 1) return;
  if (o.coming && a > 9 && firstIn(o, 'asks')) say(IMPATIENT[o.kind], 'caller');
  if (home > 0.3 && firstIn(o, 'opens')) openUp(door);
  const moving = k < 1,
    f = Math.floor(t * (moving ? 9 : 7)) & 3,
    i = (door + 3) % HOMES.length,
    p = once(CALLERPOSES, i + (moving ? 'w' : 's') + f, () => resident(HOMES[i], f, moving));
  const x = lerp(x0, x1, k) - L,
    y = lerp(d.foot, y1, k) + oy,
    hop = !moving && t < o.there + 3 ? Math.abs(Math.sin(t * 6)) * 2 : 0;
  named('caller', () => place(p, x, y, 1, L, hop));
}
/* The person who fainted. */
const wobbly = {};
function keeledOver(t, L) {
  const o = CALLOUT,
    a = t - o.at,
    {
      door,
      lies: [x1, y1],
    } = o.home,
    d = DOORS[door],
    b = t - o.there - UNLOADED - (o.trip || 0) - CARE + 1.3,
    i = casualtyOf(o),
    x0 = d.x + 4;
  if (b > 0.7) return; // From here on they lie on the stretcher.
  if (a < 2.6) {
    if (a < 0.2) return;
    const k = clamp((a - 0.2) / 1.6),
      f = Math.floor(t * 7) & 3,
      reel = k === 1 ? Math.sin((a - 1.8) * 9) * 2 : 0;
    place(
      once(wobbly, i + '' + f, () => resident(HOMES[i], k < 1 ? f : 0, true)),
      lerp(x0, x1, k) - L + reel,
      lerp(d.foot, y1, k) + oy,
      1,
      L,
    );
    return;
  }
  const down = clamp((a - 2.6) / 0.3),
    up = clamp(b / 0.7),
    x = x1 - L,
    y = y1 + oy;
  if (down < 1) {
    cast(fallen(i, 1), x, y - 4 * (1 - down), 1);
    return;
  }
  const X = x + up * 3,
    Y = y + up * 5 - arch(up) * 7;
  named('patient', () => worthSeeing(Y, () => cast(fallen(i, 0), X, Y, 1)));
  if (!up)
    for (let n = 0; n < 3; n++) {
      const w = t * 3.4 + (n / 3) * TURN;
      dots(X - 11 + Math.cos(w) * 6, Y - 11 + Math.sin(w) * 2, CROSS, ink(LAMP, 7), 13);
    } // seeing stars
}
const casualtyOf = (o) => (o.home.door + 1) % HOMES.length;
// The position of the stretcher. It passes behind parked cars.
function onTheLawn(t) {
  const o = CALLOUT,
    b = t - o.there - UNLOADED;
  if (!onCall('medic') || o.coming || b <= 0) return null;
  const back = b - o.trip - CARE;
  if (back >= o.trip) return null;
  const q = back > 0 ? 1 - back / o.trip : clamp(b / o.trip),
    care = b > o.trip && back < 0 ? b - o.trip : 0;
  return { ...o.way.at(q), care, loaded: care > CARE - 0.6 || back >= 0, rolling: q < 1 };
}
afoot((t) => {
  const s = onTheLawn(t);
  if (!s) return [];
  const { x, y, care, loaded, rolling } = s,
    by = during(care, CARE, 0.6),
    f =
      rolling || (by > 0 && by < 1)
        ? Math.floor(t * 9) & 3
        : loaded
          ? PLEASED
          : t % 2.6 < 0.14
            ? 9
            : 8,
    small = { name: 'medbot', tall: 28 };
  return [
    {
      x,
      y,
      p: patient(loaded ? 2 : 0, 2, loaded ? casualtyOf(CALLOUT) : NOBODY),
      then(X, Y) {
        if (loaded) zoneAt('patient', X - 4, Y, 13, 28, 0);
      },
    },
    { x: x + 32 - by * 9, y: y - by * 9, p: medbot(f), ...small },
  ];
});
function callout(t, L) {
  const o = CALLOUT;
  if (!o.kind) {
    if (onCue(BYITSELF, t)) {
      BYITSELF.next += rnd(0, 120);
      somethingHappens();
    }
    return;
  }
  if (t - o.at > GETS_THERE && o.coming) {
    o.coming = false;
    if (o.kind !== 'fire') {
      o.kind = null;
      return;
    }
    o.there = t - 3;
    o.over = t + 6;
  }
  if (t > o.over + 6 || t < o.at) {
    o.kind = null;
    o.shut = false;
    return;
  }
  if (o.kind === 'fire')
    behindNearer(() => groundedAt(248 + oy, () => blaze(t, L))); // The smoke comes out of the house, so everything in front of the house covers it.
  else if (o.kind === 'medic' && (o.there < Infinity || o.coming)) keeledOver(t, L);
  outside(t, L);
}
// Whether this is a real emergency. If so, the vehicle drives on to where it is needed.
const dispatched = (kind, name, sure = false) => {
  const z = zoneOf(name);
  return !!z && (sure || Math.random() < 0.2) && emergencyCall(kind, z.x0, lookingAt().M);
};
onto('lawn', callout, 3);
clicks({ caller: lines('OVER HERE!', 'HURRY!', 'IT IS NOT MY FAULT!') });
occupies(() => (CALLOUT.kind ? CALLOUT.home.door : null));
