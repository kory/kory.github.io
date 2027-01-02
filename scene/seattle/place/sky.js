CLOUDS.push(
  { w: 140, h: 34, base: 165, x: 420, v: 0.34, seed: 5, shady: 0.9 },
  { w: 100, h: 25, base: 132, x: 240, v: 0.5, seed: 23, shady: 4.4 },
  { w: 150, h: 35, base: 166, x: -80, v: 0.27, seed: 41, shady: 0.9 },
  { w: 90, h: 22, base: 157, x: 600, v: 0.42, seed: 67, shady: 0.9 },
);
let PANO = null;
// The sun always stays in the red part of the sky, and the title makes room for it. --sky is the free height above the sun. In a low window the title gets smaller until it fits (style.css).
function placeSun() {
  [SUN[0], SUN[1]] = SUNSPOT;
  cv.parentNode.style.setProperty(
    '--sky',
    ((SUN[1] - 11 + oy) * shown) / (window.devicePixelRatio || 1) - 4 + 'px',
  );
}
let SHORE = null;
const SHORES = Uint32Array.from([0x3c4056, 0x474c62, 0x565a70, 0xb4a4b0, 0xffd890].map(tint)); // three kinds of wood, a roof, a porch light
fadesAtNight('shore', SHORES, moonlit, (i) => i === 4);
const SHOREWASH = brush(
  `int v = sprite(AT); if (v == 0) discard; paint(ink(v - 1), v > 3 ? 10. / 16. : 1.);`,
);
function farShore(L, wtop) {
  // the wooded far shore, with its little houses
  SHORE ||= drawing(WORLD + 16, 11, 8, 10, (p) => {
    for (let x = 0; x < p.w; x++) {
      const wx = x + X0 - 8,
        k = 4.6 + noise(wx * 0.03, 2) * 3 + noise(wx * 0.55, 5) * 1.8 + (cell(wx, 7) > 0.7 ? 1 : 0);
      for (let j = 0; j < k; j++) {
        const spot = j > 0 && j < 4 && cell(wx >> 1, j + 30) > 0.86 && noise(wx * 0.04, 11) > 0.42;
        p.d[(10 - j) * p.w + x] =
          1 +
          (spot
            ? cell(wx >> 1, j + 60) > 0.55
              ? 4
              : 3
            : j > k - 1.6
              ? 2
              : noise(wx * 0.2, j * 0.5) > 0.55
                ? 1
                : 0);
      }
    }
  });
  groundedAt(HORIZON + oy, () =>
    SHOREWASH(X0 - 8 - L - look, wtop - 9, SHORE.w, SHORE.h, { art: SHORE, row: SHORES }),
  ); // It stands on the horizon and catches the light.
}
const starX = () => Math.round(home + W * (W > H ? 0.36 : 0.37));
const starRow = () => (W <= H ? 96 : H < 300 ? 13 : 26);
function firstStar(t, L) {
  // The first star of the evening. After a click, the girls at the picnic comment on it.
  const x = starX() - L,
    y = starRow(),
    a = ago('star'),
    wish = a < 3 ? 1 - a / 3 : 0,
    pulse = 0.5 + 0.5 * Math.sin(t * 2.3) * Math.cos(t * 1.1),
    arm = 3 + pulse * 3 + wish * 9,
    gold = pack([255, 240, 190]),
    white = pack([255, 255, 250]);
  sheen(x, y, 6 + pulse * 2 + wish * 3, 6 + pulse * 2 + wish * 3, gold, 5 + pulse * 3 + wish * 5);
  for (const [u, v] of CROSS)
    streak(x + u, y + v, x + u * (arm | 0), y + v * (arm | 0), white, 16, 20 / (arm + 1));
  dots(
    x,
    y,
    [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ],
    white,
    (6 + pulse * 6) | 0,
  );
  put(x, y, white);
  return () => zoneAt('star', x, y, 12, 12, 12);
}
const WISHERS = [
  ['picnic', 0.4],
  ['patio1', 0.7],
  ['kory', 1],
];
clicks({
  moon({ n, z, cx }) {
    if (turnNight(false)) say('GOOD MORNING! SORT OF.', n);
    sparkle(cx, z.y0 + 12, 24, [18, 34], [1, 1.8]);
  },
});
gag('sun', {
  colour: 'orange', // This is short, because a gag would keep the family from going to bed.
  hint: `THE SUN LOOKS SLEEPY. ${TAP} IT 3 TIMES.`,
  hinted: { first: 2 },
  clicks: 3,
  weather: true,
  on: () => NIGHT.on,
  during: 'GOODNIGHT!',
  before: ['GOOD EVENING.', 'ONE MORE AND I AM GOING TO BED.'],
  always({ cx, cy }) {
    sparkle(cx, cy + 2, 30, [22, 40], [1, 1.8], (v) => -Math.abs(v));
  },
  start({ n }) {
    turnNight(true);
    say('GOODNIGHT!', n);
    say('OOOH...', 'picnic', 3.5);
  },
});
const echo = ({ n, x, y }) => {
  const at = [x, y];
  say('HELLO!', n, 0, { at });
  say('HELLO', n, 0.8, { aside: 26, up: 7, at });
  say('HELLO', n, 1.5, { aside: -28, up: 13, at });
};
gag('peaks', {
  colour: [16, 150, 104],
  title: 'NORTHERN LIGHTS',
  about: 'Northern lights over the mountains.',
  clue: `${TAP} THE MOUNTAINS AFTER DARK.`,
  hello: 'LIGHTS, PLEASE!',
  weather: true,
  ends() {
    AURORA.stay = Math.min(AURORA.stay, clock - AURORA.at + 9);
  }, // They fade behind the clouds.

  hint: `PSST. ${TAP} THE MOUNTAINS. TRUST ME.`,
  hinted: { first: 1, again: true, when: () => NIGHT.level > 0.9 && AURORA.at < NIGHT.at },
  time: TIME.NIGHT,
  when: () => !raining(clock),
  otherwise: echo,
  on: () => clock - AURORA.at <= AURORA.stay,
  during: echo,
  start() {
    Object.assign(AURORA, { at: clock, stay: 80 });
    play([
      ['picnic', 'THE NORTHERN LIGHTS!', 2.6],
      ['kory', 'WOW. AND ONLY ONE GPU REQUIRED.', 6],
    ]);
  },
});
CHEERS.push(...WISHERS);
gag('star', {
  hint: 'MAKE A WISH ON THE STAR.',
  minor: true,
  title: 'PAPA STAR',
  about: 'You clicked the first star, and everybody told papa that they love him.',
  on: () => ago('star') < 2,
  start({ n, cx, cy }) {
    // Everybody who is visible says it. The star only speaks if nobody is.
    joy = clock;
    const r = cv.getBoundingClientRect(),
      row = (y) => ((y - r.top) / r.height) * H,
      more = document.querySelector('.more'),
      button = more?.offsetHeight ? row(more.getBoundingClientRect().top) : H,
      text = 'WE LOVE YOU PAPA!';
    let heard = 0;
    for (const [who, wait] of WISHERS) {
      const z = zoneOf(who);
      if (!z || !onScreen(middle(z), -6) || z.y0 + 9 > row(innerHeight)) continue;
      heard++;
      poked[who] = clock + wait - 0.3;
      say(text, who, wait, { up: Math.max(0, z.y0 + 3 - button) });
    }
    if (!heard) say(text, n, 0.4);
    sparkle(cx, cy, 18, [8, 20], [0.8, 1.6]);
  },
});
// A click on the sun brings the night, and a click on the moon brings the day. NIGHT.at is the time of that click. A page that opens at night doesn't count.
sighting('lights', {
  title: 'LIGHT SWITCH',
  about: 'The sun and the moon switch between day and night.',
  clue: `${TAP} THE SUN. OR THE MOON.`,
  kinds: {
    off: ['LIGHTS OFF', 'You sent the sun to bed.', `${TAP} THE SUN 3 TIMES.`],
    on: ['LIGHTS ON', 'You clicked the moon, and it was day again.', `${TAP} THE MOON.`],
  },
  on: () => clock - NIGHT.at < DUSK_TAKES,
  kind: () => (NIGHT.on ? 'off' : 'on'),
});
const SHOOTING = act(1);
sighting('shooting', {
  minor: true,
  title: 'GRADIENT DESCENT',
  about: 'A shooting star, for a click on empty sky.',
  clue: `${TAP} WHERE THERE IS NOTHING BUT SKY.`,
  on: SHOOTING,
}); // A shooting star after a click on empty sky (scene.js).
