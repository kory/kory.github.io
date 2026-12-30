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
// how much of the box of the next thing that is said is gold (gags.js): [from, to], from 0 to 1. It pours in from the left. Every click on the way to a gag adds its share, and when the gag begins, it is full.
// Only the first thing that is said gets it, and nothing after that. What starts by itself is never golden
let golden = null;
const gilded = (from, to, run) => {
  golden = to > 0 ? [from, to] : null;
  const done = run();
  golden = null;
  return done;
};
const opening = (run) => gilded(1, 1, run);
// spot: [x, y, under: the words go below it, glass: it is a spot on the screen, not in the world]
const say = (text, name, wait = 0, dx = 0, dy = 0, spot = null, beside = 0) => { // beside: -1 puts the words to the left of it, 1 to the right
  sayings = sayings.filter((b) => b.name !== name || wait || b.t0 > clock);
  sayings.push({
    text,
    lines: wrap(text),
    name,
    t0: clock + wait,
    life: text.length < 12 ? 1.7 : 2 + text.length * .06,
    dx,
    dy,
    spot,
    seen: spot && !spot[3] && anchor(spot[1]),
    golden: text ? golden : null,
    beside,
  });
  if (text) golden = null;
};
