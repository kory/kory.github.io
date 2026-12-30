/* A farmhouse on a country road: the smallest scene there is, and a starting point for new ones.
   It shows how the engine and the kit are meant to be used. Copy this folder, and build it with: deno run -A scene/build.ts meadow */

/* ---------- the place ---------- */
const HILLS = 176, LAWN = 246, FOOTPATH = 282, ROADSIDE = 296;
setting({
  left: 0, wide: 900, tall: 340, horizon: HILLS,
  sun: () => [140, 120], moon: () => Math.round(home + W * .22),
  shaders: () => [EVENING],
  paint(t, view) { paintFar(t, view); paintNear(t, view); },
  ground: {top: LAWN, deep: 50, takes: kinds(GRASS, WALK, STREET)},   // shadows fall on these
  pavements: [{y: FOOTPATH, shade: FOOTPATH + 1}], road: {y: 322, from: 980},
  greetings: ['HELLO THERE!', 'NICE EVENING FOR IT.'], hosts: ['farmer'], shy: /sun|moon|window|door|cloud/,
});
WINDOWS.front = [217, 246]; Object.assign(SWARM, {n: 60, near: [250, 80], far: [236, 20]});

/* ---------- what stands still: painted once, on one big sheet ---------- */
const land = paintedSheet(), R = seeded(5);
const ridge = x => HILLS - 6 - noise(x * .012, 3) * 34 - noise(x * .05, 8) * 7;
for (let x = 0; x < SCENE.wide; x++) { const top = ridge(x); for (let y = Math.floor(top); y < SCENE.tall; y++) land.put(x, y, y < 214 ? SAGE : y < FOOTPATH - 6 || y > FOOTPATH + 5 && y < ROADSIDE ? GRASS : y <= FOOTPATH + 5 ? WALK : STREET, y < 214 ? 5.4 - (y - top) * .05 + noise(x * .08, y * .1) * 1.6 : y < ROADSIDE ? 3.4 + noise(x * .2, y * .4) * 2.4 : 3 + noise(x * .4, y) - (Math.abs(y - 318) < 1 && x % 40 < 22 ? -4 : 0)); }
land.bare = land.d.slice();                          // the hills themselves throw no shadows
for (let i = 0; i < 46; i++) { const x = R() * SCENE.wide, y = 214 + R() * 8; if (x > 370 && x < 560) continue; if (R() < .5) conifer(land, x, y, 26 + R() * 34, i); else blob(land, x, y - 6, 12 + R() * 10, 9 + R() * 5, i, LEAF, 3); }
bungalow(land, 255, 1, BUTTER, CLAY, BLUE); blobs(land, [[412, 243, 13, 8], [520, 243, 11, 7, LILAC], [548, 245, 9, 5, TULIP]], 40, 3);
scatter(R, 260, 450, 262, 440, 14, (x, y) => { if (land.is(x, y, GRASS)) land.put(x, y, [DAFF, TULIP, WHITE, LILAC][R() * 4 | 0], 6); });
TREES.push(grow(690, 276, -1.6, 24, 2.8, 6, 21, .6, .1, {leaf: 1}), grow(270, 290, -1.5, 22, 2.8, 6, 9, .56, .2, {bloom: 1, white: .7, pale: 1}));

/* ---------- who is about ---------- */
outWalking({side: 0, at: .55, v: -8, who: [[0, {h: 24, top: K.PLUM, leg: K.DENIM, skin: K.SKINC, hair: K.INK, hat: K.GOLD, lead: 1}, CORGI]]}, {side: 0, at: .2, v: 7, who: [[0, {h: 23, top: K.TEAL, leg: K.TAN, skin: K.SKINA, hair: K.AUBURN, long: 1}]], calls: 1});
ordinary(portrait(82, 36, p => truck(p, 82, TAIL)), portrait(60, 32, p => beetle(p, 58, DAFF)), portrait(72, 32, p => wagon(p, 70, NAVY, true)));
const FARMER = {h: 24, top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.GREY, hat: K.TAN};
onto('lawn', (t, L) => { const x = 566 - L, y = 262 + oy, f = ago('farmer') < 2 ? t * 8 & 3 : 0; place(once(FARMER.waves ||= [], f, () => resident(FARMER, f, ago('farmer') >= 2)), x, y, 1, L); zoneAt('farmer', x, y, 7, 24, 1); });
talks({farmer: ['THE CORN IS IN THE CLOUD NOW.', 'I STILL PREFER MY SEEDS RANDOM.', 'MY TRACTOR WANTS AN UPDATE.']});

/* ---------- one frame, back to front ---------- */
CLOUDS.push({w: 140, h: 34, base: 92, x: 300, v: .6, seed: 5}, {w: 100, h: 26, base: 64, x: 620, v: .9, seed: 23});
const SKY = Uint32Array.from({length: 24}, (_, i) => pack(mix(rgb(0x5f8fc4), rgb(0xffdcb0), i / 23))); fadesAtNight('sky', SKY, midnight);
const EVENING = shader(`uniform sampler2D INKS; uniform float END; void main() { paint(texelFetch(INKS, ivec2(clamp(int(float(P.y) / END * 23. + bay(P.x, P.y) - .5), 0, 23), 0), 0).rgb, 1.); }`);   // a shader of its own: from blue to peach
function paintFar(t, {L, M, midShift}) {
  wash(EVENING, {INKS: liveInks(SKY), END: HILLS + oy}, [0, 0, W, HILLS + oy]);
  nightSky(t, L); const [sx, sy] = SCENE.sun(); if (NIGHT.level < .9) { sheen(sx - L, sy + oy, 60, 50, WARMTH, 9 * (1 - NIGHT.level)); grid(-9, 10, -9, 10, (u, v) => { if (Math.hypot(u, v) < 9.3) put(sx - L + u, sy + oy + v, pack([255, 244, 200])); }); zoneAt('sun', sx - L, sy + oy, 12, 12, 12); }
  drawClouds(t, L); layer(land, midShift, t); lamps(t, M);
}
// everything that stands or moves about there. In what order it is said makes no difference: the engine paints it from the furthest to the nearest
const paintNear = (t, view) => inDepth(() => outside(t, view));
function outside(t, {M, N, midShift}) {
  LIGHTS.forEach(([x0, y0, x1, y1], i) => spotAt('window' + i, M, x0, y0, x1, y1));
  doors(t, M); drawOnto('lawn', t, M); walkers(0, t, M); for (const T of TREES) drawTree(T, midShift, t); passing(t, M); fireflies(t, N);
}

/* ---------- what a click does ---------- */
const DUSK_AND_DAWN = () => { NIGHT.on = !NIGHT.on; NIGHT.at = clock; };
clicks({
  sun: DUSK_AND_DAWN, moon: DUSK_AND_DAWN,
  farmer: speak, person: speak, dog: dearly('WOOF!'), car: lines('HONK!', 'BEEP BEEP!'), door: ({i}) => answer(i),
  cloud: ({n}) => takeTurns(n, ['I AM MOSTLY OTHER PEOPLE\'S COMPUTERS.', 'CHANCE OF RAIN: SAMPLED.']),
});
hintAt('sun', 1, `${TAP} THE SUN. SEE WHAT HAPPENS.`);
CHEERS.push(['farmer', .4]);
