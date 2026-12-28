/* ---------- a Cessna 172, nose on: a speck over the peaks, then right over the roof ---------- */
const FLIGHT = {every: 75, first: 8, takes: 25, small: 4, y: 121};
// n: wingspan in pixels. Every part is measured in wingspans from the middle of the plane: across, down, and toward you.
// aim: which way the nose is pointing on screen; near parts lean that way and the tail trails the other, so it shows its belly in a climb.
function cessna(n, roll, t, aim = [0, 0]) {
  const w = Math.ceil(n * 1.3) + 6, p = new Sprite(w, w, w >> 1, w >> 1), c = Math.cos(roll), s = Math.sin(roll), at = (x, y, z = 0) => [(x * c - y * s + z * aim[0]) * n, (x * s + y * c + z * aim[1]) * n];
  const bar = ([x0, y0, z0 = 0], [x1, y1, z1 = 0], r, m, q, r1 = r) => { const [a, b] = at(x0, y0, z0), [d, e] = at(x1, y1, z1); if (Math.max(r, r1) * n < .7) p.line(a, b, d, e, m, q); else p.tube(a, b, d, e, r * n, r1 * n, m, q); };
  const shape = (pts, m, q) => p.poly(pts.map(v => at(...v)), m, q), disc = ([x, y, z = 0], rx, ry, m, q, k = 1) => { const [a, b] = at(x, y, z); if (rx * n < .8) p.put(a, b, m, q); else p.ell(a, b, rx * n, ry * n, m, q, 0, k); };
  const T = -.5; bar([0, -.01, T], [0, -.135, T - .04], .007, K.RED, 4); bar([-.155, -.012, T], [.155, -.012, T], .006, K.SNOW, 4); bar([0, -.01, T], [0, -.005, -.06], .016, K.SNOW, 3.6, .056);                  // fin, tailplane, and the long tapering tail
  for (const d of [-1, 1]) { bar([d * .05, .046, -.03], [d * .112, .098, -.03], .0085, K.SNOW, 4); disc([d * .116, .108, -.03], .0155, .027, K.INK, 2); bar([d * .056, .036, -.01], [d * .25, -.074, -.01], .0065, K.SNOW, 4); }   // sprung main legs, wing struts
  disc([0, -.01], .068, .07, K.SNOW, 5); bar([0, .05, .13], [0, .1, .13], .0085, K.GREY, 4); disc([0, .11, .13], .013, .024, K.INK, 1.6);                                  // cabin, nose wheel
  for (const z of [-.075, -.04, 0]) for (const d of [-1, 1]) { const under = z ? 3.4 : 5.6; bar([0, -.079, z], [d * .5, -.092, z], .013, K.SNOW, under); bar([d * .42, -.0895, z], [d * .5, -.092, z], .013, K.RED, under - 1.2); }     // the high wing, red tips: its underside, then the front edge
  shape([[-.05, -.07, .02], [.05, -.07, .02], [.062, -.022, .07], [-.062, -.022, .07]], K.DENIM, 2.4); if (n > 40) { bar([0, -.066, .02], [0, -.024, .07], .002, K.SNOW, 5); bar([-.036, -.06, .03], [-.042, -.034, .06], .003, K.DENIM, 6.4); }   // windshield
  bar([0, .012, .04], [0, .018, .15], .062, K.SNOW, 5, .054); disc([0, .018, .16], .058, .047, K.SNOW, 5.8); bar([-.053, .034, .16], [.053, .034, .16], .006, K.RED, 4.4); for (const d of [-1, 1]) disc([d * .03, .006, .165], .015, .009, K.INK, 1, 0);   // cowling, a stripe, two air intakes
  if (n > 14) { const a = t * 47, x = Math.cos(a) * .086, y = Math.sin(a) * .086; bar([-x, .01 - y, .2], [x, .01 + y, .2], .004, K.GREY, 2.4); } disc([0, .01, .2], .012, .012, K.RED, 5.4);   // propeller and spinner
  return {p, at};
}
// A barrel roll worked out from the forces: pull up, then roll at a steady rate while lift, always out of the top of the wings, and gravity do the steering, then pull out.
// Distances are in wingspans. The arc isn't drawn by hand; it is where a plane pulling like that ends up.
const ROLL = (() => {
  const dt = 1 / 120, pull = .75, over = 2.1, ramp = .45, lift = 1.5, gravity = 1.05, rate = 6.2832 / (over - ramp), steps = Math.round(over / dt), lean = [0]; for (let i = 1; i <= steps; i++) { const u = i * dt; lean.push(lean[i - 1] + rate * Math.min(1, u / ramp, (over - u) / ramp) * dt); }
  const fly = up => { let x = 0, y = 0, vx = 0, vy = up; const path = [[0, 0, 0]]; for (let i = 1; i <= steps; i++) { const a = lean[i] * 6.2832 / lean[steps]; vx += Math.sin(a) * lift * dt; vy += (Math.cos(a) * lift - gravity) * dt; x += vx * dt; y += vy * dt; path.push([x, y, a]); } return {path, x, y, vy}; };
  const up = -fly(0).y / over, mid = fly(up), before = up * pull / 2, all = [], n = Math.round(pull / dt);   // just enough pull-up to come back to the same height
  for (let i = 0; i < n; i++) { const u = i / n; all.push([0, up * pull * (u ** 3 - u ** 4 / 2), 0]); } for (const [x, y, a] of mid.path) all.push([x, before + y, a]); for (let i = 1; i <= n; i++) { const u = i / n; all.push([mid.x, before + mid.y + mid.vy * pull * (u - u ** 3 + u ** 4 / 2), 6.2832]); }
  return {all, dt, takes: all.length * dt, drift: mid.x, peak: Math.max(...all.map(p => p[1])), begun: -99, from: 0, room: 1};
})();
function rolling(t) {                                // [sideways, up, lean] at this moment; afterwards it banks gently back into its lane
  const a = t - ROLL.begun; if (a < 0 || a > 12) return [0, 0, 0]; const settle = smooth(0, 5, a), at = Math.min(ROLL.all.length - 1.001, a / ROLL.dt), before = ROLL.all[at | 0], [x, y, lean] = ROLL.all[(at | 0) + 1].map((v, i) => lerp(before[i], v, at % 1)), home = clamp((a - ROLL.takes) / 5), back = smooth(0, 1, home);
  return [ROLL.from * (1 - settle) + x * (1 - back), y, lean - Math.sin(home * 6.2832) * .16];
}
const startRoll = t => {                              // the size of the roll, in pixels, is settled at the start: as big as the plane, if there will be sky and screen enough for it at the top
  if (t - ROLL.begun < ROLL.takes) return; const top = lane(t + ROLL.takes / 2) || lane(t), aside = rolling(t)[0] * ROLL.room;
  ROLL.room = clamp((top.y - top.n * .2) / ROLL.peak, top.n * .22, Math.min(top.n, W * .3 / ROLL.drift)); ROLL.from = aside / ROLL.room; ROLL.begun = t;
};
// where it would be without any stunts: over the middle of whatever you can see, a little to the right on wide screens, clear of the name, and never wider than the screen
function lane(t) {
  const q = (t - FLIGHT.first + FLIGHT.every * 9) % FLIGHT.every / FLIGHT.takes; if (t < FLIGHT.first || q > 1) return null;
  const big = clamp(W * .9, 90, 190), n = FLIGHT.small * Math.pow(big / FLIGHT.small, q), near = (n - FLIGHT.small) / (big - FLIGHT.small), wide = W > H;
  return {n, x: home + W * ((wide ? .62 : .5) - .5 + near * (wide ? .04 : 0)), y: lerp(FLIGHT.y + oy, -big * .2, Math.pow(near, 2.5)) + Math.sin(t * .8) * Math.min(3, n * .06)};
}
function plane(t, L) {
  const now = lane(t); if (!now) return; const [aside, up, lean] = rolling(t), {n} = now, X = now.x - L + aside * ROLL.room, Y = now.y - up * ROLL.room; if (X < -n || X > W + n || Y < -n) return;
  // the nose leads: it points where the plane will be heading a moment from now
  const soon = rolling(t + .2), later = rolling(t + .26), aim = [clamp((later[0] - soon[0]) / .06 * .42, -.5, .5), clamp((soon[1] - later[1]) / .06 * .42, -.5, .5)];
  const roll = Math.sin(t * .7) * .035 + lean, {p, at} = cessna(n, roll, t, aim), inks = n < 26 ? FAINT : FLUT;   // hazy while it's far off
  zone('plane', X - Math.max(8, n / 2), Y - Math.max(6, n * .16), X + Math.max(8, n / 2), Y + Math.max(6, n * .15)); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = p.d[y * p.w + x]; if (v) put(Math.round(X) + x - p.ox, Math.round(Y) + y - p.oy, inks[v]); }
  const light = (x, y, c, r, l) => { const [u, v] = at(x, y); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = (1 - Math.hypot(i, j) / (r + .7)) * l; if (k > 1) put(X + u + i, Y + v + j, c, k | 0); } };
  light(-.2, -.082, pack([255, 244, 208]), Math.min(5, 2 + n * .03 | 0), 18); 
  const lit = t % 1 < .62, r = Math.min(4, 1 + n * .03 | 0), tip = lit ? 18 : 6; light(.5, -.092, pack([255, 60, 50]), r, tip); light(-.5, -.092, pack([70, 255, 130]), r, tip);   // red and green on the wingtips, blinking
  const beat = t % 4; if (beat < .1 || beat > .2 && beat < .3) for (const d of [-.5, .5]) light(d, -.092, pack([255, 255, 255]), r + 2, 20);   // and the white double flash of the strobes
}
