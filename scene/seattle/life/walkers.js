const coolBaby = sheet(24, 26, 12, 22, (p, f, m = K.PINK) => {
  // The baby stands up in the pram and wears sunglasses.
  const w = [0, 1.6, 0, -1.6][f & 3];
  p.tube(0, 1, 0, -4, 2.8, 2.6, m, 5);
  for (const k of [-1, 1]) {
    p.tube(k * 2.4, -4, k * 5.4, -8 + w * k, 1.1, 1, m, 5.4);
    p.ell(k * 5.8, -9 + w * k, 1.3, 1.3, K.SKINA, 6);
  }
  p.ell(0, -9, 4, 3.8, K.SKINA, 6, 0, 0.6);
  p.line(0, -14, 1, -13, K.HONEY, 5);
  p.put(-1, -13, K.HONEY, 5);
  p.box(-4, -11, 4, -10, K.INK, 1);
  for (const x of [-3, 1]) {
    p.box(x, -10, x + 3, -8, K.INK, 0);
    p.put(x, -10, K.TEAL, 7);
  }
  p.box(-1, -7, 2, -6, K.RED, f & 2 ? 2 : 5);
});
const pram = sheet(26, 24, 8, 21, (p, f, empty, down) => {
  // down: the hood covers the whole baby, because it rains.
  p.tube(-6, -13, 0, -8, 0.6, 0.6, K.INK, 4);
  p.poly(
    [
      [0, -12],
      [13, -12],
      [11, -5],
      [2, -5],
    ],
    K.TEAL,
    4,
  );
  p.poly(
    [
      [0, -12],
      [1, -17],
      [5, -19],
      [8, -12],
    ],
    K.TEAL,
    5.4,
  );
  if (!empty && !down) p.ell(9, -13, 2, 2, K.SKINA, 5);
  if (down) {
    p.poly(
      [
        [4, -18],
        [9, -18],
        [14, -14],
        [14, -10],
        [6, -11],
      ],
      K.TEAL,
      6,
    );
    p.line(8, -17, 9, -12, K.TEAL, 3.4);
    p.line(13, -14, 14, -11, K.TEAL, 3.4);
    p.box(10, -12, 13, -11, K.SKINA, 5);
  }
  for (const x of [2, 11]) {
    p.line(x, -5, x, -2, K.INK, 4);
    p.ell(x, -2, 2.4, 2.4, K.INK, 2);
    p.put(
      x + Math.cos((f / CYCLE) * 6.28) * 1.4,
      -2 + Math.sin((f / CYCLE) * 6.28) * 1.4,
      K.GREY,
      6,
    );
  }
});
const withPram = ({ x, y, d, o, go, L }) => {
  const a = ago('baby'),
    up = during(a, 4.6, 0.22, 0.4),
    px = x + d * o.h * 0.52,
    hop = up > 0 ? Math.round(Math.abs(Math.sin(a * 9)) * 1.4) : 0,
    wheel = footing(go / 14),
    hy = y - 7 - up * 6 - hop;
  zone('baby', px + (d > 0 ? -1 : -14), y - 19 - up * 9, px + (d > 0 ? 14 : 1), y);
  if (up > 0) {
    const jig = Math.floor(a * 9) & 3;
    cast(coolBaby(jig), px + d * 8, hy, d);
  }
  throwShade(pram(wheel, false, false), px, y, d, L);
  cast(pram(wheel, up > 0, !up && hiding(1.2, 0.1) > 0), px, y - (hop > 0 ? 1 : 0), d);
};
// A double pram after a photo: two seats behind each other, the rear one slightly higher, in black with a silver frame and leather handles. Both babies are identical.
const TWINS = [
    [10, -17.5],
    [23.5, -12.5],
  ],
  twinPram = sheet(46, 34, 11, 30, (p, f, empty, covered) => {
    // covered: both are under a clear rain cover.
    const frame = (...how) => p.tube(...how, 0.7, 0.6, K.GREY, 6),
      hood = (pts) => {
        p.poly(pts, K.INK, (x, y) => 4.4 + (pts[2][1] + 3 - y) * 0.5);
      },
      wheel = (x, y, r) => {
        p.ell(x, y, r, r, K.INK, 1.4);
        p.ell(x, y, r * 0.45, r * 0.45, K.GREY, 6);
        p.put(
          x + Math.cos((f / CYCLE) * TURN) * r * 0.7,
          y + Math.sin((f / CYCLE) * TURN) * r * 0.7,
          K.GREY,
          5,
        );
      };
    p.poly(
      [
        [8, -8],
        [21, -7],
        [18, -3],
        [10, -3],
      ],
      K.INK,
      2.2,
    );
    frame(-5, -18, 22, -3);
    frame(4, -4, 13, -14);
    p.tube(-8, -19, -4, -18, 1, 1, K.BROWN, 5.6);
    p.poly(
      [
        [-1, -19],
        [10, -22],
        [12, -14],
        [8, -9],
        [3, -11],
      ],
      K.INK,
      1.6,
    );
    p.poly(
      [
        [12, -14],
        [23, -17],
        [26, -9],
        [21, -4],
        [17, -5],
      ],
      K.INK,
      1.6,
    ); // The backs of the seats, shaded by the hoods.
    p.poly(
      [
        [1, -18],
        [5, -10],
        [14, -9],
        [15, -14],
        [6, -15],
      ],
      K.INK,
      3,
    );
    hood([
      [-1, -18],
      [0, -22],
      [4, -25.5],
      [9, -25],
      [12.5, -21],
      [6, -19],
    ]);
    p.poly(
      [
        [14, -13],
        [18, -5],
        [27, -4],
        [28, -8],
        [19, -10],
      ],
      K.INK,
      3,
    );
    hood([
      [12, -13],
      [13, -17],
      [17, -20.5],
      [22, -20],
      [26, -16],
      [19, -14],
    ]);
    if (!empty)
      for (const [x, y] of TWINS) {
        p.tube(x - 1, y + 5, x + 2.5, y + 6, 1.8, 1.4, K.GOLD, 5.4);
        p.ell(x, y + 1.4, 2.4, 2.4, K.SKINA, 5.4);
        p.put(x - 1, y - 1, K.HONEY, 5);
        p.put(x, y - 1, K.HONEY, 6);
        p.put(x + 1.6, y + 1, K.INK, 1);
      }
    if (covered)
      for (const [x, y] of TWINS)
        for (let v = -5; v < 9; v++)
          for (let u = -5; u < 6; u++) {
            const r = Math.hypot(u / 5.4, (v - 1.5) / 6.6);
            if (r < 1 && ((r > 0.8 && u + v < -1) || (((u + v * 3) & 7) === 0 && u < 3)))
              p.put(x + u, y + v, K.GREY, r > 0.8 ? 5.4 : 6.4);
          } // The cover is transparent and slightly shiny.
    p.tube(14, -14, 17, -12, 0.7, 0.7, K.BROWN, 5.6);
    p.tube(27.5, -9.5, 30, -7.5, 0.7, 0.7, K.BROWN, 5.6);
    wheel(4, -3.4, 3.4);
    wheel(23, -2.8, 2.8);
  });
// Both babies always do the same thing at the same moment.
const withTwins = ({ x, y, d, o, go, L }) => {
  const a = Math.min(ago('twin0'), ago('twin1')),
    up = during(a, 4.6, 0.22, 0.4),
    px = x + d * o.h * 0.55,
    wheel = footing(go / 20),
    art = twinPram(wheel, up > 0, !up && hiding(1.9, 0.1) > 0),
    jig = Math.floor(a * 9) & 3;
  if (up > 0)
    for (const [u, v] of TWINS)
      cast(
        coolBaby(jig, K.GOLD),
        px + d * (u - 1),
        y + v + 6 - up * 5 - Math.round(Math.abs(Math.sin(a * 9)) * 1.4),
        d,
      );
  throwShade(art, px, y, d, L);
  cast(art, px, y, d);
  TWINS.forEach(([u, v], i) =>
    zone('twin' + i, px + d * u - 5, y + v - 5 - up * 9, px + d * u + 5, y + v + 7),
  );
};
const TWINTALK = [
  ['WE ARE IDENTICAL.', 'WE ARE IDENTICAL.'],
  ['SAME WEIGHTS.', 'DIFFERENT TEMPERATURE.'],
  ['I ATE TWICE TODAY.', 'I ATE ZERO TIMES TODAY.'],
  ['FACE ID THINKS WE ARE ONE GUY.', 'HE OWES ME 40 DOLLARS.'],
  ['ONE OF US IS THE CONTROL GROUP.', 'NOBODY WILL SAY WHICH.'],
  ['DUPLICATE ROW DETECTED.', 'PLEASE DO NOT DEDUPLICATE ME.'],
  ['THEY PAINTED ONE OF MY TOENAILS.', 'SO I PAINTED MINE.'],
  ['I AM THE ORIGINAL.', 'I AM ALSO THE ORIGINAL.'],
  ['IT WAS NOT ME. IT WAS THE OTHER ONE.', 'IT WAS NOT ME. IT WAS THE OTHER ONE.'],
  ['WE ANSWER TO EITHER NAME.', 'IT SAVES COMPUTE.'],
];
outWalking(
  {
    side: 1,
    at: 0.3,
    v: 9,
    who: [
      [
        0,
        {
          h: 27,
          top: K.RED,
          leg: K.DENIM,
          skin: K.SKINA,
          hair: K.BROWN,
          long: 1,
          coat: 1,
          lead: 1,
        },
        GOLDEN,
      ],
    ],
  },
  {
    side: 1,
    at: 0.62,
    v: -8,
    who: [
      [0, { h: 28, top: K.TEAL, leg: K.INK, skin: K.SKINC, hair: K.INK }],
      [11, { h: 26, top: K.GOLD, leg: K.PLUM, skin: K.SKINB, hair: K.INK, bun: 1 }],
    ],
  },
  {
    side: 1,
    at: 0.86,
    v: -9.5,
    who: [
      [
        0,
        { h: 28, top: K.PLUM, leg: K.DENIM, skin: K.SKINA, hair: K.GREY, hat: K.MOSS, lead: 1 },
        CORGI,
      ],
    ],
  },
  {
    side: 1,
    at: 0.04,
    v: 25,
    who: [
      [
        0,
        {
          h: 27,
          top: K.PINK,
          leg: K.INK,
          skin: K.SKINA,
          hair: K.BLOND,
          bun: 1,
          run: 1,
          bare: 1,
          shoe: K.SNOW,
        },
      ],
    ],
  },
  {
    side: 0,
    at: 0.47,
    v: -7.5,
    who: [
      [
        0,
        { h: 22, top: K.GOLD, leg: K.DENIM, skin: K.SKINB, hair: K.INK, hat: K.RED, lead: 1 },
        LAB,
      ],
    ],
    calls: 1,
  },
  {
    side: 0,
    at: 0.24,
    v: 6.5,
    who: [
      [0, { h: 22, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, long: 1, coat: 1 }],
      [-9, { h: 14, top: K.GOLD, leg: K.TEAL, skin: K.SKINA, hair: K.BLOND, bag: K.RED }],
    ],
    calls: 1,
  },
  {
    side: 0,
    at: 0.72,
    v: 7,
    who: [
      [0, { h: 21, top: K.TEAL, leg: K.CREAM, skin: K.SKINC, hair: K.INK, bun: 1, lead: 1 }, PUFF],
    ],
    calls: 1,
  },
  {
    side: 0,
    at: 0.56,
    v: 7.5,
    who: [
      [
        0,
        { h: 22, top: K.PLUM, leg: K.INK, skin: K.SKINB, hair: K.BROWN, long: 1, push: 1 },
        null,
        withPram,
      ],
    ],
  },
  {
    side: 0,
    at: 0.93,
    v: -8,
    who: [
      [
        0,
        { h: 23, top: K.RED, leg: K.MOSS, skin: K.SKINA, hair: K.BROWN, bag: K.DENIM, lead: 1 },
        SPOT,
      ],
    ],
    calls: 1,
  },
  {
    side: 1,
    at: 0.56,
    v: 9,
    who: [
      [
        0,
        { h: 27, top: K.MOSS, leg: K.DENIM, skin: K.SKINB, hair: K.INK, hat: K.GREY, push: 1 },
        null,
        withTwins,
      ],
    ],
  },
);
// Coffee to go. Many people have one, and who does changes on each visit. They hold it out in front of them.
const CUP = drawing(4, 6, 1, 5, (p) => {
  p.box(-1, -4, 2, 0, K.SNOW, 7);
  p.box(-1, -3, 2, -1, K.MOSS, 4);
  p.box(-1, -5, 2, -4, K.BROWN, 4);
});
const sipping = (o) =>
  o.h > 20 && !o.push && !o.run && once(o, 'sips', () => Math.random() < (o.lead ? 0.35 : 0.65));
const holdsCoffee = ({ o, x, y, d }) => {
  if (!sipping(o)) return;
  const Y = y - Math.round(o.h * 0.5),
    near = x + d * 2,
    hand = x + d * 5;
  fill(Math.min(near, hand), Math.max(near, hand) + 1, Y - 1, Y + 1, ink(o.top, 4));
  fill(hand, hand + 1, Y - 1, Y + 1, ink(o.skin, 6));
  blit(CUP, hand + d, Y);
};
clicks({
  door({ i }) {
    answer(i);
  },
  person: speak,
  baby({ n, z, cx }) {
    speak({ n });
    spray(
      cx,
      z.y0 + 4,
      16,
      [-26, 26],
      [-48, -24],
      [K.PINK, K.GOLD, K.TEAL, K.SNOW].map((m) => ink(m, 6)),
      { g: 70, s: 2 },
    );
  },
  twin() {
    const [one, other] = nextLine(TWINTALK, 'twins');
    for (const n of ['twin0', 'twin1']) poked[n] = clock;
    say(one, 'twin0');
    say(other, 'twin1', 1.9);
    hush();
  },
  dog: dearly('WOOF!', 'I SMELL HAM. I ALWAYS SMELL HAM.', 'THAT TREE IS MINE. SO IS THAT ONE.'),
});
const popsUp = (n) => ago(n) > 0.3 && ago(n) < 4.6 && visible(zoneOf(n));
sighting('baby', {
  minor: true,
  title: 'HIDDEN LAYER',
  about: 'The baby pops up out of the stroller in sunglasses and dances.',
  clue: 'WHO IS THE BOSS IN THAT STROLLER?',
  on: () => popsUp('baby'),
});
sighting('twins', {
  minor: true,
  title: 'DATA PARALLEL',
  about: 'The twins pop up and dance in perfect sync.',
  clue: 'TWO IN ONE STROLLER. SAY HI.',
  on: () => popsUp('twin0'),
});
