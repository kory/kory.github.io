/* ---------- deliveries and rides. Both vehicles stop at any house, and one person walks between the car and the door ---------- */
const RIDELIGHT = fixture({ power: POWER.BATTERY, light: [44, 1] });
// The position beside a car. at: the left end of the car. Row 339 is on our side of it, 324 on the far side. Drivers use the left side and passengers the right. If the car has pulled in (aside), both are further up, and the far side is the sidewalk.
const besideCar = (at, u, left, aside) => [
  at + fromNose(u),
  left !== ONROAD.turned ? 339 - aside : aside ? 309 : 324,
];
// The car stops near one of the visible doors. Returns {door, d, way: from the car to the door, still: when it stands}, or null.
function curbside(stop, u, left, across = false) {
  // across: it blocks the driveway of the garage.
  const door = doorsInView(10).find((i) => !across || Math.abs(DOORS[i].x - DRIVEWAY) < 120);
  if (door === undefined) return null;
  const d = DOORS[door],
    long = bodyOf(ONROAD.c);
  const park = parkAt(
    stop,
    across ? DRIVEWAY : clamp(d.x - long / 2, inView(6), inView(W - long - 6)),
    (at, aside) => roomFor(...besideCar(at, u, left, aside), 6),
    across && [[DRIVEWAY, DRIVEWAY]],
  );
  if (!park) return null;
  return {
    ...park,
    door,
    d,
    way: wayTo(besideCar(park.at, u, left, park.aside), doorstep(door, 0, 1), { more: [park.box] }),
  };
}

/* ---------- food delivery, only after dark ---------- */
const FOODGUY = {
    h: 24,
    top: K.CREAM,
    leg: K.DENIM,
    skin: K.SKINC,
    hair: K.INK,
    hat: K.MOSS,
    lead: 1,
  },
  HANDSFREE = { ...FOODGUY, lead: 0 },
  DINNER = act(0, { plan: null, door: 0, eaten: 0 }),
  DINNERSTOP = stops(8);
const TAKEOUT = drawing(9, 11, 4, 10, (p) => {
  p.box(-3, -7, 4, 1, K.TAN, 5);
  p.box(-3, -7, 4, -6, K.TAN, 6.6);
  p.box(3, -6, 4, 1, K.TAN, 3.4);
  p.line(-1, -9, 1, -9, K.BROWN, 5);
  p.put(-2, -8, K.BROWN, 5);
  p.put(2, -8, K.BROWN, 5);
  p.box(-1, -4, 2, -2, K.KELLY, 5);
});
const EATING = [
  [
    'LEAVE IT AT THE DOOR. SAY NOTHING.',
    'IT IS FROM THE PLACE ON THE CORNER. I CAN SEE IT FROM HERE.',
    'LAST MILE DELIVERY. IT WAS ONE BLOCK.',
  ],
  [
    'ONE BURRITO. FOUR FEES.',
    'THE FRIES ARE COLD. THE APP SAYS THEY ARE HOT.',
    'HE TRUSTS THE MODEL.',
  ],
  [
    'PHOTO TAKEN. IT WAS MY THUMB.',
    'I ORDERED SUSHI. THIS IS A CHARGER.',
    'CLOSE ENOUGH. SAME EMBEDDING.',
  ],
];
// eaten: when somebody has taken the food inside.
const takesFood = (still, door, plan) =>
  getsOut(DINNER, DINNERSTOP, still, plan, {
    door,
    stay: plan.secs + 9,
    eaten: still + STEPS_OUT + plan.when('back') + 3.4,
  });
function dropFood() {
  const across =
    !shutter.open &&
    !GARAGE.out &&
    !playing(SAWING) &&
    reachable(DRIVEWAY) &&
    oneOf(PARKSBADLY, [true, false]);
  const o = curbside(DINNERSTOP, 25, true, across);
  if (!o) return false;
  if (across && o.aside) return inTheWayOf(o);
  const { door, d, way, still, wait } = o,
    front = doorstep(door, 0, 1);
  const t = takesFood(
      still,
      door,
      errand(
        [
          { way, speed: 44, doing: 'bring' },
          { at: front, secs: 1.3, doing: 'drop' },
          { at: front, secs: 1.9, doing: 'photo' },
          { way, from: 1, to: 0, speed: 58, doing: 'back' },
        ],
        true,
      ),
    ),
    [first, second, third] = nextLine(EATING, 'dinners');
  play([
    ['eats', '1 MILE. ONLY $$$$$$$$.', wait + 0.4],
    ['foodguy', first, t('drop') + 0.2],
    ['door' + door, second, t('back') + 2.6],
    ['kory', third, t('back') + 5.6],
  ]);
  return true;
}
/* ---------- the same, but the car blocks a driveway. The garage opens, and its owner complains ---------- */
const DRIVEWAY = 251,
  STANDOFF = act(0, { plan: null }),
  PARKSBADLY = [],
  IRATE = [18, 20, 22, 24].map((h) => ({
    h,
    top: K.RED,
    leg: K.SKINA,
    skin: K.SKINA,
    hair: K.GREY,
    silver: 1,
    coat: 1,
    slim: 1.25,
  })),
  POINTING = IRATE.map((o) => ({ ...o, lead: 1 })); // He gets larger as he comes closer. He wears a bathrobe.
// i: the man. f: the courier. k: Kory.
const ROWS_OVER_IT = [
  [
    ['i', 'HEY! THAT IS A DRIVEWAY!'],
    ['f', 'TWO SECONDS!'],
    ['i', 'THAT WAS TWO SECONDS AGO!'],
    ['f', 'DO YOU WANT A FRY?'],
    ['i', '...TWO FRIES.'],
    ['k', 'DEADLOCK RESOLVED. COST: TWO FRIES.'],
  ],
  [
    ['i', 'MOVE! THE! CAR!'],
    ['f', 'AN AI SAID I CAN PARK HERE!'],
    ['i', 'IT MADE THAT UP!'],
    ['f', 'IT SOUNDED VERY SURE.'],
    ['i', 'SO DO I!'],
    ['k', 'TWO MODELS. NO GROUND TRUTH.'],
  ],
  [
    ['i', 'CAN YOU NOT READ? NO PARKING!'],
    ['f', 'I AM NOT PARKING. I AM PAUSING.'],
    ['i', 'I AM CALLING SOMEBODY!'],
    ['f', 'IS IT FOR DELIVERY?'],
    ['i', 'OUT!'],
    ['k', 'BLOCKING CALL. SHOULD HAVE BEEN ASYNC.'],
  ],
];
function inTheWayOf({ door, d, way, still, at: car, aside, wait, box }) {
  const front = doorstep(door, 0, 1),
    at = still + STEPS_OUT,
    side = ONROAD.turned ? -1 : 1,
    [cx, cy] = besideCar(car, 25, true, aside),
    spot = [cx + side * 19, 303];
  const inside = route([
      [269, 242 + NARROW],
      [286, 242 + NARROW],
    ]),
    over = wayTo([286, 243 + NARROW], spot, { more: [box] }),
    comes = [
      { way: inside, speed: 22, doing: 'inside' },
      { way: over, speed: 46, doing: 'comes' },
    ];
  const opens = at + 1.4,
    there = opens + 1.1 + errand(comes).secs,
    script = nextLine(ROWS_OVER_IT, 'rows'),
    done = there + 5 * 2.5,
    bring = [
      { way, speed: 44, doing: 'bring' },
      { at: front, secs: 1.3, doing: 'drop' },
      { at: front, secs: 0.8, doing: 'photo' },
      { way, from: 1, to: 0, speed: 64, doing: 'back' },
    ];
  const plan = errand(
    [
      ...bring,
      {
        at: [cx, cy],
        secs: Math.max(0.6, done - at - errand(bring).secs),
        d: side,
        doing: 'argue',
      },
    ],
    true,
  );
  takesFood(still, door, plan);
  const leaves = at + plan.secs + 2.2,
    his = errand([
      ...comes,
      { at: spot, secs: leaves - there, d: -side, doing: 'yell' },
      { way: over, from: 1, to: 0, speed: 30, doing: 'goes' },
      { way: inside, from: 1, to: 0, speed: 22, doing: 'inside' },
    ]);
  Object.assign(STANDOFF, { plan: his, at: opens, stay: 1.1 + his.secs + 0.3 });
  play([
    ['eats', '1 MILE. ONLY $$$$$$$$.', wait + 0.4],
    ['garage', 'HONK! HONK!', opens - clock + 0.9],
    ...script.map(([who, text], i) => [
      { i: 'irate', f: 'foodguy', k: 'kory' }[who],
      text,
      there - clock - 0.6 + i * 2.5,
    ]),
  ]);
  return true;
}
afoot((t) => {
  const b = STANDOFF,
    a = t - b.at - 1.1,
    on = playing(b, t);
  if (on && firstIn(b, 'opens')) Object.assign(shutter, { open: true, at: t, secs: b.stay });
  const o = on && b.plan.now(a);
  if (!o) return [];
  const n = clamp(Math.floor((o.y - 266) / 11), 0, 3),
    who = IRATE[n],
    step = o.moving ? footing(o.walked / stride(who.h)) : -1,
    up = o.doing === 'yell' && (t * 1.9) % 1 < 0.55;
  if (o.doing === 'inside')
    return [
      {
        x: o.x,
        y: o.y,
        name: 'irate',
        tall: 16,
        then: (X, Y) =>
          inGarage(lookingAt().M, () => cast(pose(stooped(who), step, person), X, Y, o.d)),
      },
    ];
  return [
    {
      x: o.x,
      y: o.y,
      d: o.d,
      p: pose(up ? POINTING[n] : who, step, person),
      name: 'irate',
      tall: who.h,
      hop: up && (t * 1.9) % 1 < 0.15 ? 1 : 0,
      then(X, Y) {
        // The belt, and enough light to see who is speaking.
        fill(
          X - 2,
          X + 3,
          Y - Math.round(who.h * 0.5),
          Y - Math.round(who.h * 0.5) + 1,
          ink(K.SNOW, 6),
        );
        RIDELIGHT.shine(X, Y - 12, Y + 6);
      },
    },
  ];
});
afoot((t) => {
  const f = DINNER,
    a = t - f.at;
  if (!f.plan || a < -STEPS_OUT || a > f.stay) return [];
  const o = f.plan.now(a),
    d = DOORS[f.door],
    all = [],
    has = o && o.doing === 'bring';
  if (t > f.eaten - 2.2 && firstIn(f, 'opens')) answer(f.door, true); // Somebody fetches the food as soon as nobody is watching.
  if (!has && t < f.eaten) all.push({ x: d.x + 9, y: d.foot + NARROW + 1.5, p: TAKEOUT });
  if (o)
    all.push({
      ...o,
      who: has || o.doing === 'photo' ? FOODGUY : HANDSFREE,
      name: 'foodguy',
      tall: 24,
      then(X, Y, d, L, [x, y]) {
        if (has) blit(TAKEOUT, x + d, y + 9 + (o.moving && (t * 7) & 1 ? 1 : 0));
        if (o.doing === 'photo') {
          fill(x, x + 2, y - 3, y + 1, ink(K.INK, 2));
          if (NIGHT.level) light(x, y - 2, 26, [0.7, 0.85, 1], 0.5 * NIGHT.level, Y);
        } // The light of his phone.
      },
    });
  return all;
});
gag('eats', {
  walks: true,
  colour: 'green',
  title: 'SOMEBODY ORDERED FRIES',
  about: "The Uber Eats driver brings somebody's dinner.",
  kinds: {
    door: ['LEFT AT THE DOOR', 'The driver leaves it at the door and takes a photo.'],
    blocked: [
      'BLOCKING CALL',
      'The driver blocks a driveway, and the neighbor comes out in his bathrobe to yell.',
    ],
  },
  kind: () => (STANDOFF.at > DINNERSTOP.at ? 'blocked' : 'door'),
  hello: 'I THINK THIS IS THE HOUSE.',
  where: ['road'],
  rides: EATSCAR,
  hint: 'SOMEBODY ORDERED FRIES AGAIN.',
  hinted: { passing: true },
  on: [DINNERSTOP, STANDOFF],
  during: ['IT IS NOT MY FOOD.', 'I ATE ONE FRY. FOR QUALITY.'],
  start: () => dropFood(),
});

/* ---------- a ride: somebody is picked up or brought home ---------- */
const FARES = [
  { h: 25, top: K.TEAL, leg: K.INK, skin: K.SKINB, hair: K.INK, bag: K.PLUM },
  { h: 23, top: K.RED, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, long: 1 },
  { h: 26, top: K.GREY, leg: K.TAN, skin: K.SKINC, hair: K.INK, shades: 1 },
  { h: 24, top: K.PLUM, leg: K.INK, skin: K.SKINA, hair: K.AUBURN, bun: 1, bag: K.TEAL },
  { h: 22, top: K.MOSS, leg: K.DENIM, skin: K.SKINA, hair: K.GREY, hat: K.TAN },
].map((o) => ({ ...o, lead: 1 }));
const RIDE = act(0, { way: null, home: false, door: 0, who: FARES[0] }),
  RIDESTOP = stops(8),
  HURRIED = 42;
// c: the car. r: the passenger. k: Kory.
const PICKUPS = [
    [
      ['c', 'I AM OUTSIDE.'],
      ['r', 'SO AM I. WHERE ARE YOU?'],
      ['c', 'BEHIND YOU.'],
      ['k', 'TWO AGENTS. ZERO COORDINATION.'],
    ],
    [
      ['c', 'AIRPORT?'],
      ['r', 'NO. THAT HOUSE OVER THERE.'],
      ['c', '...THAT IS FOUR DOORS DOWN.'],
      ['r', 'IT LOOKED LIKE RAIN.'],
    ],
    [
      ['c', 'QUIET RIDE OR CHATTY RIDE?'],
      ['r', 'WHAT DOES CHATTY COST?'],
      ['c', 'YOUR SANITY.'],
      ['k', 'TEMPERATURE SET TO ONE.'],
    ],
  ],
  DROPOFFS = [
    [
      ['c', 'FIVE STARS?'],
      ['r', 'YOU MISSED THREE EXITS.'],
      ['c', 'I WAS EXPLORING.'],
      ['k', 'EXPLORE VERSUS EXPLOIT. CLASSIC.'],
    ],
    [
      ['r', 'THANKS! LOVED THE PODCAST!'],
      ['c', 'THAT WAS ME TALKING.'],
      ['r', 'OH.'],
      ['k', 'ONE STAR. WOULD LISTEN AGAIN.'],
    ],
    [
      ['c', 'THAT WILL BE 94 DOLLARS.'],
      ['r', 'FOR SIX BLOCKS?'],
      ['c', 'SURGE PRICING. SOMEBODY SNEEZED.'],
      ['k', 'SUPPLY, DEMAND, AND VIBES.'],
    ],
  ];
function giveRide() {
  const o = curbside(RIDESTOP, 44, false);
  if (!o) return false;
  const { door, way, still, wait } = o,
    home = Math.random() < 0.5,
    takes = way.long / HURRIED,
    at = still + (home ? STEPS_OUT + 0.1 : 1.6),
    name = RIDECARS.indexOf(ONROAD.c) === 1 ? 'lyft' : 'uber';
  Object.assign(RIDE, {
    way,
    home,
    door,
    who: freshPick(FARES),
    at,
    stay: takes + STEPS_OUT + 0.2,
  });
  const script = nextLine(home ? DROPOFFS : PICKUPS, 'rides' + home),
    first = home ? at - clock + 0.4 : wait + 0.5;
  leavesAt(RIDESTOP, Math.max(at + takes + STEPS_OUT + 0.2, clock + first + 6.1));
  play(
    script.map(([who, text], i) => [
      { c: name, r: 'rider', k: 'kory' }[who],
      text,
      first + i * 2.5,
    ]),
  );
  return true;
}
afoot((t) => {
  const r = RIDE,
    a = t - r.at;
  if (!r.way || a > r.stay || a < -STEPS_OUT) return [];
  const takes = r.stay - STEPS_OUT - 0.2,
    s = clamp((r.home ? a : takes - a) / takes) * r.way.long,
    inside = r.home ? aboard(a) : aboard(Math.max(a, 0), takes);
  if (r.home ? a > takes : a < 0) return r.home ? [] : [comesOutOf(r.door)];
  return [
    {
      ...strides(r.way, s, !r.home),
      who: r.who,
      door: r.door,
      name: 'rider',
      inside,
      then(X, Y, d, L, [x, y]) {
        fill(x, x + 1, y - 3, y, ink(K.INK, 2));
        if (NIGHT.level) light(x, y - 2, 22, [0.7, 0.85, 1], 0.4 * NIGHT.level, Y);
      },
    },
  ]; // The passenger looks at the phone all the way.
});
const rideUp = () => summon(freshPick(RIDECARS), giveRide, ['road']);
surprise(rideUp);
surprise(() => (NIGHT.level > 0.5 ? summon(EATSCAR, dropFood, ['road']) : rideUp()));
const DRIVERSAY = [
  'MY OTHER CAR IS ALSO A CAR.',
  'I HAVE A 4.97. DO NOT ASK ABOUT THE .03.',
  'WATER? GUM? CRYPTO ADVICE?',
  'I DRIVE FOR BOTH. THEY DO NOT KNOW.',
];
gag(['uber', 'lyft'], {
  walks: true,
  colour: [44, 44, 52],
  title: 'FIVE STARS',
  about: 'An Uber or a Lyft stops for somebody.',
  kinds: {
    away: ['PICKUP', 'Somebody runs out of the house and gets in.'],
    home: ['DROPOFF', 'Somebody gets out and goes home.'],
  },
  kind: () => (RIDE.home ? 'home' : 'away'),
  hello: 'RIDE FOR... SOMEBODY?',
  where: ['road'],
  rides: RIDECARS,
  hint: 'SOMEBODY CALLED A CAR.',
  hinted: { passing: true },
  on: RIDESTOP,
  before: [DRIVERSAY],
  during: DRIVERSAY,
  busy: DRIVERSAY,
  start: () => giveRide(),
});
clicks({
  irate: lines(
    'IT IS PAINTED ON THE CURB!',
    'I HAVE LIVED HERE FOR 30 YEARS!',
    'I JUST WANT TO GO TO THE HARDWARE STORE.',
  ),
  foodguy: lines(
    'DO NOT TALK TO ME. TALK TO THE APP.',
    'I HAVE SEEN WHAT PEOPLE EAT AT 11 PM.',
    'THE SODA IS SEPARATE. IT IS ALWAYS SEPARATE.',
  ),
  rider: lines(
    'IT SAYS HE IS ARRIVING NOW.',
    'I COULD HAVE WALKED. BUT I DID NOT.',
    'WHICH ONE IS A CAMRY?',
  ),
});
occupies(() => DINNER.door, DINNER);
occupies(() => RIDE.door, RIDE);
