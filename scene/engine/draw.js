/* ---------- laying things on the screen, and how deep every dot is ---------- */
// laying things on the screen. l is how solid, 0 to 16
let mirror = 0;
// turned: everything drawn in there comes out back to front, moving parts and all
const facing = (turned, x, w, draw) => {
  if (turned) mirror = 2 * x + w - 1;
  draw();
  mirror = 0;
};
// where a spot on the screen is for whatever is being drawn just now: the same place, unless it all comes out back to front
const across = (x) => mirror ? mirror - x : x;
// and a drawing with words on it has a second version for that, or they couldn't be read
const readable = (p, d = 1) => (d < 0) !== (mirror > 0) && p.redraw ? p.other ||= p.redraw() : p;
let veil = null; // while it is set, only some of the dots are painted: for dissolving one thing into another (eras.js)
// when there's a party, everybody and everything dances: each to their own beat, by where they are. inBeat keeps whatever is drawn in there together, a car and its lights, say; a drawing by itself (blit) needs nothing
let party = -99, hop = 0, inStep = false;
const partyOn = () => clock - party < 14,
  inBeat = (x, draw) => {
    if (inStep || !partyOn()) {
      draw();
      return;
    }
    inStep = true;
    hop = -Math.round(Math.abs(Math.sin(clock * 7 + x * .05)) * 4);
    draw();
    hop = 0;
    inStep = false;
  };
const put = (x, y, c, l = 16) => {
  l |= 0;
  if (l > 0) stroke(0, x, y, 1, 1, c, l > 16 ? 16 : l, NOTHING, 0, 0, 0, 0, false, false);
};
// how deep every dot is: the row where its thing touches the ground, plus 64, times two, and one more if it lies flat. 0 is the sky. FOOT: the row of whatever is being painted, or null while something is only drawn on top of it
let FOOT = null;
// groundedAt: for whatever isn't on the ground where it seems to be, up in the air or in a tree
const deepAt = (row, flat = 0) => (clamp(Math.round(row) + 64, 1, 2000) << 1) + flat,
  groundedAt = (row, draw) => {
    const was = FOOT;
    FOOT = deepAt(row);
    draw();
    FOOT = was;
  };
// lyingAt: for whatever lies flat on the ground, like a rug. Everybody walks on it, and it hides nobody
const lyingAt = (row, draw) => {
  const was = FOOT;
  FOOT = deepAt(row, 1);
  draw();
  FOOT = was;
};
const blit = (p, x, y, inks, d = 1) => { // d = -1 lays it down mirrored
  if (!inStep && partyOn()) {
    inBeat(x, () => blit(p, x, y, inks, d));
    return;
  }
  p = readable(p, d);
  const { w, h, ox, oy: foot } = p, was = FOOT;
  FOOT ??= deepAt(y);
  const row = inkRow(inks), at = spriteAt(p), left = d > 0 ? x - ox : x + ox - w + 1, top = y - foot;
  DRAWN.push({
    p,
    left: dotAt(mirror ? mirror - left - w + 1 : left),
    top: dotAt(top + hop),
    flip: d < 0 !== mirror > 0,
    deep: FOOT,
  });
  stroke(1, left, top, w, h, 0, 16, NOTHING, 0, at.u, at.v, row, d < 0, false);
  FOOT = was;
};
// people and animals; things
const cast = (p, x, y, d) => {
    if (!inStep && partyOn() && clock * 3.5 & 1 && Math.abs(p.w / 2 - p.ox) < p.w * .2) d = -d;
    blit(p, x, y, FLUT, d);
  }, // and at a party, whoever is about as wide on both sides turns round and round
  stamp = (p, x, y) => blit(p, x, y, LUT);
// finished paint (image, gpu.js), with its corner at left, top
// a picture may know how far away each of its dots is: afar(colour, steps), from 0 to 58 steps of two kilometres. It is ground, only that it slopes. All of it is further than anything on the ground or in the air. Then the light finds every ridge in it by itself. Any other is as far away as the sky
const afar = (c, steps) => (c & 0xffffff | steps + 1 << 24) >>> 0;
const PASTE = brush(
    `vec4 c = picture(AT); int far = int(c.a * 255. + .5); if (far == 0) discard; solid(c.rgb * K.rgb + C, 0); if (far < 255) DEPTH = depthOf(int(K.w) - far * 2 + 1, vec2(0), far * 8);`,
  ),
  paste = (art, left, top) => {
    const was = FOOT;
    FOOT = 0;
    const n = NIGHT.level, dark = moonlit(0), k = moonlit(0xffffff).map((v, i) => lerp(1, (v - dark[i]) / 255, n)); // the same as moonlit does to every other colour, but for a whole picture at once
    PASTE(left, top, art.w, art.h, { art, k: [...k, deepAt(-4)], c: pack(dark.map((v) => v * n)) });
    FOOT = was;
  };
// a small pattern, given as a list of its dots. It becomes a drawing the first time
const PATTERNS = new Map(),
  patternArt = (spots) => {
    const key = spots.join();
    if (!PATTERNS.has(key)) {
      const [x, y, w, h] = boundsOf(spots);
      PATTERNS.set(key, drawing(w, h, -x, -y, (p) => spots.forEach(([a, b]) => p.put(a, b, 0, 0))));
    }
    return PATTERNS.get(key);
  },
  dots = (x, y, spots, c, l) => stencil(patternArt(spots), x, y, c, l),
  CROSS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
// draw something, but let it show only between x0 and x1: somebody going through a door, say
const within = (x0, x1, draw) => {
  if (mirror) [x0, x1] = [mirror - x1 + 1, mirror - x0 + 1];
  const was = cut;
  cut = [clamp(dotAt(x0), was ? was[0] : 0, W), clamp(dotAt(x1), 0, was ? was[1] : W)];
  draw();
  cut = was;
};
const onScreen = (x, left, right = left) => x >= -left && x <= W + right;
