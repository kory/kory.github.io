/* ---------- something very large under the container ship: the water darkens and boils, up come the arms, then the head. It gives the ship a good squeeze, and thinks better of it ---------- */
const KRAKEN = act(14.5), GLOWWORM = pack([130, 255, 220]);
const armsUp = a => { const k = clamp((a - 1) / 1.5), over = k < 1 ? 1 - (1 - k) ** 3 * Math.cos(k * 5) : 1; return over * (1 - smooth(8.6, 11.8, a)); }, headUp = a => smooth(2.3, 4, a) * (1 - smooth(8.6, 11.4, a)), squeeze = a => during(a - 3.6, 5.2, .8, .9);
// its skin, in four lights one after the other: 6 the usual, 10 on the bright side, 3 and 2 around the eyes. After dark it keeps some of its colour
const skins = () => [6, 10, 3, 2].flatMap(lit => Array.from({length: 8}, (_, q) => { const i = 1 + K.PLUM * 8 + q; return NIGHT.level ? blend(FLUT[i], DAY.folk[i], lit * NIGHT.level | 0) : FLUT[i]; })); let SKINS = [];
// one arm: a curve from the water up, thinner and thinner, round like a hose. The card follows the curve for every dot, and whatever is nearer the tip lies on top
// K: how long, how it bends, how tightly the tip curls in, and where it is in its swaying. C: how thick, and how far it sways. c2: where it begins, above the bottom of the box, which is the surface; to which side it leans; whether the suckers glow
const ALONGARM = (each) => `
  float thick_ = float(HOW.x & 65535u) / 256., sway = float(HOW.x >> 16) / 256., side = (HOW.w >> 24 & 1u) == 1u ? 1. : -1., surface = float(BIG.y - 1); bool night = (HOW.w >> 25 & 1u) == 1u; vec2 at = vec2(AT), p = vec2(float(BIG.x / 2), surface - float(int(HOW.w & 65535u) - 32768) / 64.);
  for (int n = 0; n < 100; n++) { float s = float(n) * .7, q = s / K.x; if (q >= 1.) break; float r = max(.8, thick_ * (1. - q * .86)), way = -1.5708 + side * (K.y * q + K.z * q * q * q * q) + sin(K.w + q * 3.4) * sway * q; p += vec2(cos(way), sin(way)) * .7; if (p.y > surface + r && q > .1) break;
    bool sucker = p.y < surface - 1. && r > 1.3 && int(s / 3.5) != int(floor((s - .7) / 3.5)); vec2 on = p + vec2(sin(way), -cos(way)) * side * r * .75, d = at - floor(p), e = at - floor(on); ${each} }`,
  ARM = brush(`int v = -1; ${ALONGARM(`
    if (dot(d, d) <= r * r + .4) v = (d.x * side < -r * .4 ? 8 : 0) + clamp(int(floor(4.9 - d.x / r * 1.5 - d.y / r * 1.3 - (int(s) % 5 == 0 ? .7 : 0.))), 0, 7);
    if (sucker && e.x >= 0. && e.y >= 0. && e.x <= (r > 2.6 ? 1. : 0.) && e.y <= (r > 2.6 ? 1. : 0.)) v = 32;`)} if (v < 0) discard; solid(ink(v), 0);`),
  SUCKERLIGHT = brush(`float l = 0.; ${ALONGARM(`if (dot(d, d) <= r * r + .4) l = 0.; if (sucker) { float f = max(0., 1. - dot(e, e) / 16.); l += f * f * 6.; }`)} if (l < .1) discard; shine(ink(32), min(l, 16.));`);
// bend: how it curves as it goes, curl: how tightly the tip rolls in, side: which way
function arm(x, y, long, thick, side, bend, curl, sway, t, lag, out = 1) {   // out: how much of it is out of the water. The stump sinks as well, and nothing shows below the surface
  if (out <= .001) return; const surface = y + 1, night = NIGHT.level > .4, reach = Math.ceil(long + thick + 3), begins = -1 - (1 - smooth(0, .45, out)) * (thick * 2 + 3);   // suckers down the inside; after dark they glow
  for (const draw of night ? [ARM, SUCKERLIGHT] : [ARM]) draw(x - reach, surface - reach, reach * 2 + 1, reach + 1, {row: SKINS, c: (thick * 256 | 0) | (sway * 256 | 0) << 16, k: [long, bend, curl, (t * 2.1 + lag) % TURN], c2: Math.round(-begins * 64) + 32768 | (side > 0) << 24 | night << 25});
  speckle(x - thick - 3, surface, thick * 2 + 7, ink(WHITE, 7), {gaps: Array(2).fill(.35 + .6 * (1 - Math.min(1, out * 2.5))), l: [14, 14], seed: lag * 9 | 0, tick: t * 6 | 0, zig: true});   // foam where it breaks the water
}
const kraken = (t, L, wtop) => [freighterX(t, L), wtop + 8];
const HEAD = brush(`                                      // broad and domed, blotchy, a little lighter along the edge
  vec2 p = vec2(AT) - vec2(19, 21); float wide = p.y < 0. ? 18. * sqrt(max(0., 1. - p.y * p.y / 441.)) : 18. * (1. - sin(min(p.y, 30.) / 30. * 3.1416) * .1); if (abs(p.x) > wide || float(AT.y) > K.x) discard;
  float s = 4.7 - p.x / 18. * 1.7 - p.y / 21. * 1.6 + (noise(p.x * .22 + 40., p.y * .2) > .66 ? -1.1 : 0.) + (abs(p.x) > wide - 1.6 ? 1.2 : 0.) + (bay(AT.x, AT.y) - .5) * .8; solid(ink(clamp(int(floor(s + .5)), 0, 7)), 0);`),
  EYE = brush(`                                        // K: which one, how far open, where it looks, and the row where the hull hides it
  vec2 p = vec2(AT) - vec2(5, 5); if (p.y > K.w) discard; float brow = p.x * K.x * -.42; if (floor(-2. + brow) == p.y) { solid(ink(25), 0); return; }
  if (length(p / vec2(5, 4. * K.y)) > 1.) discard; solid(ink(p.y < -1.4 - brow ? 18 : abs(p.x - K.z) < 1.2 ? 40 : 32 + (p.y < 1. ? 7 : 5)), 0);`);
function krakenBehind(t, L, wtop) {
  if (!playing(KRAKEN, t)) return; SKINS = [...skins(), NIGHT.level > .4 ? GLOWWORM : folk(K.PINK, 7)]; const a = t - KRAKEN.at, [X, y] = kraken(t, L, wtop), up = armsUp(a), head = headUp(a), dark = during(a, KRAKEN.stay, 1.2, 2.6);
  puff(X, y + 1, 78, 13, pack([14, 12, 40]), 10 * dark); for (let i = 0; i < 48 * dark; i++) { const q = (t * (1.2 + cell(i, 270)) + cell(i, 271)) % 1; put(X + (cell(i, 272) - .5) * 148, y + 7 - cell(i, 273) * 13 - q * 3, ink(WHITE, 7), (1 - q) * 14 | 0); }                          // a shadow, and the water starting to boil
  if (up > .001) for (const [u, long, thick, side, bend, curl, lag] of [[-54, 54, 4.2, 1, .5, 5.4, 0], [54, 56, 4.2, -1, .4, 5.6, 1.2]]) arm(X + u, y - 2, long * up, thick, side, bend, curl, .5, t, lag, up);
  if (head > .001) {                                  // the head, broad and domed, with two unblinking eyes. Well, nearly unblinking
    const cy = y + 24 - head * 50 + Math.sin(t * 1.7) * 1.2, rx = 18, ry = 21; HEAD(X - rx - 1, cy - ry, rx * 2 + 3, 65, {row: SKINS, k: [y + 2 - cy + ry, 0, 0, 0]});
    // the eyes are gone before the hull stops hiding them, so they never show under the boat
    const wink = t % 3.7 < .16 ? .15 : 1, look = Math.sin(t * .9) * 1.4; for (const s of [-1, 1]) { const ex = X + s * 8.5, ey = Math.round(cy + 1); if ((NIGHT.level || head > .6) && ey < y - 20) halo(ex, ey, 10, 8, pack([255, 214, 90]), (3 + 6 * NIGHT.level) * head); EYE(ex - 5, ey - 5, 11, 10, {row: [...SKINS.slice(0, 32), ...DAY.folk.slice(1 + K.GOLD * 8, 9 + K.GOLD * 8), DAY.folk[1 + K.INK * 8]], k: [s, wink, look, y - 14 - ey]}); }   // scowling
    zone('kraken', X - rx, cy - ry, X + rx, Math.min(y - 18, cy + 10));
  }
}
const heave = t => { if (!playing(KRAKEN, t)) return [0, 0]; const s = squeeze(t - KRAKEN.at); return [Math.round(s * (3 + Math.sin(t * 4) * 1)), s * Math.sin(t * 2.2) * 3]; };   // how far the ship is hoisted, and how far it lists
function krakenInFront(t, L, wtop) {
  if (!playing(KRAKEN, t)) return; const a = t - KRAKEN.at, [X, y] = kraken(t, L, wtop), up = armsUp(a), grip = squeeze(a); if (up <= .001) return;
  arm(X - 27, y + 4, 44 * up, 3.9, 1, 1.7 + grip * .5, 4.6, .3 - grip * .15, t, 3, up); arm(X + 27, y + 4, 42 * up, 3.9, -1, 1.7 + grip * .5, 4.4, .3 - grip * .15, t, 5.5, up);                       // two arms right over the decks
  const swing = smooth(4.6, 5.3, a) - smooth(6.2, 7.2, a) * .8; arm(X + 70, y + 3, 36 * up, 3.4, 1, .2 + swing * 1.75, 1.6 - swing * 1.3, .3 * (1 - swing), t, 7, up);                                      // and one that comes down flat on the water
  const splash = (from, u0, wide, high, count) => { const q = a - from; if (q < 0 || q > 1.8) return; for (let i = 0; i < count; i++) { const vx = (cell(i, 274) - .5) * 2 * wide, vy = high * (.3 + .7 * cell(i, 275)), h = vy * q - 46 * q * q; if (h > 0) { const x = X + u0 + (cell(i, 276) - .5) * wide * 1.3 + vx * q; fill(x, x + (h > 6 ? 2 : 1), y + 4 - h, y + 6 - h, ink(WHITE, 7), 15 - q * 5); } } };   // thrown up, and back into the water
  for (const [from, u] of [[1.1, -54], [1.16, 54], [1.22, -27], [1.28, 27], [1.34, 70]]) splash(from, u, 18, 48, 16); splash(2.7, 0, 36, 52, 40); splash(5.2, 98, 34, 58, 50); splash(11, 0, 32, 40, 36);
}
// what it knocks off the decks: a container tumbles overboard, floats for a while, and goes down
const AFLOAT = 50, crates = sheet(7, 5, 3, 2, (p, m) => { p.box(-2, -1, 3, 0, m, 6); p.box(-2, 0, 3, 2, m, 4.4); p.put(0, 0, m, 2.6); });
function overboard(t, L, wtop) {
  if (olden(t)) return;
  for (const o of OVERBOARD) {
    const q = t - o.at; if (q < 0 || q > AFLOAT) continue; const [u, v, m] = TOPS[LOOSE[o.i]], high = 4 - v, falls = (14 + Math.sqrt(196 + 92 * high)) / 46, k = Math.min(1, q / falls), x = freighterX(o.at, L) + u + o.way * 9 * Math.min(q, falls) + o.way * 1.2 * Math.max(0, q - falls) ** .6, row = wtop + 13;
    if (k < 1) { spun(crates(m), x, lerp(wtop + 4, row, k) - high - 14 * q + 23 * q * q, o.way * q * 5); continue; }
    const a = q - falls, sinks = smooth(AFLOAT - 9 - falls, AFLOAT - 2 - falls, a) * 4, y = row + (Math.sin(t * 1.3 + o.i * 2) > .4 ? 1 : 0);
    if (a < 1.5) for (let i = 0; i < 22; i++) { const s = (cell(i, 820 + o.i) - .5) * 40, h = (16 + cell(i, 830) * 22) * a - 46 * a * a; if (h > 0) put(x + s * a, row - h, ink(WHITE, 7), 15 - a * 8); }
    groundedAt(row, () => within(-99, W + 99, () => tucked(crates(m), x, y + sinks - 1, y + 1, FLUT, 1))); speckle(x - 4, row + 1, 9, ink(WHITE, 7), {gaps: [.5, .5], l: [11, 5], seed: o.i * 9, tick: t * 3 | 0});
    zoneAt('cargo', x, row, 6, 5, 3);
  }
}
onto('behindShip', krakenBehind); onto('offshore', krakenInFront); onto('offshore', overboard);
const horn = toots('', z => middle(z) - 21, 1, [-9, 3], 5);
gag('freighter', {
  title: 'SUPPLY CHAIN ISSUES', about: 'A kraken grabs the container ship, and containers go overboard.',
  where: ['water'],
  hint: `NEVER ${TAP} THE CONTAINER SHIP 3 TIMES.`, hinted: {first: 4}, clicks: 3, on: () => playing(KRAKEN), during: 'A LITTLE HELP HERE?',
  before: [e => { horn(e); takeTurns(e.n, ['BWOOOOOOMP!', 'THESE ARE THE ORIGINAL CONTAINERS.', 'IT WORKED ON MY SHIP.', 'YOUR PACKAGE IS IN HERE. SOMEWHERE.', 'NO, WE DO NOT RUN DOCKER. WE ARE THE DOCKER.']); }, e => { horn(e); say('SOMETHING MOVED DOWN THERE.', e.n); }],
  start({n}) {
    KRAKEN.at = clock; const from = OVERBOARD.length, some = Math.min(LOOSE.length - from, Math.random() < .7 ? 2 : 1); for (let k = 0; k < some; k++) OVERBOARD.push({i: from + k, at: clock + 4.5 + k * .9, way: (from + k) & 1 ? -1 : 1});   // one or two containers, as long as there are any
    play([[n, 'RELEASE THE KRAKEN!'], some && [n, some > 1 ? 'NOT THE H100S!' : 'THAT ONE WAS INSURED. I HOPE.', 5], ['kraken', 'I JUST WANTED A HUG.', 7.4], [n, 'NEVER MIND.', 9.9], ['kory', 'TRACKING SAYS: DELAYED. REASON: KRAKEN.', 12]].filter(Boolean));
  },
});
clicks({
  kraken: lines('BLUB.', 'GRRRBLBLBLBL!'),
  cargo: lines('YOUR PACKAGE IS OUT FOR DELIVERY.', 'DROPOUT. 100 PERCENT.', 'CONTAINER HAS STOPPED RESPONDING.', 'IT CONTAINS LIFE JACKETS. ONLY LIFE JACKETS.'),
});
