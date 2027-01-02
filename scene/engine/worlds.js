/* ---------- other worlds: for a while the same street is in another time, or under snow, and then it comes back ----------
   A scene describes each of them once, and nobody else has to know about it:
     world('twenties', {
       during: JUMP,                    the act that it is for
       begins: 9, ends: 24,             how many seconds into that it starts to spread, and today does again
       from: () => [x, row],            where on the screen it spreads from
       look: 'c = ...;',                what becomes of every colour c (0 to 255) there, as a line of a shader. shimmer: [r, g, b], the colour of the edge as it passes
       instead: {ferry: (t, L) => ...}, what is there in place of something of ours, or null if there is nothing. Whoever draws that one says: inWorld('ferry', t, draw, ...what the other one needs to know)
       adds: {road: (t, L, a) => ...},  what is only there, on which layer (drawOnto). a: how many seconds the act is on
       wears: (x, y) => ...,            something for the head of everybody who walks by
     });
   It spreads from one spot, and so does today when it is over: a wide, ragged ring, and whatever it passes over dissolves from one into the other, dot by dot. Never all at once
   Whatever isn't mentioned is there in every world. What belongs to today, and goes away with it, says so once, where it is drawn: onto('lawn', todays(draw)), or today: true for somebody on foot. Vehicles do anyway. Clicks go to whichever of the two one sees
   A gag belongs to today as well, unless it says worlds: 'twenties', a list, or 'any' (gags.js). And nothing of ours begins by itself over there: onCue, isDue, stroller and surprise all know */
const SWEEP = 4, RING = 110, SPREAD = { dist: null, sheet: null, size: 0, from: '', r: 0, mode: 0 }; // mode: 0 today, 1 the other world spreading, 2 there, 3 today spreading
const WORLDS = {}, SWAPPED = new Set(), JOURNEY = { pretend: null }; // SWAPPED, pretend: only while building (dev.js)
const world = (
  name,
  { during, begins, ends, from, look = '', shimmer = [255, 226, 170], instead = {}, adds = {}, wears = null, ...odd },
) => {
  if (DEV && Object.keys(odd).length) throw new Error(`world: nothing is called '${Object.keys(odd)[0]}'. See engine/worlds.js`);
  const w = WORLDS[name] = { name, during, begins, ends, from, instead, wears, file: FILE };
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
  onto('light', (t) => {
    if (visiting(t)?.world === w && worldNow(t)) wash(LOOK, { DIST: SPREAD.sheet || RANDOM, RING: [SPREAD.r, SPREAD.mode] });
  }, -2);
};
// where are we, or about to be: {world, a: seconds since it began, begins, ends, from}, or nothing
function visiting(t = clock) {
  if (JOURNEY.pretend) return JOURNEY.pretend(t);
  for (const w of Object.values(WORLDS)) {
    if (playing(w.during, t)) return { world: w, a: t - w.during.at, begins: w.begins, ends: w.ends, from: w.from() };
  }
  return null;
}
function worldNow(t) {
  const o = SPREAD, e = visiting(t);
  if (!e) return o.mode = 0;
  const { a, begins, ends, from: [x0, y0] } = e;
  o.mode = a < begins || a > ends + SWEEP ? 0 : a < begins + SWEEP ? 1 : a < ends ? 2 : 3;
  if (!(o.mode & 1)) return o.mode;
  const key = [W, H, levelGround, x0, y0].join(); // once for the whole frame, and not again for every part of it that is drawn a little higher
  if (o.from !== key) {
    o.from = key;
    o.dist = new Float32Array(W * H);
    o.size = 0;
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        o.size = Math.max(o.size, o.dist[i] = Math.hypot(x - x0, y - y0 - levelGround) + noise(x * .035, y * .035) * 70);
      }
    }
    if (o.sheet) forget(o.sheet);
    o.sheet = texture('number', W, H, o.dist);
  }
  o.r = ((a - (o.mode === 1 ? begins : ends)) / SWEEP) ** 1.15 * (o.size + RING);
  return o.mode;
}
// how much of the other world there is at that dot
const farAway = (i) => {
  const k = clamp((SPREAD.r - SPREAD.dist[i]) / RING);
  return SPREAD.mode === 1 ? k : 1 - k;
};
// draws what belongs to today, or to the other world, or, where the ring is passing, some of each. Only what there is more of can be clicked
function bothWorlds(t, today, there) {
  const mode = worldNow(t);
  if (!mode) return today && today();
  if (mode === 2) return there && there();
  const spot = (x, y) => farAway(clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1));
  const share = (side, draw, share) => {
    if (!draw) return;
    const zones = ZONES.length;
    forNow(() => {
      veil = { side, share }; // which dots that is, the card works out for itself (gpu.js)
      draw();
    });
    if (elsewhere(t) !== (side === 2)) ZONES.length = Math.min(ZONES.length, zones);
  };
  share(1, today, (x, y) => 1 - spot(x, y));
  share(2, there, spot);
}
// what is only there today: drawn on the spot, or as a layer for onto
const onlyToday = (t, draw) => bothWorlds(t, draw, null), todays = (draw) => (t, ...at) => onlyToday(t, () => draw(t, ...at));
// something that may look different in another world. draw: how it is today. about: what the other one needs to know
const inWorld = (name, t, draw, ...about) => {
  if (DEV) SWAPPED.add(name);
  const { instead } = visiting(t)?.world || { instead: {} };
  return name in instead ? bothWorlds(t, draw, instead[name] && (() => instead[name](...about))) : draw();
};
const wornThere = (t, x, y) => {
  const { wears } = visiting(t)?.world || {};
  if (wears) bothWorlds(t, null, () => wears(x, y));
};
// for whatever can only be one or the other: are we in another world, more or less?
const elsewhere = (t = clock) => {
  const mode = worldNow(t);
  return mode === 2 || !!mode && SPREAD.r > SPREAD.size / 2 === (mode === 1);
};
// may that gag happen where we are? What is up in the air, or waits for nobody, may anywhere
const belongsHere = ({ worlds = 'today', weather, anytime, minor }, t = clock) =>
  worlds === 'any' || weather || anytime || minor || [worlds].flat().includes(elsewhere(t) ? visiting(t).world.name : 'today');
