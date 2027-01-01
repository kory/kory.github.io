/* ---------- click the ice cream truck and it pulls over, and whoever is young and nearby comes running. Never the same crowd twice ---------- */
// all measured as on our side of the street. PITCHES: where the truck stops, at a gap between the parked cars, so that everybody can get to its window. ATWINDOW: where they stand, seen from the truck
const PITCHES = [318, 105], ATWINDOW = [47, 62, 33, 76], TREATS = {crowd: [], back: -99, rained: -99}, SPRINT = 78, STROLL = 46;
const youngster = (o, near) => { const all = {...o, poses: null}, own = y => near ? sizedAt(all, y) : all; return {   // near: one of ours, from the garden. y: where they are
  runs: (s, y) => { const o = own(y), p = pose(o, footing(s / (stride(o.h) * (o.run ? 1.5 : 1))), person); return [p, ...p.hand]; },
  waits: y => { const o = own(y); return [once(o.seen ||= {}, 'back', () => resident(o, 0, 1, true))]; },
  eats: (f, y) => { const o = own(y), k = (o.h || 21) / 21; return [once(o.seen ||= {}, f, () => resident(o, f, 0)), (5 + [0, 1, 2, 1][f] * 1.1) * k, -17.4 * k]; },
}; };
const KIDS = [
  ...[0, 1].map(i => ({name: 'sister' + i, ...youngster(SISTERS[i], true), at: [262 + (i ? 15 : -13), 402], free: () => kidsOut() && !catching('sister' + i) && !playing(ESCAPE) && !engaged(['garden'])})),
  ...TEAM.map((o, i) => ({name: 'baseball' + i, far: true, ...youngster({h: 17, top: o.top, leg: K.SNOW, skin: K.SKINA, hair: K.BROWN, hat: o.cap}), at: [o.x, o.y + NARROW], free: () => GAME.kind !== 'smash' && !engaged([around(o.x, o.y + NARROW)])})),
  {name: 'swing', far: true, ...youngster(BOY), at: [SWING.x, 278], free: () => SWING.home === 0 && !engaged([around(SWING.x, 278)])},
  {name: 'lemonade', far: true, ...youngster(SELLER), at: [461, 306], free: () => !engaged([around(461, 306)])},
];
const fetching = (name, t = clock) => { const now = timeOf(CONEKIDS, t); return TREATS.crowd.some(k => k.name === name && now >= k.sets && now < k.back) || catching(name, t); };   // they aren't where they usually are
const ORDERS = ['ONE OF EVERY FLAVOR, PLEASE. IT IS CALLED SAMPLING.', 'CAN I GET THE LONG CONTEXT CONE?', 'I WANT WHAT THEY ARE HAVING. DISTILLATION!', 'SPRINKLES ARE JUST NOISE. ADD MORE NOISE.', 'IS THERE A FREE TIER?'],
  VENDOR = ['NO FINE TUNING. THESE WEIGHTS ARE FROZEN.', 'ONE SCOOP PER REQUEST, KIDS.', 'BRAIN FREEZE IS JUST A COLD START.', 'TWO SCOOPS? THAT IS THE PRO PLAN.'], NOSALE = ['MY DEMAND FORECAST WAS TRAINED ON JULY.', 'ICE CREAM! ALSO AVAILABLE AS SOUP!', 'ZERO CUSTOMERS. NOT EVEN ON THE FREE TIER.'], PARENTS = ['THAT WAS SUPPOSED TO BE AFTER DINNER.', 'WHO GAVE THEM MY CREDIT CARD?', 'NOBODY TELL THEIR DENTIST.'];
const canReach = (truck, aside) => ATWINDOW.map(u => truck + fromNose(u)).filter(x => roomFor(x, 339 - aside));   // where somebody can stand at the window: not where a car is parked
function kidsCome({at: truck, still: stopped, aside, box}) {                     // truck: where it is going to stand, wait: in how many seconds
  const spots = canReach(truck, aside), near = shuffled(KIDS.filter(k => !HOMETIME.on && !olden(clock) && k.free())).filter((_, i) => i < spots.length && (!i || Math.random() < .6));
  TREATS.crowd = near.map((k, i) => {                // nobody sets foot on the road before the truck stands still
    const there = wayTo(k.at, [spots[i], 339 - aside + (i & 1)], {more: [box, AROUNDHIM]}), takes = there.long / SPRINT, sets = Math.max(clock + .5 + i * .3, stopped + (k.far ? 1.5 : .3) + i * .2 - takes); return {...k, there, sets, comes: sets + takes};
  });
  const ready = Math.max(stopped + 1, ...TREATS.crowd.map(k => k.comes)), off = ready + 6.2; TREATS.crowd.forEach((k, i) => { k.served = ready + 1.6 + i * .6; k.leaves = off + (k.far ? 1.7 : .3) + i * .3; k.back = k.leaves + k.there.long / STROLL; });
  TREATS.back = Math.max(clock, ...TREATS.crowd.map(k => k.back)); return {ready, off};
}
const CONE = drawing(5, 8, 2, 6, p => { p.box(-1, -2, 2, 0, K.TAN, 5); p.put(0, 0, K.TAN, 4); p.ell(.5, -3.4, 2, 1.8, K.PINK, 6); p.put(0, -5, K.RED, 5); });
// nobody stands in line in the rain: whoever is there, or on the way, turns round and goes home
function rainedOff(t) {
  if (!HOMETIME.rain || TREATS.rained === DRIZZLE.began) return; TREATS.rained = DRIZZLE.began; if (t >= TREATS.back) return; const names = TREATS.crowd.map(k => k.name);
  TREATS.crowd = TREATS.crowd.filter(k => t >= k.sets && t < k.back); TREATS.crowd.forEach((k, i) => { if (t > k.leaves) return; const {long} = k.there, s = Math.min(long, (t - k.sets) * SPRINT); k.leaves = s < long ? t - (long - s) / STROLL : t + .4 + i * .3; k.back = k.leaves + long / STROLL; });
  TREATS.back = Math.max(t, ...TREATS.crowd.map(k => k.back)); if (playing(TREAT, t)) { TREAT.stay = t + 5 - TREAT.at; sayings = sayings.filter(b => b.t0 <= t || b.name !== 'car9' && !names.includes(b.name)); say(nextLine(NOSALE), 'car9', 1.6); }
}
const CONEKIDS = afoot(t => rainedOff(t) || TREATS.crowd.filter(k => t >= k.sets && t < k.back).map(k => {
  const home = t > k.leaves, s = home ? k.there.long - (t - k.leaves) * STROLL : Math.min(k.there.long, (t - k.sets) * SPRINT), {x, y, d, moving} = strides(k.there, s, home), got = t > k.served, runs = moving || home;
  const [p, hx, hy] = runs ? k.runs(s, y) : got ? k.eats(t * 2.4 & 3, y) : k.waits(y); return {x, y, p, d: runs ? d : 1, name: k.name, tall: 20, then(X, Y, d) { if (got) blit(CONE, X + d * hx, Y + hy, FLUT); }};
}));
gag('car9', {
  colour: 'pink', title: 'I SCREAM, YOU SCREAM', about: 'The ice cream truck stops, and kids come running from everywhere.',
  where: ['road'], hint: 'LISTEN! THE ICE CREAM TRUCK!', hinted: {passing: true}, on: () => clock < TREAT.at + TREAT.stay, during: VENDOR,
  start({n, z, cx}) {
    const {M} = lookingAt(), x = z.x0, spot = (PITCHES.find(p => (ONROAD.turned ? p > x + M + brakingWay(72) : p < x + M - brakingWay(72)) && p - M > 4 && p - M + 100 < W) ?? x + M) - M, park = parkAt(TREAT, x, spot, 72, (at, aside) => canReach(at, aside).length === ATWINDOW.length); if (!park) return false;
    const {ready, off} = kidsCome(park), {crowd} = TREATS, girls = crowd.some(k => /sister/.test(k.name)), lead = crowd.reduce((a, b) => !a || b.comes < a.comes ? b : a, null); TREAT.stay = off - TREAT.at;
    spray(cx, z.y0, 16, [-22, 22], [-36, -16], paints(6, TULIP, DAFF, WHITE, SLATE), {g: 50, s: 2});
    play([[n, 'ICE CREAM!'], ...(lead ? [[lead.name, 'ICE CREAM!!!', .8], [lead.name, nextLine(ORDERS, 'orders'), ready - clock + .3], [n, nextLine(VENDOR, 'vendor'), ready - clock + 2.6], ...(girls ? [['picnic', nextLine(PARENTS, 'parents'), ready - clock + 4.8]] : [])] : [[n, HOMETIME.rain ? nextLine(NOSALE) : 'HELLO? ANYBODY? THIS IS A VERY COLD START.', park.wait + 1.6]])]);
  },
});
