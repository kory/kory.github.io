/* ---------- now and then somebody drives off, and somebody else finds the gap. No gag: nobody has to look, and nothing makes way for it. The road is theirs for a moment, as it is for the march (closure, road.js) ---------- */
const KERBLIFE = act(0, {every: 45}), MOVER = {car: null, spot: null, coming: false, ready: 0, at: Infinity, from: 0}, OWNER = {way: null, at: -99, home: false, door: 0, who: null};
const farKerb = () => MOVER.car && MOVER.coming && !MOVER.spot.ours ? [...FLEET, MOVER.car] : FLEET;   // whoever is about to park there has the place already
// where a vehicle this long could stand over there: [from, to] for its left end. Anywhere at the kerb where no car is parked, and not in front of the fish stall, the driveway or the lemonade
const KEEPCLEAR = [{x: 172, w: 52}, {x: 262, w: 47}, {x: 448, w: 28}], KERBENDS = [-40, 690];
const gapsFor = long => {
  let free = KERBENDS[0]; const gaps = []; for (const o of [...farKerb(), ...KEEPCLEAR, {x: KERBENDS[1], w: 0}].sort((a, b) => a.x - b.x)) { gaps.push([free, o.x - 3 - long]); free = Math.max(free, o.x + o.w + 3); }
  return gaps.filter(([a, b]) => a <= b);
};
const PULLSOUT = {speed: 84, gains: 2.2, waits: 1.3}, RUNUP = PULLSOUT.speed * PULLSOUT.gains / 2, PASTIT = 34, BACKSIN = [.7, 3], OWNERPACE = 38;
const nearestDoor = x => DOORS.reduce((best, d, i) => !d.gone && Math.abs(d.x - x) < Math.abs(DOORS[best].x - x) ? i : best, 0);
// s seconds into it: how far along the street from its place, in the direction it is pointing, and how far out on the road (0 at the kerb, 1 on it)
function pullingOut(s) { const {speed, gains, waits} = PULLSOUT, a = Math.max(0, s - waits), u = a < gains ? speed * a * a / gains / 2 : RUNUP + speed * (a - gains); return [u, smooth(3, 44, u)]; }
function pullingIn(s, far) {                         // past the gap, a look over the shoulder, and in backwards
  const {speed, gains} = PULLSOUT, cruise = (far + PASTIT - RUNUP) / speed, a = s - cruise; if (a < gains) return [a < 0 ? -far + speed * s : PASTIT - speed * (gains - a) ** 2 / gains / 2, 1];
  const k = clamp((a - gains - BACKSIN[0]) / BACKSIN[1]); return [PASTIT * (1 - smooth(0, 1, k)), 1 - smooth(.2, .85, k)];
}
const tillGone = ({turned, x, w}) => tillOff(turned ? x : x + w, turned ? 1 : -1, 1, 30), fromAfar = ({turned, x, w}) => { const [lo, hi] = streetEnds(); return turned ? x + w - lo + 30 : hi - x + 30; };
const OPENROAD = Object.assign(closure(), {draw(x, y, bump, L) {
  const m = MOVER, c = m.car, s = clock - m.at; if (!c || s < 0) return; const [u, out] = m.coming ? pullingIn(s, m.from) : pullingOut(s), X = Math.round(c.x + u * (c.turned ? 1 : -1)) - L, kerb = c.y - (m.spot.ours ? NARROW : 0), lane = SCENE.road.y + (c.turned ? SCENE.road.nearer : 0);
  if (onScreen(X, c.w + 20, c.w + 20)) facing(c.turned, X, c.w, () => driveBy('car' + c.id, 22)(c.art, X, Math.round(lerp(kerb, lane, out)) + oy, u > 20 && out === 1 ? bump : 0, L));
}});
const OFFWEGO = ['FREEING UP MEMORY.', 'I WILL NEVER GET THIS SPOT BACK.', 'BYE! SAVE MY SPOT!', 'BACK IN FIVE EPOCHS.'], PARKEDIT = ['NAILED IT. ON THE THIRD EPOCH.', 'PARALLEL PARKING. SINGLE THREADED.', 'IT FITS. I DID NOT EVEN OVERFIT.', 'CLOSE ENOUGH TO THE CURB. IT CONVERGED.'];
const fromCar = (list, deck, id, wait) => { const z = zoneOf('car' + id); if (!staged() && z && z.x0 > 0 && z.x1 < W) say(nextLine(list, deck), 'car' + id, wait); };
// the owner: from the nearest door to the pavement beside the car, or back. On our side nobody has to be seen
function walksOver(c, home, at) {
  const door = nearestDoor(c.x + c.w / 2), d = DOORS[door], way = wayTo([d.x + 4, d.foot + NARROW], [c.x + c.w * .4, 308]); Object.assign(OWNER, {way, home, door, at, opened: false, who: {...HOMES[door % HOMES.length], h: 22}}); return way.long / OWNERPACE;
}
function drivesOff(c) {
  const spot = KERB.find(s => s.id === c.id), wait = spot.ours ? 0 : walksOver(c, false, clock) + STEPS_OUT + .1; Object.assign(MOVER, {car: c, spot, coming: false, at: Infinity, ready: clock + wait});
}
function comesToPark(spot) { const c = parkedIn(spot, newcomer(spot)); Object.assign(MOVER, {car: c, spot, coming: true, from: fromAfar(c), at: Infinity, ready: clock}); }
const needsRoad = ({car, coming, from}) => { const {speed, gains, waits} = PULLSOUT; return coming ? (from + PASTIT - RUNUP) / speed + gains + BACKSIN[0] + BACKSIN[1] + .2 : waits + gains + (tillGone(car) - RUNUP) / speed; };
function sets(m) {
  if (!m.car) return; m.at = clock; if (m.coming) return; const all = sideOf(m.spot), i = all.indexOf(m.car); if (i < 0) return;
  all.splice(i, 1); fromCar(OFFWEGO, 'leaving', m.car.id, .3);
}
function kerbLife(t) {
  const m = MOVER, c = m.car; if (c && m.at === Infinity && t >= m.ready && !sentFor(OPENROAD)) close(OPENROAD, needsRoad(m), () => sets(m), []);   // as soon as the road is free
  if (c && m.at < t && t - m.at > OPENROAD.stays - .1) { if (m.coming) { sideOf(m.spot).push(c); fromCar(PARKEDIT, 'arriving', c.id, .2); if (!m.spot.ours) walksOver(c, true, t + 1.2); } m.car = null; m.at = Infinity; }
  if (c || !onCue(KERBLIFE, t)) return; KERBLIFE.next += rnd(0, 45); if (olden(t) || JUMP.asked || playing(JUMP, t) || CALLOUT.kind || GUEST.now || GUEST.next.length) return;
  const free = KERB.filter(s => !taken(s)), here = [...FLEET, ...PARKED.filter(c => !c.moves)]; if (free.length && (here.length < 4 || Math.random() < .5)) comesToPark(free[Math.random() * free.length | 0]); else drivesOff(here[Math.random() * here.length | 0]);
}
onto('trees', kerbLife, -99);   // before anything on the street is drawn, or a car would be missing for a moment
afoot(t => {
  const o = OWNER, a = t - o.at; if (!o.way) return []; const takes = o.way.long / OWNERPACE, s = o.home ? takes - a : a; const inside = o.home ? aboard(a) : aboard(Math.max(a, 0), takes); if (o.home ? a > takes : a < 0) return [];
  if (!o.opened && (o.home ? a > takes - .6 : true)) { o.opened = true; openUp(o.door); } const {x, y, d} = strides(o.way, s * OWNERPACE, o.home); return [{x, y, d, p: striding(o.who, a * OWNERPACE), name: 'owner', tall: 22, inside}];
});
clicks({owner: lines('WHERE DID I PARK? OH. THERE.', 'STREET PARKING IS A ZERO-SUM GAME.', 'I MOVE IT SO IT DOES NOT GET LONELY.')});
