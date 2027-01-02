/* ---------- a developer with a clipboard buys houses. After enough clicks he persuades the old lady to sell the yellow house, has it demolished, and builds three stacked boxes, as soon as the city has finished discussing it. The neighbours protest, and in the end everything is restored ---------- */
const BOXLIGHT = fixture({ light: [50, 1] });
// An open jacket, a white shirt and a red tie.
const suitAndTie = (p, { H, hip, sh, o }) => {
  const x = Math.round(sh[0] + H * 0.05),
    y = Math.round(sh[1]),
    low = Math.round(hip - H * 0.06);
  p.poly(
    [
      [x - 1, y - 1],
      [x + 2, y - 1],
      [x + 2, low],
      [x + 1, low],
    ],
    K.SNOW,
    6.6,
  );
  p.line(x + 1, y, x + 1, low, K.RED, 5);
  p.line(x - 2, y, x, low, o.top, 2);
  p.line(-H * 0.08, hip + H * 0.05, H * 0.1, hip + H * 0.05, o.top, 2.6);
};
const BUYER = stroller({
    name: 'developer',
    row: 301,
    speed: 13,
    every: [40, 110],
    first: 15 + Math.random() * 45,
    ahead: 30,
  }),
  SUIT = {
    h: 26,
    top: K.DENIM,
    leg: K.DENIM,
    skin: K.SKINA,
    hair: K.BROWN,
    lead: 1,
    slim: 1.12,
    wears: suitAndTie,
    shoe: K.BROWN,
  },
  HELMET = { ...SUIT, hat: K.GOLD, poses: null },
  SENIOR = { h: 21, top: K.PLUM, leg: K.CREAM, skin: K.SKINA, hair: K.GREY, bun: 1, slim: 1.1 };
const SITE = closure(),
  DEAL = act(0, {}),
  LOT = { x: 211, y: 246 },
  PITCH = { x: 126, y: 288 },
  HOOK = 120; // LOT: the middle of the house, and the ground it stands on. PITCH: where the machines stand on the neighbour's lawn. HOOK: the height of the crane's hook.
const SPIELS = [
  'I BUY HOUSES. ANY CONDITION.',
  'CASH. NO INSPECTION. NO QUESTIONS.',
  'ANYBODY OLD LIVE AROUND HERE?',
  'THIS STREET HAS SO MUCH UNUSED SKY.',
];
const clipboard = drawing(7, 9, 3, 6, (p) => {
    p.box(-2, -5, 3, 2, K.BROWN, 4);
    p.box(-1, -4, 2, 1, K.SNOW, 7);
    p.box(0, -6, 1, -4, K.GREY, 6);
  }),
  suitcase = drawing(11, 10, 5, 8, (p) => {
    p.box(-4, -6, 5, 1, K.BROWN, 4.6);
    p.box(-4, -3, 5, -2, K.TAN, 5);
    p.box(-1, -8, 2, -7, K.INK, 3);
  });
// The protest signs, painted by hand. Each line of text is an entry, with 4 dots for each letter.
const write = (p, lines, x, y, m = K.INK, q = 2, step = 7) =>
  lines.forEach((text, n) => centred(text, x, y + n * step, (x, y) => p.put(x, y, m, q), 3));
const poster = (p, w, h, m, q = 6.6) => {
  p.box(0, -8, 2, 22, K.TAN, 4);
  p.box(-w / 2 - 1, -h - 1, w / 2 + 1, 1, K.INK, 1);
  p.box(-w / 2, -h, w / 2, 0, m, (x, y) => q - (cell(x, y) > 0.93 ? 0.8 : 0));
  for (const x of [-1, 2]) p.put(x, -2, K.GREY, 3);
}; // two staples
const tinyHouse = (p, x, y) => {
    p.poly(
      [
        [x - 9, y - 7],
        [x, y - 14],
        [x + 9, y - 7],
      ],
      K.BROWN,
      3,
    );
    p.box(x - 7, y - 7, x + 7, y, K.GOLD, 6);
    p.box(x - 1, y - 5, x + 2, y, K.DENIM, 4);
    p.box(x - 6, y - 5, x - 3, y - 2, K.TEAL, 6);
    p.box(x + 4, y - 5, x + 6, y - 2, K.TEAL, 6);
  },
  tinyBox = (p, x, y) => {
    p.box(x - 6, y - 17, x + 6, y, K.INK, 2);
    p.box(x - 7, y - 18, x + 8, y - 17, K.INK, 0);
    p.box(x - 4, y - 15, x + 3, y - 12, K.TEAL, 6);
    p.box(x - 4, y - 9, x + 3, y - 8, K.TEAL, 6);
    p.box(x - 4, y - 5, x, y, K.GREY, 5);
  };
const POSTERS = [
    (p) => {
      poster(p, 44, 27, K.SNOW);
      tinyHouse(p, -11, -5);
      for (const [x, y] of [
        [-13, -25],
        [-10, -25],
        [-14, -24],
        [-12, -24],
        [-11, -24],
        [-9, -24],
        [-13, -23],
        [-10, -23],
        [-12, -22],
        [-11, -22],
      ])
        p.box(x, y, x + 1, y + 1, K.RED, 5);
      write(p, ['SAVE', 'THE', 'PORCH'], 11, -23, K.RED, 4);
    },
    (p) => {
      poster(p, 30, 27, K.SNOW);
      tinyBox(p, 0, -4);
      for (const d of [0, 1]) {
        p.line(-12, -25 + d, 11, -4 + d, K.RED, 5);
        p.line(11, -25 + d, -12, -4 + d, K.RED, 5);
      }
    },
    (p) => {
      poster(p, 52, 21, K.TAN, 5.6);
      write(p, ['HONK IF YOU', 'GOT A PERMIT'], 0, -17, K.INK, 1, 8);
    },
    (p) => {
      poster(p, 42, 26, K.DENIM, 5.4);
      p.ell(-9, -12, 6, 6, K.GOLD, 7);
      for (let k = 0; k < 8; k++)
        p.line(
          -9 + Math.cos(k * 0.785) * 8,
          -12 + Math.sin(k * 0.785) * 8,
          -9 + Math.cos(k * 0.785) * 10,
          -12 + Math.sin(k * 0.785) * 10,
          K.GOLD,
          6,
        );
      for (const x of [-11, -7]) p.put(x, -14, K.INK, 1);
      p.line(-12, -8, -10, -10, K.INK, 1);
      p.line(-10, -10, -7, -8, K.INK, 1);
      p.put(-11, -12, K.TEAL, 7);
      write(p, ['MY', 'SUN!'], 11, -19, K.SNOW, 7, 8);
    },
    (p) => {
      poster(p, 46, 21, K.PINK, 6);
      write(p, ['FORM A', 'COMMITTEE!'], 0, -17, K.PLUM, 1, 8);
    },
    (p) => {
      poster(p, 42, 24, K.KELLY, 4.6);
      write(p, ['NIMBY'], 0, -20, K.SNOW, 7);
      p.box(-14, -13, 15, -12, K.GOLD, 7);
      write(p, ['AND PROUD'], 0, -9, K.GOLD, 7);
    },
    (p) => {
      poster(p, 46, 21, K.GOLD, 6.4);
      write(p, ['I LIKED IT', 'BEFORE'], 0, -17, K.INK, 1, 8);
    },
  ],
  picketSign = sheet(60, 56, 30, 32, (p, i) => POSTERS[i](p));
const soldSign = drawing(40, 40, 20, 37, (p) => {
  p.box(-14, -34, -12, 2, K.SNOW, 6.4);
  p.box(-16, -33, 16, -31, K.SNOW, 7);
  for (const x of [-7, 11]) p.box(x, -31, x + 1, -28, K.GREY, 5);
  p.box(-10, -28, 16, -11, K.DENIM, 4);
  p.box(-9, -27, 15, -12, K.SNOW, 7);
  write(p, ['HOUSE'], 3, -26, K.DENIM, 3);
  p.box(-11, -20, 17, -12, K.RED, 5);
  write(p, ['SOLD'], 3, -18, K.SNOW, 7);
  p.box(-8, -10, 14, -3, K.GOLD, 6);
  write(p, ['AS IS'], 3, -9, K.INK, 1);
});
const forLease = drawing(84, 24, 41, 22, (p) => {
  p.box(-40, -20, 41, 0, K.INK, 1);
  p.box(-39, -19, 40, -1, K.SNOW, 7);
  write(p, ['IF YOU LIVED HERE', 'YOU WOULD OWE $2M'], 0, -17, K.RED, 4, 8);
  for (const [x, y] of [
    [-39, -19],
    [38, -19],
    [-39, -3],
    [38, -3],
  ])
    p.box(x, y, x + 2, y + 2, K.GOLD, 6);
}); // the banner on the new one
// The Seattle process: a long discussion without a decision. [the city, the developer, the city], and Kory's comment.
const PROCESS = [
  ['6 TO 8 YEARS. AFTER THE STUDY.', 'WHAT STUDY?', 'THE STUDY ABOUT THE OTHER STUDY.'],
  ['DESIGN REVIEW MEETS IN MARCH.', 'WHICH MARCH?', 'THERE IS A COMMITTEE FOR THAT.'],
  ['FIRST, 90 DAYS OF PUBLIC COMMENT.', 'AND THEN?', 'THEN WE COMMENT ON THE COMMENTS.'],
];
const MEANWHILE = [
    'THE LIGHT RAIL WILL BE HERE FIRST.',
    'CONSENSUS FAILS TO CONVERGE.',
    'LEARNING RATE: ONE PERMIT PER DECADE.',
  ],
  CLERK = { h: 24, top: K.TEAL, leg: K.TAN, skin: K.SKINC, hair: K.INK, bag: K.BROWN, long: 1 },
  AGED = { ...SUIT, hair: K.GREY, poses: null },
  WISE = { ...HELMET, hair: K.GREY, poses: null },
  YEARS = 7;
const beard = sheet(18, 30, 8, 26, (p, long) => {
  // His beard grows while he waits: first stubble, then a full beard, and in the end it is grey and covers the tie.
  const all = Math.min(13, Math.round(long * 0.78));
  for (let v = 0; v < all; v++) {
    const q = v / 13,
      [a, b] =
        v < 1
          ? [3, 5]
          : v < 3
            ? [0, 5]
            : v < 5
              ? [1, 5]
              : v < 9
                ? [1, 4]
                : v < 11
                  ? [2, 4]
                  : [2, 3],
      sways = v > 7 ? Math.round(Math.sin(v * 0.9) * 0.6) : 0;
    for (let u = a; u < b; u++) {
      const grey = (long > 9 && u === 2 && v > 2) || (long > 13 && v > 8);
      p.put(
        u - 1 + sways,
        -23 + v,
        grey ? K.GREY : K.BROWN,
        grey ? 5 - q : 4.6 - (u === a ? 1.6 : 0) - q,
      );
    }
  }
});
const landUse = sheet(80, 66, 40, 60, (p, year) => {
    // The large white sign that announces a building project, with a map, a lot of text, and traces of the weather.
    const old = (year - 1) / (YEARS - 1);
    for (const x of [-27, 25]) p.box(x, -54, x + 3, 2, K.TAN, 4.6 - old * 2);
    p.box(-35, -56, 36, -12, K.GREY, 3);
    p.box(-34, -55, 35, -13, K.SNOW, (x, y) => 7 - old * (0.6 + noise(x * 0.12, y * 0.2) * 1.8));
    p.box(-34, -55, 35, -39, K.DENIM, 3 + old * 1.4);
    write(p, ['PROPOSED', 'LAND USE ACTION'], 0.5, -53, K.SNOW, 7);
    p.box(-31, -36, -7, -16, K.GREY, 6);
    for (const [x0, y0, x1, y1] of [
      [-31, -30, -7, -28],
      [-31, -22, -7, -20],
      [-25, -36, -23, -16],
      [-15, -36, -13, -16],
    ])
      p.box(x0, y0, x1, y1, K.SNOW, 7);
    p.box(-23, -28, -15, -22, K.RED, 5); // The spot marked on the map.
    write(p, ['YEAR ' + year], 14, -36, K.RED, 4);
    for (const [y, x] of [
      [-28, 31],
      [-26, 29],
      [-24, 32],
    ])
      p.box(-3, y, x, y + 1, K.GREY, 4);
    write(p, ['STAY TUNED'], 14, -20, K.INK, 3);
    const R = seeded(5);
    if (old > 0.3)
      for (let i = 0; i < 90 * old; i++) {
        const x = -34 + R() * 68,
          y = -13 - R() * R() * 14 * old;
        p.box(x, y, x + 2, y + 1, K.MOSS, 4 + R() * 2);
      }
    if (old > 0.6) {
      p.box(-6, -59, 4, -56, K.TAN, 4);
      p.box(-4, -60, 2, -59, K.TAN, 5);
    } // Moss, and a nest. At least somebody has built something.
  }),
  brambles = drawing(96, 34, 48, 32, (p) => {
    const R = seeded(77);
    for (let i = 0; i < 46; i++) {
      const u = R() * 2 - 1,
        high = (1 - u * u) * 22 * (0.5 + R() * 0.5);
      p.ell(u * 43, -high * R(), 4 + R() * 4, 3 + R() * 3, LEAF, 2 + R() * 3, 0.3);
    }
    for (let i = 0; i < 40; i++) {
      const u = R() * 2 - 1,
        x = u * 40,
        y = -R() * (1 - u * u) * 22;
      if (p.at(x, y)) p.box(x, y, x + 2, y + 2, i & 3 ? LILAC : BLOOM, i & 3 ? 1 : 6);
    }
  }); // Himalayan blackberries, which need no permit.
// The machines. They face right and stand on the ground at 0. s: the arm is up at 0 and down at 10.
const tracks = (p, a, b) => {
  p.box(a, -8, b, 0, K.INK, 2.4);
  for (const x of [a, b - 1]) p.ell(x, -4, 4, 4, K.INK, 2.4);
  for (let x = a; x < b; x += 6) p.ell(x + 2, -4, 2, 2, K.GREY, 4);
};
const excavator = sheet(150, 124, 40, 116, (p, s) => {
    const k = s / 10,
      elbow = [lerp(28, 44, k), lerp(-72, -58, k)],
      wrist = [lerp(64, 84, k), lerp(-94, -40, k)],
      tube = (a, b, r, q) => p.tube(...a, ...b, r, r * 0.8, K.GOLD, q);
    tracks(p, -24, 22);
    p.box(-6, -12, 8, -8, K.GREY, 3);
    p.box(-28, -26, 12, -11, K.GOLD, 5.2);
    p.box(-34, -25, -26, -12, K.GREY, 3.4);
    for (let y = -23; y < -13; y += 3) p.box(-24, y, -14, y + 1, K.INK, 3);
    tube([10, -20], elbow, 3.2, 5.6);
    tube(elbow, wrist, 2.6, 4.8);
    p.line(16, -30, elbow[0] + 6, elbow[1] + 8, K.GREY, 6.4);
    p.ell(...elbow, 3, 3, K.GREY, 4);
    p.box(-2, -44, 13, -12, K.GOLD, 6);
    p.box(1, -41, 12, -26, K.DENIM, 6);
    p.line(3, -29, 9, -39, K.SNOW, 7);
    p.box(-3, -46, 14, -44, K.INK, 3);
    const [x, y] = wrist;
    p.poly(
      [
        [x - 7, y - 1],
        [x + 6, y - 2],
        [x + 9, y + 7],
        [x + 2, y + 13],
        [x - 7, y + 9],
      ],
      K.GREY,
      4.4,
    );
    for (const u of [-6, -2, 2]) p.box(x + u, y + 10, x + u + 2, y + 14, K.SNOW, 5);
  }),
  crane = sheet(150, 184, 40, 178, (p) => {
    p.box(-36, -13, 34, -5, K.RED, 4.4);
    p.box(-36, -14, 34, -13, K.RED, 6.4);
    for (const x of [-28, -18, 12, 26]) {
      p.ell(x, -5, 5, 5, K.INK, 1.6);
      p.ell(x, -5, 2, 2, K.GREY, 5);
    }
    p.box(18, -28, 34, -13, K.RED, 5.2);
    p.box(25, -26, 34, -19, K.DENIM, 6);
    p.box(-20, -28, 4, -14, K.GOLD, 5);
    p.box(-30, -27, -18, -16, K.GREY, 3.4);
    p.box(-4, -34, 6, -20, K.GOLD, 6);
    p.box(-1, -32, 6, -25, K.DENIM, 6);
    for (const x of [-38, 36]) {
      p.box(x - 1, -10, x + 1, 0, K.GREY, 4);
      p.box(x - 3, -1, x + 3, 1, K.GREY, 6);
    } // feet, so that it doesn't tip over
    const [x1, y1] = [LOT.x - PITCH.x, HOOK - PITCH.y];
    for (const u of [0, 5]) p.line(-14 + u, -26, x1 - 2 + u * 0.6, y1, K.GOLD, 5.6);
    for (let i = 0; i < 26; i++) {
      const q = i / 26,
        a = [lerp(-14, x1 - 2, q), lerp(-26, y1, q)];
      p.line(a[0], a[1], a[0] + 5 + (i & 1 ? 3 : -1), a[1] - 2, K.GOLD, 4);
    }
    p.ell(x1, y1, 2, 2, K.GREY, 5);
  }),
  mixer = sheet(128, 64, 65, 60, (p, f) => {
    // three axles, and as big as they are
    p.box(-58, -15, 54, -9, K.INK, 2.6);
    for (const x of [-46, -31, 37]) {
      p.ell(x, -7, 7.2, 7.2, K.INK, 1.4);
      p.ell(x, -7, 3.2, 3.2, K.GREY, 5.4);
      p.put(x, -7, K.INK, 2);
    }
    p.box(30, -41, 54, -11, K.KELLY, (x, y) => 5.4 + (y + 26) * -0.04);
    p.box(41, -39, 53, -27, K.DENIM, 6);
    p.line(44, -29, 49, -37, K.SNOW, 6);
    p.box(30, -42, 53, -41, K.KELLY, 6.6);
    p.box(39, -41, 40, -12, K.KELLY, 3);
    p.box(41, -23, 45, -22, K.INK, 2);
    p.box(52, -19, 55, -15, K.GLOW, 6);
    p.box(31, -10, 53, -8, K.INK, 2); // the cab
    for (let x = -57; x < 30; x++) {
      const u = (x + 12) / 45,
        r = 17.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.9)) * (x > -12 ? 1 : 0.94),
        mid_ = -32 + (x + 12) * 0.12;
      for (let y = -r; y < r; y++)
        p.put(
          x,
          mid_ + y,
          ((Math.floor(x * 0.7 + y * 0.55 + f * 3) % 24) + 24) % 24 < 6 ? K.RED : K.SNOW,
          5.6 - y * 0.11,
        );
    } // the stripes run round and round
    p.box(-62, -30, -55, -12, K.GREY, 4);
    p.line(-60, -15, -64, -7, K.GREY, 5);
    p.line(-59, -15, -63, -7, K.GREY, 4);
  });
const trailer = drawing(150, 20, 56, 16, (p) => {
  p.box(-52, -10, 50, -6, K.GREY, 4);
  p.box(-52, -11, 50, -10, K.GREY, 6);
  p.line(50, -7, 72, -8, K.INK, 3, 2);
  for (const x of [-42, -31, 30, 41]) {
    p.ell(x, -4, 4.4, 4.4, K.INK, 1.6);
    p.ell(x, -4, 1.8, 1.8, K.GREY, 5);
  }
});
// The new house, after photos of two real ones. It has three stories that arrive one by one. k: the story.
const STORIES = [
    [0, 28],
    [28, 62],
    [62, 122],
  ],
  boxy = sheet(104, 128, 50, 124, (p, k, on) => {
    // on: the number of lit windows.
    let nth = 0;
    const glass = (x0, y0, x1, y1, panes) => {
        const lit = nth++ < on;
        p.box(x0 - 1, y0 - 1, x1 + 1, y1 + 1, WHITE, 7);
        const w = (x1 - x0 + 1) / panes,
          panes_ = () => {
            for (let i = 0; i < panes; i++)
              p.box(
                Math.round(x0 + i * w),
                y0,
                Math.round(x0 + (i + 1) * w) - 1,
                y1,
                lit ? LAMP : GLASS,
                (x, y) =>
                  lit
                    ? 6.4 - (y - y0) * 0.13
                    : 5.4 - (y - y0) * 0.16 + ((x + y) % 11 < 2 ? 1.4 : 0),
              );
          };
        if (lit) BOXLIGHT.paint(p, panes_);
        else panes_();
      },
      lap = (q) => (x, y) => (mod(y, 4) === 0 ? q - 1.6 : q);
    p.box(-37, -28, 16, 0, STONE, (x, y) => 3.2 - (mod(x, 3) === 0 ? 1 : 0));
    p.box(-31, -23, -3, 0, DARK, 1);
    const garage_ = () => {
      for (let r = 0; r < 4; r++)
        for (const x of [-29, -16])
          p.box(
            x,
            -21 + r * 5,
            x + 12,
            -17 + r * 5,
            on > 5 ? LAMP : SLATE,
            on > 5 ? 5.4 - r * 0.5 : 5.6 - r * 0.3,
          );
    };
    if (on > 5) BOXLIGHT.paint(p, garage_);
    else garage_(); // concrete-coloured wood, and a garage door of frosted glass
    p.box(1, -22, 11, 0, DARK, 1);
    p.box(3, -20, 9, -4, SLATE, 4);
    p.put(9, -11, WHITE, 7);
    p.box(16, -28, 40, 0, DARK, 2.4);
    glass(14, -22, 21, -4, 1);
    glass(27, -21, 36, -5, 1);
    p.box(14, -82, 40, -28, WHITE, (x, y) => 6 - (x === 27 ? 1.4 : 0));
    for (const y of [-62, -29]) p.box(13, y, 42, y + 2, DARK, 1);
    glass(20, -56, 37, -48, 1);
    p.box(19, -79, 40, -66, DARK, 1.2);
    p.box(19, -69, 40, -66, WHITE, 6.6);
    p.put(29, -78, LAMP, 7);
    for (let x = 21; x < 40; x += 4) p.box(x, -74, x + 1, -69, SLATE, 5); // the white part, with a balcony nobody will ever sit on
    p.box(13, -84, 42, -82, DARK, 1);
    p.poly(
      [
        [20, -84],
        [30, -97],
        [36, -97],
        [36, -84],
      ],
      WHITE,
      (x, y) => (x > 34 ? 5 : 7),
    );
    p.box(29, -99, 38, -97, DARK, 1); // A fin on the roof, without any purpose.
    p.box(-43, -94, 15, -28, DARK, lap(3));
    glass(-33, -89, -6, -71, 3);
    glass(-34, -56, -6, -51, 1);
    for (const [x, y] of [
      [4, -84],
      [-21, -45],
    ]) {
      p.box(x, y, x + 4, y + 3, SLATE, 4);
      p.line(x + 2, y + 4, x + 6, y + 8, DARK, 0);
    } // Black boards, a narrow window, and two lamps that light nothing.
    p.poly(
      [
        [-49, -100],
        [19, -100],
        [15, -94],
        [-45, -94],
      ],
      DARK,
      1,
    );
    p.box(-45, -95, 15, -93, WHITE, 6);
    // The roof terrace: a glass railing, two chairs, a plant and a parasol. It never rains on it, because the gag needs dry weather.
    p.box(-44, -109, 13, -101, GLASS, (x, y) => 4.6 + ((x + y * 2) % 13 < 3 ? 1.6 : 0));
    p.box(-45, -110, 14, -109, WHITE, 7);
    for (let x = -45; x < 15; x += 10) p.box(x, -110, x + 1, -100, WHITE, 6);
    p.box(-23, -119, -22, -101, WOOD, 5);
    for (let x = -36; x < -8; x++) {
      const u = (x + 22.5) / 14,
        top = -121 + Math.round(u * u * 5);
      p.box(x, top, x + 1, -114, mod(Math.floor((x + 36) / 4), 2) ? WHITE : TAIL, 6 - u * 0.8);
    }
    for (const x of [-38, -14]) {
      p.box(x, -107, x + 2, -101, BUTTER, 6);
      p.box(x, -104, x + 7, -102, BUTTER, 5);
    }
    p.box(4, -105, 9, -101, CLAY, 5);
    p.ell(6, -108, 4, 4, LEAF, 5);
    const [low, high] = STORIES[k];
    for (let y = 0; y < p.h; y++)
      if (p.oy - y <= low || p.oy - y > high) p.d.fill(0, y * p.w, (y + 1) * p.w);
  });
// All times in seconds. knock: he is at the door. hits: the arm comes down. floors: the crane puts down a story.
const HOMEWARD = 60;
const setOff = (x) => {
  const d = DOORS[OLDHOUSE.door],
    way = wayTo([x, 301], doorstep(OLDHOUSE.door, 14, 12));
  Object.assign(DEAL, { walk: { way, at: clock, waits: false }, T: null });
};
function strikeDeal() {
  // He is at the door, and nothing else is going on there.
  const i = OLDHOUSE.door,
    d = DOORS[i],
    s = DEAL,
    from = streetEnds()[0] - 150,
    right = streetEnds()[1] + 30,
    T = {}; // from: beyond the end of the street and not just of the picture. Visitors with a phone see little of the street but can look further.
  T.leaves = wayTo(doorstep(i, 2, 7), [right, 301]);
  T.drive = (PITCH.x - from) / 64;
  T.knock = 0.3;
  T.sold = T.knock + 12;
  T.dig = T.sold + 2.6;
  T.hits = [0, 1.3, 2.6].map((k) => T.dig + T.drive + 1.2 + k);
  T.flat = T.hits[2] + 1;
  T.permit = T.flat + 3.4;
  T.years = T.permit + 9;
  T.build = T.permit + 15.6;
  T.floors = [0, 2.3, 4.6].map((k) => T.build + T.drive + 2.6 + k);
  T.done = T.floors[2] + 0.6;
  T.power = T.floors[2] + 6;
  T.march = T.done + 8;
  T.fine = T.march + 15;
  T.again = T.fine + 1.2;
  T.hits2 = T.hits.map((h) => h - T.dig + T.again);
  T.gone = T.hits2[2] + 1;
  T.home = T.gone + Math.max(1.6, T.drive * 0.7);
  T.back = T.home + T.drive + 3;
  T.end = T.back + 14;
  T.packs = T.back + 3.4 - T.leaves.long / 48;
  Object.assign(s, {
    at: clock,
    stay: T.end,
    T,
    from,
    piece: null,
    mixes: null,
    clear: null,
    perch: 0,
    opened: 0,
    box: false,
    dusts: 0,
  });
  const { x: hx, y: hy } = s.walk.way.at(1);
  T.stands = [hx, hy];
  s.walk = null;
  s.crowd = [
    [74, 337, -1, 5],
    [94, 326, -1, 0],
    [124, 338, -1, 2],
    [135, 327, -1, 1],
    [160, 337, -1],
    [170, 326, -1, 3],
    [181, 338, 1, 4],
    [205, 330, 1],
    [236, 326, 1, 6],
    [248, 337, 1],
  ].map(([x, y, side, sign], id) => ({
    x,
    y,
    side,
    id,
    sign,
    high: [1, 3, 5, 8].includes(id) ? 21 : 0,
    o: CROWDED[1][(id * 3 + 1) % 8],
    name: { 2: 'picket0', 4: 'picket1', 7: 'picket2' }[id],
  })); // high: some signs are held higher, so that all of them can be read.
  s.stay = T.end = Math.max(
    T.back + 14,
    T.back + 12 + tillOff(156, -1, 32),
    ...s.crowd.map((c) => T.back + 11.4 + c.id * 0.1 + tillOff(c.x, c.side, HOMEWARD)),
  ); // The gag isn't over until everybody has left.
  const own = 'developer',
    lady = 'senior',
    city = 'clerk',
    [tells, asks, adds] = nextLine(PROCESS, 'process');
  play([
    [own, 'KNOCK KNOCK! I BUY HOUSES.', T.knock],
    [lady, 'HOW NICE. WHAT IS MINE WORTH, DEAR?', T.knock + 2.6],
    [own, 'HONESTLY? NOT MUCH. $45,000. CASH.', T.knock + 5.4],
    [lady, 'WE ONLY PAID $9,000! WHERE DO I SIGN?', T.knock + 8.4],
    [own, 'ANYWHERE. DO NOT READ IT.', T.sold],
    ['kory', 'THAT HOUSE IS WORTH A MILLION.', T.sold + 2.4],
    ['excavator', 'VRRRRRRRRR!', T.dig + 1],
    [own, 'NOW THAT IS WHAT I CALL A LOT.', T.flat + 0.5],
    ['excavator', 'BEEP. BEEP. BEEP.', T.flat + 1.4],
    [own, 'NOW WE JUST NEED A PERMIT.', T.permit],
    [city, tells, T.permit + 2.2],
    [own, asks, T.permit + 4.8],
    [city, adds, T.permit + 6.4],
    ['kory', nextLine(MEANWHILE, 'process'), T.years + 1],
    [own, 'I HAD NO BEARD WHEN WE STARTED.', T.years + 3.4],
    [city, 'APPROVED! PENDING APPEAL.', T.years + 5.4],
    ['crane', 'STACK. STACK. STACK.', T.floors[0] - 1.4],
    ['kory', 'STACK OVERFLOW.', T.floors[2] - 0.6],
    [own, 'BEHOLD! THREE STORIES. ZERO PLOT.', T.done + 0.8],
    ['picnic', 'IT LOOKS LIKE A ROUTER.', T.done + 3.6],
    ['kory', 'A BLACK BOX MODEL. LITERALLY.', T.done + 6],
    ['picket0', 'WHAT DO WE WANT?', T.march],
    ['picket1', 'NEIGHBORHOOD CHARACTER!', T.march + 1.8],
    ['picket2', 'WHEN DO WE WANT IT?', T.march + 4],
    ['picket1', 'AFTER A PUBLIC COMMENT PERIOD!', T.march + 5.8],
    [own, 'IT HAS A ROOFTOP DECK!', T.march + 7.8],
    ['picket1', 'BOOOOO! IT HAS NO PORCH!', T.march + 10],
    [own, 'FINE! I AM PIVOTING TO DATA CENTERS.', T.march + 12.6],
    ['excavator', 'VRRRRRRRRR!', T.again + 1],
    ['crane', 'EASY... EASY...', T.back - 2],
    ['picket1', 'HOORAY!', T.back + 0.3],
    ['kory', 'GIT REVERT. WORKS EVERY TIME.', T.back + 1.4],
    [lady, 'HOME AGAIN! DID I LEAVE THE OVEN ON?', T.back + 4],
    [city, 'GOOD NEWS! YOUR COMPLAINT WILL BE HEARD IN 2041.', T.back + 7],
    ['picket0', 'THAT SOON?', T.back + 10],
  ]);
  hold(T.end, buildingSite());
}
const vacate = (gone) => {
  DOORS[OLDHOUSE.door].gone = gone;
  vacant(OLDHOUSE.panes, gone);
  perches(gone ? 1 : 0);
};
// Where the gull sits instead of on this roof or the pole behind it. 0: as usual. 1: on the neighbour's roof. 2: on top of the new house.
const perches = (n) => {
  DEAL.perch = n;
  GULLS[0].spots.splice(
    1,
    2,
    ...[
      [
        [228, 191],
        [202, 161],
      ],
      [
        [128, 190],
        [118, 187],
      ],
      [
        [186, 146],
        [214, 146],
      ],
    ][n],
  );
};
const RAZED = 128; // Higher than the house with its parasol. Otherwise the terrace would remain when the rest is gone.
// How far the house has come down. Each blow removes a third and shakes it.
const knocked = (hits, a) => hits.reduce((k, h) => k + smooth(h, h + 0.5, a) / 3, 0),
  shakes = (hits, a) =>
    hits.some((h) => a > h && a < h + 0.5) ? Math.round(Math.sin(a * 60) * 1.4) : 0;
// Parts hang on the crane's hook during the whole way (BOOMOUT: how far ahead of the crane that is) and are lowered when it stands. Larger parts come on the trailer and are lifted from there. low: where the part belongs. u: the progress, starting LIFTS_UP seconds before it arrives.
const LIFTS_UP = 2.2,
  BOOMOUT = LOT.x - PITCH.x,
  HANGS = 34,
  TRAILS_BY = 104,
  ONTRAILER = { 1: PITCH.y - 10 - 60, 2: PITCH.y - 10 };
const hanging = (x, u, low, a) => [
  x + BOOMOUT + (u < 0 ? Math.sin(a * 2.3) * 1.6 : 0),
  lerp(low - HANGS, low, smooth(0.1, 1, Math.max(0, u))),
];
const offTrailer = (k, u, low) => [
  lerp(PITCH.x - TRAILS_BY, LOT.x, smooth(0.15, 0.7, u)),
  u < 0.6
    ? lerp(ONTRAILER[k], Math.min(ONTRAILER[k], low) - 24, smooth(0, 0.5, u))
    : lerp(Math.min(ONTRAILER[k], low) - 24, low, smooth(0.65, 1, u)),
];
const dusty = (x, y, a, big = 1) => {
  if (a < 0 || a > 2.4) return;
  for (let i = 0; i < 16; i++) {
    const q = a / 2.4,
      u = cell(i, 811) - 0.5;
    puff(
      x + u * (78 + q * 50) * big,
      y - 8 - (cell(i, 812) * 34 + q * 18) * big,
      (10 + q * 12) * big,
      (8 + q * 8) * big,
      ink(STONE, 5 + (i & 1)),
      14 * smooth(0, 0.06, q) * (1 - q),
      i,
      0,
    );
  }
};
const NEWDRIVE = drawing(80, KERBROW - LOT.y + 1, 44, 0, (p) =>
  layDriveway(
    (x, y, q) => p.put(x - LOT.x + 32, y - LOT.y, WALK, q),
    LOT.y,
    [LOT.x - 32, LOT.x - 1],
    [LOT.x - 58, LOT.x - 23],
  ),
);
onto('houses', (t, L) => {
  const s = DEAL,
    a = t - s.at,
    on = !!s.T && playing(s, t),
    X = LOT.x - L,
    Y = LOT.y + oy;
  if (!on || a < s.T.hits[0]) {
    if (s.piece) {
      s.piece.back();
      s.piece = null;
      vacate(false);
    }
    return;
  }
  const { T } = s;
  if (!s.piece && a < T.back) {
    s.piece = OLDHOUSE.lift(LOT.x, LOT.y);
    vacate(true);
  }
  const hangs = s.piece?.art;
  if (s.piece && a >= T.back) {
    s.piece.back();
    s.piece = null;
    vacate(false);
    sparkle(X, Y - 60, 26, [16, 44], [0.8, 1.6]);
  }
  {
    const now = a > T.floors[2] + 0.6 && a < T.hits2[0] ? 2 : 1;
    if (s.piece && s.perch !== now) perches(now);
  }
  const stands = (draw) => behindNearer(() => groundedAt(Y, draw)),
    rope = (x, y, from = LOT.x) => streak(from - L, HOOK + oy, x, y, ink(K.INK, 2)),
    onHook = (u, draw) => (u < 0 ? groundedAt(PITCH.y - 1 + oy, draw) : draw()); // During transport it is as near as the crane, in front of the neighbours' house and its smoke.
  stands(() => {
    if (s.piece && a < T.flat)
      tucked(s.piece.art, X + shakes(T.hits, a), Y + Math.round(knocked(T.hits, a) * 72), Y);
    const wild =
      smooth(T.years - 4, T.years + 4.6, a) * (1 - smooth(T.floors[0] - 0.5, T.floors[0], a));
    if (wild > 0) tucked(brambles, X, Y + Math.round((1 - wild) * 30), Y + 1);
    const bright = a > T.hits2[0] ? 0 : clamp(Math.floor((a - T.power) / 0.45), 0, 6); // The floors light up one after the other as soon as City Light has connected the house (outage.js). Nobody lives there; the light is for viewings.
    if (a < T.gone)
      T.floors.forEach((f, k) => {
        const u = (a - f + LIFTS_UP) / LIFTS_UP,
          [low, high] = STORIES[k],
          brings = k ? null : parkedAt(a, T.build, T.done + 0.8);
        if (k ? u < 0 : a < T.build) return;
        const [x, y] =
            u >= 1
              ? [LOT.x, LOT.y - low]
              : k
                ? offTrailer(k, u, LOT.y - low)
                : hanging(brings, u, LOT.y - low, a),
          down = Math.round(knocked(T.hits2, a) * RAZED);
        onHook(k ? 1 : u, () => {
          if (u < 1) rope(x - L, y - (high - low) + oy, k ? LOT.x : brings + BOOMOUT);
          tucked(
            boxy(k, bright),
            Math.round(x) - L + shakes(T.hits2, a),
            Math.round(y + low) + oy + down,
            Y,
          );
        });
      });
    if (a > T.done && a < T.gone) {
      const down = knocked(T.hits2, a) * RAZED;
      const y = Y - 30 + Math.round(down),
        [, top, , low] = inked(forLease);
      tucked(
        forLease,
        X + shakes(T.hits2, a),
        y,
        Math.min(Y, y - forLease.oy + lerp(top, low + 1, smooth(T.done, T.done + 0.7, a))),
      ); // it is rolled down
    }
    if (bright && NIGHT.lamps) {
      // The light from the windows at night, and the lamps on the wall.
      for (const [n, u, v, r, l] of [
        [2, 27, -13, 44, 0.3],
        [3, 28, -52, 40, 0.28],
        [4, -20, -80, 60, 0.4],
        [5, -20, -53, 34, 0.22],
        [6, -16, -11, 52, 0.42],
      ])
        if (bright >= n) BOXLIGHT.shine(X + u, Y + v, Y + 5, { much: l, reach: r });
      if (bright > 5)
        for (const [u, v] of [
          [6, -80],
          [29, -77],
        ])
          BOXLIGHT.carries(() => halo(X + u, Y + v, 9, 11, ink(LAMP, 7), 9 * NIGHT.lamps));
    }
    const u = Math.min(1, (a - T.back + 3) / 3);
    if (hangs && a >= T.home) {
      // This also applies at the moment when the old house returns, because the background of that frame was painted without it.
      const brings = parkedAt(a, T.home, T.back + 0.8) ?? PITCH.x,
        [x, y] = hanging(brings, u, LOT.y, a);
      onHook(u, () => {
        rope(x - L, y - 62 + oy, brings + BOOMOUT);
        tucked(hangs, Math.round(x) - L, Math.round(y) + oy, H);
      });
    }
    for (const h of [...T.hits, ...T.hits2]) dusty(X, Y, a - h);
    for (const f of T.floors) dusty(X, Y, a - f, 0.5);
    dusty(X, Y, a - T.back, 0.8);
  });
  // A new driveway from the garage to the sidewalk. It appears with the ground floor and disappears with the house.
  const poured =
      smooth(T.floors[0] + 0.6, T.floors[0] + 2.4, a) * (1 - smooth(T.gone - 0.6, T.gone + 0.8, a)),
    rows = KERBROW - LOT.y + 1;
  if (poured > 0)
    lyingAt(Y, () => tucked(NEWDRIVE, LOT.x - 32 - L, Y, Y + Math.round(poured * rows)));
  const blow = [...T.hits, ...T.hits2].filter((h) => a > h).length;
  if (blow > s.dusts) {
    s.dusts = blow;
    spray(
      X - 20,
      Y - 40,
      26,
      [-60, 60],
      [-70, -20],
      (blow > 3 ? [DARK, WHITE, SLATE] : [BUTTER, ROOF, TRIM]).map((m) => ink(m, 5)),
      { g: 120, s: 2, life: 1.2 },
    );
  }
});
// Signs stand on the lawn, and people on the sidewalk walk past in front of them.
const SIGNROW = 269,
  signUp = (art, x, from, to) => {
    // The sign is hammered in with three blows, and later pulled out. from, to: the seconds since and until then.
    const k = clamp(
        Math.min(
          [0.1, 0.35, 0.6].reduce((q, h) => q + smooth(h, h + 0.1, from) / 3, 0),
          smooth(0, 0.4, to),
        ),
      ),
      high = art.oy - inked(art)[1],
      y = SIGNROW + oy;
    if (k <= 0) return;
    if (k === 1) throwShade(art, x, y, 1, 0);
    groundedAt(y, () => tucked(art, x, y + Math.round((1 - k) * high), y + 1));
  };
// A machine comes along the lawns and later leaves the same way.
const parkedAt = (a, comes, goes) => {
  const { T, from } = DEAL,
    inn = clamp((a - comes) / T.drive),
    out = clamp((a - goes) / T.drive);
  return a < comes || out === 1 ? null : lerp(from, PITCH.x, inn - out);
};
onto('lawn', (t, L) => {
  const s = DEAL;
  if (!s.T || !playing(s, t)) return;
  const { T } = s,
    a = t - s.at,
    y = PITCH.y + oy,
    rolls = (x) => x !== PITCH.x && (t * 9) & 1,
    put_ = (art, name, x, high) => {
      throwShade(art, x - L, y, 1, L);
      groundedAt(y, () => cast(art, Math.round(x) - L, y - rolls(x), 1));
      zoneAt(name, x - L, y, 26, high, 0);
      if (x !== PITCH.x) rollsBy(x - 38, x + 38, PITCH.y + NARROW);
    }; // People let it pass.
  for (const [comes, goes, hits] of [
    [T.dig, T.flat + 0.6, T.hits],
    [T.again, T.gone + 0.2, T.hits2],
  ]) {
    const x = parkedAt(a, comes, goes);
    if (x === null) continue;
    const down = Math.max(
      0,
      ...hits.map((h) => (a < h ? smooth(h - 0.3, h, a) : 1 - smooth(h + 0.25, h + 0.9, a))),
    );
    put_(excavator(Math.round(down * 10)), 'excavator', x, 44);
  }
  for (const [comes, goes] of [
    [T.build, T.done + 0.8],
    [T.home, T.back + 0.8],
  ]) {
    const x = parkedAt(a, comes, goes);
    if (x === null) continue;
    put_(crane(0), 'crane', x, 34);
    if (comes !== T.build) continue;
    const X = Math.round(x) - TRAILS_BY - L;
    throwShade(trailer, X, y, 1, L);
    groundedAt(y - 1, () => {
      cast(trailer, X, y, 1);
      for (const k of [2, 1])
        if (a < T.floors[k] - LIFTS_UP) blit(boxy(k, 0), X, ONTRAILER[k] + STORIES[k][0] + oy);
    });
  }
  if (a > T.permit + 0.8 && a < T.build + 1)
    signUp(
      landUse(clamp(1 + Math.floor(((a - T.years) / 4.4) * YEARS), 1, YEARS)),
      107 - L,
      a - T.permit - 0.8,
      T.build + 1 - a,
    );
  if (a > T.sold + 0.4 && a < T.flat + 0.4)
    signUp(soldSign, 151 - L, a - T.sold - 0.4, T.flat + 0.4 - a);
});
onto('road', (t, L) => {
  // The concrete comes by road.
  const s = DEAL;
  if (s.T && playing(s, t) && t - s.at > s.T.dig && firstIn(s, 'road'))
    close(SITE, DEAL, () => {}, ['road']); // The road is closed for the concrete and then for the protest.
  if (!s.T || !playing(s, t)) return;
  const x = parkedAt(t - s.at, s.T.build - 0.8, s.T.done + 1.4);
  if (x === null) return;
  s.mixes ??= isGuest(SITE);
  if (!s.mixes) return;
  const y = 332 + oy,
    X = Math.round(x - 46) - L,
    p = mixer(Math.floor(t * 5) & 7);
  throwShade(p, X, y, 1, L);
  groundedAt(y, () => cast(p, X, y - (x !== PITCH.x && (t * 9) & 1), 1));
  zoneAt('mixer', X, y, 52, 48, 0);
});
afoot((t) => {
  const b = BUYER,
    s = DEAL,
    on = playing(s, t) || !!s.walk,
    all = [],
    [lo, hi] = streetEnds(),
    board = (X, Y, d) => blit(clipboard, X + d * 6, Y - 11);
  if (!on) {
    // He is only looking at the street.
    const o = b.walk(t, !HOMETIME.rain);
    return o
      ? [
          {
            x: o.x,
            y: 301,
            d: o.d,
            who: SUIT,
            moving: !o.stands,
            walked: o.s,
            name: 'developer',
            tall: 25,
            today: true,
            then: board,
          },
        ]
      : [];
  }
  b.rest(t, 80, 160);
  if (s.walk) {
    // He sets off. If something else is still going on there, he waits at the door.
    const { way, at, waits } = s.walk,
      q = (t - at) * 36;
    if (q < way.long)
      return [{ ...strides(way, q), who: SUIT, name: 'developer', tall: 25, then: board }];
    if (!engaged([plotOf(OLDHOUSE.door)], SITE) && !visited(OLDHOUSE.door)) strikeDeal();
    else {
      if (!waits && q > way.long + 60) {
        s.walk.waits = true;
        say('I WILL WAIT. LAND ONLY GOES UP.', 'developer');
      }
      const { x, y } = way.at(1);
      return [{ x, y, d: -1, who: SUIT, name: 'developer', tall: 25, then: board }];
    }
  }
  const { T } = s,
    a = t - s.at,
    i = OLDHOUSE.door,
    d = DOORS[i],
    opens = (n, when) => {
      if (s.opened < n && a > when) {
        s.opened = n;
        openUp(i);
      }
    };
  // The developer walks to the door, steps aside when the machines come, and runs away at the end.
  const aside = clamp((a - T.sold - 1) / 1.6),
    flees = a - T.fine,
    [hx, hy] = T.stands,
    X0 = lerp(hx, 176, aside),
    Y0 = lerp(hy, 301, aside),
    grown = Math.round(clamp((a - T.years) / 4.4) * 17 * (1 - smooth(T.build - 1.2, T.build, a))); // The permit has arrived, so he shaves.
  const suit =
      a > T.dig && a < T.permit - 0.4 ? HELMET : a > T.build ? WISE : grown > 6 ? AGED : SUIT,
    withBeard = (X, Y, d) => {
      if (grown) blit(beard(grown), X, Y, d);
      board(X, Y, d);
    };
  if (X0 + Math.max(0, flees) * 64 < hi + 40)
    all.push({
      x: X0 + Math.max(0, flees) * 64,
      y: Y0,
      d: flees > 0 || aside === 1 ? 1 : -1,
      p:
        aside > 0 && aside < 1
          ? striding(SUIT, aside * 40)
          : flees > 0
            ? striding(WISE, flees * 64)
            : pose(suit, -1, person),
      name: 'developer',
      tall: 25,
      then: withBeard,
    });
  // The old lady steps out, leaves with a suitcase, and returns when it is over.
  opens(1, T.knock + 0.9);
  opens(2, T.back + 2.8);
  opens(3, T.back + 6.6);
  const w = (a - T.sold - 1.2) * 30,
    r = T.leaves.long - (a - T.packs) * 48,
    bag = (X, Y, d) => blit(suitcase, X + d * 6, Y - 2);
  if (a > T.knock + 1.6 && w < T.leaves.long) {
    const k = w <= 0,
      at = k ? { x: d.x + 5, y: d.foot + NARROW + 5, d: 1 } : strides(T.leaves, w);
    all.push({
      ...at,
      who: SENIOR,
      name: 'senior',
      tall: 21,
      inside: aboard(a - T.knock - 1.6),
      then: k ? undefined : bag,
    });
  }
  if (a > T.packs && r < T.leaves.long && a < T.back + 7.4) {
    const k = r <= 0,
      at = strides(T.leaves, Math.max(0, r), true);
    all.push({
      ...at,
      d: k ? 1 : at.d,
      who: SENIOR,
      moving: !k,
      name: 'senior',
      tall: 21,
      inside: aboard(a, T.back + 7.4),
      then: bag,
    });
  }
  // The city's clerk takes a while to arrive, and returns at the end.
  for (const [comes, goes] of [
    [T.permit - 0.6, T.build - 0.2],
    [T.back + 5.6, T.back + 12],
  ]) {
    const u = Math.max(0, comes - a),
      v = Math.max(0, a - goes),
      far = (u + v) * 32;
    if (156 - far > lo - 30)
      all.push({
        x: 156 - far,
        y: 303,
        d: v ? -1 : 1,
        who: CLERK,
        moving: far > 0,
        walked: (v - u) * 32,
        name: 'clerk',
        tall: 24,
        then: board,
      });
  }
  // Everybody else.
  if (a > T.march - 4) s.clear ??= isGuest(SITE); // Whether the street is free for the protesters. Otherwise they stay on the sidewalk.
  for (const c of s.crowd) {
    const u = T.march - 0.6 + c.id * 0.06 - a,
      off = a - T.back - 11.4 - c.id * 0.1,
      gone = off > 0 ? off * HOMEWARD : 0,
      x = c.x + c.side * (Math.max(0, u) * 62 + gone);
    if (x < lo - 40 || x > hi + 40) continue;
    const still_ = u <= 0 && !gone,
      glad = a > T.fine,
      hop = still_ ? Math.max(0, Math.sin(t * (glad ? 7 : 4.6) + c.id * 1.7)) * 3 : 0;
    all.push({
      x,
      y: s.clear === false ? lerp(297, 303, (c.y - 326) / 12) : c.y,
      d: gone ? c.side : u > 0 ? -c.side : x < LOT.x ? 1 : -1,
      p: pose(
        c.o,
        still_ ? -1 : footing((Math.max(0, u) * 62 + gone) / stride(c.o.h) + c.id * 0.37),
        person,
      ),
      name: c.name,
      tall: c.o.h,
      hop,
      then:
        c.sign === undefined
          ? undefined
          : (X, Y, d) => {
              const [hx, hy] = pose(c.o, -1, person).hand;
              const Y1 = Y + hy - 20 - c.high + ((t * 2.6 + c.id) & 1);
              if (c.high) fill(X + d * hx, X + d * hx + 2, Y1 + 20, Y + hy + 2, ink(K.TAN, 4));
              blit(picketSign(c.sign), X + d * hx, Y1);
            },
    });
  }
  return all;
});
const lotInView = () => onScreen(LOT.x - lookingAt().M, -24);
gag('developer', {
  colour: 'gold',
  title: 'OVERFIT TO THE LOT',
  about:
    'A developer talks an old lady out of her house and puts a three-story box on the lot, after years of waiting for a permit. The neighbors picket until the old house is put back.',
  where: () => buildingSite(),
  anytime: true,
  finishes: true,
  clicks: 3,
  before: [SPIELS],
  busy: SPIELS,
  hint: 'THE GUY WITH THE CLIPBOARD WANTS TO BUY A HOUSE. ASK HIM.',
  hinted: { passing: true },
  on: () => !!DEAL.walk || playing(DEAL),
  kind: () => (playing(DEAL) ? '' : null),
  during: [
    'IT IS ZONED FOR THIS.',
    'YOU WILL LOVE IT. OR NOT. IT IS SOLD.',
    'CHARACTER DOES NOT PAY BY THE SQUARE FOOT.',
  ],
  when: () => lotInView() && !JUMP.asked,
  otherwise: ['TOO MANY RENTERS OVER HERE.', 'I LIKE THE YELLOW ONE BETTER.'],
  start({ z, n }) {
    say('I KNOW JUST THE HOUSE.', n);
    setOff(middle(z) + lookingAt().M);
  }, // From now on, this house is occupied. The road is only needed later.
});
clicks({
  clerk: lines(
    'PLEASE TAKE A NUMBER. THEN A SEAT. THEN A SURVEY.',
    'WE ARE STILL COLLECTING FEEDBACK ON THE FEEDBACK.',
    'I CAN NEITHER APPROVE NOR DENY. EVER.',
  ),
  senior: lines(
    'SUCH A POLITE YOUNG MAN.',
    'I RAISED FOUR KIDS IN THAT HOUSE.',
    'I AM MOVING IN WITH MY SISTER. SHE HAS A POOL.',
  ),
  excavator: lines('MOVE FAST AND BREAK THINGS.', 'I AM JUST FOLLOWING THE GRADIENT.'),
  crane: lines('HEAVY LIFTING. LIGHT THINKING.', 'MIND YOUR HEAD.'),
  mixer: lines('MIXTURE OF EXPERTS.', 'STIR WELL. DEPLOY WET.'),
  picket: lines(
    'I HAVE LIVED HERE SINCE THE NINETIES. SO, FOREVER.',
    'I AM NOT AGAINST HOUSING. JUST THIS. AND THAT.',
    'WHERE WILL I PARK?',
  ),
});
const buildingSite = () => [plotOf(OLDHOUSE.door)];
occupies(() => (DEAL.walk || playing(DEAL) ? OLDHOUSE.door : null));
