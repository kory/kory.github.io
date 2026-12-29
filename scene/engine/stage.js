/* ---------- the stage: what is going on, who says what, and the sparks that fly ---------- */
// everything that happens for a while: when it began, and how long it lasts
const act = (stay, more) => ({ at: -99, stay, ...more }), playing = (a, t = clock) => t >= a.at && t - a.at < a.stay;
// whatever pulls over when you click it, as often as you like. The road's own clock waits meanwhile, so whoever comes next is never early
const BRAKE = 1.3, stops = act, road = { lost: 0, stop: stops(BRAKE) };
// false while somebody is still standing there
const hail = (stop) => {
  const was = road.stop;
  if (clock >= was.at && clock - was.at < was.stay) return false;
  if (clock >= was.at) road.lost += was.stay - BRAKE;
  road.stop = stop;
  stop.at = clock;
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
// a gag has the stage to itself. A scene (play) of two lines or more holds it until the last one is over, and so does whatever has pulled over or been sent for: a new gag gets this for free. One remark on its own never does, however late it comes. hold is for everything else
// What starts by itself (byThemselves, onCue) only holds it softly: a click may break in, and then the rest of its lines are dropped. A gag that is clicked looks after that itself (gags.js), everything else asks showtime()
const STAGE = { until: -99, softly: -99, reacting: null }, // reacting: who has been clicked and is not a gag (only while building). They may not take the stage
  onlyGags = () => {
    if (DEV && STAGE.reacting) throw new Error(STAGE.reacting + ' takes the stage, so it has to be a gag (gags.js)');
  },
  hold = (secs) => {
    onlyGags();
    STAGE.until = Math.max(STAGE.until, clock + secs);
  },
  engaged = (mine) =>
    // mine: whoever was sent for on your own account doesn't count
    clock < STAGE.until || clock < road.stop.at + road.stop.stay || [GUEST.now, ...GUEST.next].some((c) => c && c !== mine),
  showtime = () => clock < STAGE.softly || engaged();
// a scene is a list of lines: [who, what, how many seconds in].
const play = (script, wait = 0) => {
  if (script.length > 1 && clock < STAGE.softly) {
    sayings = sayings.filter((b) => b.show !== 'softly');
    STAGE.softly = clock;
  }
  const opens = golden ? Math.min(...script.map(([, , at = 0]) => at)) : NaN;
  golden = false;
  for (const [who, what, at = 0, ...where] of script) {
    say(what, who, wait + at, ...where);
    const b = sayings[sayings.length - 1];
    b.golden = at === opens;
    if (script.length > 1) hold(b.t0 + b.life - clock);
  }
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
const takeTurns = (n, list, wait, deck = n) => say(nextLine(list, deck), n, wait); // deck: whose turn it is, if one character has several sets of lines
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
const PLACES = {},
  onto = (where, draw, depth = 0) => {
    (PLACES[where] ||= []).push({ draw, depth });
    PLACES[where].sort((a, b) => a.depth - b.depth);
  },
  drawOnto = (where, ...at) => {
    for (const { draw } of PLACES[where] || []) draw(...at);
  };
// what somebody has to say when nothing else is going on: talks({name: ['...', '...']})
const TALK = {},
  talks = (more) => {
    Object.assign(TALK, more);
  };
