/* ---------- moving: arcs, stops, streams, and ways to walk ---------- */
const arch = (k) => Math.sin(k * TURN / 2), settle = (k) => 1 - (1 - k) ** 2; // up and down again; rolling to a stop. Both go from 0 to 1
// whatever is thrown, or flies over there: where it is, k of the way from one spot to the other, `high` above the straight line in the middle. With high below 0 it hangs instead: a wire. e: how far along it is, if it doesn't go at an even speed
const inAnArc = (k, [x0, y0], [x1, y1], high, e = k) => [lerp(x0, x1, e), lerp(y0, y1, e) - arch(k) * high];
// a timetable of [when, ...]: which two entries q lies between, and how far along
const legAt = (table, q) => {
  const n = Math.max(1, table.findIndex((row) => row[0] > q)), from = table[n - 1], to = table[n];
  return { n, from, to, k: (q - from[0]) / (to[0] - from[0]) };
};
// smoke, steam, dust, drops: n of them, one after another without end. q goes from 0 to 1 for each; with a seed they come at odd moments instead of evenly
const stream = (t, n, speed, one, seed) => {
  for (let i = 0; i < n; i++) one((t * speed + (seed === undefined ? i / n : cell(i, seed))) % 1, i);
};
// a walk along a list of corners, there and back. at(q): where you are q of the way along, how far that is on foot, and which way you were heading.
const route = (corners, steep = 1) => {
  const far = [0];
  for (let k = 1; k < corners.length; k++) {
    far.push(far[k - 1] + Math.hypot(corners[k][0] - corners[k - 1][0], (corners[k][1] - corners[k - 1][1]) * steep));
  }
  const long = far[far.length - 1];
  return {
    long,
    at(q) {
      const s = long * q;
      let k = 1;
      while (k < corners.length - 1 && far[k] < s) k++;
      const f = clamp((s - far[k - 1]) / (far[k] - far[k - 1] || 1)), [x0, y0] = corners[k - 1], [x1, y1] = corners[k];
      return { x: lerp(x0, x1, f), y: lerp(y0, y1, f), s, leg: k, d: Math.sign(x1 - x0) || 1 };
    },
  };
};
// anything that opens: flip() it when clicked, and since() tells how long ago that was. It shuts itself if forgotten
const hinge = (secs) => ({ open: false, at: -99, secs }),
  flip = (h) => {
    h.open = !h.open;
    h.at = clock;
    return h.open;
  };
const since = (h, t) => {
  if (h.open && t - h.at > h.secs) {
    h.open = false;
    h.at = t;
  }
  return t - h.at;
};
// how far open, 0 to 1
const ajar = (h, t, rise, fall = rise, late = 0) => {
  const a = since(h, t);
  return h.open ? smooth(late, rise, a) : 1 - smooth(0, fall, a);
};
