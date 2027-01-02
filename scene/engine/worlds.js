/* ---------- worlds: for a while the same street is in another time or season, and then it returns ----------
   world(name, options) defines one. docs/reference/worlds-and-effects.md describes the options, and docs/how-to/create-a-world.md shows how to make one.
   The change starts at one spot and spreads as a wide, ragged ring. Everything that the ring passes dissolves dot by dot into its other version. The present returns in the same way.
   Things that no world mentions stay visible in all of them. Things that belong to the present are marked once, where they are drawn: with todays, onlyToday or inWorld, or with today: true for people in afoot. Vehicles need no mark. Clicks go to whichever version is visible.
   Gags belong to the present unless they have the option worlds. onCue, isDue, stroller and surprise start nothing while another world is visible ---------- */
const SWEEP = 4,
  RING = 110,
  SPREAD = { dist: null, sheet: null, size: 0, from: '', r: 0, mode: 0 }; // mode: 0 the present, 1 the other world is spreading, 2 the other world, 3 the present is returning.
const WORLDS = {},
  SWAPPED = new Set(),
  JOURNEY = { pretend: null }; // SWAPPED and pretend are only used in the --dev build (dev.js).
const world = (
  name,
  {
    during,
    begins,
    ends,
    from,
    look = '',
    shimmer = [255, 226, 170],
    instead = {},
    adds = {},
    wears = null,
    ...odd
  },
) => {
  if (DEV && Object.keys(odd).length) {
    throw new Error(
      `world: nothing is called '${Object.keys(odd)[0]}'. See docs/reference/worlds-and-effects.md`,
    );
  }
  const w = (WORLDS[name] = { name, during, begins, ends, from, instead, wears, file: FILE });
  for (const [where, draw] of Object.entries(adds)) {
    onto(where, (t, ...at) => {
      const v = visiting(t);
      if (v?.world === w) bothWorlds(t, null, () => draw(t, ...at, v.a));
    });
  }
  if (!look) return;
  const LOOK = shader(`uniform sampler2D PICTURE, DIST; uniform vec2 RING;
void main() {
  float e = 1.; if (RING.y != 2.) { e = clamp((RING.x - texelFetch(DIST, P, 0).r) / ${RING}., 0., 1.); if (RING.y != 1.) e = 1. - e; } if (e <= 0.) discard;
  vec3 c = texelFetch(PICTURE, P, 0).rgb * 255., was = c; ${look}
  c = mix(was, c, e); if (e < 1.) c = mix(c, vec3(${shimmer}), e * (1. - e) * .9);
  retouch(c / 255.);
}`);
  onto(
    'light',
    (t) => {
      if (visiting(t)?.world === w && worldNow(t))
        wash(LOOK, { DIST: SPREAD.sheet || RANDOM, RING: [SPREAD.r, SPREAD.mode] });
    },
    -2,
  );
};
// The current visit to another world, or null: {world, a: seconds since it began, begins, ends, from}.
function visiting(t = clock) {
  if (JOURNEY.pretend) return JOURNEY.pretend(t);
  for (const w of Object.values(WORLDS)) {
    if (playing(w.during, t))
      return { world: w, a: t - w.during.at, begins: w.begins, ends: w.ends, from: w.from() };
  }
  return null;
}
function worldNow(t) {
  const o = SPREAD,
    e = visiting(t);
  if (!e) return (o.mode = 0);
  const {
    a,
    begins,
    ends,
    from: [x0, y0],
  } = e;
  o.mode = a < begins || a > ends + SWEEP ? 0 : a < begins + SWEEP ? 1 : a < ends ? 2 : 3;
  if (!(o.mode & 1)) return o.mode;
  const key = [W, H, levelGround, x0, y0].join(); // Calculated once for the whole frame, even if parts of it are drawn higher up.
  if (o.from !== key) {
    o.from = key;
    o.dist = new Float32Array(W * H);
    o.size = 0;
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        o.size = Math.max(
          o.size,
          (o.dist[i] = Math.hypot(x - x0, y - y0 - levelGround) + noise(x * 0.035, y * 0.035) * 70),
        );
      }
    }
    if (o.sheet) forget(o.sheet);
    o.sheet = texture('number', W, H, o.dist);
  }
  o.r = ((a - (o.mode === 1 ? begins : ends)) / SWEEP) ** 1.15 * (o.size + RING);
  return o.mode;
}
// How much of the other world there is at this dot.
const farAway = (i) => {
  const k = clamp((SPREAD.r - SPREAD.dist[i]) / RING);
  return SPREAD.mode === 1 ? k : 1 - k;
};
// Draws the present version, the other one, or a part of each while the ring is passing. Only the version that is mostly visible can be clicked.
function bothWorlds(t, today, there) {
  const mode = worldNow(t);
  if (!mode) return today && today();
  if (mode === 2) return there && there();
  const spot = (x, y) =>
    farAway(clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1));
  const share = (side, draw, share) => {
    if (!draw) return;
    const zones = ZONES.length;
    forNow(() => {
      veil = { side, share }; // The graphics card works out which dots these are (gpu.js).
      draw();
    });
    if (elsewhere(t) !== (side === 2)) ZONES.length = Math.min(ZONES.length, zones);
  };
  share(1, today, (x, y) => 1 - spot(x, y));
  share(2, there, spot);
}
// For things that only exist in the present. onlyToday draws immediately, and todays wraps a function for onto.
const onlyToday = (t, draw) => bothWorlds(t, draw, null),
  todays =
    (draw) =>
    (t, ...at) =>
      onlyToday(t, () => draw(t, ...at));
// Something that may look different in another world. draw: the present version. about: what the other version needs to know.
const inWorld = (name, t, draw, ...about) => {
  if (DEV) SWAPPED.add(name);
  const { instead } = visiting(t)?.world || { instead: {} };
  return name in instead
    ? bothWorlds(t, draw, instead[name] && (() => instead[name](...about)))
    : draw();
};
const wornThere = (t, x, y) => {
  const { wears } = visiting(t)?.world || {};
  if (wears) bothWorlds(t, null, () => wears(x, y));
};
// Whether the scene is mostly in another world, for things that can't be in between.
const elsewhere = (t = clock) => {
  const mode = worldNow(t);
  return mode === 2 || (!!mode && SPREAD.r > SPREAD.size / 2 === (mode === 1));
};
// Whether a gag can happen in the current world. Weather, minor gags and gags with anytime can happen anywhere.
const belongsHere = ({ worlds = 'today', weather, anytime, minor }, t = clock) =>
  worlds === 'any' ||
  weather ||
  anytime ||
  minor ||
  [worlds].flat().includes(elsewhere(t) ? visiting(t).world.name : 'today');
