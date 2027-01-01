/* ---------- the car in the driveway, clicked three times: it backs out, swings round, races off in two lines of fire, takes to the air, and is gone. Everybody else spends a while in the 1920s ---------- */
const LEAPS = 9.3, ARRIVES = 27.6, LANDED = ARRIVES + 2.7, JUMP = act(LANDED + 10, {clicks: 0, asked: 0}), FLUX = pack([120, 220, 255]);
const ONSTREET = 1.05, WAITING = {yaw: -TURN / 4, k: ONSTREET};             // the one that waits for the ferry, seen from the side
const horseless = portrait(48, 34, p => {            // any colour you like, as long as it is black
  p.box(13, -28, 43, -26, DARK, 3.4); p.box(15, -26, 41, -25, DARK, 1); for (const x of [15, 27, 40]) p.line(x, -26, x, -15, DARK, 2); p.box(16, -25, 27, -16, GLASS, 4); p.box(28, -25, 40, -16, CREAM, 3); p.box(34, -23, 39, -18, GLASS, 3);
  p.poly([[14, -16], [43, -16], [44, -6], [13, -6]], DARK, (x, y) => 2.8 - (y + 16) * .1); p.box(4, -15, 14, -7, DARK, 3); p.box(4, -15, 14, -14, DARK, 5); p.box(3, -16, 5, -6, DAFF, 4); p.box(14, -16, 43, -15, DARK, 5); for (const x of [7, 10]) p.line(x, -13, x, -9, DARK, 1); p.ell(3, -12, 1.5, 1.6, LAMP, 6); p.box(20, -5, 34, -4, DARK, 4);
  for (const x of [9, 38]) { p.ell(x, -5.6, 6, 6, DARK, .8); p.ell(x, -5.6, 4.7, 4.7, SAND, 4); for (let i = 0; i < 8; i++) { const a = i / 8 * TURN; p.line(x, -6, x + Math.cos(a) * 4.4, -6 + Math.sin(a) * 4.4, WOOD, 3); } p.ell(x, -5.6, 1.2, 1.2, DARK, 3); } p.tube(2, -10, 9, -13.4, .9, .9, DARK, 4); p.tube(9, -13.4, 17, -6, .9, .9, DARK, 4); p.tube(31, -10, 38, -13, .9, .9, DARK, 4); p.tube(38, -13, 45, -8, .9, .9, DARK, 4);
});
const antique = (c, L, i) => { const x = c.x + (c.w - 48) / 2 - L; facing(c.turned, x, 48, () => blit(horseless, x, c.y + oy, NIGHT.level ? parkedInks() : LUT)); zone('horseless' + i, x, c.y + oy - 28, x + 48, c.y + oy); };   // stands where one of ours stands today
// nobody gets run over: from the moment it is asked, people wait on either side of the driveway, whoever is in the way hurries on, and the car waits until they are gone
const DRIVEWAY_MOUTH = [HOME.x - 36, HOME.x + 66], IN_THE_WAY = {at: -99}, keepClear = t => JUMP.asked || playing(JUMP, t) && t - JUMP.at < 4.2;
// for somebody walking at x, facing d, with something up to `ahead` dots in front of them: 'wait', 'hurry', or nothing
function mindTheCar(t, x, d, ahead, y = H) {
  if (!keepClear(t) || y < 340) return ''; const [a, b] = DRIVEWAY_MOUTH, nose = x + d * ahead, edge = d > 0 ? nose - a : b - nose; if (edge > -2 && edge < 16) return 'wait'; if (x + ahead > a && x - ahead < b) { IN_THE_WAY.at = t; return 'hurry'; } return '';
}
const driven = t => playing(JUMP, t) && t - JUMP.at > 1 && t - JUMP.at < LANDED;   // not in the driveway just now
// a line is many spots, close enough together to melt into one: each gives its share. Keep them within a quarter of their reach of each other
const trail = (spots, reach, colour) =>
  spots.forEach(([x, y, strong, row], i) => {
    const [u, v] = spots[i ? i - 1 : Math.min(1, spots.length - 1)];
    light(x, y, reach, colour, strong * Math.min(1, Math.hypot(x - u, y - v) / reach * 1.25), row);
  });
// where it is on its way: x and y on the ground of our garden, how big, which way it points; nothing while it is between two times
const ALOFT = 150, KERBSIDE = 104, TAKEOFFS = [{from: 6.9, to: LEAPS, lift: .3}, {from: 22.2, to: 24.7, x: KERBSIDE, lift: .1}], THEN = 12.6, PARKS = 15, TURNS = 20.8, REVERSED = 4.3, STREETSIDE = HOME.x + 42.6;
// the past spreads from where it vanished, and so does the present when it leaves again
ERA.when = t => playing(JUMP, t) ? {a: t - JUMP.at, begins: LEAPS, ends: TAKEOFFS[1].to, from: [W * .74, ALOFT + oy]} : null;
// flat out along the kerb, over the houses and away
function takeOff({x: x0, lift}, k, L) {
  const far = L + W * .74, spot = k => { const s = k ** (x0 ? 2 : 1.5), up = clamp((s - lift) / (1 - lift)); return [lerp(x0 || L - 60, far, s), lerp(338, ALOFT, up ** 1.35), up]; }, [x, y, up] = spot(k), [x1, y1] = spot(k + .02); return {x, y, k: lerp(ONSTREET, .34, up), yaw: TURN / 4 + up * .35, pitch: Math.atan2(y - y1, x1 - x) * .9, air: up};
}
// out of the driveway the way a car does it: straight back, then the front wheels turn and the tail swings into the street. It goes where its wheels point, and it nods when it brakes
function reversing(a) {
  const s = 97 * smooth(1, REVERSED, a), bend = clamp((s - 43) / 54), turn = bend * TURN / 4, t0 = Math.min(1, s / 43), y = bend ? 354 - 16 * Math.sin(turn) : lerp(HOME.y, 354, t0), b = a - REVERSED + .25, nod = b > 0 ? Math.sin(b * 11) * Math.exp(-b * 4) * .045 : 0;
  return {x: HOME.x + 8.6 * t0 + 34 * (1 - Math.cos(turn)), y, k: lerp(ONSTREET, HOME.k, (y - 338) / (HOME.y - 338)), yaw: HOME.yaw - bend * (TURN / 4 + HOME.yaw), pitch: nod, steer: .5 * during(s, 97, 14, 10, 34), air: 0};
}
function onItsWay(a, L) {
  const far = L + W * .74; if (a < 4.9) return reversing(a);
  if (a < 6.2) { const u = (a - 4.9) / 1.3; return {x: lerp(STREETSIDE, L - 60, u * u), y: 338, k: 1, yaw: -TURN / 4, pitch: .05 * during(u, 1, .2, .6), air: 0}; }   // and off to the left, out of sight, for a run-up
  for (const run of TAKEOFFS) if (a >= run.from && a < run.to) return takeOff(run, (a - run.from) / (run.to - run.from), L);
  // in the 1920s it comes down by the kerb, has seen enough, turns on the spot and leaves the same way
  if (a >= THEN && a < PARKS) { const u = (a - THEN) / (PARKS - THEN), v = (1 - u) ** 2; return {x: lerp(KERBSIDE, far, v), y: lerp(338, ALOFT, v) - (u > .84 ? arch((u - .84) / .16) * 2 : 0), k: lerp(ONSTREET, .3, v), yaw: -TURN / 4, pitch: -.3 * Math.min(1, v * 3) + (u > .6 ? arch((u - .6) / .4) * .14 : 0), air: v}; }
  if (a >= PARKS && a < TAKEOFFS[1].from) { const u = smooth(TURNS, TAKEOFFS[1].from - .2, a); return {x: KERBSIDE, y: 338 - arch(u) * 9, k: ONSTREET, yaw: lerp(-1, 1, u) * TURN / 4, pitch: 0, air: arch(u) * .05}; }
  // home again: down from the sky, straight at us
  if (a < ARRIVES) return null; const u = clamp((a - ARRIVES) / (LANDED - ARRIVES)), v = (1 - u) ** 2, bump = u > .82 ? arch((u - .82) / .18) * 3 : 0; return {x: HOME.x + (far - HOME.x) * .45 * v, y: HOME.y - (HOME.y - ALOFT) * v - bump, k: lerp(HOME.k, .3, v ** .7), yaw: HOME.yaw - v * .7, pitch: -arch(u) * .16, air: v};
}
const steaming = (t, x, y) => stream(t, 9, .5, (q, i) => puff(x + (cell(i, 411) - .5) * 26 + Math.sin(q * 5 + i) * 3, y - q * 34, 2 + q * 6, 2 + q * 4, folk(K.SNOW, 4), 7 * (1 - q)));
const sparks = (t, x, y, wide, high, strong) => { for (let i = 0; i < 26 * strong; i++) { const q = (t * 2.2 + cell(i, 412)) % 1, r = i / 26 * TURN + t; put(x + Math.cos(r) * wide * (.8 + q * .5), y + Math.sin(r) * high * (.8 + q * .5), i & 1 ? FLUX : ink(WHITE, 7), (1 - q) * 16 * strong | 0); } };
// asked: the engine runs from that moment on, and it leaves as soon as nobody is in the way. It has a lane to itself, so it needn't wait for the traffic
function departure(t) {
  if (!JUMP.asked) return; const waited = t - JUMP.asked; if (t - IN_THE_WAY.at < .1 && waited > 1.6 && !JUMP.honked) { JUMP.honked = true; say('BEEP BEEP! COMING OUT!', 'delorean'); }
  if (waited < .3 || t - IN_THE_WAY.at < .1) return; JUMP.asked = 0; JUMP.at = t; JUMP.edge = lookingAt().M; play([['kory', 'WHY IS EVERYTHING BROWN?', 11.6], ['delorean', 'WHAT YEAR IS IT?', PARKS + .2], ['horseless1', 'WHERE IS YOUR HORSE?', 17], ['door1', 'FOR SALE: $3,000. OUTRAGEOUS!', 18.6], ['delorean', 'NOPE. NOPE. NOPE.', TURNS], ['kory', 'WAIT! BUY ME A HOUSE!', 22.9], ['delorean', 'THE HOUSES COST $3,000. I PANICKED.', LANDED + .8], ['kory', 'SO YOU BOUGHT ONE. RIGHT?', LANDED + 4], ['delorean', 'THEY DID NOT TAKE CARDS.', LANDED + 6.6]]);
}
const idling = t => JUMP.asked || playing(JUMP, t) && t - JUMP.at < 1;   // still parked, but not for long
function dayTraffic(t, L) {                          // the traffic of the day. They rattle
  if (!playing(JUMP, t)) return; const a = t - JUMP.at; if (a > LEAPS) ages(t, null, () => { for (const [i, start] of [10.6, 14.4, 18.6].entries()) { const X = JUMP.edge + W + 90 - (a - start + 1.1) * 62 - L; if (onScreen(X, 120)) driveBy('horseless' + (8 + i), 28)(horseless, X, 317 + oy, Math.sin(t * 17) > .3 ? 1 : 0, L); } });
}
onto('road', dayTraffic); onto('kerb', departure, -2);
const jumpRow = ({y, k, air}) => air ? oy + lerp(Math.max(338, y), 216, clamp(air * 1.05)) : y + oy + 2;   // the ground below it: over the street at first, and further and further away as it climbs
// a short piece of a line of fire. K: how high the line is on the left and on the right, how big the flames are, and the time
const BURNING = brush(`
  float wide = float(BIG.x), steep = abs(K.y - K.x) / wide, up = mix(K.x, K.y, (float(AT.x) + .5) / wide) + steep / 2. - float(AT.y), over = up - steep, tall = K.z * (2. + 5. * noise(float(P.x) * .35, K.w)); if (up < 0. || over >= max(1., tall)) discard;
  vec3 c = ink(up < 1. ? 0 : over < tall * .6 ? 1 : 2); if (L >= 16.) solid(c, 0); else if (L >= 1.) paint(c, floor(L) / 16.); else discard;`);
function flight(t, L, street) {                      // street: only what is on the road, behind whoever stands at the kerb
  if (!playing(JUMP, t)) return; const camera = y => cx - W / 2 + look * lerp(1.6, 2.6, clamp((y - 338) / 56)); const a = t - JUMP.at; if (a < 1 || a > LANDED) return;
  for (const run of TAKEOFFS) { const long = run.to - run.from, fired = (a - run.from) / long; if (fired < 0 || a > run.to + 3.4) continue; let last = null; for (let i = 0; i <= 150; i++) {   // two lines of fire, from the kerb up into the sky. They burn out from where it started
    const q = i / 150; if (q > fired) break; const l = Math.min(1, 1.5 - (a - run.from - q * long) / 2.2), at = takeOff(run, q, L), low = at.y > 337, here = [at.x - L - 22 * at.k, at.y + oy - at.air * 3]; if (last && l > 0 && low === !!street) for (const v of [-1, 1]) {
      const [[x0, y0], [x1, y1]] = last[0] < here[0] ? [last, here] : [here, last], size = l * at.k, top = Math.min(y0, y1) - Math.ceil(size * 7) - 1; BURNING(x0, top + v * 2.2 * at.k, Math.max(1, Math.ceil(x1 - x0)), Math.abs(y1 - y0) + size * 7 + 3 | 0, {row: FIRE, l: Math.min(16, l * 22), k: [y0 - top, y1 - top, size, t * 6 + v * 7]}); } last = here; }
    // and its light: the same line again, from the oldest flames that still burn to the wheels of the car
    if (street) continue; const head = Math.min(1, fired), tail = clamp((a - run.from - 3.3) / long); if (tail < 1) trail(Array.from({length: 13}, (_, i) => { const q = lerp(tail, head, i / 12), at = takeOff(run, q, L); return [at.x - L - 22 * at.k, at.y + oy - at.air * 3, clamp((1.5 - (a - run.from - q * long) / 2.2)) * smooth(0, .6, a - run.from) * 1.05 * (.96 + Math.sin(t * 6 + i) * .04), jumpRow(at) + 1]; }), 150, [1, .56, .16]); }
  if (!street) for (const run of TAKEOFFS) if (a >= run.to && a < run.to + .9) { const end = takeOff(run, 1, L), {x, y, k} = end; light(x - L, y + oy - 8 * k, 110, FLUX, 1.1 * (1 - smooth(run.to, run.to + .9, a)), jumpRow(end)); }   // what is left of it fades: nothing here goes out from one frame to the next
  const now = onItsWay(a, L); if (!now || (now.y < 352 && now.air < .02) !== !!street) return; L = camera(now.y); const {x, y, k, yaw, pitch, air, steer} = now, X = x - L, Y = y + oy, revving = TAKEOFFS.reduce((n, {from}) => n + smooth(from - .8, from - .3, a) * (1 - smooth(from + .1, from + .7, a)), 0),
    leap = TAKEOFFS.reduce((n, {to}) => n + (a < to ? smooth(to - 1, to, a) : 0), 0) + [THEN, ARRIVES].reduce((n, at) => n + (a >= at ? 1 - smooth(at, at + .8, a) : 0), 0), gone = TAKEOFFS.find(({to}) => a > to - .06 && a < to);
  const shiver = revving && t * 20 & 1 ? 1 : 0, how = {yaw, pitch, k, steer, tilt: lerp(.2, HOME.tilt, clamp((k - 1) / (HOME.k - 1))), lit: 1}; groundedAt(jumpRow(now), () => { drawCar(x - L, y + oy - shiver, how, NIGHT.level ? FLUT : lampless(cast)); fluxGlow(X, Y, now, t); }); zoneAt('delorean', X, Y, 26 * k, 20 * k, 1);
  const digs = a > 4.6 && a < 6 ? smooth(4.7, 5, a) * (1 - smooth(5.4, 6, a)) : 0; if (digs) stream(t, 12, 1.8, (q, i) => puff(X + 18 + q * 30, Y - 2 - q * 12 * cell(i, 413), 2 + q * 6, 2 + q * 4, folk(K.SNOW, 5), 8 * (1 - q) * digs));   // its wheels spin
  if (revving && a > 9) stream(t, 12, 1.8, (q, i) => puff(X - 20 - q * 30, Y - 2 - q * 12 * cell(i, 413), 2 + q * 6, 2 + q * 4, folk(K.SNOW, 5), 8 * (1 - q) * revving));
  if (leap) { sparks(t, X, Y - 9 * k, 40 * k, 20 * k, leap); light(X, Y - 8 * k, 110, FLUX, leap * (a > THEN - .1 && a < THEN + 1 || a > ARRIVES - .1 && a < ARRIVES + 1 ? smooth(0, .4, a - (a > ARRIVES - .1 ? ARRIVES : THEN)) : 1), jumpRow(now)); } if (a > ARRIVES || a > THEN && a < TURNS) steaming(t, X, Y - 16 * k); if (gone && JUMP.gone !== gone) { JUMP.gone = gone; sparkle(X, Y - 4, 26, [20, 60], [.7, 1.5]); }
}
const FIRE = packed([255, 240, 170], [255, 176, 60], [240, 92, 40]);
onto('hands', flight, 3); onto('kerb', (t, L) => flight(t, L, true), -1);
const TIMECAR = {oneWay: true, wait: 24, get stays() { return JUMP.asked ? 38 : Math.max(1, JUMP.at + 30 - clock); }, everywhere: true, speed: 1, draw() {}, due: false};   // keeps the road free of our own traffic meanwhile
const FADED = shader(`uniform sampler2D PICTURE, DIST; uniform vec2 RING;
void main() {
  float e = 1.; if (RING.y != 2.) { e = clamp((RING.x - texelFetch(DIST, P, 0).r) / ${RING}., 0., 1.); if (RING.y != 1.) e = 1. - e; } if (e <= 0.) discard;
  vec3 c = texelFetch(PICTURE, P, 0).rgb * 255.; float l = dot(c, vec3(77, 150, 29)) / 256.; c = mix(c, vec3(min(255., l * 1.08 + 12.), l * .9 + 6., l * .66 + 2.), .8 * e); if (e < 1.) c = mix(c, vec3(255, 226, 170), e * (1. - e) * .9);
  retouch(c / 255.);
}`);
const sepia = t => { if (timeNow(t)) wash(FADED, {DIST: SPREAD.sheet || RANDOM, RING: [SPREAD.r, SPREAD.mode]}); };   // brown and faded, and a soft warm shimmer along the ring
onto('light', sepia, -2);
gag('delorean', { 
  colour: 'orange', title: 'GREAT SCOTT', about: 'The DeLorean takes off through time, and the whole street spends a while in the 1920s.', kind: () => playing(JUMP) ? '' : null,
  dry: true, soaked: 'NOT WITHOUT LIGHTNING.',
  hint: `${TAP} THE DELOREAN 3 TIMES. BRING A HAT.`, hinted: {first: 3}, clicks: 3, on: () => JUMP.asked || playing(JUMP), during: ({n}) => say(JUMP.asked ? 'HOLD ON. PEDESTRIANS.' : 'VWOOOP!', n), busy: ['ONE DISASTER AT A TIME.', 'I HAVE A TIME MACHINE. I CAN WAIT.', 'NOT YET. OR ALREADY. HARD TO SAY.'],
  before: [({n}) => { if (flip(GULLWING)) takeTurns(n, ["WHERE WE'RE GOING, WE DON'T NEED ROADMAPS.", '1.21 GIGAFLOPS!', 'GREAT SCOTT! IT SHIPPED ON TIME.'], .8); else say('VWOOOP!', n); }],
  start({n}) { if (GULLWING.open) flip(GULLWING); JUMP.asked = clock; JUMP.honked = false; IN_THE_WAY.at = -99; summon(TIMECAR); say('88 MILES PER HOUR. HOLD MY COFFEE.', n); },
});
clicks({
  horseless: lines('AHOOGA!', 'ANY COLOR YOU LIKE, AS LONG AS IT IS BLACK.', '20 HORSEPOWER. 0 PARAMETERS.', 'NO OVER THE AIR UPDATES. NO AIR IN THE TIRES, EITHER.'),
});

/* ---------- and what else belongs to the day: steamers and sail instead of ferries and containers, a biplane, bowler hats, and nothing with a battery ---------- */
const SHIPS = {
  steamer: [[-1, 20]], schooner: [], battleship: [[-5, 24], [4, 24]], tug: [[-2, 12]],   // where they smoke
};
const shipArt = sheet(120, 46, 58, 42, (p, kind) => {
  const I = K.INK, S = K.SNOW, G = K.GREY, B = K.BROWN, line = (...at) => p.line(...at);
  if (kind === 'steamer') {                          // one of the little steamers that ran everywhere before there were car ferries
    p.poly([[-28, -5], [28, -7], [24, 1], [-26, 1]], S, 6); p.box(-26, 0, 24, 1, K.RED, 3); p.box(-23, -9, 21, -5, S, 7); p.box(-24, -10, 22, -9, B, 4); for (let x = -21; x < 20; x += 3) p.box(x, -8, x + 2, -6, I, 2); p.box(-17, -13, 15, -10, S, 6.4); p.box(-18, -14, 16, -13, B, 4); for (let x = -15; x < 14; x += 4) p.box(x, -12, x + 2, -11, I, 2);
    p.box(9, -18, 15, -14, B, 5); p.box(10, -17, 14, -16, I, 2); p.box(-4, -21, 1, -14, I, 2); p.box(-4, -19, 1, -17, K.RED, 5); line(-20, -10, -20, -21, B, 4); line(20, -8, 20, -20, B, 4);
  } else if (kind === 'schooner') {                  // lumber for California, and home with sugar
    p.poly([[-40, -5], [38, -5], [47, -9], [38, 1], [-37, 1]], B, (x, y) => 3 - y * .1); line(-40, -5, 44, -7, S, 6); p.box(-36, -9, -26, -5, K.CREAM, 5); line(44, -8, 54, -12, B, 4); for (const m of [-24, -1, 21]) { line(m, -5, m, -37, B, 4); line(m, -7, m - 17, -8, B, 3); p.poly([[m - 1, -9], [m - 16, -10], [m - 12, -26], [m - 1, -29]], K.CREAM, x => 6.6 - (m - x) * .1); p.poly([[m - 1, -30], [m - 10, -27], [m - 1, -36]], K.CREAM, 5.4); }
    p.poly([[23, -9], [52, -12], [23, -32]], K.CREAM, 6); p.poly([[23, -14], [44, -12], [23, -28]], K.CREAM, 5);
  } else if (kind === 'battleship') {                // new in Bremerton, and drawn dark: all outline, guns, funnels and basket masts, nothing like a carrier
    p.poly([[-52, -7], [-20, -6], [24, -6], [55, -10], [50, 1], [-48, 1]], I, (x, y) => 4.4 - y * .12); line(-52, -7, -20, -6, G, 5); line(-20, -6, 24, -6, G, 4); line(24, -6, 55, -10, G, 5); p.box(-48, 0, 50, 1, I, 1); for (let x = -40; x < 42; x += 5) p.put(x, -3, I, 0);
    for (const [x, y, d] of [[-41, -7, -1], [-29, -11, -1], [30, -11, 1], [42, -8, 1]]) { p.box(x - 4, y - 4, x + 5, y, I, 4); line(x - 4, y - 4, x + 4, y - 4, G, 6); for (const v of [-3, -1]) line(x + d * 5, y + v, x + d * 14, y + v - 1, I, 2); if (y < -10) p.box(x - 2, y, x + 3, -6, I, 3); }
    p.box(-21, -11, 22, -6, G, 1); line(-21, -11, 21, -11, G, 6); p.box(-9, -14, 10, -11, G, 2); for (let x = -18; x < 20; x += 3) p.put(x, -9, I, 0); for (const x of [-7, 2]) { p.box(x, -23, x + 5, -13, I, 2); p.box(x, -20, x + 5, -19, G, 6); p.put(x, -16, G, 4); }
    for (const x of [-15, 15]) { for (let y = -11; y > -32; y--) { const w = 3.4 - (-11 - y) * .11; p.put(Math.round(x - w), y, I, 3); p.put(Math.round(x + w), y, I, 3); if ((y & 3) === 0) for (let u = Math.round(x - w); u < x + w; u++) p.put(u, y, I, 4); } p.box(x - 3, -35, x + 4, -31, I, 3); line(x - 3, -35, x + 3, -35, G, 6); line(x, -40, x, -35, I, 4); }
    line(-15, -39, -48, -9, I, 5); line(15, -39, 50, -12, I, 5); p.box(-51, -13, -46, -10, K.RED, 5); line(-51, -13, -51, -7, I, 4);   // rigging, and a flag at the stern
  } else { p.poly([[-10, -3], [11, -6], [9, 1], [-9, 1]], I, 2.6); line(-10, -3, 11, -6, K.RED, 5); p.box(-5, -7, 5, -3, K.CREAM, 6); p.box(1, -11, 6, -6, B, 5); p.box(2, -10, 5, -8, I, 2); p.box(-4, -13, 0, -7, I, 2); p.box(-4, -11, 0, -10, K.GOLD, 6); }
});
function oldShip(kind, X, y, t, d = 1) {             // in place of one of ours
  const half = {steamer: 28, schooner: 40, battleship: 50, tug: 10}[kind]; blit(shipArt(kind), X, y, FAINT, d); speckle(X - half, y + 1, half * 2, ink(SIDE, 7), {seed: 60 - half, tick: 20 + (t * 2 | 0), zig: true});
  for (const [u, v] of SHIPS[kind]) stream(t, 10, .16, (q, i) => puff(X + d * u - q * 26, y - v - q * 13, 1 + q * 5, 1 + q * 3, folk(K.INK, 4), 9 * (1 - q)), u + 50); zoneAt(kind, X, y, half, {steamer: 20, schooner: 30, battleship: 30, tug: 12}[kind], 3);   // each under its own name, so that the words go to the right ship
}
const bowlerArt = drawing(7, 4, 3, 3, p => { p.box(-3, 0, 4, 1, K.INK, 2); p.box(-2, -3, 3, 0, K.INK, 3); p.box(-2, -3, 3, -2, K.INK, 4); }), bowler = (x, y) => spun(bowlerArt, x, y, 0);
clicks({
  steamer: lines('TOOOOT!', 'POWERED BY COAL. AND OPTIMISM.', 'NO CARS. WHAT WOULD WE DO WITH CARS?', 'EVERY TOWN, EVERY HOUR. IMAGINE LOSING THIS.'),
  schooner: lines('NEXT SAILING: WHEN THERE IS WIND.', '100% RENEWABLE. WE JUST CALL IT WEATHER.', 'LATENCY TO SAN FRANCISCO: NINE DAYS.'),
  battleship: lines('NO, YOU CANNOT LAND A PLANE ON IT. WHY WOULD YOU?', 'BREMERTON, HERE WE COME.', '14 INCH GUNS. ZERO SOFTWARE UPDATES.'),
  tug: lines('TOOT.', 'SMALL MODEL. BIG PULL.'),
});
