/* ---------- Debug Pest Control. Either somebody who is just at the house next door, and would like to sell you something, or a real pest problem. There is no such company. There is such a salesman, every summer ---------- */
const PESTJOB = act(0, {kind: null, plan: null, door: 0, next: null, rung: 0}), PESTSTOP = stops(8), PESTTURNS = [];
const giantAnt = (p, x, y) => {                       // on the roof, as it should be
  for (const [a, c] of [[-4, -7], [-1, -2], [2, 3], [4, 7]]) { p.line(x + a * .4, y - 2, x + a, y - 3, K.INK, 2); p.line(x + a, y - 3, x + c, y + 2, K.INK, 2); }
  p.ell(x + 6, y - 3, 4, 2.7, K.RED, 3.6); p.ell(x, y - 2.6, 2.2, 1.8, K.RED, 4.6); p.ell(x - 5, y - 3.4, 2.6, 2.3, K.RED, 4.6); p.put(x - 6, y - 4, K.SNOW, 7); p.line(x - 6, y - 6, x - 9, y - 8, K.INK, 3); p.line(x - 5, y - 6, x - 5, y - 8, K.INK, 3);
};
const pestVan = portrait(66, 46, p => {               // one of the small ones, no longer than a car and hardly any higher
  p.poly([[1, -7], [1, -15], [4, -18], [13, -20], [20, -29], [25, -31], [63, -31], [65, -28], [66, -7]], WHITE, (x, y) => y < -28 ? 7 : 6.5 + (y + 16) * -.03); p.poly([[14, -20], [21, -28], [23, -28], [23, -20]], GLASS, 1.6); p.poly([[25, -20], [25, -28], [33, -28], [33, -20]], GLASS, 1.6); p.line(27, -21, 30, -26, GLASS, 5);
  p.box(0, -9, 66, -5, LEAF, 4); p.box(35, -30, 36, -9, WHITE, 3.6); p.box(30, -18, 34, -17, DARK, 2); p.box(1, -16, 5, -13, LAMP, 7); p.box(64, -23, 66, -17, TAIL, 5); p.box(0, -11, 3, -9, DARK, 2);
  letters('DEBUG', 41, -27, (x, y) => p.put(x, y, LEAF, 2)); letters('PEST', 38, -19, (x, y) => p.put(x, y, DARK, 1)); p.ell(58.5, -17, 3, 3, TAIL, 5, 0, 0); p.line(56, -15, 61, -19, WHITE, 7);
  giantAnt(p, 46, -33); for (const x of [12, 53]) { p.ell(x, -5.4, 6, 6, DARK, 1.2); p.ell(x, -5, 3, 3, SLATE, 6); p.put(x, -5, DARK, 2); }
});
const PESTVAN = {wait: 11, speed: 78, body: 66, pullsIn: 320, often: .7, art: pestVan, draw(x, y, bump, L) { driveBy('pest', 33)(pestVan, x, y, bump, L); }};
drives(PESTVAN);
const SALESGUY = {h: 24, top: K.KELLY, leg: K.TAN, skin: K.SKINB, hair: K.BLOND, hat: K.KELLY, lead: 1}, SPRAYGUY = {h: 25, top: K.SNOW, leg: K.SNOW, skin: K.SKINA, hair: K.BROWN, hat: K.KELLY, shades: 1, lead: 1}, TABLETLIGHT = fixture({power: POWER.BATTERY, light: [30, .5]});
// s: who sells, 1 and 2: whoever lives at the first door and the second, k: Kory. [who, what, how many seconds after that door was opened]
const SALESPITCHES = [
  {one: [['s', 'HI! WE ARE JUST AT THE HOUSE NEXT DOOR.', 0], ['1', 'WHICH ONE?', 2.3], ['s', 'THE... NEXT ONE.', 4], ['1', 'GO AWAY.', 5.8]], two: [['s', 'HI! YOUR NEIGHBOR JUST SIGNED UP!', 0], ['2', 'I HEARD THE WHOLE THING. GO AWAY.', 2.3], ['k', 'ZERO-SHOT. ZERO SALES.', 5]]},
  {one: [['s', 'WE HAVE A TRUCK IN THE AREA TODAY.', 0], ['1', 'I CAN SEE THE TRUCK. IT HAS AN ANT ON IT.', 2.3], ['1', 'GO AWAY.', 5.2]], two: [['s', 'HI! DO YOU HAVE ANY BUGS?', 0], ['2', 'I AM A SOFTWARE ENGINEER.', 2.2], ['2', 'GO AWAY.', 4.4], ['k', 'THAT WAS A YES.', 6]]},
  {one: [['s', 'THE FIRST MONTH IS FREE!', 0], ['1', 'CAN YOU NOT READ? NO SOLICITORS.', 2.2], ['s', 'SIR, I ONLY DO TEXT TO SPEECH.', 4.6], ['1', 'GO AWAY.', 6.8]], two: [['s', 'HELLO! WE ARE JUST NEXT DOOR...', 0], ['2', 'GO. AWAY.', 2], ['k', 'RETRY WITH EXPONENTIAL BACKOFF.', 4]]},
];
// pulls over, and then it is one or the other
function pestCall(x) {
  const kind = oneOf(PESTTURNS, ['sales', 'ants']), o = curbside(PESTSTOP, x, PESTVAN.speed, 27, true); if (!o) { PESTTURNS.push(kind); return false; }
  const from = [o.way.at(0).x, o.way.at(0).y], at = o.still + .5; Object.assign(PESTJOB, {kind, door: o.door, next: null, at, rung: 0}); (kind === 'sales' ? sells_ : infested)(o, from, at); PESTJOB.stay = PESTJOB.plan.secs; leavesAt(PESTSTOP, at + PESTJOB.plan.secs + .5); return true;
}
function sells_({door, box, wait}, from, at) {
  const j = PESTJOB, far = i => Math.abs(DOORS[i].x - DOORS[door].x), next = doorsInView(6).filter(i => i !== door).sort((a, b) => far(a) - far(b))[0] ?? null, {one, two} = nextLine(SALESPITCHES, 'pitches'), spot = i => doorstep(i, 9, 5), more = [box], steps = [{way: wayTo(from, spot(door), {more}), speed: 46, doing: 'comes'}, {at: spot(door), secs: 1, d: -1, doing: 'rings'}, {at: spot(door), secs: 7.8, d: -1, doing: 'pitch1'}];
  if (next !== null) steps.push({way: wayTo(spot(door), spot(next)), speed: 50, doing: 'again'}, {at: spot(next), secs: 1, d: -1, doing: 'rings2'}, {at: spot(next), secs: 6.6, d: -1, doing: 'pitch2'}); steps.push({way: wayTo(spot(next ?? door), from, {more}), speed: 54, doing: 'goes'});
  const plan = errand(steps), who = {s: 'salesguy', 1: 'door' + door, 2: 'door' + next, k: 'kory'}, says = (lines_, doing) => lines_.map(([n, text, s]) => [who[n], text, at - clock + plan.when(doing) + s + .2]); Object.assign(j, {plan, next});
  play([['pest', 'DEBUG PEST CONTROL! WE ARE EVERYWHERE!', wait + .3], ...says(one, 'pitch1'), ...next === null ? [] : says(two, 'pitch2')]);
}
/* the real thing. HILLS: where they live, in front of every house, in rows as on our side */
const HILLS = [[106, 282], [180, 282], [392, 282]], ANTS = 2.6, MARCH = 13;   // how far apart they are, and how fast
const antHill = drawing(19, 10, 9, 8, p => { p.ell(0, 1, 8.6, 7, K.HONEY, 4.4); p.box(-9, 2, 10, 4, K.HONEY, 3); p.ell(0, -5, 2, 1.2, K.INK, 0, 0, 0); });
const LOOT = [   // whatever they can get hold of
  drawing(13, 11, 6, 9, p => { p.box(-5, -7, 5, 1, K.GREY, (x, y) => 6 - (y + 7) * .3); p.box(-4, -8, 4, -7, K.INK, 1); p.box(-3, -9, 0, -7, K.TAN, 5); p.box(1, -9, 4, -7, K.TAN, 5); p.box(5, -5, 6, -3, K.INK, 2); }),                       // the toaster
  drawing(11, 15, 5, 13, p => { p.poly([[-2, -12], [2, -12], [5, -6], [-5, -6]], K.GOLD, 6); p.box(0, -6, 1, 0, K.BROWN, 4); p.box(-2, 0, 3, 1, K.BROWN, 3); }),                                                                                     // a lamp
  drawing(15, 11, 7, 9, p => { p.box(-5, -8, 6, -1, K.GREY, 4); p.box(-4, -7, 5, -2, K.TEAL, 6); p.box(-7, -1, 8, 1, K.GREY, 6); }),                                                                                                                 // the laptop
  drawing(13, 11, 6, 9, p => { p.box(-5, -4, 6, 1, K.PINK, 6); p.box(-5, -5, 6, -3, K.SNOW, 7); for (const x of [-3, 0, 3]) { p.box(x, -8, x + 1, -5, K.TEAL, 5); p.put(x, -9, K.GOLD, 7); } }),                                                       // somebody's birthday cake
  drawing(15, 17, 7, 15, p => { p.box(-5, -14, -3, -5, K.BROWN, 4); p.box(-5, -6, 6, -4, K.BROWN, 5); p.box(-5, -4, -3, 1, K.BROWN, 3); p.box(4, -4, 6, 1, K.BROWN, 4); p.box(-5, -13, 1, -11, K.BROWN, 5); }),                                   // a chair
];
const FREIGHT = 24;                                    // how many dots behind each other those come
function infested({door, box, wait}, from, at) {
  const j = PESTJOB, hill = HILLS[door], spot = [hill[0] + 17, hill[1] + 3], way = wayTo(from, spot, {more: [box]}); j.trail = route([doorstep(door, 0, 1), [lerp(DOORS[door].x + 4, hill[0], .35), hill[1] - 8], [hill[0], hill[1] - 2]]);
  j.plan = errand([{way, speed: 44, doing: 'comes'}, {at: spot, secs: 1.6, d: -1, doing: 'looks'}, {at: spot, secs: 3.8, d: -1, doing: 'sprays'}, {at: spot, secs: 2.2, d: -1, doing: 'oops'}, {way, from: 1, to: 0, speed: 30, doing: 'carried'}]); j.began = clock; answer(door, true);
  const t = doing => at - clock + j.plan.when(doing), d = 'door' + door, [finds, ends] = nextLine([['THAT IS NOT A BUG. THAT IS A MULTI-AGENT SYSTEM.', 'CAN THEY DO THE DISHES?'], ['FORTY THOUSAND AGENTS. NO SUPERVISION.', 'STILL CHEAPER THAN THE MOVERS.']], 'ants');
  play([[d, 'HELP! THE ANTS TOOK MY TOASTER!', .9], ['pest', 'DEBUG PEST CONTROL! WE FIND BUGS!', wait + .3], ['sprayguy', finds, t('looks') - .6], ['sprayguy', 'PSSSSSHHHT!', t('sprays') + .9], ['ants', 'PATCHED IN VERSION 2.', t('oops') - .9], ['sprayguy', 'HEY! PUT ME DOWN!', t('carried') - .5], ['kory', nextLine(['CLOSED. WON\'T FIX.', 'SWARM INTELLIGENCE. HE HAD NO CHANCE.'], 'wontfix'), t('carried') + 1.6], [d, ends, t('carried') + 3.8]]);
}
const swarming = t => playing(PESTJOB, t) || PESTJOB.kind === 'ants' && t >= PESTJOB.began && t < PESTJOB.at + PESTJOB.stay, antAt = (X, Y, i) => { put(X, Y, ink(K.INK, 1)); put(X + 1, Y, ink(K.INK, 2)); if (clock * 11 + i & 1) put(X + 2, Y, ink(K.INK, 1)); };
onto('lawn', (t, L) => {
  const j = PESTJOB; if (j.kind !== 'ants' || !swarming(t) || !j.trail) return; const a = t - j.began, [hx, hy] = HILLS[j.door], up = smooth(0, 1.2, a) * (1 - smooth(j.at + j.stay - 1.6, j.at + j.stay - .2, t)), HX = hx - L, HY = hy - NARROW + oy; if (!onScreen(HX, 120)) return; const {trail} = j, phase = j.plan.now(t - j.at)?.doing;
  tucked(antHill, HX, Math.round(HY + (1 - up) * 9), HY + 1); const long = trail.long, out = clamp((a - .4) * MARCH * 2.4 / long), last = clamp((t - j.at - j.plan.when('oops')) * 1.1);   // once he has sprayed them, they all have something better to do
  for (let i = 0; i < long / ANTS; i++) for (const back of [0, 1]) { const q = mod(i * ANTS + (back ? -1 : 1) * a * MARCH, long) / long; if (q > out || cell(i, 920 + back) < last) continue; const {x, y} = trail.at(q); groundedAt(y - NARROW + oy, () => antAt(Math.round(x - L) + back * 2 - 1, Math.round(y - NARROW + oy) + back * 2 - (cell(i, 922) > .5 ? 1 : 0), i)); }
  for (let n = 0; n * FREIGHT < a * MARCH; n++) { const s = a * MARCH - 8 - n * FREIGHT; if (s < 0 || s > long || last > 0 && s < long * .5) continue; const {x, y} = trail.at(s / long), row = y - NARROW + oy, sinks = smooth(long - 7, long, s) * 15; groundedAt(row + 1, () => tucked(LOOT[n % LOOT.length], Math.round(x - L), Math.round(row - 2 + sinks + (t * 8 + n & 1)), row - 1)); }
  zone('ants', HX - 12, HY - 12, HX + 12, HY + 4); if (phase === 'sprays') stream(t, 22, 1.6, (q, i) => puff(HX + 12 - q * 20 + (cell(i, 924) - .5) * 12 * q, HY - 8 + q * 6 + (cell(i, 925) - .5) * 9 * q, 2 + q * 6, 2 + q * 4, ink(LEAF, 6), 9 * (1 - q)), 923);
});
afoot(t => {
  const j = PESTJOB, a = t - j.at, o = j.plan?.now(a); if (!o || !playing(j, t)) return []; const inside = Math.max(aboard(a), aboard(a, j.plan.secs));
  if (j.kind === 'sales') {
    for (const [n, doing, door] of [[1, 'rings', j.door], [2, 'rings2', j.next]]) if (o.doing === doing && o.since > .5 && j.rung < n) { j.rung = n; answer(door, true); }
    return [{...o, who: SALESGUY, name: 'salesguy', inside, then(X, Y, d) { const [hx, hy] = pose(SALESGUY, -1, person).hand, x = X + d * (hx + 1); fill(x - 2, x + 3, Y + hy - 4, Y + hy + 3, ink(K.INK, 2)); fill(x - 1, x + 2, Y + hy - 3, Y + hy + 2, ink(K.TEAL, 7)); TABLETLIGHT.shine(x, Y + hy, Y + 3); }}];
  }
  const swarm = (X, Y, wide, n) => { for (let i = 0; i < n; i++) antAt(Math.round(X + (cell(i, 926) - .5) * wide + Math.sin(t * 6 + i)), Math.round(Y - cell(i, 927) * 3), i); };
  if (o.doing === 'carried') return [{x: o.x, y: o.y, d: o.d, name: 'sprayguy', tall: 12, inside, then(X, Y, d) { spun(pose(SPRAYGUY, Math.floor(t * 20) & 15, person), X + 12 * d, Y - 6 - (t * 8 & 1), d * TURN / 4 * -1); swarm(X, Y, 28, 46); }}];   // flat on his back, and off he goes
  const closing = o.doing === 'oops' ? clamp(o.since / 1.6) : 0;
  return [{...o, who: SPRAYGUY, name: 'sprayguy', inside, hop: o.doing === 'oops' && o.since > .7 ? Math.abs(Math.sin(t * 11)) * 3 : 0, then(X, Y, d) {
    const [hx, hy] = pose(SPRAYGUY, -1, person).hand, x = X + d * hx, y = Y + hy; fill(X - d * 5 - 2, X - d * 5 + 2, Y - 18, Y - 8, ink(K.RED, 5)); fill(X - d * 5 - 1, X - d * 5 + 1, Y - 20, Y - 18, ink(K.GREY, 5)); streak(x, y, x + d * 7, y + 2, ink(K.GREY, 6));   // the tank on his back, and the wand
    if (closing) swarm(X - (1 - closing) * 20, Y, 10 + 8 * closing, Math.round(46 * closing));
  }}];
});
surprise(() => summon(PESTVAN, x => pestCall(x), ['road']));
gag('pest', {
  walks: true, colour: 'lime', title: 'DEBUGGING', about: 'Debug Pest Control stops by, whether anybody has called them or not.', hello: 'WE ARE IN YOUR AREA!', where: ['road'], rides: PESTVAN, cast: ['ants'],
  kinds: {sales: ['JUST NEXT DOOR', 'A salesman goes from door to door, and is sent away at every one of them.', `${TAP} THE PEST CONTROL VAN. IT HAS AN ANT ON THE ROOF.`], ants: ['SWARM INTELLIGENCE', 'Ants carry off everything in the house, and then the exterminator as well.', `${TAP} THE PEST CONTROL VAN AGAIN.`]}, kind: () => PESTJOB.kind,
  hint: `THERE IS A VAN WITH AN ANT ON IT. ${TAP} IT.`, hinted: {passing: true}, on: [PESTSTOP, () => swarming(clock) && PESTJOB.kind === 'ants'], during: ['WE ARE JUST NEXT DOOR.', 'DO YOU HAVE A MINUTE?', 'IT IS NOT A BUG. IT IS A SALES LEAD.'], start: ({z}) => pestCall(z.x0),
});
clicks({salesguy: lines('DO YOU OWN THIS WEBSITE?', 'I HAVE A GREAT OFFER ON WASPS.', 'NO IS JUST A YES WITH LOW CONFIDENCE.'), sprayguy: lines('STAND BACK. I HAVE ROOT ACCESS.', 'THIS WORKED IN TESTING.'), ants: lines('WE ARE MANY. WE ARE HUNGRY.', 'NO COMMENT. ALSO, NO CRUMBS.', 'CONSENSUS REACHED: CAKE.')});
occupies(() => [PESTJOB.door, PESTJOB.next], PESTSTOP);
