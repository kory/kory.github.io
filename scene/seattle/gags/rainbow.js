/* ---------- after the rain, as long as it is day: a rainbow out over the water. After ordinary rain there is one every other time. After a real storm, with the street under water, there is always one, and it is a double one ---------- */
const RAINBOW_ = act(44, {armed: false, big: false, double: false, x: 0, r: 0, dug: -99, told: false}), DRAWS = 5, FLOWS = 11;
// the colours as one sees them: soft, and each runs into the next. u: 0 inside (violet) to 1 outside (red)
const SEVEN = [[.62, .45, .86], [.42, .5, .93], [.36, .74, .93], [.45, .86, .6], [.98, .93, .5], [1, .7, .38], [.97, .42, .4]];
const spectrum = `vec3 hues(float u) { vec3 all[7] = vec3[7](${SEVEN.map(c => `vec3(${c.map(v => v.toFixed(2)).join()})`).join()}); float at = clamp(u, 0., 1.) * 6.; int i = min(5, int(at)); return mix(all[i], all[i + 1], smoothstep(0., 1., at - float(i))); }
float bump(float u) { return u <= 0. || u >= 1. ? 0. : smoothstep(0., .3, u) * (1. - smoothstep(.72, 1., u)); }`;
// It is laid over the sky (overlay): only light, and nothing that the last of the rain could make grey
// K2: how much of it has been drawn, from its left foot to its right one, how far it is in RGB mode, and whether it is a double one. RGB mode: then the colours run along it, slowly. Right inside a strong one there are a few more, very fine ones, pink and green in turn
// K: the radius, how strong it is, how wide, and the time. Inside it the sky is brighter, and between the two a little darker. The second one is faint, wider, and the wrong way round
const SPECTRUM = brush(`
  vec2 p = vec2(AT) - vec2(float(BIG.x) / 2., float(BIG.y)); float r = length(p), u = (r - K.x + K.z) / K.z, v = (K.x * 1.24 + K.z * 1.5 - r) / (K.z * 1.5), a = atan(-p.y, p.x), f = 1. - a / 3.1416, drawn_ = 1. - smoothstep(K2.x * 1.16 - .16, K2.x * 1.16, f), w = -u;
  float veil = .62 + .55 * noise(a * 5. + K.w * .05, r * .03 + 3.), glint = exp(-sq((f - fract(K.w * .07) * 1.5 + .25) / .07)), one = bump(u) * min(1.25, veil + glint * .35) * drawn_, extra = w > 0. && w < .8 ? (.5 - .5 * cos(w * 31.)) * (1. - w / .8) * (.14 + .18 * K2.z) * veil * drawn_ : 0., two = bump(v) * .28 * veil * drawn_ * K2.z, in_ = r < K.x ? pow(r / K.x, 5.) * .17 * drawn_ : 0., dark = u > .9 && v > .6 ? .1 * smoothstep(.9, 1.3, u) * smoothstep(.6, 1.1, v) * drawn_ * K2.z : 0.;
  vec3 c = vec3(1., .97, .9), flow = hues(abs(fract(u * .45 - f * 1.6 + K.w * .22) * 2. - 1.)); float l = in_; if (extra > l) { c = fract(w * 31. / 6.2832 * .5) < .5 ? vec3(.95, .6, .85) : vec3(.6, .92, .75); l = extra; } if (two > l) { c = hues(v); l = two; } if (dark > l) { c = vec3(.25, .2, .35); l = dark; } if (one > 0.) { c = mix(c, mix(hues(u), flow, K2.y) + glint * .12, clamp(one * 1.6, 0., 1.)); l = max(l, one * mix(.82, .95, K2.y)); }
  l = floor(l * K.y * 20. + bay(P.x, P.y)) / 20.; if (l <= 0.) discard; paint(c, min(l, .85));`, spectrum),
  // its feet in the water: the same colours, broken up by the waves
  INTHEWATER = brush(`float row = float(AT.y), sway = sin(row * 1.3 + K.w * 1.1) * 1.6 + sin(row * .6 - K.w * .7) * 1.2, x = float(AT.x) - 3. - sway, u = K.x > 0. ? x / K.z : 1. - x / K.z;
  float l = bump(u) * K.y * .55 * (1. - row / float(BIG.y)) * step(.34, noise(float(P.x) * .22 + K.w * .2, row * .9)); l = floor(l * 20. + bay(P.x, P.y)) / 20.; if (l <= 0.) discard; paint(hues(u), l);`);   // (hues and bump are there already)
const shinesNow = t => playing(RAINBOW_, t) ? during(t - RAINBOW_.at, RAINBOW_.stay, 6, 8) * (1 - NIGHT.level) * (1 - clamp(WEATHER.rain * 1.3)) : 0;
const flowsNow = t => t - RAINBOW_.dug < FLOWS && t >= RAINBOW_.dug ? during(t - RAINBOW_.dug, FLOWS, 1.4, 2) : 0;
const MEANING = [[['picnic', 'LOOK! A RAINBOW!'], ['kory', 'SEVEN CLASSES. NO LABELS.', 2.6]], [['kory', 'FULL COLOR. NO BANDING. 8 BITS, TOPS.'], ['patio1', 'JUST SAY IT IS PRETTY.', 3.4]], [['patio0', 'THAT MAKES UP FOR THE COFFEE.'], ['patio1', 'NOTHING MAKES UP FOR THE COFFEE.', 3]]];
const ALLTHEWAY = [[['kory', 'DOUBLE RAINBOW! ALL THE WAY!'], ['picnic', 'WHAT DOES IT MEAN?', 3], ['kory', 'IT MEANS THE BASEMENT IS WET.', 5.8]], [['kory', 'TWO RAINBOWS. ONE IS DISTILLED FROM THE OTHER.'], ['picnic', 'OH MY GOD. IT IS SO BRIGHT.', 3.6]]];
onto('mountains', (t, L) => {
  const r = RAINBOW_, wet = !!raining(t); if (wet && WEATHER.rain > .8) r.armed = true; if (wet && WEATHER.storm > .5) r.big = true;
  if (r.armed && !wet) { const {big} = r; r.armed = r.big = false; if ((big || Math.random() < .5) && !NIGHT.on && NIGHT.level < .2 && !olden(t)) Object.assign(r, {at: t, stay: big ? 50 : 40, double: big, told: false, dug: -99, r: W > H ? 104 : 64, x: L + (W > H ? W * .68 : W * .6)}); }   // on the far side from the sun
  const n = shinesNow(t); if (n <= .02) return; const {r: R, x} = r, X = x - L, y = HORIZON + oy + 1, wide = Math.ceil(R * 1.5) * 2, high = Math.ceil(R * 1.5);
  SPECTRUM(X - wide / 2, y - high, wide, high, {overlay: true, k: [R, n, R * .145, t], k2: [smooth(0, 1, (t - r.at - 1) / DRAWS), flowsNow(t), +r.double, 0]}); if (n < .25) return;
  const drawn_ = smooth(0, 1, (t - r.at - 1) / DRAWS); for (const d of [-1, 1]) { const m = n * (d < 0 ? 1 : smooth(.9, 1, drawn_)), u = X + d * R * .93; sheen(u, y - 3, 26, 12, pack([255, 236, 214]), 4.6 * m); sheen(u + Math.sin(t * .4) * 5, y - 1, 15, 7, pack([255, 222, 236]), 4 * m); }   // the mist it stands in
  stream(t, 15, 3.4, (q, i) => { const a = Math.PI * (.06 + .88 * cell(i, 871)), on = Math.sin(q * Math.PI) * n * (drawn_ > 1 - a / Math.PI ? 1 : 0); if (on > .1) gleam(X + Math.cos(a) * (R - 6) + Math.sin(t * .8 + i) * 2, y - Math.sin(a) * (R - 6) + q * 15, pack([255, 250, 226]), 13 * on); }, 870);   // and what drifts down from it
  if (!r.told && t - r.at > DRAWS + 2 && !showtime() && onScreen(X, 0)) { r.told = true; byThemselves(nextLine(r.double ? ALLTHEWAY : MEANING, 'meaning' + r.double)); }
  // all along it, and a little beside it, because it is thin on a phone. The second one counts as well (the same radii as in SPECTRUM)
  const wide_ = R * .145, far = r.double ? R * 1.24 + wide_ * 1.5 : R, on = (q, from, to, miss) => q > from - miss && q < to + miss;
  zone('rainbow', X - far - 4, y - far - 4, X + far + 4, y, (u, v, miss) => { const q = Math.hypot(u - X, v - y); return on(q, R - wide_, R, miss + 4) || r.double && on(q, R * 1.24, far, miss); });
});
onto('behindShip', (t, L) => { const n = shinesNow(t), {r: R, x} = RAINBOW_; if (n > .02) for (const d of [-1, 1]) INTHEWATER(x - L + (d > 0 ? R * .855 : -R) - 3, HORIZON + oy + 1, Math.ceil(R * .145) + 7, 20, {overlay: true, k: [d, n, R * .145, t]}); });
const ATTHEEND = ['RGB MODE. 20% MORE FPS.', 'THE SUN IS IN FRONT OF US. THIS IS PHYSICALLY IMPOSSIBLE.', 'THERE IS A POT OF VC MONEY AT THE END OF IT.', 'MY KEYBOARD DOES THAT, TOO.', 'IT IS JUST RAIN WITH GOOD MARKETING.'];
clicks({rainbow({x, y}) {                            // the colours begin to run, and there is gold, from wherever it has been clicked
  const r = RAINBOW_; r.dug = clock - (flowsNow(clock) > .5 ? 1.4 : 0); if (clock - r.at < r.stay - 8) r.stay = Math.max(r.stay, clock - r.at + FLOWS + 7);   // unless it is fading already
  burst(x, y, 16, (i, a) => ({vx: Math.cos(a) * rnd(8, 30), vy: Math.sin(a) * 18 - 22, g: 60, life: rnd(.9, 1.5), c: [ink(DAFF, 7), ink(LAMP, 7), ink(DAFF, 5)][i % 3], s: 2})); say(nextLine(ATTHEEND, 'rainbow'), 'kory');
}});
sighting('rainbow', {title: 'FULL SPECTRUM WARRIOR', about: 'A rainbow over the water, once the rain was over.', clue: 'AFTER THE RAIN, BY DAY. NOT EVERY TIME. MAKE SOME MORE.', kinds: {bow: ['ONE BOW', 'Just the one.'], rgb: ['RGB MODE', 'Somebody clicked the rainbow, and its colors began to run.', `${TAP} A RAINBOW. IT HAS SETTINGS.`]},
  on: () => bowSeen() && (!RAINBOW_.double || flowsNow(clock) > .6), kind: () => flowsNow(clock) > .6 ? 'rgb' : 'bow'});
sighting('doublebow', {title: 'DOUBLE RAINBOW', about: 'After the big storm there were two rainbows. All the way.', clue: 'IT TAKES A REAL STORM. THE KIND WHERE THE STREET IS UNDER WATER.', on: () => bowSeen() && RAINBOW_.double});
const bowSeen = () => shinesNow(clock) > .6 && clock - RAINBOW_.at > DRAWS + 1 && visible(zoneOf('rainbow'));
