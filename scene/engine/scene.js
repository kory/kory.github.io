/* ---------- the scene: all that the engine ever hears about the place it is showing. Fill in what you need with setting({...}); everything has a default ---------- */
let underway = false; // true from the first frame on. Until then the scene is still being put together
const SCENE = {
  // the world, in dots. x runs from left to left + wide, heights are the scene's own, and further away is higher up
  left: 0,
  wide: 640,
  tall: 360,
  horizon: 150,
  water: 0, // water: so many rows of it below the horizon
  // the view. zoom: how many of the screen's own dots make one of ours (narrow: taller than wide, a phone; sharp: how many dots the screen has to a CSS pixel). Not a whole number? Then the picture is shrunk to fit, which only looks good on a sharp screen. sit: which x is in the middle at first, how far you can walk (reach), and what is added to every height (oy)
  zoom: (w, h) => Math.round(h / SCENE.tall),
  least: 240,
  sit: () => ({ home: SCENE.left + SCENE.wide / 2, reach: [SCENE.left, SCENE.left + SCENE.wide], oy: H - SCENE.tall }),
  parallax: [1.6, 2.6], // how much further than the sky the middle ground and the foreground slide when you look around
  beside() {}, // (side, h, px): what to show next to the view on a very wide screen
  resized() {}, // the size has changed: work out again whatever depends on it
  // pictures to load first: {name: address}. loaded gets them as {name: {w, h, d}}
  pictures: {},
  shaders: () => [], // the scene's own shaders that the first frame needs. All others are built in the background, and left out until they are done
  loaded() {},
  // painting. view: {L, M, N, midShift, nearShift}, the world x of the left edge of the screen, for the sky, the middle ground and the foreground
  paint() {}, // (t, view): everything, on every frame, from back to front
  eachFrame() {}, // anything on the page around the view
  // light. sun, moon: [x, row], where they stand, the moon when it is night. And what the night does besides the usual
  sun: () => [0, 0],
  moon: () => [0, 50],
  // what their light is like. Both have the same knobs; say only what should be different
  // colour: [red, green, blue], 0 to 1. strong: how bright an edge gets. gilt: how much an edge takes on that colour. fronts: how much of the colour gets round to the fronts of things, and lights: how much of the light does. shadows: how dark they are, 0 to 1
  // high: how many degrees it stands above the horizon, if that isn't just where it is painted. Everything else follows from that: how much of it falls on the ground and on slopes, and what is in its way (lights.js)
  // wide, low: how big the sun is, from the middle to its edge, and how many rows it sinks when night falls
  // halo: how wide the glow around it is, in dots. reach: how far to the side it has lost half of its strength
  sunlight: {
    colour: [1, .74, .44],
    strong: 1.1,
    gilt: .45,
    fronts: .16,
    lights: 0,
    reach: 520,
    wide: 12,
    low: 26,
    halo: 110,
    shadows: 1,
  },
  moonlight: {
    colour: [.6, .76, 1],
    strong: .75,
    gilt: .42,
    fronts: 0,
    lights: .1,
    high: 50,
    reach: 520,
    halo: 110,
    shadows: .6,
  },
  mood: () => ({}), // mood(t): warp, a function that changes every colour
  // at night all the lamps of a town together leave a faint glow over everything. gloom(t): how much of that is missing, 0 to 1, when the power is out, say. From which row on: only what is nearer. It is taken away before anything is lit, so the moon and every lamp that still burns are as bright as ever
  gloom: () => 0,
  gloomy: 0,
  defaultPower: null, // what a lamp runs on that doesn't say anything else: one of the scene's own sources (fixtures.js)
  // the weather (weather.js). raining(t): is it? 2 is a downpour, and then what is made of floods (a street, say) is under water before long. smooth: the materials that shine when they are wet, by number. haze: how many metres away things begin to fade in the rain, and where only shadows are left of them
  raining: () => false,
  leaks: () => 0, // (t): is the street under water without any rain? How far, 0 to 1: a burst pipe, say
  murky: () => 0, // (t): how dirty the water on the street is. 0 is rain, 1 is a sewer
  windy: () => WEATHER.rain * (1 + WEATHER.storm * .5), // (t): how hard the wind blows. 0 is a breeze, 1 a gale, and 1.5 a storm: that is what comes with a flood
  smooth: [],
  floods: [],
  haze: [150, 1500],
  lost: /(?!)/, // whatever is behind the fog altogether, by name: nobody can click what they can't see
  gap: () => null, // [x, row, how wide]: a hole in the clouds while it rains, where the sky shows through. It opens up as the rain goes
  drift: null, // [from, how far]: clouds go round once they have come this far. Otherwise as wide as the world
  ground: null, // {top, deep, takes, near}: the open ground that the sun warms by day: from which row, how many rows, and which materials. Shadows need none of it
  bend: () => .55, // (y): how far leaves at that height move in the wind
  // the street. pavements: [{y, shade}], the far one first: how high up, and from what height its shadows fall. walk: where walkers begin, and after how far they come round again
  pavements: [],
  walk: null,
  // where people on foot can go, and how they are drawn (afoot.js). Rows here are those on our side of the street. If the far side is drawn higher up than it lies, row and up say by how much
  walkable: {
    area: [0, 0, 8, 8], // [x0, y0, x1, y1]: where they can go at all
    toll: () => 1, // toll(x, y): how much they like it there, 1 as a rule, less on a pavement, more on the road, but never less than .6
    sheets: () => [], // the painted sheets they have to walk round things on: [[sheet, how many rows to add], ...]
    solid: () => [], // what stands in the way and can't be found there, as [x0, y0, x1, y1] on the ground
    row: (y) => y - oy, // from a row of the screen to one of these
    floors: [], // from the back to the front, [{layer, to, up}]: down to which row somebody is drawn together with that layer (drawOnto), and how much higher that part of the picture is drawn. Without any, nobody is drawn
    slide: () => 0, // slide(y): 0 if it moves like the middle ground there, 1 like the foreground
    zones: null, // in which zones (below) a gag makes the leaves in front of it thin out
  },
  mind: () => '', // mind(t, x, d, ahead, y): 'wait' or 'hurry', if there is something of the scene's own to look out for, a driveway say. Asked by heeds (afoot.js)
  dress() {}, // (t, x, y): something for everybody's head
  carry() {}, // carry({p, o, x, y, d, t}): what somebody who is out for a walk has in their hand. p: how they are drawn (p.hand), o: what they look like, d: which way
  road: null,
  commuter: 'car', // road: {y, from, nearer}: where cars drive, how much closer the other lane is, and the x where they appear, out of sight on the right. commuter: the name of an ordinary car
  // names for the parts of the world that a gag can take up (where, in gags.js): [left, far, right, near], see stage.js. The engine itself only knows 'road'. homes: in which of them the houses stand (plotOf, doors.js). atOnce: how many gags may go on at the same time, wherever they are, or nobody can follow
  zones: { road: [-1e4, 300, 1e4, 340] },
  homes: null,
  strollers: Infinity, // how many of those who are out for a walk may be out at once, on either side of the street (passers.js)
  atOnce: 3,
  // people and words
  greetings: ['HELLO!'],
  hello: ['ON IT!'], // what somebody says who has just been clicked into a gag that takes a while to begin
  soaked: ['NOT IN THIS RAIN.'], // what they say when it is too wet for what they do (dry, gags.js)
  book: '', // what the book of gags is kept under in the browser. Nothing: it is forgotten when the page is closed
  turning: ['ONE MOMENT. WRONG WAY.'], // what a vehicle says that has to turn round first
  cannot: ['NO ROOM FOR THAT JUST NOW.'], // what somebody says whose gag can't start from where they are (start gave false)
  busy: ['NOT NOW.'], // what somebody says who has a gag of their own, while another one is on
  opens: null, // [who, what]: the very first thing that somebody says on every visit, whatever they are asked
  hosts: [],
  shy: /(?!)/, // hosts: who gives the hints, in order of preference. shy: names that don't glint or get mentioned
  mixed: /(?!)/, // whose lines come in any order rather than one after another
  signs: 'h1, nav a', // things on the page that speech bubbles stay clear of
  thinks() {},
  missed() {}, // (name): somebody has just thought out loud. (x, y): a click on nothing at all; true if something came of it all the same
};
// whatever is a group of settings is filled in one by one, so you need to say only what is different. A word it doesn't know is a mistake, and while building it says so
// what a road and its like may consist of, because there is none until a scene says so. A file of the kit adds its own group: const SWARM = SCENE.swarm = {...}
const WORDSIN = {
  road: { y: 0, from: 0, nearer: 0, kerb: { y: 0, gaps: 0 } },
  sunlight: { high: 0 },
  pavements: [{ y: 0, shade: 0, doorShade: 0 }],
  walkable: { floors: [{ layer: '', to: 0, up: 0 }] },
};
const isGroup = (v) => v?.constructor === Object;
// the first word in there that nobody knows, or nothing
const misspelled = (value, known, shape) => {
  if (Array.isArray(shape)) {
    return Array.isArray(value) ? value.map((v) => misspelled(v, null, shape[0])).find(Boolean) : undefined;
  }
  if (!isGroup(value) || !isGroup(known) && !isGroup(shape)) return;
  for (const [k, v] of Object.entries(value)) {
    if (!(k in (known || {})) && !(k in (shape || {}))) return k;
    const inside = shape?.[k] && misspelled(v, null, shape[k]);
    if (inside) return inside;
  }
};
const setting = (more) => {
  for (const [name, value] of Object.entries(more)) {
    const was = SCENE[name];
    if (DEV) {
      const unknown = !(name in SCENE) ? name : !['pictures', 'zones'].includes(name) && misspelled(value, was, WORDSIN[name]);
      if (unknown) throw new Error(`setting: nothing is called '${unknown}'. See engine/scene.js`);
    }
    SCENE[name] = isGroup(was) && isGroup(value) ? Object.assign(was, value) : value;
  }
};
