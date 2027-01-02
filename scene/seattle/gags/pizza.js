/* ---------- Pagliacci, a Seattle pizza company. A small red electric Fiat, drawn from a photo, and a driver who brings the pizza to the door ---------- */
const PIZZARUN = act(0, { plan: null, door: 0 }),
  PIZZASTOP = stops(8);
const fiat = portrait(68, 36, (p) => {
  const R = CRIMSON,
    white = (x, y) => p.put(x, y, WHITE, 7);
  p.poly(
    [
      [1, -8],
      [0, -13],
      [2, -16],
      [6, -18],
      [14, -20],
      [22, -28],
      [27, -30],
      [42, -30],
      [49, -27],
      [56, -20],
      [60, -16],
      [60, -7],
      [57, -5],
      [3, -5],
    ],
    R,
    (x, y) => (y < -28 ? 7 : y < -19 ? 6.2 : 5.4 + (y + 19) * -0.14),
  ); // short and round, like an egg
  p.poly(
    [
      [15, -20],
      [22.4, -27],
      [24, -27],
      [18, -20],
    ],
    GLASS,
    4,
  );
  p.poly(
    [
      [19, -20],
      [25, -27],
      [38, -28],
      [38, -20],
    ],
    GLASS,
    1.8,
  );
  p.poly(
    [
      [41, -20],
      [41, -28],
      [46, -26],
      [51, -20],
    ],
    GLASS,
    1.6,
  );
  p.line(23, -22, 27, -26, GLASS, 5);
  p.line(43, -22, 45, -25, GLASS, 4); // windscreen, door, the little one behind
  p.ell(29, -21.8, 1.8, 2.1, CLAY, 5);
  p.box(27, -25, 32, -23, CRIMSON, 4);
  p.box(16, -21, 20, -18, R, 7); // who is driving, and the mirror
  p.line(39, -27, 39, -7, R, 2.6);
  p.line(15, -18, 14, -9, R, 3);
  p.line(4, -18, 56, -19, R, 7);
  p.box(35, -19, 38, -18, WHITE, 6); // the door, its handle, and the light along the crease
  p.ell(4.4, -14.4, 2.6, 2.2, WHITE, 6);
  p.ell(4, -14.4, 1.6, 1.4, LAMP, 7);
  p.box(1, -11, 4, -9, DARK, 2);
  p.box(58, -17, 60, -12, TAIL, 6);
  p.box(10, -7, 52, -5, R, 1.6);
  const dot = logo(15, 31, white);
  let u = 0;
  for (const c of 'PAGLIACCI') {
    const thin = c === 'I';
    (thin ? [4, 4, 4, 4, 4] : [...FONT[c]]).forEach((row, v) => {
      for (let k = 0; k < 3; k++) if ((row >> (2 - k)) & 1) dot(u + k, v - 17);
    });
    u += thin ? 2 : 4;
  } // The I is narrow, so that the text can be as large as possible.
  letters('PIZZA', 20, -11, white);
  for (const at of [11, 50]) {
    p.ell(at, -5.6, 6.4, 6.2, DARK, 1.2);
    p.ell(at, -5.4, 4.2, 4.2, SLATE, 4);
    for (const [a, b] of [
      [0, -3],
      [0, 3],
      [-3, 0],
      [3, 0],
      [-2, -2],
      [2, 2],
      [-2, 2],
      [2, -2],
    ])
      p.put(at + a, -5 + b, DARK, 1);
    p.put(at, -5, SLATE, 7);
  } // many thin spokes
});
const PIZZACAR = {
  wait: 11,
  speed: 80,
  body: 60,
  pullsIn: 320,
  name: 'pizza',
  tall: 30,
  art: fiat,
  doors: [[18, 38]],
  more(x, y) {
    const a = clock - PIZZARUN.at;
    if (PIZZARUN.plan && a > -0.5 && a < PIZZARUN.plan.secs + 0.5)
      fill(x + 26, x + 34, y - 26, y - 18, ink(GLASS, 2));
    cabinLight(x + 29, y - 22);
  },
};
drives(PIZZACAR);
const PIZZAGUY = {
    h: 24,
    top: K.RED,
    leg: K.INK,
    skin: K.SKINB,
    hair: K.BROWN,
    hat: K.RED,
    lead: 1,
  },
  PIZZALIGHT = fixture({ power: POWER.BATTERY, light: [34, 0.7] });
const hotBag = drawing(15, 13, 7, 10, (p) => {
  p.box(-6, -5, 7, 1, K.RED, 3.4);
  p.box(-6, -1, 7, 1, K.INK, 2);
  for (const x of [-3, 3]) p.box(x, -5, x + 1, 1, K.SNOW, 6);
  p.line(-3, -5, 0, -8, K.SNOW, 6);
  p.line(3, -5, 0, -8, K.SNOW, 6);
}); // The bag keeps the pizza warm.
const pizzaBox = drawing(13, 5, 6, 3, (p) => {
  p.box(-5, -2, 6, 1, K.SNOW, 7);
  p.box(-5, 0, 6, 1, K.TAN, 5);
  p.box(-2, -2, 3, -1, K.RED, 5);
});
// g: the driver. d: the person who ordered. k: Kory.
const TOPPINGS = [
  [
    ['g', 'ONE LARGE, CUT INTO EIGHT.'],
    ['d', 'ONLY EIGHT?'],
    ['k', '8-BIT QUANTIZATION. YOU CAN HARDLY TELL.'],
  ],
  [
    ['d', 'THE CHATBOT SAID TO PUT GLUE ON IT.'],
    ['g', 'WE USE CHEESE.'],
    ['k', 'FINALLY. SOME GROUND TRUTH.'],
  ],
  [
    ['d', 'MY DOCTOR SAID PAGLIACCI WOULD CHEER ME UP.'],
    ['g', 'BUT DOCTOR... I AM PAGLIACCI.'],
    ['k', 'GOOD JOKE. EVERYBODY LAUGH.'],
  ],
  [
    ['g', 'WHO ORDERED PINEAPPLE?'],
    ['d', 'THE NEIGHBORS. DEFINITELY.'],
    ['k', 'I WILL EAT IT. AS A FAVOR.'],
  ],
];
function bringPizza() {
  const o = curbside(PIZZASTOP, 26, true);
  if (!o) return false;
  const { door, still, wait } = o,
    front = doorstep(door, 9, 5); // Beside the door and not directly in front of the person who opens it.
  const from = o.way.at(0),
    way = wayTo([from.x, from.y], front, { more: [o.box] });

  const t = getsOut(
    PIZZARUN,
    PIZZASTOP,
    still,
    errand(
      [
        { way, speed: 46, doing: 'brings' },
        { at: front, secs: 1.1, doing: 'rings' },
        { at: front, secs: 4.4, doing: 'hands' },
        { way, from: 1, to: 0, speed: 52, doing: 'goes' },
      ],
      true,
    ),
    { door },
  );
  play([
    ['pizza', 'PAGLIACCI! HOT AND READY!', wait + 0.4],
    ...nextLine(TOPPINGS, 'toppings').map(([who, text], i) => [
      { g: 'pizzaguy', d: 'door' + door, k: 'kory' }[who],
      text,
      t('hands') + 0.2 + i * 2.5,
    ]),
  ]);
  return true;
}
afoot((t) => {
  const r = PIZZARUN,
    a = t - r.at,
    o = r.plan?.now(a);
  if (!o) return [];
  if (o.doing === 'rings' && o.since > 0.5 && firstIn(r, 'rings')) answer(r.door, true);
  const given = o.doing === 'goes' ? 1 : o.doing === 'hands' ? clamp((o.since - 1.2) / 1.1) : 0;
  const [hx0, hy0] = doorstep(r.door, 1, 8),
    keeps =
      given === 1 && t - DOORS[r.door].at < VISIT - 1.5
        ? [{ x: hx0, y: hy0, then: (X, Y) => blit(pizzaBox, X, Y - 11) }]
        : []; // The person holds the pizza until they are back inside.
  return [
    ...keeps,
    {
      ...o,
      d: o.moving ? o.d : -1,
      who: PIZZAGUY,
      name: 'pizzaguy',
      then(X, Y, d, L, [hx, hy]) {
        blit(hotBag, hx + d * 2, hy + 6 + (o.moving && (t * 7) & 1 ? 1 : 0), d);
        PIZZALIGHT.shine(X, Y - 10, Y + 4);
        if (given > 0 && given < 1)
          blit(
            pizzaBox,
            ...inAnArc(given, [hx + d * 2, hy], [DOORS[r.door].x + 5 - L, Y - 8], 3).map(
              Math.round,
            ),
          ); // The pizza comes out of the bag and is handed over.
      },
    },
  ];
});
gag('pizza', {
  walks: true,
  colour: 'red',
  title: 'PIZZA AS A SERVICE',
  about: 'The little red car from Pagliacci brings somebody a pizza.',
  hello: 'HOT AND READY! ALMOST THERE!',
  where: ['road'],
  comes: PIZZACAR,
  hint: `PIZZA CAR! ${TAP} IT, BEFORE IT GETS COLD.`,
  hinted: { passing: true },
  on: PIZZASTOP,
  during: [
    'THIRTY MINUTES OR I EAT IT MYSELF.',
    "NO, YOU CAN'T HAVE A SLICE.",
    'IT IS ELECTRIC. THE OVEN IS NOT.',
  ],
  start: bringPizza,
});
clicks({
  pizzaguy: lines(
    'THE SECRET INGREDIENT IS MORE CHEESE.',
    'I DELIVER. UNLIKE MOST ROADMAPS.',
    'TIP IN CASH, NOT IN CREDITS.',
  ),
});
occupies(() => PIZZARUN.door, PIZZARUN);
