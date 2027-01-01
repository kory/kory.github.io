/* ---------- in the driveway: something in stainless steel. It is one model in three dimensions, whether it is parked, reversing or up in the air. Every face: what it is made of, how light, and its corners [toward the nose, up, to its left], 60 long ---------- */
const FLUXGLOW = fixture({power: POWER.ENGINE, light: [62, .7]});
const CARBODY = (() => {
  const out = [], face = (m, q, ...pts) => out.push([m, q, pts]), both = (m, q, ...pts) => { for (const d of [-1, 1]) face(m, q - (d > 0 ? .5 : 0), ...pts.map(([f, y, s]) => [f, y, s * d])); }, across = (m, q, [f0, y0, s0], [f1, y1, s1]) => face(m, q, [f0, y0, -s0], [f0, y0, s0], [f1, y1, s1], [f1, y1, -s1]), G = K.GREY, I = K.INK;
  across(G, 6.6, [30, 8, 13], [12, 11.4, 13]); across(G, 7, [2, 17.8, 9.4], [-7, 18, 9.4]); across(I, 1.6, [-7, 18, 9.4], [-25, 13.4, 11.6]); across(G, 5.6, [-25, 13.4, 13], [-30, 13, 13]);   // bonnet, roof, louvres, tail
  for (const f of [-11, -15, -19]) across(G, 4, [f, 18.3 - (-7 - f) * .256, 9.6], [f - 1.4, 18 - (-6 - f) * .256, 9.8]); both(G, 3.6, [28, 8.8, 9.4], [28, 8.8, 10], [13, 11.7, 9], [13, 11.7, 8.4]); across(I, 2, [12.6, 11.6, 12.6], [11.6, 11.9, 12.4]); across(G, 5, [-7, 18.4, 8.6], [-9, 19.6, 8.4]); across(I, 2, [-9, 19.7, 8.4], [-11, 19.6, 8.4]);
  both(G, 5.6, [30, 3, 13.4], [30, 8, 13], [12, 11.4, 13], [-25, 13.4, 13], [-30, 13, 13], [-30, 3, 13.4]); both(I, 1.6, [30, 7.4, 13.9], [30, 8.4, 13.8], [-30, 9.6, 13.8], [-30, 8.6, 13.9]); both(I, 1.6, [30, 2.6, 13.6], [30, 4.4, 13.9], [-30, 4.4, 13.9], [-30, 2.6, 13.6]);   // its sides, and a black line along them
  both(G, 5, [-7, 18, 9.5], [-25, 13.4, 12.6], [-11, 12.2, 12.9]); both(I, 2, [10, 11.8, 13.4], [10, 14, 13.4], [10, 14, 17], [10, 11.8, 17]);                                    // pillar, mirrors
  across(I, 1.4, [30.2, 4, 13.3], [30.2, 7.6, 13]); across(K.SNOW, 7, [30.4, 7.5, 13.3], [30.4, 8.5, 13.1]); across(I, 2, [30.4, 2.4, 13.5], [30.4, 4.4, 13.5]); for (let s = -5; s < 6; s += 2) face(G, 3.4, [30.3, 4.6, s - .4], [30.3, 7, s - .4], [30.3, 7, s + .4], [30.3, 4.6, s + .4]);   // the nose
  across(I, 2, [-30.2, 3, 13.4], [-30.2, 13, 13]); both(K.RED, 6, [-30.5, 7, 7], [-30.5, 10.6, 7], [-30.5, 10.6, 12.4], [-30.5, 7, 12.4]);
  for (const d of [-1, 1]) { const a = d * 2.6, b = d * 8; face(I, 3, [-24, 12, a], [-24, 16.4, a], [-31, 16.4, a], [-31, 12, a]); face(I, 3, [-24, 12, b], [-24, 16.4, b], [-31, 16.4, b], [-31, 12, b]); face(I, 2.4, [-24, 12, a], [-24, 16.4, a], [-24, 16.4, b], [-24, 12, b]); face(G, 4, [-24, 16.5, a], [-24, 16.5, b], [-31, 16.5, b], [-31, 16.5, a]); face(K.TEAL, 7, [-31.2, 13.4, a], [-31.2, 15.8, a], [-31.2, 15.8, b], [-31.2, 13.4, b]); }   // two vents that no factory ever fitted
  for (const f of [20.6, -20.6]) both(I, 1, [f, .4, 9.4], [f, 5, 9.4], [f, 5, 13.6], [f, .4, 13.6]);   // tyres, seen from the front and the back
  face(I, 1, [30, 2.8, -13], [30, 2.8, 13], [-30, 2.8, 13], [-30, 2.8, -13]); return out;
})();
// what moves on it. steer: where the front wheels point. doors: how far they are up, 0 to 1. lit: its lamps. flux: what flickers behind the glass, 0 for nothing
function carParts(steer, doors, lit, flux) {
  const out = [], G = K.GREY, I = K.INK, cs = Math.cos(steer), sn = Math.sin(steer), swing = doors * 1.95, c = Math.cos(swing), s = Math.sin(swing);
  for (const f of [18.5, -18.5]) for (const d of [-1, 1]) for (const [r, m, q, w] of [[5.2, I, 1, 14], [2.9, G, 5.6, 14.3], [1.1, I, 2, 14.5]]) out.push([m, q, Array.from({length: 10}, (_, i) => { const u = Math.cos(i / 10 * TURN) * r, y = 4.9 + Math.sin(i / 10 * TURN) * r; return f > 0 ? [f + u * cs - d * (w - 12) * sn, y, d * 12 + u * sn + d * (w - 12) * cs] : [f + u, y, d * w]; })]);
  const glass = (u, x) => [12 - u * 10, 11.7 + u * 6.4, x]; out.push([I, 2, [[12, 11.4, -12.4], [12, 11.4, 12.4], [2, 17.8, 9.4], [2, 17.8, -9.4]]]);
  const pane = (m, q, ...at) => out.push([m, q, at.map(([u, x]) => glass(u + .02, x))]); if (flux) { pane(K.TEAL, 1 + flux, [.16, -8.6], [.16, 8.6], [.84, 7], [.84, -7]); for (const [u0, x0, u1, x1] of [[.2, 0, .5, 0], [.5, 0, .82, -3.4], [.5, 0, .82, 3.4]]) pane(K.SNOW, 7, [u0 + .02, x0 - .5], [u0 + .02, x0 + .5], [u1 + .02, x1 + .5], [u1 + .02, x1 - .5]); }   // the flux capacitor, naturally
  for (const x of [-7.4, -4.4]) out.push([K.DENIM, x < -5 ? 6.4 : 5.4, [glass(.2, x), glass(.8, x + 3), glass(.8, x + 3.7), glass(.2, x + .9)]]);
  for (const d of [-1, 1]) { for (const x of [6.4, 9.8]) out.push([lit ? K.GLOW : K.SNOW, lit ? 7 : 5.6, [[30.6, 4.8, d * x], [30.6, 7.4, d * x], [30.6, 7.4, d * (x + 2.6)], [30.6, 4.8, d * (x + 2.6)]]]);
    const hung = ([f, y, x]) => { const v = y - 17.6, w = x - 9.6; return [f, 17.6 + v * c + w * s, d * (9.6 + w * c - v * s)]; }, q = d > 0 ? .5 : 0;   // the doors hang from the roof
    if (doors) out.push([I, 1, [[10, 4.4, d * 13.6], [10, 11.6, d * 13.2], [2.4, 17.4, d * 9.6], [-7, 17.6, d * 9.6], [-10, 12.4, d * 13.2], [-10, 4.4, d * 13.6]]]);
    if (doors) out.push([G, 6.4, [[9.6, 12, 13.4], [9.6, 4.6, 14], [9.6, 4.6, 11.6], [9.6, 12, 11.2]].map(hung)], [I, 2, [[9.6, 17.4, 9.8], [9.6, 12, 13.2], [9.6, 12, 11.4], [9.6, 17.4, 8.6]].map(hung)]);   // they have some thickness
    out.push([G, 5.6 - q, [[9.4, 11.4, 13.4], [-10, 12.4, 13.4], [-10, 9.8, 13.6], [9.4, 8.8, 13.6]].map(hung)], [G, 5.2 - q, [[9.4, 7.8, 13.7], [-10, 8.6, 13.7], [-10, 4.6, 13.9], [9.4, 4.6, 13.9]].map(hung)], [I, 2.2, [[11, 11.6, 12.8], [2.4, 17.4, 9.8], [-7, 17.6, 9.8], [-10.6, 12.4, 13]].map(hung)], [G, 3.6, [[-9.4, 12, 13.6], [-10.2, 12, 13.6], [-10.2, 4.6, 14], [-9.4, 4.6, 14]].map(hung)]); }
  return out;
}
// the car in the road, or in the air. yaw: 0 faces us, a quarter turn has the nose to the right. pitch: nose up. k: how big. tilt: how much we look down on it, more when it is close
const drawCar = (x, y, how, inks = LUT) => model([...CARBODY, ...carParts(how.steer || 0, how.doors || 0, how.lit || 0, how.flux || 0)], x, y, how, inks, K.GREY);
// parked: a little aslant, the way the driveway goes
const GULLWING = hinge(9), HOME = {x: 86, y: 394, k: 1.27, yaw: -.14, tilt: .34};
// at night, the blue glow it has about it: the same whether it is parked or on its way. y is where the middle of the car touches the ground
const footOf = ({yaw, k}) => 7 * Math.max(0, Math.cos(yaw)) * k, acrossOf = ({yaw, k}) => lerp(23, 31, Math.abs(Math.sin(yaw))) * k;
function fluxGlow(X, y, how, t) {
  const n = NIGHT.lamps, k = how.k / HOME.k, c = pack([110, 220, 255]); if (!n) return; halo(X + 3, y - 19 * k, 26 * k, 13 * k, c, (6 + Math.sin(t * 1.6)) * n);
  for (const u of [-.5, .5]) light(X + u * acrossOf(how), y + footOf(how) + 1, 33 * k, FLUX, (.62 + Math.sin(t * 1.6) * .1) * n, y + footOf(how) - 6);   // and it lights up the ground underneath
}
function driveway(t, L) {
  const X = HOME.x - L, Y = 407 + oy; if (driven(t) || !onScreen(X, 50)) return; const open = Math.round(ajar(GULLWING, t, 1.3, 1, .1) * 12), hot = idling(t) ? 1 : 0, f = open > 4 || hot ? t * 9 & 1 : 0, n = NIGHT.level, on = n * clamp((open - 2) / 6);
  zoneAt('delorean', X - 4, Y, 26, open ? 46 : 36, 1); if (on) FLUXGLOW.shine(X, Y - 6, Y + 8, {much: on});
  drawCar(X, HOME.y + oy - (hot && t * 16 & 1), {...HOME, doors: open / 12, lit: +(on > 0 || hot && n > 0), flux: open > 4 || hot ? 2 + f : 0}); if (hot) steaming(t, X + 8, Y - 38); if (playing(JUMP, t) && t - JUMP.at >= LANDED) steaming(t, X, Y - 26);
  if (n) { for (const s of [-1, 1]) if (on) halo(X + s * 17, Y - 7, 17, 12, BEAM, 10 * on); fluxGlow(X, HOME.y + oy, HOME, t); }   // the blue glow of something that isn't entirely a car
  if (open > 4) halo(X + 4, Y - 24, 30, 16, pack([120, 240, 255]), 5 + f * 2);
}
sighting('gullwing', {minor: true, title: 'DOORS GO UP', about: 'The DeLorean opens its doors.', clue: `${TAP} THE DELOREAN. ONCE.`, on: () => GULLWING.open});
