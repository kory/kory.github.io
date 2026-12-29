/* A West Seattle sunset, looking over the neighbours' roofs to the Olympic Mountains.
   The skyline is the real one, worked out from elevation data and drawn taller than life. Everything is painted in code, pixel by pixel. */

/* ---------- the place, in the photo's own coordinates (halved), and what the engine needs to know about it (engine/scene.js) ---------- */
const X0 = -56, WORLD = 744, TALL = 448;             // as much street as an ordinary wide screen can show
const SOW = -210, SOWN = 940;                        // seeds were scattered over a longer street once; keeping that span keeps every plant where it grew
const HORIZON = 174, SEA = 36, SPOTS = [[99, 140], [257, 136]];                      // the sky sits a little higher than in the photo, to leave room for bigger mountains
const NARROW = 18;                                  // a slimmer street: everything on our side moves up, and the sky gets the room
// where that is: 0 the far pavement, 1 the road, 2 our pavement, 3 the garden path. Each is drawn at its own moment, so that whatever is nearer covers it; nothing if this is not the moment
const stageOf = y => y < 318 ? 0 : y < 345 ? 1 : y < 373 ? 2 : 3, onStage = (spot, L, stage) => stageOf(spot.y) === stage && onScreen(spot.x - L, 20) ? {x: spot.x - L, y: Math.round(spot.y + oy - (stage < 2 ? NARROW : 0))} : null;
const moonX = () => Math.round(home + W * .055), arrow = document.querySelector('.more svg'); let nudged = '';

setting({
  left: X0, wide: WORLD, tall: TALL, horizon: HORIZON, water: SEA, drift: [SOW, SOWN],
  zoom: (w, h, narrow) => narrow ? Math.round(h / 440) : Math.max(Math.round(h / 372), Math.floor(Math.min(w / 500, h / 284))), least: 320,   // never crop the sky or the garden
  sit: narrow => narrow ? {home: 206, reach: [14, 616], oy: H - 426} : {home: 316, reach: [X0 + 10, X0 + WORLD - 10], oy: H >= 382 ? H - 398 : Math.round((H - 382) * .84) - 16},
  beside: (...how) => livingRoom(...how),
  resized() { placeSun(); paintHills(); },
  shaders: () => [SKYWASH, WATERWASH, MODEL],
  pictures: {sky: '__SKY__', ridge: '__PANO__'},
  loaded({sky, ridge}) { SUNSET.picture = sky.d; PANO = {w: ridge.w, h: ridge.h, d: new Uint8Array(ridge.w * ridge.h).map((_, i) => Math.round(ridge.d[i * 4] / 5))}; },   // ridge values are stored five apart: privacy-minded browsers add a little noise to pixels read back from a canvas
  paint(t, view) { paintFar(t, view); paintNear(t, view); },
  eachFrame() { const nudge = `translateY(${(clock * 1.25 & 1) * 6 - 3}px)`; if (arrow && nudge !== nudged) arrow.style.transform = nudged = nudge; },   // the arrow on the button below
  sun: () => SUN, moon: moonX, mood: t => ({tint: dancing(t) > 0 ? auroraTint(t) : null, warp: playing(dream, t) ? trippy : null}),
  ground: {top: 244, deep: 40, above: 120, takes: kinds(GRASS, WALK, HEDGE, STREET, TULIP, DAFF, BLOOM, LILAC, LEAF)},
  bend: y => y < 262 ? clamp((226 - y) / 80) * 2.4 : .55,   // tall trees lean most at the top
  pavements: [{y: 280, shade: 281, doorShade: 244}, {y: 364, shade: 346}], walk: [SOW - 60, SOWN + 120],
  mind: (...who) => mindTheCar(...who), dress: (t, x, y) => ages(t, null, () => bowler(x, y)),   // hats in the 1920s
  road: {y: 317, from: 700}, commuter: 'car10',
  hosts: ['kory', 'picnic', 'patio1', 'patio0'], shy: /peaks|window|star|door/, signs: 'h1, nav a, .more, .tip',
  mixed: /^(car|firetruck|police|ambulance|cases|garbage|schoolbus|delorean|flag|sail|watertaxi)/,
  thinks(name) { if (name === 'baby') poked.baby = clock; },
  missed(x, y) { if (y < HORIZON + oy - 62) burst(x, y, 1, () => ({vx: rnd(70, 110) * (Math.random() < .5 ? -1 : 1), vy: rnd(24, 40), life: 1.1, star: 1})); },   // empty sky: a shooting star
});
Object.assign(WINDOWS, {dim: t => brownout(t), front: [217, 246]}); SUNSET.rise = 36; Object.assign(SWARM, {near: [346, 62], far: [252 + NARROW, 22]});
