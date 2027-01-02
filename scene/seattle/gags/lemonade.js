/* ---------- a lemonade stand on the far side of the street. Each click is another round of funding: a booth, an office, more floors, a tower. Then the bubble bursts (popsOpen), and only a girl with a pitcher is left ---------- */
const SELLER = {
    h: 15,
    top: K.PINK,
    leg: K.TEAL,
    skin: K.SKINA,
    hair: K.AUBURN,
    bun: 1,
    poses: {},
  },
  FOUNDER = { ...SELLER, top: K.INK, leg: K.INK, poses: {} };
const atStand = (p) => {
  p.box(-10, -9, 10, -1, K.GOLD, 6);
  p.box(-11, -11, 11, -9, K.SNOW, 7);
  for (let x = -9; x < 9; x += 4) p.box(x, -9, x + 2, -1, K.CREAM, 6);
  p.box(-6, -7, 6, -3, K.SNOW, 7);
  for (const x of [-4, -2, 0, 2]) p.put(x + 1, -5, K.RED, 5);
  p.box(5, -15, 9, -11, K.GOLD, 7);
  p.box(5, -15, 9, -14, K.SNOW, 7);
  p.box(-9, -13, -7, -11, K.GOLD, 7);
  p.box(-6, -13, -4, -11, K.GOLD, 7);
};
const STAND = drawing(26, 26, 13, 24, atStand),
  LEMONCO = act(25.5, { stage: 0, size: 0, seen: 0, grew: -99, popped: true, fired: [] }),
  POPSAT = 13.4,
  LOBBY = 24,
  STOREY = 9,
  STOREYS = 14,
  LEMONLIGHT = fixture({ light: [46, 0.5] }); // The stand uses the same power grid as the houses.
// The first round buys a second table, a striped awning, and an espresso machine.
const boothArt = drawing(50, 42, 25, 40, (p) => {
  for (const x of [-22, 21]) p.box(x, -32, x + 1, 0, K.GREY, 5);
  atStand(p);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -21 : 12;
    p.box(x, -9, x + 9, -1, K.GOLD, 5);
    p.box(x - 1, -11, x + 10, -9, K.SNOW, 7);
  }
  p.box(13, -18, 20, -11, K.GREY, 5);
  p.box(13, -19, 20, -17, K.GREY, 7);
  p.box(15, -14, 18, -11, K.INK, 2);
  p.put(14, -16, K.RED, 6);
  for (const x of [-19, -16]) p.box(x, -14, x + 2, -11, K.GOLD, 7);
  for (let x = -24; x < 24; x++) {
    const q = (x + 24) % 8 < 4;
    p.box(x, -36, x + 1, -29 + ((((x + 24) % 8) % 4) % 3 ? 1 : 0), q ? K.GOLD : K.SNOW, q ? 6 : 7);
  }
  p.box(-24, -37, 24, -36, K.SNOW, 7);
});
// The ground floor with the company's name above the door, and ping pong inside. stage: the current name of the company.
const lobbyArt = sheet(50, LOBBY + 4, 25, LOBBY + 2, (p, stage) => {
  p.box(-23, -LOBBY, 23, 0, K.SNOW, 6);
  p.box(-21, -14, 21, -1, GLASS, (x, y) => 3.4 + ((x + y) % 13 < 2 ? 2 : 0));
  for (const x of [-21, -7, 7, 20]) p.box(x, -14, x + 1, 0, K.SNOW, 7);
  p.box(-23, -1, 23, 0, K.GREY, 4);
  LEMONLIGHT.paint(p, () => p.box(-5, -12, 6, -1, LAMP, 5.6));
  p.box(0, -12, 1, -1, K.SNOW, 7); // the door
  p.box(-19, -6, -9, -5, K.KELLY, 6);
  p.box(-15, -8, -14, -6, K.SNOW, 7);
  for (const x of [-18, -11]) p.box(x, -5, x + 1, -1, K.GREY, 6);
  p.put(-12, -9, K.SNOW, 7); // the table, the net, and the ball
  p.box(10, -6, 18, -4, K.RED, 5);
  p.box(10, -4, 18, -2, K.RED, 4);
  p.box(12, -11, 17, -8, K.GOLD, 6); // A beanbag and a picture of a lemon.
  p.box(-23, -LOBBY, 23, -15, K.GOLD, 6);
  p.box(-23, -LOBBY, 23, -LOBBY + 1, K.SNOW, 7);
  centred(
    ['LEMONADE', 'LEMON LABS', 'LEMON AI'][stage],
    0,
    -LOBBY + 2,
    (x, y) => p.put(x, y, K.INK, 1),
    3,
  );
});
// All possible floors. They rise from behind the sign, and somebody always works late.
const towerArt = drawing(48, STOREYS * STOREY + 6, 24, STOREYS * STOREY + 4, (p) => {
    for (let n = 0; n < STOREYS; n++) {
      const y = -(n + 1) * STOREY;
      p.box(-21, y, 21, y + STOREY, K.SNOW, (x) => (x > 16 ? 4 : 6.4));
      for (let i = 0; i < 6; i++) {
        const x = (-19 + i * 6.5) | 0,
          late = cell(n * 7 + i, 951) > 0.62;
        const pane = () =>
          p.box(x, y + 2, x + 5, y + 8, late ? LAMP : AZURE, (u, v) =>
            late ? 6 : 5.6 - (v - y) * 0.2 + ((u + v) % 9 < 2 ? 1.2 : 0),
          );
        if (late) LEMONLIGHT.paint(p, pane);
        else pane();
      }
      p.box(-21, y, 21, y + 1, K.GOLD, 5.6);
    }
    const top = -STOREYS * STOREY;
    p.box(-22, top - 2, 22, top, K.GOLD, 6.4);
  }),
  towerShade = sheet(
    48,
    STOREYS * STOREY + LOBBY + 6,
    24,
    STOREYS * STOREY + LOBBY + 4,
    (p, floors) => p.box(-22, -LOBBY - floors * STOREY, 22, 0, K.INK, 2),
  );
const lemonBall = sheet(52, 44, 26, 40, (p, r) => {
  // A balloon that is lit from inside.
  p.line(0, 0, 0, -3, K.INK, 3);
  const y = -3 - r * 0.84;
  p.ell(0, y, r, r * 0.8, K.GLOW, 5.4);
  p.ell(r * 0.96, y, r * 0.2 + 0.6, r * 0.2 + 0.6, K.GLOW, 5);
  p.ell(-r * 0.96, y, r * 0.16 + 0.6, r * 0.16 + 0.6, K.GLOW, 5);
  p.ell(-r * 0.35, y - r * 0.36, r * 0.26, r * 0.16, K.SNOW, 7, 0, 0);
  p.line(r * 0.2, y - r * 0.8, r * 0.7, y - r * 1.05, K.KELLY, 5, 2);
});
const deskBox = drawing(11, 12, 5, 10, (p) => {
  p.box(-4, -5, 5, 1, K.TAN, 5);
  p.box(-4, -5, 5, -4, K.TAN, 6.6);
  p.line(-2, -5, -3, -9, K.KELLY, 5);
  p.line(-2, -5, 0, -8, K.KELLY, 6);
  p.box(2, -8, 4, -5, K.GOLD, 6);
}); // A potted plant and a mug with a lemon on it, from an office desk.
const LETGO = [
  { h: 25, top: K.TEAL, leg: K.DENIM, skin: K.SKINC, hair: K.INK, lead: 1 },
  { h: 23, top: K.GREY, leg: K.INK, skin: K.SKINA, hair: K.BLOND, long: 1, lead: 1 },
  { h: 26, top: K.GREY, leg: K.TAN, skin: K.SKINB, hair: K.BROWN, lead: 1 },
  { h: 24, top: K.GOLD, leg: K.DENIM, skin: K.SKINA, hair: K.AUBURN, lead: 1 },
];
// The number of floors above the lobby and the height of the roof. size: 0 stand, 1 booth, 2 lobby, 3 and 4 add more floors.
const floorsAt = (size) =>
    size <= 2 ? 0 : size <= 3 ? (size - 2) * 5 : 5 + (size - 3) * (STOREYS - 5),
  roofAt = (size) => clamp(size - 1) * LOBBY + floorsAt(size) * STOREY;
const hyped = (t) => playing(LEMONCO, t) && t - LEMONCO.at < POPSAT;
onto('farPavement', (t, L) => {
  const c = LEMONCO,
    dt = Math.min(0.1, tick(c, t)),
    a = t - c.at,
    goal = hyped(t) ? 4 : c.stage,
    X = LEMONS - L,
    Y = 294 + oy;
  c.size =
    c.size < goal
      ? Math.min(goal, c.size + dt * (c.size < 2 ? 1.5 : 0.8))
      : Math.max(goal, c.size - dt * 1.9);
  const { size } = c,
    sinks = size > goal && size > 1,
    roof = roofAt(size),
    shaking = sinks ? Math.round(Math.sin(t * 40) * 1.4) : 0,
    asked = ago('lemonade'),
    f = asked < 3 || hyped(t) ? 1 + ((t * 5) & 1) * 2 : 0;
  if (playing(c, t) && a >= POPSAT && !c.popped) {
    c.popped = true;
    popsOpen(X + 8, Y - roof - 16);
  }
  if (!onScreen(X, 30)) return;
  const she = () => {
    if (isAway('lemonade', t)) return;
    const o = size > 1.5 ? FOUNDER : dressed(SELLER),
      p = once((o.poses ||= {}), f, () => resident(o, f, !f));
    if (roof < 1) place(p, X - 1, Y - 5, 1, L);
    else
      worthSeeing(Y, () =>
        groundedAt(Y - 1, () =>
          cast(
            p,
            X - 1 - Math.round(clamp(size - 1) * 15) + shaking,
            Y - Math.round(Math.max(5, roof)),
            1,
          ),
        ),
      );
  };
  if (size === 0) {
    she();
    named('lemonade', () => place(STAND, X, Y, 1, L));
    return;
  }
  const floors = floorsAt(size),
    lobby = clamp(size - 1),
    tall = Math.round(roof);
  if (lobby > 0.5) throwShade(towerShade(Math.round(floors)), X, Y, 1, L);
  else throwShade(size > 0.5 ? boothArt : STAND, X, Y, 1, L);
  worthSeeing(Y, () => {
    she();
    groundedAt(Y, () => {
      if (size < 2) {
        if (size < 1) tucked(STAND, X, Y, Y + 1);
        tucked(
          boothArt,
          X,
          Y + Math.round(size < 1 ? (1 - smooth(0, 1, size)) * 38 : lobby * 38),
          Y + 1,
        );
      }
      if (floors > 0)
        tucked(
          towerArt,
          X + shaking,
          Y - LOBBY + Math.round((STOREYS - floors) * STOREY),
          Y - LOBBY + 1,
        );
      if (lobby > 0)
        tucked(
          lobbyArt(clamp(Math.ceil(size - 0.05) - 2, 0, 2)),
          X + shaking,
          Y + Math.round((1 - lobby) * (LOBBY + 2)),
          Y + 1,
        );
      if (size > 3.2 && !c.popped) {
        const r = Math.round(4 + smooth(2.5, POPSAT, a) * 14),
          sways = Math.sin(t * 1.7) * 1.4 * (r / 18);
        cast(lemonBall(r), Math.round(X + 9 + sways), Y - tall, 1);
        if (NIGHT.lamps)
          LEMONLIGHT.shine(X + 9, Y - tall - r, Y + 1, { much: 0.25, reach: 20 + r * 2 });
        zone('lemonball', X + 9 - r, Y - tall - r * 2, X + 9 + r, Y - tall);
      }
    });
    if (sinks)
      for (const s of [-1, 1])
        stream(
          t,
          9,
          1.1,
          (q, i) =>
            puff(
              X + s * (20 + q * 26 * cell(i, 953)),
              Y - 3 - q * 16 * cell(i, 954),
              4 + q * 9,
              3 + q * 6,
              ink(K.SNOW, 5),
              10 * (1 - q),
            ),
          952 + s,
        ); // The parts that fly around when it bursts.
  });
  zone('lemonade', X - 22, Y - Math.max(20, tall + 17), X + 22, Y);
});
// Pips, peel and slices all over the street.
const popsOpen = (x, y) => {
  groundedAt(300 + oy, () => {
    spray(
      x,
      y,
      70,
      [-95, 95],
      [-80, 25],
      [ink(K.GOLD, 7), ink(K.GOLD, 5), ink(K.CREAM, 7), ink(K.KELLY, 6)],
      { g: 70, s: 2, life: 2.2 },
    );
    sparkle(x, y, 20, [30, 90], [0.5, 1.1]);
  });
};
afoot((t) =>
  LEMONCO.fired.flatMap(({ who, way, sets }, i) => {
    const s = (t - sets) * 34;
    return s < 0 || s > way.long
      ? []
      : [
          {
            ...strides(way, s),
            who,
            name: 'letgo' + i,
            then: (X, Y, d, L, [x, y]) => blit(deskBox, x + d, y + 3),
          },
        ];
  }),
);
const FUNDING = [
  ['WE RAISED A SEED ROUND. LEMON SEEDS.', 'AN ANGEL INVESTED. IT WAS GRANDMA.'],
  ['SERIES A! WE HAVE PING PONG NOW.', 'SERIES A! NOBODY HERE CAN MAKE LEMONADE.'],
  ['SERIES B! I AM SEVEN AND I HAVE A BOARD.', 'SERIES B! WE LOSE A DOLLAR PER CUP. AT SCALE.'],
];
const grows = (e) => {
  const c = LEMONCO;
  c.stage = Math.min(3, c.stage + 1);
  c.grew = clock;
  c.popped = true;
  say(nextLine(FUNDING[c.stage - 1], 'round' + c.stage), e.n);
};
const lemonsOut = () => !isAway('lemonade'),
  waters = dearly(
    'NOW WITH FREE REFILLS. FROM ABOVE.',
    'IT IS LESS LEMON THAN BEFORE. I LOWERED THE PRICE TO 98 CENTS.',
    'I DO NOT CLOSE. I SCALE DOWN.',
  ),
  sells = dearly(
    '99 CENTS. OR ONE GPU.',
    'IT IS MOSTLY LEMON. LEGALLY I CAN SAY THAT.',
    'FREE REFILLS. RATE LIMITS APPLY.',
  );
gag('lemonade', {
  colour: 'gold',
  title: 'HYPE CYCLE',
  about: 'Every click makes the lemonade stand a bigger company, until the bubble pops.',
  clue: 'THE GIRL WITH THE LEMONADE IS LOOKING FOR INVESTORS. 4 ROUNDS.',
  clicks: 4,
  before: [grows],
  where: [[LEMONS - 26, 236, LEMONS + 26, 312]],
  dry: true,
  soaked: (e) => waters(e),
  hint: 'THE LEMONADE STAND IS LOOKING FOR INVESTORS. 4 ROUNDS!',
  on: LEMONCO,
  finishes: true,
  forgets: 24,
  forgotten() {
    LEMONCO.stage = 0;
    say('WE RAN OUT OF RUNWAY.', 'lemonade');
  },
  during: [
    'WE ARE IN STEALTH MODE.',
    'TALK TO MY LAWYER. HE IS NINE.',
    'WE DO NOT DISCUSS LEMONS.',
  ],
  when: lemonsOut,
  otherwise: (e) => (isAway('lemonade') ? say('BACK IN 5. MARKET RESEARCH.', e.n) : sells(e)),
  start({ n }) {
    const c = LEMONCO,
      [lo, hi] = streetEnds(),
      out = POPSAT + 4;
    Object.assign(c, {
      at: clock,
      stage: 0,
      popped: false,
      fired: LETGO.map((who, i) => ({
        who,
        way: wayTo([LEMONS - 9 + i * 6, 306 + (i & 1)], [i & 1 ? hi + 20 : lo - 20, 300 + i]),
        sets: clock + out + i * 0.7,
      })),
    });
    const [asks, answers_] = nextLine(
      [
        ['DO THEY STILL SELL LEMONADE?', 'WE SELL THE IDEA OF LEMONADE.'],
        ['WHAT DOES THE AI DO?', 'IT SAYS 99 CENTS. WITH CONFIDENCE.'],
      ],
      'pivot',
    );
    play([
      [n, 'WE ARE PIVOTING TO AI!'],
      ['picnic', asks, 3],
      [n, answers_, 5.4],
      [
        'kory',
        nextLine(
          ['40 BILLION DOLLARS. REVENUE: 99 CENTS.', 'THE VALUATION IS A LANGUAGE MODEL, TOO.'],
          'valued',
        ),
        8.2,
      ],
      [n, 'TO THE MOON!', 11.3, { up: -26, beside: -1 }],
      ['kory', 'POP.', POPSAT + 0.5],
      [n, 'WE ARE LETTING A FEW PEOPLE GO.', POPSAT + 3],
      [
        'kory',
        nextLine(['SOFT LANDING. ON CITRUS.', 'THE BUBBLE WAS MOSTLY LEMON.'], 'landed'),
        POPSAT + 6,
      ],
      [n, 'LEMONADE. 99 CENTS.', POPSAT + 8.6],
      ['picnic', 'FINALLY! TWO, PLEASE.', POPSAT + 10.4],
    ]);
  },
});
clicks({
  lemonball: lines('SQUEAK.', 'HANDLE WITH CARE. IT IS ALL AIR.'),
  letgo: ({ n }) =>
    takeTurns(
      n,
      [
        'I WAS EMPLOYEE NUMBER FOUR.',
        'MY STOCK OPTIONS ARE LEMONS.',
        'OPEN TO WORK.',
        'I ONLY KEPT THE PLANT.',
      ],
      0,
      'letgo',
    ),
});
