/* ---------- putting things on the screen, and the depth of every dot ---------- */
// l is the opacity from 0 to 16.
let mirror = 0;
/* A few variables hold how things are being drawn at the moment: mirror, FOOT, hides, cut, veil, hop, inStep, leading, extent, watched, turns, share and oy. If one of them kept a wrong value, everything drawn afterwards would be wrong.
   Never set them and restore them by hand. forNow(() => {...}) runs a function and then restores all of them, even if the function throws an error. facing, groundedAt, within and similar functions are built on it. */
const forNow = (draw) => {
  const was = [
    mirror,
    FOOT,
    hides,
    cut,
    veil,
    hop,
    inStep,
    leading,
    extent,
    watched,
    turns,
    share,
    oy,
  ];
  try {
    return draw();
  } finally {
    [mirror, FOOT, hides, cut, veil, hop, inStep, leading, extent, watched, turns, share, oy] = was;
  }
};
// Draws everything inside a few rows higher up in the picture.
const raisedBy = (rows, draw) =>
  forNow(() => {
    oy -= rows;
    return draw();
  });
// turned: mirrors everything that is drawn inside, including moving parts.
const facing = (turned, x, w, draw) =>
  forNow(() => {
    if (turned) mirror = 2 * x + w - 1;
    draw();
  });
// The position on the screen of something that is being drawn, taking mirroring into account.
const across = (x) => (mirror ? mirror - x : x);
// A drawing with words has a second version for mirroring, so that the words stay readable.
const readable = (p, d = 1) =>
  asPowered(d < 0 !== mirror > 0 && p.redraw ? (p.other ||= p.redraw()) : p);
let veil = null; // While this is set, only some of the dots are painted. Worlds use it to dissolve from one into the other (worlds.js).
// During the party everything dances, in a rhythm that depends on its position. inBeat keeps things together that belong together, such as a car and its lights. A single drawing (blit) needs nothing.
let party = -99,
  hop = 0,
  inStep = false;
const partyOn = () => clock - party < 14,
  inBeat = (x, draw) => {
    if (inStep || !partyOn()) {
      draw();
      return;
    }
    forNow(() => {
      inStep = true;
      hop = -Math.round(Math.abs(Math.sin(clock * 7 + x * 0.05)) * 4);
      draw();
    });
  };
const put = (x, y, c, l = 16) => {
  l |= 0;
  if (l > 0) stroke(BLOCK, x, y, 1, 1, c, l > 16 ? 16 : l, NOTHING, 0, 0, 0, 0, false, false);
};
/* Depth. One number holds two things: the row of the screen where an object touches the ground, and whether it lies flat. A larger number is closer to the visitor. 0 is the sky, numbers up to 120 are distant landscapes (afar), CLOUDY is a cloud, and everything above that is the ground and what stands on it.
     deepAt(row, flat)           creates a depth
     rowOf(deep), isFlat(deep)   take it apart. Shaders have the same two functions (gpu.js)
   FOOT is the depth of whatever is being drawn now, or null for details on top of something else. Use groundedAt(row, draw) for an object that isn't on the ground where it seems to be, and lyingAt(row, draw) for one that lies flat. */
const CLOUDY = 127;
let FOOT = null;
// groundedAt: for anything that isn't on the ground where it seems to be, such as something in the air or in a tree.
const rowOf = (deep) => (deep >> 1) - ABOVE,
  isFlat = (deep) => (deep & 1) === 1;
const deepAt = (row, flat = 0) => (clamp(Math.round(row) + ABOVE, 1, 2000) << 1) + flat,
  groundedAt = (row, draw) =>
    forNow(() => {
      FOOT = deepAt(row);
      draw();
    });
// lyingAt: for anything that lies flat, like a rug. People walk on it, and it hides nobody.
const lyingAt = (row, draw) =>
  forNow(() => {
    FOOT = deepAt(row, 1);
    draw();
  });
const blit = (p, x, y, d = 1, inks = LUT) => {
  // d = -1 mirrors it.
  if (!inStep && partyOn()) {
    inBeat(x, () => blit(p, x, y, d, inks));
    return;
  }
  // Drawings with words open a hole in the leaves in front of them, so that they can be read.
  if (p.redraw && !watched && !(FOOT && isFlat(FOOT)) && inGag()) {
    return worthSeeing(FOOT ? rowOf(FOOT) : y, () => blit(p, x, y, d, inks));
  }
  p = readable(p, d);
  const m = moves(p, x, d),
    was = FOOT,
    first = m && leading && !leading.to; // Somebody who takes part in an effect (effects.js).
  if (m) {
    p = doing(m);
    d = m.d;
  }
  const { w, h, ox, oy: foot } = p;
  FOOT ??= deepAt(y);
  const at = spriteAt(p),
    row = inkRow(inks),
    left = d > 0 ? x - ox : x + ox - w + 1,
    top = y - foot;
  DRAWN.push({
    p,
    left: dotAt(mirror ? mirror - left - w + 1 : left),
    top: dotAt(top + hop),
    flip: d < 0 !== mirror > 0,
    deep: FOOT,
  });
  stroke(PICTURED, left, top, w, h, 0, 16, NOTHING, 0, at.u, at.v, row, d < 0, false);
  if (first) Object.assign(leading, m, { x, y }); // Everything else that belongs to them moves along.
  FOOT = was;
};
// For people and animals.
const cast = (p, x, y, d, inks) => {
  if (!inStep && partyOn() && (clock * 3.5) & 1 && Math.abs(p.w / 2 - p.ox) < p.w * 0.2) d = -d;
  blit(p, x, y, d, inks);
}; // At the party, they spin if they are about as wide on both sides.
// Finished paint (image, gpu.js), with its corner at left, top.
// A picture can contain the distance of each dot: afar(colour, steps), from 0 to 58 steps of two kilometres. Such a dot counts as sloping ground behind everything else, and the light finds its ridges. All other dots count as sky.
const afar = (c, steps) => ((c & 0xffffff) | ((steps + 1) << 24)) >>> 0;
const PASTE = brush(
    `vec4 c = picture(AT); int far = int(c.a * 255. + .5); if (far == 0) discard; solid(c.rgb * K.rgb + C, 0); if (far < 255) DEPTH = depthOf(int(K.w) - far * 2 + 1, vec2(0), far * 8);`,
  ),
  paste = (art, left, top) => {
    const n = NIGHT.level,
      dark = moonlit(0),
      k = moonlit(0xffffff).map((v, i) => lerp(1, (v - dark[i]) / 255, n)); // The same calculation as in moonlit, applied to a whole picture at once.
    forNow(() => {
      FOOT = 0;
      PASTE(left, top, art.w, art.h, {
        art,
        k: [...k, deepAt(-4)],
        c: pack(dark.map((v) => v * n)),
      });
    });
  };
// A small pattern, given as a list of dots. It becomes a drawing when it is first used.
const PATTERNS = new Map(),
  patternArt = (spots) => {
    const key = spots.join();
    if (!PATTERNS.has(key)) {
      const [x, y, w, h] = boundsOf(spots);
      PATTERNS.set(
        key,
        drawing(w, h, -x, -y, (p) => spots.forEach(([a, b]) => p.put(a, b, 0, 0))),
      );
    }
    return PATTERNS.get(key);
  },
  dots = (x, y, spots, c, l) => stencil(patternArt(spots), x, y, c, l),
  CROSS = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
// Only shows what lies between x0 and x1, for example somebody going through a door.
const within = (x0, x1, draw) => {
  if (mirror) [x0, x1] = [mirror - x1 + 1, mirror - x0 + 1];
  forNow(() => {
    cut = [clamp(dotAt(x0), cut ? cut[0] : 0, W), clamp(dotAt(x1), 0, cut ? cut[1] : W)];
    draw();
  });
};
const onScreen = (x, left, right = left) => x >= -left && x <= W + right;
