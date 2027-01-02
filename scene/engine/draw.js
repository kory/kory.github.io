/* ---------- laying things on the screen, and how deep every dot is ---------- */
// laying things on the screen. l is how solid, 0 to 16
let mirror = 0;
/* How things are being drawn just now is kept in a few variables: mirror, FOOT, hides, cut, veil, hop, inStep, bent, extent, watched, turns, share, and oy. None of them may stay changed by accident, or the whole picture would be wrong from then on.
   So nobody sets one and puts it back by hand: forNow(() => {...}) runs something, and afterwards all of them are as they were, even if it broke down halfway. facing, groundedAt, within and the rest are made of it */
const forNow = (draw) => {
  const was = [mirror, FOOT, hides, cut, veil, hop, inStep, bent, extent, watched, turns, share, oy];
  try {
    return draw();
  } finally {
    [mirror, FOOT, hides, cut, veil, hop, inStep, bent, extent, watched, turns, share, oy] = was;
  }
};
// everything painted in there is a few rows higher up in the picture
const raisedBy = (rows, draw) =>
  forNow(() => {
    oy -= rows;
    return draw();
  });
// turned: everything drawn in there comes out back to front, moving parts and all
const facing = (turned, x, w, draw) =>
  forNow(() => {
    if (turned) mirror = 2 * x + w - 1;
    draw();
  });
// where a spot on the screen is for whatever is being drawn just now: the same place, unless it all comes out back to front
const across = (x) => mirror ? mirror - x : x;
// and a drawing with words on it has a second version for that, or they couldn't be read
const readable = (p, d = 1) => asPowered((d < 0) !== (mirror > 0) && p.redraw ? p.other ||= p.redraw() : p);
let veil = null; // while it is set, only some of the dots are painted: for dissolving one thing into another (worlds.js)
// when there's a party, everybody and everything dances: each to their own beat, by where they are. inBeat keeps whatever is drawn in there together, a car and its lights, say; a drawing by itself (blit) needs nothing
let party = -99, hop = 0, inStep = false;
const partyOn = () => clock - party < 14,
  inBeat = (x, draw) => {
    if (inStep || !partyOn()) {
      draw();
      return;
    }
    forNow(() => {
      inStep = true;
      hop = -Math.round(Math.abs(Math.sin(clock * 7 + x * .05)) * 4);
      draw();
    });
  };
const put = (x, y, c, l = 16) => {
  l |= 0;
  if (l > 0) stroke(BLOCK, x, y, 1, 1, c, l > 16 ? 16 : l, NOTHING, 0, 0, 0, 0, false, false);
};
/* How deep every dot is. One number says two things: the row of the screen where its thing touches the ground, and whether it lies flat. The bigger, the nearer. 0 is the sky, up to 120 are landscapes that know how far away they are (afar), CLOUDY is a cloud, and everything above that is the ground and what stands on it.
     deepAt(row, flat)   makes one        rowOf(deep), isFlat(deep)   take it apart again. Shaders have the same two (gpu.js)
   FOOT: the depth of whatever is being painted just now, or null while something is only drawn on top of what is there. Nobody sets it by hand: groundedAt(row, draw) is for whatever isn't on the ground where it seems to be, lyingAt(row, draw) for whatever lies flat */
const CLOUDY = 127;
let FOOT = null;
// groundedAt: for whatever isn't on the ground where it seems to be, up in the air or in a tree
const rowOf = (deep) => (deep >> 1) - ABOVE, isFlat = (deep) => (deep & 1) === 1;
const deepAt = (row, flat = 0) => (clamp(Math.round(row) + ABOVE, 1, 2000) << 1) + flat,
  groundedAt = (row, draw) =>
    forNow(() => {
      FOOT = deepAt(row);
      draw();
    });
// lyingAt: for whatever lies flat on the ground, like a rug. Everybody walks on it, and it hides nobody
const lyingAt = (row, draw) =>
  forNow(() => {
    FOOT = deepAt(row, 1);
    draw();
  });
const blit = (p, x, y, d = 1, inks = LUT) => { // d = -1 lays it down mirrored
  if (!inStep && partyOn()) {
    inBeat(x, () => blit(p, x, y, d, inks));
    return;
  }
  // whatever has words on it wants to be read
  if (p.redraw && !watched && !(FOOT && isFlat(FOOT)) && inGag()) {
    return worthSeeing(FOOT ? rowOf(FOOT) : y, () => blit(p, x, y, d, inks));
  }
  p = readable(p, d);
  const { w, h, ox, oy: foot } = p, was = FOOT;
  FOOT ??= deepAt(y);
  const at = spriteAt(p), row = inkRow(inks), left = d > 0 ? x - ox : x + ox - w + 1, top = y - foot;
  DRAWN.push({
    p,
    left: dotAt(mirror ? mirror - left - w + 1 : left),
    top: dotAt(top + hop),
    flip: d < 0 !== mirror > 0,
    deep: FOOT,
  });
  const b = !bowing() ? null : bent ? bent.c ? bent : Object.assign(bent, bowOf(p, x, y, d)) : bowOf(p, x, y, d);
  if (b?.c) {
    const way = b.back ? -d : d;
    bend(p, x, way > 0 ? x - ox : x + ox - w + 1, top, way, inks, b);
  } else stroke(PICTURED, left, top, w, h, 0, 16, NOTHING, 0, at.u, at.v, row, d < 0, false);
  FOOT = was;
};
// somebody, and not something
const cast = (p, x, y, d, inks) => {
  if (!inStep && partyOn() && clock * 3.5 & 1 && Math.abs(p.w / 2 - p.ox) < p.w * .2) d = -d;
  blit(p, x, y, d, inks);
}; // at a party, whoever is about as wide on both sides turns round and round
// finished paint (image, gpu.js), with its corner at left, top
// a picture may know how far away each of its dots is: afar(colour, steps), from 0 to 58 steps of two kilometres. It is ground, only that it slopes. All of it is further than anything on the ground or in the air. Then the light finds every ridge in it by itself. Any other is as far away as the sky
const afar = (c, steps) => (c & 0xffffff | steps + 1 << 24) >>> 0;
const PASTE = brush(
    `vec4 c = picture(AT); int far = int(c.a * 255. + .5); if (far == 0) discard; solid(c.rgb * K.rgb + C, 0); if (far < 255) DEPTH = depthOf(int(K.w) - far * 2 + 1, vec2(0), far * 8);`,
  ),
  paste = (art, left, top) => {
    const n = NIGHT.level, dark = moonlit(0), k = moonlit(0xffffff).map((v, i) => lerp(1, (v - dark[i]) / 255, n)); // the same as moonlit does to every other colour, but for a whole picture at once
    forNow(() => {
      FOOT = 0;
      PASTE(left, top, art.w, art.h, { art, k: [...k, deepAt(-4)], c: pack(dark.map((v) => v * n)) });
    });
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
  forNow(() => {
    cut = [clamp(dotAt(x0), cut ? cut[0] : 0, W), clamp(dotAt(x1), 0, cut ? cut[1] : W)];
    draw();
  });
};
const onScreen = (x, left, right = left) => x >= -left && x <= W + right;
