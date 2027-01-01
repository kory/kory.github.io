/* ---------- everybody bows. Whoever wants that sets BOW (a gag does), and the rest happens by itself: blit asks for every drawing that is alive ---------- */
// Whoever is alive can bow (deep: how far, 0 to 1; x: before whom, in the world, for the trees). Everybody turns to face that spot (back: this one had to turn round for it), and people bend at the hip. An animal on four legs goes down in front (dips): its front legs fold, and everything above them comes down. A bird tips forward over its feet, and a whole group in one drawing, seen from the front, lowers its heads (low).
// Trees do it with the joints they have for the wind (wind, weather.js). Alive is whatever is a figure (figures.js) or a creature (sprites.js). together: whatever is drawn in there bows as one, by the first drawing in it that is alive: a man and his phone, say
const BOW = { deep: 0, x: 0 }, bowing = () => BOW.deep > .01;
// and nobody moves while they bow: time stands still for whoever is alive (livingTime: what the scene draws them with). Afterwards theirs runs a little faster until it has caught up, or at once when something new begins. held: the show with the bow in it is still on
const STILL = { lag: 0, held: false, at: null };
const livingTime = (t) => {
  const s = STILL, dt = tick(s, t);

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
    const own = LANDINGS[who] ||= { ahead: 0 }, dt = tick(own, clock);
    if (!STILL.lag) own.ahead = 0;
    else if (bowing() && aloft(t + Math.min(own.ahead, STILL.lag))) own.ahead += dt;
    return t + Math.min(own.ahead, STILL.lag);
  };
let bent = null; // somebody who bows just now (bowOf), and whatever belongs to them; {} until the first of it that is alive has been drawn
const together = (draw) => {
    if (bent || !bowing()) {
      draw();
      return;
    }
    forNow(() => {
      bent = {};
      draw();
    });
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
// four legs. K: how far down it goes, how long the legs are, and the row of its feet. K2: from where to where the animal reaches
const DIPPED = brush(`
  float back = K2.x, front = K2.y, up = K.z - float(AT.y), down = K.x * smoothstep(.3, .8, (float(AT.x) - back) / (front - back)), low = K.y - down, v_ = up <= 0. ? up : up < low ? up * K.y / low : up + down;
  int y = int(floor(K.z - v_ + .5)); if (y < 0 || y >= BIG.y) discard; int c = sprite(ivec2(AT.x, y)); if (c == 0) discard; solid(ink(c), c);`);
// everybody else. K: how far it turns (cosine, sine), and around which dot of the drawing. K2: where the drawing begins in the box, and how big it is. Only what is above that turns. L says how low it goes, out of 16
const BENT = brush(`
  vec2 at = vec2(AT) + .5 - K2.xy, q = (at - K.zw) * vec2(1., 16. / L); ivec2 big = ivec2(K2.zw); vec2 from = vec2(q.x * K.x + q.y * K.y, q.y * K.x - q.x * K.y) + K.zw; ivec2 p = ivec2(floor(from)); int v = 0;
  if (from.y <= K.w + .5 && p.x >= 0 && p.y >= 0 && p.x < big.x && p.y < big.y) v = sprite(p);
  if (v == 0) { p = ivec2(floor(at)); if (at.y > K.w && p.x >= 0 && p.y >= 0 && p.x < big.x && p.y < big.y) v = sprite(p); }
  if (v == 0) discard; solid(ink(v), v);`);
const bend = (p, x, left, top, d, inks, b) => {
  const { w, h } = p;
  if (b.dips) {
    const [a, c] = inked(p);
    forNow(() => {
      bent = null;
      DIPPED(left, top, w, h, { art: p, row: inks, k: [b.goes, b.legs, p.oy, 0], k2: [a, c, 0, 0], flip: d < 0 });
    });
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
  const from = d > 0 ? left + u : left + w - u - wide;
  forNow(() => {
    bent = null; // this one has done its turning already
    BENT(from, top + v, wide, tall, {
      art: p,
      row: inks,
      k2: [-u, -v, w, h],
      k: [b.c, s, px, py],
      l: 16 * b.low,
      flip: d < 0,
    });
  });
};
// and a stroke that belongs to somebody who bows goes along with them (stroke, gpu.js): where it is then, and whether it is turned round
const bentStroke = (x, y, w, h, flip) => {
  if (bent.back) {
    x = 2 * bent.x - x - w + 1;
    flip = !flip;
  }
  const dx = x + w / 2 - bent.px, dy = (y + h / 2 - bent.py) * bent.low;
  if (bent.dips) y += Math.round(dipAt(bent, x + w / 2, bent.py - y - h / 2));
  else if (dy < 0) {
    x += Math.round(dx * bent.c - dy * bent.s - dx);
    y += Math.round(dx * bent.s + dy * bent.c - dy / bent.low);
  }
  return [x, y, flip];
};
// where a dot of somebody is while they bow: a hand, say, at (u, v) from where they stand, in the drawing
const bowed = (p, x, y, d, [u, v]) => {
  const b = bowing() && bowOf(p, x, y, d);
  if (!b) return [x + d * u, y + v];
  if (b.dips) return [x + b.d * u, y + v + Math.round(dipAt(b, x + b.d * u, -v))];
  const dx = x + b.d * u - b.px, dy = (y + v - b.py) * b.low;
  return dy < 0 ? [Math.round(b.px + dx * b.c - dy * b.s), Math.round(b.py + dx * b.s + dy * b.c)] : [x + b.d * u, y + v];
};
