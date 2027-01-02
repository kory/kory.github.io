/* ---------- bedtime. At nightfall Kory takes the baby and both girls inside, and returns to sit next to his wife. The baby is always carried. If a delivery needs him at that moment, he brings them in first and hurries back. In the morning everybody comes out again. In the rain the two parents go inside as well ---------- */
const BED = {
    dad: null,
    mom: 0,
    kids: 0,
    led: false,
    asleep: false,
    ahead: 1,
    last: 0,
    since: -99,
  },
  DAD = { h: 36, top: K.MOSS, leg: K.DENIM, skin: K.SKINA, hair: K.HONEY },
  CARRYING = { ...DAD, poses: null, push: 1 },
  WIFE = { h: 33, top: K.INK, leg: K.DENIM, skin: K.SKINA, hair: K.HONEY, long: 1 },
  SISTERS = [
    { h: 24, top: K.CREAM, leg: K.TAN, skin: K.SKINA, hair: K.HONEY, long: 1 },
    { h: 22, top: K.PINK, leg: K.PLUM, skin: K.SKINA, hair: K.HONEY, long: 1 },
  ];
const armful = drawing(12, 14, 6, 7, (p) => {
  p.ell(0, 2, 3.4, 3.2, K.CREAM, 6);
  p.ell(0, -2.4, 2.9, 2.8, K.SKINA, 6.2, 0, 0.5);
  p.box(-2, -6, 2, -5, K.HONEY, 6);
  eyes(p, [-1, 1], -3, true);
});
const QUILTSIDE = [304, 404];
// The path from the quilt to his usual place, and from there into the house, which is behind us. post, end: the distances.
const homeward = () => {
  const b = BED;
  if (b.tall !== H) {
    b.tall = H;
    b.legs = [wayTo(QUILTSIDE, [470, 391]), wayTo([470, 391], [454, H - oy + 62])];
    b.post = b.legs[0].long;
    b.end = b.post + b.legs[1].long;
  }
  return b;
};
const onTheWay = (s, back) => {
  const {
    legs: [out, down],
    post,
  } = homeward();
  return s < post ? strides(out, s, back) : strides(down, s - post, back);
};
const kidsOut = () => BED.kids <= 0,
  atPost = () => !isAway('kory') && (BED.dad === null || BED.dad === BED.post),
  seated = () => BED.dad === 0 && BED.asleep && !isAway('kory'),
  kidsVoice = () => (kidsOut() ? 'picnic' : 'indoors');
const nobodyMoves = () => BED.dad === null && !HOMETIME.on && !BED.kids && !BED.mom; // The usual state in the evening. The path is only calculated when somebody has to walk.
function bedtime(t) {
  if (nobodyMoves() && !(sentFor(CONVOY) || DELIVERY.at > 0 || playing(ESCAPE, t))) return;
  const b = homeward(),
    { post, end } = b,
    dt = tick(b, t);
  b.dad ??= post;
  const walk = (goal, speed) => {
    if (isAway('kory')) return;
    if (goal !== b.dad) b.ahead = Math.sign(goal - b.dad);
    b.dad += clamp(goal - b.dad, -speed * dt, speed * dt);
  };
  b.mom = HOMETIME.rain
    ? b.mom || b.kids > 30 || b.asleep
      ? Math.min(end, b.mom + 44 * dt)
      : 0
    : Math.max(0, b.mom - 50 * dt); // She follows right behind them.
  const needed =
    sentFor(CONVOY) || (DELIVERY.at > 0 && t < DELIVERY.at + PLUGGED + 6) || playing(ESCAPE, t); // Somebody has to sign for the delivery.
  if (!HOMETIME.on) {
    b.led = b.asleep = false;
    walk(post, 46);
    if (b.kids > 0 && t - HOMETIME.at > 1.4) {
      b.kids = Math.min(end, b.kids) - 62 * dt;
      if (b.kids < 1) b.kids = 0;
    }
    return;
  }
  if (b.led) {
    b.kids += (needed ? 56 : 42) * dt;
    walk(Math.min(end, b.kids + 14), 72);
    if (b.kids >= end) {
      b.kids = end;
      b.asleep = true;
      b.led = false;
      b.since = t;
    }
  } else if (b.kids > 0 && !b.asleep) {
    b.kids = Math.max(0, b.kids - 62 * dt);
    walk(post, 46);
  } // It got dark while they were still on their way out, so they return to the quilt first.
  else if (needed) {
    if (!b.asleep || t - b.since > 0.6) walk(post, 66);
  } else if (b.asleep && HOMETIME.rain) {
    walk(end, 46);
    if (b.dad === end && b.cocoa !== HOMETIME.at && !showtime()) {
      b.cocoa = HOMETIME.at;
      byThemselves([['picnic', 'HOT CHOCOLATE FOR EVERYBODY WITH DRY SOCKS!', 1]]);
    }
  } else if (b.asleep) {
    if (t - b.since > 4.5) walk(0, 46);
    if (b.dad === 0 && !showtime() && firstIn(b, 'said', HOMETIME.at)) {
      byThemselves([
        ['kory', 'ASLEEP. AFTER ONLY NINE GLASSES OF WATER.', 0.8],
        ['picnic', 'SIT. BEFORE THEY RESPAWN.', 3.6],
      ]);
    }
  } else if (t - HOMETIME.at > 5 && t > backBy('kory', 'sister0', 'sister1')) {
    walk(0, 46);
    if (b.dad === 0) {
      b.led = true;
      b.ahead = 1;
      b.kids = 1;
      if (!showtime())
        byThemselves(
          HOMETIME.rain
            ? [
                ['picnic', 'EVERYBODY INSIDE. YOU ARE DRIPPING.', 0.2],
                ['sister1', 'BUT WE WERE BEATING THE RAIN!', 2.4],
              ]
            : [
                ['picnic', 'BEDTIME. EVERYBODY.', 0.2],
                ['sister1', 'BUT WE ARE NOT TIRED!', 2.4],
              ],
        );
    }
  }
}
afoot((t) => {
  bedtime(t);
  const b = BED,
    { end } = b,
    all = [],
    figure = (p, s, name, tall, back, then) => {
      const { x, y, d } = onTheWay(s, back);
      if (y + oy < H + 62) all.push({ x, y, d, p, name, tall, then });
    };
  if (b.kids > 0 && b.kids < end) {
    SISTERS.forEach((o, i) =>
      figure(striding(o, b.kids - i * 13), Math.max(0, b.kids - i * 13), 'sister' + i, o.h, !b.led),
    );
    if (!b.led) figure(toddler((t * 8) & 1), Math.min(end, b.kids + 13), '', 0, true);
  }
  if (b.dad !== null && b.dad !== b.post && !isAway('kory') && !seated() && b.dad < end) {
    const o = b.led ? CARRYING : DAD;
    figure(
      b.dad === 0 ? host(0) : striding(o, b.dad),
      b.dad,
      'kory',
      37,
      b.ahead < 0,
      (X, Y, d) => {
        if (b.led) cast(armful, X + d * 5, Y - 21, d);
      },
    );
  }
  if (b.mom > 0 && b.mom < end) figure(striding(WIFE, b.mom), b.mom, 'picnic', 33, !HOMETIME.rain);
  return all;
});
onto('path', (t, L) => {
  if (!kidsOut()) {
    const { x } = onTheWay(BED.end);
    for (const n of [BED.mom === BED.end && 'picnic', BED.dad === BED.end && 'kory', 'indoors'])
      if (n) zone(n, x - L - 8, H - 7, x - L + 8, H);
  }
}); // Where their voices come from.
hintAt('picnic', 1, 'IT IS QUIET. TOO QUIET.', { when: () => seated() });
// Nobody starts this with a click, but it counts as a gag once they are visibly on their way in.
sighting('bedtime', {
  title: 'EARLY STOPPING',
  about: 'The kids at the picnic have to go inside.',
  clue: 'WHAT HAPPENS TO THE PICNIC WHEN IT GETS DARK? OR WET?',
  kinds: {
    night: [
      'BEDTIME. EVERYBODY.',
      'It is dark, so they go to bed.',
      'MAKE IT NIGHT, AND WATCH THE PICNIC.',
    ],
    rain: [
      'YOU ARE DRIPPING',
      'It is raining, so the whole family goes in.',
      'MAKE IT RAIN, AND WATCH THE PICNIC.',
    ],
  },
  on: () => BED.led && BED.kids > 40 && visible(zoneOf('sister0')),
  kind: () => (HOMETIME.rain ? 'rain' : 'night'),
});
