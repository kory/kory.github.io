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
// a golden ticket: a gag has just begun. An edge and paper in the colour of that gag, a star on the corner, and every few seconds a soft shine passes over it. Until then only a part of it is filled in, from the left, in a stronger colour than the rest, so that one sees at a glance how far it is. K: how long it has been there, and how much of it is filled in
const STARGLOW = pack([255, 250, 224]),
  STAR = [[0, -2], [0, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 1], [0, 2]],
  TICKET = brush(`
  ivec2 e = min(AT, BIG - 1 - AT); int edge = min(e.x, e.y); if (e.x + e.y < 2 || (float(AT.x) + bay(AT.x, AT.y) * 7. - 3.) / float(BIG.x) > K.y + (K.y >= 1. ? 1. : 0.)) discard; vec2 at = vec2(AT) / vec2(BIG);
  bool rim = edge == 0 || e.x + e.y == 2; float shine_ = K.y < 1. ? 0. : max(0., 1. - abs(float(AT.x) + float(AT.y) * .6 + 24. - mod(K.x * 34., 190.)) / 9.);
vec3 c = rim ? mix(mix(C, vec3(1.), .18), C * .82, at.y) : mix(mix(C2, vec3(1.), K.y < 1. ? .3 : .5), mix(C2, C, K.y < 1. ? .16 : .26), floor(at.y * 4. + bay(AT.x, AT.y)) / 4.); solid(mix(c, vec3(1., 1., .94), shine_ * (rim ? .8 : .55)), 0);`);
let spokenAt = 0;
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
  sayings = sayings.filter((b) => t - b.t0 < b.life);
  const plain = pack([255, 246, 230]), dark = pack([58, 32, 58]);
  const shown = [];
  for (const b of sayings) {
    const a = t - b.t0;
    if (a < 0 || !b.aside && sayings.some((o) => o.name === b.name && !o.aside && o.t0 > b.t0 && o.t0 <= t)) continue;
    const z = zoneOf(b.name);
    if (!z) continue;
    const s = b.beside,
      at = b.at && [b.glass ? onGlass(b.at[0]) : b.at[0] + moved(b, b.at[1]), b.at[1]] ||
        [s ? s < 0 ? z.x0 + 5 : z.x1 - 5 : middle(z), z.under ? z.y1 + 4 : z.y0 + (s ? 3 : 0)],
      tint = b.hint || b.waits ? null : markOf(b),
      mark = b.marked ? tint : null,
      w = Math.max(...b.lines.map((l) => l.length)) * 4 + 5 + (b.hint || b.waits ? 8 : 0),
      tall = b.lines.length * 7 + 4,
      pop = a < .12 ? 2 : 0;
    let x = clamp(at[0] - (s ? s < 0 ? w - 4 : 4 : w / 2) + b.aside, onGlass(1), onGlass(W - w - 1)),
      under = b.at ? b.under : z.under, // a zone may say under: true, if there is something to see above it
      y = Math.round(Math.max(1, (under ? at[1] : at[1] - tall - 4) - b.up + pop)),
      aside = false;
    for (const [x0, y0, x1, y1] of signs(t)) {
      if (x < x1 && x + w > x0 && y < y1 && y + tall + 3 > y0) {
        if (y0 > H / 2) y = Math.round(y0 - tall - 5);
        else {
          y = Math.round(y1 + 3);
          if (y + tall > z.y0) {
            aside = true;
            x = z.x1 + 5 + w < W ? z.x1 + 5 : z.x0 - 5 - w;
          }
        }
      } // under the menu: beside whoever is talking, instead of above
    }
    shown.push({ b, x, y, w, tall, at, under, aside, s, mark, tint, from: [x, y] });
  }
  // if two boxes touch, the older one moves up out of the way, and stays up for as long as the other is there, even if its speaker walks off and comes back
  const free = shown.filter((o) => !o.b.aside && !o.b.at && !o.s && !o.aside).sort((p, q) => q.b.t0 - p.b.t0),
    clash = (p, q) => p.x < q.x + q.w + 1 && p.x + p.w + 1 > q.x && p.y < q.y + q.tall + 3 && p.y + p.tall + 3 > q.y;
  free.forEach((old, i) => {
    const { b, y } = old, younger = free.slice(0, i);
    b.over = (b.over || []).filter((o) => younger.some((q) => q.b === o));
    if (!b.over.length) b.lifted = 0;
    old.y = Math.max(1, y - b.lifted);
    for (const q of younger) {
      if (!clash(old, q)) continue;
      if (!b.over.includes(q.b)) b.over.push(q.b);
      b.lifted = Math.max(b.lifted, y - (q.y - old.tall - 4));
      old.y = Math.max(1, y - b.lifted);
    }
  });
  // and they glide there
  const glide = 1 - Math.exp(-clamp(t - spokenAt, 0, .1) * 14);
  spokenAt = t;
  for (const o of shown) {
    const aim = [o.x - o.from[0], o.y - o.from[1]], now = o.b.moved ||= aim;
    o.b.moved = now.map((v, i) => Math.abs(aim[i] - v) < .1 ? aim[i] : lerp(v, aim[i], glide));
    o.x = o.from[0] + o.b.moved[0];
    o.y = Math.round(o.from[1] + o.b.moved[1]);
  }
  for (const { b, x, y, w, tall, at, under, aside, s, mark, tint } of shown) {
    b.box = [x, y, x + w, y + tall];
    const z = zoneOf(b.name),
      told = mark || b.hint || b.waits || b.golden,
      faint = b.aside ? 9 : 16,
      solid_ = told ? faint : Math.min(faint, 14),
      filling = b.golden && b.golden[1] < 1,
      paper = b.hint ? HINTPAPER : b.waits ? WAITPAPER : filling && tint ? tint.empty : mark ? mark.paper : plain;
    const gold = b.golden && tint ? still.matches ? b.golden[1] : lerp(...b.golden, smooth(.1, .8, t - b.t0)) : 0;
    if (gold < 1) {
      if (mark) { // a frame in its colour
        fill(x, x + w, y - 1, y + tall + 1, mark.ink, faint);
        fill(x - 1, x + w + 1, y, y + tall, mark.ink, faint);
      }
      fill(x + 1, x + w - 1, y, y + 1, paper, solid_);
      fill(x, x + w, y + 1, y + tall - 1, paper, solid_);
      fill(x + 1, x + w - 1, y + tall - 1, y + tall, paper, solid_);
    }
    if (gold > 0) {
      TICKET(x - 1, y - 1, w + 2, tall + 2, { c: tint.ink, c2: gold < 1 ? tint.filled : tint.paper, k: [t - b.t0, gold, 0, 0] });
    }
    const at_ = clamp(at[0], x + 3, x + w - 5), left = x > z.x0;
    for (let j = 0; j < 3 && (aside || !b.aside); j++) { // the little tail, narrower and narrower: [x0, x1, y0, y1]
      const part = aside
        ? [left ? x - 3 + j : x + w + 2 - j, (left ? x - 3 + j : x + w + 2 - j) + 1, y + 6 - j, y + 7 + j]
        : [at_ + (s < 0 ? j : 0), at_ + (s < 0 ? 3 : 3 - j), under ? y - 1 - j : y + tall + j, under ? y - j : y + tall + j + 1];
      const gilt = gold > 0 && part[0] < x + w * gold;
      if (gilt) {
        fill(
          part[0] - (aside ? 0 : 1),
          part[1] + (aside ? 0 : 1),
          part[2] - (aside ? 1 : 0),
          part[3] + (aside ? 1 : 0),
          tint.ink,
        );
      }
      if (!gilt && mark) {
        fill(
          part[0] - (aside ? 0 : 1),
          part[1] + (aside ? 0 : 1),
          part[2] - (aside ? 1 : 0),
          part[3] + (aside ? 1 : 0),
          mark.ink,
        );
      }
      fill(...part, gilt ? gold < 1 ? tint.filled : tint.paper : paper, solid_);
    }
    b.lines.forEach((line, n) =>
      words(line, x + (b.hint || b.waits ? 11 : 3), y + 3 + n * 7, b.waits && n >= b.plain ? WAITINK : dark, faint)
    );
    if (b.hint) picto(BULB, x + 3, y + 2);
    if (b.waits) picto(b.waits, x + 3, y + 2);
    if (gold >= 1) dots(x + w, y - 1, STAR, STARGLOW);
  }
}
// a hint is on blue paper, and has a light bulb on it. In the book, too (kit/gagbook.js)
const HINTPAPER = pack([205, 229, 255]), BULB = ['.###.', '#####', '#####', '.###.', '.===.', '.===.', '..=..'];
// and whoever has to wait for something is on grey paper, with an hourglass. Or with the sun or the moon, if it only happens then
const WAITPAPER = pack([214, 208, 222]),
  WAITINK = pack([120, 84, 132]),
  SUNLET = ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  MOONLET = ['..##.', '.##..', '##...', '##...', '##..#', '.####', '..##.'],
  HOURGLASS = ['=====', '=###=', '.=#=.', '..=..', '.=.=.', '=###=', '====='];
const picto = (art, x, y) =>
  art.forEach((row, j) =>
    [...row].forEach((dot, i) => {
      if (dot !== '.') {
        put(x + i, y + j, dot === '=' ? pack([90, 82, 112]) : pack(i === 1 && j === 1 ? [255, 252, 224] : [250, 178, 40]));
      }
    })
  );
const glitter = (x, z) => sparkle(x, z.y0 + 6, 16, [16, 30], [.8, 1.4]); // a little applause over whatever is at z
