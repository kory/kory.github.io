/* ---------- the ambulance. After a click, Claude brings out a software engineer whose career has flatlined ---------- */
const HEARTBEAT = brush(
  `const int BEAT[9] = int[9](4, 4, 4, 2, 6, 3, 4, 4, 4); if (AT.y + 1 != (K.y > 0. ? BEAT[(AT.x + 1 + int(K.x)) % 9] : 4)) discard; solid(C, 0);`,
);
const clinic = driveBy('ambulance', 36, [88, -16]);
const EPISODE = 14.2,
  UNLOADED = 2.7,
  CARE = 7,
  NOBODY = -2,
  MEDIC = { ...stops(0), more: 0 },
  CASES = [
    ["HI, I'M CLAUDE. WHERE DOES IT HURT?", 'MY JOB SECURITY.'],
    ["WE'RE LOSING THIS CAREER!", 'WAIT! I CAN STILL REVIEW YOUR PULL REQUESTS!'],
    ['ENGINEER DOWN. ACUTE AUTOCOMPLETE.', 'TELL MY KIDS I WROTE IT BY HAND.'],
    ['NO PULSE. JUST VIBE CODING.', "WHO WROTE THIS? IT'S BEAUTIFUL."],
    ['CAUSE: REPLACED BY A 40 LINE PROMPT.', "GREAT. NOW I'M A MANAGER."],
    ['GOOD NEWS. IT STILL NEEDS A HUMAN.', "...TO CLICK 'APPROVE'?"],
  ];
const ambulanceArt = sheet(116, 52, 8, 44, (p, f, open) => {
  // A Seattle ambulance, drawn from a photo. f: which light is on. open: the back doors, 0 closed, 1 moving, 2 open.
  p.box(26, -38, 88, -6, K.RED, 4.6);
  p.box(26, -39, 88, -30, K.SNOW, 6.4);
  p.box(26, -40, 88, -38, K.SNOW, 7);
  letters('SEATTLE FIRE', 33, -37, (x, y) => p.put(x, y, K.RED, 4));
  p.box(83, -38, 88, -32, K.GREY, 3);
  p.poly(
    [
      [0, -8],
      [0, -17],
      [3, -20],
      [12, -22],
      [18, -30],
      [27, -30],
      [27, -6],
      [2, -6],
    ],
    K.RED,
    5,
  );
  p.poly(
    [
      [0, -13],
      [0, -17],
      [3, -20],
      [12, -22],
      [27, -21],
      [27, -13],
    ],
    K.SNOW,
    6,
  );
  p.box(26, -20, 88, -12, K.SNOW, 6.4);
  letters('MEDIC ONE', 45, -18, (x, y) => p.put(x, y, K.RED, 4)); // white bonnet, white stripe
  p.poly(
    [
      [14, -22],
      [19, -28],
      [26, -28],
      [26, -22],
    ],
    K.INK,
    2,
  );
  p.line(20, -23, 23, -27, K.DENIM, 6);
  p.box(57, -29, 73, -21, K.INK, 1.6);
  p.line(60, -23, 64, -28, K.DENIM, 5);
  p.ell(81, -25, 3, 3, K.GOLD, 5);
  p.put(81, -25, K.RED, 5);
  for (const x of [38, 54]) p.line(x, -12, x, -8, K.RED, 2);
  p.box(-1, -15, 2, -12, K.GLOW, 7);
  p.box(-4, -10, 3, -6, K.GREY, 6.4);
  p.box(2, -7, 90, -5, K.GREY, 4);
  p.box(18, -33, 26, -31, K.INK, 2);
  p.box(18, -34, 22, -32, K.RED, f ? 7 : 3);
  p.box(22, -34, 26, -32, K.SNOW, f ? 4 : 7);
  p.box(82, -42, 87, -40, K.RED, f ? 3 : 7);
  if (open === 1) {
    p.box(86, -37, 89, -7, K.INK, 1.4);
    p.poly(
      [
        [88, -38],
        [92, -38],
        [92, -5],
        [88, -7],
      ],
      K.RED,
      4,
    );
  } else if (open) {
    p.box(86, -37, 89, -7, K.INK, 1.4);
    p.poly(
      [
        [89, -38],
        [97, -36],
        [97, -5],
        [89, -7],
      ],
      K.RED,
      5,
    );
    p.box(91, -32, 95, -24, K.INK, 2);
    grid(90, 97, -21, -8, (x, y) => {
      if (((x + y) & 7) < 3) p.put(x, y, K.GOLD, 6);
    });
  } else p.box(87, -20, 89, -12, K.RED, 7); // chevrons inside the doors
  tyres(p, [16, 70], -4.8, 5.6, [-7, 7, 6.6, 2.6], [3.2, K.SNOW, 5], [K.INK, 3]);
});
const PADDLES = 4,
  PLEASED = 5,
  CROUCHED = 6,
  LEAPING = 7,
  medbot = sheet(38, 38, 19, 34, (p, f) => {
    // Claude with a medic's cap. 0 to 3 walks, 4 to 7 the same with the arms up, 8 stands, 9 blinks.
    const C = K.CLAUDE,
      walk = f < 4,
      low = f === CROUCHED ? 3 : walk && f & 1 ? -1 : 0,
      w = f === CROUCHED ? 2 : f === LEAPING ? -1 : 0,
      box = (a, b, c, d, m, q) => p.box(a, b + low, c, d + low, m, q);
    for (const [k, x] of [-8, -4, 3, 7].entries()) {
      const lift = walk ? [2, 1, 0, 1][(f + (k & 1) * 2) & 3] : f === LEAPING ? 2 : 0,
        out = w > 0 ? Math.sign(x) * 2 : walk && lift === 1 ? 1 : 0;
      p.box(x + out, -6 + low, x + 2 + out, -lift, C, 3.4);
    }
    box(-9 - w, -20, 10 + w, -5, C, 5);
    box(-9 - w, -20, 10 + w, -19, C, 6.4);
    box(-9 - w, -6, 10 + w, -5, C, 3.6);
    if (f === LEAPING) {
      box(-12, -20, -8, -16, C, 4.6);
      box(9, -20, 13, -16, C, 4.6);
    } else {
      const swing = walk ? [1, 0, -1, 0][f] : f === CROUCHED ? 2 : 0;
      box(10 + w, -14 - swing, 13 + w, -10 - swing, C, 4.4);
      if (f === PADDLES) {
        box(-13, -14, -9, -11, C, 4.6);
        box(-16, -17, -13, -9, K.SNOW, 6);
        box(-17, -17, -16, -9, K.RED, 6);
      } else box(-12 - w, -14 + swing, -9 - w, -10 + swing, C, 4.4);
    }
    for (const x of [-5, 4])
      if (f === PLEASED)
        for (const [a, b] of [
          [-1, -13],
          [0, -14],
          [1, -14],
          [2, -13],
        ])
          p.put(x + a, b, K.INK, 0);
      else if (f === 9 || f === CROUCHED) box(x, -14, x + 2, -13, K.INK, 0);
      else box(x, -16, x + 2, -12, K.INK, 0);
    const cap = f === LEAPING ? -2 : 0;
    box(-7, -23 + cap, 8, -20 + cap, K.SNOW, 6);
    box(-6, -27 + cap, 7, -23 + cap, K.SNOW, 7);
    box(0, -27 + cap, 1, -22 + cap, K.RED, 5);
    box(-2, -25 + cap, 3, -24 + cap, K.RED, 5); // The cap stays in the air a moment longer.
  });
const lying = (p, y, o, f) => {
    p.tube(-9, y, -1, y, 2.4, 2.4, o.top, 4.4);
    p.ell(-12, y - 0.4, 3.2, 3.2, o.skin, 5.8);
    p.ell(-14.4, y - 1, 1.8, 3, o.hair, 4);
    for (const x of [-13, -10]) p.put(x, y - 2, K.INK, 1);
    p.put(-9, y, K.PINK, 5);
  },
  ENGINEER = { top: K.PLUM, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN };
const fallen = sheet(44, 24, 20, 20, (p, who, falling) => {
  const o = HOMES[who];
  if (falling) {
    p.tube(8, -2, 2, -5, 1.9, 1.7, o.leg, 3.6);
    p.tube(1, -6, -4, -12, 2.4, 2.5, o.top, 4.4);
    p.ell(-7, -15, 3.2, 3.2, o.skin, 5.8);
    p.ell(-8.6, -16.4, 2.4, 2.4, o.hair, 4);
    return;
  }
  p.tube(-2, -2.4, 9, -2, 1.9, 1.6, o.leg, 3.6);
  p.box(9, -4, 12, 0, K.INK, 3);
  lying(p, -2.6, o);
  p.tube(-6, -2, -4, 0, 1, 0.9, o.skin, 5.4);
});
const patient = sheet(44, 44, 20, 36, (p, f, legs, who = -1) => {
  // f: 0 lies flat, 1 gets a shock, 2 sits up. legs: those of the stretcher, from 0 folded to 2 down. who: the engineer, a neighbour, or nobody.
  const h = (3 - legs * 1.5) | 0,
    up = f === 2,
    engineer = who === -1,
    o = engineer ? ENGINEER : HOMES[who],
    box = (a, b, c, d, m, q) => p.box(a, b + h, c, d + h, m, q),
    tube = (a, b, c, d, ...more) => p.tube(a, b + h, c, d + h, ...more),
    ell = (x, y, ...more) => p.ell(x, y + h, ...more),
    line = (a, b, c, d, ...more) => p.line(a, b + h, c, d + h, ...more);
  box(-14, -10, 14, -7, K.SNOW, 6.4);
  box(-14, -7, 14, -6, K.GREY, 4);
  box(-14, -11, -8, -9, K.SNOW, 7);
  if (legs)
    for (const [a, b] of [
      [-10, 8],
      [10, -8],
    ])
      p.line(a, -6 + h, legs === 2 ? b : a * 0.9, -2, K.GREY, 5);
  for (const x of [-10, 10]) p.ell(x, -1.4, 1.6, 1.6, K.INK, 2);
  if (who === NOBODY) {
    box(2, -11, 12, -9, K.RED, 5);
    return;
  } // a folded blanket
  if (engineer) {
    line(13, -7, 13, -28, K.GREY, 5);
    box(10, -30, 16, -23, K.BROWN, 4);
    box(10, -30, 16, -29, K.SNOW, 6);
    line(10, -24, 4, -14, K.BROWN, 5);
  } // Coffee from an infusion bag.
  tube(-2, -12, 9, -12, 1.9, 1.6, o.leg, 3.6);
  box(9, -14, 12, -10, K.INK, 3);
  if (!engineer) tube(-1, -11.4, 9, -11.4, 2.4, 2, K.RED, 5);
  if (up) {
    tube(-4, -11, -5, -19, 3, 2.8, o.top, 4.4);
    ell(-5, -24, 3.4, 3.6, o.skin, 6);
    ell(-5.4, -26.6, 3.7, 2, o.hair, 4);
    eyes(p, [-6, -3], -24 + h);
    if (engineer) {
      box(-5, -22, -3, -20, K.INK, 1);
      for (const x of [-7, -4]) box(x, -25, x + 3, -24, K.INK, 2);
      box(2, -18, 9, -13, K.GREY, 5);
      box(1, -18, 2, -13, K.TEAL, 7);
    } else box(-5, -22, -3, -21, K.RED, 5);
    tube(-3, -17, 3, -14, 1, 1, o.top, 5);
  } else {
    lying(p, -12 + h, o);
    if (engineer) {
      box(-2, -18, 6, -13, K.GREY, 5);
      box(-1, -17, 5, -14, K.TEAL, 6);
    }
  }
  if (f === 1)
    for (const [a, b] of [
      [-18, -17],
      [-15, -19],
      [-12, -20],
      [-9, -18],
    ])
      line(-13, -15, a, b, K.BROWN, 4);
});
// How he and the stretcher leave the vehicle after e seconds. Reversed, it shows how they get in. The doors open, he jumps down, and he pulls out the stretcher, whose legs unfold.
function unloading(x, y, e) {
  const walk = smooth(0.3, 0.8, e),
    leap = clamp((e - 0.85) / 0.38),
    meet = smooth(1.35, 1.7, e),
    pull = clamp((e - 1.7) / 1),
    bx = x + 68 + walk * 25 + leap * 15 + pull * 40,
    cx = x + 60 + meet * 16 + pull * 40,
    drop = smooth(x + 86, x + 102, cx);
  return {
    doors: e > 0.32 ? 2 : e > 0.1 ? 1 : 0,
    bx,
    by: y + lerp(-8, 1, leap * leap) - arch(leap) * 6,
    bot:
      leap > 0 && leap < 1
        ? LEAPING
        : e >= 1.23 && e < 1.4
          ? CROUCHED
          : pull > 0 || walk < 1
            ? Math.floor(clock * 9) & 3
            : 8,
    cx,
    cy: y + lerp(-8, 1, drop),
    legs: Math.round(drop * 2),
    dust: clamp((e - 1.23) / 0.35),
    jolt: e > 0.85 && e < 1.05 ? 1 : 0,
  };
}
// Where it can stop (x in the world) with a free part of the kerb behind it, so that the stretcher doesn't hit a parked car. from: where that part begins. what: other obstacles.
const kerbFree = (x, from = 86, what = farKerb(), turned = ONROAD.turned) => {
  const [a, b] = turned ? [x + 97 - 164, x + 97 - from] : [x + from, x + 164];
  return !what.some((c) => a < c.x + c.w && b > c.x);
};
const freeKerb = (x, L) =>
  ONROAD.turned
    ? ([x, L + 70, ...farKerb().map((c) => c.x + c.w + 67)]
        .sort((a, b) => a - b)
        .find((s) => s >= x && s < L + W - 101 && s > L + 66 && kerbFree(s)) ?? x)
    : ([x, L + W - 163, ...farKerb().map((c) => c.x - 164)]
        .sort((a, b) => b - a)
        .find((s) => s <= x && s > L + 4 && s + 162 < L + W && kerbFree(s)) ?? x); // The next such place that is visible.
function ambulance(x, y, bump, L) {
  if (onCall('medic')) answers(x, MEDIC, L);
  const f = (clock * 5) & 1,
    since = stoodFor(MEDIC),
    real = onCall('medic') && !CALLOUT.coming,
    a = real ? since : since - Math.min(MEDIC.more, Math.floor(since / EPISODE)) * EPISODE,
    back = real ? UNLOADED + CALLOUT.trip * 2 + CARE : 11.4;
  const e = a < 0 ? 0 : a < back ? Math.min(a, UNLOADED) : Math.max(0, UNLOADED - (a - back) * 1.2),
    on = a >= 0 && since < standsFor(MEDIC),
    u = unloading(x, y + bump, e),
    Y = y + bump - u.jolt;
  clinic(ambulanceArt(+f, on ? u.doors : 0), x, y, bump - u.jolt, L);
  if (!on && !onCall('medic')) return;
  sheen(x + (f ? 19 : 84), Y - (f ? 34 : 41), 10, 8, SIREN, 9);
  beacon(x + 50, y - 38, 120, [[1, 0.2, 0.16]], 0.88, y + 1);
  if (!on || u.doors < 2) return;
  if (real) {
    if (e < UNLOADED || !onTheLawn(clock))
      comingOut(
        x,
        y,
        u,
        a < back ? patient(0, u.legs, NOBODY) : patient(2, u.legs, casualtyOf(CALLOUT)),
        a >= back,
      );
    return;
  }
  // They go up onto the grass, where everybody can see them. If a car is in the way, they stay on the road.
  const out = smooth(UNLOADED, 3.5, a) * (1 - smooth(10.6, 11.4, a)),
    up = kerbFree(x + L) ? out : 0,
    zap = a > 6.2 && a < 6.7,
    stance = a < 6.2 ? 0 : zap ? 1 : 2;
  if (e < UNLOADED) {
    comingOut(x, y, u, patient(stance, u.legs, -1), true);
    return;
  }
  const px = u.cx,
    rolling = up > 0 && up < 1,
    py = y + 1 - up * 17 - (up > 0.3 && up < 0.45 ? 1 : 0),
    hop = zap
      ? 5
      : stance === 2
        ? Math.max(0, Math.sin((a - 6.7) * 5) * 3 * Math.exp((6.7 - a) * 2))
        : 0,
    bx = px + 32;
  named('patient', () => cast(patient(stance, 2, -1), px, py - hop, 1));
  named('medbot', () =>
    cast(
      medbot(
        zap || (a > 5.5 && a < 6.2)
          ? PADDLES
          : rolling
            ? Math.floor(clock * 9) & 3
            : stance === 2
              ? PLEASED
              : a % 2.4 < 0.14
                ? 9
                : 8,
      ),
      bx,
      py,
      1,
    ),
  );
  // The heart monitor: a flat line that later begins to beat.
  if (out === 1) {
    fill(px - 27, px - 10, py - 43, py - 34, ink(K.GREY, 6));
    fill(px - 26, px - 11, py - 42, py - 35, ink(K.INK, 0));
    HEARTBEAT(px - 26, py - 42, 15, 7, {
      c: ink(stance === 2 ? LEAF : TAIL, 7),
      k: [Math.floor(clock * 14) % 9, stance === 2, 0, 0],
    });
  }
  if (zap) {
    sheen(px - 6, py - 14, 30, 22, pack([255, 250, 190]), 15);
    for (let k = 0; k < 4; k++) {
      let u = px + 18,
        v = py - 14;
      for (let i = 0; i < 7; i++) {
        const U = u - 5,
          V = py - 14 + (cell(i + k * 9, 1) - 0.5) * 16;
        streak(u, v, U, V, ink(LAMP, 7));
        u = U;
        v = V;
      }
    }
  }
}
function comingOut(x, y, u, bed, aboard) {
  // Only the part behind the vehicle is visible.
  within(x + 89, W + 60, () => {
    cast(bed, u.cx, u.cy, 1);
    cast(medbot(u.bot), u.bx, u.by, 1);
  });
  if (u.bx > x + 96) zoneAt('medbot', u.bx, u.by, 11, 28, 0);
  if (aboard && u.cx > x + 98) zoneAt('patient', u.cx - 4, u.cy, 13, 28, 0);
  if (u.dust > 0 && u.dust < 1)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        put(
          u.bx + s * (9 + u.dust * (5 + i * 2)),
          y - i * u.dust * 1.6,
          ink(WHITE, 5),
          ((1 - u.dust) * 13) | 0,
        );
}
const MEDICONE = { wait: 12, speed: 84, body: 97, draw: ambulance };
// The whole sequence. Another click at any time adds another patient.
const treat = (wait) => {
  MEDIC.stay = 13.8 + BRAKE * 2 + MEDIC.more * EPISODE;
  const [verdict, last] = nextLine(CASES, 'cases');
  say('NEE-NAW! NEE-NAW!', 'ambulance');
  say(verdict, 'medbot', wait + 3);
  say('CLEAR!', 'medbot', wait + 5.7);
  say(last, 'patient', wait + 7.1);
};
gag(['ambulance', 'medbot', 'patient'], {
  colour: 'red',
  title: 'IS THERE A DOCTOR IN THE CLUSTER',
  about: 'The ambulance, and the robot medic who comes with it.',
  kinds: {
    drill: [
      'WALK IT OFF',
      'The robot medic treats a patient right beside the ambulance.',
      `${TAP} THE AMBULANCE. IT IS NOT ALWAYS A HOUSE CALL.`,
    ],
    call: [
      'HOUSE CALL',
      'Somebody has collapsed on a lawn, and the robot medic comes to the rescue.',
      'NOW AND THEN SOMEBODY REALLY FAINTS. KEEP TRYING THE AMBULANCE.',
    ],
  },
  kind: () => (onCall('medic') || CALLOUT.there === MEDIC.at + BRAKE ? 'call' : 'drill'),
  hello: 'NEE-NAW! A REAL ONE!',
  where: ['road'],
  hint: `QUICK! ${TAP} THE AMBULANCE!`,
  hinted: { passing: true },
  cast: ['caller', 'patient', 'medbot'],
  on: () => onCall('medic') || clock < MEDIC.at + MEDIC.stay,
  during() {
    if (onCall('medic')) {
      say('NEE-NAW! REAL PATIENT!', 'ambulance');
      return;
    }
    const a = stoodFor(MEDIC);
    if (a < 0 || MEDIC.more > a / EPISODE || a >= standsFor(MEDIC)) return; // It is already leaving.
    treat(++MEDIC.more * EPISODE - a);
  },
  start() {
    if (dispatched('medic', 'ambulance')) return;
    const { x } = ONROAD,
      { M } = lookingAt(),
      drive = brakingWay(MEDICONE.speed) * (ONROAD.turned ? -1 : 1),
      wait = pullUp(MEDIC, freeKerb(x + M - drive, M));
    if (wait === null) return false;
    MEDIC.more = 0;
    treat(wait + BRAKE);
  },
});
drives(MEDICONE);
