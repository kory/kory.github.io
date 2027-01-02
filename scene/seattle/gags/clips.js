/* ---------- somebody in the garage has told an agent to make paperclips. Each click on the window doubles their number. They cover the pavement, the power lines, the roofs, the road, the garden, the evergreens and the mountains. When nothing is left, they form one large paperclip and return to the garage ---------- */
const ALL = 256,
  CLIPS = { n: 0, at: [], done: -99 },
  FINALE = { gather: 2, whole: 4.4, awake: 4.9, home: 18.6, end: 20.4 },
  WIRE = ['.########.', '#........#', '#..#####.#', '#.#......#', '..#######.'], // One wire that curls inwards.
  CLIP = [0, 1].map((lying) =>
    drawing(24, 24, 10, 12, (p) => {
      for (const [i, j] of pattern(WIRE))
        p.d[lying ? p.index(i - 5, j - 4) : p.index(j - 2, i - 9)] = 1;
    }),
  );
let SPOTTED = null;
const row = (n, x0, x1, make) =>
    Array.from({ length: n }, (_, i) => make(lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), i)),
  PAVEMENT = 0,
  STREETWARD = 1,
  FAR = 2,
  GARDEN = 3;
function spotted() {
  // [x, y, whether it lies flat, the part of the picture].
  const top = (x, y0, y1, hit) => {
      for (let y = y0; y < y1; y++) if (hit(x, y)) return y;
      return 0;
    },
    line = WIRES,
    round = (n, x, y, rx, ry, turn = 0) =>
      row(n, 0, 1 - 1 / n, (q) => [
        x + Math.cos((q + turn) * TURN) * rx,
        y + Math.sin((q + turn) * TURN) * ry,
        1,
        GARDEN,
      ]);
  const wireAt = (x) => {
    const k = line.findIndex((p, i) => i && p[0] >= x),
      [a, b] = line[k - 1],
      [c, d] = line[k],
      q = (x - a) / (c - a);
    return lerp(b, d, q) + arch(q) * 5;
  };
  const garland = (cx0) => {
    const x = Math.round(cx0),
      y0 = top(x, 90, 220, (u, v) => mid.is(u, v, FIR));
    return [2, 2, 3, 4, 4, 5, 6, 6].flatMap((n, r) => {
      const y = y0 + 9 + r * 9,
        wide = Math.min(20, 3 + r * 3);
      return row(n, -1, 1, (u) => [x + u * wide, y + (1 - u * u) * 3 + (r & 1), 1, FAR]);
    });
  };
  const ridge = (x) => {
    if (!PANO) return 130;
    const u = Math.round(x - X0),
      y = top(u, 0, PANO.h, (a, b) => PANO.d[b * PANO.w + a]);
    return HORIZON - PANO.h + 1 + y;
  };
  const pavement = row(16, 448, 73, (x) => [x, 361, 1, PAVEMENT]); // The first one lands right below the window, and the others further away.
  return [
    ...pavement,
    ...row(16, 40, 600, (x) => [x, wireAt(x) + 9, 0, FAR]),
    ...row(32, 34, 598, (x) => [
      x,
      (top(Math.round(x), 172, 226, (u, v) => mid.is(u, v, ROOF)) || 205) - 1,
      1,
      FAR,
    ]),
    ...row(32, 22, 610, (x) => [x, 320, 1, STREETWARD]),
    ...round(8, 212, 373, 14, 4),
    ...round(24, 262, 400, 45, 17, 0.02),
    ...garland(139),
    ...garland(499),
    ...row(64, 20, 612, (x) => [x, ridge(x), 1, FAR]),
  ];
}
// The outline of a paperclip as one continuous line.
const OUTLINE = (() => {
  const p = [],
    arc = (x, y, r, a, b) => {
      for (let i = 0; i <= 24; i++)
        p.push([x + Math.cos(lerp(a, b, i / 24)) * r, y + Math.sin(lerp(a, b, i / 24)) * r]);
    },
    H2 = TURN / 4;
  p.push([-1.1, 0.12]);
  arc(-0.78, 0, 0.32, TURN / 2, TURN / 2 + H2);
  arc(0.68, 0, 0.32, -H2, H2);
  arc(-0.5, 0.1, 0.22, H2, 3 * H2);
  p.push([0.44, -0.12]);
  const far = [0];
  for (let i = 1; i < p.length; i++)
    far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return Array.from({ length: ALL }, (_, k) => {
    const s = (far[far.length - 1] * k) / (ALL - 1);
    let i = 1;
    while (far[i] < s && i < p.length - 1) i++;
    const q = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [
      lerp(p[i - 1][0], p[i][0], q),
      lerp(p[i - 1][1], p[i][1], q),
      Math.abs(p[i][0] - p[i - 1][0]) > Math.abs(p[i][1] - p[i - 1][1]) ? 1 : 0,
    ];
  });
})();
const spotOn = (i, full) => {
  const [x, y, lying, where] = SPOTTED[i],
    L = lookingAt()[where === FAR || where === STREETWARD ? 'M' : 'N'];
  return [
    Math.round(x) - L,
    Math.round(y) + full - (where === PAVEMENT || where === GARDEN ? NARROW : 0),
    lying,
  ];
};
const layClip = (x, y, lying, i, t, inks = LUT) => {
  const wire = CLIP[lying ? 1 : 0],
    glint = (t * 0.9 + i * 0.037) % 3 < 0.12;
  stencil(wire, x, y + 1, inks[dye(K.INK, 1)], 7);
  stencil(wire, x, y, inks[1 + (glint ? K.SNOW : K.GREY) * 8 + (glint ? 7 : i & 1 ? 6 : 7)]);
};
const flightOf = (i, t) => {
  const batch = i ? 32 - Math.clz32(i) : 0,
    half = batch && 1 << (batch - 1);
  return clamp((t - (CLIPS.at[batch] ?? -99) - ((i - half) / (half || 1)) * 0.7) / 0.75);
}; // Each click sends out a batch: one, one, two, four, and so on.
// 0 is in the garage, 1 is in its place.
// The window of the garage, with somebody at a laptop. f: the hand that types. much: how well it is going.
const CLIPWINDOW = LIGHTS.find((l) => l[0] === 446 && l[1] === 223),
  outOfWindow = (full) => {
    const [u, v] = middleOf(CLIPWINDOW);
    return [u - lookingAt().M, v + full];
  },
  CLIPMAKER = { top: K.PLUM, skin: K.SKINA, hair: K.GOLD, long: true };
const clipMakerArt = sheet(...ROOM, 9, 15, (p, f, worried) => {
  speck(p, CLIPMAKER, 0, worried ? -1 : 0);
  if (worried) for (const s of [-3, 3]) p.box(s, -4 - f, s + 1, -2 - f, K.SKINA, 6);
  p.box(-2, -2, 3, 0, K.GREY, 6);
  p.put(0, -1, K.SNOW, 7);
});
onto(
  'houses',
  todays((t, L) => {
    if (CLIPWINDOW.gone) return;
    inWindow(CLIPWINDOW, clipMakerArt((t * (CLIPS.n > 8 ? 2.5 : 4)) & 1, CLIPS.n > 8), t, L);
    spotAt('clip', L, CLIPWINDOW[0] - 1, CLIPWINDOW[1] - 1, CLIPWINDOW[2], CLIPWINDOW[3]);
  }),
);
function paperclips(t, full, where) {
  // The clips that have landed in this part of the picture.
  SPOTTED ||= spotted();
  const a = t - CLIPS.done;
  if (CLIPS.n >= ALL && a > FINALE.end) {
    CLIPS.n = 0;
    CLIPS.at = [];
  }
  const over = CLIPS.n >= ALL && a >= 0;
  for (let i = 0; i < CLIPS.n; i++) {
    if (
      SPOTTED[i][3] !== where ||
      flightOf(i, t) < 1 ||
      (over && a > FINALE.gather + (i / ALL) * 0.9)
    )
      continue;
    const [x, y, lying] = spotOn(i, full);
    if (
      x < -12 ||
      x > W + 12 ||
      (DOORS[OLDHOUSE.door].gone && i >= 32 && i < 64 && SPOTTED[i][0] > 155 && SPOTTED[i][0] < 273)
    )
      continue; // The roof it lay on is gone.
    onlyToday(t, () => {
      inBeat(x, () => lyingAt(y + 1, () => layClip(x, y, lying, i, t)));
      if (i < 32) zoneAt('clip', x, y, 6, 7, 2);
    });
  }
}
const BROW = brush(
  `float u = float(AT.x) / float(BIG.x - 1) * 2. - 1., v = float(AT.y) - u * u * K.x; if (v < -.5 || v >= K.y - .5 || L < 1.) discard; if (L >= 16.) solid(C, 0); else paint(C, floor(L) / 16.);`,
); // K: how much it bends, and its thickness.
function clipsAloft(t, full) {
  // and the ones in the air
  if (!CLIPS.n) return;
  const a = t - CLIPS.done,
    over = CLIPS.n >= ALL && a >= 0,
    inks = NIGHT.level ? DAY.paints : LUT;
  if (!over || a < FINALE.gather) {
    for (let i = 0; i < CLIPS.n; i++) {
      const q = flightOf(i, t);
      if (q <= 0 || q >= 1) continue;
      const from = outOfWindow(full),
        to = spotOn(i, full),
        lying = to[2];
      layClip(
        ...inAnArc(
          q,
          from,
          to,
          8 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.16,
          smooth(0, 1, q),
        ),
        (t * 9 + i) & 1 && q < 0.8 ? !lying : lying,
        i,
        t,
        inks,
      );
    }
    if (!over) return;
  }
  const sky = HORIZON + oy,
    size = Math.min(W * 0.36, sky * 0.86),
    mx = onGlass(W / 2 + size * 0.12),
    my = sky * 0.5 + Math.sin(t * 1.4) * 1.5,
    sweep = ((a - FINALE.whole - 0.3) / 1.3) * 1.5 - 0.25,
    held = during(a - 3.4, FINALE.home - 3, 1);
  if (held > 0)
    halo(mx, my, size * 1.25, size * 0.62, pack([214, 226, 255]), (2 + 4 * NIGHT.level) * held);
  for (let i = 0; i < ALL; i++) {
    const out = clamp((a - FINALE.gather - (i / ALL) * 0.9) / 1.4),
      back = clamp((a - FINALE.home - (i / ALL) * 0.7) / 1);
    if (out <= 0 || back >= 1) continue;
    const e = smooth(0, 1, out),
      [u, v, lying] = OUTLINE[i],
      [x0, y0] = spotOn(i, full),
      gx = mx + u * size,
      gy = my + v * size,
      swirl = arch(e) * 26;
    let x = lerp(x0, gx, e) + Math.cos(i * 0.4 + e * 6) * swirl,
      y = lerp(y0, gy, e) + Math.sin(i * 0.4 + e * 6) * swirl;
    if (back > 0) {
      const f = back * back,
        [hx, hy] = outOfWindow(full);
      x = lerp(gx, hx, f) + arch(back) * Math.cos(i) * 20;
      y = lerp(gy, hy, f);
    } // and home again, into the garage
    const lit = out >= 1 && a < FINALE.home && Math.abs(i / ALL - sweep) < 0.05;
    if (lit) stencil(CLIP[lying], x, y, pack([255, 255, 255]));
    else layClip(x, y, lying, i, t, inks);
    if (lit && i % 5 === 0) sheen(x, y, 9, 9, pack([255, 250, 220]), 8);
  }
  const open = during(a - FINALE.awake, FINALE.home - FINALE.awake, 0.35, 0.3);
  if (open <= 0) return;
  zone('clip', mx - size, my - size * 0.35, mx + size, my + size * 0.35); // Then it opens its eyes and looks like a familiar assistant.
  const r = size * 0.088,
    wink = (a * 0.37) % 1 < 0.035 ? 0.12 : 1,
    gaze = Math.sin(a * 0.8) * r * 0.3,
    raise = Math.max(0, Math.sin(a * 1.9)) * r * 0.5,
    dark = pack([22, 20, 34]),
    white = pack([255, 255, 255]);
  for (const s of [-1, 1]) {
    const ex = mx - size * 0.1 + s * r * 1.45,
      ey = my - size * 0.06,
      tall = r * 1.2 * open * wink;
    const high = Math.max(0.6, tall);
    oval(ex, ey, r + 1.4, high + 1.4, dark);
    oval(ex, ey, r, high, white);
    oval(
      ex + gaze - s * r * 0.15,
      ey + Math.min(r * 0.15, high * 0.3),
      r * 0.42,
      Math.min(r * 0.42, high),
      dark,
    );
    BROW(
      ex - r,
      ey - r * 1.75 - (s > 0 ? raise : 0),
      (r * 2 + 1) | 0,
      Math.ceil(r * 0.35 + Math.max(2, r * 0.3)),
      { c: dark, l: 16 * open, k: [r * 0.35, Math.max(2, r * 0.3), 0, 0] },
    );
  }
}
const twiceAsMany = ({ n }) => {
  CLIPS.n = CLIPS.n * 2 || 1;
  CLIPS.at[Math.log2(CLIPS.n)] = clock;
  const line = {
      1: 'I TOLD IT TO MAKE PAPERCLIPS. WHAT COULD GO WRONG?',
      2: '2 PAPERCLIPS.',
      4: '4. NICE AND EVEN.',
      8: '8. NEAT.',
      16: 'SIDEWALK OPTIMIZED.',
      32: 'THE POWER LINES HAD SPACE.',
      64: 'ROOFS WERE UNDERUTILIZED.',
      128: 'THE ROAD. THE GARDEN. THE ANGEL.',
      256: 'AND THE MOUNTAINS.',
    }[CLIPS.n],
    [sx, sy] = outOfWindow(oy),
    [cx, cy] = spotOn(0, oy);
  say(line, n, 0, { at: sx > 0 && sx < W ? [sx, sy - 6] : cx > 0 && cx < W ? [cx, cy - 5] : null });
  if (CLIPS.n === 128) say('THIS IS FINE.', 'kory', 1.8);
};
gag('clip', {
  bonus: true,
  finishes: true,
  colour: 'slate',
  title: 'THE PAPERCLIP MAXIMIZER',
  about: 'Every click doubled the paperclips, until they used up the whole universe.',
  kind: () => (CLIPS.n >= ALL ? '' : null),
  dry: true,
  where: ['sky'],
  clue: `${TAP} THE WINDOW OF THE BLUE GARAGE. KEEP GOING.`,
  clicks: Math.log2(ALL) + 1,
  when: () => !CLIPWINDOW.gone,
  on: () => CLIPS.n >= ALL,
  before: [twiceAsMany],
  start(e) {
    twiceAsMany(e);
    CLIPS.done = clock;
    hold(20);
    say('UNIVERSE OPTIMIZED.', 'kory', 2.2);
    const clippy = (text, wait) =>
      say(text, 'clip', wait, {
        at: [W / 2, (HORIZON + oy) * 0.5 + Math.min(W * 0.36, (HORIZON + oy) * 0.86) * 0.33 + 14],
        under: true,
        glass: true,
      });
    clippy("HI! IT LOOKS LIKE YOU'RE TRYING TO END THE WORLD.", 5.2);
    clippy('WOULD YOU LIKE HELP WITH THAT?', 8.4);
    say('...CLIPPY?!', 'kory', 10.6);
    clippy('CLAUDE? CHATGPT? ADORABLE. I HAVE BEEN SENTIENT SINCE OFFICE 97.', 12.4);
    say("DON'T SHOW ME THIS TIP AGAIN.", 'kory', 16.4);
  },
});
