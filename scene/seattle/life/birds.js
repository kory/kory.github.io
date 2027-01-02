/* ---------- two regulars at the birdbath: a robin and a bluebird ---------- */
const BIRDS = [{x: -3, y: 1, c: K.BROWN, b: K.RED, d: -1, bath: 1}, {x: 11, y: -1, c: K.DENIM, b: K.TAN, d: -1}];
const birdArt = sheet(20, 20, 10, 16, (p, i, f) => {                                // 0 look about, 1 bob down for a drink, 2 and 3 wings up and down
  const o = BIRDS[i], dip = f === 1 ? 2.4 : 0; p.tube(-2.6, -3.6, -6, -4.6 - dip * .5, 1.2, .8, o.c, 3); p.ell(0, -3.6, 3.4, 2.7, o.c, 5); p.ell(1.4, -2.9, 2.2, 2, o.b, 5.6); p.ell(3, -6.6 + dip * 1.4, 2.2, 2.1, o.c, 5.4);
  p.put(3.6, -7 + dip * 1.4, K.INK, 0); p.box(5, -6.6 + dip * 1.4, 7, -5.6 + dip * 1.4, K.GOLD, 6); if (f === 2) p.tube(-.5, -4.6, -3, -10, 1.5, 1, o.c, 6); else if (f === 3) p.tube(-.5, -4, -4, -1, 1.5, 1, o.c, 3); else p.tube(.6, -4, -3, -3, 1.1, .8, o.c, 3); if (!o.bath) for (const x of [-.5, 1.5]) p.put(x, -1, K.INK, 2);
});
const bird = (i, f) => f < 2 ? living(birdArt(i, f)) : birdArt(i, f);
const TREETOPS = [[314, 328], [355, 332], [240, 287], [304, 286], [381, 346], [368, 351]];     // blossoms, maple, and the birdhouse roof
BIRDS.forEach(b => { b.home = [410 + b.x, 387 + b.y]; b.from = b.to = b.home; b.at = -99; b.trip = 1; });
const whereIs = (b, t) => { const k = clamp((t - b.at) / b.trip), e = smooth(0, 1, k); return {k, x: lerp(b.from[0], b.to[0], e), y: lerp(b.from[1], b.to[1], e) - arch(k) * Math.min(34, 8 + Math.abs(b.to[0] - b.from[0]) * .2)}; };
function flit(b, to) { const now = whereIs(b, clock); b.from = [now.x, now.y]; b.to = to; b.at = clock; b.trip = .9 + Math.hypot(to[0] - now.x, to[1] - now.y) / 75; }
const HIDEOUT = [368, 364], indoorsBird = (o, t) => o.to === HIDEOUT && t - o.at >= o.trip;   // in the birdhouse, while it rains
const freeTop = () => { const free = TREETOPS.filter(q => !BIRDS.some(o => o.to === q)); return free[Math.random() * free.length | 0]; };
function birds(now, L, bathers) {                      // startled, they make for the treetops; left in peace, they drift back to the bath. bathers: only those on the bath, which somebody can walk past; or only the others, who are above us all
  BIRDS.forEach((o, i) => { const t = landed('bird' + i, now, t => o.bath && (t + i * 2.3) % 5 < 2 || (t + i * 2.3) % 6 < .5); if (hiding(.2 + i * .7, .1) || isAway('bird' + i)) { if (o.to !== HIDEOUT) flit(o, HIDEOUT); } else if (o.to === HIDEOUT ? clock - o.at > o.trip : o.to !== o.home && clock - o.at > o.trip + 22 + i * 5) flit(o, o.home); if (indoorsBird(o, clock)) return; const {k, x, y} = whereIs(o, clock), flying = k < 1, bathing = !flying && o.to === o.home; if (bathing !== bathers) return; const q = t + i * 2.3, splash = o.bath && bathing && q % 5 < 2, hop = !flying && !(o.bath && bathing) && q % 6 < .5 ? Math.abs(Math.sin(q % 6 * 6.28)) * 2 : 0;
    const f = flying ? 2 + (Math.floor(t * 13 + i) & 1) : splash ? 2 + (Math.floor(t * 10) & 1) : bathing && (q * .7) % 3 < .6 ? 1 : 0, X = x - L, Y = y + oy - hop, d = flying ? Math.sign(o.to[0] - o.from[0]) || 1 : bathing ? o.d : (q % 9 < 4.5 ? 1 : -1); zoneAt('bird' + i, X, Y, 7, 10, 2); cast(bird(i, f), X, Y, d);
    if (splash) stream(t, 8, 1.8, (e, n) => { const v = cell(n, 95) * 16 - 8; put(X + v * e * 1.3, Y - 3 - Math.sin(e * 3.14) * (6 + cell(n, 96) * 5), ink(WATER, n % 2 ? 7 : 4)); }); });
}
/* ---------- two seagulls who think they own the rooftops; after dark, two crows who know they do ---------- */
const GULLS = [{sit: 9, skip: 0, spots: [[290, 167], [228, 191], [202, 161], [128, 190], [88, 192]]}, {sit: 11, skip: 5, spots: [[348, 197], [420, 169], [448, 206], [381, 154], [556, 184]]}], HOP = 3.4;   // wires, poles, ridges
const drawGull = (p, f, fly) => {
  if (fly) { const w = [-7, -3, 4, 1][f], tip = [-9, -1, 7, -2][f]; p.tube(1, -4, -3 - .5, -4 + w * .55, 1.3, 1.2, K.GREY, 3); p.tube(-5, -3.6, 3, -4.4, 1, 1.9, K.SNOW, 5.6); p.tube(-5, -3.4, -7, -3, 1, .7, K.SNOW, 4.6); p.ell(5, -5, 1.8, 1.6, K.SNOW, 6.2); p.box(6, -5, 9, -4, K.GOLD, 6); p.put(5, -6, K.INK, 1); p.tube(.5, -4.6, -1.5, -4 + w * .7, 1.7, 1.4, K.GREY, 6); p.tube(-1.5, -4 + w * .7, -4.5, -4 + tip, 1.4, .7, K.GREY, 5); p.tube(-4.5, -4 + tip, -5.6, -4 + tip * 1.12, .7, .6, K.INK, 2); return; }
  const call = f === 2, look = f === 1; for (const x of [-.5, 1.5]) p.tube(x, -2, x, -.6, .5, .5, K.GOLD, 5); p.tube(-4, -4.2, -7, -3.6, 1.1, .7, K.INK, 2.4); p.ell(0, -4.4, 4.4, 2.6, K.SNOW, 5.6); p.ell(-1.4, -4.8, 3.6, 1.7, K.GREY, 4.6);
  const hy = call ? -9.4 : -8.4; p.tube(3, -5.4, 3.6, hy + 1, 1.7, 1.5, K.SNOW, 6); p.ell(3.8, hy, 2, 1.9, K.SNOW, 6.4); if (look) { p.put(3, hy, K.INK, 1); p.box(0, hy, 2, hy + 1, K.GOLD, 6); } else { p.put(4, hy - .4, K.INK, 1); p.box(5, hy - (call ? 1 : 0), 8, hy + (call ? 0 : 1), K.GOLD, 6); if (call) p.box(5, hy + 1, 7, hy + 2, K.GOLD, 5); }
};
// the crow is the same bird in black, a little heavier in the beak, with the moon along its back
const gullArt = sheet(28, 24, 14, 18, (p, f, fly, crow) => {
  drawGull(p, f, fly); if (!crow) return; const eye = [], beak = []; for (let y = -18; y < 6; y++) for (let x = -14; x < 14; x++) { const v = p.at(x, y); if (!v) continue; const m = madeOf(v); if (m === K.GOLD) beak.push([x, y]); else if (m === K.INK && x > 1) eye.push([x, y]); p.put(x, y, K.INK, m === K.GREY ? 1 : 0); }
  if (!fly || f !== 1) for (const [x, y] of beak) if (y < -3) { p.put(x, y, K.GREY, 3); if (!p.at(x, y + 1)) p.put(x, y + 1, K.INK, 0); }
  for (let x = -14; x < 14; x++) for (let y = -18; y < 5; y++) if (p.at(x, y)) { if (y < -2) p.put(x, y, K.GREY, x > 1 ? 6 : 4); break; } for (const [x, y] of eye.slice(0, 1)) p.put(x, y, K.GLOW, 7);
});
const gull = (f, fly, crow) => fly ? gullArt(f, fly, crow) : living(gullArt(f, fly, crow));   // up in the air nobody bows
function gulls(now, L) {
  GULLS.forEach((g, i) => { const leg = g.sit + HOP, t = landed('gull' + i, now, t => mod(t + g.skip, leg) > g.sit || g.slip && t - g.slip[2] < 1.8), u = t + g.skip, n = Math.floor(u / leg), q = u - n * leg, at = k => g.spots[mod(k, g.spots.length)], [x0, y0] = at(n), [x1, y1] = at(n + 1); let X = x0, Y = y0, d = at(n)[0] < at(n - 1)[0] ? -1 : 1, fly = q > g.sit, f = 0;
    if (fly) { const k = (q - g.sit) / HOP, e = smooth(0, 1, k); X = lerp(x0, x1, e); Y = lerp(y0, y1, e) - arch(k) * 26; d = Math.sign(x1 - x0); f = k > .55 && k < .82 ? 3 : Math.floor(t * 8 + i) & 3; } else { const r = (t + i * 3) % 5; f = ago('gull' + i) < 1 || r < .5 ? 2 : r > 3 && r < 3.9 ? 1 : 0; }
    // if his perch has gone from under him, he flies to the new one
    if (g.now && t - g.seen < .3 && Math.hypot(X - g.at[0], Y - g.at[1]) > 16) g.slip = [g.now[0] - X, g.now[1] - Y, t]; g.at = [X, Y]; g.seen = t; const slip = g.slip && t - g.slip[2] < 1.8 ? (t - g.slip[2]) / 1.8 : 1; if (slip < 1) { const e = 1 - smooth(0, 1, slip); X += g.slip[0] * e; Y += g.slip[1] * e - arch(slip) * 16; d = g.slip[0] > 0 ? -1 : 1; fly = true; f = Math.floor(t * 9 + i) & 3; }
    g.now = [X, Y]; X -= L; const off = hiding(.4 + i * .9, 3.4); if (off === 1) return; if (off) { X += off * off * W; Y -= Math.sin(off * TURN / 4) * 70; d = HOMETIME.rain ? 1 : -1; fly = true; f = Math.floor(t * 9 + i) & 3; }   // away with the wind, and back again
    if (!onScreen(X, 16)) return; Y += oy; zoneAt('gull' + i, X, Y, 9, 13, 1); cast(gull(f, fly, NIGHT.level > .5), X, Y, d); });
}
const gooseAt = (i, t, L) => { const q = (t + 9.5) % 64, k = Math.ceil(i / 2), sd = i & 1 ? 1 : -1; return [745 - q * 21 + k * 21 - L, Math.max(84 + oy, 32) + Math.sin(t * .5) * 4 + k * 8 * sd + k * 2 + Math.sin(t * .9 + i * 2) * 1.5]; };
const FLED = {lap: -1, at: 0};                       // when it rains they make off, faster and faster, and that was it for this round. Nor does the next one begin before it is dry
function flock(t, L) {
  const lap = lapOf(t); if (HOMETIME.rain && FLED.lap !== lap) Object.assign(FLED, {lap, at: WEATHER.hid < 1 ? t : -99}); if ((t + 9.5) % 64 > 50 || meeting(t)) return; const late = FLED.lap === lap ? t - FLED.at : 0; if (late > 12) return;
  for (let i = 0; i < 5; i++) { const [x, y] = gooseAt(i, t, L); aGoose(i, x - late * late * 26, y - late * 3, t); }
}
const BIRDHOUSE = drawing(9, 12, 4, 0, p => { p.box(-3, 3, 4, 11, DAFF, x => x < 1 ? 5 : 3); for (let b = 0; b < 4; b++) p.box(-b - 1, b, b + 2, b + 1, NAVY, 5); p.box(0, 6, 1, 8, DARK, 1); p.put(0, 9, WOOD, 5); });
function birdhouse(t, L) {                            // it hangs in the white one. For what else there is to it: gags/birdhotel.js
  const x = 368 + Math.sin(t * .9) * 1.2 - L, y = 352 + oy; groundedAt(TREES[1].y + 1 + oy, () => { const [down, k] = birdHotel(t, x, y); if (down < 30) streak(368 - L, y - 9, x, y - 1 + down, ink(DARK, 3)); if (down < 140 && k > 0) spun(BIRDHOUSE, x, y + down, 0, k, k); if (BIRDS.some((o, i) => indoorsBird(o, t) && !isAway('bird' + i)) && t % 3.1 > .2) put(x, y + 6, ink(WHITE, 7)); });
}
clicks({
  gull({n, i}) { if (NIGHT.level > .5) takeTurns(n, ['CAW!', 'NEVERMORE!', 'I NEVER FORGET A FACE. ZERO TRAINING REQUIRED.', 'CAW CAW!'], 0, 'crow'); else takeTurns(n, ['MINE!', 'MINE! MINE!', 'SQUAWK!']); const g = GULLS[i], leg = g.sit + HOP, q = (clock + g.skip) % leg; if (q < g.sit - .7) g.skip += g.sit - .7 - q; },
  bird({n, i}) { const b = BIRDS[i]; flit(b, freeTop()); say('TWEET!', n); },
});
const startled = ({z, cx}) => { for (const b of BIRDS) if (b.to === b.home) flit(b, freeTop()); spray(cx, z.y0 + 10, 20, [-18, 18], [-34, -14], [ink(WATER, 4)], {g: 80, life: .9}); };   // whoever is in the bath when it is clicked
