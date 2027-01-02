/* ---------- words: a tiny font, and speech bubbles that keep out of each other's way ---------- */
// five rows a letter, each the three dots of one octal digit
const FONT = {
  '"': '55000',
  '%': '51245',
  ':': '02020',
  '(': '24442',
  ')': '21112',
  C: '34443',
  J: '11152',
  M: '57755',
  Q: '25563',
  R: '65655',
  S: '34216',
  U: '55557',
  V: '55552',
  X: '55255',
  Y: '55222',
  Z: '71247',
  0: '75557',
  1: '26227',
  2: '61247',
  3: '61216',
  4: '55711',
  5: '74616',
  6: '34757',
  7: '71222',
  8: '75757',
  9: '75716',
  '.': '00002',
  ',': '00024',
  '?': '61202',
  "'": '22000',
  '+': '02720',
  '-': '00700',
  A: '25755',
  B: '65656',
  D: '65556',
  E: '74647',
  F: '74644',
  G: '34553',
  H: '55755',
  I: '72227',
  K: '55655',
  L: '44447',
  N: '65555',
  O: '25552',
  P: '65644',
  T: '72222',
  W: '55575',
  '!': '22202',
  ' ': '00000',
  $: '36236',
};
// who says what next. Most people take their lines in order; vehicles, boats and flags shuffle theirs like a deck of cards: all of them once, in any order, before any comes up again
const said = {}, decks = {};
const nextLine = (list, who) => {
  const key = who + list; // somebody can have several lists, and each has its own order
  if (!SCENE.mixed.test(who)) return list[said[key] = ((said[key] ?? -1) + 1) % list.length];
  const deck = decks[key] ||= [];
  if (!deck.length) {
    deck.push(...shuffled(list.map((_, i) => i)));
    if (deck.length > 1 && deck[deck.length - 1] === said[key]) deck.reverse();
  }
  return list[said[key] = deck.pop()];
};
// spell something out, dot by dot, in the little font: 4 dots across per letter, 5 high
const letters = (text, x, y, dot) => {
  spelled = true;
  [...text].forEach((ch, n) =>
    [...(FONT[ch] || FONT['?'])].forEach((row, j) => {
      for (let i = 0; i < 3; i++) {
        if (row >> 2 - i & 1) dot(backwards ? x + text.length * 4 - 2 - n * 4 - i : x + n * 4 + i, y + j);
      }
    })
  );
};
// the same, with its middle there
// gap: how much room there is between two words. A long name on a short side can do with less
const centred = (text, middle, y, dot, gap = 5) => {
  const all = text.split(' '), wide = (word) => word.length * 4 - 1;
  let x = Math.round(middle - (all.reduce((sum, word) => sum + wide(word) + gap, -gap)) / 2);
  for (const word of backwards ? all.reverse() : all) {
    letters(word, x, y, dot);
    x += wide(word) + gap;
  }
};
const wrap = (text) => {
  const out = [''];
  for (const word of text.split(' ')) {
    const last = out[out.length - 1];
    if (last && last.length + word.length > 21) out.push(word);
    else out[out.length - 1] = last ? last + ' ' + word : word;
  }
  return out;
};
// where the page's own words and buttons are, in the picture's dots, so that nobody talks behind them
let posted = [], postedAt = -9;
const signs = (t) => {
  if (t >= postedAt && t - postedAt < 1) return posted;
  postedAt = t;
  const r = cv.getBoundingClientRect();
  return posted = [...document.querySelectorAll(SCENE.signs)].filter((e) => getComputedStyle(e).opacity > .1).map((e) => {
    const q = e.getBoundingClientRect();
    return [
      (q.left - r.left) / r.width * W - 2,
      (q.top - r.top) / r.height * H - 2,
      (q.right - r.left) / r.width * W + 2,
      (q.bottom - r.top) / r.height * H + 2,
    ];
  });
};
// how much of the box of the next thing that is said is a golden ticket (gags.js), which has the colour of that gag (markOf): [from, to], from 0 to 1. It pours in from the left. Every click on the way to a gag adds its share, and when the gag begins, it is full.
// Only the first thing that is said gets it, and nothing after that. What starts by itself is never golden
let golden = null;
const gilded = (from, to, run) => {
  golden = to > 0 ? [from, to] : null;
  try {
    return run();
  } finally {
    golden = null;
  }
};
// for a gag that begins by itself, or later than it was clicked. name: what was clicked for it
const opening = (run, name = '') => {
  const g = CLICK[name]?.gag;
  if (g) BEGUN.set(g.file, g);
  return playsPart(g?.file, name, () => gilded(1, 1, run));
};
const OPENED = { done: false };
// how: {up, aside: so many dots higher, or further to the right; beside: -1 to the left of whoever says it, 1 to the right; at: [x, y], a spot in the picture instead of somebody; under: below that spot; glass: it is a spot on the screen, and not in the world}
const say = (text, name, wait = 0, { up = 0, aside = 0, beside = 0, at = null, under = false, glass = false } = {}) => {
  if (SCENE.opens?.[0] === name && !OPENED.done && text) { // first things first, and then whatever it was
    OPENED.done = true;
    const gold = golden;
    golden = null;
    say(SCENE.opens[1], name);
    golden = gold;
    wait += 3.4;
  }
  sayings = sayings.filter((b) => b.name !== name || wait || b.t0 > clock);
  const b = {
    text,
    lines: wrap(text),
    name,
    t0: clock + wait,
    life: text.length < 12 ? 1.7 : 2 + text.length * .06,
    up,
    aside,
    at,
    under,
    glass,
    seen: at && !glass && anchor(at[1]),
    golden: text ? golden : null,
    beside,
    file: actFile(),
    marked: !!(STAGE.acts && STAGE.file) || isRunning(actFile(), name) || !!text && golden?.[1] >= 1, // it is part of a gag, and not just small talk (markOf)
  };
  sayings.push(b);
  if (text) golden = null;
  return b;
};
/* whose words are these? Everything that belongs to one gag has the same colour: a frame, and paper with a little of it. Two gags that go on at the same time never look alike. It begins while you are still clicking: the box fills up in the colour of the gag to come (golden). Small talk has none, and is fainter
   Nobody has to say anything for it: it is what a gag says as it starts, every line of a scene (play), and whatever is said from the same file, or by somebody in its cast, while it is on
   colour: 'red'    a gag may say which one suits it, by name (TINTS) or as [red, green, blue], 0 to 255. Without that, or if another gag looks like that just now, it gets any of the others */
const TINTS = {
  red: [206, 48, 56],
  orange: [214, 104, 20],
  gold: [184, 134, 16],
  lime: [104, 156, 12],
  green: [26, 130, 66],
  teal: [14, 138, 138],
  sky: [32, 138, 200],
  blue: [44, 84, 196],
  navy: [34, 50, 104],
  violet: [126, 78, 204],
  magenta: [190, 44, 160],
  pink: [222, 88, 138],
  brown: [134, 86, 48],
  slate: [92, 98, 120],
};
const WEARS = new Map(), // whose colour is which: {rgb, ink, paper, filled, empty, seen: when it was last needed}
  BEGUN = new Map(), // which gag of a file has been clicked last
  FORGETS = 5,
  ALIKE = 75;
const tintFor = (wanted, others) => {
  const free = (rgb) => others.every((o) => Math.hypot(...rgb.map((v, i) => v - o.rgb[i])) > ALIKE);
  let rgb = typeof wanted === 'string' ? TINTS[wanted] : wanted;
  if (DEV && wanted && !rgb) throw new Error(`There is no colour '${wanted}'. See TINTS in engine/speech.js`);
  if (!rgb || !free(rgb)) {
    const all = Object.values(TINTS), left = all.filter(free);
    rgb = (left.length ? left : all)[Math.random() * (left.length || all.length) | 0];
  }
  const mixed = (much) => pack(rgb.map((v) => Math.round(lerp(255, v, much))));
  return { rgb, ink: pack(rgb), paper: mixed(.15), filled: mixed(.36), empty: mixed(.05) }; // on the way to a gag: filled, as far as the box has been filled in, and empty, the rest of it
};
const markOf = (b) => {
  if (!b.marked && !b.golden) return null;
  // somebody from another file who is in its cast belongs to it as well
  b.gag ??= GAGS.find((g) => g.cast?.includes(b.name) && g.on()) ?? BEGUN.get(b.file) ??
    GAGS.find((g) => g.file === b.file && (g.start && g.on?.() || g.colour && !g.start)) ?? b.file;
  let mine = WEARS.get(b.gag);
  const needed = (o) => o.seen <= clock && clock - o.seen <= FORGETS;
  if (!mine || !needed(mine)) {
    const others = [...WEARS].filter(([gag, o]) => gag !== b.gag && needed(o)).map(([, o]) => o);
    WEARS.set(b.gag, mine = tintFor(b.gag.colour, others));
  }
  mine.seen = clock;
  return mine;
};
