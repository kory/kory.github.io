/* ---------- the stage: what is going on, who says what, and the sparks that fly ---------- */
// everything that happens for a while: when it began, and how long it lasts
const act = (stay, more) => ({ at: -99, stay, ...more }), playing = (a, t = clock) => t >= a.at && t - a.at < a.stay;
// what happens only once each time something is on: if (a > 3 && firstIn(HAUL, 'pops')) sparkle(...). Nobody has to remember that it has happened, or to forget it for the next time
// Asking counts as doing it, so ask last. run: what tells this time from the next one, if that isn't when it began (at)
const firstIn = (it, what, run = it.at) => {
  const did = it.did ||= {};
  if (did[what] === run) return false;
  did[what] = run;
  return true;
};
// is any of these on, or planned already? An act or a stop counts from the moment it is set, even if it only begins later: a car is still on its way to where it stops. A closure (road.js), or a vehicle, counts as soon as it is sent for. Anything else says so itself: () => ...
const isOn = (...its) =>
  its.flat().some((it) =>
    typeof it === 'function' ? it() : 'stay' in it ? it.at !== Infinity && clock < it.at + it.stay : sentFor(it)
  );
// whatever pulls over when you click it, as often as you like. The road's own clock waits meanwhile, so whoever comes next is never early
const BRAKE = 1.3, stops = act, road = { lost: 0, stop: stops(BRAKE) };
// for how many seconds it has been standing still. Before that it is still braking: nobody gets out, no door opens and nothing is unloaded until this is more than 0. And it drives off again at standsFor
const stoodFor = (stop, t = clock) => t - stop.at - BRAKE - (stop.backs || 0), // backs: for how many seconds it backs into a gap first (road.js)
  standsFor = (stop) => stop.stay - BRAKE * 2 - (stop.backs || 0);
// stay: for how long, if that is different every time. Say it here: changed beforehand, the stop it has just made would count as longer than it was, and the traffic would jump. False while somebody is still standing there
const hail = (stop, stay = stop.stay) => {
  const was = road.stop;
  if (clock >= was.at && clock - was.at < was.stay) return false;
  if (clock >= was.at) road.lost += was.stay - BRAKE;
  road.stop = stop;
  Object.assign(stop, { at: clock, stay, aside: 0, backs: 0, by: 0, done: 0 });
  stop.where = onRoad();
  stop.staged = STAGE.acts; // for a gag, and not just to say hello
  return true;
};
// it drives off again then, and not before. when: on the clock
const leavesAt = (stop, when) => {
  if (DEV && when < stop.at + BRAKE + (stop.backs || 0)) {
    throw new Error('leavesAt: it would have to leave before it has even stopped');
  }
  stop.stay = when - stop.at + BRAKE;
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
/* who is in whose way? A gag takes up zones, and two gags can go on at the same time unless their zones overlap
   A zone is a box on the ground, seen from above: [left, far, right, near], in the world, and in rows as on our side of the street (SCENE.walkable.row). What is far away is never in the way of what is near, however close they are in the picture
   SCENE.zones has names for the usual ones: 'road', 'water'. A box of its own will do as well, and so will a house (plotOf). Zones may lie inside each other: 'lawn' is in the way of every house on it
   where: a list of them. null: everywhere, in the way of all others. Nowhere ([]) is in nobody's way, not even of whoever is everywhere. Whoever only crosses a zone needn't mention it
   What takes up its zones, for how long, all by itself:
     a scene (play) of two lines or more, until the last one is over. One remark on its own never does, however late it comes
     the road, and wherever else that gag plays, as long as somebody has pulled over or been sent for
     the house that a gag says it is at (occupies, doors.js)
   hold is for everything else. What starts by itself (byThemselves, onCue) only holds it softly: a click may break in, and then the rest of its lines are dropped. A gag that is clicked looks after that itself (gags.js), everything else asks showtime(), and waits until nothing at all is going on */
const boxOfZone = (zone) => {
    const box = typeof zone === 'string' ? SCENE.zones[zone] : zone;
    if (DEV && !(box?.length === 4)) throw new Error(`There is no zone '${zone}' in SCENE.zones`);
    return box;
  },
  overlap = ([a, b, c, d], [e, f, g, h]) => a < g && e < c && b < h && f < d,
  meets = (a, b) => {
    if (a?.length === 0 || b?.length === 0) return false;
    return !a || !b || a.some((p) => b.some((q) => overlap(boxOfZone(p), boxOfZone(q))));
  },
  around = (x, y, room = 14) => [x - room, y - 4, x + room, y + 4]; // a box around one spot on the ground
const STAGE = { held: [], softly: -99, where: null, acts: false, file: '', reacting: null }, // held: [until when, where]. acts, where, file: a gag is just being started, or a car drawn, its zones, and which gag it is. reacting: who has been clicked and is not a gag (only while building). They may not take the stage
  RUNS = new Map(), // where the gag from that file is, or was last. A scene that it only begins later on takes up the same zones
  actFile = () => STAGE.acts ? STAGE.file : PART.file,
  whereNow = () => STAGE.acts ? STAGE.where : RUNS.get(PART.file) ?? null,
  heldTill = ([until]) => typeof until === 'object' ? until.at + until.stay : until,
  // for so many seconds, or for as long as an act is on
  hold = (secs, where = whereNow()) => {
    if (DEV && STAGE.reacting) throw new Error(STAGE.reacting + ' takes the stage, so it has to be a gag (gags.js)');
    STAGE.held = [...STAGE.held.filter((o) => heldTill(o) > clock), [
      typeof secs === 'object' ? secs : clock + secs,
      where,
      actFile(),
    ]];
  },
  acting = (where, run, name = '') => {
    const { where: was, acts, file } = STAGE;
    Object.assign(STAGE, { where, acts: true, file: name });
    try {
      return run();
    } finally {
      Object.assign(STAGE, { where: was, acts, file });
    }
  },
  // whoever stops or sends for a car takes up the road, and wherever else that gag plays, until the car has gone
  ROAD = ['road'],
  onRoad = () => STAGE.acts ? STAGE.where : ROAD,
  engaged = (where = null, mine = []) =>
    // mine: whoever was sent for, or has pulled over, on your own account doesn't count. Nor does a whole file, if that is where you belong (theirWorld, gags.js)
    STAGE.held.some((o) => clock < heldTill(o) && ![mine].flat().includes(o[2]) && meets(o[1], where)) ||
    clock < road.stop.at + road.stop.stay && ![mine].flat().includes(road.stop) && meets(road.stop.where, where) ||
    [hasPassed() ? null : GUEST.now, ...GUEST.next].some((o) =>
      o && ![o.c, o.file].some((it) => [mine].flat().includes(it)) && meets(o.where, where)
    ) ||
    !!where && OCCUPIED.some(({ doors, file }) => file !== PART.file && takenDoors(doors).some((i) => meets([plotOf(i)], where))), // your own house isn't in your way
  // a gag is running down here (SCENE.walkable.zones) right now, and not just waiting for its turn. onlyRoad: and it is about whatever is driving there
  staged = (onlyRoad = false) => {
    const { at, stay, staged: meant } = road.stop, { zones } = SCENE.walkable;
    return meant && clock >= at && clock < at + stay || !!GUEST.now && meets(GUEST.now.where, zones) ||
      !onlyRoad && STAGE.held.some((o) => clock < heldTill(o) && meets(o[1], zones));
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
  // is a gag on that this file belongs to, or that has this somebody in its cast?
  isRunning = (file, name) => {
    if (RUNNING.t !== clock) {
      const on = GAGS.filter((g) => g.start && !g.minor && !g.weather && g.on?.()); // what is said in the rain isn't part of a gag because of that
      Object.assign(RUNNING, {
        t: clock,
        files: new Set(on.map((g) => g.file)),
        names: new Set(on.flatMap((g) => g.cast || [])),
      });
    }
    return RUNNING.files.has(file) || RUNNING.names.has(name);
  },
  inGag = ({ file, name } = PART) => staged() && (isRunning(file, name) || clock < CAST.get(name));
// a scene is a list of lines: [who, what, how many seconds in].
// Somebody may have a part in two gags at once. Nobody says two things at a time: the second line waits until the first is over, and if that takes too long (LATE), it is left out
const LATE = 4;
const oneAtATime = (b, mayDrop) => {
  let t = b.t0, other;
  const inTheWay = (o) =>
    o !== b && o.scripted && o.name === b.name && o.file !== b.file && o.t0 < t + b.life && o.t0 + o.life > t;
  while (other = sayings.find(inTheWay)) t = other.t0 + other.life + .3;
  if (t - b.t0 <= LATE || !mayDrop) b.t0 = t;
  else sayings = sayings.filter((o) => o !== b);
};
const play = (script, wait = 0) => {
  if (script.length > 1 && clock < STAGE.softly) {
    sayings = sayings.filter((b) => b.show !== 'softly');
    STAGE.softly = clock;
  }
  const gold = golden, opens = Math.min(...script.map(([, , at = 0]) => at));
  let first = true;
  const names = new Set(), late = []; // late: what had to wait, because somebody was still speaking. Whatever comes after that waits just as long, so that no answer comes before its question
  golden = null;
  for (const [who, what, at = 0, how] of script) {
    const b = say(what, who, wait + at + Math.max(0, ...late.filter((o) => o.at <= at).map((o) => o.by)), how);
    b.scripted = script.length > 1; // part of a scene: a remark doesn't get in its way (onStage)
    b.marked ||= b.scripted;
    if (first && at === opens) {
      b.golden = gold;
      first = false;
    }
    names.add(who);
    if (b.scripted) oneAtATime(b, !b.golden);
    if (b.t0 > clock + wait + at + .01) late.push({ at, by: b.t0 - clock - wait - at });
    if (script.length > 1) hold(b.t0 + b.life - clock);
  }
  if (script.length < 2) return;
  const over = Math.max(...sayings.filter((b) => b.scripted && names.has(b.name)).map((b) => b.t0 + b.life));
  for (const n of names) CAST.set(n, over);
};
const byThemselves = (script) => {
  for (const [who, what, at = 0] of script) {
    const b = say(what, who, at);
    b.show = 'softly';
    STAGE.softly = Math.max(STAGE.softly, b.t0 + b.life);
  }
};
// a gag that starts by itself, every so many seconds. If another one is on, it waits in the wings
const onCue = (a, t) => {
  a.next ??= a.every;
  if (t < a.next || showtime() || elsewhere(t)) return false;
  a.at = t;
  a.next = t + a.every;
  STAGE.softly = Math.max(STAGE.softly, t + a.stay);
  return true;
};
// what comes by itself now and then: has it been long enough (it.next)? If it can't come just then, it tries again `soon` seconds later. Whoever asks says when the next time is: it.next = ...
const isDue = (it, t, free, soon = 6) => {
  if (!(t > it.next)) return false;
  if (!elsewhere(t) && free()) return true;
  it.next = t + soon;
  return false;
};
// in the middle of a line of a scene, or about to say one. However often they are clicked then, they don't talk over it
const onStage = (n) => sayings.some((b) => b.scripted && b.name === n && clock > b.t0 - 1.6 && clock < b.t0 + b.life);
// but whatever answers a click that counts (golden, speech.js) is always said
const takeTurns = (n, list, wait, deck = n) => wait || golden || !onStage(n) ? say(nextLine(list, deck), n, wait) : undefined; // deck: whose turn it is, if one character has several sets of lines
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
