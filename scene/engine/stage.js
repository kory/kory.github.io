/* ---------- the stage: what is going on, who says what, and the sparks that fly ---------- */
// everything that happens for a while: when it began, and how long it lasts
const act = (stay, more) => ({ at: -99, stay, ...more }), playing = (a, t = clock) => t >= a.at && t - a.at < a.stay;
// whatever pulls over when you click it, as often as you like. The road's own clock waits meanwhile, so whoever comes next is never early
const BRAKE = 1.3, stops = act, road = { lost: 0, stop: stops(BRAKE) };
// stay: for how long, if that is different every time. Say it here: changed beforehand, the stop it has just made would count as longer than it was, and the traffic would jump. False while somebody is still standing there
const hail = (stop, stay = stop.stay) => {
  const was = road.stop;
  if (clock >= was.at && clock - was.at < was.stay) return false;
  if (clock >= was.at) road.lost += was.stay - BRAKE;
  road.stop = stop;
  Object.assign(stop, { at: clock, stay });
  stop.where = onRoad();
  stop.staged = STAGE.acts; // for a gag, and not just to say hello
  return true;
};
const roadTime = (t) => {
  const { at, stay } = road.stop, a = t - at, ease = (u) => BRAKE * (u ** 3 - u ** 4 / 2);
  return t - road.lost -
    (a <= 0
      ? 0
      : a < BRAKE
      ? ease(a / BRAKE)
      : a < stay - BRAKE
      ? a - BRAKE / 2
      : stay - BRAKE - ease(clamp((stay - a) / BRAKE)));
};
// a gag has its part of the picture to itself: some of SCENE.places. Two that share none can go on at the same time. Whoever doesn't say where is everywhere (null), and gets in the way of all others
// A scene (play) of two lines or more holds its place until the last one is over, and so does the road as long as somebody has pulled over or been sent for: a new gag gets this for free. One remark on its own never does, however late it comes. hold is for everything else
// What starts by itself (byThemselves, onCue) only holds it softly: a click may break in, and then the rest of its lines are dropped. A gag that is clicked looks after that itself (gags.js), everything else asks showtime(), and waits until nothing at all is going on
// Nowhere ([]) is in nobody's way, not even of whoever is everywhere
const meets = (a, b) => (!a || !b || a.some((place) => b.includes(place))) && a?.length !== 0 && b?.length !== 0;
const STAGE = { held: [], softly: -99, where: null, acts: false, reacting: null }, // held: [until when, where]. acts, where: a gag is just being started, or a car drawn, and its places. reacting: who has been clicked and is not a gag (only while building). They may not take the stage
  hold = (secs, where = STAGE.where) => {
    if (DEV && STAGE.reacting) throw new Error(STAGE.reacting + ' takes the stage, so it has to be a gag (gags.js)');
    STAGE.held = [...STAGE.held.filter(([until]) => until > clock), [clock + secs, where]];
  },
  acting = (where, run) => {
    const { where: was, acts } = STAGE;
    Object.assign(STAGE, { where, acts: true });
    const done = run();
    Object.assign(STAGE, { where: was, acts });
    return done;
  },
  // whoever stops or sends for a car takes up the road, and wherever else that gag plays, until the car has gone
  ROAD = ['road'],
  onRoad = () => STAGE.acts ? STAGE.where : ROAD,
  engaged = (where = null, mine = []) =>
    // mine: whoever was sent for, or has pulled over, on your own account doesn't count
    STAGE.held.some(([until, place]) => clock < until && meets(place, where)) ||
    clock < road.stop.at + road.stop.stay && ![mine].flat().includes(road.stop) && meets(road.stop.where, where) ||
    [hasPassed() ? null : GUEST.now, ...GUEST.next].some((c) => c && ![mine].flat().includes(c) && meets(c.where, where)),
  // a gag is running down here (SCENE.walkable.places) right now, and not just waiting for its turn. onlyRoad: and it is about whatever is driving there
  staged = (onlyRoad = false) => {
    const { at, stay, staged: meant } = road.stop, { places } = SCENE.walkable;
    return meant && clock >= at && clock < at + stay || !!GUEST.now && meets(GUEST.now.where, places) ||
      !onlyRoad && STAGE.held.some(([until, place]) => clock < until && meets(place, places));
  },
  // for whatever starts by itself: is something on? Or is somebody waiting for their turn (gags.js), who comes first?
  showtime = () => clock < STAGE.softly || engaged() || keptFree();
// who is in a gag that is running, and who only happens to walk by? Nobody has to say so. In it is whatever comes from the same file as the gag (FILE, build.ts), and whoever has a line in the scene that is being played, until that is over (CAST)
// PART: what is being drawn just now: the file it comes from, and its name if it has one
const CAST = new Map(), RUNNING = { t: NaN, files: new Set(), names: new Set() };
let PART = { file: '', name: '' };
const playsPart = (file, name, draw) => {
    const was = PART;
    PART = { file: file ?? was.file, name: name || was.name };
    try {
      return draw();
    } finally {
      PART = was;
    }
  },
  inGag = ({ file, name } = PART) => {
    if (!staged()) return false;
    if (RUNNING.t !== clock) {
      const on = GAGS.filter((g) => g.start && !g.minor && g.on?.());
      Object.assign(RUNNING, {
        t: clock,
        files: new Set(on.map((g) => g.file)),
        names: new Set(on.flatMap((g) => g.cast || [])),
      });
    }
    return RUNNING.files.has(file) || RUNNING.names.has(name) || clock < CAST.get(name);
  };
// a scene is a list of lines: [who, what, how many seconds in].
const play = (script, wait = 0) => {
  if (script.length > 1 && clock < STAGE.softly) {
    sayings = sayings.filter((b) => b.show !== 'softly');
    STAGE.softly = clock;
  }
  const gold = golden, opens = Math.min(...script.map(([, , at = 0]) => at));
  let first = true;
  const names = new Set();
  golden = null;
  for (const [who, what, at = 0, ...where] of script) {
    say(what, who, wait + at, ...where);
    const b = sayings[sayings.length - 1];
    b.scripted = script.length > 1; // part of a scene: a remark doesn't get in its way (onStage)
    if (first && at === opens) {
      b.golden = gold;
      first = false;
    }
    names.add(who);
    if (script.length > 1) hold(b.t0 + b.life - clock);
  }
  if (script.length < 2) return;
  const over = Math.max(...sayings.filter((b) => b.scripted && names.has(b.name)).map((b) => b.t0 + b.life));
  for (const n of names) CAST.set(n, over);
};
const byThemselves = (script) => {
  for (const [who, what, at = 0] of script) {
    say(what, who, at);
    const b = sayings[sayings.length - 1];
    b.show = 'softly';
    STAGE.softly = Math.max(STAGE.softly, b.t0 + b.life);
  }
};
// a gag that starts by itself, every so many seconds. If another one is on, it waits in the wings
const onCue = (a, t) => {
  a.next ??= a.every;
  if (t < a.next || showtime()) return false;
  a.at = t;
  a.next = t + a.every;
  STAGE.softly = Math.max(STAGE.softly, t + a.stay);
  return true;
};
// in the middle of a line of a scene, or about to say one. However often they are clicked then, they don't talk over it
const onStage = (n) => sayings.some((b) => b.scripted && b.name === n && clock > b.t0 - 1.6 && clock < b.t0 + b.life);
const takeTurns = (n, list, wait, deck = n) => wait || !onStage(n) ? say(nextLine(list, deck), n, wait) : undefined; // deck: whose turn it is, if one character has several sets of lines
// and nobody interrupts for a while
const speak = ({ n }) => {
    if (sayings.some((b) => b.name === n && b.t0 > clock && b.t0 - clock < 3)) return;
    takeTurns(n, TALK[n] || SCENE.greetings);
    hush();
  },
  hush = () => {
    chatAt = Math.max(chatAt, clock + 9);
  };
const lines = (...list) => ({ n }) => takeTurns(n, list),
  dearly = (...list) => ({ n, z, cx }) => {
    takeTurns(n, list);
    hearts(cx, z.y0);
  },
  swings = (h, opening, closing, wait = 0) => ({ n }) => {
    const open = flip(h);
    say(open ? opening : closing, n, open ? wait : 0);
  };
// where in the picture something belongs. The scene names the places itself, by calling drawOnto(name) at the right moment; a gag adds itself to one with onto(name, draw). 'light' always exists: it comes last, on top of the finished picture
// depth: the higher, the nearer
// one broken gag must not stop the whole picture: it is left out from then on, and everything else goes on. While building it says so, loudly
const BROKENDOWN = new Set();
function unlessBroken(it, run, at) {
  if (BROKENDOWN.has(it)) return;
  try {
    let all;
    playsPart(it.file, '', () => apart(() => all = forNow(() => run(...at))));
    return all;
  } catch (e) {
    if (DEV) throw e;
    console.error(e);
    BROKENDOWN.add(it);
  }
}
const PLACES = {},
  onto = (where, draw, depth = 0) => {
    (PLACES[where] ||= []).push({ draw, depth, file: FILE });
    PLACES[where].sort((a, b) => a.depth - b.depth);
  },
  DRAWNON = new Set(), // only while building: the layers that the scene does draw (dev.js)
  drawOnto = (where, ...at) => {
    if (DEV) DRAWNON.add(where);
    for (const it of PLACES[where] || []) unlessBroken(it, it.draw, at);
    passBy(where, at[0]); // and then whoever is on foot, hidden only by what is nearer than they are (afoot.js)
  };
// what somebody has to say when nothing else is going on: talks({name: ['...', '...']})
const TALK = {},
  talks = (more) => {
    Object.assign(TALK, more);
  };
