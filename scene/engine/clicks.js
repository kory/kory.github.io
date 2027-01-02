/* ---------- clicking: what is where, what it does, and who lets slip that there is something to find ---------- */
// clicking. Every frame notes where things are; a click finds the topmost one
let ZONES = [], DRAWN = [], sayings = [], bits = [];
const poked = {},
  // shape(x, y, miss): for whatever fills little of its box, like an arch: is this spot on it, or no more than so many dots beside it?
  zone = (name, x0, y0, x1, y1, shape) =>
    ZONES.push(mirror ? { name, x0: mirror - x1, y0, x1: mirror - x0, y1, shape } : { name, x0, y0, x1, y1, shape }),
  ago = (name) => clock - (poked[name] ?? -99);
const zoneAt = (name, x, y, wide, up, down) => zone(name, x - wide, y - up, x + wide, y + down); // around somebody's feet
// or without saying where: whatever is drawn in there can be clicked by that name, as large as it turns out to be. If an area is given by hand in there as well (zone, zoneAt), then that is the one
const named = (name, draw) => {
  const before = ZONES.length, it = measured(() => playsPart(null, name, draw));
  if (it && !ZONES.some((z, i) => i >= before && z.name === name)) {
    ZONES.push({ name, x0: it[0], y0: it[1], x1: it[2], y1: it[3] });
  }
};
// one more piece of something that has a zone already: a slide that was added to the birdbath. A click there is a click on the whole
const moreOf = (name, ...box) => {
  zone(name, ...box);
  ZONES[ZONES.length - 1].more = true;
};
const zoneOf = (name) => ZONES.find((z) => z.name === name && !z.more), middle = (z) => z.head ?? (z.x0 + z.x1) / 2; // head: where whoever it is has their head, if that isn't in the middle
const spotAt = (name, off, x0, y0, x1, y1) => zone(name, x0 - off, y0 + oy, x1 - off, y1 + oy);
// Leaves and blossoms (a zone with a tree) never get in the way: whoever is behind them comes first. A near miss counts too
// First of all whatever is really there: the last thing that was drawn on this very dot (DRAWN), unless the depth map says that something nearer has covered it since. Leaves don't count. Its zone is the one with about the same outline
// the part of the sheet that isn't empty
const drawnOn = ({ p, left, top, flip }, u, v) => {
    const a = Math.floor(u) - left, b = Math.floor(v) - top;
    return a >= 0 && b >= 0 && a < p.w && b < p.h && p.d[b * p.w + (flip ? p.w - 1 - a : a)];
  },
  inked = (p) =>
    p.inked ||= (() => {
      let a = p.w, b = 0, c = p.h, e = 0;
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
    })();
const boxOf = ({ p, left, top, flip }) => {
  const [a, b, c, e] = inked(p), u = left + (flip ? p.w - 1 - b : a);
  return { x0: u, x1: u + b - a + 1, y0: top + c, y1: top + e + 1 };
};
const alike = (a, b) => {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0),
    h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0),
    both = w > 0 && h > 0 ? w * h : 0;
  return both / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)) *
    Math.sqrt(both / Math.max((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)));
};
function visibleAt(x, y, deep, fits, hidden) {
  x |= 0;
  y |= 0;
  const leaves = TREES.some((T) => T.deep === deep && !T.solid);
  for (let i = DRAWN.length - 1; i >= 0; i--) {
    if (!drawnOn(DRAWN[i], x, y)) continue;
    if (!leaves && deep !== undefined && DRAWN[i].deep !== deep) return null;
    const box = boxOf(DRAWN[i]);
    let best = null, most = .3;
    for (const z of ZONES) {
      if (z.tree || z.shape || hidden(z)) continue; // the dot is part of this drawing, so it needn't be inside the zone as well: a car may be taller than that
      const k = alike(box, z);
      if (k >= most) {
        most = k;
        best = z;
      }
    }
    // somebody who is part of a bigger drawing, with a zone but no drawing of their own, goes before it
    const inside = best &&
      ZONES.findLast((z, n) =>
        !z.tree && n > ZONES.indexOf(best) && x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1 && z.x0 >= box.x0 - 2 &&
        z.x1 <= box.x1 + 2 && z.y0 >= box.y0 - 4 && fits(z) && !DRAWN.some((o) => o !== DRAWN[i] && alike(boxOf(o), z) > .3)
      );
    return inside || best;
  }
  return null;
}
function findZone(x, y, { deep, around } = whatIsAt(x, y)) { // what is there, if somebody has already looked
  const over = (z, miss) =>
      x >= z.x0 - miss && x <= z.x1 + miss && y >= z.y0 - miss && y <= z.y1 + miss && (!z.shape || z.shape(x, y, miss)),
    top = (test) => {
      for (let i = ZONES.length - 1; i >= 0; i--) if (test(ZONES[i])) return ZONES[i];
      return null;
    };
  const leafy = (z) => !around || around.filter((d) => d === z.deep).length > 1; // it does belong to that tree, or is just beside one of its leaves
  const hidden = (z) =>
    z.behind !== undefined &&
    [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => SHEETS[0].at(x + a + z.behind | 0, y + b - oy | 0)); // behind a house or a tree. A wire or a pole is too thin to count
  return deep !== undefined && top((z) => z.deep === deep && (!z.tree || z.tree.solid) && over(z, 0)) || // it says itself how near it is, and that is what the picture shows here
    visibleAt(x, y, deep, (z) => over(z, 3) && !hidden(z), hidden) || top((z) => !z.tree && over(z, 0) && !hidden(z)) ||
    top((z) => z.tree && over(z, 0) && leafy(z)) || top((z) => !z.tree && over(z, 3) && !hidden(z));
}
// what happens when you click it: by its own name first (car6), then by its kind (car). Each gets n (name), i (its number), z (area), cx, cy (its middle), x, y (the click)
// Every file brings its own: clicks({name: what to do, ...})
const CLICK = {},
  FROMKIT = new Set(),
  // two things with one name would answer for each other. But a scene may have a better answer than the kit has
  newName = (name) => {
    if (name in CLICK && !FROMKIT.has(name)) {
      throw new Error(`'${name}' can be clicked already: one of the two needs another name`);
    }
    if (FILE.startsWith('kit/')) FROMKIT.add(name);
  },
  clicks = (more) => {
    if (DEV) { for (const name of Object.keys(more)) newName(name); }
    Object.assign(CLICK, more);
  };
// what is worth finding: its name, how many clicks it takes, and what somebody lets slip about it. again: even if it has been found; passing: not here for long, so it goes before the others; first: 1 is told before 2; when: only then
const TAP = matchMedia('(pointer: coarse)').matches ? 'TAP' : 'CLICK',
  HINTS = [],
  hintAt = (name, times, text, more) => {
    HINTS.push({ name, times, text, first: 99, ...more });
    HINTS.sort((a, b) => a.first - b.first);
  };
// until the first click that does something: somebody lets on that everything here can be clicked, and now and then something glints
// The glinting is there on every visit, until the first click of that visit (touched). The words are only for whoever has never clicked anything
let tellAt = .3, glintAt = .5, touched = false;
const invite = () => {
  const near = ZONES.filter((z) => !z.tree && z.x0 > 12 && z.x1 < W - 12 && z.y1 < H - 4 && !SCENE.shy.test(z.name)),
    who = somebody();
  if (GAGBOOK.hints && !triedIt() && clock > tellAt && who) {
    idly(`PSST! ${TAP} ON ANYTHING!`, who, true);
    sayings[sayings.length - 1].life = 9;
    tellAt = clock + 28;
    hush();
  }
  if (!touched && clock > glintAt && near.length) {
    const z = near[Math.random() * near.length | 0];
    sparkle(middle(z), z.y0 + 2, 7, [5, 12], [.7, 1.2]);
    glintAt = clock + .9;
  }
};
// after that, whoever is around lets slip where the good ones are: what to click, how often it takes, and the hint. Only what's in view and hasn't been found yet, and it glints while they say it
const presses = {},
  visible = (z) => z && onScreen(middle(z), -10) && z.y1 > 4 && z.y0 < H - 6,
  somebody = (free = () => true) => SCENE.hosts.find((n) => visible(zoneOf(n)) && free(n)),
  zoneLike = (name) => ZONES.find((z) => (z.name === name || z.name.replace(/\d+$/, '') === name) && visible(z));
let nudgeAt = 9, told = [];
const nudge = () => {
  if (clock < nudgeAt || !GAGBOOK.hints) return;
  const open = HINTS.filter((h) =>
      (!h.when || h.when()) && !(h.gag?.dry && HOMETIME.rain) && !(h.gag && (wrongTime(h.gag) || !belongsHere(h.gag))) &&
      (h.gag ? h.again || !h.gag.found : (presses[h.name] || 0) < h.times) && zoneLike(h.name)
    ),
    fresh = open.filter((h) => !told.includes(h)),
    from = fresh.length ? fresh : open,
    pick = told.length && from.find((h) => h.passing) || from[0];
  if (!pick) {
    nudgeAt = clock + 5;
    return;
  }
  const who = somebody((n) => !n.startsWith(pick.name) && !sayings.some((b) => b.name === n && b.t0 <= clock));
  if (!who) {
    nudgeAt = clock + 1;
    return;
  }
  if (!fresh.length) told = [];
  told.push(pick);
  idly(pick.text, who, true);
  sayings[sayings.length - 1].life += 2;
  const z = zoneLike(pick.name);
  for (const wait of [.3, 1.5, 2.7]) sparkle(middle(z), z.y0 + 3, 9, [8, 18], [.7, 1.2], undefined, wait);
  nudgeAt = clock + 14;
};
// no thinking out loud and no hints during a gag, and whoever was in the middle of that stops
const quiet = () => {
  if (!showtime()) return false;
  sayings = sayings.filter((b) => !b.idle);
  chatAt = Math.max(chatAt, clock + 4);
  nudgeAt = Math.max(nudgeAt, clock + 6);
  return true;
};
const idly = (text, who, hint = false) => { // hint: on paper of its own, with a light bulb (bubbles.js)
  say(text, who);
  Object.assign(sayings[sayings.length - 1], { idle: true, hint });
};
let chatAt = 4;
// now and then somebody thinks out loud
const chatter = () => {
  if (quiet()) return;
  if (SCENE.opens && !OPENED.done && clock > .3 && visible(zoneOf(SCENE.opens[0]))) {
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
  const z = near[Math.random() * near.length | 0];
  idly(nextLine(TALK[z.name], z.name), z.name);
  SCENE.thinks(z.name);
  chatAt = clock + rnd(12, 18);
};
let clickedRow = null; // while a click is being answered: the row on which that stands which has been clicked
function poke(x, y) {
  touched = true;
  const there = whatIsAt(x, y), hit = findZone(x, y, there), z = hit?.more ? zoneOf(hit.name) || hit : hit;
  if (!z) {
    if (SCENE.missed(x, y)) hasTried();
    return;
  }
  const n = z.name, [, kind, i] = n.match(/^(\D+)(\d*)$/), does = CLICK[n] || CLICK[kind];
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
