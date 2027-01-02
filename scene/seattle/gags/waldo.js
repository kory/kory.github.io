/* ---------- a man in a striped shirt and a bobble hat always looks out from behind something. When he is found, he hides somewhere else ---------- */
// His hiding places. x, y: the position. The row is that of our side of the street (walkable, scene.js), just behind whatever hides him. rim: the height from which he is visible. size: he is smaller across the street. car: it may drive off, so he has to leave before that.
const HIDINGS = {
  roof: { x: 349, y: 217, rim: 218, size: 1 },
  van: { x: 240, y: 340, rim: 318, size: 1.25, car: 6 },
  bed: { x: 489, y: 340, rim: 322, size: 1.25, car: 7 },
  angel: { x: 205, y: 384, rim: 385, size: 1.5 },
  hedge: { x: 420, y: 371, rim: 372, size: 1.5 },
};
// at: when he arrived there. found: when he was clicked. BOXED: how long the detector looks at him.
const WALDO = { ducks: Infinity, spot: null, at: -99, last: '', found: -99 },
  BOXED = 5,
  STAYS = 80,
  POPS = 0.5;
const striped = creature('waldo', 24, 30, 11, 27, (p, size, wave) => {
  // From the waist up. wave: the position of his hand, 0 to 2.
  const box = (a, b, c, d, ...how) =>
      p.box(
        Math.round(a * size),
        Math.round(b * size),
        Math.round(c * size),
        Math.round(d * size),
        ...how,
      ),
    stripes = (a, b, c, d) => {
      const x0 = Math.round(a * size),
        x1 = Math.round(c * size);
      for (let v = Math.round(b * size); v < Math.round(d * size); v++)
        p.box(
          x0,
          v,
          x1,
          v + 1,
          Math.floor(v / (size > 1.4 ? 2 : 1.01)) & 1 ? K.RED : K.SNOW,
          Math.floor(v / (size > 1.4 ? 2 : 1.01)) & 1 ? 4.6 : 6.6,
        );
    };
  stripes(-3, -6, 4, 0);
  if (wave) {
    stripes(4, -7 - wave, 5.4, -3);
    box(4, -9 - wave, 6, -7 - wave, K.SKINA, 6);
  }
  box(-3, -11, 3.4, -6, K.BROWN, 4);
  box(-2, -11, 3.6, -6, K.SKINA, 5.8);
  box(-2, -11, 3.6, -10, K.BROWN, 4.6);
  const y = Math.round(-9 * size);
  for (const x of size > 1.2 ? [-1, 3] : [-1, 2]) {
    if (size > 1.2) {
      p.box(x - 1, y - 1, x + 2, y + 2, K.INK, 1);
      p.put(x, y, K.SNOW, 7);
    } else p.put(x, y, K.INK, 1);
  }
  if (size > 1.2) (p.line(-2, y, 4, y, K.INK, 1), p.put(-1, y, K.SNOW, 7), p.put(3, y, K.SNOW, 7));
  p.put(Math.round(1.4 * size), Math.round(-6.8 * size), K.RED, 3); // glasses, and a smile
  box(-3, -13, 4, -11, K.RED, 5);
  box(-2.6, -14, 3.4, -13, K.SNOW, 6.6);
  box(-1.6, -15, 2.4, -14, K.RED, 5);
  box(-0.6, -16.4, 1.4, -15, K.RED, 6);
});
const whereCanHe = () =>
  Object.keys(HIDINGS).filter((k) => {
    const h = HIDINGS[k],
      L = lerp(lookingAt().M, lookingAt().N, SCENE.walkable.slide(h.y));
    return k !== WALDO.last && !(h.car && onATrip(h.car)) && onScreen(h.x - L, -8);
  });
afoot((t) => {
  const w = WALDO,
    boxed = t - w.found;
  if (w.spot && HIDINGS[w.spot].car && onATrip(HIDINGS[w.spot].car)) w.ducks = Math.min(w.ducks, t); // Before people arrive at the car.
  if (
    !w.spot ||
    t > w.ducks + POPS * 2 ||
    t - w.at > (w.found > w.at ? w.found - w.at + BOXED + 14 : STAYS)
  ) {
    const all = whereCanHe();
    if (all.length)
      Object.assign(w, {
        ducks: Infinity,
        spot: (w.last = all[(Math.random() * all.length) | 0]),
        at: t,
      });
    if (!all.length || !w.spot) return [];
  }
  const h = HIDINGS[w.spot],
    till = Math.min(w.ducks, w.found > w.at ? w.found + BOXED : w.at + STAYS - POPS),
    up = smooth(0, POPS, t - w.at) * (1 - smooth(0, POPS * 2, t - till));
  if (up <= 0) return [];
  const wave = w.found > w.at && boxed < BOXED - 1 ? 1 + ((t * 5) & 1) : 0,
    down = Math.round((1 - up) * 17 * h.size),
    sway = Math.sin(t * 0.5) > 0.93 ? 1 : 0; // Now and then he looks around the corner.
  return [
    {
      x: h.x,
      y: h.y,
      today: true,
      then(X, Y) {
        const top = Y + h.rim - h.y,
          art = striped(h.size, wave);
        tucked(art, X + sway, top + down, top + 1);
        if (up === 1) zone('waldo', X - 5 * h.size, top - 16 * h.size, X + 6 * h.size, top + 1);
      },
    },
  ];
});
// The object detector. Its box starts much too large and shrinks around him. [x0, y0, x1, y1] on the screen, with a label on top.
const DETECTS = (t) => {
  const w = WALDO,
    a = t - w.found,
    h = w.spot && HIDINGS[w.spot];
  if (!h || a < 0 || a > BOXED - 0.3 || t > w.ducks) return null;
  const X = h.x - lerp(lookingAt().M, lookingAt().N, SCENE.walkable.slide(h.y)),
    Y = h.rim - NARROW + oy,
    k = 1 - smooth(0, 0.9, a);
  return [
    Math.round(X - 7 * h.size - k * 34),
    Math.round(Y - 18 * h.size - k * 22) - 8,
    Math.round(X + 8 * h.size + k * 26),
    Math.round(Y + 2 + k * 18),
  ];
};
onto(
  'light',
  todays((t) => {
    const box = DETECTS(t);
    if (!box) return;
    const [x0, top, x1, y1] = box,
      y0 = top + 8,
      green = pack([70, 255, 120]);
    fill(x0, x1, y0, y0 + 1, green);
    fill(x0, x1, y1, y1 + 1, green);
    fill(x0, x0 + 1, y0, y1, green);
    fill(x1 - 1, x1, y0, y1 + 1, green);
    const says = 'WALDO 0.' + Math.min(98, Math.round(31 + 67 * smooth(0, 1, t - WALDO.found)));
    fill(x0, x0 + says.length * 4 + 3, top, y0, green);
    words(says, x0 + 2, top + 1, pack([10, 40, 20]), 16);
    const z = zoneOf('waldo');
    if (z) z.y0 = Math.min(z.y0, top); // His words go above all of this.
  }),
);
gag('waldo', {
  colour: 'red',
  title: 'OBJECT DETECTION',
  about: 'You found Waldo. He hides somewhere else every time.',
  clue: 'RED AND WHITE STRIPES. HE IS OUT THERE SOMEWHERE.',
  kinds: {
    roof: ['HIGH RECALL', 'He was behind a roof.', 'LOOK UP.'],
    van: ['OCCLUSION', 'He was behind the white van.', 'LOOK BEHIND THE CARS.'],
    bed: ['EMBEDDED', 'He was in the back of the pickup.', 'CHECK THE GREEN PICKUP.'],
    angel: ['WINGMAN', 'He was behind the angel.', 'SOMEBODY HAS AN ANGEL ON THEIR SHOULDER.'],
    hedge: ['HIDDEN STATE', 'He was in our hedge.', 'THE HEDGE HAS GLASSES.'],
  },
  kind: () => WALDO.spot,
  anytime: true,
  on: () => clock - WALDO.found < BOXED,
  during: 'OK, OK! I SEE THE BOX.',
  start({ n }) {
    // This occupies no zone, because it gets in nobody's way.
    WALDO.found = clock;
    say(
      nextLine(
        [
          'YOU FOUND ME!',
          'IT WAS THE SHIRT, WAS IT NOT?',
          'BEST OF THREE?',
          'I SHOULD HAVE WORN CAMOUFLAGE.',
        ],
        'waldo',
      ),
      n,
    );
    say(
      nextLine(
        [
          'HE IS IN EVERY TRAINING SET.',
          'FOUND HIM! IT ONLY TOOK 40 YEARS OF DATA.',
          'ZERO SHOT. NICE.',
          'PRECISION: ONE. RECALL: ALSO ONE. THERE IS ONLY ONE.',
        ],
        'waldo2',
      ),
      'kory',
      2.6,
    );
  },
});
