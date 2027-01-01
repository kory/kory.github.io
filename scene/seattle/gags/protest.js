/* ---------- somebody with blue hair and a coffee walks by every now and then. She has opinions, and a low opinion of yours. Ask often enough, and the whole street is a march. No car gets through ---------- */
const ACTIVIST = {h: 27, top: K.PLUM, leg: K.INK, skin: K.SKINA, hair: K.DENIM, long: 1, bag: K.TAN, lead: 1}, HER = {s: -1, d: 1, next: 12 + Math.random() * 50, last: 0, talks: -99};
const PROTEST = act(0, {d: 1, middle: 0, half: 0, comes: 0, sets: 0, crowd: [], way: null, car: null}), BLOCKADE = stops(8);   // d: which way they march. middle, half: where the crowd stops, and how long it is. comes: when it has got there, sets: when it moves on
const dyed = o => once(o.dyed ||= {}, o.f, () => { const p = person(o, o.f); for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] - 1 >> 3 === K.DENIM) p.d[i] = Math.min(8 + K.DENIM * 8, p.d[i] + 1); return p; }), herPose = f => { ACTIVIST.f = f; return dyed(ACTIVIST); };   // as blue as it gets
const LATTE = drawing(5, 7, 2, 5, p => { p.box(-1, -4, 2, 1, K.SNOW, 7); p.box(-1, -2, 2, 0, K.TAN, 4); p.box(-2, -5, 3, -4, K.INK, 3); });
const OPINIONS = ['DISAGREEING WITH ME IS VIOLENCE.', 'EVERYONE IS WELCOME! EXCEPT REPUBLICANS. AND MODERATES. AND DAVE.', 'I HATE CAPITALISM. SENT FROM MY IPHONE.', 'I BLOCKED MY DAD. HE LIKES PARKING LOTS.', 'ABOLISH LANDLORDS! MINE IS MY MOM.', 'THIS LATTE IS NINE DOLLARS. SMASH THE SYSTEM.', 'IN DENMARK THIS WOULD BE FREE. I HAVE BEEN TO THE AIRPORT.', 'YOUR SILENCE IS VIOLENCE. SO IS YOUR TONE.', 'I DO NOT DEBATE FASCISTS. YOU SAID HELLO, SO YOU ARE ONE.', 'EAT THE RICH! ARE THEY GLUTEN FREE?', 'NOBODY IS ILLEGAL. EXCEPT LEAF BLOWERS.', 'SEIZE THE MEANS OF INFERENCE! I USED UP MY FREE MESSAGES.', 'WE NEED MORE HOUSING! NOT HERE. THIS IS HISTORIC.', 'REAL SOCIALISM HAS NEVER BEEN TRIED. NEITHER HAS MY PODCAST.', 'THE PLANET IS DYING AND YOU ARE CLICKING ON ME?'];
const SIGNS = [['EAT THE', 'RICH'], ['BE KIND', 'OR ELSE'], ['TAX', 'YOU'], ['RENT IS', 'VIOLENCE'], ['ABOLISH', 'MONDAYS'], ['I AM', 'SO ANGRY'], ['HONK IF', 'GUILTY'], ['COEXIST', '(NOT U)'], ['FREE', 'STUFF'], ['SEIZE', 'THE GPUS'], ['DEFUND', 'MY DAD'], ['NO CARS', 'NO MEAT'], ['MODERATE', 'IS A SLUR'], ['THIS IS', 'MY SIGN'], ['CANCEL', 'DAVE'], ['UNIONIZE', 'THE CATS'], ['REPUBS', 'GO HOME']];
const CHANTS = [
  ['WHAT DO WE WANT?', 'TOLERANCE!', 'WHO DO WE TOLERATE?', 'PEOPLE WHO AGREE WITH US!'], ['HEY HEY! HO HO!', 'THE WHOLE SYSTEM HAS GOT TO GO!', 'AND THEN WHAT?', 'WE FORM A COMMITTEE!'],
  ['WHAT DO WE WANT?', 'FREE EVERYTHING!', 'WHO WILL PAY FOR IT?', 'SOMEBODY ELSE!'], ['WHOSE STREET?', 'OUR STREET!', 'WHO FIXES THE POTHOLES?', '...THE GOVERNMENT!'],
];
// whoever is stuck in front of them. c: the car, h: she, m: somebody in the crowd. It ends with the car backing away
const QUARRELS = [
  [['c', 'HONK! I AM ON YOUR SIDE!'], ['h', 'DID YOU VOTE FOR BERNIE?'], ['c', 'YES!'], ['m', 'BOTH TIMES?'], ['c', '...ONCE.'], ['m', 'BOOOOO! TRAITOR!']],
  [['c', 'HONK! I AM LATE FOR WORK!'], ['h', 'WORK IS VIOLENCE!'], ['c', 'I AM A NURSE!'], ['m', 'WE ARE MARCHING FOR NURSES!'], ['c', 'SO CAN I GET THROUGH?'], ['h', 'NO.']],
  [['c', 'HONK! I SEE BOTH SIDES HERE.'], ['m', 'GASP! A MODERATE!'], ['h', 'THAT IS A REPUBLICAN WITH A TOTE BAG!'], ['c', 'IT IS FROM PUBLIC RADIO!'], ['m', 'BACK IT UP!']],
  [['c', 'HONK! REPUBLICAN COMING THROUGH!'], ['m', 'BOOOOOOO!'], ['h', 'WE HATE HATE! AND ALSO YOU!'], ['c', 'I BROUGHT DONUTS.'], ['m', 'ARE THEY VEGAN?'], ['c', 'NO.'], ['m', 'BOOOOOOO!']],
  Object.assign([['c', 'HONK! IT IS AN ELECTRIC CAR!'], ['m', 'OK. WHOSE?'], ['c', '...I BOUGHT IT BEFORE HE WENT CRAZY!'], ['h', 'THERE IS A STICKER FOR THAT. DOES NOT COUNT.'], ['m', 'SHAME! SHAME!']], {car: modelS}),
];
const placard = sheet(48, 58, 24, 56, (p, i, up) => { const text = SIGNS[i], w = Math.max(...text.map(s => s.length)) * 4 + 3, x = -(w >> 1); p.box(0, -24 - up, 1, 2, K.TAN, 4); p.box(x, -36 - up, x + w, -21 - up, [K.SNOW, K.GOLD, K.PINK, K.SNOW, K.TEAL][i % 5], 6.4); p.box(x, -22 - up, x + w, -21 - up, K.TAN, 3); text.forEach((s, j) => letters(s, x + (w - s.length * 4 + 1 >> 1), -34 - up + j * 6, (u, v) => p.put(u, v, K.INK, 1))); });
const CROWDED = [22, 24, 26, 28].map((h, k) => Array.from({length: 8}, (_, i) => { const r = j => cell(i * 7 + k * 31, 680 + j), of = (list, j) => list[r(j) * list.length | 0]; return {h: h + (i & 1), top: of([K.TEAL, K.GOLD, K.KELLY, K.RED, K.PLUM, K.MOSS, K.PINK, K.INK, K.DENIM], 0), leg: of([K.INK, K.DENIM, K.TAN, K.INK], 1), skin: of([K.SKINA, K.SKINB, K.SKINC, K.SKIND], 2), hair: of([K.INK, K.AUBURN, K.BROWN, K.GREY, K.BLOND, K.PINK, K.TEAL], 3), long: i % 3 === 0 ? 1 : 0, bun: i % 5 === 2 ? 1 : 0, hat: i % 4 === 3 ? of([K.RED, K.MOSS, K.PLUM], 4) : undefined, lead: 1}; }));   // who they are: eight of each size, the nearer the bigger
// the far sidewalk, the road, and our side: all of it
const ROWS = [[295, 0], [301, 0], [324, 1], [330, 1], [349, 2], [356, 2], [363, 3], [370, 3]], SPACING = 15, JOGS = 46, WALKS = 36, BACKSUP = 58;
function rally(x) {
  const p = PROTEST, {M} = lookingAt(), [lo, hi] = streetEnds(), d = x > (lo + hi) / 2 ? -1 : 1, columns = clamp(Math.floor(W * .5 / SPACING), 8, 18), half = columns * SPACING / 2, middle = M + (d > 0 ? Math.min(W / 2, W - 118 - half) : Math.max(W / 2, 118 + half)), from = d > 0 ? lo - half - 40 : hi + half + 40;   // there has to be room for a car in front of them
  const signs = shuffled(SIGNS.map((_, i) => i)); let n = 0, held = 0; Object.assign(p, {at: clock, d, middle, half, from, comes: 1 + Math.abs(middle - from) / JOGS, sets: Infinity, stay: Infinity, car: null, way: null});
  p.crowd = ROWS.flatMap(([y, size], row) => Array.from({length: columns}, (_, i) => { const r = cell(i * 5 + row, 670); if (r < .1) return null; const id = n++; return {o: CROWDED[size][(i * 3 + row * 5) % 8], off: ((i + .5) / columns - .5) * half * 2 + (r - .5) * 8 + (row & 1 ? 5 : 0), y: y + cell(i, 671 + row) * 3 - 1.5, late: cell(i, 690 + row) * .5, id, sign: (i * 2 + row * 3) % 9 < 2 ? signs[held++ % signs.length] : -1, tall: held % 3 * 7}; }).filter(Boolean));
  for (const [name, y, off] of [['marcher0', 356, .5], ['marcher1', 363, .1], ['marcher2', 349, .8]]) p.crowd.filter(c => !c.name && Math.abs(c.y - y) < 4).reduce((a, c) => Math.abs(c.off - off * half * d) < Math.abs(a.off - off * half * d) ? c : a).name = name;   // these three do the talking
  p.way = wayTo([x, 366], [middle + d * (half + 12), 351]); summon(HEMMEDIN, null, ['road', 'garden', 'lawn'], d < 0); p.quarrel = freshPick(QUARRELS);
  play([['picnic', 'ARE THEY MAD AT US?', p.comes - 3.4], ['kory', 'STATISTICALLY, YES.', p.comes - 1.2], ...nextLine(CHANTS, 'chants').map((s, i) => [i & 1 ? 'marcher' + (i >> 1) : 'activist', s, p.comes + .8 + i * 2.1])]); hold(p.comes + 12);
}
// how far the crowd is from the spot where it stops: it comes jogging, waits, and walks on
const crowdAt = (t, late = 0) => { const p = PROTEST, a = t - p.at - late; return a < p.comes ? p.d * -JOGS * (p.comes - Math.max(1, a)) : p.d * WALKS * Math.max(0, a - p.sets) * smooth(-1, 1.2, a - p.sets); };
/* the car. It stops right in front of them, there is a discussion, and then it goes back where it came from */
const HEMMEDIN = {wait: 40, speed: 80, body: 72, long: 130, draw(x, y, bump, L) {
  const p = PROTEST, art = p.car ||= p.quarrel.car || freshPick(ORDINARY), a = clock - p.at, back = backedUp(clock), rolls = back > 0; if (p.sets === Infinity && ONROAD.shown > 40) argue(x);
  driveBy('blocked', 22)(art, x + back, y, rolls || !playing(BLOCKADE) ? bump : 0, L); if (rolls) { const u = x + back + art.w - 14; sheen(u, y - 9, 7, 5, pack([255, 255, 240]), 12); if (NIGHT.lamps) torch(u, y - 9, 70, [.9, .9, .85], .8 * NIGHT.lamps, y + 1, -1); }   // the white lights that say: backwards
  if (back > W + 160) nextUp(roadTime(clock));       // whoever is next waits until the last of them has gone
}};
const MARCHROUTE = closure();
const backedUp = t => { const a = t - PROTEST.at - PROTEST.sets + 1.6; return a <= 0 ? 0 : BACKSUP * (a < 1.4 ? a * a / 2.8 : a - .7); };
function argue(x) {
  const p = PROTEST, {M} = lookingAt(), nose = p.middle + p.d * (p.half + 30), wait = pullUp(BLOCKADE, x, ONROAD.turned ? nose - 72 - M : nose - M, HEMMEDIN.speed); if (wait === null) return;
  const a = clock - p.at, begins = Math.max(a + wait + 1.2, p.comes + 9.6), script = p.quarrel.map(([who, text], i) => [{c: 'blocked', h: 'activist', m: 'marcher' + (i & 1 ? 0 : 2)}[who], text, begins - a + i * 2.3]), ends = begins + p.quarrel.length * 2.3; p.sets = ends + 1.4;
  p.stay = p.sets + (Math.abs((p.d > 0 ? streetEnds()[1] : streetEnds()[0]) - p.middle) + p.half + 50) / WALKS + 1; BLOCKADE.stay = p.at + p.stay - BLOCKADE.at;
  play([...script, ['blocked', 'OK! OK! BEEP. BEEP. BEEP.', ends - a], ['marcher0', 'WE DID IT! WE ENDED TRAFFIC!', ends - a + 3], ['activist', 'SAME TIME TOMORROW! AFTER PILATES!', ends - a + 5.6], ['kory', 'I JUST WANTED MY PACKAGE.', ends - a + 8.4]]); hold(p.stay - a);
}
afoot(t => {
  const h = HER, p = PROTEST, on = playing(p, t), a = t - p.at, dt = clamp(t - h.last, 0, .2), [lo, hi] = streetEnds(), all = []; h.last = t; if (!on && h.s < 0 && t > h.next && !olden(t)) Object.assign(h, {s: 0, d: Math.random() < .5 ? -1 : 1});
  const latte = (X, Y, d) => { const chats = t - h.talks < 4.5, [hx, hy] = herPose(-1).hand, sip = chats && (t - h.talks) % 3 > 2.2 ? 1 : 0; blit(LATTE, X + d * (hx + 1 - sip * 3), Y + hy + 1 - sip * 6, FLUT); stream(t, 3, .7, (q, i) => put(X + d * hx + Math.sin(q * 6 + i) * 1.4, Y + hy - 5 - q * 7, folk(K.SNOW, 7), 7 * (1 - q) | 0)); };
  if (!on) {                                          // just out for a walk
    if (h.s < 0) return []; const chats = t - h.talks < 4.5 || sentFor(MARCHROUTE) || inLine('activist'); if (!chats) h.s += dt * 12; const x = h.d > 0 ? lo - 24 + h.s : hi + 24 - h.s; if (x < lo - 30 || x > hi + 30) { h.s = -1; h.next = t + rnd(50, 140); return []; }
    return [{x, y: 366, d: h.d, p: herPose(chats ? -1 : footing(h.s / stride(27))), name: 'activist', tall: 27, then: latte}];
  }
  h.s = -1; h.next = t + rnd(80, 170); const gone = crowdAt(t), going = a > p.sets, there = a > p.comes, q = clamp(a / (p.comes - .5)), at = strides(p.way, q * p.way.long);   // she goes ahead, right up to the bumper
  all.push({x: going ? p.way.at(1).x + gone : at.x, y: at.y, d: q < 1 ? at.d : p.d, p: herPose(q < 1 ? footing(q * p.way.long / stride(27)) : going ? footing(Math.abs(gone) / stride(27)) : -1), name: 'activist', tall: 27, hop: there && !going ? Math.abs(Math.sin(t * 5)) * 2 : 0, then: latte});
  for (const c of p.crowd) {
    const u = crowdAt(t, there && !going ? 0 : c.late), x = p.middle + c.off + u; if (x < lo - 60 || x > hi + 60) continue; const moving = u !== 0, hop = moving ? 0 : Math.max(0, Math.sin(t * 5.2 + c.id * 1.7)) * 3, art = pose(c.o, moving ? footing(Math.abs(u) / stride(c.o.h) + c.id * .37) : -1, person);
    all.push({x, y: c.y, d: p.d, p: art, name: c.name, tall: c.o.h, hop, then: c.sign < 0 ? undefined : (X, Y, d) => { const [hx, hy] = pose(c.o, -1, person).hand; blit(placard(c.sign, c.tall), X + d * hx, Y + hy + (t * 2.6 + c.id & 1), FLUT); }});
  }
  return all;
});
gag('activist', {
  title: 'MOSTLY PEACEFUL', about: 'A protest march blocks the street, and argues with the driver who is stuck behind it.', kind: () => playing(PROTEST) ? '' : null,
  where: ['road', 'garden', 'lawn'], clicks: [4, 6], rides: [HEMMEDIN, MARCHROUTE], hint: 'THE ONE WITH THE BLUE HAIR HATES EVERYBODY. ASK HER WHY.', hinted: {passing: true}, on: () => playing(PROTEST) || sentFor(MARCHROUTE), during: ['LOUDER! THEY CAN STILL THINK!', 'ARE YOU FILMING? FILM MY GOOD SIDE.', 'CHECK YOUR PRIVILEGE. AND YOUR MIRRORS.'], always() { HER.talks = clock; }, before: [OPINIONS], busy: OPINIONS,
  start({z, n}) {                                     // not before the last car has gone. She waits for that, and then the next one is theirs
    const x = middle(z) + lookingAt().N; play([[n, 'THAT IS IT. EVERYBODY INTO THE STREET!'], ...(busyRoad() ? [[n, 'AFTER THIS CAR. SAFETY FIRST.', 2.8]] : [])]); close(MARCHROUTE, .5, () => rally(x), ['road', 'garden', 'lawn']);
  },
});
clicks({
  marcher: lines('I DO NOT KNOW WHAT THIS ONE IS ABOUT. I LOVE IT.', 'I HATE EVERYONE WHO HATES.', 'MY THERAPIST SAID TO GO OUTSIDE.', 'DAVE IS NOT INVITED.', 'I DROVE HERE. DO NOT TELL ANYONE.'),
  blocked: lines('HONK!', 'I LIVE HERE!', 'I DONATED! TWICE!'),
});
