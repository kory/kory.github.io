/* ---------- the carrier's other job. Click it three times and something turns up over the Sound; click it while the saucer has a bunny and it takes that personally ---------- */
const BATTLE = act(8.2, {rescue: -99, hit: 0}), TRACER = pack([255, 214, 90]), PLASMA = pack([90, 255, 210]), EMBER = [[255, 240, 190], [255, 170, 60], [240, 80, 40]].map(c => pack(c));
const boom = (x, y, n = 44) => { burst(x, y, 1, () => ({c: EMBER[0], trail: 1, flash: 1, life: .4})); flare(x, [1, .62, .3], 1.2); burst(x, y, n, (k, a) => ({vx: Math.cos(a) * rnd(12, 90), vy: Math.sin(a) * rnd(12, 80), g: 40, life: rnd(.7, 1.5), c: EMBER[k % 3], trail: 5, drag: 1})); };
const smoking = (x, y, t, n, back) => { for (let i = 0; i < n; i++) { const r = 1 + i * .22, [u, v] = back(i); for (let k = 0; k < 5; k++) put(u + (cell(i, k) - .5) * r * 2, v + (cell(k, i) - .5) * r * 2 - i * .3, ink(SIDE, 3 + (k & 1)), 12 - i / n * 10 | 0); } };
const rocket = (x0, y0, x1, y1, q) => { const at = k => [lerp(x0, x1, k), lerp(y0, y1, k) - arch(k) * 34]; smoking(0, 0, 0, Math.ceil(q * 26), i => at(Math.max(0, q - .03 - i * .034))); const [x, y] = at(q); dots(x, y, CROSS, EMBER[1], 13); put(x, y, EMBER[0]); put(x + 1, y, EMBER[0]); };
// a burst in the sky lights the whole street in its own colour. It has a soft rise and a slow fade, never flickers, and never comes more than twice a second, so that it is safe for people with photosensitive epilepsy, and it stays off for anyone who asks for less motion. The light is most of all right underneath; what is bright already changes least
const FLARES = [], flare = (x, tint, strong = 1, wait = 0) => { FLARES.push({x, tint, strong, t0: clock + wait}); if (FLARES.length > 24) FLARES.shift(); };
casts(t => still.matches ? [] : FLARES.filter(f => t >= f.t0 && t - f.t0 < 1.3).map(({x, tint, strong, t0}) => { const a = t - t0; return [x, tint, smooth(0, .24, a) * (1 - smooth(.26, 1.3, a)) * strong * .85]; }));
function skyWash() {                                 // what the lights in the sky do to everything on the ground
  if (!SHINE.length) return; const from = Math.max(0, HORIZON + oy - 60), power = lerp(.34, 2.1, NIGHT.level), kr = new Float32Array(W), kg = new Float32Array(W), kb = new Float32Array(W);
  for (const [x, tint, l0] of SHINE) { const l = l0 * power; for (let u = 0; u < W; u++) { const near = l / (1 + ((u - x) / 150) ** 2); kr[u] += tint[0] * near; kg[u] += tint[1] * near; kb[u] += tint[2] * near; } }
  for (let u = 0; u < W; u++) { const k = 1 / (1 + Math.max(kr[u], kg[u], kb[u]) * .55); kr[u] *= k; kg[u] *= k; kb[u] *= k; }   // several at once don't add up without end
  for (let y = from | 0; y < H; y++) { const up = smooth(from, from + 50, y) * 256; for (let u = 0, i = y * W; u < W; u++, i++) { const c = buf[i], R = c & 255, G = c >> 8 & 255, B = c >> 16 & 255, k = up * (1 - (R > G ? R > B ? R : B : G > B ? G : B) / 290), r = R * (256 + kr[u] * k | 0) >> 8, g = G * (256 + kg[u] * k | 0) >> 8, b = B * (256 + kb[u] * k | 0) >> 8; buf[i] = capped(r, g, b); } }
}
function battle(t, L, wtop) {
  if (!playing(BATTLE, t)) return; const z = zoneOf('carrier'); if (!z) return; const a = t - BATTLE.at, gx = middle(z) - 22, gy = wtop - 5, hx = clamp(gx - 105, 46, W - 46), hy = Math.max(34, wtop * .52), HIT = 5.6;
  const path = a => { const b = Math.min(a, HIT), k = smooth(0, 1.6, a), fall = Math.max(0, a - HIT); return [hx - (1 - k) * 220 + Math.sin(b * 3.1) * 20 * k - fall * 26, hy - (1 - k) * 50 + Math.cos(b * 4.3) * 8 * k + fall * fall * (wtop + 8 - hy) / 3.2]; };
  const [x, y] = path(a), sunk = a > HIT + 1.79; if (a > HIT && !sunk) smoking(x, y, t, 22, i => path(Math.max(HIT, a - i * .06))); if (!sunk) { saucer(x, y, t, a > HIT ? Math.sin(a * 15) * 5 : Math.sin(a * 3) * 1.2); zoneAt('ufo', x, y, 14, 8, 5); }
  for (let i = 0; i < 26; i++) { const q = (a - 1.7 - i * .14) / .34; if (q <= 0 || q >= 1) continue; const [u, v] = path(1.7 + i * .14 + .2), mx = u + (cell(i, 210) - .5) * 44 + 8, my = v + (cell(i, 211) - .5) * 26, from = i & 1 ? gx : gx + 14; along(lerp(from, mx, q), lerp(gy, my, q), lerp(from, mx, q + .07), lerp(gy, my, q + .07), 6, (p, r) => put(p, r, TRACER)); if (q > .8) halo(mx, my, 5, 5, EMBER[1], 10 * (1 - q) * 5); }   // plenty of misses
  for (let i = 0; i < 4; i++) { const q = (a - 2.3 - i * .8) / .22; if (q < 0 || q > 1) continue; const sx = gx - 34 + i * 17; along(x, y + 3, sx, wtop + 6, 90, (p, r) => put(p, r, PLASMA, 14)); halo(sx, wtop + 5, 9, 6, PLASMA, 12); }
  const q = (a - HIT + 1.1) / 1.1; if (q > 0 && q < 1) rocket(gx + 8, gy, ...path(HIT), q);
  if (a > HIT && BATTLE.hit < 1) { BATTLE.hit = 1; if (a < HIT + .5) boom(...path(HIT), 60); } if (sunk && BATTLE.hit < 2) { BATTLE.hit = 2; const [sx] = path(HIT + 1.79); if (a < HIT + 2.3) burst(sx, wtop + 6, 40, () => ({vx: rnd(-26, 26), vy: rnd(-52, -14), g: 80, life: 1.2, c: ink(WHITE, 7), s: 2})); }
}
function bunnyRescue(t, x, y) {                           // the rocket that goes after the bunny thief; true from the moment it lands
  const q = (t - BATTLE.rescue) / 1.5, z = zoneOf('carrier'); if (q < 0 || q > 4) return; if (q < 1) { rocket(z ? middle(z) - 14 : W + 10, z ? z.y0 + 4 : H * .3, x, y, q); return; }
  if (BATTLE.hit < 3) { BATTLE.hit = 3; boom(x, y); UFO.at = Math.min(UFO.at, t - 7.3); } smoking(x, y, t, 14, i => [x + i * 3, y - i * 1.4]);
}
hintAt('carrier', 3, `${TAP} THE CARRIER 3 TIMES. THEN LOOK UP.`);
onto('sea', battle, 1);
clicks({
  carrier({n}) {
    const a = clock - UFO.at, thief = a > .5 && a < 7; if (playing(BATTLE) || clock - BATTLE.rescue < 3) { say('WE ARE A LITTLE BUSY!', n); return; }
    if (thief) { BATTLE.rescue = clock; BATTLE.hit = 0; play([[n, 'HANDS OFF OUR BUNNY!'], ['ufo', 'FINE! KEEP YOUR RABBIT!', 1.9], ['bunny1', 'THANK YOU FOR YOUR SERVICE.', 4.2]]); return; }
    if (every(n, 3)) { BATTLE.at = clock; BATTLE.hit = 0; play([[n, 'BATTLE STATIONS!', .3], ['ufo', 'WE COME IN PEACE!', 1.9], ['ufo', 'MOSTLY!', 4], [n, 'ANOMALY DETECTED. ANOMALY REMOVED.', 7.7], ['kory', 'THAT WAS NOT IN THE TRAINING DATA.', 9.6]]); return; }
    if (!playing(JET)) { JET.at = clock; takeTurns(n, ['CLEARED FOR TAKEOFF!', 'GRADIENT ASCENT!', 'SHOOOOM!']); } else say('ONE AT A TIME, PLEASE!', n);
  },
});
