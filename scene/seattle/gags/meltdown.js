/* ---------- two graphics cards at once: the snow goes, the shades come out, and somebody smells an opportunity ---------- */
const MELT = act(54, {at: -999}), SINGED = pack([255, 112, 40]), heat = t => during(t - MELT.at, MELT.stay, 9, 9), scorching = t => { const a = t - MELT.at; return a > 3 && a < MELT.stay - 5; };
const thawing = (when, c) => (c & 0xffffff | Math.max(1, when * 255) << 24) >>> 0;   // the colour of the rock, and in place of how solid it is, when it comes out from under the snow
const BARE = brush(`vec4 rock = picture(AT); if (rock.a == 0. || rock.a > K.x) discard; paint(mix(rock.rgb, C, K.y), K.z / 16.);`);
const SHIMMER = shader(`uniform sampler2D PICTURE; uniform float T, HEAT, FEET; void main() { float v = FEET - float(P.y); int s = int(nearest(sin(v * .42 + T * 7.) * 1.5 * HEAT * (1. - v / 62.))); if (s == 0) discard; paint(texelFetch(PICTURE, clamp(P + ivec2(s, 0), ivec2(0), VIEW - 1), 0).rgb, 1.); SAMEGLOW; }`);
let THAW = null; function meltdown(t, L) {           // every dot of snow turns to bare rock, the low ones first, and comes back the other way round
  const k = heat(t); if (k < .01 || !PANO) return; const {w, h, d} = PANO, X = X0 - L - look * .7, Y = HORIZON + oy - h + 1;
  if (!THAW) { THAW = image(w, h, new Uint32Array(w * h)); const dark = rgb(0x3a3860), lite = rgb(0x82749c), warm = rgb(0xe2a890); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[y * w + x]; if (v && v - 1 >> 3 === 3 && y < foothills[x]) THAW.paint[y * w + x] = thawing(clamp(.12 + (1 - y / h) * .6 + (noise(x * .13, y * .2) - .5) * .5 + bay(x, y) * .06, .05, .97), pack(mix(mix(dark, lite, (v - 1 & 7) / 7), warm, .2))); } }
  BARE(X, Y, w, h, {art: THAW, c: pack([62, 26, 40]), k: [k, 12 * NIGHT.level / 16, 13 + 2 * NIGHT.level | 0, 0], flat: true});
}
function hotStuff(t, L) {                            // all of them, glowing, and the air above them wobbling
  const k = heat(t); if (k < .01) return; const n = clamp(PARCEL.home, 1, 4), x = 482 + (n - 1) * 3.5 - L, y = 390 + oy; halo(x, y - 2, 16 + n * 3.5, 17, SINGED, 9 * k + Math.sin(t * 5)); for (let i = 0; i < n; i++) fill(480 - L + i * 7, 485 - L + i * 7, y - 5 + (i & 1), y - 4 + (i & 1), SINGED, 12 * k); light(x, y - 6, 92, SINGED, .9 * k, y + 4);
  wash(SHIMMER, {T: t, HEAT: k, FEET: Math.round(y)}, [Math.max(2, Math.round(x - 19)), Math.round(y) - 61, Math.min(W - 2, Math.round(x + 19)), Math.round(y) - 7]);
}
// the fishmonger comes over to our side
const CHEF = [21, 25, 30, 35].map(h => ({h, top: K.TEAL, leg: K.INK, skin: K.SKINA, hair: K.BROWN, apron: 1, hat: K.GOLD})), GRILLING = {...CHEF[3], push: 1}, DETOUR = [[212, 309], [474, 311], [492, 340], [494, 347], [487, 363], [508, 389]], PACE = 36;
const trip = route(DETOUR), CROSSING = trip.long / PACE, SETS_OFF = 4;
const cooking = t => { const a = t - MELT.at; return a > SETS_OFF && a < MELT.stay ? clamp((a - SETS_OFF) / CROSSING) - clamp((a - (MELT.stay - CROSSING)) / CROSSING) : 0; };   // 0 at his stand, 1 at the grill
function chef(t, L, stage) {
  const q = cooking(t); if (!q) return; const spot = trip.at(q), at = onStage(spot, L, stage); if (!at) return;
  const {x, y} = at, there = q === 1, o = CHEF[stage], home = t - MELT.at > MELT.stay - CROSSING, d = there ? -1 : spot.d * (home ? -1 : 1), p = there ? pose(GRILLING, -1, person) : striding(o, spot.s); place(p, x, y, d, stage < 2 ? 317 : 380, L, .4, 6); zoneAt('monger', x, y, 7, o.h, 1);
  if (there) { const hx = x - p.hand[0], hy = y + p.hand[1], flick = Math.sin(t * .8 - .4) > .9 ? -3 : 0; { const end = i => hy + 1 + i * (flick ? .1 : .5) + flick * i / 9; streak(hx, end(0), hx - 6, end(6), folk(K.INK, 3)); streak(hx - 7, end(7), hx - 8, end(8), folk(K.GREY, 7)); } for (const [u, v] of PARCEL.home > 2 ? [[-22, 0], [-9, 1]] : [[-22, 0]]) salmon(x + u, y - 6 + v, Math.sin(t * .8 + u) > .92 ? .5 : 0); stream(t, 12, .4, (r, i) => { puff(x - 15 + Math.sin(i * 5 + t) * 9 * r + cell(i, 300) * 10 - 5, y - 10 - r * 40, 2 + r * 6, 2 + r * 4, folk(K.SNOW, 5), 6 * (1 - r)); }); if (NIGHT.level) halo(493 - L, y - 5, 22, 9, SINGED, 7 * NIGHT.level); }   // dinner
}
const tooMany = wait => {                            // starts once the lights are back on
  MELT.at = clock + wait; play([[kidsVoice(), 'DADDY? WHERE DID THE SNOW GO?', 5], ['kory', 'IT IS A SPACE HEATER THAT DOES MATH.', 9], ['monger', 'NOBODY MOVE. THAT IS A PERFECT SEAR.', SETS_OFF + CROSSING + .4], ['monger', 'ORDER UP! THERMAL THROTTLED SALMON!', SETS_OFF + CROSSING + 6], ['kory', 'FINALLY. A MODEL THAT PUTS FOOD ON THE TABLE.', SETS_OFF + CROSSING + 10.6], ['picnic', 'I MISS THE MOUNTAINS.', MELT.stay - 14], ['kory', 'FINE. I WILL UNPLUG ONE.', MELT.stay - 10]], wait);
};
onto('mountains', meltdown); onto('path', hotStuff); ['farPavement', 'road', 'pavement', 'path'].forEach((where, stage) => onto(where, (t, L) => chef(t, L, stage)));
