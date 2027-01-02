/* ---------- calculations, random numbers and noise. Nothing here has to do with pictures ---------- */
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
const TURN = 6.2832,
  mod = (v, n) => ((v % n) + n) % n; // TURN is a full circle. mod is a remainder that is never negative.
// Calls f for n steps from one point to another.
const along = (x0, y0, x1, y1, n, f) => {
  for (let i = 0; i <= n; i++) f(lerp(x0, x1, i / n), lerp(y0, y1, i / n), i / n);
};
const groove = (v, every, deep) => (Math.floor(v) % every === 0 ? -deep : 0); // The dark lines between boards, bricks or shingles.
const seeded = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const RT = (() => {
    const r = seeded(7),
      t = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) t[i] = r();
    return t;
  })(),
  cell = (x, y) => RT[(x & 255) + ((y & 255) << 8)];
const ranged = (R) => (a, b) => a + R() * (b - a); // A random number between two limits, from a seeded generator R.
const rnd = (a, b) => a + Math.random() * (b - a);
// A random entry of a list. It never repeats the last one, and entries that haven't come up for a long time are more likely. often(o): makes an entry rarer, or impossible with 0. If the list is an object, the result is one of its keys.
const HEARD = new Map();
const freshPick = (from, often = () => 1) => {
  if (!HEARD.has(from)) HEARD.set(from, { n: 0, last: new Map() });
  const list = Array.isArray(from) ? from : Object.keys(from),
    heard = HEARD.get(from),
    ago = (o) =>
      heard.last.has(o) ? (heard.n - heard.last.get(o) - 1) / Math.max(1, list.length - 1) : 1;
  const chance = list.map((o) => often(o) * Math.max(1e-6, Math.min(1, ago(o)) ** 2));
  let at = Math.random() * chance.reduce((a, b) => a + b, 0),
    i = 0;
  while (i < list.length - 1 && (at -= chance[i]) >= 0) i++;
  heard.last.set(list[i], heard.n++);
  return list[i];
};
const shuffled = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
// Draws from a deck: every entry comes up once in random order before any is repeated. Keep the deck in an array, which is empty at first. Use nextLine (speech.js) for lines of text.
const oneOf = (deck, all) => {
  if (!deck.length) deck.push(...shuffled(all));
  return deck.pop();
};
const once = (kept, key, make) => kept[key] || (kept[key] = make()); // Creates something the first time and returns the same thing from then on.
const during = (a, end, rise, fall = rise, start = 0) =>
  Math.min(smooth(start, start + rise, a), 1 - smooth(end - fall, end, a)); // Rises from 0 to 1 and returns to 0 at the end.
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    f = u * u * (3 - 2 * u),
    g = v * v * (3 - 2 * v);
  return lerp(lerp(cell(i, j), cell(i + 1, j), f), lerp(cell(i, j + 1), cell(i + 1, j + 1), f), g);
}
// A square of soft noise, 256 dots wide, that repeats without a visible seam. Used for clouds, smoke and leaves that move in clumps.
const SMOKE = (() => {
    const w = (x, y, P) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        f = (q) => q * q * (3 - 2 * q),
        u = f(x - i),
        v = f(y - j),
        g = (a, b) => cell((a % P) + 17, (b % P) + 90);
      return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v);
    };
    return new Float32Array(65536).map((_, i) => {
      const x = i & 255,
        y = i >> 8;
      return w(x / 16, y / 16, 16) * 0.55 + w(x / 8, y / 8, 32) * 0.28 + w(x / 4, y / 4, 64) * 0.17;
    });
  })(),
  smoke = (x, y) => SMOKE[((Math.floor(y) & 255) << 8) | (Math.floor(x) & 255)];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16),
  bay = (x, y) => BAY[(x & 3) + ((y & 3) << 2)];
// Calls f for every dot in a box.
const grid = (x0, x1, y0, y1, f) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) f(x, y);
};
// Spreads points evenly over an oval.
const scatter = (R, n, x, y, a, b, f) => {
  for (let i = 0; i < n; i++) {
    const k = R() * 6.28,
      q = Math.sqrt(R());
    f(x + Math.cos(k) * q * a, y + Math.sin(k) * q * b);
  }
};
const swung = (a) => (r, w) => [
  Math.sin(a) * r + Math.cos(a) * w,
  Math.cos(a) * r - Math.sin(a) * w,
]; // For something that hangs and swings: r is the distance along it, w across it, and a the angle.
// The seconds since the last call with the same object, but never more than `most`, because the page may have been paused. Use it for anything that adds up its own time.
const tick = (it, t, most = 0.2) => {
  const dt = clamp(t - (it.ticked ?? t), 0, most);
  it.ticked = t;
  return dt;
};
