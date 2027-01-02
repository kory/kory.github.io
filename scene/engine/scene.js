/* ---------- the settings of a scene. The engine learns about a place only from here. Change them with setting({...}). Every field has a default, and docs/reference/scene-settings.md lists them all ---------- */
let underway = false; // True from the first frame on. Before that, the scene is still being set up.
const SCENE = {
  // The size of the world in dots. x runs from left to left + wide. Rows are counted from the top of the scene.
  left: 0,
  wide: 640,
  tall: 360,
  horizon: 150,
  water: 0, // The number of rows of water below the horizon.
  // The view. zoom: how many pixels make up one dot. narrow: the window is taller than it is wide. sharp: the pixels for each CSS pixel. If the result isn't a whole number, the picture is scaled down, which only looks good on a sharp screen. sit: the x in the middle at first (home), how far visitors can move (reach), and the number added to every row (oy).
  zoom: (w, h) => Math.round(h / SCENE.tall),
  least: 240,
  sit: () => ({
    home: SCENE.left + SCENE.wide / 2,
    reach: [SCENE.left, SCENE.left + SCENE.wide],
    oy: H - SCENE.tall,
  }),
  parallax: [1.6, 2.6], // How much faster the middle ground and the foreground move than the sky.
  beside() {}, // (side, h, px): what to show next to the view on a very wide screen.
  resized() {}, // The window has changed its size. Recalculate anything that depends on it.
  // Pictures to load first, as {name: address}. loaded receives them as {name: {w, h, d}}.
  pictures: {},
  shaders: () => [], // The scene's own shaders that the first frame needs. All others are compiled in the background and are missing until they are ready.
  loaded() {},
  // Painting. view: {L, M, N, midShift, nearShift}. L, M and N are the left edge of the screen in the world, for the sky, the middle ground and the foreground.
  paint() {}, // (t, view): paints one complete frame.
  eachFrame() {}, // Updates anything on the page outside the canvas.
  // Light. sun, moon: their positions as [x, row]. The moon is only visible at night.
  sun: () => [0, 0],
  moon: () => [0, 50],
  // The properties of their light. Both have the same fields. Only give those that should differ.
  // colour: [red, green, blue], 0 to 1. strong: the brightness of lit edges. gilt: how much of the colour the edges take on. fronts, lights: how much colour and light reach surfaces that face us. shadows: their darkness, 0 to 1.
  // high: the angle above the horizon in degrees, if it differs from the painted position. The light on the ground and on slopes follows from it (lights.js).
  // wide, low: the radius of the sun, and how many rows it sinks at nightfall.
  // halo: the width of the glow in dots. reach: the distance to the side at which the light has lost half its strength.
  sunlight: {
    colour: [1, 0.74, 0.44],
    strong: 1.1,
    gilt: 0.45,
    fronts: 0.16,
    lights: 0,
    reach: 520,
    wide: 12,
    low: 26,
    halo: 110,
    shadows: 1,
  },
  moonlight: {
    colour: [0.6, 0.76, 1],
    strong: 0.75,
    gilt: 0.42,
    fronts: 0,
    lights: 0.1,
    high: 50,
    reach: 520,
    halo: 110,
    shadows: 0.6,
  },
  mood: () => ({}), // mood(t): returns warp, a function that changes every colour.
  // At night, the lamps of a town create a faint glow everywhere. gloom(t): how much of it is missing, 0 to 1, for example during a power failure. gloomy: the row below which this applies. It is subtracted before anything is lit, so the moon and working lamps keep their brightness.
  gloom: () => 0,
  gloomy: 0,
  defaultPower: null, // The power source of every lamp that doesn't name one (fixtures.js).
  // The weather (weather.js). raining(t): 1 for rain, 2 for a downpour that soon floods the materials in floods. smooth: the materials that shine when wet. haze: the distances in metres where things begin to fade in the rain, and where only silhouettes are left.
  raining: () => false,
  leaks: () => 0, // (t): how far the street is flooded without rain, 0 to 1, for example by a burst pipe.
  murky: () => 0, // (t): how dirty the water on the street is, from 0 for rain to 1 for a sewer.
  windy: () => WEATHER.rain * (1 + WEATHER.storm * 0.5), // (t): the strength of the wind. 0 is a breeze, 1 a gale, and 1.5 a storm, which comes with a flood.
  smooth: [],
  floods: [],
  haze: [150, 1500],
  lost: /(?!)/, // The names of things that are completely hidden by fog, so that nobody can click them.
  gap: () => null, // [x, row, width]: a hole in the rain clouds where the sky shows through. It grows as the rain ends.
  drift: null, // [from, distance]: clouds start again after this distance. By default it is the width of the world.
  ground: null, // {top, deep, takes, near}: the open ground that the sun warms by day: the first row, the number of rows, and the materials. Shadows don't need it.
  bend: () => 0.55, // (y): how far leaves at this height move in the wind.
  // The street. pavements: [{y, shade}], the far one first. y is the row, and shade is the height from which its shadows fall. walk: where walkers begin, and the distance after which they start again.
  pavements: [],
  walk: null,
  // Where people can walk, and how they are drawn (afoot.js). Rows are those of our side of the street. If the far side is drawn higher up than it lies, row and up correct for it.
  walkable: {
    area: [0, 0, 8, 8], // [x0, y0, x1, y1]: the area that people can reach.
    toll: () => 1, // toll(x, y): the cost of walking there. It is normally 1, less on a pavement, more on the road, and never below .6.
    sheets: () => [], // The painted sheets whose objects people walk around: [[sheet, rows to add], ...].
    solid: () => [], // Other obstacles, as [x0, y0, x1, y1] on the ground.
    row: (y) => y - oy, // Converts a row of the screen to a row on the ground.
    floors: [], // From back to front, [{layer, to, up}]: people down to the row `to` are drawn with this layer (drawOnto), and up is how much higher that part is drawn. Without this, nobody is drawn.
    slide: () => 0, // slide(y): 0 where the ground moves like the middle ground, 1 where it moves like the foreground.
    zones: null, // The zones in which a gag makes the leaves in front of it thinner.
  },
  mind: () => '', // mind(t, x, d, ahead, y): returns 'wait' or 'hurry' for something special in this scene, such as a driveway. Called by heeds (afoot.js).
  carry() {}, // carry({p, o, x, y, d, t}): draws what somebody out for a walk has in their hand. p: their drawing (p.hand is the position). o: their description. d: the direction.
  road: null,
  commuter: 'car', // road: {y, from, nearer}: the row of the road, the x where vehicles appear outside the picture on the right, and how much closer the second lane is. commuter: the name of an ordinary car.
  // Names for zones that a gag can occupy, as [left, far, right, near] (stage.js). The engine only knows 'road'. homes: the zone in which the houses stand (plotOf, doors.js). atOnce: the largest number of gags at the same time.
  zones: { road: [-1e4, 300, 1e4, 340] },
  homes: null,
  strollers: Infinity, // The largest number of people out for a walk on each side of the street (passers.js).
  atOnce: 3,
  // People and speech.
  greetings: ['HELLO!'],
  hello: ['ON IT!'], // The answer of somebody whose gag takes a while to begin.
  soaked: ['NOT IN THIS RAIN.'], // The answer if it is too wet for a gag (dry, gags.js).
  book: '', // The name under which the browser stores the book of gags. Without a name, the book is lost when the page is closed.
  turning: ['ONE MOMENT. WRONG WAY.'], // The answer of a vehicle that has to turn round first.
  cannot: ['NO ROOM FOR THAT JUST NOW.'], // The answer if a gag can't start from its current position (start returned false).
  busy: ['NOT NOW.'], // The answer of somebody whose gag has to wait.
  opens: null, // [who, what]: the first thing that this person says on every visit, whatever was clicked.
  hosts: [],
  shy: /(?!)/, // hosts: who gives hints, in order of preference. shy: names that never glint and are never mentioned.
  mixed: /(?!)/, // The people and things whose lines come in random order.
  signs: 'h1, nav a', // The elements of the page that speech bubbles keep clear of.
  thinks() {},
  missed() {}, // thinks(name): somebody has just thought aloud. missed(x, y): a click hit nothing. Return true if something happens anyway.
};
// Groups of settings are merged field by field, so a scene only lists what differs. In the --dev build, an unknown field is an error.
// The fields of groups that have no default. A file of the kit can add a group of its own: const SWARM = SCENE.swarm = {...}.
const WORDSIN = {
  road: { y: 0, from: 0, nearer: 0, kerb: { y: 0, gaps: 0 } },
  sunlight: { high: 0 },
  pavements: [{ y: 0, shade: 0, doorShade: 0 }],
  walkable: { floors: [{ layer: '', to: 0, up: 0 }] },
};
const isGroup = (v) => v?.constructor === Object;
// Returns the first unknown field, or nothing.
const misspelled = (value, known, shape) => {
  if (Array.isArray(shape)) {
    return Array.isArray(value)
      ? value.map((v) => misspelled(v, null, shape[0])).find(Boolean)
      : undefined;
  }
  if (!isGroup(value) || (!isGroup(known) && !isGroup(shape))) return;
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
      const unknown = !(name in SCENE)
        ? name
        : !['pictures', 'zones'].includes(name) && misspelled(value, was, WORDSIN[name]);
      if (unknown)
        throw new Error(
          `setting: nothing is called '${unknown}'. See docs/reference/scene-settings.md`,
        );
    }
    SCENE[name] = isGroup(was) && isGroup(value) ? Object.assign(was, value) : value;
  }
};
