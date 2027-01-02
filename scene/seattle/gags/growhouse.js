/* ---------- the colonial house down the block. Sometimes one of its two windows glows red for a while. A click on it makes somebody inside very nervous ---------- */
const GROWLAMP = fixture();
// The view through the window: a lamp at the top and two thin potted plants of different height. A symmetrical drawing looks like a frog.
const CROP = [
    '.oooo.',
    '......',
    '....l.',
    '.l..Ll',
    'lL.lL.',
    '.Ll.Ll',
    'lL..L.',
    '.L..L.',
    'pp.pp.',
  ],
  CROPINK = {
    o: pack([255, 214, 228]),
    l: pack([84, 186, 80]),
    L: pack([28, 96, 48]),
    p: pack([120, 70, 52]),
  };
const GROWN = act(17, { pane: 0 }),
  SKUNKY = pack([70, 205, 70]),
  GROWLIGHT = pack([255, 52, 96]),
  GROWS = LIGHTS.filter(
    ([x0, y0, x1, y1]) => x0 > 446 && x1 < 474 && y0 > 185 && y1 < 199 && y1 - y0 > 4,
  ),
  SEASON = 45,
  HARVEST = 20,
  ANYDAY = Math.random() * 1e5,
  ALIBIS = [
    'TOMATOES! THEY ARE TOMATOES!',
    'IT IS NOT WHAT IT LOOKS LIKE!',
    'WE ARE GROWING A DECISION TREE!',
  ];
// The window that glows at the moment, and its brightness. This happens about a quarter of the time and differs on each visit. It doesn't happen right after a click.
function growing(t) {
  const a = t - GROWN.at;
  if (a >= 0 && a < GROWN.stay)
    return { pane: GROWN.pane, much: a < 5 ? 1 : 1 - smooth(5, 5.5, a) };
  if ((a >= 0 && a < 40) || !GROWS.length || elsewhere(t)) return null;
  const s = t + ANYDAY,
    n = Math.floor(s / SEASON),
    much = cell(n, 840) < 0.6 ? during(s - n * SEASON, HARVEST, 3, 3) : 0; // ANYDAY is the real time, because the scene's clock starts at zero on every visit.
  return much ? { pane: cell(n, 841) < 0.5 ? 0 : 1, much } : null;
}
const potted = (l) => {
  const g = growing(clock);
  return !!g && GROWS[g.pane] === l;
};
function growhouse(t, L) {
  const g = growing(t),
    a = t - GROWN.at,
    shut = a > 11.5 && GROWS.find((l) => l[5] === GROWN);
  if (shut) {
    shut[5] = false;
    shut.pulled = t;
  } // After a while nobody suspects anything, whether the visitor watches or not.
  if (!g) return;
  const l = GROWS[g.pane],
    [x0, y0, x1, y1] = l,
    X = x0 - L,
    Y = y0 + oy,
    x = (x0 + x1) / 2 - L;
  if (!l.glass || !onScreen(x, 12)) return;
  const down = shadeAt(l, t),
    breath = g.much * (0.94 + Math.sin(t * 1.1) * 0.06),
    seen = breath * lerp(1, 0.38, down);
  if (seen > 0.02) stencil(l.glass, X, Y, GROWLIGHT, 14 * seen);
  if (seen > 0.02) sheen(x, Y + 5, 11, 10, GROWLIGHT, (3 + 5 * NIGHT.level) * seen); // The glow is drawn first, so the plants in front of it stay green.
  if (g.much > 0.3)
    CROP.forEach((row, v) => {
      if (v >= down * 9)
        [...row].forEach((c, u) => {
          if (CROPINK[c]) put(X + u, Y + v, CROPINK[c], 16 * g.much * lerp(0.3, 1, GROWLAMP.on));
        });
    });
  if (playing(GROWN, t))
    smokeFrom(460, 178, t, L, {
      c: SKUNKY,
      speed: 0.14,
      since: GROWN.at + 4.8,
      until: GROWN.at + 9.6,
    }); // Somebody opens the vent in the attic.
  if (g.much > 0.3 || playing(GROWN, t)) {
    zoneAt('growhouse', x, Y + 9, 6, 11, 2);
    ZONES[ZONES.length - 1].under = true;
  } // The words go below, so that the smoke stays visible.
}
onto('houses', (...at) => GROWLAMP.carries(() => growhouse(...at)));
gag('growhouse', {
  ends() {
    const a = clock - GROWN.at;
    if (a > 5.5 && a < 11.5) GROWN.at = clock - 11.5;
  },
  colour: 'magenta',
  title: 'GREEN COMPUTE',
  about: 'Somebody grows weed behind the red window, and tries to hide it.',
  where: ['growhouse'],
  hint: 'WHY IS THAT WINDOW RED?',
  hinted: { first: 1, when: () => !!growing(clock) },
  on: GROWN,
  during: ['NOBODY IS HOME!', 'WE ARE ASLEEP!'],
  start({ n }) {
    const g = growing(clock);
    if (!g) return false;
    const l = GROWS[g.pane];
    Object.assign(GROWN, { at: clock, pane: g.pane });
    l[5] = GROWN;
    l.pulled = clock; // The shade goes down first.
    play([
      [n, nextLine(ALIBIS), 0.7],
      [n, 'TURN IT OFF! TURN IT OFF!', 3.6],
      [n, 'IT IS A GPU CLUSTER. HENCE THE HEAT.', 6.2],
      ['kory', 'GREEN COMPUTE. LITERALLY.', 9.2],
    ]);
  },
});
