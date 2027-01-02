/* ---------- speech bubbles: where they go, how they avoid each other, and what they look like. What is said, and when, is decided in speech.js ---------- */
// The box of a gag that has just begun: an edge and paper in the gag's colour, a star in the corner, and a soft shine every few seconds. Before that, a stronger colour fills it from the left and shows the progress. K: how long it has been visible, and how much is filled.
const STARGLOW = pack([255, 250, 224]),
  STAR = [
    [0, -2],
    [0, -1],
    [-2, 0],
    [-1, 0],
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [0, 2],
  ],
  TICKET = brush(`
  ivec2 e = min(AT, BIG - 1 - AT); int edge = min(e.x, e.y); if (e.x + e.y < 2 || (float(AT.x) + bay(AT.x, AT.y) * 7. - 3.) / float(BIG.x) > K.y + (K.y >= 1. ? 1. : 0.)) discard; vec2 at = vec2(AT) / vec2(BIG);
  bool rim = edge == 0 || e.x + e.y == 2; float shine_ = K.y < 1. ? 0. : max(0., 1. - abs(float(AT.x) + float(AT.y) * .6 + 24. - mod(K.x * 34., 190.)) / 9.);
vec3 c = rim ? mix(mix(C, vec3(1.), .18), C * .82, at.y) : mix(mix(C2, vec3(1.), K.y < 1. ? .3 : .5), mix(C2, C, K.y < 1. ? .16 : .26), floor(at.y * 4. + bay(AT.x, AT.y)) / 4.); solid(mix(c, vec3(1., 1., .94), shine_ * (rim ? .8 : .55)), 0);`);
let spokenAt = 0;
// A hint has blue paper and a light bulb, in the book as well (kit/gagbook.js).
const HINTPAPER = pack([205, 229, 255]),
  BULB = ['.###.', '#####', '#####', '.###.', '.===.', '.===.', '..=..'];
// Somebody who has to wait gets grey paper with an hourglass, or with the sun or the moon if the gag depends on the time of day.
const WAITPAPER = pack([214, 208, 222]),
  WAITINK = pack([120, 84, 132]),
  SUNLET = ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  MOONLET = ['..##.', '.##..', '##...', '##...', '##..#', '.####', '..##.'],
  HOURGLASS = ['=====', '=###=', '.=#=.', '..=..', '.=.=.', '=###=', '====='];
const picto = (art, x, y) =>
  art.forEach((row, j) =>
    [...row].forEach((dot, i) => {
      if (dot !== '.') {
        put(
          x + i,
          y + j,
          dot === '='
            ? pack([90, 82, 112])
            : pack(i === 1 && j === 1 ? [255, 252, 224] : [250, 178, 40]),
        );
      }
    }),
  );
const PLAINPAPER = pack([255, 246, 230]),
  SAYINK = pack([58, 32, 58]);
function bubbles(t) {
  sayings = sayings.filter((b) => t - b.t0 < b.life);
  const shown = placed(t);
  keptApart(shown, t);
  for (const o of shown) bubble(o, t);
}
// The area of the speaker. Words with a position (at) also stay when the speaker has disappeared.
const speakerOf = ({ name, at }) =>
  zoneOf(name) || (at && { x0: at[0], x1: at[0], y0: at[1], y1: at[1] });
// Above the speaker, or wherever there is room next to the menu.
function placed(t) {
  const shown = [];
  for (const b of sayings) {
    const a = t - b.t0;
    if (
      a < 0 ||
      (!b.aside && sayings.some((o) => o.name === b.name && !o.aside && o.t0 > b.t0 && o.t0 <= t))
    )
      continue;
    const z = speakerOf(b);
    if (!z) continue;
    const s = b.beside,
      at = (b.at && [b.glass ? onGlass(b.at[0]) : b.at[0] + moved(b, b.at[1]), b.at[1]]) || [
        s ? (s < 0 ? z.x0 + 5 : z.x1 - 5) : middle(z),
        z.under ? z.y1 + 4 : z.y0 + (s ? 3 : 0),
      ],
      tint = b.hint || b.waits ? null : markOf(b),
      mark = b.marked ? tint : null,
      w = Math.max(...b.lines.map((l) => l.length)) * 4 + 5 + (b.hint || b.waits ? 8 : 0),
      tall = b.lines.length * 7 + 4,
      pop = a < 0.12 ? 2 : 0;
    let x = clamp(
        at[0] - (s ? (s < 0 ? w - 4 : 4) : w / 2) + b.aside,
        onGlass(1),
        onGlass(W - w - 1),
      ),
      under = b.at ? b.under : z.under, // A zone can have under: true if there is something to see above it.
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
      } // Below the menu, it goes beside the speaker.
    }
    shown.push({ b, x, y, w, tall, at, under, aside, s, mark, tint, from: [x, y] });
  }
  return shown;
}
function keptApart(shown, t) {
  // If two boxes touch, the older one moves up. It stays there as long as the other one exists, even if its speaker walks away and returns.
  const free = shown
      .filter((o) => !o.b.aside && !o.b.at && !o.s && !o.aside)
      .sort((p, q) => q.b.t0 - p.b.t0),
    clash = (p, q) =>
      p.x < q.x + q.w + 1 &&
      p.x + p.w + 1 > q.x &&
      p.y < q.y + q.tall + 3 &&
      p.y + p.tall + 3 > q.y;
  free.forEach((old, i) => {
    const { b, y } = old,
      younger = free.slice(0, i);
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
  // They glide to the new place.
  const glide = 1 - Math.exp(-clamp(t - spokenAt, 0, 0.1) * 14);
  spokenAt = t;
  for (const o of shown) {
    const aim = [o.x - o.from[0], o.y - o.from[1]],
      now = (o.b.moved ||= aim);
    o.b.moved = now.map((v, i) => (Math.abs(aim[i] - v) < 0.1 ? aim[i] : lerp(v, aim[i], glide)));
    o.x = o.from[0] + o.b.moved[0];
    o.y = Math.round(o.from[1] + o.b.moved[1]);
  }
}
function bubble({ b, x, y, w, tall, at, under, aside, s, mark, tint }, t) {
  b.box = [x, y, x + w, y + tall];
  const z = speakerOf(b),
    told = mark || b.hint || b.waits || b.golden,
    faint = b.aside ? 9 : 16,
    solid_ = told ? faint : Math.min(faint, 14),
    filling = b.golden && b.golden[1] < 1,
    paper = b.hint
      ? HINTPAPER
      : b.waits
        ? WAITPAPER
        : filling && tint
          ? tint.empty
          : mark
            ? mark.paper
            : PLAINPAPER;
  const gold =
    b.golden && tint
      ? still.matches
        ? b.golden[1]
        : lerp(...b.golden, smooth(0.1, 0.8, t - b.t0))
      : 0;
  if (gold < 1) {
    if (mark) {
      // The frame in the gag's colour.
      fill(x, x + w, y - 1, y + tall + 1, mark.ink, faint);
      fill(x - 1, x + w + 1, y, y + tall, mark.ink, faint);
    }
    fill(x + 1, x + w - 1, y, y + 1, paper, solid_);
    fill(x, x + w, y + 1, y + tall - 1, paper, solid_);
    fill(x + 1, x + w - 1, y + tall - 1, y + tall, paper, solid_);
  }
  if (gold > 0) {
    TICKET(x - 1, y - 1, w + 2, tall + 2, {
      c: tint.ink,
      c2: gold < 1 ? tint.filled : tint.paper,
      k: [t - b.t0, gold, 0, 0],
    });
  }
  const at_ = clamp(at[0], x + 3, x + w - 5),
    left = x > z.x0;
  for (let j = 0; j < 3 && (aside || !b.aside); j++) {
    // The pointed tail, which gets narrower: [x0, x1, y0, y1].
    const part = aside
      ? [
          left ? x - 3 + j : x + w + 2 - j,
          (left ? x - 3 + j : x + w + 2 - j) + 1,
          y + 6 - j,
          y + 7 + j,
        ]
      : [
          at_ + (s < 0 ? j : 0),
          at_ + (s < 0 ? 3 : 3 - j),
          under ? y - 1 - j : y + tall + j,
          under ? y - j : y + tall + j + 1,
        ];
    const gilt = gold > 0 && part[0] < x + w * gold;
    if (gilt || mark) {
      fill(
        part[0] - (aside ? 0 : 1),
        part[1] + (aside ? 0 : 1),
        part[2] - (aside ? 1 : 0),
        part[3] + (aside ? 1 : 0),
        tint.ink,
      );
    }
    fill(...part, gilt ? (gold < 1 ? tint.filled : tint.paper) : paper, solid_);
  }
  b.lines.forEach((line, n) =>
    words(
      line,
      x + (b.hint || b.waits ? 11 : 3),
      y + 3 + n * 7,
      b.waits && n >= b.plain ? WAITINK : SAYINK,
      faint,
    ),
  );
  if (b.hint) picto(BULB, x + 3, y + 2);
  if (b.waits) picto(b.waits, x + 3, y + 2);
  if (gold >= 1) dots(x + w, y - 1, STAR, STARGLOW);
}
