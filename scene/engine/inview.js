/* ---------- keeping gags visible. Trees and parked cars can hide the road. Leaves in front of a gag become thinner, and vehicles stop where there is a clear view ---------- */
/* ---------- thinning the leaves. Anything worth seeing opens a hole in the leaves in front of it, and they grow back afterwards. Trees behind it stay as they are ----------
     worthSeeing(foot, draw)            draws something that stands on the row foot. If it belongs to a running gag (inGag, stage.js), the hole is made large enough for everything drawn inside. Other passers-by stay hidden
                                        People (place, afoot), vehicles (passing) and drawings with words on them (blit) call this themselves
     reveal(x0, x1, top, foot)          the same for a box on the screen, for something that isn't drawn yet
     LOOKED                             opens a hole for a few seconds around anything that was clicked
     MOUSE                              opens a small hole around the mouse, to show that there is something behind the leaves
   All of them call hole(x, y, wide, high, foot, much). wide and high are half the size of the hole, and much is the share of leaves that disappear, from 0 to 1. */
let watched = false;
const HOLES = [],
  hole = (x, y, wide, high, foot, much = 1, brief = false) => {
    if (x + wide > 0 && x - wide < W) HOLES.push({ x, y, wide, high, foot, much, brief });
  },
  // Wide enough to see somebody coming, and largest above their heads.
  reveal = (x0, x1, top, foot, brief) =>
    hole(
      (x0 + x1) / 2,
      (top + foot) / 2 - 5,
      (x1 - x0) * 0.6 + 30,
      (foot - top) / 2 + 21,
      foot,
      1,
      brief,
    ),
  worthSeeing = (foot, draw, vehicle = false) => {
    if (watched || !(vehicle ? staged(true) : inGag())) return draw(); // watched: it is part of something that is already being watched.
    const it = forNow(() => {
      watched = true;
      return measured(draw);
    });
    if (it) reveal(it[0], it[2], it[1], foot);
  };
const LOOKSAT = 4,
  LOOKED = { name: '', at: -99, byMouse: false },
  MOUSE = { x: 0, y: 0, on: false, much: 0.82, room: 32 };
function lookCloser(t) {
  // Runs once a frame, when all positions are known.
  const z = t - LOOKED.at < LOOKSAT && zoneOf(LOOKED.name),
    { x, y, room } = MOUSE;
  // The hole around the mouse only lasts while the mouse is there.
  if (
    z &&
    LOOKED.byMouse &&
    !(MOUSE.on && x > z.x0 - room && x < z.x1 + room && y > z.y0 - room && y < z.y1 + room)
  ) {
    LOOKED.at = -99;
  } else if (z && !z.tree && z.x1 - z.x0 < 220 && z.y1 > SCENE.horizon + oy)
    reveal(z.x0, z.x1, z.y0, z.y1, true);
  if (MOUSE.on) hole(MOUSE.x, MOUSE.y, MOUSE.room, MOUSE.room * 0.85, 0, MOUSE.much, true);
}
// A coarse map of the street in world positions. open: how much thinner the leaves are at each spot. foot: the distance of whatever they make way for. CELL: the size of a cell in dots. THINNEST: the largest share of leaves that disappears.
const CELL = 4,
  THINNEST = 0.985,
  THINNED = { from: 0, cols: 0, rows: 0, sheet: null, busy: false, at: 0 };
function makeWay(t) {
  // Runs once a frame with the results of the last one.
  const M = Math.round(lookingAt().M),
    v = THINNED,
    dt = tick(v, t, 0.1),
    tall = Math.ceil(H / CELL) + 1;
  if (v.rows !== tall) {
    if (v.sheet) forget(v.sheet);
    const cols = Math.ceil((SCENE.wide + 400) / CELL),
      all = () => new Float32Array(cols * tall);
    Object.assign(v, {
      from: SCENE.left - 200,
      cols,
      rows: tall,
      open: all(),
      goal: all(),
      foot: all(),
      brief: all(),
    });
    v.sheet = texture('colour', cols, tall, new Uint8Array(cols * tall * 4));
  }
  v.at = M - v.from;
  if (!HOLES.length && !v.busy) return;
  const { open, goal, foot, brief, cols, rows, sheet } = v;
  goal.fill(0);
  HOLES.sort((a, b) => b.much - a.much);
  for (const h of HOLES) {
    const x = h.x + v.at,
      { y, wide, high } = h;
    for (
      let j = Math.max(0, Math.floor((y - high) / CELL));
      j < Math.min(rows, (y + high) / CELL);
      j++
    ) {
      for (
        let i = Math.max(0, Math.floor((x - wide) / CELL));
        i < Math.min(cols, (x + wide) / CELL);
        i++
      ) {
        const u = Math.abs((i + 0.5) * CELL - x) / wide,
          w = Math.abs((j + 0.5) * CELL - y) / high;
        const much = (1 - smooth(0.5, 1, Math.cbrt(u ** 3 + w ** 3))) * h.much,
          k = j * cols + i; // The hole fades into the leaves around it.
        if (much <= 0) continue;
        // The trees that are in the way are those nearer than the furthest thing to be shown. The mouse only counts where nothing else does.
        if (h.much === 1)
          foot[k] = (goal[k] || open[k] > 0.05) && foot[k] ? Math.min(foot[k], h.foot) : h.foot;
        else if (!goal[k]) foot[k] = h.foot;
        brief[k] = h.brief && (brief[k] || !goal[k]) ? 1 : 0;
        goal[k] = Math.max(goal[k], much);
      }
    }
  }
  HOLES.length = 0;
  v.busy = false;
  let changed = false;
  for (let k = 0; k < open.length; k++) {
    // A hole opens within half a second and closes more slowly, so nothing ever blinks. Behind the mouse it closes at once (brief).
    const was = open[k],
      to = goal[k];
    if (!was && !to) continue;
    open[k] = was < to ? Math.min(to, was + dt * 2) : Math.max(to, was - dt * (brief[k] ? 3 : 0.6));
    if (open[k] > 0) v.busy = true;
    const thin = (open[k] * THINNEST * 255) | 0,
      row = (foot[k] / 2) | 0;
    if (sheet.data[k * 4] === thin && sheet.data[k * 4 + 1] === row) continue;
    sheet.data[k * 4] = thin;
    sheet.data[k * 4 + 1] = row;
    changed = true;
  }
  if (changed) sheet.fresh = true;
}
// Finds places where nothing hides the distance, such as the water: no roof, tree or chimney. Positions are in the world. rows: the rows that have to be free. half: how far to either side.
const openAt = (x, rows, half = 18) => {
    for (let u = -half; u <= half; u += 3)
      for (const row of rows) if (SHEETS[0].at(x + u, row)) return false;
    return true;
  },
  // The nearest such place that is visible and that ok() accepts, or null.
  nearestOpen = (x, rows, { half = 18, far = 200, step = 4, ok = () => true } = {}) => {
    const { L } = lookingAt();
    for (let d = 0; d < far; d += step) {
      for (const at of [x - d, x + d])
        if (onScreen(at - L, -20) && openAt(at, rows, half) && ok(at)) return at;
    }
    return null;
  },
  // The whole open stretch around x, as [from, to].
  openStretch = (x, rows) => {
    let [a, b] = [x, x];
    while (openAt(a - 1, rows, 0)) a--;
    while (openAt(b + 1, rows, 0)) b++;
    return [a, b];
  };
// How much of a vehicle would be hidden at this place: 0 for nothing, 1 for all of it. at: its left end in the world. Only parked cars in front of it count, because leaves make way.
function hiddenAt(at, long) {
  const { y } = SCENE.road,
    near = SCENE.walkable.row(y + oy),
    columns = new Float32Array(Math.ceil(long));
  for (const [a, , c, d] of [...SCENE.walkable.solid(), ...[...STOOD.values()].map((o) => o.box)]) {
    if (d < near + 5 || d > near + 16 || c - a > 150) continue; // Parked on our side of the road.
    for (let x = Math.max(0, Math.floor(a - at)); x < Math.min(columns.length, c - at); x++)
      columns[x] = 0.6;
  }
  return columns.reduce((a, b) => a + b, 0) / columns.length;
}
// The best of these places: visible, and not too far from the desired one.
const openest = (spots, wanted, long) =>
  spots.reduce((best, at) => {
    const cost = hiddenAt(at, long) + (Math.abs(at - wanted) / W) * 0.4;
    return !best || cost < best.cost ? { at, cost } : best;
  }, null)?.at;
