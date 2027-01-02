/* ---------- a tyre swing. A boy uses it from morning until sunset ---------- */
const SWING = {
    x: 25,
    y: 238,
    rope: 17,
    phase: 0,
    last: 0,
    wide: 0.5,
    push: -99,
    home: 0,
    door: 0,
  },
  BOY = { h: 15, top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.AUBURN, run: 1, shoe: K.SNOW };
const tyreSwing = sheet(56, 44, 28, 6, (p, k, boy) => {
  // k: the angle, from -8 to 8. Everything hangs from 0, 0 and leans together.
  const a = (k / 8) * 0.85,
    q = swung(a),
    line = (r, w, s, v, ...m) => p.tube(...q(r, w), ...q(s, v), ...m),
    R = SWING.rope;
  p.line(...q(0, 0), ...q(R, 0), K.TAN, 5);
  if (boy) {
    const kick = (k / 8) * 2.4;
    line(R + 4, 1, R + 3 - kick * 0.4, 5, 1.1, 1, K.DENIM, 3);
    line(R + 3 - kick * 0.4, 5, R + 6 - kick, 7.4 + kick * 0.4, 0.8, 0.7, K.SKINB, 4.6);
    p.ell(...q(R + 6 - kick, 8 + kick * 0.4), 1.2, 1, K.SNOW, 6);
  }
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * TURN,
      [x, y] = q(R + 4 + Math.cos(t) * 4, Math.sin(t) * 3.6);
    p.ell(x, y, 1.1, 1.1, K.INK, 1.6 + (Math.sin(t) < 0 ? 1 : 0));
  }
  if (boy) {
    line(R + 4, 0, R - 1.6, -0.8, 1.8, 1.8, K.RED, 5);
    line(R + 4, 1, R + 4, 5, 1.2, 1.1, K.DENIM, 4.6);
    line(R + 4, 5, R + 7.4 - (k / 8) * 2.4, 6.4 + (k / 8) * 2, 0.9, 0.7, K.SKINB, 5);
    p.ell(...q(R + 7.8 - (k / 8) * 2.4, 7 + (k / 8) * 2), 1.3, 1.1, K.SNOW, 7);
    const [hx, hy] = q(R - 5, -1);
    p.ell(hx, hy, 2.7, 2.7, K.SKINB, 5.6);
    p.ell(hx - 0.5, hy - 1.7, 2.8, 1.7, K.AUBURN, 5);
    p.put(hx + 1, hy, K.INK, 0);
    p.put(hx + 2, hy + 1, K.RED, 4);
    line(R - 1, -0.4, R - 5.4, 0.8, 0.8, 0.8, K.RED, 5.6);
    p.ell(...q(R - 6, 0.4), 1, 1, K.SKINB, 5.6);
  }
});
function swinging(t, L) {
  const s = SWING,
    dt = tick(s, t),
    away = isAway('swing', t),
    night = HOMETIME.on && !away;
  s.wide +=
    ((s.home > 0 || away ? 0.05 : night ? 0.12 : t - s.push < 5 ? 1 : 0.62) - s.wide) *
    dt *
    (night ? 1.6 : 0.9);
  s.phase += dt * 2.5; // He gains height slowly, and the swing comes to rest after he has left.
  s.home = clamp(s.home + (night ? (s.wide < 0.22 || s.home > 0 ? dt : 0) : -dt) / 6.6);
  const X = s.x - L,
    Y = s.y + oy,
    i = DOORS.findIndex((d) => d.x === 62),
    on = s.home === 0 && !away;
  if (!onScreen(X, 60)) return;
  shade(X + Math.sin(s.phase) * s.wide * 14, Y + 30, 7.5, 1.6);
  cast(tyreSwing(Math.round(Math.sin(s.phase) * s.wide * 8), on), X, Y, 1);
  if (!away) zoneAt('swing', X + Math.round(Math.sin(s.phase) * s.wide * 14), Y + 28, 7, 20, 1);
  if (on || away || s.home >= 1) return;
  const k = s.home,
    over = clamp(k / 0.5),
    up = clamp((k - 0.5) / 0.32),
    inside = clamp((k - 0.82) / 0.18),
    hop = k < 0.06 ? arch(k / 0.06) * 3 : 0,
    x = lerp(s.x + 2, 66, over) - L,
    y = Math.round(lerp(268, DOORS[i].foot, up) + oy - hop); // He walks across the grass, up the path, and into the house.
  if (night ? k > 0.45 && k < 0.6 : k > 0.9) openUp(i);
  const d = night ? 1 : -1,
    p = pose(BOY, footing((t * 26) / (stride(15) * 1.5)), person);
  if (inside > 0) throughDoor(i, p, inside, 1, L);
  else named('swing', () => place(p, x, y, d, L));
}
onto('lawn', swinging);
gag('swing', {
  minor: true,
  title: 'MOMENTUM',
  about: 'You gave the boy on the tire swing a push.',
  clue: 'THAT TIRE SWING COULD USE A PUSH.',
  on: () => clock - SWING.push < 2,
  start({ n }) {
    if (isAway(n)) {
      say('RACE YOU!', n);
      return;
    }
    if (SWING.home > 0) {
      say(HOMETIME.on && SWING.home >= 1 ? 'CREEEAK.' : 'LAST ONE HOME IS A STALE GRADIENT!', n);
      return;
    }
    SWING.push = clock;
    takeTurns(n, [
      'WHEEEE! MOMENTUM!',
      'HIGHER! MY LEARNING RATE CAN TAKE IT!',
      'I KEEP OVERSHOOTING THE MINIMUM!',
      'I AM NOT CONVERGING AND I LOVE IT!',
    ]);
  },
});
sighting('racer', {
  minor: true,
  title: 'LAST ONE HOME',
  about: 'The boy jumps off the tire swing and races home.',
  clue: 'WATCH THE TIRE SWING WHEN IT GETS DARK. OR WET.',
  on: () =>
    HOMETIME.on &&
    SWING.home > 0.2 &&
    SWING.home < 0.8 &&
    onScreen(lerp(SWING.x, 66, clamp(SWING.home * 2)) - lookingAt().L, -4),
});
