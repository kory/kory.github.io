/* ---------- gags. There is one way to click one into motion, and it is here: counting the clicks, waiting for its turn, the golden box, the hint. A gag only says what it is ----------
   gag('delorean', {                 what to click, or a list: any of them will do
     clicks: 3,                      how many it takes; [2, 5]: anything from 2 to 5, drawn anew every time; or a function. 1 if left out
     apart: true,                    everybody by that name counts for themselves (one bunny, three times)
     start(e) {...},                 the gag itself. Whatever is said first gets the golden box (on the way there, every click fills it a little further). If it can't start after all, it says nothing and returns false (cannot)
     hello: 'STOP REQUESTED!',       if the first line of it comes later than in a second: what it answers at once, in the golden box. Otherwise SCENE.hello
     before: ['HM.', 'I SAID HM.'],  what it says until then, click by click; the last one repeats
     on: JUMP,                       is it on right now? The act, the stop, the closure or the vehicle that it is about, a list of them, or a function (isOn, stage.js)
     during: 'VWOOOP!',              what it says while it is
     busy: 'NOT NOW.',               what it says when it would begin now, but another gag is on in the same place. Otherwise SCENE.busy
     where: ['water'],               its zones, by name or as boxes of their own (stage.js), or a function that gives them. It only has to wait for a gag whose zones overlap. Everywhere if left out. The house it is at needn't be in there: occupies says that
     weather: true,                  it is only up in the air: in nobody's way, and nobody is in its way. As soon as other weather comes, it ends
     rains: true,                    and this is the weather that whoever is dry can't stand. Each of them makes room for the other
     ends() {...},                   how it winds down when it is cut short, because something else has been clicked that needs the room: whoever is out goes home
     finishes: true,                 it is never cut short. That goes by itself for whatever takes up the road, or everything
     forgets: 24, forgotten() {...}, if nobody clicks it for that many seconds, all the clicks so far are lost, and what it does then: whatever they have built goes away again
     anytime: true,                  waits for nobody
     waits: () => ...,               something else that has to be over first, wherever it is: that gag, or in words what it is waiting for. It begins by itself as soon as that is over
     comes: PIZZACAR,                the vehicle it begins with. Once in a while that comes by itself, and then it begins as soon as it is there (surprise)
     rides: CONVOY,                  it is part of something that was sent for, so that isn't somebody else
     time: TIME.NIGHT,               it only happens then. The scene says which times there are (times). Clicked at another one it says otherwise, on grey paper, with the picture of that time, and when to try again
     when: (e) => ..., otherwise,    only then is it a gag at all, and what to say if not
     worlds: 'twenties',             in which worlds it can happen (worlds.js), a list, or 'any'. Only today if left out. Elsewhere its clicks don't count, and it says otherwise, or that it is waiting
     cast: ['caller'],               who is in it besides, if they come from another file and have no line in the scene (inGag, stage.js)
     colour: 'red',                  the colour of everything that is said in it (TINTS, speech.js). Any that is free if left out
     walks: true,                    somebody gets out of the vehicle and does the rest on foot, so it can stop anywhere, and never has to turn round for it
     ownWay: true,                   a vehicle that is about to leave the picture turns round first (road.js). This one looks after that itself
     cannot: 'NOT FROM HERE.',       what it says if it can't start just now. Otherwise SCENE.cannot
     always(e) {...},                goes with every click: feathers, sparks
     joins: (e) => ..., joinIn,      it has a part in somebody else's gag: when, and what
     hint: 'WHAT IS THAT?', hinted   what somebody lets slip about it, and how (see hintAt)
     dry: true, soaked: 'RAIN!',     it needs fair weather, and what it says if it is raining. Otherwise SCENE.soaked
     minor: true,                    only a small one: it just happens (start), at any time and at the first click, without the golden box. It keeps nobody waiting, so it can't take the stage either
     bonus: true,                    a hidden one: the book says nothing about it, and doesn't count it, until somebody has found it, or everything else
     title: 'GREAT SCOTT',           what it is called in the book of gags, once it has been seen. It needs on for that. Without a title it isn't counted
     about: 'The car travels ...',   what it was, in plain words, for whoever can't make sense of the title
     clue: 'TRY THE CAR.',           how to find it, for whoever asks the book. If it is left out: the hint that somebody lets slip about it
     kinds: {a: ['BY DAY', about, clue], b: ...},   if it doesn't always go the same way: every way there is, what that is called, and the same two again
     kind: () => 'a',                which one it is this time. null: can't be told yet, or it isn't the real thing
   });
   Wherever words are asked for: a line, a list to go through by turns, or a function. e: see clicks ---------- */
// the book: which gags have been seen, and in which variations. The engine watches what is on, so it doesn't matter who set it off, or whether it began all by itself. It is kept for the next visit, if the scene has a name for it (SCENE.book)
const GAGWORDS = new Set(
  'clicks apart start hello before on during busy where anytime time waits comes rides when otherwise cannot cast weather rains ends finishes forgets forgotten walks ownWay colour bonus always joins joinIn hint hinted minor title about clue kinds kind dry soaked counts worlds'
    .split(' '),
);
const GAGBOOK = { seen: {}, news: [], hints: true }, // seen: {gag: [kinds]}. news: whoever wants to know that there is something new in it
  kindsOf = (g) => Object.keys(g.kinds || { '': '' }),
  seenIn = (g) => kindsOf(g).filter((k) => GAGBOOK.seen[g.name]?.includes(k)),
  // every gag in every variation, except for the hidden ones (bonus)
  foundAll = () => GAGS.every((g) => !g.title || g.bonus || seenIn(g).length === kindsOf(g).length),
  // the hints somebody has asked the book for: they are in there as well, each of them once
  hintsUsed = () => GAGBOOK.seen.hint || [],
  // what the book says to whoever is stuck. kind: they know the gag already, but not in this variation
  clueFor = (g, kind) =>
    (kind ? g.kinds[kind][2] : g.clue ?? (HINTS.find((h) => h.gag === g) || HINTS.find((h) => h.name === g.name))?.text) ??
      'DO IT AGAIN. IT CAN GO ANOTHER WAY.',
  // something that is worth counting, though it isn't clicked into motion here: {title, on, minor, kinds, kind}
  sighting = (name, what) => {
    const odd = DEV && Object.keys(what).find((k) => !GAGWORDS.has(k));
    if (odd) throw new Error(`${name}: a gag knows no '${odd}'. What it knows is at the top of engine/gags.js`);
    if (DEV && what.title && !what.on) throw new Error(name + ' has a title, but nobody can tell when it is on');
    if (what.on && typeof what.on !== 'function') {
      const its = [what.on].flat();
      if (DEV && !its.every((it) => typeof it === 'function' || it && ('stay' in it && 'at' in it || 'speed' in it))) {
        throw new Error(`${name}: on has to be an act, a stop, a closure, a vehicle or a function`);
      }
      what.on = () => isOn(its);
      what.acts = its.filter((it) => typeof it === 'object' && 'stay' in it && 'at' in it);
    }
    GAGS.push(Object.assign(what, { name, file: FILE }));
  };
// what the browser remembers until the next visit: kept(what) reads it, kept(what, text) writes it, and null forgets it. If it isn't allowed to, then it is only for today
const kept = (what, text) => {
  if (DEV || !SCENE.book) return null;
  try {
    if (text === undefined) return localStorage.getItem(SCENE.book + what);
    if (text === null) localStorage.removeItem(SCENE.book + what);
    else localStorage.setItem(SCENE.book + what, text);
  } catch { /* only for today */ }
  return null;
};
// whoever wants no hints gets none, neither from the book nor from anybody on the street (clicks.js). That is kept as well, on its own, so that forgetting all gags doesn't change it
function wantHints(on) {
  GAGBOOK.hints = on;
  if (!on) sayings = sayings.filter((b) => !(b.idle && b.hint));
  kept(' hints', on ? 'on' : 'off');
}
function jotDown(name, kind) {
  (GAGBOOK.seen[name] ||= []).push(kind);
  kept('', JSON.stringify(GAGBOOK.seen));
}
// whether anything has ever been clicked into doing something is in there as well. From then on nobody needs to be told that it can be done, and .played on the page says so (the sign goes away)
const triedIt = () => !!GAGBOOK.seen.click, showTried = () => cv.parentNode.classList.toggle('played', triedIt());
const hasTried = () => {
  if (triedIt()) return;
  jotDown('click', '');
  showTried();
};
// a variation counts from the moment it is clear which one it is. One can turn into another on the way: rain that becomes a flood is both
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
function recallGags() { // what was seen on earlier visits. Once everything is in, because only then the scene has said what the book is called (loop.js)
  GAGBOOK.hints = kept(' hints') !== 'off';
  try {
    Object.assign(GAGBOOK.seen, JSON.parse(kept('')));
  } catch { /* it can't be read: a new book */ }
  for (const g of GAGS) g.found = seenIn(g).length > 0;
  showTried();
}
function forgetGags() { // and all over again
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
  typeof clicks === 'function' ? clicks(e) : Array.isArray(clicks) ? Math.floor(rnd(clicks[0], clicks[1] + 1)) : clicks;
// It would happen, but something else is on. Whoever was clicked says so on grey paper with an hourglass (bubbles.js), and what they are waiting for
// As soon as there is room it begins, all by itself. Only one is ever waiting: whoever was clicked last. Nothing else starts by itself meanwhile, but only for so long (HELDBACK), and after GIVEUP seconds it is forgotten
const HELDBACK = 60, GIVEUP = 150, NEXTINLINE = { n: '', g: null, since: -99 };
const keptFree = () => !!NEXTINLINE.g && clock - NEXTINLINE.since < HELDBACK;
// is that one waiting for its turn? Then they stay where they are
const inLine = (name) => !!NEXTINLINE.g && NEXTINLINE.n === name;
// what has just been said, with a picture on it (bubbles.js) and a line of its own about what has to happen first
const onGrey = (e, picture, line) => {
  const b = sayings.findLast((b) => b.name === e.n && b.text && b.t0 <= clock + .01);
  if (b) {
    Object.assign(b, {
      golden: null,
      waits: picture,
      plain: b.plain ?? b.lines.length, // (however often they are clicked while they say it)
      lines: [...b.lines.slice(0, b.plain ?? b.lines.length), ...wrap(line)],
      life: b.life + (b.waits ? 0 : 1.5),
    });
  }
};
/* the times of a scene, for gags that only happen at one of them
     const TIME = times({NIGHT: {now: () => is it that time?, picture: MOONLET, says: 'TRY ME AT NIGHT.'}, ...});     picture: five dots wide and seven high (picto, bubbles.js) */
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
/* making room. Whoever clicks wants to see that, and not wait for the end of something small. So a small gag is cut short: whoever is speaking finishes the sentence, the rest of the lines is dropped,
   and it winds down (ends). What takes up the road or everything, or says so (finishes), is played to the end */
const ENDING = new Set(), // those that are winding down
  finishes = (g) => !!g.finishes || !g.zones || meets(g.zones, ROAD),
  // everything it takes up, and the house it is at
  claimsOf = (g) =>
    g.zones &&
    [...g.zones, ...OCCUPIED.filter((o) => o.file === g.file).flatMap((o) => takenDoors(o.doors).map((i) => plotOf(i)))],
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
    if (g.dry) { for (const o of GAGS) if (o.rains && o.on()) o.ends?.(); }
    const on = GAGS.filter((o) => o !== g && o.start && !o.minor && !o.weather && !ENDING.has(o) && o.on?.()),
      near = on.filter((o) => g.rains ? o.dry : !g.weather && !g.anytime && meets(claimsOf(o), g.zones));
    if (near.some(finishes)) return; // it has to wait anyway
    near.forEach(endEarly);
    if (!g.weather && crowdedOut(g)) bigOnes(g).filter((o) => !finishes(o)).slice(0, 1).forEach(endEarly);
  },
  tooWet = () => HOMETIME.rain || SCENE.raining(clock) > 0 || WEATHER.rain > .15;
// every other gag that is on. Weather doesn't count, nor do the small ones and those that wait for nobody
const bigOnes = (g) =>
    GAGS.filter((o) => o !== g && o.title && o.start && !o.minor && !o.weather && !o.anytime && !ENDING.has(o) && o.on()),
  crowdedOut = (g) => bigOnes(g).length >= SCENE.atOnce,
  // where it is, or would be if it began now
  zonesOf = (g, e) => g.weather ? [] : typeof g.where === 'function' ? g.where(e) : g.where,
  mustWait = (g) =>
    !g.anytime && !g.weather &&
    (crowdedOut(g) || engaged(g.zones, [g.rides, theirWorld(g)].flat()) ||
      [...ENDING].some((o) => o !== g && o.on?.() && meets(claimsOf(o), g.zones)));
// the gag that takes us to another world. Whoever belongs there needn't wait for it, and whoever belongs to today does
const wayThere = (w) => GAGS.find((g) => g.acts?.includes(w.during)),
  theirWorld = (g) => g.worlds && elsewhere() && belongsHere(g) ? [wayThere(visiting().world).file] : [],
  awayFor = () => {
    const g = wayThere(visiting().world);
    return g && seenIn(g).length ? g.title : 'MY TURN';
  };
// which gag is it that is on there? One that has not been seen yet keeps its name to itself
const onNow = (g) => {
  const o = bigOnes(g).find((o) => meets(o.zones, g.zones));
  return o ? seenIn(o).length ? o.title : 'MY TURN' : crowdedOut(g) ? 'A LITTLE LESS GOING ON' : 'MY TURN';
};
// rain waits for whatever is played to the end outdoors
const rainMustWait = (g) => g.rains && GAGS.find((o) => o.dry && !ENDING.has(o) && o.on?.() && finishes(o));
const clickedAgain = (e, z) => ({ ...e, z, cx: middle(z), cy: (z.y0 + z.y1) / 2, x: middle(z), y: (z.y0 + z.y1) / 2 }); // the same click, where they are by now
const forgets = (g, t) => {
  if (g.on?.() || NEXTINLINE.g === g) return;
  for (const [n, count] of Object.entries(g.counts)) {
    if (!count.n || t - count.at < g.forgets) continue;
    delete g.counts[n];
    if (g.forgotten) playsPart(g.file, '', g.forgotten);
  }
};
function whoseTurn(t) { // once a frame
  for (const g of ENDING) if (!g.on?.()) ENDING.delete(g);
  for (const g of GAGS) if (g.forgets) forgets(g, t);
  const { n, g, since } = NEXTINLINE, [, kind, i] = n.match(/^(\D*)(\d*)$/);
  if (!g) return;
  if (g.on?.() || t - since > GIVEUP) {
    NEXTINLINE.g = null;
    return;
  }
  if (t - since < 1.5) return;
  const z = zoneOf(n), e = z && clickedAgain({ n, i }, z);
  if (
    !belongsHere(g) || g.dry && tooWet() || g.waits?.() || rainMustWait(g) || mustWait(g) || wrongTime(g) ||
    e && g.when && !g.when(e)
  ) return;
  NEXTINLINE.g = null;
  if (visible(z)) (CLICK[n] || CLICK[kind])(e);
}
// dry: it needs fair weather, so it doesn't begin in the rain (soaked: what is said instead), and as long as it is on, it can't begin to rain (dryGagOn)
const GAGS = [], dryGagOn = () => GAGS.some((g) => g.dry && g.on?.());
// whatever can happen all by itself, once in a while: surprise(() => {...}). One of them is drawn (freshPick), so that none is any rarer than the others. When that is, the scene says (somethingHappens)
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
    const done = acting(g.zones, () => from === null ? part(e) : gilded(from, 1, () => part(e)), g.file); // null: it has had its golden box already
    if (DEV && done === false && sayings.some((b) => b.text && !before.has(b))) {
      throw new Error(`${g.name}: it said something, and then that it can't start. Nobody will see those words: use cannot`);
    }
    // its place is taken for as long as it is on, whatever is said in the meantime
    if (done !== false && !g.weather && !g.anytime) {
      acting(g.zones, () => g.acts?.filter((it) => isOn(it)).forEach((it) => hold(it)), g.file);
    }
    // other weather ends. What comes from the same file is the same weather, only more of it: a downpour doesn't end its own rain
    if (g.weather && done !== false) { for (const o of GAGS) if (o.file !== g.file && o.weather && o.on()) o.ends?.(); }
    return done;
  };
  const closer = (count, words) => { // one click nearer: the box is as full as the count
    BEGUN.set(g.file, g);
    const from = count.gold || 0;
    gilded(from, count.gold = count.n / count.of, () => playsPart(g.file, '', words));
  };
  if (DEV && 'time' in g && !TIMES.includes(g.time)) {
    throw new Error(`${[names].flat()[0]}: there is no such time in this scene (times)`);
  }
  sighting([names].flat()[0], g);
  if (g.comes) surprise(() => g.dry && tooWet() || summon(g.comes, g.start, g.where));
  g.zones = zonesOf({ ...g, where: typeof g.where === 'function' ? [] : g.where }); // a function can only say once it is clicked
  const hints = () => g.hint && hintAt(g.hinted?.name || [names].flat()[0], g.clicks, g.hint, { ...g.hinted, gag: g });
  const useless = DEV && g.minor && ['clicks', 'before', 'during', 'busy', 'where', 'dry', 'waits', 'when'].find((k) => k in how);
  if (useless) throw new Error(`${g.name}: a minor gag happens at any time and at the first click, so '${useless}' does nothing`);
  if (g.minor) { // no more than a click like any other, only that it is counted
    if (DEV) { for (const name of [names].flat()) newName(name); }
    for (const name of [names].flat()) CLICK[name] = g.start;
    hints();
    return;
  }
  const click = (e) => {
    const on = g.on?.();
    if (g.when && !g.when(e) && (!on || typeof g.otherwise === 'function')) return remark(g.otherwise, e); // not just now, and nobody can do anything about that
    if (!on && g.otherwise !== undefined && !belongsHere(g)) return remark(g.otherwise, e);
    // something may be in the way. It builds up all the same, and only the last click is told so
    let held = null;
    if (g.dry && tooWet()) held = () => heldUp(g, e, g.soaked ?? SCENE.soaked, 'BETTER WEATHER');
    else if (wrongTime(g) && !on) {
      remark(g.otherwise ?? SCENE.cannot, e);
      return onGrey(e, g.time.picture, g.time.says);
    }
    if (!held) g.always?.(e);
    if (on) return onStage(e.n) ? undefined : playsPart(g.file, e.n, () => remark(g.during, e));
    if (!held && g.joins?.(e)) return begin(g.joinIn, e);
    g.zones = zonesOf(g, e);
    const queue = () => {
      const first = g.waits?.() || rainMustWait(g);
      if (first) {
        return () =>
          heldUp(g, e, g.busy ?? SCENE.busy, typeof first === 'string' ? first : seenIn(first).length ? first.title : 'MY TURN');
      }
      if (mustWait(g)) return () => heldUp(g, e, g.busy ?? SCENE.busy, onNow(g)); // somebody else is on, in the same place
    };
    held ||= queue();
    const count = g.counts[g.apart ? e.n : ''] ||= { n: 0, of: drawn(g.clicks, e) };
    if (!belongsHere(g)) {
      if (count.n + 1 >= count.of) return heldUp(g, e, g.busy ?? SCENE.busy, awayFor());
      remark(g.busy ?? SCENE.busy, e);
      return onGrey(e, HOURGLASS, 'WAITING FOR: ' + awayFor());
    }
    if (held && count.n + 1 >= count.of) {
      makeRoom(g);
      if (!(g.dry && tooWet())) held = queue();
      if (held) return held();
    }
    if (count.n + 1 >= count.of) { // the newest click counts
      if (g.rains) makeRoom(g);
      NEXTINLINE.g = null;
    }
    // whoever is about to drive out of the picture turns round first, and then it begins
    if (UTURN.then && e.n === ONROAD.look?.name) return remark(SCENE.turning, e);
    if (count.n + 1 >= count.of && !g.ownWay && !g.walks && e.n === ONROAD.look?.name && tooFarAlong()) {
      const from = count.of > 1 ? count.gold || 0 : 1,
        after = () => {
          const z = zoneOf(e.n);
          if (!z) return;
          const there = clickedAgain(e, z);
          if (begin(g.start, there, null) === false) remark(g.cannot ?? SCENE.cannot, there);
        };
      if (begin(() => turnRound(after) && (remark(SCENE.turning, e), true), e, from)) {
        delete g.counts[g.apart ? e.n : ''];
        return;
      }
    }
    count.at = clock;
    if (++count.n >= count.of) {
      if (begin(g.start, e, count.of > 1 ? count.gold || 0 : 1) !== false) {
        delete g.counts[g.apart ? e.n : ''];
        g.found = true;
        // whoever clicked wants to see at once that it worked: also if it takes a while until the first line of it, or if there is none yet, because the road has to be free first
        const full = sayings.filter((b) => b.golden?.[1] >= 1 && b.t0 > clock - .01), late = full.find((b) => b.t0 > clock + .9);
        if (late || !full.length && (count.of > 1 || g.hello)) {
          if (late) late.golden = null;
          gilded(count.of > 1 ? count.gold || 0 : 1, 1, () => acting(g.zones, () => remark(g.hello ?? SCENE.hello, e), g.file));
        }
        return;
      }
      count.n = count.of - 1; // it can't be done just now. It says so, without a golden box, and the next click tries again
      return remark(g.cannot ?? SCENE.cannot, e);
    }
    closer(count, () => remark(g.before[Math.min(count.n || 1, g.before.length) - 1] ?? g.busy ?? SCENE.busy, e));
  };
  click.gag = g;
  if (DEV) { for (const name of [names].flat()) newName(name); }
  for (const name of [names].flat()) CLICK[name] = click;
  hints();
};
