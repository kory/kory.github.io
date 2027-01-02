/* ---------- a little free library, as on many corners in Seattle. A web crawler comes by and reads every book. It puts them all back, but remembers the contents ---------- */
const LIBRARY = act(0, { way: null, comes: 0 }),
  SHELFAT = [508, 286],
  CRAWLS = 58,
  BOOKS = 12,
  READS = [2, 6.2],
  PUTSBACK = [9.2, 12.4],
  LEAVES = 17; // READS, PUTSBACK: the start and end of each part, in seconds after its arrival.
const COVERS = [
    K.RED,
    K.DENIM,
    K.GOLD,
    K.MOSS,
    K.PLUM,
    K.TEAL,
    K.PINK,
    K.BROWN,
    K.KELLY,
    K.SNOW,
    K.RED,
    K.DENIM,
  ],
  HIGHS = [4, 3, 4, 4, 3, 4, 3, 4, 4, 3, 4, 3];
const libraryArt = sheet(23, 36, 11, 34, (p, books, open) => {
  // books: the number of books inside.
  p.box(-1, -14, 2, 0, WOOD, 4);
  p.box(-1, -14, 0, 0, WOOD, 5.6);
  p.box(-8, -27, 9, -13, K.TEAL, 5);
  p.box(-8, -27, -7, -13, K.TEAL, 6.4);
  p.box(8, -27, 9, -13, K.TEAL, 3);
  p.box(-6, -26, 7, -14, K.INK, 2);
  p.box(-6, -20, 7, -19, K.TEAL, 4);
  for (let i = 0; i < books; i++) {
    const x = -6 + (i % 6) * 2,
      y = i < 6 ? -14 : -20;
    p.box(x, y - HIGHS[i], x + 2, y, COVERS[i], 5);
    p.box(x, y - HIGHS[i], x + 1, y, COVERS[i], 6.4);
  }
  p.poly(
    [
      [-10, -26],
      [0, -33],
      [1, -33],
      [11, -26],
    ],
    K.RED,
    4,
  );
  p.line(-10, -26, 0, -33, K.RED, 6);
  p.box(-10, -27, 11, -26, K.RED, 3);
  if (!open) {
    p.line(-5, -15, 1, -24, K.SNOW, 6);
    p.box(6, -21, 7, -19, K.GOLD, 6);
  } else {
    p.box(9, -27, 11, -13, K.TEAL, 6);
    p.box(10, -27, 11, -13, K.TEAL, 3);
  }
});
const crawlerArt = sheet(30, 26, 14, 23, (p, f, fat) => {
  // Six legs and one eye, facing left. It gets rounder with every book.
  const up = -9 - fat * 0.6;
  for (const [i, x] of [-6, -1, 4].entries()) {
    const s = (f + i) % 2 ? 2 : -1;
    p.line(x * 0.6, up, x * 1.5 + s, up - 3, K.INK, 3);
    p.line(x * 1.5 + s, up - 3, x * 1.9 + s, 0, K.INK, 2);
  }
  for (const [i, x] of [-4, 1, 6].entries()) {
    const s = (f + i) % 2 ? -1 : 2;
    p.line(x * 0.6, up, x * 1.6 + s, up - 2, K.GREY, 4);
    p.line(x * 1.6 + s, up - 2, x * 2 + s, 1, K.GREY, 3);
  }
  p.ell(0, up, 5.4 + fat, 4.4 + fat * 0.8, K.GREY, 5);
  p.ell(-3.4 - fat * 0.5, up - 0.6, 2.4, 2.4, K.INK, 1);
  p.ell(-3.8 - fat * 0.5, up - 0.8, 1.3, 1.3, K.TEAL, 7);
  p.line(2, up - 4 - fat * 0.8, 4, up - 9 - fat * 0.8, K.INK, 3);
  p.put(4, up - 10 - fat * 0.8, K.RED, 6);
});
const bookArt = sheet(9, 8, 4, 6, (p, i, open) => {
  if (open) {
    p.poly(
      [
        [-4, -4],
        [0, -3],
        [4, -4],
        [4, 0],
        [0, 1],
        [-4, 0],
      ],
      K.SNOW,
      7,
    );
    p.box(0, -3, 1, 1, K.GREY, 5);
  } else {
    p.box(-2, -5, 2, 1, COVERS[i], 5);
    p.box(-2, -5, -1, 1, COVERS[i], 7);
  }
});
// How many books it has read and put back after a seconds. A fraction means that a book is on its way.
const bookish = (a, [from, to]) => clamp((a - from) / (to - from)) * BOOKS;
onto(
  'lawn',
  todays((t, L) => {
    const o = LIBRARY,
      on = playing(o, t),
      a = on ? t - o.at - o.comes : -99,
      X = SHELFAT[0] - L,
      Y = SHELFAT[1] - NARROW + oy;
    if (!onScreen(X, 40)) return;
    const out = bookish(a, READS),
      back = bookish(a, PUTSBACK),
      mouth = [X + 15, Y - 12];
    named('library', () =>
      place(
        libraryArt(
          Math.round(BOOKS - Math.ceil(out) + Math.floor(back)),
          a > 1.3 && a < PUTSBACK[1] + 0.8,
        ),
        X,
        Y,
        1,
        L,
      ),
    );
    const flies = (n, from, to) => {
        const i = Math.floor(n),
          k = n - i;
        if (n <= 0 || n >= BOOKS) return;
        groundedAt(Y + 4, () => blit(bookArt(i, k > 0.3 && k < 0.8), ...inAnArc(k, from, to, 9)));
      },
      shelf = [X, Y - 18];
    flies(out, shelf, mouth);
    flies(back, mouth, shelf);
    if (a > READS[0] && a < READS[1])
      stream(
        t,
        6,
        2,
        (q, i) =>
          put(
            mouth[0] + 6 + (cell(i, 1011) - 0.5) * 14,
            mouth[1] - 8 - q * 14,
            ink(K.TEAL, 7),
            14 * (1 - q),
          ),
        1010,
      ); // The comments of the crawler.
  }),
);
afoot((t) => {
  const o = LIBRARY;
  if (!playing(o, t) || !o.way) return [];
  const a = t - o.at,
    e = thereAndBack(o.way, a, { sets: 0, home: o.comes + LEAVES, speed: CRAWLS, back: 40, d: -1 });
  if (!e) return [];
  const b = a - o.comes,
    full = (bookish(b, READS) - bookish(b, PUTSBACK)) / BOOKS,
    chews = b > READS[0] && b < PUTSBACK[1];
  return [
    {
      ...e,
      d: e.moving ? -e.d : 1,
      p: crawlerArt(e.moving ? (t * 12) & 1 : chews ? (t * 5) & 1 : 0, Math.round(full * 4)),
      name: 'crawler',
      tall: 18,
      hop: e.moving ? (t * 12) & 1 : 0,
    },
  ];
});
gag('library', {
  colour: 'teal',
  title: 'TRAINING SET',
  about:
    'A web crawler read every book in the little free library, and remembers all of them. More or less.',
  clue: 'THE LITTLE LIBRARY NEXT TO THE BASEBALL KIDS.',
  hint: 'TAKE A BOOK. LEAVE A BOOK.',
  dry: true,
  time: TIME.DAY,
  when: () => !isAway('baseball0'),
  otherwise: 'CREAK.',
  where: [[SHELFAT[0] - 20, 262, SHELFAT[0] + 50, 312]],
  on: LIBRARY,
  during: 'SHHH.',
  start({ n }) {
    const o = LIBRARY,
      [, hi] = streetEnds(),
      way = wayTo([hi + 16, 301], [SHELFAT[0] + 20, SHELFAT[1] + 3]),
      T = way.long / CRAWLS;
    Object.assign(o, { at: clock, way, comes: T, stay: T + LEAVES + way.long / 40 });
    play([
      [n, 'TAKE A BOOK. LEAVE A BOOK.'],
      ['crawler', 'HELLO. I CRAWL THE WEB.', T + 0.1],
      ['baseball0', 'HEY! TAKE ONE, LEAVE ONE!', T + 3.6],
      ['crawler', 'I TOOK ONE. OF EACH.', T + 6.4],
      ['crawler', 'I DO NOT KEEP THEM. I REMEMBER THEM.', T + PUTSBACK[0] - 0.3],
      ['baseball0', 'HOW DOES THIS ONE END?', T + 12.8],
      [
        'crawler',
        nextLine(['I MADE UP A BETTER ENDING.', 'THE DOG DID IT. 97% SURE.'], 'ending'),
        T + 14.8,
      ],
      [
        'kory',
        nextLine(
          ['IT IGNORED THE ROBOTS.TXT.', 'FAIR USE. ASK A LAWYER. NOT THAT ONE.'],
          'fairuse',
        ),
        T + LEAVES + 1,
      ],
    ]);
  },
});
clicks({
  crawler: lines('SCRAPE. SCRAPE.', 'I ONLY LOOK AT PUBLIC LAWNS.', 'DO YOU HAVE A SITEMAP?'),
});
