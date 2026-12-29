/* ---------- a real one: something is burning, or somebody has keeled over on the lawn. Click the fire truck or the ambulance and every other time or so it is on its way to one of these. Once in a while it happens all by itself ---------- */
const CALLOUT = {kind: null, at: -99, there: Infinity, over: 0, coming: false, home: null, pane: null}, BYITSELF = act(5, {every: 230}), GETS_THERE = 60;
// where somebody lies, where the one who called stands and waves (at a fire, down on the pavement, out of the way), and which windows can catch fire
const HOUSECALLS = [{door: 0, lies: [86, 262], calls: [57, 262], panes: [[35, 227, 48, 238], [139, 222, 147, 234]]}, {door: 1, lies: [188, 263], calls: [167, 260], panes: [[182, 221, 190, 233], [171, 221, 179, 233]]}, {door: 2, lies: [347, 263], calls: [388, 270], panes: [[385, 223, 395, 235], [446, 223, 453, 230]]}];
const FIRES = [['MY GPU IS ON FIRE!', 'TRIED TURNING IT OFF?', 'AND LOSE THE RUN?!'], ['I WAS ONLY MAKING TOAST!', 'YOUR TOAST IS OVERFITTED.', 'IT GENERALIZED TO THE CURTAINS.'], ['THE CHATBOT SAID IT WAS SAFE!', 'DID IT CITE A SOURCE?', 'A DRAGON.'], ['MY LAPTOP IS COMPILING!', 'HOW LONG HAS IT BEEN AT IT?', 'SINCE TUESDAY.']];
const FAINTS = [['HELP! SOMEBODY OPENED THE CLOUD BILL!', 'HOW MANY ZEROS?', 'ALL OF THEM.'], ['HELP! IT\'S THE TAB FINGER!', 'WHAT WERE YOU ACCEPTING?', 'EVERYTHING.'], ['HELP! TOO MUCH FRESH AIR!', 'FIRST TIME OUTSIDE?', 'SINCE 2019.'], ['HELP! SOMEBODY READ THE TERMS OF SERVICE!', 'ALL OF THEM? NOBODY SURVIVES THAT.', 'I... AGREE...']];
const onCall = kind => CALLOUT.kind === kind, middleOf = ([x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2];
// where it would have to stop for that house, if all of it can be seen from here
const INTHEWAY = [...FLEET, {x: 172, w: 52}, {x: 362, w: 32}, {x: 448, w: 28}];   // the parked cars; the bin and the fish stall; the chicken; the lemonade
const parksAt = {fire: (h, pane, L) => { const x = middleOf(pane)[0] - L; return x > 14 && x + 84 < W ? x - 36 : null; }, medic(h, pane, L) {   // as near as it can get, with a gap to go through
    const x = h.lies[0] - L, near = x - 116, spots = [clamp(near, 2, W - 156), ...INTHEWAY.flatMap(c => [c.x - 164 - L, c.x + c.w - 97 - L])].filter(s => s >= 2 && s <= W - 156 && kerbFree(s + L, 97, INTHEWAY));
    return x > 14 && x + 40 < W && spots.length ? spots.reduce((a, b) => Math.abs(b - near) < Math.abs(a - near) ? b : a) : null;
  }};
function emergencyCall(kind, x, L) {                 // x: where the truck is now. It can't turn round, so the house has to be further on
  const all = HOUSECALLS.filter(h => !(CALL.w && CALL.door === h.door)).flatMap(home => (kind === 'fire' ? home.panes : [null]).map(pane => ({home, pane, spot: parksAt[kind](home, pane, L)}))).filter(o => o.spot !== null && x - o.spot > 62); if (!all.length || CALLOUT.kind || olden(clock)) return false;
  const {home, pane, spot} = all[Math.random() * all.length | 0]; Object.assign(CALLOUT, {kind, home, pane, spot: spot + L, at: clock, there: Infinity, over: Infinity, coming: true, shut: false, asked: false, script: nextLine(kind === 'fire' ? FIRES : FAINTS, 'cases' + kind)}); openUp(home.door); say(CALLOUT.script[0], 'caller', 1.9); hold(7); return true;
}
function answers(x, stop, L) {                       // the truck is coming, and pulls up in front of the house
  const o = CALLOUT; if (!o.coming || x > W - 16) return; const spot = o.spot - L, wait = pullUp(stop, x, spot, 84); if (wait === null) return; o.coming = false; o.there = stop.at; const [, ask, reply] = o.script, soon = Math.max(wait, o.at + 3.2 - clock);
  if (o.kind === 'fire') { o.over = o.there + 13; play([['firefighter', ask, soon + 1.4], ['caller', reply, soon + 4.2], ['firefighter', 'LOSS IS DOWN TO ZERO.', soon + 8], ['caller', 'THANK YOU! AND SORRY!', soon + 10.6]]); return; }
  const x0 = o.spot + 116, [u] = o.home.lies; o.way = route([[x0, 318], [x0 - 2, 302], [x0 - 3, 288], [u + 3, 285], [u + 3, 276]]);   // between the parked cars, and along the pavement behind them
  o.trip = o.way.long / 32; stop.more = 0; stop.stay = UNLOADED + o.trip * 2 + CARE + 3.2; o.over = o.there + UNLOADED + o.trip * 2 + CARE + 1.5;
  const seen = wait + UNLOADED + o.trip; play([['medbot', ask, seen + .4], ['patient', reply, seen + 2.6], ['medbot', 'NO SCREENS FOR A WEEK.', seen + CARE - 2.7], ['patient', 'WHAT ABOUT A SMALL ONE?', seen + CARE + .3]]);
}
/* the fire */
const BLAZE = packed([255, 244, 190], [255, 206, 84], [255, 142, 40], [226, 72, 36]), SOOT = pack([44, 36, 48]), FUMES = pack([138, 130, 146]);
const burning = t => onCall('fire') ? smooth(0, 2.6, t - CALLOUT.at) * (1 - smooth(3.4, 8.4, t - CALLOUT.there)) : 0;
const SOOTY = brush(`float l = floor(K.x * (1. - float(16 - AT.y) / 17.) * (1. - abs(float(AT.x) - 1.5 - K.y / 2.) / (K.y / 2. + 2.5) * .7) * 12.); if (l < 2.) discard; paint(C, l / 16.);`),
  FLAMES = brush(`                                     // K: how fierce, how wide the window is, and the time. Tongues of fire, highest in the middle, swaying at the top
  float j = float(29 - AT.y), i = float(AT.x) - 2. - (j > 9. ? nearest(sin(K.z * 5. + j * .4) * .8) : 0.); if (i < -1. || i > K.y) discard;
  float side = 1. - abs(i + .5 - K.y / 2.) / (K.y / 2. + 1.5) * .55, high = K.x * side * (9. + noise(i * .42 + 40., K.z * 3.4) * 19.), q = j / high + (bay(AT.x, AT.y) - .5) * .3; if (j >= high) discard;
  solid(ink(q < .3 ? 0 : q < .55 ? 1 : q < .82 ? 2 : 3), 0);`);
function blaze(t, L) {
  const [x0, y0, x1, y1] = CALLOUT.pane, k = burning(t), X = x0 - L, wide = x1 - x0, mx = X + wide / 2, soot = smooth(1, 5, t - CALLOUT.at) * (1 - smooth(0, 5, t - CALLOUT.over)); if (!onScreen(mx, 60)) return;
  SOOTY(X - 2, y0 - 16 + oy, wide + 4, 17, {c: SOOT, k: [soot, wide, 0, 0]}); const glass = LIGHTS.find(l => l[0] === x0 && l[1] === y0)?.glass; if (glass) stencil(glass, X, y0 + oy, SOOT, soot * 13);   // black above the window, for a while
  if (soot > .05) { const thick = Math.max(k, .35 * soot); stream(t, 15, .2, (q, i) => puff(mx + Math.sin(q * 5 + i) * 3 + q * 16, y0 - 4 - q * 74 + oy, 4 + q * 11, 3 + q * 8, k > .4 || i & 1 ? FUMES : ink(WHITE, 6), 14 * thick * (1 - q) * Math.min(1, q * 6))); }   // smoke, then steam
  if (k < .02) return; light(mx, y1 - 7 + oy, 105, [1, .55, .18], k * (1.15 + Math.sin(t * 2.1) * .07), 253 + oy);
  FLAMES(X - 2, y1 - 30 + oy, wide + 4, 30, {row: BLAZE, k: [k, wide, t, 0]});
  stream(t, 7, .7, (q, i) => put(mx + (cell(i, 610) - .5) * wide + Math.sin(q * 8 + i) * 4, y0 - q * 34 + oy, BLAZE[1 + (i & 1)], (1 - q) * 15 * k | 0), 611);   // sparks
}
/* whoever called: out of the door, waving both of us over, and back in when it is over */
const CALLERPOSES = {};
function outside(t, L) {
  const o = CALLOUT, a = t - o.at, {door, calls} = o.home, [x1, y1] = o.kind === 'fire' ? [calls[0], 281] : calls, d = DOORS[door], x0 = d.x + 4, long = Math.hypot(x1 - x0, y1 - d.foot) / 30, home = clamp((t - o.over) / long), k = clamp((a - .5) / long) * (1 - home); if (a < .4 || home === 1) return; if (o.coming && a > 9 && !o.asked) { o.asked = true; say(o.kind === 'fire' ? 'ARE THEY RATE LIMITED?' : 'I AM NUMBER 4 IN THE QUEUE!', 'caller'); }
  if (home > .3 && !o.shut) { o.shut = true; openUp(door); } const moving = k < 1, f = Math.floor(t * (moving ? 9 : 7)) & 3, i = (door + 3) % HOMES.length, p = once(CALLERPOSES, i + (moving ? 'w' : 's') + f, () => resident(HOMES[i], f, moving));
  const x = lerp(x0, x1, k) - L, y = lerp(d.foot, y1, k) + oy, hop = !moving && t < o.there + 3 ? Math.abs(Math.sin(t * 6)) * 2 : 0; place(p, x, y, 1, 270, L, .35, 5, hop); zoneAt('caller', x, y - hop, 6, 21, 1);
}
/* whoever keeled over */
const wobbly = {};
function keeledOver(t, L) {
  const o = CALLOUT, a = t - o.at, {door, lies: [x1, y1]} = o.home, d = DOORS[door], b = t - o.there - UNLOADED - (o.trip || 0) - CARE + 1.3, i = casualtyOf(o), x0 = d.x + 4; if (b > .7) return;   // from here on the stretcher has them
  if (a < 2.6) { if (a < .2) return; const k = clamp((a - .2) / 1.6), f = Math.floor(t * 7) & 3, reel = k === 1 ? Math.sin((a - 1.8) * 9) * 2 : 0; place(once(wobbly, i + '' + f, () => resident(HOMES[i], k < 1 ? f : 0, true)), lerp(x0, x1, k) - L + reel, lerp(d.foot, y1, k) + oy, 1, 270, L, .35); return; }
  const down = clamp((a - 2.6) / .3), up = clamp(b / .7), x = x1 - L, y = y1 + oy; if (down < 1) { cast(fallen(i, 1), x, y - 4 * (1 - down), 1); return; }
  const X = x + up * 3, Y = y + up * 5 - arch(up) * 7; cast(fallen(i, 0), X, Y, 1); zoneAt('patient', X - 4, Y, 12, 9, 1);
  if (!up) for (let n = 0; n < 3; n++) { const w = t * 3.4 + n / 3 * TURN; dots(X - 11 + Math.cos(w) * 6, Y - 11 + Math.sin(w) * 2, CROSS, ink(LAMP, 7), 13); }   // seeing stars
}
const casualtyOf = o => (o.home.door + 1) % HOMES.length;
// where the stretcher is on a house call. It goes behind whatever is parked over there
function onTheLawn(t) {
  const o = CALLOUT, b = t - o.there - UNLOADED; if (!onCall('medic') || o.coming || b <= 0) return null; const back = b - o.trip - CARE; if (back >= o.trip) return null; const q = back > 0 ? 1 - back / o.trip : clamp(b / o.trip), care = b > o.trip && back < 0 ? b - o.trip : 0;
  return {...o.way.at(q), care, loaded: care > CARE - .6 || back >= 0, rolling: q < 1};
}
function stretcherAt(t, L, near) {                   // near: 0 on the lawn, 1 the pavement, 2 the road
  const s = onTheLawn(t); if (!s || (s.y < 279 ? 0 : s.y < 306 ? 1 : 2) !== near) return; const x = s.x - L, y = s.y + oy - (s.rolling && s.y < 299 && s.y > 295 ? 1 : 0), who = casualtyOf(CALLOUT), by = during(s.care, CARE, .6);
  const bot = () => { const X = x + 32 - by * 9, Y = y - by * 9, f = s.rolling || by > 0 && by < 1 ? Math.floor(t * 9) & 3 : s.loaded ? PLEASED : t % 2.6 < .14 ? 9 : 8; place(medbot(f), X, Y, 1, 290, L, .3); zoneAt('medbot', X, Y, 11, 28, 0); }; if (by > .1) bot();
  place(patient(s.loaded ? 2 : 0, 2, s.loaded ? who : NOBODY), x, y, 1, 290, L, .3); if (s.loaded) zoneAt('patient', x - 4, y, 13, 28, 0); if (by <= .1) bot();
}
function callout(t, L) {
  const o = CALLOUT; if (!o.kind) { if (!olden(t) && onCue(BYITSELF, t)) { BYITSELF.next += rnd(0, 120); const kind = Math.random() < .5 ? 'fire' : 'medic'; if (emergencyCall(kind, W + 80, L)) summon(kind === 'fire' ? LADDERTRUCK : MEDICONE); } return; }
  if (t - o.at > GETS_THERE && o.coming) { o.coming = false; if (o.kind === 'medic') { o.kind = null; return; } o.there = t - 3; o.over = t + 6; } if (t > o.over + 6 || t < o.at) { o.kind = null; o.shut = false; return; }
  if (o.kind === 'fire') blaze(t, L); else if (o.there < Infinity || o.coming) { keeledOver(t, L); stretcherAt(t, L, 0); } outside(t, L);
}
// is it a real one this time? Then the truck drives on to where it is needed
const dispatched = (kind, name) => { const z = zoneOf(name); return !!z && Math.random() < .2 && emergencyCall(kind, z.x0, lookingAt().M); };
onto('lawn', callout, 3); onto('farPavement', (t, L) => stretcherAt(t, L, 1), 1);
clicks({caller: lines('OVER HERE!', 'HURRY!', 'IT IS NOT MY FAULT!')});
