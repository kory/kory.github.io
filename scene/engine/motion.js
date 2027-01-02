/* ---------- movement: arcs, stops, streams of particles, and paths ---------- */
const arch = (k) => Math.sin((k * TURN) / 2),
  settle = (k) => 1 - (1 - k) ** 2; // arch rises and falls again. settle slows down to a stop. Both take and return values from 0 to 1.
// The position of something that flies from one spot to another, after a share k of the way. high: the height above the straight line in the middle. With a negative value it hangs down, like a wire. e: the share of the distance, if the speed isn't constant.
const inAnArc = (k, [x0, y0], [x1, y1], high, e = k) => [
  lerp(x0, x1, e),
  lerp(y0, y1, e) - arch(k) * high,
];
// In a table of [when, ...], finds the two entries around q and the progress between them.
const legAt = (table, q) => {
  const n = Math.max(
      1,
      table.findIndex((row) => row[0] > q),
    ),
    from = table[n - 1],
    to = table[n];
  return { n, from, to, k: (q - from[0]) / (to[0] - from[0]) };
};
// Calls one(q, i) for n particles in an endless stream, such as smoke or drops. q goes from 0 to 1 for each. With a seed, they start at irregular moments.
const stream = (t, n, speed, one, seed) => {
  for (let i = 0; i < n; i++)
    one((t * speed + (seed === undefined ? i / n : cell(i, seed))) % 1, i);
};
// A path along a list of corners. at(q) returns the position after a share q of the way, the distance on foot, and the direction.
const route = (corners, steep = 1) => {
  const far = [0];
  for (let k = 1; k < corners.length; k++) {
    far.push(
      far[k - 1] +
        Math.hypot(corners[k][0] - corners[k - 1][0], (corners[k][1] - corners[k - 1][1]) * steep),
    );
  }
  const long = far[far.length - 1];
  return {
    long,
    at(q) {
      const s = long * q;
      let k = 1;
      while (k < corners.length - 1 && far[k] < s) k++;
      const f = clamp((s - far[k - 1]) / (far[k] - far[k - 1] || 1)),
        [x0, y0] = corners[k - 1],
        [x1, y1] = corners[k];
      return { x: lerp(x0, x1, f), y: lerp(y0, y1, f), s, leg: k, d: Math.sign(x1 - x0) || 1 };
    },
  };
};
// Something that opens. flip() switches it, and since() returns the seconds since then. It closes by itself after a while.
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
// How far it is open, from 0 to 1.
const ajar = (h, t, rise, fall = rise, late = 0) => {
  const a = since(h, t);
  return h.open ? smooth(late, rise, a) : 1 - smooth(0, fall, a);
};
