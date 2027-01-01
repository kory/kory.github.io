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
// and whoever is alive can bow (deep: how far, 0 to 1; x: before whom, in the world, for the trees). Everybody turns to face that spot (back: this one had to turn round for it), and people bend at the hip. An animal on four legs goes down in front (dips): its front legs fold, and everything above them comes down. A bird tips forward over its feet, and a whole group in one drawing, seen from the front, lowers its heads (low).
// Trees do it with the joints they have for the wind (wind, weather.js). Alive is whatever is a figure (figures.js) or a creature (sprites.js). together: whatever is drawn in there bows as one, by the first drawing in it that is alive: a man and his phone, say
const BOW = { deep: 0, x: 0 }, bowing = () => BOW.deep > .01;
// and nobody moves while they bow: time stands still for whoever is alive (livingTime: what the scene draws them with). Afterwards theirs runs a little faster until it has caught up, or at once when something new begins. held: the show with the bow in it is still on
const STILL = { lag: 0, seen: 0, held: false, at: null };
const livingTime = (t) => {
  const s = STILL, dt = clamp(t - s.seen, 0, .2);
  s.seen = t;
  if (bowing()) {
    s.at ??= t - dt - s.lag; // always exactly the same moment, or whoever has just come down would be up in the air again
    s.lag = t - s.at;
    s.held = true;
    return s.at;
  }
  s.at = null;
  if (s.lag) {
    s.held &&= engaged();
    s.lag = !s.held && engaged() ? 0 : Math.max(0, s.lag - dt * .5);
  }
  return t - s.lag;
};
// but whoever is up in the air just then, or in the middle of a hop, comes down first, and only then holds still and bows. who: their name, t: the time from livingTime, aloft(t): are they in the air? Gives them a time of their own
const LANDINGS = {},
  landed = (who, t, aloft) => {
    const own = LANDINGS[who] ||= { ahead: 0, seen: 0 }, dt = clamp(clock - own.seen, 0, .2);
    own.seen = clock;
    if (!STILL.lag) own.ahead = 0;
    else if (bowing() && aloft(t + Math.min(own.ahead, STILL.lag))) own.ahead += dt;
    return t + Math.min(own.ahead, STILL.lag);
  };
let bent = null; // {px, py, turn, c, s}: around which spot on the screen, and how far
const together = (draw) => {
    if (bent || !bowing()) {
      draw();
      return;
    }
    bent = {};
    draw();
    bent = null;
  },
  // from where to where it stands on the ground: the two rows right above its foot
  standsOn = (p) =>
    p.stands_ ||= (() => {
      const us = Array.from({ length: p.w }, (_, u) => u).filter((u) => [1, 2].some((k) => p.d[(p.oy - k) * p.w + u]));
      return us.length ? [us[0], us[us.length - 1]] : [p.ox, p.ox];
    })(),
  bowOf = (p, x, y, d) => {
    if (!p.alive) return null;
    const [a, b, top] = inked(p),
      wide = b - a,
      tall = p.oy - top,
      hip = tall > wide * 1.2,
      group = wide > 50,
      [heel, toe] = standsOn(p),
      planted = toe - heel < wide * .55, // a bird: its feet stay where they are
      front = planted ? (heel + toe) / 2 : toe;
    const back = !group && !mirror && (BOW.x - lookingAt().M < x) !== d < 0;
    if (back) d = -d;
    const dips = !hip && !group && !planted, turn = group || dips ? 0 : d * BOW.deep * (hip ? 1.15 : Math.min(.45, 9 / wide));
    return {
      x,
      d,
      back,
      px: hip ? x : d > 0 ? x - p.ox + front : x + p.ox - front,
      py: y - (hip ? tall * .46 : group ? tall * .2 : planted ? 2 : 0),
      turn,
      c: Math.cos(turn),
      s: Math.sin(turn),
      low: group ? 1 - .42 * BOW.deep : 1,
      dips,
      legs: tall * .42,
      goes: tall * .34 * BOW.deep,
      rear: d > 0 ? x - p.ox + a : x + p.ox - a,
      long: d * wide,
    };
  },
  // how far down somebody on four legs has gone at x, v above the ground: all the way in front, not at all behind, and the legs themselves only fold
  dipAt = (b, x, v) => b.goes * smooth(.3, .8, (x - b.rear) / b.long) * clamp(v / b.legs);
// K: how far it turns (cosine, sine), and around which dot of the drawing. Only what is above that turns. L says how low it goes, out of 16
const BENT = brush(`
  if (L > 30.) {   // four legs. K: how far down it goes, how long the legs are, from where to where the animal reaches, and the row of its feet
    float back = mod(K.z, 256.), front = floor(K.z / 256.), up = K.w - float(AT.y), down = K.x * smoothstep(.3, .8, (float(AT.x) - back) / (front - back)), low = K.y - down, v_ = up <= 0. ? up : up < low ? up * K.y / low : up + down;
    int y = int(floor(K.w - v_ + .5)); if (y < 0 || y >= BIG.y) discard; int c = sprite(ivec2(AT.x, y)); if (c == 0) discard; solid(ink(c), c); return;
  }
  vec2 at = vec2(AT) + .5 - vec2(HOW.x & 65535u, HOW.x >> 16), q = (at - K.zw) * vec2(1., 16. / L); ivec2 big = ivec2(HOW.w & 65535u, HOW.w >> 16); vec2 from = vec2(q.x * K.x + q.y * K.y, q.y * K.x - q.x * K.y) + K.zw; ivec2 p = ivec2(floor(from)); int v = 0;
  if (from.y <= K.w + .5 && p.x >= 0 && p.y >= 0 && p.x < big.x && p.y < big.y) v = sprite(p);
  if (v == 0) { p = ivec2(floor(at)); if (at.y > K.w && p.x >= 0 && p.y >= 0 && p.x < big.x && p.y < big.y) v = sprite(p); }
  if (v == 0) discard; solid(ink(v), v);`);
const bend = (p, x, left, top, d, inks, b) => {
  const { w, h } = p;
  if (b.dips) {
    const [a, c] = inked(p), was = bent;
    bent = null;
    BENT(left, top, w, h, { art: p, row: inks, k: [b.goes, b.legs, a + c * 256, p.oy], l: 32, flip: d < 0 });
    bent = was;
    return;
  }
  const px = d > 0 ? b.px - left : left + w - 1 - b.px,
    py = b.py - top,
    s = b.s * d,
    [u, v, wide, tall] = boundsOf(
      [[0, 0], [w, 0], [0, h], [w, h]].map(([u, v]) => [
        (u - px) * b.c - (v - py) * s + px,
        (u - px) * s + (v - py) * b.c + py,
      ]).concat([[0, 0], [w, h]]),
    );
  const from = d > 0 ? left + u : left + w - u - wide, was = bent;
  bent = null; // this one has done its turning already
  BENT(from, top + v, wide, tall, {
    art: p,
    row: inks,
    c: (-u | -v << 16) >>> 0,
    c2: (w | h << 16) >>> 0,
    k: [b.c, s, px, py],
    l: 16 * b.low,
    flip: d < 0,
  });
  bent = was;
};
// where a dot of somebody is while they bow: a hand, say, at (u, v) from where they stand, in the drawing
const bowed = (p, x, y, d, [u, v]) => {
  const b = bowing() && bowOf(p, x, y, d);
  if (!b) return [x + d * u, y + v];
  if (b.dips) return [x + b.d * u, y + v + Math.round(dipAt(b, x + b.d * u, -v))];
  const dx = x + b.d * u - b.px, dy = (y + v - b.py) * b.low;
  return dy < 0 ? [Math.round(b.px + dx * b.c - dy * b.s), Math.round(b.py + dx * b.s + dy * b.c)] : [x + b.d * u, y + v];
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
  const signs_ = !!p.redraw; // whatever has words on it wants to be read: as long as a gag is on, no leaves in front of it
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
  if (signs_ && !(FOOT & 1) && staged()) notice(left, left + w, top, (FOOT >> 1) - 64);
  const b = !bowing() ? null : bent ? bent.c ? bent : Object.assign(bent, bowOf(p, x, y, d)) : bowOf(p, x, y, d);
  if (b?.c) {
    const way = b.back ? -d : d;
    bend(p, x, way > 0 ? x - ox : x + ox - w + 1, top, way, inks, b);
  } else stroke(1, left, top, w, h, 0, 16, NOTHING, 0, at.u, at.v, row, d < 0, false);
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
