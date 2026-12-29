/* ---------- the scene: all that the engine ever hears about the place it is showing. Fill in what you need with setting({...}); everything has a default ---------- */
const SCENE = {
  // the world, in dots. x runs from left to left + wide, heights are the scene's own, and further away is higher up
  left: 0,
  wide: 640,
  tall: 360,
  horizon: 150,
  water: 0, // water: so many rows of it below the horizon
  // the view. zoom: how many of the screen's own dots make one of ours (narrow: taller than wide, a phone). sit: which x is in the middle at first, how far you can walk (reach), and what is added to every height (oy)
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
  // light. sun: [x, row]. moon: her x. And what the night does besides the usual
  sun: () => [0, 0],
  moon: () => 0,
  mood: () => ({}), // mood(t): tint, a glow in the sky that colours everything; warp, a function that changes every colour
  nightfallen() {}, // the colours have just changed
  drift: null, // [from, how far]: clouds go round once they have come this far. Otherwise as wide as the world
  ground: null, // {top, deep, above, takes}: the rows that houses and trees throw shadows on, how high up something still throws one, and which materials show them
  bend: () => .55, // (y): how far leaves at that height move in the wind
  // the street. pavements: [{y, shade}], the far one first: how high up, and from what height its shadows fall. walk: where walkers begin, and after how far they come round again
  pavements: [],
  walk: null,
  mind: () => '', // mind(t, x, d, ahead): 'wait' or 'hurry', if there is something to look out for
  dress() {}, // (t, x, y): something for everybody's head
  road: null,
  commuter: 'car', // road: {y, from}: where cars drive, and the x where they appear, out of sight on the right. commuter: the name of an ordinary car
  // people and words
  greetings: ['HELLO!'],
  busy: ['NOT NOW.'], // what somebody says who has a gag of their own, while another one is on
  hosts: [],
  shy: /(?!)/, // hosts: who gives the hints, in order of preference. shy: names that don't glint or get mentioned
  mixed: /(?!)/, // whose lines come in any order rather than one after another
  signs: 'h1, nav a', // things on the page that speech bubbles stay clear of
  thinks() {},
  missed() {}, // (name): somebody has just thought out loud. (x, y): a click on nothing at all
};
const setting = (more) => {
  Object.assign(SCENE, more);
};
