/* ---------- a Cessna 172, nose on: a speck over the peaks, then right over the roof ---------- */
const FLIGHT = {every: 75, first: 8, takes: 25, small: 4, y: 101};
// n: wingspan in pixels. Every part is measured in wingspans from the middle of the plane: across, down, and toward you.
// aim: which way the nose is pointing on screen; near parts lean that way and the tail trails the other, so it shows its belly in a climb.
function cessna(X, Y, inks, n, roll, t, aim = [0, 0]) {
  const p = pen(X, Y, inks), c = Math.cos(roll), s = Math.sin(roll), at = (x, y, z = 0) => [(x * c - y * s + z * aim[0]) * n, (x * s + y * c + z * aim[1]) * n];
  const bar = ([x0, y0, z0 = 0], [x1, y1, z1 = 0], r, m, q, r1 = r) => { const [a, b] = at(x0, y0, z0), [d, e] = at(x1, y1, z1); if (Math.max(r, r1) * n < .7) p.line(a, b, d, e, m, q); else p.tube(a, b, d, e, r * n, r1 * n, m, q); };
  const shape = (pts, m, q) => p.poly(pts.map(v => at(...v)), m, q), disc = ([x, y, z = 0], rx, ry, m, q, k = 1) => { const [a, b] = at(x, y, z); if (rx * n < .8) p.put(a, b, m, q); else p.ell(a, b, rx * n, ry * n, m, q, 0, k); };
  const T = -.5; bar([0, -.01, T], [0, -.135, T - .04], .007, K.RED, 4); bar([-.155, -.012, T], [.155, -.012, T], .006, K.SNOW, 4); bar([0, -.01, T], [0, -.005, -.06], .016, K.SNOW, 3.6, .056);                  // fin, tailplane, and the long tapering tail
  for (const d of [-1, 1]) { bar([d * .05, .046, -.03], [d * .112, .098, -.03], .0085, K.SNOW, 4); disc([d * .116, .108, -.03], .0155, .027, K.INK, 2); bar([d * .056, .036, -.01], [d * .25, -.074, -.01], .0065, K.SNOW, 4); }   // sprung main legs, wing struts
  disc([0, -.01], .068, .07, K.SNOW, 5); bar([0, .05, .13], [0, .1, .13], .0085, K.GREY, 4); disc([0, .11, .13], .013, .024, K.INK, 1.6);                                  // cabin, nose wheel
  for (const z of [-.075, -.04, 0]) for (const d of [-1, 1]) { const under = z ? 3.4 : 5.6; bar([0, -.079, z], [d * .5, -.092, z], .013, K.SNOW, under); bar([d * .42, -.0895, z], [d * .5, -.092, z], .013, K.RED, under - 1.2); }     // the high wing, red tips: its underside, then the front edge
  if (olden(t)) for (const d of [-1, 1]) { for (const z of [-.06, -.02]) bar([0, .058, z], [d * .46, .05, z], .013, K.SNOW, z < -.05 ? 3.4 : 5.4); for (const x of [.18, .4]) bar([d * x, .052, -.02], [d * x, -.088, -.02], .006, K.BROWN, 4); }   // a second pair of wings, for a day in the 1920s
  shape([[-.05, -.07, .02], [.05, -.07, .02], [.062, -.022, .07], [-.062, -.022, .07]], K.DENIM, 2.4); if (n > 40) { bar([0, -.066, .02], [0, -.024, .07], .002, K.SNOW, 5); bar([-.036, -.06, .03], [-.042, -.034, .06], .003, K.DENIM, 6.4); }   // windshield
  bar([0, .012, .04], [0, .018, .15], .062, K.SNOW, 5, .054); disc([0, .018, .16], .058, .047, K.SNOW, 5.8); bar([-.053, .034, .16], [.053, .034, .16], .006, K.RED, 4.4); for (const d of [-1, 1]) disc([d * .03, .006, .165], .015, .009, K.INK, 1, 0);   // cowling, a stripe, two air intakes
  if (n > 14) { const a = t * 47, x = Math.cos(a) * .086, y = Math.sin(a) * .086; bar([-x, .01 - y, .2], [x, .01 + y, .2], .004, K.GREY, 2.4); } disc([0, .01, .2], .012, .012, K.RED, 5.4);   // propeller and spinner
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
const stunt = t => {                                 // clicked: a barrel roll if there's room for a good one; too close for that, it rocks its wings hello. Says what it's up to
  const now = lane(laneTime(t)); if (!now || t - ROLL.begun < ROLL.takes) return 'DO A BARREL ROLL!';
  const slow = ROLL.takes * lerp(.55, .97, clamp((now.n - 20) / 40)), top = lane(laneTime(t) + (ROLL.takes - slow) * .55) || now;   // the size of the roll, in pixels, is settled at the start: as big as the sky above, the mountains below and the screen allow
  const room = Math.min(now.n * 1.7, (top.y - top.n * .25) / ROLL.high, Math.max(12, 176 + oy - now.y) / ROLL.deep, W * .3 / ROLL.side);
  if (now.n > 78 || room < now.n * .42) { if (t - ROLL.hello > 2.6) ROLL.hello = t; ROLL.owed = true; return 'TOO CLOSE! WATCH MY NEXT PASS!'; } ROLL.owed = false;   // nobody misses it: if it's too late this time, it owes you one
  const aside = rolling(t)[0] * ROLL.room; ROLL.late = t - laneTime(t); ROLL.begun = t; hold(ROLL.takes); ROLL.slow = slow; ROLL.room = room; ROLL.from = aside / room; return 'DO A BARREL ROLL!';
};
// where it would be without any stunts: over the middle of whatever you can see, a little to the right on wide screens, clear of the name, and never wider than the screen
function lane(t) {
  const q = (t - FLIGHT.first + FLIGHT.every * 9) % FLIGHT.every / FLIGHT.takes; if (t < FLIGHT.first || q > 1) return null;
  const big = clamp(W * .9, 90, 190), n = FLIGHT.small * Math.pow(big / FLIGHT.small, q), near = (n - FLIGHT.small) / (big - FLIGHT.small), wide = W > H;
  return {n, x: home + W * ((wide ? .62 : .5) - .5 + near * (wide ? .04 : 0)), y: lerp(FLIGHT.y + oy, -big * .04, Math.pow(near, 3)) + Math.sin(t * .8) * Math.min(3, n * .06)};
}
const planeIsNear = t => { const now = lane(laneTime(t)); return !!now && now.n > 110; };   // nearer than a flock of geese: that is how big it looks beside them
const GLINT = brush(`float l = floor((1. - length(vec2(AT - BIG / 2)) / K.x) * K.y); if (l < 2.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`);   // a lamp, brightest in the middle
function plane(t, L) {
  const now = lane(laneTime(t)); if (!now) { ROLL.late = ROLL.slow = 0; return; } if (ROLL.owed && now.n > 17 && now.n < 30 && t - ROLL.hello > 6) say(stunt(t), 'plane'); const [aside, up, lean] = rolling(t), {n} = now, rock = t - ROLL.hello, wag = during(rock, 2.6, .3, 1.1), X = now.x - L + aside * ROLL.room - Math.cos(rock * 7.25) * n * .035 * wag, Y = now.y - up * ROLL.room; if (X < -n || X > W + n || Y < -n) return;
  // the nose leads: it points where the plane will be heading a moment from now
  const soon = rolling(t + .2), later = rolling(t + .26), k = ROLL.room / n * .3 / .06, aim = [clamp((later[0] - soon[0]) * k, -.5, .5), clamp((soon[1] - later[1]) * k, -.5, .5)];
  const roll = Math.sin(t * .7) * .035 + lean + Math.sin(rock * 7.25) * wag * .42, inks = n < 26 ? FAINT : FLUT;   // hazy while it's far off
  zone('plane', X - Math.max(14, n / 2), Y - Math.max(10, n * .18), X + Math.max(14, n / 2), Y + Math.max(10, n * .17)); let at; groundedAt(Y, () => { at = cessna(X, Y, inks, n, roll, t, aim); });
  const light = (x, y, c, r, l) => { const [u, v] = at(x, y); GLINT(X + u - r, Y + v - r, r * 2 + 1, r * 2 + 1, {c, k: [r + .7, l, 0, 0]}); };
  light(-.2, -.082, pack([255, 244, 208]), Math.min(5, 2 + n * .03 | 0), 18); 
  const lit = t % 1 < .62, r = Math.min(4, 1 + n * .03 | 0), tip = lit ? 18 : 6; light(.5, -.092, pack([255, 60, 50]), r, tip); light(-.5, -.092, pack([70, 255, 130]), r, tip);   // red and green on the wingtips, blinking
  const beat = t % 4; if (beat < .1 || beat > .2 && beat < .3) for (const d of [-.5, .5]) light(d, -.092, pack([255, 255, 255]), r + 2, 20);   // and the white double flash of the strobes
}
gag('plane', {anytime: true, on: () => clock - ROLL.begun < ROLL.takes, during: 'DO A BARREL ROLL!', start({n}) { say(stunt(clock), n); }});
