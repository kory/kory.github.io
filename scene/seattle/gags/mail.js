/* ---------- the mail comes every day: on foot, along either sidewalk, or in the truck, and never both at once, because it is always the same guy. Every dog around here knows him ---------- */
// on: he is out there on foot. side: 0 across the street, where he goes from door to door, 1 ours. d: which way. way, s: where he is going, and how far along he is. todo: the doors he still has to go to. drops: since when he has been standing at one
const MAIL = {on: false, next: 8 + Math.random() * 30, side: 0, d: 1, way: null, s: 0, todo: [], drops: -99, talks: -99, last: 0, told: false};
const MAILRUN = act(0, {kind: '', trip: NaN, way: null, side: 0, d: 1}), MAILSTOP = stops(6.4), MAILROWS = [304, 370];   // a row of his own on either sidewalk, so nobody walks through him
const POSTAL = {h: 23, top: K.DENIM, leg: K.INK, bare: 1, skin: K.SKINB, hair: K.BROWN, hat: K.DENIM, bag: K.TAN, lead: 1, bold: 1}, POSTIES = [POSTAL, {...POSTAL, h: 28, poses: null}], FLEEING = POSTIES.map(o => ({...o, lead: 0, run: 1, poses: null}));   // shorts all year round, and he never wears a raincoat. It is in the motto
const MAILDOGS = [{l: 13, tall: .5, c: K.HONEY, collar: K.RED}, {l: 11, tall: .3, c: K.AUBURN, sock: K.SNOW, perk: 1}, {l: 15, tall: .52, c: K.CREAM, fluff: 1}, {l: 8, tall: .42, c: K.GREY, fluff: 1, perk: 1}, {l: 12, tall: .5, c: K.INK, sock: K.TAN, perk: 1}], DOGGAP = 14;
const POSTMARK = ['#.#..##..#...#..##..#.#', '#.#.#....##.##.#..#.#.#', '#.#..#...#.#.#.####.#.#', '#.#...#..#...#.#..#.#.#', '###.##...#...#.#..#.#.###'];   // US MAIL
const mailTruck = portrait(68, 40, p => {             // the one with the sloping nose and the big flat side, as old as most people who drive it
  const white = (x, y) => y < -32 ? 7 : 6.3 - (y + 32) * .05; p.box(3, -8, 66, -4, K.INK, 1.4);
  p.poly([[0, -7], [0, -14], [2, -17], [12, -20], [19, -32], [22, -34], [66, -34], [68, -32], [68, -7]], K.SNOW, white); p.line(22, -34, 66, -34, K.SNOW, 7);
  p.poly([[13, -20], [19, -31], [21, -31], [21, -20]], K.INK, 3); p.line(15, -22, 19, -29, K.GREY, 5); p.box(24, -30, 34, -19, K.INK, 2.4);                                  // windshield, and the big door window
  p.tube(29, -18, 29, -22, 3, 2.6, K.DENIM, 5); p.ell(28.6, -25, 2.2, 2.4, K.SKINB, 5.4); p.box(26, -28, 32, -26, K.DENIM, 4); p.box(24, -26, 27, -25, K.DENIM, 3); p.put(27, -25, K.INK, 1);        // him, in his cap
  p.box(24, -19, 34, -18, K.GREY, 5); p.line(22, -32, 22, -9, K.GREY, 4); p.line(36, -32, 36, -9, K.GREY, 4); p.box(33, -15, 35, -14, K.INK, 2);
  p.box(1, -16, 68, -14, K.DENIM, 2.6); p.box(0, -13, 68, -12, K.RED, 4.4); p.poly([[56, -31], [66, -31], [63, -25], [53, -25]], K.DENIM, 2.6); p.line(54, -26, 61, -29, K.SNOW, 7); p.line(58, -29, 65, -30, K.SNOW, 7);   // the stripes, and something that is nearly an eagle
  p.box(10, -28, 12, -21, K.INK, 2); p.box(0, -12, 2, -10, K.GLOW, 7); p.box(67, -18, 68, -14, K.RED, 6); p.box(-1, -8, 5, -6, K.INK, 3); p.box(64, -8, 69, -6, K.INK, 3);
  const mark = logo(37, 25, (...dot) => p.put(...dot)); pattern(POSTMARK).forEach(([u, v]) => mark(u, v - 23, K.DENIM, 2)); tyres(p, [13, 53], -5, 5.4, null, [3, K.GREY, 5], [K.INK, 1.6]);
});
// what falls out while he is in a hurry
const letters_ = (x, y, d) => stream(clock, 9, .8, (q, i) => { const X = Math.round(x - d * (3 + q * 34)), Y = Math.round(y - arch(q) * (7 + cell(i, 861) * 9) + q * (11 + cell(i, 862) * 3)), m = folk(K.SNOW, 7); if (clock * 5 + i & 1) { fill(X, X + 4, Y, Y + 2, m); put(X + 1, Y, folk(K.GREY, 4)); } else fill(X, X + 3, Y, Y + 1, m); });
const isOlden = () => olden(clock), mailTruckIsOut = () => ONROAD.c === MAILTRUCK || sentFor(MAILTRUCK);
const TRUCKTALK = ['BUILT IN 1987. STILL IN PRODUCTION.', 'NO AC. NO AIRBAGS. STILL SHIPS.', 'LATENCY: 3 TO 5 BUSINESS DAYS.', 'THE STEERING WHEEL IS ON THE WRONG SIDE. ON PURPOSE.'], MAILTALK = ['YOU HAVE 1 NEW MESSAGE. ON PAPER.', 'NEITHER SNOW NOR RAIN NOR RATE LIMITS.', 'IT IS ALL COUPONS. IT IS ALWAYS COUPONS.', 'I AM THE ORIGINAL PACKET DELIVERY.', 'YOUR SPAM FILTER IS THE RECYCLING BIN.'];

/* on foot */
const mailSpot = () => MAIL.way ? strides(MAIL.way, MAIL.s) : null;
const mailTo = (x, y) => {                            // where next: the next door that nobody is busy at, and then out of the street
  const m = MAIL, [lo, hi] = streetEnds(); m.s = 0; while (m.todo.length && (occupied(m.todo[0]) || CALL.w && CALL.door === m.todo[0])) m.todo.shift();
  const o = DOORS[m.todo[0]], out = [m.d > 0 ? hi + 34 : lo - 34, MAILROWS[m.side]]; m.way = o ? wayTo([x, y], [o.x + 5, o.foot + NARROW + 6]) : m.side ? route([[x, y], out]) : wayTo([x, y], out);
};
afoot(t => {
  const m = MAIL, r = MAILRUN, dt = clamp(t - m.last, 0, .2), [lo, hi] = streetEnds(); m.last = t;
  if (r.kind === 'foot' && playing(r, t)) {           // everybody after him. They come from the end of the street that is nearer, and he takes the other one
    const a = t - r.at, s = Math.max(0, a - 2) * 66, him = strides(r.way, s), row = MAILROWS[r.side], runs = a > 2;
    return [{...him, d: runs ? him.d : -r.d, p: runs ? pose(FLEEING[r.side], footing(s / stride(23) / 1.5), person) : pose(POSTIES[r.side], -1, person), hop: runs ? 0 : Math.abs(Math.sin(a * 9)) * 2, name: 'mailman', tall: POSTIES[r.side].h, then(X, Y, d) { if (runs) letters_(X, Y - 14, d); }},
      ...MAILDOGS.map((o, k) => { const from = r.from - r.d * k * DOGGAP, ran = a * 112, x = r.d > 0 ? Math.min(from + ran, him.x - 15 - k * DOGGAP) : Math.max(from - ran, him.x + 15 + k * DOGGAP); return {x, y: row + [0, 1.4, -.8, 1, -1.4][k], d: r.d, p: pose(o, footing(Math.abs(x) / (o.l * 1.35) + k * .3 + (runs ? 0 : t)), dog), name: 'maildog' + k, tall: 12, hop: Math.abs(Math.sin(t * 9 + k * 2)) * 1.6}; })];
  }
  if (!m.on) {
    if (mailTruckIsOut()) m.next = Math.max(m.next, t + 15); if (t < m.next || isOlden() || playing(r, t)) return [];
    Object.assign(m, {on: true, side: Math.random() < .5 ? 0 : 1, d: Math.random() < .5 ? -1 : 1, drops: -99, told: false}); m.todo = m.side ? [] : DOORS.map((_, i) => i).sort((a, b) => (DOORS[a].x - DOORS[b].x) * m.d); mailTo(m.d > 0 ? lo - 24 : hi + 24, MAILROWS[m.side]);
  }
  const stands = t - m.talks < 3, drops = t - m.drops < 2.2; let {x, y, d} = mailSpot(), step = 0;
  if (!stands && !drops) {
    if (m.todo.length && (occupied(m.todo[0]) || CALL.w && CALL.door === m.todo[0])) mailTo(x, y);
    const how = m.side ? SCENE.mind(t, x, d, 20) : pushedAt(x, y, d, 30) ? 'wait' : ''; step = how === 'wait' ? 0 : dt * (how ? 36 : 15); m.s += step;
    if (m.s >= m.way.long) { if (!m.todo.length) { Object.assign(m, {on: false, way: null, next: t + rnd(45, 110)}); return []; } m.drops = t; m.todo.shift(); if (!m.told && onScreen(x - lookingAt().M, -10) && !showtime()) { m.told = true; byThemselves([['mailman', nextLine(['FINAL NOTICE. AGAIN.', 'IT IS FOR THE PEOPLE WHO MOVED OUT IN 2004.', 'RETURN TO SENDER? I NEVER RETURN ANYTHING.'], 'drops')]]); } }
  } else if (drops && t - m.drops > 2) { m.drops = -99; if (!m.side) mailTo(x, y); }
  const o = POSTIES[m.side], walks = step > 0, art = walks ? pose(o, footing(m.s / stride(o.h)), person) : pose(o, -1, person);
  return [{x, y, d, p: art, name: 'mailman', tall: o.h, then(X, Y, d) { if (drops && t - m.drops > 1.1) return; const [hx, hy] = art.hand; fill(X + Math.round(d * hx) - (d > 0 ? 1 : 3), X + Math.round(d * hx) + (d > 0 ? 3 : 1), Y + Math.round(hy) - 2, Y + Math.round(hy), folk(K.SNOW, 7)); }}];
});
// he has something for us as well. Asked last of all, when it is known who is in the picture
onto('air', () => {
  const m = MAIL, t = clock; if (!m.on || !m.side || m.told || !m.way) return; const {x} = mailSpot(), z = zoneOf('kory'); if (visible(z) && Math.abs(middle(z) + lookingAt().N - x) < 2 && !showtime()) { m.told = true; m.drops = t; byThemselves(nextLine([[['mailman', '3 BILLS AND A PIZZA COUPON.'], ['kory', 'THE COUPON EXPIRED IN 2019.', 2.6], ['pup', 'WOOF! IT IS HIM! IT IS HIM!', 5.4]], [['mailman', 'YOU WERE PRE-APPROVED. AGAIN.'], ['kory', 'BY WHOM? I WAS NOT EVEN PRE-TRAINED.', 2.6], ['pup', 'WOOF! HE CAME BACK! HE ALWAYS COMES BACK!', 5.6]]], 'mailbox').filter(([who]) => visible(zoneOf(who)))); }
});

/* in the truck: x and everything behind it is to the right of that */
const MAILTRUCK = {wait: 12, speed: 62, body: 68, long: 170, get often() { return MAIL.on || playing(MAILRUN) || isOlden() ? 0 : 1; }, draw(x, y, bump, L) {
  driveBy('mailtruck', 33, cast, [68, -16])(mailTruck, x, y, bump, L); if (MAILRUN.kind !== 'truck' || MAILRUN.trip !== ONROAD.since) return;
  const b = clock - MAILSTOP.at, away = b > MAILSTOP.stay - BRAKE, late = (W + 120) * (1 - smooth(.2, 4.4, b)) + smooth(MAILSTOP.stay - 1, MAILSTOP.stay + 2, b) * 9; if (b < 0) return;
  MAILDOGS.forEach((o, k) => { const X = x + 80 + k * DOGGAP + late, Y = y + 2 + (k & 1), hop = Math.round(Math.abs(Math.sin(clock * 9 + k * 2)) * 1.6), p = pose(o, footing(clock * 70 / (o.l * 1.35) + k * .3), dog); if (X > W + 40) return; throwShade(p, X, Y, -1, L); zoneAt('maildog' + k, X, Y, 8, 13, 1); cast(p, X, Y - hop, -1); }); if (away) letters_(x + 66, y - 18, -1);
}};
drives(MAILTRUCK);
const BYDOGS = ['OH NO.', 'THEY FOUND ME.'];
gag(['mailman', 'mailtruck'], {
  title: 'TAIL LATENCY', about: 'Every dog in the neighborhood goes after the mail.', kinds: {foot: ['FETCH', 'He was on foot.', `CATCH THE MAILMAN ON THE SIDEWALK. ${TAP} HIM TWICE.`], truck: ['PREFETCH', 'He was in the truck. It did not help.', `CATCH THE MAIL TRUCK. ${TAP} IT TWICE.`]}, kind: () => MAILRUN.kind,
  where: ['road', 'lawn', 'garden'], clicks: 2, hint: `THE DOGS DO NOT TRUST THE MAILMAN. ${TAP} HIM TWICE.`, hinted: {passing: true}, on: () => playing(MAILRUN), during: BYDOGS, hello: 'OH NO.',
  always: () => { MAIL.talks = clock; }, before: [({n}) => takeTurns(n, n === 'mailtruck' ? TRUCKTALK : MAILTALK)], busy: MAILTALK,
  start({n, z}) {
    const r = MAILRUN, {M} = lookingAt(), ends = streetEnds();
    if (n === 'mailtruck') {
      const park = parkAt(MAILSTOP, z.x0, ONROAD.turned ? W * .5 : W * .3, MAILTRUCK.speed); if (!park) return false; const {wait} = park, to = ONROAD.turned ? W - (park.at - M) : park.at - M + 68;
      Object.assign(r, {at: clock, kind: 'truck', trip: ONROAD.since, stay: wait + MAILSTOP.stay + (to + 100) / MAILTRUCK.speed}); hold(r.stay);
      play([[n, 'WAIT. DO YOU HEAR THAT?', wait + .3], ['maildog0', 'WOOF! WOOF! WOOF!', wait + 3.2], [n, 'NOT THE DOGS! ANYTHING BUT THE DOGS!', wait + 4.6], ['maildog2', 'WE JUST WANT TO TALK!', wait + 6.6], ['kory', 'TAIL LATENCY IS UP AGAIN.', wait + 9.4]]); return;
    }
    const {x, y} = mailSpot(), d = x - M < W / 2 ? 1 : -1, side = MAIL.side, out = [d > 0 ? ends[1] + 110 : ends[0] - 110, MAILROWS[side]], way = side ? route([[x, y], out]) : wayTo([x, y], out);
    Object.assign(r, {at: clock, kind: 'foot', side, d, way, from: d > 0 ? M - 24 : M + W + 24, stay: 2 + Math.min(way.long, (d > 0 ? M + W - x : x - M) + 130) / 66}); Object.assign(MAIL, {on: false, way: null, next: clock + r.stay + rnd(50, 110)}); hold(r.stay);
    play([[n, 'NICE DOGGY. NICE... DOGGIES?'], ['maildog0', 'WOOF! WOOF! WOOF!', 1.6], [n, 'NOBODY SAID ANYTHING ABOUT DOGS!', 2.6], ['maildog2', 'WE JUST WANT TO TALK!', 4.6], ['kory', 'THIS IS WHY I USE EMAIL.', 7]]);
  },
});
clicks({maildog: lines('HE SMELLS LIKE OTHER DOGS.', 'WE HAVE NEVER CAUGHT HIM. NOBODY KNOWS WHAT HAPPENS THEN.', 'IT WORKS EVERY TIME. HE ALWAYS LEAVES.')});
