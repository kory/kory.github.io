/* ---------- two versions of the same place, and dissolving from one to the other ---------- */
// the past spreads out from one spot, and so does the present when it is over: a wide, ragged ring, and whatever it passes over dissolves from one into the other, dot by dot. Never all at once
const SWEEP = 4, RING = 110, SPREAD = { dist: null, sheet: null, size: 0, from: '', r: 0, mode: 0 }; // mode: 0 today, 1 the past spreading, 2 the past, 3 today spreading
// when(t): nothing, or, while a visit is on, {a: seconds since it began, begins, ends: when the past starts to spread, and when today does, from: [x, y], the row as in the scene}
const ERA = { when: () => null };
function timeNow(t) {
  const o = SPREAD, e = ERA.when(t);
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
const pastness = (i) => {
  const k = clamp((SPREAD.r - SPREAD.dist[i]) / RING);
  return SPREAD.mode === 1 ? k : 1 - k;
};
// draws what belongs to today, or to the past, or, where the ring is passing, some of each
function ages(t, today, past) {
  const mode = timeNow(t);
  if (!mode) return today && today();
  if (mode === 2) return past && past();
  const spot = (x, y) => pastness(clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1));
  const share = (side, draw, share) =>
    draw && forNow(() => {
      veil = { side, share }; // which dots that is, the card works out for itself (gpu.js)
      draw();
    });
  share(1, today, (x, y) => 1 - spot(x, y));
  share(2, past, spot);
}
// for whatever can only be one or the other
const olden = (t) => {
  const mode = timeNow(t);
  return mode === 2 || mode && SPREAD.r > SPREAD.size / 2 === (mode === 1);
};
