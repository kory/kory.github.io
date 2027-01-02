/* ---------- the birdhouse becomes a holiday rental. Each click adds something: a floor, a balcony, a hot tub, a neon sign. Then its owner has to move out, and the branch breaks ---------- */
const HOTEL = act(18, { stage: 0, grew: -99, came: [] }),
  SNAPS = 13.6,
  NEONPINK = pack([255, 90, 170]),
  HOTELSIGN = fixture({ power: POWER.BATTERY, light: [40, 0.5], colour: NEONPINK });
const EXTRAS = [
    drawing(15, 14, 7, 0, (p) => {
      p.box(-5, 0, 6, 10, DAFF, (x) => (x < 1 ? 5 : 3));
      p.box(-6, 0, 7, 1, NAVY, 5);
      for (const x of [-3, 2]) {
        p.box(x, 3, x + 2, 6, LAMP, 6);
      }
      p.box(-5, 9, 6, 10, WOOD, 4);
    }),
    drawing(37, 10, 18, 0, (p) => {
      p.box(-16, 5, 17, 7, WOOD, 5);
      p.box(-16, 6, 17, 7, WOOD, 3);
      for (let x = -16; x < 17; x += 4) if (Math.abs(x) > 5) p.box(x, 1, x + 1, 5, WHITE, 7);
      for (const s of [-1, 1]) p.box(s < 0 ? -16 : 6, 0, s < 0 ? -5 : 17, 1, WHITE, 7);
    }),
    drawing(15, 10, 7, 0, (p) => {
      p.box(-6, 1, 6, 6, K.BROWN, 4.6);
      p.ell(0, 1, 6, 1.6, AZURE, 6);
      for (const x of [-4, 0, 4]) p.box(x, 2, x + 1, 6, K.BROWN, 3);
      p.ell(-2, -0, 1.4, 1.4, K.GOLD, 6);
      p.put(-3, -1, K.INK, 1);
    }),
    drawing(31, 13, 15, 0, (p) => {
      p.box(-14, 0, 15, 11, K.INK, 1);
      p.box(-14, 0, 15, 1, K.PINK, 7);
      p.box(-14, 10, 15, 11, K.PINK, 7);
      letters('SUITES', -12, 3, (x, y) => p.put(x, y, K.PINK, 7));
    }),
  ],
  EXTRAAT = [
    [0, 11],
    [0, 14],
    [-11, 13],
    [0, -22],
  ];
const guestArt = sheet(15, 14, 7, 12, (p, c, f) => {
  p.ell(0, -3.6, 2.8, 2.5, c, 5);
  p.ell(-2, -6.4, 1.9, 1.8, c, 5.6);
  p.put(-3, -7, K.INK, 0);
  p.box(-5, -6, -3, -5, K.GOLD, 6);
  p.tube(2, -4, 5, -4.6, 1, 0.7, c, 3);
  if (f) {
    p.box(2, -3, 6, 0, K.RED, 5);
    p.box(3, -4, 5, -3, K.INK, 2);
  }
  for (const x of [-1, 1]) p.put(x, -1, K.GOLD, 4);
});
const movesOut = drawing(20, 20, 10, 16, (p) => {
  const b = birdArt(1, 2);
  for (let y = -16; y < 4; y++)
    for (let x = -10; x < 10; x++) {
      const v = b.at(x, y);
      if (v) p.d[(y + 16) * 20 + x + 10] = v;
    }
  p.box(-3, -1, 4, 3, K.TAN, 5);
  p.box(0, -1, 1, 3, K.CREAM, 6);
});
trips(() =>
  playing(HOTEL) ? [{ name: 'bird1', from: HOTEL.at, back: HOTEL.at + HOTEL.stay + 0.8 }] : [],
); // The bluebird lives there. He goes inside, and later moves out (movesOut).
function birdHotel(t, x, y) {
  // The birdhouse draws this itself (birds.js). x, y: its position. Returns how far it has fallen and how much of it is visible. A new one is hung up afterwards.
  const h = HOTEL,
    on = playing(h, t),
    a = t - h.at,
    falls = on && a > SNAPS ? (a - SNAPS) ** 2 * 190 : 0;
  const shrinks = smooth(0, 0.6, t - (h.closed ?? -99)),
    stage = on ? 4 : h.stage || (shrinks < 1 ? h.had : 0),
    sags = on
      ? 3 + smooth(3, SNAPS, a) * 2
      : h.stage
        ? h.stage - 1 + smooth(0, 0.35, t - h.grew)
        : stage * (1 - shrinks);
  if (falls < 140)
    EXTRAS.slice(0, stage).forEach((art, i) => {
      const k = smooth(0, 0.35, t - (h.came[i] ?? 0)) * (on || h.stage ? 1 : 1 - shrinks),
        [u, v] = EXTRAAT[i];
      if (k > 0) spun(art, x + u, y + v + falls + sags, 0, k, k);
    });
  if (stage && !falls) moreOf('birdhouse', x - 17, y - (stage > 3 ? 22 : 8), x + 17, y + 23 + sags);
  if (stage > 2 && !falls)
    stream(
      t,
      5,
      0.6,
      (q, i) =>
        puff(
          x - 11 + (cell(i, 901) - 0.5) * 9,
          y + 13 + sags - q * 12,
          1.5 + q * 2.5,
          1 + q * 2,
          ink(WHITE, 6),
          8 * (1 - q),
        ),
      900,
    );
  if (stage > 3 && !falls) {
    sheen(x, y - 16 + sags, 22, 10, NEONPINK, 5 + 4 * NIGHT.level);
    HOTELSIGN.shine(x, y - 16 + sags, 398 + oy);
  }
  const twig = on ? smooth(0.2, 1.2, a) : 0;
  if (twig && falls < 140) {
    const u = Math.min(1, twig * 3),
      v = clamp(twig * 1.5 - 0.5);
    streak(x + 16, y - 8 + falls, x + 16 + 12 * u, y - 8 + 20 * u + falls, ink(WOOD, 4));
    if (v) streak(x + 28, y + 12 + falls, x + 28 + 50 * v, y + 12 - v + falls, ink(WOOD, 4));
  } // A twig of the tree where the guests stand in line.
  if (on && a > 0.8)
    for (let i = 0; i < 6; i++) {
      const q = clamp((a - 0.8 - i * 0.3) / 2.2),
        k = 1 - (1 - q) ** 2,
        gone = a > SNAPS ? (a - SNAPS) * (1 + i * 0.06) : 0,
        flies = k < 1 || gone > 0,
        u = x + 29 + i * 9,
        X = lerp(W + 20, u, k) + gone * 120 + gone * gone * 40,
        Z = y + 12 - (1 - k) * 60 - gone * 50 + (flies ? Math.sin(t * 16 + i) * 2 : 0);
      if (q > 0 && X < W + 20) {
        blit(guestArt([K.DENIM, K.RED, K.GREY, K.TEAL, K.GOLD, K.PLUM][i], 1), X, Z);
        if (i === 5) zoneAt('lodger', X, Z, 5, 10, 1);
      }
    }
  if (on && a > 7.4) {
    const q = (a - 7.4) / 5,
      X = x - 6 - q * 90 - Math.max(0, q - 0.6) ** 2 * 420,
      Z = y + 4 - arch(Math.min(0.5, q * 1.2)) * 20 + Math.sin(t * 14) * 1.5;
    if (X > -20) {
      blit(movesOut, X, Z, -1);
      zoneAt('evicted', X, Z, 7, 14, 1);
    }
  }
  return [falls + sags, a < h.stay + 0.7 ? smooth(h.stay, h.stay + 0.7, a) || (on ? 1 : 0) : 1];
}
const hotelGrows = (e) => {
  const h = HOTEL;
  h.stage = Math.min(3, h.stage + 1);
  h.grew = h.came[h.stage - 1] = clock;
  say(
    [
      ['A SECOND FLOOR. GARDEN VIEW.'],
      ['NOW WITH A BALCONY. BOTH SIDES.'],
      ['HOT TUB! CLEANING FEE: 40 SEEDS.'],
    ][h.stage - 1][0],
    e.n,
    0,
    { up: 14 },
  );
};
gag('birdhouse', {
  colour: 'pink',
  title: 'SHORT TERM RENTAL',
  about: 'The birdhouse was listed online, and got a little too successful for its branch.',
  clicks: 4,
  before: [hotelGrows],
  clue: 'THE BIRDHOUSE IN THE WHITE TREE HAS POTENTIAL. 4 CLICKS.',
  hint: 'THAT BIRDHOUSE HAS POTENTIAL. 4 TIMES!',
  on: HOTEL,
  forgets: 24,
  forgotten() {
    const h = HOTEL;
    Object.assign(h, { closed: clock, had: h.stage, stage: 0 });
    say('NO BOOKINGS.', 'birdhouse');
  },
  during: ['FULLY BOOKED.', 'NO PETS. ESPECIALLY CATS.'],
  where: [[330, 380, 450, 400]],
  when: () => !BIRDS.some((o) => indoorsBird(o, clock)),
  otherwise: ({ n }) =>
    takeTurns(
      n,
      ['OCCUPIED.', 'WE ARE NESTED. DEEPLY.', 'COME BACK WITH SEEDS. OR SUN.'],
      0,
      'nest',
    ),
  start({ n }) {
    const h = HOTEL;
    h.came[3] = clock;
    Object.assign(h, { at: clock, stage: 0 });
    flit(BIRDS[1], HIDEOUT);
    play([
      [n, 'SUPERHOST!', 0, { up: 16 }],
      ['lodger', 'WE BOOKED FOR SIX.', 2.8],
      [n, 'CHECK IN IS AT 4. IT IS 3:59.', 5, { up: 16 }],
      ['evicted', 'I HAVE LIVED HERE SINCE THE EGG.', 7.8],
      [
        'kory',
        nextLine(['THE MARKET HAS SPOKEN. IT SAID TWEET.', 'HE WAS THE ONLY LOCAL.'], 'tweet'),
        10.4,
      ],
      [n, 'CREEEAK.', SNAPS - 1.6, { up: 16 }],
      ['kory', nextLine(['OVERLEVERAGED.', 'A SINGLE BRANCH OF FAILURE.'], 'branch'), SNAPS + 1.4],
    ]);
  },
});
clicks({ lodger: lines('ONE STAR. THE HOST IS A BOX.', 'IS BREAKFAST INCLUDED? I LIKE WORMS.') });
