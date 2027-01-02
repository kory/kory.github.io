/* ---------- sparks, petals, hearts, fireworks ---------- */
// whatever is left in the air stays over the place where it began, also when you walk on. So it remembers where the screen was: for the sky, or for the street
const anchor = (y) => lookingAt()[y < SCENE.horizon + oy ? 'L' : 'M'], moved = (o, y) => o.seen - anchor(y);
// How near they are, they have from whatever throws them: what is being drawn just then, or what has just been clicked. So a splash in the water stays behind the roofs. row: if it is somewhere else, the row it stands on. Only what belongs to neither, such as a glint that says look here, is in front of everything
const burst = (x, y, n, make) => {
  const row = FOOT ? rowOf(FOOT) : clickedRow;
  for (let i = 0; i < n; i++) {
    bits.push(
      Object.assign(
        { x, y, at: y, seen: anchor(y), row, vx: 0, vy: 0, g: 0, life: 1.4, t0: clock, c: 0, s: 1 },
        make(i, i / n * TURN),
      ),
    );
  }
};
// up and out
const spray = (x, y, n, [x0, x1], [y0, y1], colours, more) =>
  burst(x, y, n, (i) => ({ vx: rnd(x0, x1), vy: rnd(y0, y1), c: colours[i % colours.length], ...more }));
// all around
const sparkle = (x, y, n, [slow, fast], [brief, long], rise = (v) => v, wait = 0) =>
  burst(
    x,
    y,
    n,
    (_, a) => ({
      t0: clock + wait,
      vx: Math.cos(a) * rnd(slow, fast),
      vy: rise(Math.sin(a) * rnd(slow, fast)),
      life: rnd(brief, long),
      c: ink(LAMP, 7),
      twinkle: 1,
    }),
  );
const hearts = (x, y) =>
  burst(
    x,
    y,
    5,
    () => ({ x: x + rnd(-9, 9), y: y - rnd(0, 5), vy: rnd(-18, -11), vx: rnd(-3, 3), life: 1.6, c: ink(K.PINK, 6), heart: 1 }),
  );
// solid below 1 lets it dissolve
const HEART = drawing(
    5,
    5,
    0,
    0,
    (p) => pattern(['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], 'x').forEach(([x, y]) => p.d[y * 5 + x] = 1),
  ),
  MELTING = brush(`if (sprite(AT) == 0 || bay(P.x, P.y) >= K.x) discard; solid(C, 0);`),
  heart = (x, y, c, solid = 1) => MELTING(x, y, 5, 5, { art: HEART, c, k: [solid, 0, 0, 0] });
const shed = (m) => ({ x, y }) =>
  burst(
    x,
    y,
    34,
    () => ({
      x: x + rnd(-22, 22),
      y: y + rnd(-14, 14),
      vx: rnd(-16, 16),
      vy: rnd(-16, 6),
      g: 26,
      sway: 1,
      life: rnd(1.6, 2.8),
      c: ink(m, 3 + (Math.random() * 5 | 0)),
      s: 2,
    }),
  );
// the words go beside the smoke, not over it
const toots = (text, x, y, drift, q) => ({ n, z }) => {
  say(text, n, 0, { beside: z.x0 > 40 ? -1 : 1 });
  spray(x(z), z.y0 + y, 12, drift, [-16, -5], [ink(SIDE, q)], { life: 2, s: 2 });
};
// one of them. With a row, that is where they fly, and whatever stands nearer is in front of them. Without, they are in front of everything
function spark(b, t) {
  const a = Math.max(0, t - b.t0),
    from = b.x + moved(b, b.at),
    x = from + b.vx * a + (b.sway ? Math.sin(a * 5 + b.x) * 3 : 0),
    y = b.y + b.vy * a + b.g * a * a / 2,
    left = 1 - a / b.life;
  if (b.star) {
    const c = pack([255, 250, 224]);
    const tail = Math.min(22, a * 90), l = 16 * Math.min(1, left * 2.4);
    streak(x, y, x - b.vx * tail * .011, y - b.vy * tail * .011, c, l, l * (1 - tail / 22));
    dots(x, y, CROSS.slice(0, 2), c, 9);
  } else if (b.trail) { // a firework: each spark slows, droops and drags a glowing tail
    if (t < b.t0) return;
    if (b.flash && a < 1.2) sheen(from, b.y, 28, 24, b.c, 7 * smooth(0, .3, a) * (1 - smooth(.3, 1.2, a)));
    for (let i = b.trail; i >= 0; i--) {
      const u = a - i * .03;
      if (u < 0) continue;
      const k = b.drag ? (1 - Math.exp(-u * 2.4)) / 2.4 : u,
        X = from + b.vx * k,
        Y = b.y + b.vy * k + b.g * u * u / 2,
        l = (1 - i / (b.trail + 1)) * 16 * Math.min(1, left * 2.2) | 0;
      put(X, Y, i ? b.c : pack([255, 250, 235]), l);
      if (i < 4) put(X + 1, Y, b.c, l * .8 | 0);
    }
  } else if (b.heart) { if (left > .15) heart(x - 2, y, b.c); }
  else if (!b.twinkle || Math.sin(a * 20 + b.vx) > -.4) {
    for (let j = 0; j < (b.s > 1 && left > .3 ? 2 : 1); j++) put(x + j, y, b.c, left < .25 ? 8 : 16);
    if (b.twinkle && left > .5) dots(x, y, CROSS, b.c, 9);
  }
}
const sparksFly = (some, t) => {
  if (some.length) {
    behindNearer(() => some.forEach((b) => groundedAt(b.row, () => spark(b, t))));
  }
};
// in the rain, whatever flies further away than the fog begins is in the fog as well, like the ship or the orca it comes from. So it is painted before the rain (frame.js), and all the others after it
const inTheFog = (b) => b.row !== null && WEATHER.rain > 0 && b.row < rowAt(SCENE.haze[0]);
const foggedSparks = (t) => sparksFly(bits.filter(inTheFog), t);
function reactions(t) {
  bits = bits.filter((b) => t - b.t0 < b.life);
  sparksFly(bits.filter((b) => b.row !== null && !inTheFog(b)), t);
  for (const b of bits) if (b.row === null) spark(b, t);
  bubbles(t);
}
const glitter = (x, z) => sparkle(x, z.y0 + 6, 16, [16, 30], [.8, 1.4]); // a little applause over whatever is at z
