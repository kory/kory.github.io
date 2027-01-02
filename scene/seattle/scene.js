/* A West Seattle sunset, looking over the neighbours' roofs to the Olympic Mountains.
   The skyline is the real one, worked out from elevation data and drawn taller than life. Everything is painted in code, pixel by pixel. */

/* ---------- the place, in the photo's own coordinates (halved), and what the engine needs to know about it (engine/scene.js) ---------- */
const X0 = -56, WORLD = 744, TALL = 448;             // as much street as an ordinary wide screen can show
const SOW = -210, SOWN = 940;                        // seeds were scattered over a longer street once; keeping that span keeps every plant where it grew
const HORIZON = 168, RANGEFOOT = 174, SEA = 42, SUNSPOT = [99, 140], FITS = 338;                      // the sky sits a little higher than in the photo, to leave room for bigger mountains. HORIZON: where the water begins. RANGEFOOT: where the mountains would end, if there were no water in front of them. FITS: how many rows of dots it takes to show both the sky and the garden
const NARROW = 18;                                  // a slimmer street: everything on our side moves up, and the sky gets the room
// where that is: 0 the far pavement, 1 the road, 2 our pavement, 3 the garden path. Whoever comes closer is drawn bigger
const stageOf = y => y < 318 ? 0 : y < 345 ? 1 : y < 373 ? 2 : 3;
// whoever is drawn for our garden (a grown-up is 35 dots tall there) looks smaller the further away they go: the same person, as tall as people are at that row
const TALLNESS = [21, 25, 30, 35], sizedAt = (o, y) => { const at = stageOf(y); return at === 3 ? o : once(o.sizes ||= {}, at, () => ({...o, h: Math.round(o.h * TALLNESS[at] / TALLNESS[3]), poses: null, sizes: null, seen: null})); };
// the hedges along our garden, left and right of the path: they are painted as part of the ground. Everything else that stands around, the engine finds by itself
const HEDGEROWS = [[X0, 376, 443, 389], [489, 373, X0 + WORLD, 392]];
// who and what is at the far kerb, from left to right, besides the fish: the fire hydrant, the lemonade
const HYDRANTAT = 378, LEMONS = 462;
const moonX = () => Math.round(home + W * .055), arrow = document.querySelector('.more svg'); let nudged = '';

// some things only happen at one time of day. Whoever clicks them at another is told so
const TIME = times({DAY: {now: () => !NIGHT.on, picture: SUNLET, says: 'TRY ME BY DAY.'}, NIGHT: {now: () => NIGHT.on && NIGHT.level > .6, picture: MOONLET, says: 'TRY ME AT NIGHT.'}});
// what lamps run on around here, and how much of it is out. null: that never fails
const POWER = sources({GRID: t => powerless(t), BATTERY: null, FLAME: null, ENGINE: null});
setting({
  left: X0, wide: WORLD, tall: TALL, horizon: HORIZON, water: SEA, drift: [SOW, SOWN],
  zoom(w, h, narrow, sharp) {
    if (narrow) return Math.round(h / 440); const whole = Math.max(1, Math.floor(h / FITS));
    return sharp < 1.5 ? Math.max(Math.round(h / 372), Math.floor(Math.min(w / 500, h / 304))) : h / whole < FITS + 20 ? whole : h / (FITS + 3);   // whole dots if they fit, or else exactly as big as it takes: the same picture in every window
  }, least: 304,
  sit: narrow => narrow ? {home: 206, reach: [X0 + 10, X0 + WORLD - 10], oy: H - 426} : {home: 316, reach: [X0 + 10, X0 + WORLD - 10], oy: Math.max(H - 398, Math.round((H - 382) * .84) - 24, -70)},   // -70: from there on a low window loses a little of the garden rather than more sky, or the mountains would come up to the moon and the sun under the title
  beside: (...how) => livingRoom(...how),
  resized() { placeSun(); paintHills(); },
  shaders: () => [SKYWASH, WATERWASH, MODEL],
  pictures: {sky: '__SKY__', ridge: '__PANO__', far: '__AFAR__'},
  loaded({sky, ridge, far}) { SUNSET.picture = sky.d; PANO = raised({w: ridge.w, h: ridge.h, d: new Uint8Array(ridge.w * ridge.h).map((_, i) => Math.round(ridge.d[i * 4] / 5)), far: new Uint8Array(far.w * far.h).map((_, i) => Math.round(far.d[i * 4] / 5))}); },   // ridge values are stored five apart: privacy-minded browsers add a little noise to pixels read back from a canvas
  paint(t, view) { paintFar(t, view); paintNear(t, view); },
  eachFrame() { const nudge = `translateY(${(clock * 1.25 & 1) * 6 - 3}px)`; if (arrow && nudge !== nudged) arrow.style.transform = nudged = nudge; },   // the arrow on the button below
  sunlight: {colour: [1, .56, .22], strong: 1.5, gilt: .55, fronts: .16, halo: 115},          // more red: more like a fire. gilt: how golden every edge gets
  defaultPower: POWER.GRID,
  raining: t => raining(t), leaks: t => burstPipe(t), gloom: t => powerless(t) * .5, gloomy: HORIZON + 24, murky: t => +(GUSHER.kind === 'sewer' && !raining(t)), smooth: [STREET, WALK], floods: [STREET], haze: [190, 1150], lost: /^(sun|moon|star|peaks|cloud)\d*$/, gap: () => sunBreak(),      // fog up to the second row of houses. Of the ships only shadows are left
  sun: () => SUN, moon: () => [moonX(), (W > H ? 52 : 118) - oy], mood: t => ({warp: playing(dream, t) ? trippy : null}),
  ground: {top: 244, deep: 40, near: 372, takes: kinds(GRASS, WALK, HEDGE, STREET, TULIP, DAFF, BLOOM, LILAC, LEAF)},
  bend: y => y < 262 ? clamp((226 - y) / 80, 0, 1.25) * 2.4 : .55,   // tall trees lean most at the top
  pavements: [{y: 280, shade: 281, doorShade: 244}, {y: 364, shade: 346}], walk: [SOW - 60, SOWN + 120],
  strollers: 3,   // on either side of the street. The others wait for their turn
  // on foot. Both sides of the street are measured as on ours, so the other one is NARROW further up in the picture
  walkable: {
    zones: ['lawn', 'farwalk', 'road', 'nearwalk', 'garden'],              // a gag in one of these is down here, among the trees
    area: [X0, 262, X0 + WORLD, 480], slide: y => smooth(345, 372, y),
    toll: (x, y) => y > 389 && y < 405 && Math.abs(x - 410) < 24 ? 14 : y < 290 && madeOf(mid.at(x, y - NARROW)) === HEDGE ? 20 : y < 274 ? DOORS.some(d => Math.abs(x - d.x - 4) < 8) ? 1 : 5 : Math.abs(y - 299) < 5 || y > 355 && y < 372 ? .7 : y > 322 && y < 346 ? 1.8 : 1,   // in front of the bird bath, not behind it; round the shrubs; straight out of the door; the sidewalks; the road
    sheets: () => [[mid, NARROW], [near, 0]], row: y => y - oy + NARROW,   // from a row of the screen to a row as on our side
    solid: () => [...farKerb().map(c => [c.x, 311, c.x + c.w, 322]), ...PARKED.map(c => [c.x, c.y - 12, c.x + c.w, c.y + 1]), ...TREES.map(({x, y}) => [x - 3, y - 3 + (y < 318 ? NARROW : 0), x + 3, y + 1 + (y < 318 ? NARROW : 0)]), ...HEDGEROWS],
    floors: [{layer: 'lawn', to: 297, up: NARROW}, {layer: 'farPavement', to: 312.5, up: NARROW}, {layer: 'verge', to: 322.5, up: NARROW},   // behind the lemonade and the fish, and in front of them
      {layer: 'gutter', to: 335.5, up: NARROW}, {layer: 'road', to: 345, up: NARROW},
      {layer: 'kerb', to: 361}, {layer: 'pavement', to: 374}, {layer: 'path', to: 391}, {layer: 'hands', to: 999}],
  },
  mind: (...who) => mindTheCar(...who), carry: who => holdsCoffee(who), dress: (t, x, y) => ages(t, null, () => bowler(x, y)),   // hats in the 1920s
  // from the furthest to the nearest. Each goes all the way from left to right. lawn: the houses across the street, and what is in front of them. garden: ours. ground: everything below the sky
  zones: {sky: [-1e4, 0, 1e4, HORIZON], water: [-1e4, HORIZON, 1e4, 210], growhouse: [-1e4, 210, 1e4, 236], lawn: [-1e4, 236, 1e4, 290], farwalk: [-1e4, 290, 1e4, 312], road: [-1e4, 312, 1e4, 345], nearwalk: [-1e4, 345, 1e4, 374], garden: [-1e4, 374, 1e4, 999], ground: [-1e4, HORIZON, 1e4, 999]}, homes: 'lawn',
  road: {y: 317, from: 700, nearer: 3, kerb: {y: 304, gaps: long => gapsFor(long)}}, commuter: 'car10',
  book: 'seattle gags',
  turning: ['WRONG WAY! HANG ON.', 'MISSED IT! TURNING AROUND.', 'U-TURN! NOBODY SAW THAT.', 'RECALCULATING. HANG ON.'],
  cannot: ['NO ROOM FOR THAT JUST NOW. TRY ME AGAIN IN A BIT.', 'I CANNOT DO IT FROM HERE. CATCH ME NEXT TIME.'],
  soaked: ['NOT IN THIS WEATHER.', 'HAVE YOU LOOKED UP?', 'RAIN CHECK. LITERALLY.', 'COME BACK WHEN IT HAS CONVERGED TO DRY.'],
  opens: ['kory', 'KORY? OF COURSE I KNOW HIM. HE\'S ME.'],
  hosts: ['kory', 'picnic', 'patio1', 'patio0'], shy: /peaks|greysky|window|star|door/, signs: 'h1, nav a, .more, .tip, .fold, .tally',
  mixed: /^(car|firetruck|police|ambulance|cases|garbage|schoolbus|delorean|yardtruck|boxtruck|blocked|activist|flag|sail|watertaxi|uber|lyft|eats|dinners|rides|rows|mail|drops|bimmer|bald|egos|waldo)/,
  thinks(name) { if (name === 'baby') poked.baby = clock; },
  missed(x, y) { if (y === undefined || y >= HORIZON + oy - 62 || raining(clock)) return false; SHOOTING.at = clock; burst(x, y, 1, () => ({vx: rnd(70, 110) * (Math.random() < .5 ? -1 : 1), vy: rnd(24, 40), life: 1.1, star: 1})); return true; },   // empty sky: a shooting star
});
setting({windows: {front: [217, 246], nobody: l => l === CLIPWINDOW || potted(l) || l === CALLOUT.pane || CALLOUT.kind && l[0] === CALLOUT.pane?.[0] || (playing(RAGER) || TEEN.out) && atTheParty(l) || playing(BROKEN) && l === LIGHTS[BROKEN.pane]}, sunset: {rise: 36}, flight: {water: {row: () => HORIZON + oy, free: x => freeWater(x)}}, swarm: {near: [346, 62], far: [252 + NARROW, 22]}});
