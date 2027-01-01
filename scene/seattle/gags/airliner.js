/* ---------- a tiny airliner, very far away, with chemtrails. Whoever lives in the brick house has done her own research. Click it, and it goes down behind the mountains: all there is to see of that is the glow ---------- */
// from: where in the world this pass begins, and d which way it goes: that is a new throw of the dice every time. row: how high. fell: since when it has been going down
const AIRLINER = {at: -999, next: 5 + Math.random() * 8, d: 1, from: 0, row: 104, wide: 0, seen: false, fell: null, down: null}, CRUISE = 9, SINKING = 5.2, TRAILS = 34, GLOW = act(7), CRASH = act(17);
const jetArt = sheet(13, 11, 6, 5, (p, nose) => {     // nose: how far it points down, 0 to 3
  const s = nose * .3, at = (u, v) => [u * Math.cos(s) - v * Math.sin(s), u * Math.sin(s) + v * Math.cos(s)], line = (a, b, c, d, m, q) => p.line(...at(a, b), ...at(c, d), m, q);
  line(-4, 1, 3, 1, K.DENIM, 3); line(-4, 0, 4, 0, K.SNOW, 7); line(-4, -1, -5, -2, K.RED, 3); line(0, 2, -2, 3, K.DENIM, 2);
}), JETLINER = brush(`int v = sprite(AT); if (v == 0) discard; paint(ink(v - 1), L);`);   // a part of the sky, so the low sun doesn't paint it orange
// two thin lines behind it, which run into each other, spread, and drift apart. K: where its tail is, which way it flies, how fast, and how long ago it was there. K2: how far the view has moved, so that the grain stays put
const CHEMTRAIL = brush(`
  float back = (K.x - float(AT.x)) * K.y; if (back < 0.) discard; float age = back / K.z + K.w, u = float(P.x + int(K2.x)), wide = .9 + min(age * .13, 3.4);
  float v = float(AT.y - 9) + (noise(u * .09, 3.) - .5) * age * .16 - age * .03, two = age < 2.5 ? abs(abs(v) - 1.) : max(0., abs(v) - .4), much = (1. - smoothstep(0., wide, two)) * (1. - smoothstep(${TRAILS * .35}, ${TRAILS}., age + noise(u * .13, 9.) * 9.));
  if (much * (.72 + noise(u * .3, float(AT.y) * .6) * .5) < bay(P.x + int(K2.x), P.y)) discard; paint(C, L * (.85 - min(age * .012, .35)));`);
// the trail begins a little way behind it (tail), or one couldn't make out its shape
const TRAIL = {at: -99, box: null};                    // where it can be clicked
const farShift = () => { const {L} = lookingAt(); return L + look * .7; };                                                     // it slides along with the mountains
const topOfRange = x => { if (!PANO) return 130; const u = clamp(Math.round(x - X0), 0, PANO.w - 1); let y = 0; while (y < PANO.h - 1 && !PANO.d[y * PANO.w + u]) y++; return HORIZON - PANO.h + 1 + y; };
const jetSpot = t => {                               // where it is, and how steep
  const j = AIRLINER, end = j.fell ?? t, x = j.from + j.d * CRUISE * (Math.min(t, end) - j.at); if (j.fell === null || t < j.fell) return {x, y: j.row, steep: 0};
  const k = Math.min(1, (t - j.fell) / SINKING); return {x: lerp(x, j.down.x, k), y: lerp(j.row, j.down.y, k * k), steep: k};
};
function airliner(t) {
  const j = AIRLINER, S = farShift(), quiet = raining(t) || olden(t), over = j.at + (j.wide + 40) / CRUISE;
  if (t > j.next && !quiet && !playing(CRASH, t)) { Object.assign(j, {d: Math.random() < .5 ? -1 : 1, row: Math.round(rnd(96, 110)), at: t, wide: W, seen: false, fell: null, next: t + (W + 40) / CRUISE + rnd(25, 60)}); j.from = S + (j.d > 0 ? -12 : W + 12); }
  const a = t - j.at, dims = (1 - clamp(WEATHER.rain * 1.6)) * (timeNow(t) === 2 ? 0 : 1); if (a < 0 || t > (j.fell ?? over) + TRAILS + 8 || dims <= 0) return;
  const flown = jetSpot(j.fell ?? t), tail = Math.round(flown.x - S) - j.d * 7, c = ink(WHITE, 7), l = 13 * dims, long = Math.min(W + 40, Math.ceil(Math.min(j.fell ?? t, t) - j.at) * CRUISE + 8), x0 = j.d > 0 ? Math.max(-2, tail - long) : Math.max(-2, tail), x1 = j.d > 0 ? Math.min(W + 2, tail + 1) : Math.min(W + 2, tail + long);
  if (x1 > x0) { TRAIL.at = t; const near = j.fell === null ? 20 : 0; TRAIL.box = [x0 + (j.d < 0 ? near : 0), j.row + oy - 6, x1 - (j.d > 0 ? near : 0), j.row + oy + 6]; } if (x1 > x0) CHEMTRAIL(x0, j.row + oy - 9, x1 - x0, 19, {c, l, k2: [Math.round(S), 0, 0, 0], k: [tail - x0, j.d, CRUISE, Math.max(0, t - (j.fell ?? t))]});
  if (j.fell !== null) for (let q = 0; q < Math.min(SINKING, t - j.fell) - .3; q += .07) { const s = jetSpot(j.fell + q), old = t - j.fell - q, fade = (1 - old / 15) * dims; if (fade > 0) put(Math.round(s.x - S - j.d * 7 + (cell(q * 14 | 0, 841) - .5) * old * .5), Math.round(s.y + oy - 1 + (cell(q * 14 | 0, 842) - .5) * old * .5), c, 13 * fade); }
  const now = jetSpot(t); if (now.steep < 1 && t < over) { const art = jetArt(Math.min(3, Math.round(now.steep * 4))), x = Math.round(now.x - S); JETLINER(j.d > 0 ? x - art.ox : x - art.w + 1 + art.ox, Math.round(now.y + oy) - art.oy, art.w, art.h, {art, row: litInks(Math.round(14 * NIGHT.level), pack([178, 200, 244]), 7), flip: j.d < 0, l: 16 * dims});
    const n = NIGHT.level * dims * (1 - now.steep), y = Math.round(now.y + oy); if (n > .1) for (const [u, v, c, r] of [[j.d * 5, 0, [255, 246, 220], 4], [-j.d * 2, 3, j.d < 0 ? [255, 70, 60] : [70, 255, 130], 3.4]]) { sheen(x + u + .5, y + v + .5, r, r, pack(c), 9 * n); gleam(x + u, y + v, pack(c), 16 * n); } }   // after dark it is lit, with a white lamp on its nose, and a red or a green one on the wing that we see. They never blink
}
// what comes up from behind them: it swells for a second, and takes its time to go. Once, and it never flashes
const glowNow = t => playing(GLOW, t) ? smooth(0, 1.1, t - GLOW.at) * (1 - smooth(1.3, 7, t - GLOW.at)) * (still.matches ? .4 : 1) : 0;
onto('behindRange', t => { const n = glowNow(t); if (n > 0) { const x = AIRLINER.down.x - farShift(), y = AIRLINER.down.top + 9 + oy; sheen(x, y, 120, 66, pack([255, 96, 40]), 15 * n); sheen(x, y, 74, 44, pack([255, 190, 80]), 16 * n); sheen(x, y, 38, 26, pack([255, 250, 224]), 16 * n); } ages(t, () => airliner(t)); });
casts(t => { const n = glowNow(t); return n > 0 ? [{x: AIRLINER.down.x - farShift(), colour: [1, .6, .3], strong: n * .8, lights: .3, high: 8}] : []; });
onto('air', t => { if (t - TRAIL.at < .2 && TRAIL.box[2] > TRAIL.box[0]) zone('chemtrail', ...TRAIL.box); });
onto('air', t => { const j = AIRLINER, s = jetSpot(t), X = s.x - farShift(); if (t >= j.at && s.steep < .8 && !raining(t) && !olden(t) && onScreen(X, 0)) zone('airliner', X - (j.d > 0 ? 26 : 12), s.y + oy - 10, X + (j.d > 0 ? 12 : 26), s.y + oy + 10); });   // generous, and the trail only begins behind it: whoever clicks here means the plane

/* she: out on the step with her phone, a few words for the whole street, and in again */
const BOOMER = {...act(0), door: 2, plan: null, line: 0}, RESEARCHER = {h: 21, top: K.PINK, leg: K.SNOW, skin: K.SKINA, hair: K.SNOW, hat: K.TEAL, shades: 1, slim: 1.2, lead: 1};
const RESEARCH = [['CHEMTRAILS! I DID MY OWN RESEARCH.', 'I ASKED THE CHATBOT. IT SAID I AM ABSOLUTELY RIGHT.'], ['THEY SAY IT IS ALL IN THE CLOUD. WELL, THERE IT IS.', 'WAKE UP, SHEEPLE! AND GET OFF MY LAWN.'], ['LOOK AT IT! SPRAYING US WITH 5G.', 'MY GROUP HAS 4,000 EXPERTS. NONE OF THEM ARE BOTS.'], ['MY NEPHEW IS A PILOT. HE DENIES IT. SUSPICIOUS.', 'I AM POSTING THIS. IN ALL CAPS.']];
const herDoor = () => [[2, 20], [0, 20], [1, -15]].find(([i]) => doorsInView(6).includes(i) && !occupied(i)) || [];
const rants = secs => { if (!filmsIt(secs)) return false; const [one, two] = nextLine(RESEARCH, 'boomer'), from = .7 + BOOMER.plan.when('films'); return [['boomer', one, from + .4], ['boomer', two, from + 5.6]]; };
const filmsIt = secs => {
  const [i, aside] = herDoor(); if (i === undefined) return false;
  const d = DOORS[i], step = doorstep(i, 1, 5), way = wayTo(step, [d.x + aside, d.foot + NARROW + 17]), plan = errand([{at: step, secs: .5}, {way, speed: 20}, {at: [way.at(1).x, way.at(1).y], secs, doing: 'films'}, {way, speed: 20, from: 1, to: 0}, {at: step, secs: .6}]);
  Object.assign(BOOMER, {door: i, plan, at: clock + .7, stay: plan.secs, over: false, films: [plan.when('films'), secs]}); openUp(i); return true;
};
const goesIn = () => { BOOMER.over = true; };   // she has said enough
occupies(() => BOOMER.door, BOOMER);
afoot(t => {
  const j = AIRLINER, b = BOOMER, s = jetSpot(t), X = s.x - farShift();
  if (!j.seen && j.fell === null && t - j.at > 6 && t < j.at + j.wide / CRUISE * .6 && onScreen(X, -W * .12) && !raining(t) && !HOMETIME.rain && !olden(t) && !showtime() && !playing(b, t)) {
    j.seen = true; const rant = rants(13); if (rant) byThemselves(rant);
  }
  if (b.over && playing(b, t)) { const [from, secs] = b.films, a = t - b.at; if (a >= from && a < from + secs) b.at = t - from - secs; }
  const o = b.plan?.now(t - b.at); if (!o) return [];
  return [{...o, d: o.doing === 'films' ? Math.sign(X + lookingAt().M - o.x) || 1 : o.d, who: RESEARCHER, door: b.door, name: 'boomer', tall: 21, then(X, Y, d) { if (o.doing !== 'films') return; const [hx, hy] = pose(RESEARCHER, -1, person).hand; fill(X + d * hx - 1, X + d * hx + 1, Y + hy - 4, Y + hy, ink(K.INK, 3)); put(X + d * hx - (d > 0 ? 1 : 0), Y + hy - 3, ink(K.TEAL, 7)); }}];
});
clicks({boomer: lines('I HAVE A PODCAST.', 'DO NOT FILM ME. I AM FILMING.', 'THE BIRDS ARE FINE. IT IS THE PLANES.', 'MY SOURCE? A MAN IN A TRUCK. WITH A MICROPHONE.')});
gag('chemtrail', {
  ends: goesIn,
  colour: 'pink', title: 'DO YOUR OWN RESEARCH', about: 'A neighbor comes out and explains what is really in the chemtrails.', clue: `${TAP} THE LONG WHITE TRAIL BEHIND THE TINY PLANE.`, dry: true,
  where: () => { const [i] = herDoor(); return i === undefined ? [] : [plotOf(i)]; }, on: BOOMER, during: 'IT IS WATER VAPOR.', hello: 'PSSSSHHHHT.',
  start({n, x, y}) { const rant = rants(13); if (!rant) return false; say('PSSSSHHHHT.', n, 0, 0, 0, [x, y]); play([...rant, ['kory', nextLine(['IT IS WATER. I CHECKED THE PAPER.', 'HER MODEL HAS ONE FEATURE, AND IT IS VIBES.', 'THAT IS WHAT OVERFITTING LOOKS LIKE.'], 'vapor'), rant[1][2] + 4.6]]); },
});
gag('airliner', {
  ends() { CRASH.at = -99; goesIn(); },
  colour: 'slate', title: 'VANISHING GRADIENT', about: 'You clicked the tiny airliner, and it went down behind the mountains. All anybody saw was the glow.', where: ['sky'], dry: true, hint: `SEE THAT TINY PLANE WITH THE LONG TAIL? ${TAP} IT.`, hinted: {passing: true},
  on: CRASH, during: 'THIS IS FINE.', busy: ['PLEASE REMAIN SEATED.', 'WE ARE NUMBER 7 FOR DISASTER.'],
  start({n}) {
    const j = AIRLINER, S = farShift(), {x} = jetSpot(clock), to = clamp(x + j.d * 34 - S, 14, W - 14) + S, top = topOfRange(to); Object.assign(j, {fell: clock, down: {x: to, top, y: top + 9}, next: Math.max(j.next, clock + TRAILS)}); CRASH.at = clock; GLOW.at = clock + SINKING + .1; hold(15.4);
    const out = playing(BOOMER) || filmsIt(15); say('AUTOPILOT: I AM 99% SURE THAT IS A RUNWAY.', n);
    play([...(out ? [['boomer', 'THE MOUNTAINS ARE IN ON IT.', SINKING + 2.6]] : []), ['kory', 'RELAX. NOBODY ON BOARD. JUST AN AGENT.', SINKING + 6]]);
  },
});
