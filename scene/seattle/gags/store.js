/* ---------- trips to the store, for one single thing. Out of their spot, off to the left, and back from the right with a lot more than that: the white van, for milk, and the green truck, for a screw. Everything goes back again, and on the second try they do get it ----------
   storeRun({
     car: 6, home: [x, y]            which of the parked cars, and where it stands
     people: [{from, who, name, as}] who goes along, from where. name: what they are called otherwise, as: and on the way
     door: [near, into]              how they get to it, and where they disappear behind it
     wants: {at, art, name}          what is missing. That is what one clicks. stays: it isn't taken along. buys: but they come home with a new one
     haul: [{at, art, on}]           what else there was. Where it ends up, and where it rides, seen from the front of the car
     rider: {art(f, rests), on, at, rests}   and somebody who came with it. rests: how many rows are hidden once they sit there
     heads: [[u, v, who]], stays     who can be seen through the windows, and who is still in there at the end
     says(m, a) })                   what there is to say. a: how long ago it began */
const STORERUNS = [], LEAVESIN = 2.8, COMESIN = 4, TOTHECAR = 76;
const headArt = sheet(9, 9, 4, 8, (p, who) => { if (who === 3) { p.ell(0, -3, 3.4, 3.2, K.BROWN, 5); p.put(-3, -6, K.BROWN, 4); p.put(3, -6, K.BROWN, 4); p.ell(-1, -2, 1.4, 1, K.TAN, 6); } else { p.ell(0, -3, 2.6, 2.8, K.SKINA, 5); p.box(-3, -7, 3, -5, K.HONEY, 5); if (who) p.box(2, -6, 4, -1, K.HONEY, 4); } p.put(-2, -3, K.INK, 0); });
const carNamed = id => PARKED.find(c => c.id === id);
trips(() => STORERUNS.filter(m => playing(m)).flatMap(m => m.going.map(({name}, i) => ({name, from: m.at + i * .25, back: m.at + m.back[i]}))));
const storeRun = how => { const m = Object.assign(act(0, {ways: [], back: [], going: []}), how, {street: closure()}); STORERUNS.push(m); return m; };
// where the car is by now, and whether it rolls
const carRoute = (m, a) => {
  const [x0, y0] = m.home, [lo, hi] = streetEnds(); if (a > m.off1 && a < m.in1 || a > m.off2 && a < m.in2) { const out = a - (a < m.in1 ? m.off1 : m.off2), left = (a < m.in1 ? m.in1 : m.in2) - a; if (out < LEAVESIN) { const q = out / LEAVESIN; return [lerp(x0, lo - 110, q * q), y0 - 9 * smooth(0, .4, q), 1]; } if (left > COMESIN) return [lo - 400, y0, 0]; const q = 1 - left / COMESIN; return [lerp(hi + 30, x0, 1 - (1 - q) ** 2), y0 - 9 * (1 - smooth(.66, 1, q)), 1]; } return [x0, y0, 0];
};
const unloaded = (m, i, a) => a - m.in1 - .5 - i * .55, reloaded = (m, i, a) => a - m.off2 + 3.2 - i * .55, aboard3 = (m, i, j, a) => a > m.off1 + LEAVESIN && unloaded(m, i, a) < 0 || reloaded(m, j, a) > .6 && a < m.off2 + LEAVESIN;   // how long ago each thing left the car, and went back into it
onto('lawn', t => { for (const m of STORERUNS) { const c = carNamed(m.car); if (playing(m, t)) { const [x, y, rolls] = carRoute(m, t - m.at); Object.assign(c, {x, y: Math.round(y) + (rolls && t * 9 & 1 ? -1 : 0)}); m.moved = true; } else if (m.moved) { m.moved = false; [c.x, c.y] = m.home; } } }, -5);
// who is in it, and what is on it. All of that stands where the car stands
const carLoad = (id, t, X, Y) => { const m = STORERUNS.find(m => m.car === id && playing(m, t)); if (!m) return; const a = t - m.at, sways = Math.round(Math.sin(t * 9) * .7), got = Math.max(...m.ways.map((w, i) => w.long / TOTHECAR + i * .25));
  if (carRoute(m, a)[2]) { const {art} = carNamed(id); tailLights(X, Y, tailOf(art)); headlamps(X, Y, headOf(art)); }
  groundedAt(Y + 1, () => {
    if (a > got && a < m.in2 + .3) for (const [u, v, who] of m.heads.slice(0, m.going.length)) blit(headArt(who), X + u, Y + v); if (m.stays && a > m.off2 + LEAVESIN) { const [u, v, who] = m.stays; tucked(headArt(who), X + u, Y + v + Math.round(smooth(m.stay - 1.4, m.stay - .2, a) * 9), Y + v + 1); }
    m.haul.forEach((h, i) => { if (aboard3(m, i, i, a)) blit(h.art, X + h.on[0] + (i ? sways : 0), Y + h.on[1]); }); if (m.rider && aboard3(m, m.haul.length, -1, a)) blit(m.rider.art(0, true), X + m.rider.on[0] + sways, Y + m.rider.on[1]);
  });
};
onto('kerb', (t, L) => { for (const m of STORERUNS) {
  if (!playing(m, t)) continue; const a = t - m.at, flies = (i, j, [u, v], [x, y], draw) => { const q = unloaded(m, i, a), r = reloaded(m, j, a); if (q < 0 || r > .6) return; const k = Math.min(clamp(q / .6), 1 - clamp(r / .6)); draw(lerp(m.home[0] + u, x, k) - L, lerp(m.home[1] + v, y, k) + oy - arch(k) * 26, k === 1, y); };
  m.haul.forEach((h, i) => flies(i, i, h.on, h.at, (X, Z, lies, y) => { if (lies) place(h.art, X, Z, 1, L); else groundedAt(y + oy, () => cast(h.art, X, Z, 1)); }));
  if (m.rider) flies(m.haul.length, -1, m.rider.on, m.rider.at, (X, Z, sits, y) => { groundedAt(y + 1 + oy, () => tucked(m.rider.art(Math.round(Math.sin(t * .9)), sits), X, Z - (sits ? m.rider.rests - 3 : 0), sits ? y - m.rider.rests + oy : 999)); zoneAt(m.rider.name, X, Z, 9, 26, 1); if (sits) groundedAt(y + 2 + oy, () => stream(t, 7, .5, (q, i) => puff(X + (cell(i, 971) - .5) * 26, y - 14 - q * 20 + oy, 3 + q * 5, 2 + q * 3, ink(WHITE, 6), 8 * (1 - q)), 970)); });
} });
// while the road isn't free yet
onto('verge', t => { for (const m of STORERUNS) { const sits = t - m.at - Math.max(...m.ways.map((w, i) => w.long / TOTHECAR + i * .25)); if (playing(m, t) && m.off1 === Infinity && sits > 1.2 + m.waits * 4.5) { m.waits++; say(nextLine(['SEAT BELTS, EVERYBODY.', 'AFTER YOU.', 'ANY DAY NOW.', 'NO, NO. YOU GO FIRST.'], 'merge'), 'car' + m.car); } } });
for (const [where, far] of [['kerb', true], ['path', false]]) onto(where, (t, L) => { for (const m of STORERUNS) { const {at: [x, y], art, name, stays} = m.wants; if (y < 361 !== far) continue;   // on the strip of grass, or in the garden. Whoever walks by is in between
  if (olden(t) || !stays && playing(m, t) && t - m.at > (m.brings || 0) * .25 && t - m.at < m.back[m.brings || 0]) continue; named(name, () => place(art, x - L, y + oy, 1, L)); } });
afoot(t => STORERUNS.flatMap(m => { if (!playing(m, t)) return []; const a = t - m.at;
  return m.ways.flatMap((way, i) => { const {who, as} = m.going[i], o = thereAndBack(way, a, {sets: i * .25, home: m.in2 + .5 + i * .3, speed: TOTHECAR, back: TOTHECAR * .8}); return o && !o.there ? [{...o, who, name: as, tall: who.h, then: i !== Math.min(m.brings || 0, m.going.length - 1) || m.wants.stays && !(m.wants.buys && o.home) ? undefined : (X, Y, d) => blit(m.wants.art, X + d * 8, Y - 13)}] : []; });
}));
// they run to the car at once, and drive off as soon as the road is free
function goShopping(m, where) { const [near, into] = m.door; m.going = HOMETIME.on ? [{...m.people[0], from: QUILTSIDE}] : m.people; Object.assign(m, {at: clock, stay: Infinity, ways: m.going.map(p => wayTo(p.from, near, {into})), off1: Infinity, in1: Infinity, off2: Infinity, in2: Infinity, back: m.going.map(() => Infinity), waits: 0}); close(m.street, m, () => setsOut(m), where); }
function setsOut(m) {
  const a = clock - m.at, walk = Math.max(...m.ways.map((w, i) => w.long / TOTHECAR + i * .25)); m.off1 = Math.max(walk, a) + .6; m.in1 = m.off1 + LEAVESIN + 1 + COMESIN; m.off2 = m.in1 + 13.2; m.in2 = m.off2 + LEAVESIN + .7 + COMESIN; m.back = m.ways.map((w, i) => m.in2 + .5 + i * .3 + w.long / TOTHECAR / .8); m.stay = m.back[0] + 9.5; play(m.says(m).map(([who, what, at]) => [who, what, at - a]));
}
// who has to come back before anybody can go. After dark he goes alone, once the girls are asleep and he sits on the quilt again
const notReady = () => HOMETIME.on ? seated() ? null : 'BEDTIME' : !kidsOut() || HOMETIME.on || isAway('sister0') || isAway('sister1') ? 'THE GIRLS' : !atPost() ? 'KORY' : runaway(clock) ? 'THE BABY' : null, SHOPSIN = ['road', 'nearwalk', 'garden'];
// the van
const milkArt = drawing(9, 14, 4, 12, p => { p.box(-3, -8, 4, 1, K.SNOW, 7); p.box(3, -8, 4, 1, K.SNOW, 4); p.poly([[-3, -8], [0, -11], [4, -8]], K.SNOW, 5.6); p.box(0, -12, 2, -10, K.SNOW, 7); p.box(-3, -5, 4, -2, K.DENIM, 5); });
const bearArt = sheet(26, 24, 13, 21, (p, f, bathes) => {   // f: which way he is looking
  p.ell(0, -5, 7.6, bathes ? 5 : 6.4, K.BROWN, 4.4); if (!bathes) for (const x of [-4, 4]) p.ell(x, -.6, 2.8, 1.6, K.BROWN, 3); for (const x of [-4.4, 4.4]) { p.ell(x, -17, 2, 2, K.BROWN, 4); p.ell(x, -16.8, 1, 1, K.TAN, 4); } p.ell(0, -12.6, 6, 5.4, K.BROWN, 5); p.ell(f * 1.4, -10.8, 3, 2.3, K.TAN, 6); p.box(f - 1, -13, f + 1, -11, K.INK, 1); for (const x of [-3, 2]) p.put(x + f, -14, K.INK, 0);
  for (const s of [-1, 1]) p.tube(s * 6, -6, s * (bathes ? 11 : 8), bathes ? -7 : -3, 1.9, 1.8, K.BROWN, 4);
});
const MILK = storeRun({
  car: 6, brings: 2, home: [203, 343], door: [[292, 341], [250, 336]], people: [{from: [470, 391], who: DAD, name: 'kory', as: 'daddy'}, ...SISTERS.map((who, i) => ({from: [249 + i * 28, 403], who, name: 'sister' + i, as: 'shopgirl' + i}))], wants: {at: [222, 353], art: milkArt, name: 'milk', stays: true, buys: true},
  haul: [
    {at: [262, 353], on: [42, -27], art: drawing(54, 12, 27, 9, p => { p.poly([[-26, -6], [-18, -2], [18, -2], [26, -6], [17, -5], [-17, -5]], K.RED, 5); p.poly([[-26, -6], [-17, -5], [17, -5], [26, -6], [14, -7], [-14, -7]], K.GOLD, 6); p.box(-5, -7, 6, -5, K.INK, 1); })},
    {at: [376, 353], on: [34, -30], art: drawing(42, 20, 21, 17, p => { p.ell(0, -12, 19, 3.6, K.GREY, 6); p.box(-19, -12, 20, -2, K.BROWN, 5); for (let x = -18; x < 20; x += 4) p.box(x, -11, x + 1, -2, K.BROWN, 3.4); p.ell(0, -1.6, 19, 2, K.BROWN, 3); p.ell(0, -12, 19, 3.6, K.GREY, 6.4); p.ell(0, -12, 17, 2.7, AZURE, 6); })},
    {at: [330, 352], on: [64, -26], art: drawing(42, 34, 21, 31, p => { for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const x = -18 + i * 7.6 + r * 3.8 | 0, y = -r * 7.4 | 0; p.box(x, y - 6, x + 7, y, K.SNOW, 6.6); p.box(x + 6, y - 6, x + 7, y, K.SNOW, 4); p.ell(x + 3.4, y - 6, 3.2, 1.3, K.SNOW, 7); p.put(x + 3, y - 6, K.TAN, 4); } p.box(-7, -11, 8, -3, K.RED, 5); letters('96', -3, -10, (x, y) => p.put(x, y, K.SNOW, 7)); })},
  ], rider: {name: 'bear', art: bearArt, on: [34, -38], at: [376, 353], rests: 11}, heads: [[26, -20, 0], [45, -20, 1], [58, -20, 2]], stays: [70, -20, 3],
  says(m) { const [sale, asks] = nextLine([['THEY HAD A SALE.', 'WHAT IS THE BEAR FOR?'], ['THE SAMPLES WERE GOOD.', 'IS THAT A HOT TUB?']], 'sale'); return [['car6', 'TO COSTCO!', m.off1 - .6], ['car6', sale, m.in1 + 2.9], ['picnic', asks, m.in1 + 5], ['car6', 'IT CAME WITH THE HOT TUB.', m.in1 + 7], ['picnic', 'DID YOU GET THE MILK?', m.in1 + 9.3], ['car6', '...', m.in1 + 11.3], ['car6', 'CAN WE KEEP THE BEAR?', m.in2 + .2], ['kory', 'ONE MILK. NOTHING ELSE.', m.back[0] + .2], ['picnic', nextLine(['THIS IS OAT MILK.', 'WE ALSO NEED EGGS.'], 'oat'), m.back[0] + 6.4]]; },
});
gag('milk', {
  colour: 'sky', title: 'SCOPE CREEP', about: 'Kory and the girls went to Costco in the white van, to get milk. Just milk.', clue: 'THERE IS AN EMPTY MILK CARTON IN FRONT OF THE WHITE VAN.', hint: 'WE ARE OUT OF MILK. AGAIN.', dry: true, cast: ['picnic', 'car6'], finishes: true,
  hello: () => say('WE ARE OUT OF MILK. JUST MILK, OK?', 'picnic'), where: SHOPSIN, rides: [MILK.street], on: [MILK, MILK.street], during: 'THEY WENT TO GET MILK. JUST MILK.', when: () => !olden(clock), otherwise: 'EMPTY.', waits: notReady, busy: 'EMPTY.', start: () => goShopping(MILK, SHOPSIN),
});
// the truck
const toolbox = drawing(19, 14, 9, 12, p => { p.box(-8, -7, 9, 1, K.RED, 5); p.box(-8, -7, 9, -6, K.RED, 6.6); p.box(-8, 0, 9, 1, K.RED, 3); p.box(-4, -11, 5, -10, K.INK, 3); for (const x of [-4, 4]) p.box(x, -10, x + 1, -7, K.INK, 3); p.box(-1, -6, 2, -3, K.GREY, 6); });
const tableSaw = drawing(44, 32, 22, 29, p => {   // four thousand dollars, and it has one job. He will use it once
  p.box(-9, -14, 11, 0, K.GREY, 3); p.box(-9, -14, -7, 0, K.GREY, 5); p.box(-11, -1, 13, 1, K.INK, 2); p.box(-19, -17, 20, -14, K.GREY, 6.6); p.box(-19, -15, 20, -14, K.GREY, 4); p.box(13, -20, 15, -14, K.GOLD, 6); p.box(-19, -20, 15, -18, K.GOLD, 6);
  for (let u = -6; u <= 6; u++) for (let v = 0; v < 7; v++) { const r = Math.hypot(u, v); if (r < 6.6) p.put(u - 2, -18 - v, K.GREY, r > 5.4 ? (u + v & 1 ? 7 : 3) : 7); } p.put(-2, -19, K.INK, 2);
  p.ell(-15, -9, 2.6, 2.6, K.INK, 2); p.box(-13, -10, -9, -9, K.GREY, 5); p.box(-7, -10, 11, -3, K.GOLD, 6); letters('$4999', -7, -9, (x, y) => p.put(x, y, K.INK, 1));
});
const SCREW = storeRun({
  car: 7, home: [424, 343], door: [[513, 341], [450, 336]], people: [{from: [470, 391], who: DAD, name: 'kory', as: 'handyman'}], wants: {at: [456, 353], art: toolbox, name: 'toolbox', stays: true},
  haul: [
    {at: [300, 353], on: [60, -23], art: drawing(54, 14, 27, 11, p => { for (let i = 0; i < 5; i++) { p.box(-26 + i, -2 - i * 2, 26 - (i * 5) % 7, -i * 2, BUTTER, 6 - (i & 1)); p.box(-26 + i, -1 - i * 2, 26 - (i * 5) % 7, -i * 2, BUTTER, 3); } p.box(20, -6, 25, -2, TAIL, 5); })},
    {at: [356, 352], on: [71, -32], art: drawing(18, 22, 8, 19, p => { p.box(2, -18, 8, -8, K.SNOW, 6); p.box(1, -19, 9, -17, K.SNOW, 7); p.ell(-2, -9, 6, 2, K.SNOW, 7); p.ell(-2, -9, 4, 1, AZURE, 5); p.poly([[-7, -8], [5, -8], [3, 0], [-3, 0]], K.SNOW, 5); p.box(-4, 0, 6, 1, K.SNOW, 4); })},
    {at: [386, 353], on: [58, -24], art: tableSaw},
  ], heads: [[29, -20, 0]],
  says(m) { const [boast, asks] = nextLine([['THERE WERE NO LINES.', 'WHAT DID THAT COST?'], ['I FOUND THE SCREW AISLE. I THINK.', 'WHOSE TOILET IS THAT?']], 'aisle'); return [['car7', 'TO HOME DEPOT!', m.off1 - .6], ['car7', boast, m.in1 + 2.9], ['picnic', asks, m.in1 + 5], ['car7', 'IT HAD A COUPON.', m.in1 + 7], ['picnic', 'DID YOU GET THE SCREW?', m.in1 + 9.6], ['car7', '...', m.in1 + 11.5], ['kory', 'ONE SCREW.', m.back[0] + .2], ['kory', nextLine(['IT IS THE WRONG SIZE.', 'IT IS A NAIL.'], 'size'), m.back[0] + 4]]; },
});
gag('toolbox', {
  colour: 'orange', title: 'DEPENDENCY HELL', about: 'Kory took the green truck to Home Depot, because he needed one screw.', clue: 'KORY LEFT HIS TOOLBOX NEXT TO THE GREEN TRUCK.', hint: 'THAT SHELF NEEDS ONE MORE SCREW.', dry: true, cast: ['picnic', 'car7'], finishes: true,
  hello: () => say('I NEED ONE SCREW. BACK IN 10 MINUTES.', 'kory'), where: SHOPSIN, rides: [SCREW.street], on: [SCREW, SCREW.street], during: 'HE WENT TO GET ONE SCREW.', when: () => !olden(clock), otherwise: 'CLANK.', waits: notReady, busy: 'CLANK.', start: () => goShopping(SCREW, SHOPSIN),
});
clicks({bear: lines('I AM ALSO 30% OFF.', 'NO RETURNS.', 'GRR. THAT IS, AAAAH.'), daddy: lines('JUST MILK. HOW HARD CAN IT BE?'), handyman: lines('TEN MINUTES. IN AND OUT.'), shopgirl: lines('SHOTGUN!', 'CAN WE GET A PONY?')});
