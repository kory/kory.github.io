/* ---------- a burglar on the lawn. Somebody shouts, the police come, and they drive off together. This is one of the emergencies in gags/callout.js ---------- */
const CRIMES = [
  ['POLICE! THEY STOLE MY WEIGHTS!', 'DROP THE TENSORS!', 'BUT THEY WERE OPEN!'],
  [
    'POLICE! THEY SCRAPED MY WHOLE BLOG!',
    'YOU HAVE THE RIGHT TO REMAIN SILENT.',
    'I AM A LANGUAGE MODEL. I CANNOT.',
  ],
  ['POLICE! THEY PUSHED STRAIGHT TO MAIN!', 'ON A FRIDAY?!', 'I WANT A LAWYER. OR A REVERT.'],
  ['POLICE! THEY LEAKED MY API KEY!', 'WHERE DID YOU FIND IT?', 'IN THE README.'],
];
const GOODBYES = [
  'CAN I SAVE A CHECKPOINT FIRST?',
  'I WANT TO SPEAK TO MY PROMPT ENGINEER.',
  'IT WAS THE OTHER AGENT!',
];
const BEHINDCAR = 50,
  STEPSOUT = 1.8,
  CUFFING = 4.2,
  ONFOOT = 34,
  OFFICER = { h: 23, top: K.DENIM, leg: K.INK, skin: K.SKINC, hair: K.INK, hat: K.DENIM }; // BEHINDCAR: the burglar gets in at the rear door on the far side.
const swag = drawing(12, 13, 6, 12, (p) => {
  p.ell(0, -4, 4.8, 4.4, K.TAN, 5);
  p.box(-1, -10, 2, -8, K.TAN, 4);
  p.box(-2, -8, 3, -7, K.BROWN, 4);
  p.box(-2, -5, 3, -4, K.INK, 2);
  p.box(-2, -3, 3, -2, K.INK, 2);
});
const burglar = sheet(24, 30, 12, 27, (p, how, f) => {
  // He faces us, in stripes and a mask. how: with a sack, with his hands up, or in handcuffs.
  const up = [0, 1, 0, -1][f];
  for (const s of [-1, 1]) {
    const lift = up === s ? 1.8 : 0;
    p.tube(s * 1.6, -7, s * 1.7, -1 - lift, 1.4, 1.2, K.INK, 3.4);
    p.box(s * 1.7 - 1, -1 - lift, s * 1.7 + 2, 1 - lift, K.BROWN, 3);
  }
  const sleeve_ = (a, b, c, d) => {
    p.tube(a, b, c, d, 1.1, 1, K.SNOW, 5);
    p.ell(c, d, 1.1, 1.1, K.SKINA, 5.6);
  };
  if (how === 'up') for (const s of [-1, 1]) sleeve_(s * 3, -12, s * 5.4, -19 + (f & 1));
  p.tube(0, -7.5, 0, -12.4, 2.8, 3.1, K.SNOW, 6);
  for (const y of [-13, -11, -9]) p.box(-3, y, 4, y + 1, K.INK, 2);
  if (how === 'sack') {
    sleeve_(3, -12, 4.6, -15.6);
    sleeve_(-3, -12, -4, -8.4);
  }
  if (how === 'cuffed') {
    for (const s of [-1, 1]) p.tube(s * 3, -12, s * 3.4, -8, 1.1, 1, K.SNOW, 4.4);
    p.box(-4, -8, 5, -7, K.GREY, 6);
  }
  p.ell(0, -17, 2.9, 3, K.SKINA, 5.4, 0, 0.5);
  p.ell(0, -19.4, 3.2, 1.8, K.INK, 4);
  p.box(-3, -18, 4, -16, K.INK, 1);
  for (const x of [-2, 1]) p.put(x, -17, K.SNOW, 7);
  if (how === 'sack') p.box(-1, -15, 2, -14, K.SNOW, 7);
  else p.box(-1, -15, 1, -14, K.RED, 5);
});
// He tiptoes up and down the lawn until the car arrives.
const prowling = (o, t) =>
  o.home.lies[0] + Math.sin(Math.max(0, Math.min(t, o.there) - o.at - 1.8) * 1.1) * 17;
function arrested(o, stop, wait, ask, reply) {
  const more = [groundOf(o.spot, 80, stop.aside)],
    seat = besideCar(o.spot, 33, true, stop.aside),
    near = (q) => {
      const { x, y } = o.way.at(q);
      return [x, y];
    };
  o.way = wayTo(
    [o.spot + fromNose(BEHINDCAR), stop.aside ? 309 : 324],
    [prowling(o, o.there), o.home.lies[1] + NARROW + 2],
    { more },
  );
  const { long } = o.way;
  // The officer uses the driver's door, which is on our side if the car faces left. On the way back, the officer walks 13 dots behind the burglar and then around the car to that door.
  o.goes = wayTo(seat, near(1 - 13 / long), { more, wide: 3 });
  o.returns = wayTo(near(13 / long), seat, { more, wide: 3 });
  o.trip = o.goes.long / ONFOOT;
  const back = long / ONFOOT,
    seen = wait + STEPSOUT + o.trip;
  o.out = o.trip + CUFFING + back + o.returns.long / ONFOOT;
  o.over = o.there + STEPSOUT + o.out + STEPS_OUT;
  leavesAt(stop, o.over + 0.3);
  const soon = Math.max(wait, o.at + 3.2 - clock);
  play([
    ['police', 'SEATTLE POLICE! FREEZE!', soon + 0.3],
    ['officer', ask, Math.max(seen - 0.4, soon + 2.2)],
    ['burglar', reply, Math.max(seen - 0.4, soon + 2.2) + 2.3],
    ['burglar', nextLine(GOODBYES, 'goodbyes'), seen + CUFFING + 0.5],
    ['caller', 'FIVE STARS. WOULD CALL AGAIN.', seen + CUFFING + back + 0.9],
  ]);
}
// Whether the officer is out of the car.
const officerOut = (t) => {
  const o = CALLOUT,
    b = t - o.there - STEPSOUT;
  return o.kind === 'arrest' && !o.coming && b > 0 && !!o.way && b < o.out;
};
afoot((t) => {
  const o = CALLOUT;
  if (o.kind !== 'arrest' || t - o.at < 0.1) return [];
  const a = t - o.at,
    b = t - o.there - STEPSOUT,
    d = DOORS[o.home.door],
    there = b > 0 && o.way,
    back = there ? b - o.trip - CUFFING : -1,
    long = there ? o.way.long : 0,
    s = back > 0 ? long - back * ONFOOT : long,
    got = there && s <= 0 ? -s / ONFOOT / STEPS_OUT : 0;
  if (got >= 1) PATROL.caught = ONROAD.trip; // In the back of the car until it has left.
  const all = [],
    k = clamp(a / 1.8),
    c =
      back > 0
        ? strides(o.way, Math.max(0, s), true)
        : { x: lerp(d.x + 4, prowling(o, t), k), y: lerp(d.foot, o.home.lies[1], k) + NARROW },
    frozen = t > o.there,
    how = there && back > -0.8 ? 'cuffed' : frozen ? 'up' : 'sack',
    walks = back > 0 || !frozen;
  if (frozen && back <= 0) all.push({ x: c.x + 13, y: c.y + 1, p: swag });
  if (got < 1)
    all.push({
      x: c.x,
      y: c.y,
      inside: got,
      p: burglar(
        how,
        walks ? Math.floor(t * (back > 0 ? 7 : 9)) & 3 : how === 'up' ? (t * 2) & 1 : 0,
      ),
      name: 'burglar',
      then(X, Y) {
        if (how === 'sack') blit(swag, X + 6, Y - 9);
      },
    });
  if (o.way && b > -STEPS_OUT && b < o.out + STEPS_OUT) {
    const escorts = back > 0 && s > 0,
      last = back * ONFOOT - long,
      going = back > 0 ? s + 13 < long - 13 : b < o.trip,
      at = escorts
        ? strides(o.way, Math.min(long - 13, s + 13), true)
        : back > 0
          ? strides(o.returns, last)
          : strides(o.goes, Math.max(0, b) * ONFOOT);
    all.push({
      ...at,
      who: OFFICER,
      moving: going && b > 0 && at.moving,
      d: going ? at.d : Math.sign(c.x - at.x) || 1,
      name: 'officer',
      tall: 23,
      inside: Math.max(aboard(b), aboard(Math.max(0, b), o.out)),
      then(X, Y, d) {
        if (back > 0) blit(swag, X - d * 6, Y - 5);
      },
    });
  }
  return all;
});
clicks({
  burglar: lines(
    'I AM RETURNING THIS. TO MY HOUSE.',
    'I AM JUST THE GARDENER.',
    'IT IS CALLED DISTILLATION!',
  ),
  officer: lines('MOVE ALONG. THE STRIPES GAVE HIM AWAY.', 'WE HAVE A WARRANT AND A REGEX.'),
});
