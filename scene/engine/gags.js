/* ---------- gags. There is one way to click one into motion, and it is here: counting the clicks, waiting for its turn, the golden box, the hint. A gag only says what it is ----------
   gag('delorean', {                 what to click, or a list: any of them will do
     clicks: 3,                      how many it takes; [2, 5]: anything from 2 to 5, drawn anew every time; or a function. 1 if left out
     apart: true,                    everybody by that name counts for themselves (one bunny, three times)
     start(e) {...},                 the gag itself. Whatever is said first gets the golden box (on the way there, every click fills it a little further). If it can't start after all, it says nothing and returns false (cannot)
     hello: 'STOP REQUESTED!',       if the first line of it comes later than in a second: what it answers at once, in the golden box. Otherwise SCENE.hello
     before: ['HM.', 'I SAID HM.'],  what it says until then, click by click; the last one repeats
     on: () => playing(JUMP),        is it on right now?
     during: 'VWOOOP!',              what it says while it is
     busy: 'NOT NOW.',               what it says when it would begin now, but another gag is on in the same place. Otherwise SCENE.busy
     where: ['water'],               its zones, by name or as boxes of their own (stage.js), or a function that gives them. It only has to wait for a gag whose zones overlap. Everywhere if left out. The house it is at needn't be in there: occupies says that
     weather: true,                  it is only up in the air: in nobody's way, and nobody is in its way. ends(): how it makes room as soon as other weather comes
     anytime: true,                  waits for nobody
     waits: () => ...,               something else that has to be over first, wherever it is: that gag
     rides: CONVOY,                  it is part of something that was sent for, so that isn't somebody else
     when: (e) => ..., otherwise,    only then is it a gag at all, and what to say if not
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
  'clicks apart start hello before on during busy where anytime waits rides when otherwise cannot cast weather ends walks ownWay colour bonus always joins joinIn hint hinted minor title about clue kinds kind dry soaked counts'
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
    GAGS.push(Object.assign(what, { name, file: FILE }));
  };
// whoever wants no hints gets none, neither from the book nor from anybody on the street (clicks.js). That is kept as well, on its own, so that forgetting all gags doesn't change it
function wantHints(on) {
  GAGBOOK.hints = on;
  if (!on) sayings = sayings.filter((b) => !(b.idle && b.hint));
  try {
    if (!DEV && SCENE.book) localStorage.setItem(SCENE.book + ' hints', on ? 'on' : 'off');
  } catch { /* then it is only for today */ }
}
function jotDown(name, kind) {
  (GAGBOOK.seen[name] ||= []).push(kind);
  try {
    if (!DEV && SCENE.book) localStorage.setItem(SCENE.book, JSON.stringify(GAGBOOK.seen));
  } catch { /* then it is only for today */ }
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
  try {
    if (!DEV && SCENE.book) Object.assign(GAGBOOK.seen, JSON.parse(localStorage.getItem(SCENE.book)));
    if (!DEV && SCENE.book) GAGBOOK.hints = localStorage.getItem(SCENE.book + ' hints') !== 'off';
  } catch { /* nothing yet */ }
  for (const g of GAGS) g.found = seenIn(g).length > 0;
  showTried();
}
function forgetGags() { // and all over again
  GAGBOOK.seen = {};
  try {
    if (!DEV && SCENE.book) localStorage.removeItem(SCENE.book);
  } catch { /* there was nothing to forget */ }
  for (const g of GAGS) g.found = false;
  showTried();
}
const remark = (words, e) => {
  if (typeof words === 'function') words(e);
  else if (Array.isArray(words)) takeTurns(e.n, words);
  else if (words) say(words, e.n);
};
const drawn = (clicks) =>
  typeof clicks === 'function' ? clicks() : Array.isArray(clicks) ? Math.floor(rnd(clicks[0], clicks[1] + 1)) : clicks;
// It would happen, but something else is on. Whoever was clicked says so on grey paper with an hourglass (sparks.js), and what they are waiting for
// Until it is their turn nothing starts by itself and cuts in, but only for so long (HELDBACK). Then they glint and say so, and a bar on their paper runs down (DRAINS): as long as it does, the stage is kept free for them, and not a moment longer
const HELDBACK = 60, DRAINS = 10, MYTURN = { n: '', g: null, until: -99 };
const keptFree = () => clock < MYTURN.until || [...TOWAIT.values()].some((o) => clock - o.since < HELDBACK);
const TOWAIT = new Map();
// is that one in line for their turn? Then they stay where they are
const inLine = (name) => TOWAIT.has(name) || MYTURN.n === name && clock < MYTURN.until;
const heldUp = (g, e, words, by) => {
  remark(words, e);
  const b = sayings.findLast((b) => b.name === e.n && b.text && b.t0 <= clock + .01);
  if (b) {
    const plain = b.lines.length;
    Object.assign(b, {
      golden: null,
      waits: true,
      plain,
      lines: [...b.lines, ...wrap('WAITING FOR: ' + by)],
      life: b.life + 1.5,
    });
  }
  TOWAIT.set(e.n, { g, since: TOWAIT.get(e.n)?.since ?? clock });
};
// every other gag that is on. Weather doesn't count, nor do the small ones and those that wait for nobody
const bigOnes = (g) => GAGS.filter((o) => o !== g && o.title && o.start && !o.minor && !o.weather && !o.anytime && o.on()),
  crowdedOut = (g) => bigOnes(g).length >= SCENE.atOnce,
  // where it is, or would be if it began now
  zonesOf = (g, e) => g.weather ? [] : typeof g.where === 'function' ? g.where(e) : g.where,
  mustWait = (g) => !g.anytime && !g.weather && (crowdedOut(g) || engaged(g.zones, g.rides));
// which gag is it that is on there? One that has not been seen yet keeps its name to itself
const onNow = (g) => {
  const o = bigOnes(g).find((o) => meets(o.zones, g.zones));
  return o ? seenIn(o).length ? o.title : 'MY TURN' : crowdedOut(g) ? 'A LITTLE LESS GOING ON' : 'MY TURN';
};
function whoseTurn(t) { // once a frame
  const mine = MYTURN, held = (g) => g.dry && HOMETIME.rain || !!g.waits?.() || mustWait(g);
  if (t < mine.until) {
    if (!mine.g.on?.() && !held(mine.g)) return; // one after the other
    if (!mine.g.on?.()) TOWAIT.set(mine.n, { g: mine.g, since: t - HELDBACK }); // somebody else was clicked instead: back in line
    sayings = sayings.filter((b) => !b.drains);
    mine.until = -99;
  }
  for (const [n, { g, since }] of TOWAIT) {
    if (g.on?.() || t - since > 200) TOWAIT.delete(n);
    if (t - since < 2 || held(g)) continue;
    TOWAIT.delete(n);
    const z = zoneOf(n);
    if (!visible(z)) continue;
    say(nextLine(SCENE.ready, 'ready'), n);
    Object.assign(sayings[sayings.length - 1], { hint: true, drains: true, life: DRAINS });
    Object.assign(mine, { n, g, until: t + DRAINS });
    for (const wait of [.1, 1.2, 2.3]) sparkle(middle(z), z.y0 + 3, 9, [8, 18], [.7, 1.2], undefined, wait);
    return;
  }
}
// dry: it needs fair weather, so it doesn't begin in the rain (soaked: what is said instead), and as long as it is on, it can't begin to rain (dryGagOn)
const GAGS = [], dryGagOn = () => GAGS.some((g) => g.dry && g.on?.());
const gag = (names, how) => {
  const g = { clicks: 1, before: [], where: null, ...how, counts: {} };
  const begin = (part, e, from = 1) => {
    RUNS.set(g.file, g.zones);
    BEGUN.set(g.file, g);
    if (e.n === ONROAD.look?.name) ONROAD.file = g.file;
    const done = acting(g.zones, () => from === null ? part(e) : gilded(from, 1, () => part(e)), g.file); // null: it has had its golden box already
    if (g.weather && done !== false) { for (const o of GAGS) if (o !== g && o.weather && o.on()) o.ends?.(); }
    return done;
  };
  const closer = (count, words) => { // one click nearer: the box is as full as the count
    BEGUN.set(g.file, g);
    const from = count.gold || 0;
    gilded(from, count.gold = count.n / count.of, () => playsPart(g.file, '', words));
  };
  sighting([names].flat()[0], g);
  g.zones = zonesOf({ ...g, where: typeof g.where === 'function' ? [] : g.where }); // a function can only say once it is clicked
  if (g.minor) { // no more than a click like any other, only that it is counted
    for (const name of [names].flat()) CLICK[name] = g.start;
    return;
  }
  const click = (e) => {
    // something may be in the way. It builds up all the same, and only the last click is told so
    let held = null;
    if (g.dry && HOMETIME.rain) held = () => heldUp(g, e, g.soaked ?? SCENE.soaked, 'BETTER WEATHER');
    else if (g.when && !g.when(e)) {
      if (typeof g.otherwise === 'function') return remark(g.otherwise, e); // not a refusal: it does something else instead
      held = () => remark(g.otherwise, e);
    }
    if (!held) g.always?.(e);
    if (g.on?.()) return onStage(e.n) ? undefined : playsPart(g.file, e.n, () => remark(g.during, e));
    if (!held && g.joins?.(e)) return begin(g.joinIn, e);
    g.zones = zonesOf(g, e);
    const first = g.waits?.();
    if (first) held ||= () => heldUp(g, e, g.busy ?? SCENE.busy, seenIn(first).length ? first.title : 'MY TURN');
    if (mustWait(g)) held ||= () => heldUp(g, e, g.busy ?? SCENE.busy, onNow(g)); // somebody else is on, in the same place
    const count = g.counts[g.apart ? e.n : ''] ||= { n: 0, of: drawn(g.clicks) };
    if (held && count.n + 1 >= count.of) return held();
    // whoever is about to drive out of the picture turns round first, and then it begins
    if (UTURN.then && e.n === ONROAD.look?.name) return remark(SCENE.turning, e);
    if (count.n + 1 >= count.of && !g.ownWay && !g.walks && e.n === ONROAD.look?.name && tooFarAlong()) {
      const from = count.of > 1 ? count.gold || 0 : 1,
        after = () => {
          const z = zoneOf(e.n);
          if (!z) return;
          const there = { ...e, z, cx: middle(z), cy: (z.y0 + z.y1) / 2, x: middle(z), y: (z.y0 + z.y1) / 2 };
          if (begin(g.start, there, null) === false) remark(g.cannot ?? SCENE.cannot, there);
        };
      if (begin(() => turnRound(after) && (remark(SCENE.turning, e), true), e, from)) {
        delete g.counts[g.apart ? e.n : ''];
        return;
      }
    }
    if (++count.n >= count.of) {
      if (begin(g.start, e, count.of > 1 ? count.gold || 0 : 1) !== false) {
        delete g.counts[g.apart ? e.n : ''];
        g.found = true;
        // whoever clicked wants to see at once that it worked, even if it takes a while until the first line of it
        const late = sayings.find((b) => b.golden && b.t0 > clock + .9);
        if (late) {
          const [from] = late.golden;
          late.golden = null;
          gilded(from, 1, () => acting(g.zones, () => remark(g.hello ?? SCENE.hello, e), g.file));
        }
        return;
      }
      count.n = count.of - 1; // it can't be done just now. It says so, without a golden box, and the next click tries again
      return remark(g.cannot ?? SCENE.cannot, e);
    }
    closer(count, () => remark(g.before[Math.min(count.n || 1, g.before.length) - 1] ?? g.busy ?? SCENE.busy, e));
  };
  click.gag = g;
  for (const name of [names].flat()) CLICK[name] = click;
  if (g.hint) hintAt(g.hinted?.name || [names].flat()[0], g.clicks, g.hint, { ...g.hinted, gag: g });
};
