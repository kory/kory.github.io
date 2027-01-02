/* ---------- the baby runs away from the picnic, and the dog chases her ---------- */
const ESCAPE = act(9),
  toddler = creature('toddler', 20, 22, 10, 19, (p, f) => {
    // The baby from the picnic, unsteady on two legs, with her arms in the air. f: the raised foot.
    for (const k of [-1, 1]) {
      const up = k > 0 === !!f ? 1.6 : 0;
      p.tube(k * 1.7, -4, k * 2 + up * 0.5, -1.4 - up, 1.5, 1.4, K.CREAM, 5);
      p.ell(k * 2 + 0.5 + up * 0.5, -0.9 - up, 1.7, 1, K.SNOW, 6);
    }
    p.ell(0, -5.6, 3.7, 3.4, K.CREAM, 6);
    for (const [a, b] of [
      [-2, -7],
      [1, -6],
      [2, -8],
      [-1, -4],
    ])
      p.put(a, b, K.GOLD, 5);
    for (const k of [-1, 1]) {
      p.tube(k * 2.8, -7.4, k * 5.4, -10 - (f ^ (k > 0) ? 1 : 0), 1.1, 0.9, K.CREAM, 6.2);
      p.ell(k * 5.8, -11 - (f ^ (k > 0) ? 1 : 0), 1.2, 1.2, K.SKINA, 6);
    }
    p.ell(0.4, -12, 3.6, 3.4, K.SKINA, 6.2, 0, 0.5);
    p.box(-1, -16, 3, -15, K.HONEY, 6);
    eyes(p, [-1, 2], -12);
    p.box(0, -11, 2, -9, K.RED, 5);
    p.put(-2, -11, K.PINK, 6);
    p.put(3, -11, K.PINK, 6);
  });
const runaway = (t) => {
  const k = (t - ESCAPE.at) / ESCAPE.stay;
  return k < 0 || k > 1
    ? null
    : {
        x: 262 + arch(k) * 118,
        y: 405 + Math.sin(arch(k) * TURN) * 3,
        d: k < 0.5 ? 1 : -1,
        near: during(t - ESCAPE.at, ESCAPE.stay, 1),
      };
};
function escapee(t, L) {
  const r = runaway(t);
  if (!r) return;
  const X = r.x - L,
    Y = r.y + oy,
    p = toddler((t * 7) & 1);
  named('escapee', () => place(p, X, Y, r.d, L, (t * 14) & 1));
}
onto('hands', escapee, 2);
clicks({
  escapee: lines('WHEEEE!'),
});
gag('picnic', {
  ends() {
    const e = ESCAPE,
      k = (clock - e.at) / e.stay;
    if (k < 0.5) e.at = clock - (1 - k) * e.stay;
  }, // She turns round on the spot.
  colour: 'orange',
  title: 'SANDBOX ESCAPE',
  about: 'The baby runs away from the picnic, and the dog runs after her.',
  dry: true,
  soaked: ['WE ARE HAVING AN INDOOR PICNIC.', 'EVERYBODY IS DRY. LET US KEEP IT THAT WAY.'],
  where: ['garden'],
  hint: `${TAP} THE PICNIC 3 TIMES. WATCH THE BABY.`,
  hinted: { first: 6, when: () => kidsOut() },
  clicks: 3,
  on: () => runaway(clock),
  before: ['HI! HI! HI!', 'THE BABY IS PLOTTING SOMETHING.'],
  time: TIME.DAY,
  when() {
    joy = clock;
    return kidsOut();
  },
  otherwise() {
    joy = clock;
    takeTurns(
      'picnic',
      [
        'SHHH. THEY JUST WENT DOWN.',
        "LISTEN. NOTHING. ISN'T IT GREAT?",
        'IF YOU WAKE THEM, THEY ARE YOURS.',
        'SAME TIME TOMORROW?',
      ],
      0,
      'evening',
    );
  },
  start() {
    ESCAPE.at = clock;
    play([
      ['escapee', 'I HAVE ESCAPED THE SANDBOX!', 0.6],
      ['picnic', 'COME BACK HERE!', 1.8],
      ['kory', 'BAD EXPLORATION POLICY!', 4],
    ]);
  },
});
