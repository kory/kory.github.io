/* ---------- can you see it? What happens on the road happens behind trees and parked cars. So whatever stops there stops where it is open, and where leaves are in the way they thin out for a while ---------- */
// notice(x0, x1, top, foot): something worth seeing is there just now, from this column of the screen to that one, down from the row top, standing on the row foot.
// Vehicles and people (place, shadows.js) say so by themselves, but only while a gag is running (staged, stage.js). At any other time a tree is a tree, and whoever is behind it is behind it
const NOTICED = [], CELL = 4, THINNEST = .985; // CELL: how many dots the map below is coarse. THINNEST: how many of the leaves go, at the most
const notice = (x0, x1, top, foot) => {
  if (x1 > 0 && x0 < W) NOTICED.push([x0, x1, top, foot]);
};
// the same for a whole drawing, as large as it turns out to be: notice it while it is being drawn. foot: the row it stands on
const noticed = (foot, draw) => {
  const it = measured(draw);
  if (it) notice(it[0], it[2], it[1], foot);
};
// and whoever has just been clicked: the leaves in front of them go as well, whether there is a gag in it or not
const LOOKSAT = 4, LOOKED = { name: '', at: -99 };
function lookAtIt(t) { // once a frame, when it is known where everybody is
  if (t - LOOKED.at > LOOKSAT) return;
  const z = zoneOf(LOOKED.name);
  if (z && !z.inks && z.x1 - z.x0 < 220 && z.y1 > SCENE.horizon + oy) notice(z.x0, z.x1, z.y0, z.y1);
}
// a coarse map of the street: how thin the leaves are in every spot (open), and how far away that is which they make way for (foot): a tree that stands further away than that isn't in the way. In the world, so that it stays put when the view slides
const VIEW = { from: 0, cols: 0, rows: 0, sheet: null, last: 0, busy: false, at: 0 };
function makeWay(t) { // once a frame, from what the last one saw
  const M = Math.round(lookingAt().M), v = VIEW, dt = clamp(t - v.last, 0, .1), tall = Math.ceil(H / CELL) + 1;
  v.last = t;
  if (v.rows !== tall) {
    if (v.sheet) MADE.splice(MADE.indexOf(v.sheet), 1);
    const cols = Math.ceil((SCENE.wide + 400) / CELL), all = () => new Float32Array(cols * tall);
    Object.assign(v, { from: SCENE.left - 200, cols, rows: tall, open: all(), goal: all(), foot: all() });
    v.sheet = texture('colour', cols, tall, new Uint8Array(cols * tall * 4));
  }
  v.at = M - v.from;
  if (!NOTICED.length && !v.busy) return;
  const { open, goal, foot, cols, rows, sheet } = v;
  goal.fill(0);
  // round holes, wide enough to see somebody coming, and most of all open over their heads. They fade into the leaves around them
  for (const [x0, x1, top, row] of NOTICED) {
    const x = (x0 + x1) / 2 + v.at, y = (top + row) / 2 - 5, wide = (x1 - x0) * .6 + 30, high = (row - top) / 2 + 21;
    for (let j = Math.max(0, Math.floor((y - high) / CELL)); j < Math.min(rows, (y + high) / CELL); j++) {
      for (let i = Math.max(0, Math.floor((x - wide) / CELL)); i < Math.min(cols, (x + wide) / CELL); i++) {
        const u = Math.abs((i + .5) * CELL - x) / wide, w = Math.abs((j + .5) * CELL - y) / high;
        const much = 1 - smooth(.5, 1, Math.cbrt(u ** 3 + w ** 3)), k = j * cols + i;
        if (much <= 0) continue;
        foot[k] = goal[k] || open[k] > .05 ? Math.min(foot[k], row) : row;
        goal[k] = Math.max(goal[k], much);
      }
    }
  }
  NOTICED.length = 0;
  v.busy = false;
  for (let k = 0; k < open.length; k++) { // half a second to open, or somebody who walks would be gone again, and longer to close: nothing ever blinks
    const was = open[k], to = goal[k];
    if (!was && !to) continue;
    open[k] = was < to ? Math.min(to, was + dt * 2) : Math.max(to, was - dt * .6);
    if (open[k] > 0) v.busy = true;
    sheet.data[k * 4] = open[k] * THINNEST * 255;
    sheet.data[k * 4 + 1] = foot[k] / 2;
  }
  sheet.fresh = true;
}
// how much of a vehicle this long would be hidden, if it stood there on the road: 0 all of it can be seen, 1 nothing. at: its left end, in the world. Only what is parked in front of it counts: leaves make way
function hiddenAt(at, long) {
  const { y } = SCENE.road, near = SCENE.footing.row(y + oy), columns = new Float32Array(Math.ceil(long));
  for (const [a, , c, d] of [...SCENE.footing.solid(), ...[...STOOD.values()].map((o) => o.box)]) {
    if (d < near + 5 || d > near + 16 || c - a > 150) continue; // parked on our side of the road, and not somebody on the road itself
    for (let x = Math.max(0, Math.floor(a - at)); x < Math.min(columns.length, c - at); x++) columns[x] = .6;
  }
  return columns.reduce((a, b) => a + b, 0) / columns.length;
}
// the best of these places: where it can be seen, but not too far from where it wants to be
const openest = (spots, wanted, long) =>
  spots.reduce((best, at) => {
    const cost = hiddenAt(at, long) + Math.abs(at - wanted) / W * .4;
    return !best || cost < best.cost ? { at, cost } : best;
  }, null)?.at;
