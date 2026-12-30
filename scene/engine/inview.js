/* ---------- can you see it? What happens on the road happens behind trees and parked cars. So whatever stops there stops where it is open, and where leaves are in the way they thin out for a while ---------- */
// notice(x0, x1, top, foot): something worth seeing is there just now, from this column of the screen to that one, down from the row top, standing on the row foot.
// Vehicles and people (place, shadows.js) say so by themselves, but only while a gag is running (staged, stage.js). At any other time a tree is a tree, and whoever is behind it is behind it
const NOTICED = [], SOFT = 26, THINNEST = .94; // SOFT: how gently it begins to either side, at the most: less for somebody on foot than for a truck. THINNEST: how many of the leaves go, at the most
const notice = (x0, x1, top, foot) => {
  if (x1 > 0 && x0 < W) NOTICED.push([x0, x1, top, foot]);
};
// for every column of the street: how thin the leaves are, between which rows, and how far away that is which they make way for. In the world, so that it stays put when the view slides
const VIEW = { from: 0, wide: 0, all: null, sheet: null, last: 0, busy: false };
function makeWay(t) { // once a frame, from what the last one saw
  const { M } = lookingAt(), v = VIEW, dt = clamp(t - v.last, 0, .1);
  v.last = t;
  if (!v.all) {
    Object.assign(v, {
      from: SCENE.left - 200,
      wide: SCENE.wide + 400,
      all: new Float32Array((SCENE.wide + 400) * 4),
      goal: new Float32Array(SCENE.wide + 400),
    });
  }
  if (!v.sheet || v.sheet.w !== W) {
    if (v.sheet) MADE.splice(MADE.indexOf(v.sheet), 1);
    v.sheet = texture('numbers', W, 1, new Float32Array(W * 4));
  }
  if (!NOTICED.length && !v.busy) return;
  const { all, goal, wide } = v, first = Math.round(M) - v.from;
  goal.fill(0);
  // top, foot: from where to where there is something to see. nearest: a tree that stands further away than that isn't in the way
  // It is a round hole, not a window: high in the middle, and lower and lower to both sides
  for (const [x0, x1, top, foot] of NOTICED) {
    const middle_ = (x0 + x1) / 2,
      soft = clamp(8 + (x1 - x0) / 4, 13, SOFT),
      half = (x1 - x0) / 2 + soft,
      high = (foot - top) / 2 + 5;
    for (let x = Math.floor(middle_ - half); x < middle_ + half; x++) {
      const i = x + first, u = Math.abs(x - middle_) / half, much = smooth(0, 1, (1 - u) * half / soft), k = i * 4;
      if (i < 0 || i >= wide || much <= 0) continue;
      const round = Math.cbrt(1 - u ** 3) * high, from = (top + foot) / 2 - round, to = (top + foot) / 2 + round;
      const fresh = all[k] < .05 && !goal[i];
      goal[i] = Math.max(goal[i], much);
      all[k + 1] = fresh ? from : Math.min(all[k + 1] + dt * 12, from);
      all[k + 2] = fresh ? to : Math.max(all[k + 2] - dt * 12, to);
      all[k + 3] = fresh ? foot : Math.min(all[k + 3] + dt * 12, foot);
    }
  }
  NOTICED.length = 0;
  v.busy = false;
  for (let i = 0; i < wide; i++) { // about a second to open, and a little longer to close: nothing ever blinks
    const was = all[i * 4], to = goal[i] * THINNEST;
    all[i * 4] = was < to ? Math.min(to, was + dt * .9) : Math.max(to, was - dt * .6);
    if (all[i * 4] > 0) v.busy = true;
  }
  v.sheet.data = Float32Array.from({ length: W * 4 }, (_, k) => all[clamp(first + (k >> 2), 0, wide - 1) * 4 + (k & 3)]);
  v.sheet.fresh = true;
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
