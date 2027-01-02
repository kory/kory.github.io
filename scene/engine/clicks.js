/* ---------- clicks: which areas can be clicked, what they do, and who gives hints ---------- */
// Every frame records the clickable areas. A click finds the topmost one.
let ZONES = [],
  DRAWN = [],
  sayings = [],
  bits = [];
const poked = {},
  // shape(x, y, miss): for objects that fill only a small part of their box, such as an arch. Whether this spot is on it, or at most this many dots beside it.
  zone = (name, x0, y0, x1, y1, shape) =>
    ZONES.push(
      mirror
        ? { name, x0: mirror - x1, y0, x1: mirror - x0, y1, shape }
        : { name, x0, y0, x1, y1, shape },
    ),
  ago = (name) => clock - (poked[name] ?? -99);
const zoneAt = (name, x, y, wide, up, down) => zone(name, x - wide, y - up, x + wide, y + down); // An area around somebody's feet.
// Makes everything drawn inside clickable under this name, in the size in which it is drawn. An area defined inside with zone or zoneAt takes precedence.
const named = (name, draw) => {
  const before = ZONES.length,
    it = measured(() => playsPart(null, name, draw));
  if (it && !ZONES.some((z, i) => i >= before && z.name === name)) {
    ZONES.push({ name, x0: it[0], y0: it[1], x1: it[2], y1: it[3] });
  }
};
// A further part of something that already has an area, such as a slide added to the birdbath. A click there counts for the whole.
const moreOf = (name, ...box) => {
  zone(name, ...box);
  ZONES[ZONES.length - 1].more = true;
};
const zoneOf = (name) => ZONES.find((z) => z.name === name && !z.more),
  middle = (z) => z.head ?? (z.x0 + z.x1) / 2; // head: the position of the head, if it isn't in the middle.
const spotAt = (name, off, x0, y0, x1, y1) => zone(name, x0 - off, y0 + oy, x1 - off, y1 + oy);
// Leaves never block a click: whatever is behind them comes first. A near miss counts as well.
// First, the last drawing that has a dot at this spot (DRAWN), unless the depth shows that something nearer covers it. Leaves are ignored. Its area is the one with a similar outline.
// The part of the sheet that isn't empty.
const drawnOn = ({ p, left, top, flip }, u, v) => {
    const a = Math.floor(u) - left,
      b = Math.floor(v) - top;
    return a >= 0 && b >= 0 && a < p.w && b < p.h && p.d[b * p.w + (flip ? p.w - 1 - a : a)];
  },
  inked = (p) =>
    (p.inked ||= (() => {
      let a = p.w,
        b = 0,
        c = p.h,
        e = 0;
      for (let v = 0; v < p.h; v++) {
        for (let u = 0; u < p.w; u++) {
          if (p.d[v * p.w + u]) {
            a = Math.min(a, u);
            b = Math.max(b, u);
            c = Math.min(c, v);
            e = Math.max(e, v);
          }
        }
      }
      return [a, b, c, e];
    })());
const boxOf = ({ p, left, top, flip }) => {
  const [a, b, c, e] = inked(p),
    u = left + (flip ? p.w - 1 - b : a);
  return { x0: u, x1: u + b - a + 1, y0: top + c, y1: top + e + 1 };
};
const alike = (a, b) => {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0),
    h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0),
    both = w > 0 && h > 0 ? w * h : 0;
  return (
    (both / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0))) *
    Math.sqrt(both / Math.max((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)))
  );
};
function visibleAt(x, y, deep, fits, hidden) {
  x |= 0;
  y |= 0;
  const leaves = TREES.some((T) => T.deep === deep && !T.solid);
  for (let i = DRAWN.length - 1; i >= 0; i--) {
    if (!drawnOn(DRAWN[i], x, y)) continue;
    if (!leaves && deep !== undefined && DRAWN[i].deep !== deep) return null;
    const box = boxOf(DRAWN[i]);
    let best = null,
      most = 0.3;
    for (const z of ZONES) {
      if (z.tree || z.shape || hidden(z)) continue; // The dot belongs to this drawing, so it may lie outside the area. A car can be taller than its area, for example.
      const k = alike(box, z);
      if (k >= most) {
        most = k;
        best = z;
      }
    }
    // Somebody who is part of a larger drawing and has only an area comes before that drawing.
    const inside =
      best &&
      ZONES.findLast(
        (z, n) =>
          !z.tree &&
          n > ZONES.indexOf(best) &&
          x >= z.x0 &&
          x <= z.x1 &&
          y >= z.y0 &&
          y <= z.y1 &&
          z.x0 >= box.x0 - 2 &&
          z.x1 <= box.x1 + 2 &&
          z.y0 >= box.y0 - 4 &&
          fits(z) &&
          !DRAWN.some((o) => o !== DRAWN[i] && alike(boxOf(o), z) > 0.3),
      );
    return inside || best;
  }
  return null;
}
function findZone(x, y, { deep, around } = whatIsAt(x, y)) {
  // The second argument is what is there, if it is already known.
  const over = (z, miss) =>
      x >= z.x0 - miss &&
      x <= z.x1 + miss &&
      y >= z.y0 - miss &&
      y <= z.y1 + miss &&
      (!z.shape || z.shape(x, y, miss)),
    top = (test) => {
      for (let i = ZONES.length - 1; i >= 0; i--) if (test(ZONES[i])) return ZONES[i];
      return null;
    };
  const leafy = (z) => !around || around.filter((d) => d === z.deep).length > 1; // It belongs to that tree, or is right next to one of its leaves.
  const hidden = (z) =>
    z.behind !== undefined &&
    [
      [0, 0],
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ].every(([a, b]) => SHEETS[0].at((x + a + z.behind) | 0, (y + b - oy) | 0)); // It is behind a house or a tree. Wires and poles are too thin to count.
  return (
    (deep !== undefined &&
      top((z) => z.deep === deep && (!z.tree || z.tree.solid) && over(z, 0))) || // The area states its own depth, and the picture shows that depth here.
    visibleAt(x, y, deep, (z) => over(z, 3) && !hidden(z), hidden) ||
    top((z) => !z.tree && over(z, 0) && !hidden(z)) ||
    top((z) => z.tree && over(z, 0) && leafy(z)) ||
    top((z) => !z.tree && over(z, 3) && !hidden(z))
  );
}
// The reactions to clicks. The full name is tried first (car6), then the name without its number (car). Each function receives n (the name), i (the number), z (the area), cx, cy (its middle), and x, y (the click).
// Each file adds its own with clicks({name: reaction, ...}).
const CLICK = {},
  FROMKIT = new Set(),
  // Two things with the same name would answer for each other, so that is an error. A scene may replace an answer from the kit.
  newName = (name) => {
    if (name in CLICK && !FROMKIT.has(name)) {
      throw new Error(`'${name}' can be clicked already: one of the two needs another name`);
    }
    if (FILE.startsWith('kit/')) FROMKIT.add(name);
  },
  clicks = (more) => {
    if (DEV) {
      for (const name of Object.keys(more)) newName(name);
    }
    Object.assign(CLICK, more);
  };
// Registers a hint: a name, the number of clicks, and the text. again: even after it was found. passing: it won't be here for long, so it comes first. first: a lower number comes earlier. when: a condition.
const TAP = matchMedia('(pointer: coarse)').matches ? 'TAP' : 'CLICK',
  HINTS = [],
  hintAt = (name, times, text, more) => {
    HINTS.push({ name, times, text, first: 99, ...more });
    HINTS.sort((a, b) => a.first - b.first);
  };
// Until the first click that does something, somebody mentions that everything can be clicked, and now and then something glints.
// The glinting happens on every visit until the first click (touched). The words only appear for visitors who have never clicked anything.
let tellAt = 0.3,
  glintAt = 0.5,
  touched = false;
const invite = () => {
  const near = ZONES.filter(
      (z) => !z.tree && z.x0 > 12 && z.x1 < W - 12 && z.y1 < H - 4 && !SCENE.shy.test(z.name),
    ),
    who = somebody();
  if (GAGBOOK.hints && !triedIt() && clock > tellAt && who) {
    idly(`PSST! ${TAP} ON ANYTHING!`, who, true);
    sayings[sayings.length - 1].life = 9;
    tellAt = clock + 28;
    hush();
  }
  if (!touched && clock > glintAt && near.length) {
    const z = near[(Math.random() * near.length) | 0];
    sparkle(middle(z), z.y0 + 2, 7, [5, 12], [0.7, 1.2]);
    glintAt = clock + 0.9;
  }
};
// Later, people in the scene give hints about gags that are visible and haven't been found. The object glints while they speak.
const presses = {},
  visible = (z) => z && onScreen(middle(z), -10) && z.y1 > 4 && z.y0 < H - 6,
  somebody = (free = () => true) => SCENE.hosts.find((n) => visible(zoneOf(n)) && free(n)),
  zoneLike = (name) =>
    ZONES.find((z) => (z.name === name || z.name.replace(/\d+$/, '') === name) && visible(z));
let nudgeAt = 9,
  told = [];
const nudge = () => {
  if (clock < nudgeAt || !GAGBOOK.hints) return;
  const open = HINTS.filter(
      (h) =>
        (!h.when || h.when()) &&
        !(h.gag?.dry && HOMETIME.rain) &&
        !(h.gag && (wrongTime(h.gag) || !belongsHere(h.gag))) &&
        (h.gag ? h.again || !h.gag.found : (presses[h.name] || 0) < h.times) &&
        zoneLike(h.name),
    ),
    fresh = open.filter((h) => !told.includes(h)),
    from = fresh.length ? fresh : open,
    pick = (told.length && from.find((h) => h.passing)) || from[0];
  if (!pick) {
    nudgeAt = clock + 5;
    return;
  }
  const who = somebody(
    (n) => !n.startsWith(pick.name) && !sayings.some((b) => b.name === n && b.t0 <= clock),
  );
  if (!who) {
    nudgeAt = clock + 1;
    return;
  }
  if (!fresh.length) told = [];
  told.push(pick);
  idly(pick.text, who, true);
  sayings[sayings.length - 1].life += 2;
  const z = zoneLike(pick.name);
  for (const wait of [0.3, 1.5, 2.7])
    sparkle(middle(z), z.y0 + 3, 9, [8, 18], [0.7, 1.2], undefined, wait);
  nudgeAt = clock + 14;
};
// Nobody thinks aloud or gives hints during a gag. Anybody who was speaking stops.
const quiet = () => {
  if (!showtime()) return false;
  sayings = sayings.filter((b) => !b.idle);
  chatAt = Math.max(chatAt, clock + 4);
  nudgeAt = Math.max(nudgeAt, clock + 6);
  return true;
};
const idly = (text, who, hint = false) => {
  // hint: uses the blue paper with the light bulb (bubbles.js).
  say(text, who);
  Object.assign(sayings[sayings.length - 1], { idle: true, hint });
};
let chatAt = 4;
// Now and then, somebody thinks aloud.
const chatter = () => {
  if (quiet()) return;
  if (SCENE.opens && !OPENED.done && clock > 0.3 && visible(zoneOf(SCENE.opens[0]))) {
    OPENED.done = true;
    idly(SCENE.opens[1], SCENE.opens[0]);
    tellAt = clock + 3.6;
    hush();
  }
  if (!triedIt() || !touched) invite();
  nudge();
  if (clock < chatAt) return;
  const near = ZONES.filter((z) => TALK[z.name] && z.x0 > 24 && z.x1 < W - 24);
  if (!near.length || sayings.some((b) => TALK[b.name])) {
    chatAt = clock + 2;
    return;
  }
  const z = near[(Math.random() * near.length) | 0];
  idly(nextLine(TALK[z.name], z.name), z.name);
  SCENE.thinks(z.name);
  chatAt = clock + rnd(12, 18);
};
let clickedRow = null; // While a click is being answered: the row on which the clicked thing stands.
function poke(x, y) {
  touched = true;
  const there = whatIsAt(x, y),
    hit = findZone(x, y, there),
    z = hit?.more ? zoneOf(hit.name) || hit : hit;
  if (!z) {
    if (SCENE.missed(x, y)) hasTried();
    return;
  }
  const n = z.name,
    [, kind, i] = n.match(/^(\D+)(\d*)$/),
    does = CLICK[n] || CLICK[kind];
  poked[n] = clock;
  Object.assign(LOOKED, { name: n, at: clock, byMouse: MOUSE.on });
  presses[n] = (presses[n] || 0) + 1;
  if (kind !== n) presses[kind] = (presses[kind] || 0) + 1;
  nudgeAt = Math.max(nudgeAt, clock + 7);
  if (DEV) STAGE.reacting = does && !does.gag ? n : null;
  clickedRow = Math.max(z.y1, there.deep > CLOUDY ? rowOf(there.deep) : 0);
  try {
    if (does) does({ n, i, z, cx: middle(z), cy: (z.y0 + z.y1) / 2, x, y });
  } finally {
    clickedRow = null;
    if (DEV) STAGE.reacting = null;
  }
  if (does) hasTried();
}
