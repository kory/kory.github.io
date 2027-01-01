/* ---------- somebody's dinner, and somebody's ride. Both stop at a house, any house, and one person walks from the car to the door or the other way ---------- */
// at: the car. row: 339 is on our side of it, 324 on the other. Whoever drives gets out on the left, and passengers on the right. If it has pulled in, everybody gets out on the sidewalk
const besideCar = (at, u, left, aside) => [at + fromNose(u), aside ? 309 : left === ONROAD.turned ? 324 : 339];
// pulls over near one of the doors in view: {door, d, way: from the car to the door, still: when it stands}, or nothing
function curbside(stop, x, speed, u, left, across = false) {   // across: right across the driveway of the garage
  const {M} = lookingAt(), door = doorsInView(10).find(i => !across || Math.abs(DOORS[i].x - DRIVEWAY) < 120); if (door === undefined) return null; const d = DOORS[door], long = bodyOf(ONROAD.c);
  const park = parkAt(stop, x, across ? DRIVEWAY - M : clamp(d.x - M - long / 2, 6, W - long - 6), speed, (at, aside) => roomFor(...besideCar(at, u, left, aside), 6), across && [[DRIVEWAY, DRIVEWAY]]); if (!park) return null;
  return {...park, door, d, way: wayTo(besideCar(park.at, u, left, park.aside), [d.x + 4, d.foot + NARROW + 1], {more: [park.box]})};
}

/* ---------- dinner. Only after dark ---------- */
const FOODGUY = {h: 24, top: K.CREAM, leg: K.DENIM, skin: K.SKINC, hair: K.INK, hat: K.MOSS, lead: 1}, HANDSFREE = {...FOODGUY, lead: 0}, DINNER = act(0, {plan: null, door: 0, eaten: 0}), DINNERSTOP = stops(8);
const TAKEOUT = drawing(9, 11, 4, 10, p => { p.box(-3, -7, 4, 1, K.TAN, 5); p.box(-3, -7, 4, -6, K.TAN, 6.6); p.box(3, -6, 4, 1, K.TAN, 3.4); p.line(-1, -9, 1, -9, K.BROWN, 5); p.put(-2, -8, K.BROWN, 5); p.put(2, -8, K.BROWN, 5); p.box(-1, -4, 2, -2, K.KELLY, 5); });
const EATING = [
  ['LEAVE IT AT THE DOOR. SAY NOTHING.', 'IT IS FROM THE PLACE ON THE CORNER. I CAN SEE IT FROM HERE.', 'LAST MILE DELIVERY. IT WAS ONE BLOCK.'],
  ['ONE BURRITO. FOUR FEES.', 'THE FRIES ARE COLD. THE APP SAYS THEY ARE HOT.', 'HE TRUSTS THE MODEL.'],
  ['PHOTO TAKEN. IT WAS MY THUMB.', 'I ORDERED SUSHI. THIS IS A CHARGER.', 'CLOSE ENOUGH. SAME EMBEDDING.'],
];
function dropFood(x) {
  const across = !shutter.open && !GARAGE.out && !playing(SAWING) && reachable(x, DRIVEWAY, 74) && oneOf(PARKSBADLY, [true, false]);
  const o = curbside(DINNERSTOP, x, 74, 25, true, across); if (!o) return false; if (across && o.aside) return inTheWayOf(o); const {door, d, way, still, wait} = o, front = [d.x + 4, d.foot + NARROW + 1], at = still + .7;
  const plan = errand([{way, speed: 44, doing: 'bring'}, {at: front, secs: 1.3, doing: 'drop'}, {at: front, secs: 1.9, doing: 'photo'}, {way, from: 1, to: 0, speed: 58, doing: 'back'}]), t = doing => at - clock + plan.when(doing), [first, second, third] = nextLine(EATING, 'dinners');
  Object.assign(DINNER, {plan, door, at, stay: plan.secs + 9, eaten: at + plan.when('back') + 3.4, opened: false}); DINNERSTOP.stay = at + plan.secs - DINNERSTOP.at + BRAKE + .6;
  play([['eats', '1 MILE. ONLY $$$$$$$$.', wait + .4], ['foodguy', first, t('drop') + .2], ['door' + door, second, t('back') + 2.6], ['kory', third, t('back') + 5.6]]); return true;
}
/* ---------- the same, right across a driveway. The garage opens, and somebody would like a word ---------- */
const DRIVEWAY = 251, STANDOFF = act(0, {plan: null}), PARKSBADLY = [], IRATE = [18, 20, 22, 24].map(h => ({h, top: K.RED, leg: K.SKINA, skin: K.SKINA, hair: K.GREY, silver: 1, coat: 1, slim: 1.25})), POINTING = IRATE.map(o => ({...o, lead: 1}));   // bigger, the nearer he comes. In his bathrobe
const oneOf = (deck, all) => { if (!deck.length) deck.push(...shuffled(all)); return deck.pop(); };
// i: the man, f: who brings the food, k: Kory
const ROWS_OVER_IT = [
  [['i', 'HEY! THAT IS A DRIVEWAY!'], ['f', 'TWO SECONDS!'], ['i', 'THAT WAS TWO SECONDS AGO!'], ['f', 'DO YOU WANT A FRY?'], ['i', '...TWO FRIES.'], ['k', 'DEADLOCK RESOLVED. COST: TWO FRIES.']],
  [['i', 'MOVE! THE! CAR!'], ['f', 'AN AI SAID I CAN PARK HERE!'], ['i', 'IT MADE THAT UP!'], ['f', 'IT SOUNDED VERY SURE.'], ['i', 'SO DO I!'], ['k', 'TWO MODELS. NO GROUND TRUTH.']],
  [['i', 'CAN YOU NOT READ? NO PARKING!'], ['f', 'I AM NOT PARKING. I AM PAUSING.'], ['i', 'I AM CALLING SOMEBODY!'], ['f', 'IS IT FOR DELIVERY?'], ['i', 'OUT!'], ['k', 'BLOCKING CALL. SHOULD HAVE BEEN ASYNC.']],
];
function inTheWayOf({door, d, way, still, at: car, aside, wait, box}) {
  const front = [d.x + 4, d.foot + NARROW + 1], at = still + .7, side = ONROAD.turned ? -1 : 1, [cx, cy] = besideCar(car, 25, true, aside), spot = [cx + side * 19, cy - 6];
  const inside = route([[269, 242 + NARROW], [286, 242 + NARROW]]), over = wayTo([286, 243 + NARROW], spot, {more: [box]}), comes = [{way: inside, speed: 22, doing: 'inside'}, {way: over, speed: 46, doing: 'comes'}];
  const opens = at + 1.4, there = opens + 1.1 + errand(comes).secs, script = nextLine(ROWS_OVER_IT, 'rows'), done = there + 5 * 2.5, bring = [{way, speed: 44, doing: 'bring'}, {at: front, secs: 1.3, doing: 'drop'}, {at: front, secs: .8, doing: 'photo'}, {way, from: 1, to: 0, speed: 64, doing: 'back'}];
  const plan = errand([...bring, {at: [cx, cy], secs: Math.max(.6, done - at - errand(bring).secs), d: side, doing: 'argue'}]);
  Object.assign(DINNER, {plan, door, at, stay: plan.secs + 9, eaten: at + plan.when('back') + 3.4, opened: false}); DINNERSTOP.stay = at + plan.secs - DINNERSTOP.at + BRAKE + .6;
  const leaves = at + plan.secs + 2.2, his = errand([...comes, {at: spot, secs: leaves - there, d: -side, doing: 'yell'}, {way: over, from: 1, to: 0, speed: 30, doing: 'goes'}, {way: inside, from: 1, to: 0, speed: 22, doing: 'inside'}]);
  Object.assign(STANDOFF, {plan: his, at: opens, stay: 1.1 + his.secs + .3, opened: false});
  play([['eats', '1 MILE. ONLY $$$$$$$$.', wait + .4], ['garage', 'HONK! HONK!', opens - clock + .9], ...script.map(([who, text], i) => [{i: 'irate', f: 'foodguy', k: 'kory'}[who], text, there - clock - .6 + i * 2.5])]); return true;
}
afoot(t => {
  const b = STANDOFF, a = t - b.at - 1.1, on = playing(b, t); if (on && !b.opened) { b.opened = true; Object.assign(shutter, {open: true, at: t, secs: b.stay}); }
  const o = on && b.plan.now(a); if (!o) return []; const n = clamp(Math.floor((o.y - 266) / 11), 0, 3), who = IRATE[n], step = o.moving ? footing(o.s / stride(who.h)) : -1, up = o.doing === 'yell' && t * 1.9 % 1 < .55;
  if (o.doing === 'inside') return [{x: o.x, y: o.y, name: 'irate', tall: 16, then: (X, Y) => inGarage(lookingAt().M, () => cast(pose(stooped(who), step, person), X, Y, o.d))}];
  return [{x: o.x, y: o.y, d: o.d, p: pose(up ? POINTING[n] : who, step, person), name: 'irate', tall: who.h, hop: up && t * 1.9 % 1 < .15 ? 1 : 0, then(X, Y) {   // the belt, and light enough to see who is yelling at whom
    fill(X - 2, X + 3, Y - Math.round(who.h * .5), Y - Math.round(who.h * .5) + 1, folk(K.SNOW, 6)); lamp(X, Y - 12, 44, 1, Y + 6);
  }}];
});
afoot(t => {
  const f = DINNER, a = t - f.at; if (!f.plan || a < -STEPS_OUT || a > f.stay) return []; const {secs} = f.plan, inside = aboard(a, secs), o = inside < 1 && f.plan.now(clamp(a, 0, secs - .01)), d = DOORS[f.door], all = [], has = o && o.doing === 'bring';
  if (t > f.eaten - 2.2 && !f.opened) { f.opened = true; answer(f.door, true); }   // somebody comes to get it as soon as nobody is looking
  if (!has && t < f.eaten) all.push({x: d.x + 9, y: d.foot + NARROW + 1.5, p: TAKEOUT});
  if (o) all.push({x: o.x, y: o.y, d: o.d, inside, p: pose(has || o.doing === 'photo' ? FOODGUY : HANDSFREE, o.moving ? footing(o.s / stride(24)) : -1, person), name: 'foodguy', tall: 24, then(X, Y, d) {
    const [hx, hy] = pose(FOODGUY, -1, person).hand; if (has) blit(TAKEOUT, X + d * (hx + 1), Y + hy + 9 + (o.moving && t * 7 & 1 ? 1 : 0), FLUT); if (o.doing === 'photo') { fill(X + d * hx, X + d * hx + 2, Y + hy - 3, Y + hy + 1, folk(K.INK, 2)); if (NIGHT.level) light(X + d * hx, Y + hy - 2, 26, [.7, .85, 1], .5 * NIGHT.level, Y); }   // by the light of his phone
  }});
  return all;
});
gag('eats', { walks: true,
  colour: 'green', title: 'SOMEBODY ORDERED FRIES', about: "The Uber Eats driver brings somebody's dinner.", kinds: {door: ['LEFT AT THE DOOR', 'The driver leaves it at the door and takes a photo.'], blocked: ['BLOCKING CALL', 'The driver blocks a driveway, and the neighbor comes out in his bathrobe to yell.']}, kind: () => STANDOFF.at > DINNERSTOP.at ? 'blocked' : 'door',
  hello: 'I THINK THIS IS THE HOUSE.', where: ['road'], rides: EATSCAR, hint: 'SOMEBODY ORDERED FRIES AGAIN.', hinted: {passing: true}, on: () => clock < DINNERSTOP.at + DINNERSTOP.stay || playing(STANDOFF), during: ['IT IS NOT MY FOOD.', 'I ATE ONE FRY. FOR QUALITY.'],
  start: ({z}) => dropFood(z.x0),
});

/* ---------- a ride. Somebody is picked up, or comes home ---------- */
const FARES = [{h: 25, top: K.TEAL, leg: K.INK, skin: K.SKINB, hair: K.INK, bag: K.PLUM}, {h: 23, top: K.RED, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, long: 1}, {h: 26, top: K.GREY, leg: K.TAN, skin: K.SKINC, hair: K.INK, shades: 1}, {h: 24, top: K.PLUM, leg: K.INK, skin: K.SKINA, hair: K.AUBURN, bun: 1, bag: K.TEAL}, {h: 22, top: K.MOSS, leg: K.DENIM, skin: K.SKINA, hair: K.GREY, hat: K.TAN}].map(o => ({...o, lead: 1}));
const RIDE = act(0, {way: null, home: false, door: 0, who: FARES[0]}), RIDESTOP = stops(8), HURRIED = 42;
// c: the car, r: the rider, k: Kory
const PICKUPS = [
  [['c', 'I AM OUTSIDE.'], ['r', 'SO AM I. WHERE ARE YOU?'], ['c', 'BEHIND YOU.'], ['k', 'TWO AGENTS. ZERO COORDINATION.']],
  [['c', 'AIRPORT?'], ['r', 'NO. THAT HOUSE OVER THERE.'], ['c', '...THAT IS FOUR DOORS DOWN.'], ['r', 'IT LOOKED LIKE RAIN.']],
  [['c', 'QUIET RIDE OR CHATTY RIDE?'], ['r', 'WHAT DOES CHATTY COST?'], ['c', 'YOUR SANITY.'], ['k', 'TEMPERATURE SET TO ONE.']],
], DROPOFFS = [
  [['c', 'FIVE STARS?'], ['r', 'YOU MISSED THREE EXITS.'], ['c', 'I WAS EXPLORING.'], ['k', 'EXPLORE VERSUS EXPLOIT. CLASSIC.']],
  [['r', 'THANKS! LOVED THE PODCAST!'], ['c', 'THAT WAS ME TALKING.'], ['r', 'OH.'], ['k', 'ONE STAR. WOULD LISTEN AGAIN.']],
  [['c', 'THAT WILL BE 94 DOLLARS.'], ['r', 'FOR SIX BLOCKS?'], ['c', 'SURGE PRICING. SOMEBODY SNEEZED.'], ['k', 'SUPPLY, DEMAND, AND VIBES.']],
];
function giveRide(x) {
  const o = curbside(RIDESTOP, x, 78, 44, false); if (!o) return false; const {door, way, still, wait} = o, home = Math.random() < .5, takes = way.long / HURRIED, at = still + (home ? .9 : 1.6), name = RIDECARS.indexOf(ONROAD.c) === 1 ? 'lyft' : 'uber';
  Object.assign(RIDE, {way, home, door, who: freshPick(FARES), at, stay: takes + .7, opened: false}); const script = nextLine(home ? DROPOFFS : PICKUPS, 'rides' + home), first = home ? at - clock + .4 : wait + .5; RIDESTOP.stay = Math.max(at + takes + 1.4, clock + first + 7.4) - RIDESTOP.at;
  play(script.map(([who, text], i) => [{c: name, r: 'rider', k: 'kory'}[who], text, first + i * 2.5])); return true;
}
afoot(t => {
  const r = RIDE, a = t - r.at; if (!r.way || a > r.stay || a < -.6) return []; const takes = r.stay - .7, s = clamp((r.home ? a : takes - a) / takes) * r.way.long, inside = r.home ? aboard(a) : aboard(Math.max(a, 0), takes);
  if ((r.home ? a > takes - .6 : a > -.6) && !r.opened) { r.opened = true; openUp(r.door); } if (r.home ? a > takes : a < 0) return [];
  const {x, y, d, moving} = strides(r.way, s, !r.home); return [{x, y, d, p: pose(r.who, moving ? footing(s / stride(r.who.h)) : -1, person), name: 'rider', tall: r.who.h, inside, then(X, Y, d) { const [hx, hy] = pose(r.who, -1, person).hand; fill(X + d * hx, X + d * hx + 1, Y + hy - 3, Y + hy, folk(K.INK, 2)); if (NIGHT.level) light(X + d * hx, Y + hy - 2, 22, [.7, .85, 1], .4 * NIGHT.level, Y); }}];   // looking at the phone all the way
});
const rideUp = () => summon(freshPick(RIDECARS), x => giveRide(x), ['road']);
surprise(rideUp); surprise(() => NIGHT.level > .5 ? summon(EATSCAR, x => dropFood(x), ['road']) : rideUp());
const DRIVERSAY = ['MY OTHER CAR IS ALSO A CAR.', 'I HAVE A 4.97. DO NOT ASK ABOUT THE .03.', 'WATER? GUM? CRYPTO ADVICE?', 'I DRIVE FOR BOTH. THEY DO NOT KNOW.'];
gag(['uber', 'lyft'], { walks: true,
  colour: [44, 44, 52], title: 'FIVE STARS', about: 'An Uber or a Lyft stops for somebody.', kinds: {away: ['PICKUP', 'Somebody runs out of the house and gets in.'], home: ['DROPOFF', 'Somebody gets out and goes home.']}, kind: () => RIDE.home ? 'home' : 'away',
  hello: 'RIDE FOR... SOMEBODY?', where: ['road'], rides: RIDECARS, hint: 'SOMEBODY CALLED A CAR.', hinted: {passing: true}, clicks: [1, 2], on: () => clock < RIDESTOP.at + RIDESTOP.stay, before: [DRIVERSAY], during: DRIVERSAY, busy: DRIVERSAY,
  start: ({z}) => giveRide(z.x0),
});
clicks({irate: lines('IT IS PAINTED ON THE CURB!', 'I HAVE LIVED HERE FOR 30 YEARS!', 'I JUST WANT TO GO TO THE HARDWARE STORE.'), foodguy: lines('DO NOT TALK TO ME. TALK TO THE APP.', 'I HAVE SEEN WHAT PEOPLE EAT AT 11 PM.', 'THE SODA IS SEPARATE. IT IS ALWAYS SEPARATE.'), rider: lines('IT SAYS HE IS ARRIVING NOW.', 'I COULD HAVE WALKED. BUT I DID NOT.', 'WHICH ONE IS A CAMRY?')});
occupies(() => [clock < DINNER.at + DINNER.stay && DINNER.door, clock < RIDE.at + RIDE.stay && RIDE.door]);
