/* ---------- a delivery robot with one wheel against the kerb ---------- */
const ROBOT = act(34),
  robotArt = sheet(20, 26, 10, 24, (p, f) => {
    p.box(-6, -9, 6, -3, K.SNOW, 6);
    p.box(-6, -10, 5, -8, K.SNOW, 7);
    p.box(-7, -7, -5, -4, K.INK, 2);
    p.put(-7, -6, K.TEAL, 7);
    p.box(-5, -5, 6, -4, K.RED, 5);
    p.line(5, -10, 5, -20, K.GREY, 4);
    p.box(1, -20 + f, 5, -17 + f, K.RED, 6.4);
    for (const x of [-4, 0, 4]) {
      p.ell(x, -1.6, 1.8, 1.8, K.INK, 1.4);
      p.put(x - f, -2, K.GREY, 5);
    }
  });
function robot(t, L) {
  const a = t - ROBOT.at,
    free = playing(ROBOT, t),
    x = !free
      ? 118 +
        (playing(JUMP, t) ? Math.round(44 * during(t - JUMP.at - 1.3, 3.6, 0.8, 1)) : 0) +
        Math.round(Math.abs(Math.sin(t * 2.4)) * 2)
      : a < 12
        ? 118 - a * a * 6
        : 700 - (a - 12) * 26.5,
    X = x - L,
    Y = 358 + oy + (free ? 0 : Math.sin(t * 2.4) > 0.9 ? -1 : 0);
  if (!onScreen(X, 12)) return;
  const p = robotArt((free ? t * 9 : t * 5) & 1);
  throwShade(p, X, Y, 1, L);
  const n = NIGHT.lamps;
  if (n) {
    torch(X - 10, Y - 7, 90, HEADLIGHT, 0.75 * n, Y + 1);
  }
  cast(p, X, Y, 1);
  if (n) {
    for (const v of [0, 1]) gleam(X - 9, Y - 7 + v, BEAM, 15 * n);
    sheen(X - 9, Y - 6, 7, 5, BEAM, 9 * n);
    beam(X - 9, Y - 6, 52, 9, BEAM, 9 * n, 4);
    const c = pack((t * 2) & 1 ? [255, 80, 70] : [90, 230, 255]);
    put(X + 6, Y - 21, c, (16 * n) | 0);
    sheen(X + 6, Y - 21, 7, 7, c, 9 * n);
  } // A headlight, and a light on the flagpole.
  zoneAt('robot', X, Y, 8, 18, 1);
}
onto('kerb', todays(robot));
gag('robot', {
  hint: 'THAT ROBOT COULD USE A HAND.',
  minor: true,
  title: 'HUMAN IN THE LOOP',
  about: 'You freed the delivery robot that was stuck at the curb.',
  on: ROBOT,
  start({ n, z, cx }) {
    if (!playing(ROBOT)) {
      ROBOT.at = clock;
      say('THANK YOU, HUMAN IN THE LOOP!', n);
      hearts(cx, z.y0);
    } else say('BEEP BOOP!', n);
  },
});
