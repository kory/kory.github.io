/* ---------- can you see it? What happens on the road happens behind trees and parked cars. So leaves make way for it, and whatever stops there stops where it is open ---------- */
/* ---------- leaves make way. One rule for everything: whatever is worth seeing makes a hole in the leaves in front of it, and they come back once it is over. Trees that stand further away stay as they are ----------
     worthSeeing(foot, draw)            somebody or something is being drawn, standing on the row foot. If it is in a gag that is running (inGag, stage.js), the leaves make way for all of it, however large it turns out to be: a ladder, a sign, a hat. For whoever only happens to walk by a tree is just a tree
                                        People (place, afoot), vehicles (passing) and whatever has words on it (blit) come here by themselves, so a gag has nothing to do for it
     reveal(x0, x1, top, foot)          the same for a box on the screen, for what isn't drawn yet
     whatever has been clicked          for a few seconds, gag or not (LOOKED)
     the mouse                          a little, wherever it is, so that you can see there is something behind (MOUSE)
   All of them end up as hole(x, y, wide, high, foot, much): a round hole, half so wide and so high. much: how many of the leaves go, 0 to 1 */
let watched = false;
const HOLES = [],
  hole = (x, y, wide, high, foot, much = 1, brief = false) => {
    if (x + wide > 0 && x - wide < W) HOLES.push({ x, y, wide, high, foot, much, brief });
  },
  // wide enough to see somebody coming, and most of all open over their heads
  reveal = (x0, x1, top, foot, brief) =>
    hole((x0 + x1) / 2, (top + foot) / 2 - 5, (x1 - x0) * .6 + 30, (foot - top) / 2 + 21, foot, 1, brief),
  worthSeeing = (foot, draw, vehicle = false) => {
    if (watched || !(vehicle ? staged(true) : inGag())) return draw(); // watched: it is a part of something that is being looked at already
    const it = forNow(() => {
      watched = true;
      return measured(draw);
    });
    if (it) reveal(it[0], it[2], it[1], foot);
  };
const LOOKSAT = 4, LOOKED = { name: '', at: -99, byMouse: false }, MOUSE = { x: 0, y: 0, on: false, much: .82, room: 32 };
function lookCloser(t) { // once a frame, when it is known where everybody is
  const z = t - LOOKED.at < LOOKSAT && zoneOf(LOOKED.name), { x, y, room } = MOUSE;
  // with a mouse only as long as it stays there: whoever moves it away has seen enough
  if (z && LOOKED.byMouse && !(MOUSE.on && x > z.x0 - room && x < z.x1 + room && y > z.y0 - room && y < z.y1 + room)) {
    LOOKED.at = -99;
  } else if (z && !z.tree && z.x1 - z.x0 < 220 && z.y1 > SCENE.horizon + oy) reveal(z.x0, z.x1, z.y0, z.y1, true);
  if (MOUSE.on) hole(MOUSE.x, MOUSE.y, MOUSE.room, MOUSE.room * .85, 0, MOUSE.much, true);
}
// a coarse map of the street: how thin the leaves are in every spot (open), and how far away that is which they make way for (foot). In the world, so that it stays put when the view slides. CELL: how many dots it is coarse. THINNEST: how many of the leaves go, at the most
const CELL = 4, THINNEST = .985, THINNED = { from: 0, cols: 0, rows: 0, sheet: null, busy: false, at: 0 };
function makeWay(t) { // once a frame, from what the last one saw
  const M = Math.round(lookingAt().M), v = THINNED, dt = tick(v, t, .1), tall = Math.ceil(H / CELL) + 1;
  if (v.rows !== tall) {
    if (v.sheet) forget(v.sheet);
    const cols = Math.ceil((SCENE.wide + 400) / CELL), all = () => new Float32Array(cols * tall);
    Object.assign(v, { from: SCENE.left - 200, cols, rows: tall, open: all(), goal: all(), foot: all(), brief: all() });
    v.sheet = texture('colour', cols, tall, new Uint8Array(cols * tall * 4));
  }
  v.at = M - v.from;
  if (!HOLES.length && !v.busy) return;
  const { open, goal, foot, brief, cols, rows, sheet } = v;
  goal.fill(0);
  HOLES.sort((a, b) => b.much - a.much);
  for (const h of HOLES) {
    const x = h.x + v.at, { y, wide, high } = h;
    for (let j = Math.max(0, Math.floor((y - high) / CELL)); j < Math.min(rows, (y + high) / CELL); j++) {
      for (let i = Math.max(0, Math.floor((x - wide) / CELL)); i < Math.min(cols, (x + wide) / CELL); i++) {
        const u = Math.abs((i + .5) * CELL - x) / wide, w = Math.abs((j + .5) * CELL - y) / high;
        const much = (1 - smooth(.5, 1, Math.cbrt(u ** 3 + w ** 3))) * h.much, k = j * cols + i; // it fades into the leaves around it
        if (much <= 0) continue;
        // which trees are in the way? Those nearer than whatever is furthest away. The mouse only has a say where nothing else has
        if (h.much === 1) foot[k] = (goal[k] || open[k] > .05) && foot[k] ? Math.min(foot[k], h.foot) : h.foot;
        else if (!goal[k]) foot[k] = h.foot;
        brief[k] = h.brief && (brief[k] || !goal[k]) ? 1 : 0;
        goal[k] = Math.max(goal[k], much);
      }
    }
  }
  HOLES.length = 0;
  v.busy = false;
  let changed = false;
  for (let k = 0; k < open.length; k++) { // half a second to open, or somebody who walks would be gone again, and longer to close: nothing ever blinks. Behind the mouse they come back at once (brief)
    const was = open[k], to = goal[k];
    if (!was && !to) continue;
    open[k] = was < to ? Math.min(to, was + dt * 2) : Math.max(to, was - dt * (brief[k] ? 3 : .6));
    if (open[k] > 0) v.busy = true;
    const thin = open[k] * THINNEST * 255 | 0, row = foot[k] / 2 | 0;
    if (sheet.data[k * 4] === thin && sheet.data[k * 4 + 1] === row) continue;
    sheet.data[k * 4] = thin;
    sheet.data[k * 4 + 1] = row;
    changed = true;
  }
  if (changed) sheet.fresh = true;
}
// where is nothing painted in front of what is far away, such as the water: no roof, no tree, no chimney? Everything in the world, rows: the rows of the scene that have to be free, half: how far to either side
const openAt = (x, rows, half = 18) => {
    for (let u = -half; u <= half; u += 3) for (const row of rows) if (SHEETS[0].at(x + u, row)) return false;
    return true;
  },
  // the nearest such spot that can be seen and is all right otherwise (ok), or null
  nearestOpen = (x, rows, { half = 18, far = 200, step = 4, ok = () => true } = {}) => {
    const { L } = lookingAt();
    for (let d = 0; d < far; d += step) {
      for (const at of [x - d, x + d]) if (onScreen(at - L, -20) && openAt(at, rows, half) && ok(at)) return at;
    }
    return null;
  },
  // the whole stretch around x that is open, [from, to]
  openStretch = (x, rows) => {
    let [a, b] = [x, x];
    while (openAt(a - 1, rows, 0)) a--;
    while (openAt(b + 1, rows, 0)) b++;
    return [a, b];
  };
// how much of a vehicle this long would be hidden, if it stood there on the road: 0 all of it can be seen, 1 nothing. at: its left end, in the world. Only what is parked in front of it counts: leaves make way
function hiddenAt(at, long) {
  const { y } = SCENE.road, near = SCENE.walkable.row(y + oy), columns = new Float32Array(Math.ceil(long));
  for (const [a, , c, d] of [...SCENE.walkable.solid(), ...[...STOOD.values()].map((o) => o.box)]) {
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
