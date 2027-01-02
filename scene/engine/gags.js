/* ---------- gags. This file counts the clicks, decides when a gag can begin, fills the speech bubble, and keeps the book of gags ----------
   gag(name, options) defines a gag. docs/reference/gags.md describes every option, and docs/how-to/add-a-gag.md shows how to write one. Add a new option to GAGWORDS below and to that page ---------- */
// The book of gags records which gags and variations have been seen. The engine watches what is on, so it doesn't matter how a gag started. The book is stored for the next visit if the scene sets SCENE.book.
const GAGWORDS = new Set(
  'clicks apart start hello before on during busy where anytime time waits comes rides when otherwise cannot cast weather rains ends finishes forgets forgotten walks colour bonus always joins joinIn hint hinted minor title about clue kinds kind dry soaked counts worlds'.split(
    ' ',
  ),
);
const GAGBOOK = { seen: {}, news: [], hints: true }, // seen: {gag: [kinds]}. news: functions to call when something new is in the book.
  kindsOf = (g) => Object.keys(g.kinds || { '': '' }),
  seenIn = (g) => kindsOf(g).filter((k) => GAGBOOK.seen[g.name]?.includes(k)),
  // Whether every gag has been found in every variation, except for the hidden ones (bonus).
  foundAll = () => GAGS.every((g) => !g.title || g.bonus || seenIn(g).length === kindsOf(g).length),
  // The hints that the visitor has asked the book for, each listed once.
  hintsUsed = () => GAGBOOK.seen.hint || [],
  // The book's advice. kind: the gag is already known, but not in this variation.
  clueFor = (g, kind) =>
    (kind
      ? g.kinds[kind][2]
      : (g.clue ??
        (HINTS.find((h) => h.gag === g) || HINTS.find((h) => h.name === g.name))?.text)) ??
    'DO IT AGAIN. IT CAN GO ANOTHER WAY.',
  // Registers something that counts although it isn't started by a click: {title, on, minor, kinds, kind}.
  sighting = (name, what) => {
    const odd = DEV && Object.keys(what).find((k) => !GAGWORDS.has(k));
    if (odd) throw new Error(`${name}: a gag has no option '${odd}'. See docs/reference/gags.md`);
    if (DEV && what.title && !what.on)
      throw new Error(name + ' has a title, but nobody can tell when it is on');
    if (what.on && typeof what.on !== 'function') {
      const its = [what.on].flat();
      if (
        DEV &&
        !its.every(
          (it) =>
            typeof it === 'function' || (it && (('stay' in it && 'at' in it) || 'speed' in it)),
        )
      ) {
        throw new Error(`${name}: on has to be an act, a stop, a closure, a vehicle or a function`);
      }
      what.on = () => isOn(its);
      what.acts = its.filter((it) => typeof it === 'object' && 'stay' in it && 'at' in it);
    }
    GAGS.push(Object.assign(what, { name, file: FILE }));
  };
// Storage in the browser: kept(what) reads, kept(what, text) writes, and null deletes. If the browser doesn't allow it, nothing is stored.
const kept = (what, text) => {
  if (DEV || !SCENE.book) return null;
  try {
    if (text === undefined) return localStorage.getItem(SCENE.book + what);
    if (text === null) localStorage.removeItem(SCENE.book + what);
    else localStorage.setItem(SCENE.book + what, text);
  } catch {
    /* Nothing is stored in that case. */
  }
  return null;
};
// Turns hints off everywhere, in the book and on the street (clicks.js). This is stored separately, so that it survives when the visitor resets the book.
function wantHints(on) {
  GAGBOOK.hints = on;
  if (!on) sayings = sayings.filter((b) => !(b.idle && b.hint));
  kept(' hints', on ? 'on' : 'off');
}
function jotDown(name, kind) {
  (GAGBOOK.seen[name] ||= []).push(kind);
  kept('', JSON.stringify(GAGBOOK.seen));
}
// Also recorded: whether the visitor has ever clicked anything that reacted. The sign on the page then disappears (.played).
const triedIt = () => !!GAGBOOK.seen.click,
  showTried = () => cv.parentNode.classList.toggle('played', triedIt());
const hasTried = () => {
  if (triedIt()) return;
  jotDown('click', '');
  showTried();
};
// A variation counts as soon as it is clear which one it is. Rain that turns into a flood counts as both.
function keepCount() {
  for (const g of GAGS) {
    if (!g.title || !g.on()) continue;
    const kind = g.kind ? g.kind() : '';
    if (kind === null || GAGBOOK.seen[g.name]?.includes(kind)) continue;
    if (DEV && !kindsOf(g).includes(kind)) throw new Error(g.name + ' has no kind ' + kind);
    g.found = true;
    jotDown(g.name, kind);
    for (const tell of GAGBOOK.news) tell(g, kind);
  }
}
function recallGags() {
  // Reads what was seen on earlier visits. This happens after loading, because only then is the name of the book known (loop.js).
  GAGBOOK.hints = kept(' hints') !== 'off';
  try {
    Object.assign(GAGBOOK.seen, JSON.parse(kept('')));
  } catch {
    /* It can't be read, so the book starts empty. */
  }
  for (const g of GAGS) g.found = seenIn(g).length > 0;
  showTried();
}
function forgetGags() {
  // Starts again from the beginning.
  GAGBOOK.seen = {};
  kept('', null);
  for (const g of GAGS) g.found = false;
  showTried();
}
const remark = (words, e) => {
  if (typeof words === 'function') words(e);
  else if (Array.isArray(words)) takeTurns(e.n, words);
  else if (words) say(words, e.n);
};
const drawn = (clicks, e) =>
  typeof clicks === 'function'
    ? clicks(e)
    : Array.isArray(clicks)
      ? Math.floor(rnd(clicks[0], clicks[1] + 1))
      : clicks;
// The gag can't begin because something else is on. Whoever was clicked says so on grey paper with an hourglass (bubbles.js), and says what they are waiting for.
// The gag begins by itself as soon as there is room. Only the gag that was clicked last waits. Nothing else starts by itself meanwhile, for at most HELDBACK seconds. After GIVEUP seconds the click is forgotten.
const HELDBACK = 60,
  GIVEUP = 150,
  NEXTINLINE = { n: '', g: null, since: -99 };
const keptFree = () => !!NEXTINLINE.g && clock - NEXTINLINE.since < HELDBACK;
// Whether this person's gag is waiting. If so, they stay where they are.
const inLine = (name) => !!NEXTINLINE.g && NEXTINLINE.n === name;
// Changes the last remark to grey paper with a picture (bubbles.js) and a line that says what has to happen first.
const onGrey = (e, picture, line) => {
  const b = sayings.findLast((b) => b.name === e.n && b.text && b.t0 <= clock + 0.01);
  if (b) {
    Object.assign(b, {
      golden: null,
      waits: picture,
      plain: b.plain ?? b.lines.length, // This must not repeat if they are clicked several times.
      lines: [...b.lines.slice(0, b.plain ?? b.lines.length), ...wrap(line)],
      life: b.life + (b.waits ? 0 : 1.5),
    });
  }
};
/* The times of day for gags that only happen at one of them.
     const TIME = times({NIGHT: {now: () => whether it is that time, picture: MOONLET, says: 'TRY ME AT NIGHT.'}, ...});     picture: five dots wide and seven high (picto, bubbles.js) */
const TIMES = [],
  times = (all) => {
    TIMES.push(...Object.values(all));
    return Object.freeze(all);
  },
  wrongTime = (g) => !!g.time && !g.time.now();
const heldUp = (g, e, words, by) => {
  remark(words, e);
  onGrey(e, HOURGLASS, 'WAITING FOR: ' + by);
  Object.assign(NEXTINLINE, { n: e.n, g, since: clock });
};
/* Making room for a new gag. Visitors don't want to wait for something small, so a small gag is cut short. The current speaker finishes the sentence, the remaining lines are dropped, and the gag's ends() winds it down.
   Gags that occupy the road or the whole scene are played to the end, and so are those with the option finishes. */
const ENDING = new Set(), // Gags that are being wound down.
  finishes = (g) => !!g.finishes || !g.zones || meets(g.zones, ROAD),
  // All zones of a gag, including the house where it takes place.
  claimsOf = (g) =>
    g.zones && [
      ...g.zones,
      ...OCCUPIED.filter((o) => o.file === g.file).flatMap((o) =>
        takenDoors(o.doors).map((i) => plotOf(i)),
      ),
    ],
  endEarly = (g) => {
    ENDING.add(g);
    sayings = sayings.filter((b) => {
      const drop = b.file === g.file && b.t0 > clock;
      if (drop) CAST.delete(b.name);
      return !drop;
    });
    STAGE.held = STAGE.held.filter(([, , file]) => file !== g.file);
    g.ends?.();
  },
  makeRoom = (g) => {
    if (g.dry) {
      for (const o of GAGS) if (o.rains && o.on()) o.ends?.();
    }
    const on = GAGS.filter(
        (o) => o !== g && o.start && !o.minor && !o.weather && !ENDING.has(o) && o.on?.(),
      ),
      near = on.filter((o) =>
        g.rains ? o.dry : !g.weather && !g.anytime && meets(claimsOf(o), g.zones),
      );
    if (near.some(finishes)) return; // It has to wait in any case.
    near.forEach(endEarly);
    if (!g.weather && crowdedOut(g))
      bigOnes(g)
        .filter((o) => !finishes(o))
        .slice(0, 1)
        .forEach(endEarly);
  },
  tooWet = () => HOMETIME.rain || SCENE.raining(clock) > 0 || WEATHER.rain > 0.15;
// All other gags that are on. Weather, small gags and gags with anytime don't count.
const bigOnes = (g) =>
    GAGS.filter(
      (o) =>
        o !== g &&
        o.title &&
        o.start &&
        !o.minor &&
        !o.weather &&
        !o.anytime &&
        !ENDING.has(o) &&
        o.on(),
    ),
  crowdedOut = (g) => bigOnes(g).length >= SCENE.atOnce,
  // The zones it occupies, or would occupy if it began now.
  zonesOf = (g, e) => (g.weather ? [] : typeof g.where === 'function' ? g.where(e) : g.where),
  mustWait = (g) =>
    !g.anytime &&
    !g.weather &&
    (crowdedOut(g) ||
      engaged(g.zones, [g.rides, theirWorld(g)].flat()) ||
      [...ENDING].some((o) => o !== g && o.on?.() && meets(claimsOf(o), g.zones)));
// The gag that leads to another world. Gags of that world don't have to wait for it, and gags of the present do.
const wayThere = (w) => GAGS.find((g) => g.acts?.includes(w.during)),
  theirWorld = (g) =>
    g.worlds && elsewhere() && belongsHere(g) ? [wayThere(visiting().world).file] : [];
// Rain waits for big gags outdoors.
const rainMustWait = (g) =>
  g.rains && GAGS.find((o) => o.dry && !ENDING.has(o) && o.on?.() && finishes(o));
// Everything that can stop a gag from beginning is checked here. Returns [the answer, what it is waiting for], or nothing. Gags that haven't been seen yet keep their titles secret.
const hindered = (g) => {
  const busy = g.busy ?? SCENE.busy,
    by = (o) => [busy, typeof o === 'string' ? o : o && seenIn(o).length ? o.title : 'MY TURN'];
  if (!belongsHere(g)) return by(wayThere(visiting().world));
  if (g.dry && tooWet()) return [g.soaked ?? SCENE.soaked, 'BETTER WEATHER'];
  const first = g.waits?.() || rainMustWait(g);
  if (first) return by(first);
  if (mustWait(g))
    return by(
      bigOnes(g).find((o) => meets(o.zones, g.zones)) ||
        (crowdedOut(g) && 'A LITTLE LESS GOING ON'),
    );
};
const clickedAgain = (e, z) => ({
  ...e,
  z,
  cx: middle(z),
  cy: (z.y0 + z.y1) / 2,
  x: middle(z),
  y: (z.y0 + z.y1) / 2,
}); // The same click at the current position of whoever was clicked.
const forgets = (g, t) => {
  const dt = tick((g.forgetting ||= {}), t);
  if (!belongsHere(g, t)) return Object.values(g.counts).forEach((count) => (count.at += dt)); // Time doesn't count while nobody can see it.
  if (g.on?.() || NEXTINLINE.g === g) return;
  for (const [n, count] of Object.entries(g.counts)) {
    if (!count.n || t - count.at < g.forgets) continue;
    delete g.counts[n];
    if (g.forgotten) playsPart(g.file, '', g.forgotten);
  }
};
function whoseTurn(t) {
  // Runs once a frame.
  for (const g of ENDING) if (!g.on?.()) ENDING.delete(g);
  for (const g of GAGS) if (g.forgets) forgets(g, t);
  const { n, g, since } = NEXTINLINE,
    [, kind, i] = n.match(/^(\D*)(\d*)$/);
  if (!g) return;
  if (g.on?.() || t - since > GIVEUP) {
    NEXTINLINE.g = null;
    return;
  }
  if (t - since < 1.5) return;
  const z = zoneOf(n),
    e = z && clickedAgain({ n, i }, z);
  if (hindered(g) || wrongTime(g) || (e && g.when && !g.when(e))) return;
  NEXTINLINE.g = null;
  if (visible(z)) (CLICK[n] || CLICK[kind])(e);
}
// dry: the gag doesn't begin in the rain (soaked is the answer), and no rain begins while it is on (dryGagOn).
const GAGS = [],
  dryGagOn = () => GAGS.some((g) => g.dry && g.on?.());
// surprise(() => {...}) registers something that may happen by itself. The scene decides when to call somethingHappens, and freshPick chooses one so that none is rarer than the others.
const SURPRISES = [],
  surprise = (what, file = FILE) => SURPRISES.push({ what, file }),
  somethingHappens = () => {
    if (elsewhere()) return;
    const { what, file } = freshPick(SURPRISES);
    playsPart(file, '', what);
  };
const gag = (names, how) => {
  const g = { clicks: 1, before: [], where: null, rides: how.comes, ...how, counts: {} };
  const begin = (part, e, from = 1) => {
    RUNS.set(g.file, g.zones);
    BEGUN.set(g.file, g);
    if (e.n === ONROAD.look?.name) ONROAD.file = g.file;
    const before = DEV && new Set(sayings);
    const done = acting(
      g.zones,
      () => (from === null ? part(e) : gilded(from, 1, () => part(e))),
      g.file,
    ); // null: the golden box has already been used.
    if (DEV && done === false && sayings.some((b) => b.text && !before.has(b))) {
      throw new Error(
        `${g.name}: it said something, and then that it can't start. Nobody will see those words: use cannot`,
      );
    }
    // The gag keeps its zones for as long as it is on, whatever is said in the meantime.
    if (done !== false && !g.weather && !g.anytime) {
      acting(g.zones, () => g.acts?.filter((it) => isOn(it)).forEach((it) => hold(it)), g.file);
    }
    // Other weather ends. Weather from the same file counts as the same: a downpour doesn't end its own rain.
    if (g.weather && done !== false) {
      for (const o of GAGS) if (o.file !== g.file && o.weather && o.on()) o.ends?.();
    }
    return done;
  };
  const closer = (count, words) => {
    // One click closer. The box shows the progress.
    BEGUN.set(g.file, g);
    const from = count.gold || 0;
    gilded(from, (count.gold = count.n / count.of), () => playsPart(g.file, '', words));
  };
  if (DEV && 'time' in g && !TIMES.includes(g.time)) {
    throw new Error(`${[names].flat()[0]}: there is no such time in this scene (times)`);
  }
  sighting([names].flat()[0], g);
  if (g.comes) surprise(() => (g.dry && tooWet()) || summon(g.comes, g.start, g.where));
  g.zones = zonesOf({ ...g, where: typeof g.where === 'function' ? [] : g.where }); // If where is a function, the zones are only known after the click.
  const hints = () =>
    g.hint &&
    hintAt(g.hinted?.name || [names].flat()[0], g.clicks, g.hint, { ...g.hinted, gag: g });
  const useless =
    DEV &&
    g.minor &&
    ['clicks', 'before', 'during', 'busy', 'where', 'dry', 'waits', 'when'].find((k) => k in how);
  if (useless)
    throw new Error(
      `${g.name}: a minor gag happens at any time and at the first click, so '${useless}' does nothing`,
    );
  if (g.minor) {
    // A minor gag is an ordinary reaction that is counted.
    if (DEV) {
      for (const name of [names].flat()) newName(name);
    }
    for (const name of [names].flat()) CLICK[name] = g.start;
    hints();
    return;
  }
  const click = (e) => {
    const on = g.on?.();
    if (g.when && !g.when(e) && (!on || typeof g.otherwise === 'function'))
      return remark(g.otherwise, e); // The gag isn't possible now, and the visitor can't change that.
    if (!on && g.otherwise !== undefined && !belongsHere(g)) return remark(g.otherwise, e);
    const wet = g.dry && tooWet();
    if (!wet && !on && wrongTime(g)) {
      remark(g.otherwise ?? SCENE.cannot, e);
      return onGrey(e, g.time.picture, g.time.says);
    }
    if (!wet) g.always?.(e);
    if (on) return onStage(e.n) ? undefined : playsPart(g.file, e.n, () => remark(g.during, e));
    if (!wet && g.joins?.(e)) return begin(g.joinIn, e);
    g.zones = zonesOf(g, e);
    const who = g.apart ? e.n : '',
      count = (g.counts[who] ||= { n: 0, of: drawn(g.clicks, e) }),
      last = count.n + 1 >= count.of;
    // Something may be in the way. The clicks still count, and only the last one gets that answer.
    let held = hindered(g);
    if (last) {
      // The newest click counts.
      if ((held || g.rains) && belongsHere(g)) {
        makeRoom(g);
        held = hindered(g);
      }
      if (held) return heldUp(g, e, ...held);
      NEXTINLINE.g = null;
    }
    // A vehicle that is about to leave the picture turns round before the gag begins.
    if (UTURN.then && e.n === ONROAD.look?.name) return remark(SCENE.turning, e);
    if (last && !g.walks && e.n === ONROAD.look?.name && tooFarAlong()) {
      const from = count.of > 1 ? count.gold || 0 : 1,
        after = () => {
          const z = zoneOf(e.n);
          if (!z) return;
          const there = clickedAgain(e, z);
          if (begin(g.start, there, null) === false) remark(g.cannot ?? SCENE.cannot, there);
        };
      if (begin(() => turnRound(after) && (remark(SCENE.turning, e), true), e, from)) {
        delete g.counts[who];
        return;
      }
    }
    count.at = clock;
    if (++count.n >= count.of) {
      if (begin(g.start, e, count.of > 1 ? count.gold || 0 : 1) !== false) {
        delete g.counts[who];
        g.found = true;
        // The visitor should see at once that the click worked, even if the first line comes later because the road has to be clear first.
        const full = sayings.filter((b) => b.golden?.[1] >= 1 && b.t0 > clock - 0.01),
          late = full.find((b) => b.t0 > clock + 0.9);
        if (late || (!full.length && (count.of > 1 || g.hello))) {
          if (late) late.golden = null;
          gilded(count.of > 1 ? count.gold || 0 : 1, 1, () =>
            acting(g.zones, () => remark(g.hello ?? SCENE.hello, e), g.file),
          );
        }
        return;
      }
      count.n = count.of - 1; // It can't start now. Whoever was clicked says so without a golden box, and the next click tries again.
      return remark(g.cannot ?? SCENE.cannot, e);
    }
    closer(count, () =>
      remark(g.before[Math.min(count.n || 1, g.before.length) - 1] ?? g.busy ?? SCENE.busy, e),
    );
  };
  click.gag = g;
  if (DEV) {
    for (const name of [names].flat()) newName(name);
  }
  for (const name of [names].flat()) CLICK[name] = click;
  hints();
};
