/* ---------- a click on the ice cream truck makes it stop, and the children nearby come running. The group is different each time ---------- */
// In the rows of our side of the street. PITCHES: where the truck stops, at a gap between parked cars, so that people can reach the window. ATWINDOW: where they stand, measured from the truck.
const PITCHES = [318, 105],
  ATWINDOW = [47, 62, 33, 76],
  TREATS = { crowd: [], back: -99 },
  SPRINT = 78,
  STROLL = 46;
const youngster = (o, near) => {
  const all = { ...o, poses: null },
    own = (y) => (near ? sizedAt(all, y) : all);
  return {
    // near: one of ours, from the garden. y: their row.
    runs: (s, y) => {
      const o = own(y),
        p = pose(o, footing(s / (stride(o.h) * (o.run ? 1.5 : 1))), person);
      return [p, ...p.hand];
    },
    waits: (y) => {
      const o = own(y);
      return [once((o.seen ||= {}), 'back', () => resident(o, 0, 1, true))];
    },
    eats: (f, y) => {
      const o = own(y),
        k = (o.h || 21) / 21;
      return [
        once((o.seen ||= {}), f, () => resident(o, f, 0)),
        (5 + [0, 1, 2, 1][f] * 1.1) * k,
        -17.4 * k,
      ];
    },
  };
};
const KIDS = [
  ...[0, 1].map((i) => ({
    name: 'sister' + i,
    ...youngster(SISTERS[i], true),
    at: [262 + (i ? 15 : -13), 402],
    free: () => kidsOut() && !playing(ESCAPE) && !engaged(['garden']),
  })),
  ...TEAM.map((o, i) => ({
    name: 'baseball' + i,
    far: true,
    ...youngster({ h: 17, top: o.top, leg: K.SNOW, skin: K.SKINA, hair: K.BROWN, hat: o.cap }),
    at: [o.x, o.y + NARROW],
    free: () =>
      GAME.kind !== 'smash' &&
      !(i === 0 && playing(LIBRARY)) &&
      !engaged([around(o.x, o.y + NARROW)]),
  })),
  {
    name: 'swing',
    far: true,
    ...youngster(BOY),
    at: [SWING.x, 278],
    free: () => SWING.home === 0 && !engaged([around(SWING.x, 278)]),
  },
  {
    name: 'lemonade',
    far: true,
    ...youngster(SELLER),
    at: [LEMONS - 1, 306],
    free: () => !LEMONCO.size && !engaged([around(LEMONS - 1, 306)]),
  },
];
const ORDERS = [
    'ONE OF EVERY FLAVOR, PLEASE. IT IS CALLED SAMPLING.',
    'CAN I GET THE LONG CONTEXT CONE?',
    'I WANT WHAT THEY ARE HAVING. DISTILLATION!',
    'SPRINKLES ARE JUST NOISE. ADD MORE NOISE.',
    'IS THERE A FREE TIER?',
  ],
  VENDOR = [
    'NO FINE TUNING. THESE WEIGHTS ARE FROZEN.',
    'ONE SCOOP PER REQUEST, KIDS.',
    'BRAIN FREEZE IS JUST A COLD START.',
    'TWO SCOOPS? THAT IS THE PRO PLAN.',
  ],
  NOSALE = [
    'MY DEMAND FORECAST WAS TRAINED ON JULY.',
    'ICE CREAM! ALSO AVAILABLE AS SOUP!',
    'ZERO CUSTOMERS. NOT EVEN ON THE FREE TIER.',
  ],
  PARENTS = [
    'THAT WAS SUPPOSED TO BE AFTER DINNER.',
    'WHO GAVE THEM MY CREDIT CARD?',
    'NOBODY TELL THEIR DENTIST.',
  ];
const canReach = (truck, aside) =>
  ATWINDOW.map((u) => truck + fromNose(u)).filter((x) => roomFor(x, 339 - aside)); // Places at the window that aren't blocked by a parked car.
function kidsCome({ at: truck, still: stopped, aside, box }, extra = 0) {
  // extra: how much longer it stays. truck: the position where it will stop. wait: the seconds until then.
  const spots = canReach(truck, aside),
    near = shuffled(KIDS.filter((k) => !HOMETIME.on && !isAway(k.name) && k.free())).filter(
      (_, i) => i < spots.length && (!i || Math.random() < 0.6),
    );
  TREATS.crowd = near.map((k, i) => {
    // Nobody steps onto the road before the truck stands still.
    const there = wayTo(k.at, [spots[i], 339 - aside + (i & 1)], { more: [box, AROUNDHIM] }),
      takes = there.long / SPRINT,
      sets = Math.max(clock + 0.5 + i * 0.3, stopped + (k.far ? 1.5 : 0.3) + i * 0.2 - takes);
    return { ...k, there, sets, comes: sets + takes };
  });
  const ready = Math.max(stopped + 1, ...TREATS.crowd.map((k) => k.comes)),
    off = ready + 6.2 + extra;
  TREATS.crowd.forEach((k, i) => {
    k.served = ready + 1.6 + i * 0.6;
    k.leaves = off + (k.far ? 1.7 : 0.3) + i * 0.3;
    k.back = k.leaves + k.there.long / STROLL;
  });
  TREATS.back = Math.max(clock, ...TREATS.crowd.map((k) => k.back));
  return { ready, off };
}
const CONE = drawing(5, 8, 2, 6, (p) => {
  p.box(-1, -2, 2, 0, K.TAN, 5);
  p.put(0, 0, K.TAN, 4);
  p.ell(0.5, -3.4, 2, 1.8, K.PINK, 6);
  p.put(0, -5, K.RED, 5);
});
// Nobody waits in the rain. Everybody who is there or on the way goes home.
function rainedOff(t) {
  if (!HOMETIME.rain || !firstIn(TREATS, 'rained', DRIZZLE.began)) return;
  if (t >= TREATS.back) return;
  const names = TREATS.crowd.map((k) => k.name);
  TREATS.crowd = TREATS.crowd.filter((k) => t >= k.sets && t < k.back);
  TREATS.crowd.forEach((k, i) => {
    if (t > k.leaves) return;
    const { long } = k.there,
      s = Math.min(long, (t - k.sets) * SPRINT);
    k.leaves = s < long ? t - (long - s) / STROLL : t + 0.4 + i * 0.3;
    k.back = k.leaves + long / STROLL;
  });
  TREATS.back = Math.max(t, ...TREATS.crowd.map((k) => k.back));
  if (playing(TREAT, t)) {
    TREAT.stay = t + 5 - TREAT.at;
    sayings = sayings.filter((b) => b.t0 <= t || (b.name !== 'car9' && !names.includes(b.name)));
    say(nextLine(NOSALE), 'car9', 1.6);
  }
}
const CONEKIDS = afoot(
  (t) =>
    rainedOff(t) ||
    TREATS.crowd
      .filter((k) => t >= k.sets && t < k.back)
      .map((k) => {
        const { x, y, d, walked, there } = thereAndBack(k.there, t, {
            sets: k.sets,
            home: k.leaves,
            speed: SPRINT,
            back: STROLL,
          }) || { ...k.there.at(0), d: 1, walked: 0 },
          got = t > k.served,
          runs = !there;
        const [p, hx, hy] = runs ? k.runs(walked, y) : got ? k.eats((t * 2.4) & 3, y) : k.waits(y);
        return {
          x,
          y,
          p,
          d: runs ? d : 1,
          name: k.name,
          tall: 20,
          then(X, Y, d) {
            if (got) blit(CONE, X + d * hx, Y + hy);
          },
        };
      }),
);
trips(() => TREATS.crowd.map((k) => ({ name: k.name, from: k.sets, back: k.back })), CONEKIDS);
gag('car9', {
  colour: 'pink',
  title: 'I SCREAM, YOU SCREAM',
  about: 'The ice cream truck stops, and kids come running from everywhere.',
  kinds: {
    cone: ['ONE TRUCK', 'Just the one.'],
    war: [
      'RACE TO ZERO',
      'A second ice cream truck turned up, and they undercut each other.',
      'THERE IS MORE THAN ONE ICE CREAM TRUCK IN THIS TOWN.',
    ],
  },
  kind: () => (playing(PRICEWAR) ? 'war' : 'cone'),
  where: ['road'],
  hint: 'LISTEN! THE ICE CREAM TRUCK!',
  hinted: { passing: true },
  on: TREAT,
  during: VENDOR,
  start({ n, z, cx }) {
    const war = oneOf(WARDECK, [true, false]) && !HOMETIME.on,
      { M } = lookingAt(),
      x = z.x0,
      pitch = (p) =>
        (ONROAD.turned ? p > x + M + brakingWay(72) : p < x + M - brakingWay(72)) &&
        p - M > 4 &&
        p - M + 100 < W,
      spot =
        war && W < 320
          ? inView(ONROAD.turned ? W - 102 : 6)
          : (PITCHES.find(
              (p) =>
                (pitch(p) && (ONROAD.turned ? p - M > 106 : p - M + 204 < W)) || (!war && pitch(p)),
            ) ??
            PITCHES.find(pitch) ??
            x + M),
      park = parkAt(
        TREAT,
        spot,
        (at, aside) => !(war && aside) && canReach(at, aside).length === ATWINDOW.length,
      );
    if (!park) return false;
    const { ready, off } = kidsCome(park, war ? 13 : 0),
      { crowd } = TREATS;
    Object.assign(PRICEWAR, {
      at: war && crowd.length ? Math.max(clock + 0.1, ready - 2) : -99,
      stay: 99,
      behind: W + 20,
    });
    const girls = crowd.some((k) => /sister/.test(k.name)),
      lead = crowd.reduce((a, b) => (!a || b.comes < a.comes ? b : a), null);
    TREAT.stay = off - TREAT.at;
    spray(cx, z.y0, 16, [-22, 22], [-36, -16], paints(6, TULIP, DAFF, WHITE, SLATE), {
      g: 50,
      s: 2,
    });
    if (playing(PRICEWAR, ready + 1)) {
      const r = ready - clock + 2.6;
      PRICEWAR.stay = off - PRICEWAR.at;
      play([
        [n, 'ICE CREAM!'],
        [lead.name, 'ICE CREAM!!!', 0.8],
        [n, 'FIVE DOLLARS A SCOOP!', r - 1.8],
        ['rivaltruck', 'FOUR DOLLARS!', r + 0.9],
        [n, 'TWO!', r + 2.9],
        ['rivaltruck', 'ONE!', r + 4.4],
        [n, 'FREE!', r + 5.9],
        ['rivaltruck', 'I WILL PAY YOU A DOLLAR!', r + 7.4],
        [n, 'TWO DOLLARS! AND SPRINKLES!', r + 10],
        [
          lead.name,
          nextLine(['I AM RICH. AND VERY COLD.', 'I AM RETIRING AT NINE.'], 'rich'),
          r + 12.4,
        ],
        [
          'kory',
          nextLine(
            ['SO THAT IS HOW API PRICING WORKS.', 'A RACE TO ZERO. WITH SPRINKLES.'],
            'apiprice',
          ),
          r + 14.6,
        ],
      ]);
      return;
    }
    play([
      [n, 'ICE CREAM!'],
      ...(lead
        ? [
            [lead.name, 'ICE CREAM!!!', 0.8],
            [lead.name, nextLine(ORDERS, 'orders'), ready - clock + 0.3],
            [n, nextLine(VENDOR, 'vendor'), ready - clock + 2.6],
            ...(girls ? [['picnic', nextLine(PARENTS, 'parents'), ready - clock + 4.8]] : []),
          ]
        : [
            [
              n,
              HOMETIME.rain ? nextLine(NOSALE) : 'HELLO? ANYBODY? THIS IS A VERY COLD START.',
              park.wait + 1.6,
            ],
          ]),
    ]);
  },
});

clicks({
  rivaltruck: lines(
    'SAME ICE CREAM. DIFFERENT TRUCK.',
    'WE LOSE MONEY ON EVERY CONE. BUT THE VOLUME!',
  ),
});
