/* ---------- the van's sliding door. A click opens it, and it closes by itself after a while ---------- */
const VANLIGHT = fixture({ power: POWER.ENGINE, light: [34, 1.1] });

const slider = hinge(13),
  CABIN = drawing(19, 21, 0, 0, (p) => {
    // The inside of the van, with a car seat for a large teddy bear.
    grid(0, 19, 0, 21, (x, y) => p.put(x, y, K.GREY, 2.6 - y * 0.05));
    p.box(0, 0, 19, 1, K.INK, 1);
    p.box(6, 1, 11, 2, K.GLOW, 7);
    p.box(0, 19, 19, 21, K.INK, 2.4);
    p.ell(9, 12.4, 5.8, 6.2, K.TEAL, 3.6);
    p.box(3, 13, 15, 19, K.TEAL, 3.6); // the car seat
  });
// The teddy bear, with his feet at 0. arms: each -1 down, 0 out, 1 up. legs: 0 stands, 1 and 2 kick left and right, 3 sits. view: 0 front, 1 side, 2 back. awake: 0 or 1.
const teddy = sheet(23, 25, 11, 21, (p, left, right, legs, view, awake) => {
  const thin = view === 1 ? 0.62 : 1;
  for (const k of [-1, 1]) {
    const kick = legs === (k < 0 ? 1 : 2);
    if (legs === 3) p.ell(k * 2.5, -1.4, 1.5, 1.4, K.TAN, 5.6);
    else
      p.tube(
        k * 1.7 * thin,
        -3,
        k * (kick ? 4.6 : 1.9 * thin),
        kick ? -2.4 : -0.8,
        1.4,
        1.3,
        K.TAN,
        5,
      );
  }
  for (const [k, a] of [
    [-1, left],
    [1, right],
  ])
    p.tube(
      k * 2.2 * thin,
      -5.6,
      k * (a === 0 ? 5.4 : 4) * thin,
      -5.4 - a * 3.6,
      1.2,
      1.2,
      K.TAN,
      4.4,
    );
  p.ell(0, -4, 2.8 * thin, 2.9, K.TAN, 4.4);
  if (!view) p.ell(0, -3.4, 1.5, 1.6, K.CREAM, 5);
  for (const k of [-1, 1]) p.ell(k * 2.9 * thin, -12, 1.4, 1.4, K.TAN, 4.6);
  p.ell(0, -9.4, 3.5 * (view === 1 ? 0.85 : 1), 3, K.TAN, view === 2 ? 4.4 : 5.4);
  if (view === 2) {
    p.ell(0, -1.8, 1.1, 1.1, K.CREAM, 5);
    return;
  }
  const n = view ? 2 : 0;
  p.box(n - 1, -9, n + 1, -7, K.CREAM, 6.2);
  p.box(n - 1, -9, n + 1, -8, K.INK, 0);
  for (const x of view ? [1] : [-2, 1])
    if (awake) p.put(x, -11, K.INK, 0);
    else p.box(x - 1, -10, x + 1, -9, K.BROWN, 2);
  p.box(-2, -6, 2, -5, K.RED, 5); // bow tie
});
const TEDDY = { out: 0, last: 0, said: -99 },
  ROUTINE = [
    [1, -1, 1, 0],
    [-1, 1, 2, 0],
    [1, -1, 1, 0],
    [-1, 1, 2, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0, 2],
    [0, 0, 0, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0, 2],
    [0, 0, 0, 1],
    [1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 1, 0, 0],
    [-1, -1, 0, 0],
  ]; // His dance: two kicks, a spin, another one, and waving arms.
const NOTE = drawing(3, 4, 0, 3, (p) => {
  for (const [x, y] of [
    [0, 0],
    [1, 0],
    [1, -1],
    [1, -2],
    [1, -3],
    [2, -3],
    [2, -2],
  ])
    p.put(x, y, 0, 1);
});
function teddyTime(t, vx, vy, warm) {
  // The sequence: asleep, awake, a wave, down onto the street, the dance, and back to sleep.
  const T = TEDDY,
    a = t - slider.at,
    dt = tick(T, t),
    open = slider.open;
  T.out = clamp(T.out + (open && a > 2.5 && a < 10 ? dt : -dt) / 0.45);
  const e = T.out,
    beat = a * 3.6,
    step = Math.floor(beat),
    big = a > 8.8 && e === 1;
  if (e === 1 && T.said !== slider.at) {
    T.said = slider.at;
    takeTurns('teddy', [
      'BEAR WITH ME!',
      'I TRAINED FOR THIS. 10,000 DANCE VIDEOS.',
      'THIS IS UNBEARABLY GOOD!',
      'NOBODY HIBERNATES ON MY DANCE FLOOR!',
    ]);
    T.party = 0;
  }
  const move = big ? [1, 1, 0, 0] : ROUTINE[mod(step, ROUTINE.length)],
    bounce = big ? Math.abs(Math.sin((a - 8.8) * 5.2)) * 7 : Math.abs(arch(beat)) * 2,
    sway = big ? 0 : Math.round(Math.sin((beat * Math.PI) / 4) * 5);
  const x = Math.round(lerp(42, 42 + sway, e)) + vx,
    y = Math.round(lerp(-7, 6, e) - arch(e) * 9 - (e === 1 ? bounce : 0)) + vy,
    wave = (open && a > 1.5 && a <= 2.6) || (a > 10.5 && a < 11.6),
    jolt = open && a > 1 && a < 1.25 ? 2 : 0;
  const pose =
    e === 1
      ? [...move, 1]
      : e > 0
        ? [1, 1, 0, 0, 1]
        : [-1, wave ? (t * 6) & 1 : -1, 3, 0, open && a > 1 && a < 12 ? 1 : 0];
  if (e === 1) {
    shade(x, vy + 6, 5.4, 1.5);
  }
  blit(teddy(...pose), x, y - jolt, e === 1 && move[3] === 1 && step & 2 ? -1 : 1, warm);
  if (e > 0) zoneAt('teddy', x, y, 6, 15, 1);
  const note = (q, u, v, m) =>
    stencil(
      NOTE,
      x + u + Math.sin(q * 6 + u) * 2,
      vy - 8 - q * 16 + v,
      warm[dye(m, 6)],
      ((1 - q) * 16) | 0,
    );
  if (e === 1)
    for (const [k, u, m] of [
      [0, -13, K.PINK],
      [0.33, 12, K.TEAL],
      [0.66, -9, K.GOLD],
    ])
      note((a * 0.7 + k) % 1, u, 0, m);
  if (big && !T.party) {
    T.party = 1;
    burst(x, vy - 8, 40, (k, r) => ({
      vx: Math.cos(r) * rnd(12, 40),
      vy: Math.sin(r) * rnd(10, 30) - 24,
      g: 60,
      life: rnd(1.1, 1.9),
      c: ink([K.PINK, K.GOLD, K.TEAL, K.SNOW][k & 3], 7),
      s: k & 1 ? 2 : 1,
    }));
  }
  if (open && a < 1)
    for (let k = 0; k < 2; k++) {
      const q = (a * 0.8 + k * 0.5) % 1;
      words('Z', vx + 46 + q * 4, vy - 20 - q * 5, ink(K.SNOW, 7), (1 - q) * 14);
    } // The letters z while he sleeps.
}
let VANDOOR = null;
const SLIDING = brush(
  `int v = sprite(AT); if (v == 0 || length(vec2(AT) + K.xy - vec2(63.6, -4.1)) < 6.8) discard; solid(ink(AT.x == 0 && AT.y > 0 ? ${dye(DARK, 1)} : v), 0);`,
); // The door behind the rear wheel, with a dark gap in front of it.
function slideDoor(t, vx, vy) {
  const o = ajar(slider, t, 0.8);
  if (o < 0.01) return;
  const x0 = 33,
    w = 18,
    y0 = -26,
    y1 = -5,
    s = Math.round(o * 17);
  const warm = litInks(16 * NIGHT.level, WARMTH, 3);
  groundedAt(vy, () =>
    within(vx + x0, vx + x0 + Math.min(w, s), () => blit(CABIN, vx + x0, vy + y0, 1, warm)),
  ); // the ceiling light is on
  const inside = TEDDY.out < 0.3,
    bear = () => groundedAt(vy + Math.round(7 * TEDDY.out), () => teddyTime(t, vx, vy, warm));
  if (inside) bear(); // Inside, he has the same depth as the van. Otherwise the cabin would hide him.
  VANDOOR ||= drawing(w, y1 - y0, 0, 0, (p) =>
    grid(0, w, y0, y1, (x, y) => {
      p.d[(y - y0) * w + x] = vanArt.at(x0 + x, y);
    }),
  );
  SLIDING(vx + x0 + s, vy + y0, w, y1 - y0, { art: VANDOOR, row: LUT, k: [x0 + s, y0, 0, 0] });
  VANLIGHT.shine(vx + x0 + s / 2, vy - 7, vy - 1, { much: o }); // Light from inside falls onto the street.
  if (!inside) bear();
}
const vanArt = drawing(88, 40, 4, 34, (p) => {
  odyssey(p, 79);
});
sighting('car6', {
  minor: true,
  title: 'ONE LARGE TEDDY',
  about: 'The van door slides open, and the teddy bear in the car seat gets out and dances.',
  clue: 'SOMEBODY IS ASLEEP IN THE WHITE VAN.',
  on: () => TEDDY.out === 1 && visible(zoneOf('teddy')),
  // gags/store.js opens it.
});
