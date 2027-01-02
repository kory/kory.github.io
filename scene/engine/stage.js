/* ---------- what is going on: acts, zones, dialogues and layers ---------- */
// An act lasts for a while. at is the time when it began, and stay its length.
const act = (stay, more) => ({ at: -99, stay, ...more }),
  playing = (a, t = clock) => t >= a.at && t - a.at < a.stay;
// True only once each time an act runs: if (a > 3 && firstIn(HAUL, 'pops')) sparkle(...). Nothing has to be reset.
// Asking counts as doing, so put it last in a condition. run: what distinguishes one run from the next, if that isn't the start time.
const firstIn = (it, what, run = it.at) => {
  const did = (it.did ||= {});
  if (did[what] === run) return false;
  did[what] = run;
  return true;
};
// Whether any of these is going on or already planned. An act or a stop counts as soon as its start is set, even if that lies in the future. A closure (road.js) or a vehicle counts as soon as it has been sent for. Use a function for anything else.
const isOn = (...its) =>
  its
    .flat()
    .some((it) =>
      typeof it === 'function'
        ? it()
        : 'stay' in it
          ? it.at !== Infinity && clock < it.at + it.stay
          : sentFor(it),
    );
// A stop is an act for a vehicle. The clock of the road stands still meanwhile, so the next vehicle doesn't come early.
const BRAKE = 1.3,
  stops = act,
  road = { lost: 0, stop: stops(BRAKE) };
// The seconds that the vehicle has been standing still. While it is negative, the vehicle is still braking, and nobody should get out yet. It drives off when this reaches standsFor.
const stoodFor = (stop, t = clock) => t - stop.at - BRAKE - (stop.backs || 0), // backs: the seconds that it needs to back into a gap first (road.js).
  standsFor = (stop) => stop.stay - BRAKE * 2 - (stop.backs || 0);
// Starts a stop. stay: its length, if it differs each time. Always pass it here. Changing it beforehand would also change the previous stop, and the traffic would jump. Returns false if a vehicle is still standing there.
const hail = (stop, stay = stop.stay) => {
  const was = road.stop;
  if (clock >= was.at && clock - was.at < was.stay) return false;
  if (clock >= was.at) road.lost += was.stay - BRAKE;
  road.stop = stop;
  Object.assign(stop, { at: clock, stay, aside: 0, backs: 0, by: 0, done: 0 });
  stop.where = onRoad();
  stop.staged = STAGE.acts; // It stops for a gag and not only to answer a click.
  return true;
};
// The vehicle drives off at this time and not earlier. when: a time on the clock.
const leavesAt = (stop, when) => {
  if (DEV && when < stop.at + BRAKE + (stop.backs || 0)) {
    throw new Error('leavesAt: it would have to leave before it has even stopped');
  }
  stop.stay = when - stop.at + BRAKE;
};
const roadTime = (t) => {
  const { at, stay } = road.stop,
    a = t - at,
    ease = (u) => BRAKE * (u ** 3 - u ** 4 / 2);
  return (
    t -
    road.lost -
    (a <= 0
      ? 0
      : a < BRAKE
        ? ease(a / BRAKE)
        : a < stay - BRAKE
          ? a - BRAKE / 2
          : stay - BRAKE - ease(clamp((stay - a) / BRAKE)))
  );
};
/* Zones. A gag occupies zones, and two gags can run at the same time if their zones don't overlap.
   A zone is a rectangle on the ground, seen from above: [left, far, right, near], in world positions and in the rows of our side of the street (SCENE.walkable.row). Things that are close together in the picture can be far apart on the ground.
   SCENE.zones names the usual ones, such as 'road' and 'water'. You can also use a box of your own, or the ground of a house (plotOf). Zones may contain each other: 'lawn' overlaps with every house on it.
   where is a list of zones. null means everywhere, and an empty list means nowhere. A gag that only crosses a zone doesn't have to list it.
   These things occupy zones without any extra code:
     a dialogue (play) of two or more lines, until the last one is over. A single remark doesn't
     a vehicle that has stopped or been sent for. It occupies the road and the other zones of its gag
     the house that a gag has announced with occupies (doors.js)
   Use hold for anything else. Things that start by themselves (byThemselves, onCue) only hold their zones softly: a click interrupts them, and their remaining lines are dropped. Gags look after all of this themselves (gags.js). Other code should ask showtime() and wait until nothing is going on.
   docs/explanation/sharing-the-street.md describes the rules from the visitor's side. */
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
  around = (x, y, room = 14) => [x - room, y - 4, x + room, y + 4]; // A box around a spot on the ground.
const STAGE = { held: [], softly: -99, where: null, acts: false, file: '', reacting: null }, // held: [until when, where]. acts, where, file: the gag or vehicle that is being started or drawn, with its zones. reacting: somebody who was clicked and isn't a gag (only in the --dev build). They may not start a dialogue.
  RUNS = new Map(), // The zones of the gag in each file, for dialogues that begin later.
  actFile = () => (STAGE.acts ? STAGE.file : PART.file),
  whereNow = () => (STAGE.acts ? STAGE.where : (RUNS.get(PART.file) ?? null)),
  heldTill = ([until]) => (typeof until === 'object' ? until.at + until.stay : until),
  // For this many seconds, or for as long as an act is on.
  hold = (secs, where = whereNow()) => {
    if (DEV && STAGE.reacting)
      throw new Error(STAGE.reacting + ' takes the stage, so it has to be a gag (gags.js)');
    STAGE.held = [
      ...STAGE.held.filter((o) => heldTill(o) > clock),
      [typeof secs === 'object' ? secs : clock + secs, where, actFile()],
    ];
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
  // A vehicle that has stopped or been sent for occupies the road and the other zones of its gag until it has gone.
  ROAD = ['road'],
  onRoad = () => (STAGE.acts ? STAGE.where : ROAD),
  engaged = (where = null, mine = []) =>
    // mine: the gag's own vehicles and stops, which don't count. It can also contain a whole file (theirWorld, gags.js).
    STAGE.held.some(
      (o) => clock < heldTill(o) && ![mine].flat().includes(o[2]) && meets(o[1], where),
    ) ||
    (clock < road.stop.at + road.stop.stay &&
      ![mine].flat().includes(road.stop) &&
      meets(road.stop.where, where)) ||
    [hasPassed() ? null : GUEST.now, ...GUEST.next].some(
      (o) => o && ![o.c, o.file].some((it) => [mine].flat().includes(it)) && meets(o.where, where),
    ) ||
    (!!where &&
      OCCUPIED.some(
        ({ doors, file }) =>
          file !== PART.file && takenDoors(doors).some((i) => meets([plotOf(i)], where)),
      )), // A gag's own house doesn't block it.
  // Whether a gag is running in SCENE.walkable.zones at the moment and isn't just waiting. onlyRoad: only gags with a vehicle.
  staged = (onlyRoad = false) => {
    const { at, stay, staged: meant } = road.stop,
      { zones } = SCENE.walkable;
    return (
      (meant && clock >= at && clock < at + stay) ||
      (!!GUEST.now && meets(GUEST.now.where, zones)) ||
      (!onlyRoad && STAGE.held.some((o) => clock < heldTill(o) && meets(o[1], zones)))
    );
  },
  // For things that start by themselves: whether anything is going on, or a gag is waiting for its turn (gags.js).
  showtime = () => clock < STAGE.softly || engaged() || keptFree();
// Decides who belongs to a running gag and who only walks by. Everything from the gag's file belongs to it (FILE, build.ts). So does everybody with a line in the current dialogue, until it is over (CAST).
// PART: the file and the name of whatever is being drawn.
const CAST = new Map(),
  RUNNING = { t: NaN, files: new Set(), names: new Set() };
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
  // Whether a gag is on that belongs to this file, or that has this person in its cast.
  isRunning = (file, name) => {
    if (RUNNING.t !== clock) {
      const on = GAGS.filter((g) => g.start && !g.minor && !g.weather && g.on?.()); // Remarks about the rain don't belong to a gag.
      Object.assign(RUNNING, {
        t: clock,
        files: new Set(on.map((g) => g.file)),
        names: new Set(on.flatMap((g) => g.cast || [])),
      });
    }
    return RUNNING.files.has(file) || RUNNING.names.has(name);
  },
  inGag = ({ file, name } = PART) => staged() && (isRunning(file, name) || clock < CAST.get(name));
// A dialogue is a list of lines: [who, what, after how many seconds].
// Somebody may have lines in two gags at once. The second line waits until the first is over. If that takes longer than LATE, it is left out.
const LATE = 4;
const oneAtATime = (b, mayDrop) => {
  let t = b.t0,
    other;
  const inTheWay = (o) =>
    o !== b &&
    o.scripted &&
    o.name === b.name &&
    o.file !== b.file &&
    o.t0 < t + b.life &&
    o.t0 + o.life > t;
  while ((other = sayings.find(inTheWay))) t = other.t0 + other.life + 0.3;
  if (t - b.t0 <= LATE || !mayDrop) b.t0 = t;
  else sayings = sayings.filter((o) => o !== b);
};
const play = (script, wait = 0) => {
  if (script.length > 1 && clock < STAGE.softly) {
    sayings = sayings.filter((b) => b.show !== 'softly');
    STAGE.softly = clock;
  }
  const gold = golden,
    opens = Math.min(...script.map(([, , at = 0]) => at));
  let first = true;
  const names = new Set(),
    late = []; // late: lines that had to wait because somebody was still speaking. Everything after them waits just as long, so that no answer comes before its question.
  golden = null;
  for (const [who, what, at = 0, how] of script) {
    const b = say(
      what,
      who,
      wait + at + Math.max(0, ...late.filter((o) => o.at <= at).map((o) => o.by)),
      how,
    );
    b.scripted = script.length > 1; // It is part of a dialogue, so small remarks don't interrupt it (onStage).
    b.marked ||= b.scripted;
    if (first && at === opens) {
      b.golden = gold;
      first = false;
    }
    names.add(who);
    if (b.scripted) oneAtATime(b, !b.golden);
    if (b.t0 > clock + wait + at + 0.01) late.push({ at, by: b.t0 - clock - wait - at });
    if (script.length > 1) hold(b.t0 + b.life - clock);
  }
  if (script.length < 2) return;
  const over = Math.max(
    ...sayings.filter((b) => b.scripted && names.has(b.name)).map((b) => b.t0 + b.life),
  );
  for (const n of names) CAST.set(n, over);
};
const byThemselves = (script) => {
  for (const [who, what, at = 0] of script) {
    const b = say(what, who, at);
    b.show = 'softly';
    STAGE.softly = Math.max(STAGE.softly, b.t0 + b.life);
  }
};
// Starts an act every it.every seconds. If something else is going on, it waits.
const onCue = (a, t) => {
  a.next ??= a.every;
  if (!isDue(a, t)) return false;
  a.at = t;
  a.next = t + a.every;
  STAGE.softly = Math.max(STAGE.softly, t + a.stay);
  return true;
};
// For things that come by themselves: whether it.next has passed. If it isn't possible at that moment, it tries again after `soon` seconds. The caller sets the next time with it.next = ...
const isDue = (it, t, free = () => true, soon = 0) => {
  if (!(t > it.next)) return false;
  if (!elsewhere(t) && !showtime() && free()) return true;
  it.next = t + soon;
  return false;
};
// Whether somebody is speaking in a dialogue, or is about to. Clicks don't make them talk over it.
const onStage = (n) =>
  sayings.some((b) => b.scripted && b.name === n && clock > b.t0 - 1.6 && clock < b.t0 + b.life);
// The answer to a click that counts is always shown (golden, speech.js).
const takeTurns = (n, list, wait, deck = n) =>
  wait || golden || !onStage(n) ? say(nextLine(list, deck), n, wait) : undefined; // deck: the key for the order of lines, if somebody has several lists.
// Nobody else speaks for a while afterwards.
const speak = ({ n }) => {
    if (sayings.some((b) => b.name === n && b.t0 > clock && b.t0 - clock < 3)) return;
    takeTurns(n, TALK[n] || SCENE.greetings);
    hush();
  },
  hush = () => {
    chatAt = Math.max(chatAt, clock + 9);
  };
const lines =
    (...list) =>
    ({ n }) =>
      takeTurns(n, list),
  dearly =
    (...list) =>
    ({ n, z, cx }) => {
      takeTurns(n, list);
      hearts(cx, z.y0);
    },
  swings =
    (h, opening, closing, wait = 0) =>
    ({ n }) => {
      const open = flip(h);
      say(open ? opening : closing, n, open ? wait : 0);
    };
// Layers. The scene defines them by calling drawOnto(name) at the right moment. Gags add drawings with onto(name, draw). The layer 'light' always exists. It is drawn last, on top of the finished picture.
// depth: a higher number is drawn later.
// If a drawing function throws an error, the published page leaves it out from then on and continues. The --dev build stops with the error.
const BROKENDOWN = new Set();
function unlessBroken(it, run, at) {
  if (BROKENDOWN.has(it)) return;
  try {
    let all;
    playsPart(it.file, '', () => apart(() => (all = forNow(() => run(...at)))));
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
  DRAWNON = new Set(), // Only in the --dev build: the layers that the scene draws (dev.js).
  drawOnto = (where, ...at) => {
    if (DEV) DRAWNON.add(where);
    for (const it of PLACES[where] || []) unlessBroken(it, it.draw, at);
    passBy(where, at[0]); // Then the people on foot, who are only covered by nearer things (afoot.js).
  };
// What people say when nothing else is going on: talks({name: ['...', '...']}).
const TALK = {},
  talks = (more) => {
    Object.assign(TALK, more);
  };
