/* ---------- a Cessna on floats, as they fly them off Lake Union, nose on: a speck over the peaks, then right over the roof, and after a turn behind us all the way back again. If there is water, it comes down on that every now and then, sits there for a while, and takes off again ---------- */
const FLIGHT = SCENE.flight = {water: null, first: 8, takes: 25, over: 1.07, behind: 5, turns: 7, small: 4, y: 101};   // over: it isn't out of sight until a little after it has passed the top of the screen. behind, turns: how long it takes to come round, behind us and out there. water: {row(): where the water begins, free(x): the nearest open spot, or nothing}
// n: wingspan in pixels. Every part is measured in wingspans from the middle of the plane: across, down, and towards the nose. yaw: 0 it comes towards us, a quarter turn and it flies to the right, half a turn and we see it from behind
// aim: which way the nose is pointing on screen besides; the nose leans that way and the tail trails the other, so it shows its belly in a climb
function cessna(X, Y, inks, n, roll, t, aim = [0, 0], yaw = 0) {
  const p = pen(X, Y, inks), c = Math.cos(roll), s = Math.sin(roll), front = Math.cos(yaw), side = Math.sin(yaw), at = (x, y, z = 0) => [((x * c - y * s) * front + z * (side + aim[0])) * n, (x * s + y * c + z * aim[1]) * n];
  const bar = ([x0, y0, z0 = 0], [x1, y1, z1 = 0], r, m, q, r1 = r) => { const [a, b] = at(x0, y0, z0), [d, e] = at(x1, y1, z1); if (Math.max(r, r1) * n < .7) p.line(a, b, d, e, m, q); else p.tube(a, b, d, e, r * n, r1 * n, m, q); };
  const shape = (pts, m, q) => p.poly(pts.map(v => at(...v)), m, q), disc = ([x, y, z = 0], rx, ry, m, q, k = 1) => { const [a, b] = at(x, y, z); if (rx * n < .8) p.put(a, b, m, q); else p.ell(a, b, rx * n, ry * n, m, q, 0, k); };
  const T = -.5, broad = Math.abs(side) > .25, ours = side > 0 ? -1 : 1;   // broad: we see its flank. ours: which one
  const tail = () => { if (broad) shape([[0, -.02, T + .1], [0, -.135, T - .02], [0, -.135, T - .07], [0, 0, T - .03]], K.RED, 4); else bar([0, -.01, T], [0, -.135, T - .04], .007, K.RED, 4); bar([-.155, -.012, T], [.155, -.012, T], .006, K.SNOW, 4); bar([0, -.01, T], [0, -.005, -.06], .016, K.SNOW, 3.6, .056); };   // fin, tailplane, and the long tapering tail
  const float = d => () => {                          // two long ones, and the struts that hold them
    for (const z of [-.12, .06]) bar([d * .05, .046, z], [d * .108, .092, z], .006, K.GREY, 5); bar([d * .056, .036, -.01], [d * .25, -.074, -.01], .0065, K.SNOW, 4); bar([0, .088, -.02], [d * .112, .088, -.02], .0045, K.GREY, 4);
    const ends = [[d * .112, .108, -.24], [d * .112, .106, .2]], near = front < 0 ? ends[0] : ends[1]; if (front < 0) ends.reverse(); bar(...ends, front < 0 ? .025 : .02, K.SNOW, 4, front < 0 ? .02 : .025); disc(near, .025, .023, K.SNOW, 6); if (n > 22 && !broad) bar([d * .112 - .018, .098, near[2]], [d * .112 + .018, .098, near[2]], .004, K.RED, 5);
  };
  const cabin = () => { if (broad) bar([0, -.012, -.1], [0, -.004, .05], .06, K.SNOW, 5, .062); disc([0, -.01], .068, .07, K.SNOW, 5); };
  const wing = d => () => { for (const z of [-.075, -.04, 0]) { const under = z ? 3.4 : 5.6; bar([0, -.079, z], [d * .5, -.092, z], .013, K.SNOW, under); bar([d * .42, -.0895, z], [d * .5, -.092, z], .013, K.RED, under - 1.2); } };   // half of the high wing, red tips: its underside, then the front edge
  const biplane = () => ages(t, null, () => { for (const d of [-1, 1]) { for (const z of [-.06, -.02]) bar([0, .058, z], [d * .46, .05, z], .013, K.SNOW, z < -.05 ? 3.4 : 5.4); for (const x of [.18, .4]) bar([d * x, .052, -.02], [d * x, -.088, -.02], .006, K.BROWN, 4); } });   // a second pair of wings, for a day in the 1920s
  const glass = () => { if (front < -.2) return; shape([[-.05, -.07, .02], [.05, -.07, .02], [.062, -.022, .07], [-.062, -.022, .07]], K.DENIM, 2.4); if (n > 40 && !broad) { bar([0, -.066, .02], [0, -.024, .07], .002, K.SNOW, 5); bar([-.036, -.06, .03], [-.042, -.034, .06], .003, K.DENIM, 6.4); } };   // windshield
  const flank = () => { if (!broad) return; const x = ours * .062; for (const [a, b] of [[-.115, -.05], [-.035, .035]]) shape([[x, -.062, a], [x, -.062, b], [x, -.018, b + .008], [x, -.018, a]], K.DENIM, 2.4); bar([ours * .03, .01, -.44], [x, .02, .14], .006, K.RED, 4.4); };   // the windows, and a stripe all along it
  const nose = () => { bar([0, .012, .04], [0, .018, .15], .062, K.SNOW, 5, .054); if (front > .2) disc([0, .018, .16], .058, .047, K.SNOW, 5.8); bar([-.053, .034, .16], [.053, .034, .16], .006, K.RED, 4.4); if (front > .3) for (const d of [-1, 1]) disc([d * .03, .006, .165], .015, .009, K.INK, 1, 0); };   // cowling, a stripe, two air intakes
  const propeller = () => { if (n > 14) { const a = t * 47, x = Math.cos(a) * .086, y = Math.sin(a) * .086; bar([-x, .01 - y, .2], [x, .01 + y, .2], .004, K.GREY, 2.4); } disc([0, .01, .2], .012, .012, K.RED, 5.4); };   // propeller and spinner
  const back = () => { if (front < 0) disc([0, -.03, -.06], .05, .034, K.DENIM, 2.4); };   // the rear window
  const parts = [[0, -.3, tail], [0, -.11, back], [-.11, -.1, float(-1)], [.11, -.1, float(1)], [0, -.08, cabin], [-.25, -.06, wing(-1)], [.25, -.06, wing(1)], [0, -.05, biplane], [ours * .062, -.04, flank], [0, .05, glass], [0, .1, nose], [0, .2, propeller]];   // where each of them is: across, and towards the nose
  for (const [, , part] of parts.map(([x, z, part]) => [x, z * front - x * side, part]).sort((a, b) => a[1] - b[1])) part();   // farthest first
  return at;
}
// A barrel roll worked out from the forces. First a shallow dive to one side, for speed and room; then a pull-up, and one wide turn around the inside of the barrel,
// rolling steadily while lift, always out of the top of the wings, and gravity do the steering; then the pull-out. The loop is much wider than the plane, which is what makes it a barrel roll and not a spin.
const ROLL = (() => {
  const dt = 1 / 120, dive = 1.5, over = 3.3, out = 1.5, ramp = .5, lift = 1.45, gravity = .62, steps = Math.round(over / dt), lean = [0]; for (let i = 1; i <= steps; i++) { const u = i * dt; lean.push(lean[i - 1] + Math.min(1, u / ramp, (over - u) / ramp)); }
  const fly = up => { let x = 0, y = 0, vx = 0, vy = up; const path = []; for (let i = 1; i <= steps; i++) { const a = lean[i] * TURN / lean[steps]; vx += Math.sin(a) * lift * dt; vy += (Math.cos(a) * lift - gravity) * dt; x += vx * dt; y += vy * dt; path.push([x, y, a]); } return {path, x, y, vy}; };
  const up = -fly(0).y / over, mid = fly(up), side = mid.x / 2, low = .75, all = [], curve = (p0, m0, p1, m1, u) => (2 * u ** 3 - 3 * u * u + 1) * p0 + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * p1 + (u ** 3 - u * u) * m1;   // just enough pull-up to come back to the same height
  const n1 = Math.round(dive / dt), n2 = Math.round(out / dt);
  for (let i = 0; i <= n1; i++) { const u = i / n1; all.push([-side * smooth(0, 1, u), curve(0, 0, -low, up * dive, u), -.5 * arch(u) ** 2]); }
  for (const [x, y, a] of mid.path) all.push([x - side, y - low, a]); for (let i = 1; i <= n2; i++) all.push([side, curve(-low, mid.vy * out, 0, 0, i / n2), TURN]);
  const heights = all.map(p => p[1]); return {all, dt, takes: all.length * dt, side, high: Math.max(...heights), deep: -Math.min(...heights), begun: -99, hello: -99, owed: false, from: 0, room: 1, late: 0, slow: 0};
})();
function rolling(t) {                                // [sideways, up, lean] at this moment; afterwards it banks gently back into its lane
  const a = t - ROLL.begun; if (a < 0 || a > ROLL.takes + 6) return [0, 0, 0]; const eased = smooth(0, 5, a), at = Math.min(ROLL.all.length - 1.001, a / ROLL.dt), before = ROLL.all[at | 0], [x, y, lean] = ROLL.all[(at | 0) + 1].map((v, i) => lerp(before[i], v, at % 1)), home = clamp((a - ROLL.takes) / 5), back = smooth(0, 1, home);
  return [ROLL.from * (1 - eased) + x * (1 - back), y, lean - Math.sin(home * TURN) * .16];
}
const laneTime = t => t - ROLL.late - ROLL.slow * smooth(0, ROLL.takes, t - ROLL.begun);   // it comes on more slowly while it's busy
const ONWATER = ['I AM A FLOATING POINT OPERATION.', 'NO RUNWAY. JUST VIBES.', 'WE ARE IN A LOCAL MINIMUM.'], LEAVING = ['BACK TO THE CLOUD.', 'LEARNING RATE: CLIMBING.'], GROUNDED = ['WAITING FOR THE SKY TO CONVERGE.', 'VISIBILITY: ZERO SHOT.', 'I AM NOT PARKED. I AM IDLE COMPUTE.'], LANDING = ['GRADIENT DESCENT IN PROGRESS.', 'PLEASE RETURN YOUR WEIGHTS TO THE UPRIGHT POSITION.'];
// how big a roll it could do right now, in pixels: as big as the sky above, the mountains below and the screen allow. And how long it would take
const rollRoom = (t, now) => { const slow = ROLL.takes * lerp(.55, .97, clamp((now.n - 20) / 40)), top = lane(laneTime(t) + (ROLL.takes - slow) * .55) || now; return {slow, room: Math.min(now.n * 1.7, (top.y - top.n * .25) / ROLL.high, Math.max(12, 176 + oy - now.y) / ROLL.deep, W * .3 / ROLL.side)}; };
const canRoll = (t, now) => now.n <= 78 && rollRoom(t, now).room >= now.n * .42;
const stunt = t => { if (WHEEL.at !== null) return 'NOT NOW. I AM BACKPROPAGATING.';
                                 // clicked: a barrel roll if there's room for a good one; too close for that, it rocks its wings hello. Says what it's up to
  const now = lane(laneTime(t)); if (!now || t - ROLL.begun < ROLL.takes) return 'DO A BARREL ROLL!';
  if (!canRoll(t, now)) { if (t - ROLL.hello > 2.6) ROLL.hello = t; ROLL.owed = true; return now.away ? 'HANG ON. LET ME GET SOME ROOM.' : 'TOO CLOSE! WATCH MY NEXT PASS!'; } ROLL.owed = false;   // nobody misses it: if it's too near just now, it owes you one. On its way out it only has to get a little further
  const {slow, room} = rollRoom(t, now), aside = rolling(t)[0] * ROLL.room; ROLL.late = t - laneTime(t); ROLL.begun = t; ROLL.slow = slow; ROLL.room = room; ROLL.from = aside / room; return 'DO A BARREL ROLL!';   // the size of the roll is settled at the start
};
// where it would be without any stunts: over the middle of whatever you can see, a little to the right on wide screens, clear of the name, and never wider than the screen.
// It comes, passes over us, turns round where nobody can see it, goes all the way back, and turns again over the peaks. out: it is on its way back
const TRIP = {at: null, out: false, wish: false, chosen: null, aside: 0, since: 0}, COMES = FLIGHT.takes * FLIGHT.over, WHOLETRIP = COMES * 2 + FLIGHT.behind + FLIGHT.turns;
function lane(t) {
  const {first, takes, over, behind, turns, small, y} = FLIGHT, a = mod(t - (TRIP.at ?? first), WHOLETRIP); if (t < first || a > COMES && a < COMES + behind) return null;
  const away = a > COMES, gone = a - COMES - behind, q = Math.max(0, away ? over - gone / takes : a / takes), turn = clamp((gone - COMES) / turns), {n, x, y: row} = laneSpot(q, t);
  return {n, q, away: away && turn < .5, x: x + Math.sin(turn * TURN / 2) * 14 + (TRIP.aside || 0) * (1 - smooth(0, 14, clock - TRIP.since)), y: row};
}
function laneSpot(q, t) {                            // how big it is, and where, that far along: 0 over the peaks, 1 right above us
  const {small, y} = FLIGHT, big = clamp(W * .9, 90, 190), n = small * Math.pow(big / small, q), near = (n - small) / (big - small), wide = W > H;
  return {n, x: home + W * ((wide ? .62 : .5) - .5 + near * (wide ? .04 : 0)), y: lerp(y + oy, -big * .04, Math.pow(near, 3)) + Math.sin(t * .8) * Math.min(3, n * .06)};
}
/* ---------- it has to go down, but it is almost here already: far too near for that. So it turns round in front of us, one wide turn, and flies back towards the peaks. From there it lands like it always does. If it is nearer still, it goes over our heads first ---------- */
const WHEEL = {at: null, q: 0, x: 0, d: 1}, TURNBACK = 5.5, TOONEAR = 44, PASSESBY = .88, HURRY = .8;   // HURRY: how much faster it flies back in the rain
function wheeling(t) {                               // a half turn: ahead for a while, then across, then away
  const u = clamp((t - WHEEL.at) / TURNBACK), turned = v => TURN / 2 * smooth(0, 1, v); let on = 0, over = 0; for (let i = 0; i < 40; i++) { const v = u * (i + .5) / 40, h = turned(v), c = Math.cos(h); on += c * (c < 0 ? WHEEL.speeds : 1) * u / 40; over += Math.sin(h) * u / 40; }
  const q = WHEEL.q + on * TURNBACK / FLIGHT.takes, at = laneSpot(q, t), k = turned(u); if (u >= 1) { WHEEL.at = null; Object.assign(TRIP, {at: t - COMES - FLIGHT.behind - (FLIGHT.over - q) * FLIGHT.takes, out: true, chosen: false, aside: 0}); TRIP.aside = at.x + WHEEL.x + WHEEL.d * over * WHEEL.wide - lane(t).x; TRIP.since = clock; return lane(t); }
  return {...at, q, x: at.x + WHEEL.x + WHEEL.d * over * WHEEL.wide, away: false, yaw: WHEEL.d * k, bank: WHEEL.d * Math.sin(k) * .55, sways: Math.cos(k)};
}
const turnsBack = (t, now) => Object.assign(WHEEL, {at: t, q: now.q, x: now.x - laneSpot(now.q, t).x, d: now.x < W / 2 ? 1 : -1, wide: Math.min(W * .4, now.n * 2.6), speeds: HOMETIME.rain ? 1 + HURRY : 1});
/* ---------- down to the water, and up again, as a pilot would: first straight on towards it, going down all the while, and only when it is low does it bank: out along the water, round, back and down. It slides to a stop, sits there, turns round, takes off again the other way, and joins its usual way back. d: which way it comes in, 1: to the right ---------- */
// x, drifts: where it was a moment ago, and how fast it was going sideways, so that it goes on like that
const SWIM = {at: -99, on: false, d: 1, spot: 0, from: null, out: 0, down: 0, v: 0, splashed: false, last: 0, waited: false, x: null, drifts: 0}, HEADSBACK = 3.6, SLIDE = 3, SITS = 3, COMESROUND = 4.2, READY = SITS + COMESROUND + 1.6, LIFTS = 3.2, SWIMSIZE = 21, LOWENOUGH = .62;   // seconds, and how big it is down there: smaller than the boats. It never quite shows us its flank alone, so there is always some wing to see
const gathers = u => u < 2.2 ? 2.2 * ((u / 2.2) ** 3 - (u / 2.2) ** 4 / 2) : u - 1.1;   // how far it has got sideways after u seconds, as it gathers speed in the first turn
function swimming(t) {                                // how it lies on the water, or above it, at this moment
  const {d, from, out, down, v} = SWIM, u = t - SWIM.at, s = clamp(u - down, 0, SLIDE), rest = u - down - SLIDE, w = Math.max(0, rest - READY), top = 3.6, slows = clamp((w - REJOINS) / 4.5), run = (w < top ? 6.5 * w * w : 6.5 * top * top + 13 * top * (Math.min(w, REJOINS) - top) + 13 * top * 4.5 * (slows - slows ** 3 + slows ** 4 / 2)) * v / 30, up = Math.max(0, w - LIFTS), climb = 14 * (Math.sqrt(1 + up * up / 2) - 1);
  const k = clamp(1 + u / SWIM.nears), n = u < 0 ? from.n * Math.pow(SWIM.size / from.n, k) : lerp(SWIM.size, SWIMSIZE, 1 - (1 - clamp(u / 3)) ** 2), low = LOWENOUGH * smooth(0, 1, k) + (1 - LOWENOUGH) * smooth(1, down, u), first = clamp(u / 3), round = clamp((u - out) / HEADSBACK), quarter = TURN / 4 * .88, afloat = u >= down && !up, speed = u < down ? 1 : w ? clamp(w / LIFTS) : 1 - s / SLIDE;
  const yaw = u < out ? lerp(from.away ? -d * TURN / 2 : 0, -d * quarter, smooth(0, 1, first)) : rest < SITS ? lerp(-d * quarter, d * quarter, smooth(0, 1, round)) : lerp(d * quarter, -d * quarter, smooth(SITS, SITS + COMESROUND, rest));
  const far = -gathers(clamp(u, 0, out)) - Math.sin(round * TURN / 2) * HEADSBACK / (TURN / 2) + clamp(u - out - HEADSBACK, 0, down - out - HEADSBACK) + s - s * s / 2 / SLIDE;   // out, round, back, and to a stop
  return {n, yaw, low, afloat, speed, u, up, d: w ? -d : d, away: false, bank: (Math.sin(first * TURN / 2) * (from.away ? 1 : -1) + Math.sin(round * TURN / 2)) * .42 * d, x: from.x + SWIM.drift * (k - k * k / 2) + d * (v * far - run),
    y: lerp(from.y, FLIGHT.water.row() + 4 + n * .2, low) - climb + (afloat ? Math.sin(t * 1.9) * .5 : 0), tilt: u < down ? .14 * Math.sin(k * TURN / 2) + .1 * Math.sin(clamp(u / down) * TURN / 2) - .1 * smooth(down - 1.6, down - .3, u) : -.1 * (1 - smooth(0, 1.2, s)) - .16 * smooth(LIFTS - .7, LIFTS + 1, w)};
}
// and back into the air: it climbs along the water, turns away from us, and joins its own way back over the peaks. BLENDS: how long that takes
const REJOINS = LIFTS + .5, BLENDS = 6.5;
function rejoining(t) {
  const now = swimming(t), w = t - SWIM.at - SWIM.down - SLIDE - READY, k = clamp((w - REJOINS) / BLENDS); if (w < REJOINS) return now;
  const {takes, over, behind, small} = FLIGHT, big = clamp(W * .9, 90, 190); if (!SWIM.back) { SWIM.back = true; Object.assign(TRIP, {at: laneTime(t) - (COMES + behind + (over - Math.log(16 / small) / Math.log(big / small)) * takes - BLENDS), out: true, chosen: false, aside: 0}); }   // when it gets there, it is as small as it would be by then anyway
  const up = lane(laneTime(t)); if (!up) return now; const q = smooth(0, 1, k), turned = smooth(0, .8, k);
  if (k >= 1) { SWIM.on = false; TRIP.aside = now.x - up.x; TRIP.since = t; return lane(laneTime(t)); }
  return {...now, n: lerp(now.n, up.n, q), y: lerp(now.y, up.y, q), yaw: lerp(now.yaw, -SWIM.d * TURN / 2, turned), bank: -Math.sin(clamp(k / .8) * TURN / 2) * .4 * SWIM.d, tilt: now.tilt * (1 - q), sways: lerp(1, -1, turned)};
}
const flying = t => SWIM.on ? rejoining(t) : WHEEL.at !== null ? wheeling(laneTime(t)) : lane(laneTime(t));
// nobody flies in the rain: it goes down as soon as it can, and stays there until it has cleared up. All that is needed for that is that no time goes by for it while it lies there
function sitItOut(t) {
  const s = SWIM, dt = tick(s, t), rest = t - s.at - s.down - SLIDE; if (!s.on) { s.waited = false; const now = flying(t); if (!now) { s.x = null; return; } if (dt) s.drifts = s.x === null ? 0 : (now.x - s.x) / dt; s.x = now.x; if (WHEEL.at === null && TRIP.at !== null) TRIP.at -= dt * inAHurry(now); return; }
  if (HOMETIME.rain && t - s.at < s.down) s.at -= dt * .8;   // and it is in a hurry
  if (HOMETIME.rain && rest > SITS - .4 && rest < READY) { s.at += dt; s.waited = true; } else if (s.waited && rest > READY) { s.waited = false; if (!showtime()) say(LEAVING[0], 'plane'); }
}
// is this a good moment to go down? The water has to be ahead of it, at about the right distance. Coming towards us that is far out, flying away from us it is soon after it has passed over
const goodMoment = now => !!now && !SWIM.on && WHEEL.at === null && clock - ROLL.begun > ROLL.takes && (now.away ? now.n > 30 && now.n < 48 : !TRIP.out && now.n > 3 && now.n < 13);
// how much faster than usual, in the rain: a little, and more when it is so far out that it only has to come back
const inAHurry = now => HURRY * WEATHER.rain * (TRIP.out ? lerp(3, 1, smooth(12, 24, now.n)) : 1 - smooth(24, 40, now.n));
function landFrom(now) {                              // to the nearest open water with no ship on it, from one side or the other. The way out is just as long as it takes to come back to that spot
  const x = now.x + rolling(clock)[0] * ROLL.room, pace = Math.log(clamp(W * .9, 90, 190) / FLIGHT.small) / FLIGHT.takes, size = now.away ? Math.min(26, now.n * Math.exp(-pace * 2.8)) : Math.max(20, now.n * Math.exp(pace * 2.8)), nears = Math.abs(Math.log(size / now.n)) / pace, drift = clamp(SWIM.drifts, -20, 20) * nears, over = x + drift / 2, spot = FLIGHT.water.free(over); if (spot === null) return false; const d = Math.random() < .5 ? -1 : 1, v = clamp(W * .042, 12, 24), more = d * (spot - over) / v - 1.1 - SLIDE / 2, out = 3.2 + Math.max(0, -more), back = 3.2 + Math.max(0, more);
  Object.assign(SWIM, {at: clock + nears, nears, size, drift, on: true, d, spot, v, out, down: out + HEADSBACK + back, from: {...now, x}, splashed: false, back: false}); TRIP.wish = false; return true;
}
function plotTrip(t) { if (WHEEL.at !== null) return;                              // each time it turns round, behind us or out there, it casts a die. A six, and it goes down to the water. TRIP.wish: somebody has asked for it
  const a = t - (TRIP.at ??= FLIGHT.first); if (a > WHOLETRIP) { Object.assign(TRIP, {at: TRIP.at + WHOLETRIP, out: false, chosen: null}); return; } if (!FLIGHT.water) return; if (!TRIP.out && a > COMES) Object.assign(TRIP, {out: true, chosen: null});
  const now = lane(t), asked = TRIP.wish, {rain} = HOMETIME; if (!now) { if (rain && a > COMES && a < COMES + FLIGHT.behind) TRIP.at -= COMES + FLIGHT.behind - a; return; }   // nobody sees it turn round behind us, so in the rain it is done with that at once
  if ((rain || asked) && !TRIP.out && now.n >= TOONEAR && now.q < PASSESBY && clock - ROLL.begun > ROLL.takes) { turnsBack(t, now); return; }
  TRIP.chosen ??= Math.random() < 1 / 6; if ((asked || rain || TRIP.chosen) && goodMoment(now) && landFrom(now) && asked) { CLICK.plane.gag.counts = {}; opening(() => say(SWIMS, 'plane'), 'plane'); }   // if a ship is in the way, it tries again until it is too late
}
const SWIMS = 'GOING DOWN FOR A SWIM!', goDown = () => { const now = lane(laneTime(clock)); if (goodMoment(now) && landFrom(now)) return true; TRIP.wish = true; return false; };
function foamBehind(X, Y, {n, d, speed, u}) {        // white water behind it, more of it the faster it goes, and a little all round while it sits there
  const foot = Math.round(Y + n * .125), c = pack([238, 244, 250]), long = n * (.2 + speed * .9), wavy = {gaps: [.35, .4], l: [6 + 8 * speed, 4 + 6 * speed], tick: clock * (3 + speed * 6) | 0, zig: true};
  speckle(d > 0 ? X - n * .12 - long : X + n * .12, foot, long, c, {...wavy, seed: 611}); speckle(X - n * .22, foot + 1, n * .44, c, {...wavy, seed: 612});
  if (speed > .15) stream(clock, 14, 1.2, (q, i) => put(X - d * n * (.1 + q * (.25 + cell(i, 612) * .5)), foot - arch(q) * n * .22 * cell(i, 613) * speed, c, 15 * (1 - q) * speed | 0), 614);
}
const planeIsNear = t => { const now = flying(t); return !!now && now.n > 110; };   // nearer than a flock of geese: that is how big it looks beside them
const GLINT = brush(`float l = floor((1. - length(vec2(AT - BIG / 2)) / K.x) * K.y); if (l < 2.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`);   // a lamp, brightest in the middle
// once it is low it keeps to its own stretch of water, a little further out than most ships: whatever is nearer hides it
function plane(t, L) {
  const now = SWIM.on && flying(t);
  if (!now || now.u < 0) return drawPlane(t, L);   // until then it flies in front of the trees
  lookAgain(); behindNearer(() => groundedAt(FLIGHT.water.row() + 8, () => drawPlane(t, L)));
}
function drawPlane(t, L) {
  sitItOut(t);
  if (!SWIM.on) plotTrip(laneTime(t)); const now = flying(t); if (!now) return; if (!SWIM.on && WHEEL.at === null && ROLL.owed && now.n > 17 && (now.away ? canRoll(t, now) && t - ROLL.hello > 1.8 : now.n < 30 && t - ROLL.hello > 6)) say(stunt(t), 'plane'); const [aside, up, lean] = SWIM.on ? [0, 0, 0] : rolling(t), {n, afloat} = now, rock = t - ROLL.hello, wag = during(rock, 2.6, .3, 1.1), X = now.x - L + aside * ROLL.room - Math.cos(rock * 7.25) * n * .035 * wag, Y = now.y - up * ROLL.room; if (X < -n || X > W + n || Y < -n) return;
  // the nose leads: it points where the plane will be heading a moment from now
  const soon = rolling(t + .2), later = rolling(t + .26), k = ROLL.room / n * .3 / .06, aim = SWIM.on ? [0, now.tilt] : [clamp((later[0] - soon[0]) * k, -.5, .5), clamp((soon[1] - later[1]) * k, -.5, .5)], yaw = now.yaw ?? (now.away ? TURN / 2 : 0);
  if (afloat) { foamBehind(X, Y, now); if (!SWIM.splashed) { SWIM.splashed = true; if (!HOMETIME.rain) spray(X - now.d * n * .1, Y + n * .12, 16, [-24, 24], [-22, -6], [pack([238, 244, 250])], {g: 60, s: 1}); if (!showtime() && onScreen(X, -20)) say('FLOATING POINT LANDING.', 'plane', .6); } }
  const sways = Math.sin(t * .7) * .035 * (afloat ? .4 : 1) + lean + Math.sin(rock * 7.25) * wag * .42, roll = sways * (now.sways ?? (now.away ? -1 : 1)) + (now.bank || 0), inks = n < 26 && !(SWIM.on && now.low > .5) ? FAINT : LUT;   // hazy while it's far off, but not down on the water, or nobody would find it
  zone('plane', X - Math.max(14, n / 2), Y - Math.max(10, n * .18), X + Math.max(14, n / 2), Y + Math.max(10, n * .17)); let at; const fly = () => { at = cessna(X, Y, inks, n, roll, t, aim, yaw); }; if (SWIM.on && now.u >= 0) fly(); else groundedAt(rowAt(LENS * 11 / n), fly);   // its wings are 11 metres across: that is how far away it is
  const light = (x, y, c, r, l) => { const [u, v] = at(x, y); GLINT(X + u - r, Y + v - r, r * 2 + 1, r * 2 + 1, {c, k: [r + .7, l, 0, 0]}); };
  if (Math.cos(yaw) > .1) light(-.2, -.082, pack([255, 244, 208]), Math.min(5, 2 + n * .03 | 0), 18);   // the landing light, which shines ahead: nobody behind it sees that
  const r = Math.min(4, 1 + n * .03 | 0), tip = 15, port = Math.sin(yaw) < .7, starboard = Math.sin(yaw) > -.7; if (port) light(.5, -.092, pack([255, 60, 50]), r, tip); if (starboard) light(-.5, -.092, pack([70, 255, 130]), r, tip); if (SWIM.on) for (const [u, c, on] of [[.5, pack([255, 60, 50]), port], [-.5, pack([70, 255, 130]), starboard]]) if (on) { const [a, b] = at(u, -.092); sheen(X + a, Y + b, 5, 4, c, 9 * NIGHT.lamps); }   // red and green on the wingtips, and they never blink. From the side we see only one of them
  const beat = t % 4; if (beat < .1 || beat > .2 && beat < .3) for (const d of [-.5, .5]) light(d, -.092, pack([255, 255, 255]), r + 2, 20);   // and the white double flash of the strobes
}
const WHENDOWN = ({n}) => say(TRIP.wish ? clock - ROLL.begun < ROLL.takes ? 'OK. RIGHT AFTER THIS STUNT.' : lane(laneTime(clock))?.away ? 'OK. JUST A LITTLE FURTHER OUT.' : 'OK. LANDING AFTER THE NEXT TURN.' : stunt(clock), n);
gag('plane', {
  colour: 'sky', title: 'FLOATING POINT LANDING', about: 'The seaplane lands on the water, floats there for a while, and takes off again.',
  where: ['sky'], anytime: true, clicks: 3, hint: `${TAP} THE PLANE 3 TIMES. IT CAN SWIM.`, hinted: {passing: true}, on: () => SWIM.on, during: ({n}) => say(nextLine(swimming(clock).afloat ? HOMETIME.rain ? GROUNDED : ONWATER : swimming(clock).up ? LEAVING : LANDING, n), n),
  before: [WHENDOWN], cannot: WHENDOWN, start({n}) { if (FLIGHT.water && !goDown()) return false; say(FLIGHT.water ? SWIMS : stunt(clock), n); },   // too late for this time: a promise, and the golden box when it is kept
});
sighting('roll', {minor: true, title: 'DO A BARREL ROLL', about: 'The seaplane does a barrel roll.', clue: `${TAP} THE PLANE. ONCE IS ENOUGH.`, on: () => clock - ROLL.begun < ROLL.takes});
