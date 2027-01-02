/* ---------- the Seattle police: a dark blue Ford with a white stripe. After a click it stops with its lights on, and the officer opens the window and waves ---------- */
const beat = driveBy('police', 36, [77, -17]);
const PATROL = stops(6);
const patrolArt = sheet(96, 46, 8, 40, (p, down, f, empty = false, caught = false) => {
  // down: how far the window is open, 0 to 4. f: the lights and the wave.
  const blue = K.DENIM,
    on = down > 0,
    glass = (P) => p.poly(P, K.INK, 2);
  p.poly(
    [
      [0, -8],
      [0, -15],
      [3, -19],
      [19, -22],
      [29, -31],
      [33, -32],
      [63, -32],
      [73, -23],
      [78, -21],
      [79, -8],
      [75, -5],
      [4, -5],
    ],
    blue,
    (x, y) => (y < -30 ? 4.4 : y < -21 ? 3.4 : 2.8 + (y + 21) * -0.08),
  );
  glass([
    [22, -22],
    [30, -30],
    [41, -30],
    [41, -22],
  ]);
  glass([
    [44, -30],
    [57, -30],
    [57, -22],
    [44, -22],
  ]);
  glass([
    [60, -30],
    [63, -30],
    [71, -23],
    [60, -22],
  ]);
  p.line(47, -24, 51, -29, blue, 5);
  p.line(61, -24, 64, -28, blue, 5);
  const top = -30 + down * 2;
  if (!empty) {
    p.ell(34, -25.4, 2.5, 2.7, K.SKINA, on ? 6 : 3.4);
    p.box(31, -29, 38, -27, blue, on ? 1.6 : 1);
    p.box(30, -27, 34, -26, K.INK, 0);
    p.put(34, -28, K.GLOW, 7);
    eyes(p, [33, 35], -25.6);
    if (on) p.box(33, -24, 36, -23, K.RED, 5);
    p.box(31, -23, 39, -22, blue, 2);
  } // The officer with cap and badge. empty: the officer has got out.
  if (caught) {
    p.box(45, -23, 57, -22, K.SNOW, 7);
    for (const x of [46, 49, 52, 55]) p.box(x, -23, x + 1, -22, K.INK, 2);
    p.box(48, -29, 54, -23, K.SKINA, 6.4);
    p.box(47, -30, 55, -28, K.GREY, 3);
    p.box(48, -27, 54, -25, K.INK, 0);
    for (const x of [49, 52]) p.put(x, -26, K.SNOW, 7);
    p.box(50, -24, 52, -23, K.RED, 4);
  } // The arrested burglar in the back, still with his mask.
  if (down < 4) {
    p.line(27, -23, 31, Math.min(-24, top - 1), blue, 5);
    if (down) p.line(26, top, 40, top, K.GREY, 6);
  }
  if (down > 2 && !empty) {
    const w = [-1, 0, 1, 0][f];
    p.tube(31, -21, 25, -23, 1.5, 1.3, blue, 4.6);
    p.tube(25, -23, 23 + w, -28, 1.2, 1.1, blue, 5);
    p.ell(22.8 + w * 1.8, -31, 2.1, 2.2, K.SKINA, 6.4);
  } // The elbow on the edge of the window, and a large wave.
  p.line(2, -18, 19, -21, K.SNOW, 6.4, 2);
  p.box(19, -21, 77, -19, K.SNOW, 6.4);
  letters('SEATTLEPOLICE', 16, -18, (x, y) => p.put(x, y, K.SNOW, 7));
  for (const x of [42, 58]) p.line(x, -31, x, -7, blue, 1);
  p.box(20, -25, 24, -22, K.INK, 2);
  p.box(76, -19, 79, -14, K.RED, 5.4);
  p.box(-1, -16, 4, -13, K.GLOW, on && f & 1 ? 7 : 6);
  p.box(2, -7, 78, -5, K.INK, 1.6);
  p.box(-5, -18, -3, -5, K.INK, 2.6);
  p.box(-5, -13, 0, -11, K.INK, 2);
  p.box(-5, -7, 1, -5, K.INK, 2.4); // push bar
  p.box(38, -34, 56, -32, K.INK, 2);
  p.box(39, -36, 47, -34, K.RED, on && f & 1 ? 7 : 3);
  p.box(48, -36, 56, -34, blue, on && !(f & 1) ? 7 : 3);
  tyres(p, [15, 62], -4.8, 5.6, [-6, 7.4, 7, 1.6], [2.8, K.INK, 4], [K.SNOW, 6]);
});
const blueLights = (x, y) => {
  const red = Math.floor(clock * 4) & 1;
  sheen(x + (red ? -5 : 4), y - 35, 22, 16, pack(red ? [255, 60, 60] : [80, 130, 255]), 11);
  beacon(
    x,
    y - 34,
    130,
    [
      [1, 0.16, 0.14],
      [0.2, 0.4, 1],
    ],
    0.93,
    y + 1,
  );
};
function patrolCar(x, y, bump, L, busting) {
  // busting: it is here for the ferry line. Its value is how far the window is open.
  if (onCall('arrest')) answers(x, PATROL, L);
  const a = clock - PATROL.at,
    down = busting ?? Math.round(during(a, PATROL.stay, 0.9) * 4),
    working = down || busting !== undefined || onCall('arrest'),
    f = working ? Math.floor(clock * 4) & 3 : 0;
  beat(
    patrolArt(down, f, officerOut(clock), busting === undefined && PATROL.caught === ONROAD.trip),
    x,
    y,
    bump,
    L,
  );
  if (!working) return;
  blueLights(x + 48, y + bump); // Red and blue. Each comes twice a second and no faster, because flashing lights are dangerous for some people.
}
const PATROLCAR = {
  wait: 12,
  speed: 86,
  body: 79,
  pullsIn: 110,
  doors: [
    [23, 42],
    [43, 58],
  ],
  draw: patrolCar,
};
drives(PATROLCAR);
const BEATLINES = [
  'EVENING! IS YOUR AI SAFE?',
  'DO YOU KNOW HOW FAST YOU WERE TRAINING?',
  'LICENSE AND MODEL WEIGHTS, PLEASE.',
  'ANYTHING YOU SAY CAN AND WILL BE TRAINING DATA.',
  'YOU WERE DOING 90 IN A RATE LIMITED ZONE.',
  'PULL OVER! YOUR GRADIENT IS EXPLODING.',
  'YOU HAVE THE RIGHT TO REMAIN DETERMINISTIC.',
  'FREEZE! THE WEIGHTS, I MEAN.',
  'STEP AWAY FROM THE PRODUCTION DATABASE.',
  'SEND BACKUP. AND CHECKPOINTS.',
  'RELAX, IT IS JUST A ROUTINE EVAL.',
  'HAVE YOU BEEN PROMPTING TONIGHT?',
];
const waves = ({ n }) => {
  if (!playing(PATROL)) hail(PATROL, 6);
  takeTurns(n, BEATLINES, 0.7);
}; // If there is no house to go to, it stops and the officer waves.
gag('police', {
  colour: 'blue',
  title: 'OPEN WEIGHTS, OPEN WINDOW',
  about: "A burglar is caught on somebody's lawn, and the police take them away.",
  hello: ({ n }) =>
    say(
      CALLOUT.turned !== ONROAD.turned
        ? 'WEE-OO! WRONG WAY! HANG ON!'
        : 'WEE-OO! WE HAVE A REAL ONE!',
      n,
    ),
  where: ['road'],
  hint: `${TAP} THE POLICE CAR. SAY HI!`,
  hinted: { passing: true },
  rides: [PATROLCAR, PATROL],
  cast: ['caller', 'burglar', 'officer'],
  on: () => onCall('arrest'),
  during: ({ n }) => (CALLOUT.coming ? say('WEE-OO! WEE-OO!', n) : takeTurns(n, BEATLINES)),
  cannot: waves,
  busy: ({ n }) => takeTurns(n, BEATLINES),
  walks: true,
  start() {
    if (!dispatched('arrest', 'police', true)) return false;
    if (playing(PATROL))
      PATROL.stay = Math.min(PATROL.stay, Math.max(BRAKE, clock - PATROL.at) + BRAKE);
  }, // The officer has no time to wave.
});
