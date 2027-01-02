/* ---------- the man in the house with the 12 sometimes waters the lawn. His kid steps on the hose, waits until he looks into the end, and steps off ---------- */
const WATERS = act(0, { plan: null, next: 12 + Math.random() * 50, kid: null }),
  PRANK = act(11.4),
  STEPSON = 2.6,
  LOOKSIN = 4.3,
  myLETSGO = 6.6,
  LAWN12 = { door: 0, spot: [110, 283], tap: [134, 262], steps: [126, 282] };
const FAN12 = {
    h: 25,
    top: K.DENIM,
    leg: K.GREY,
    skin: K.SKINA,
    hair: K.BROWN,
    hat: K.KELLY,
    lead: 1,
  },
  PRANKSTER = { h: 16, top: K.KELLY, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN };
const HOSEWAY = [
  [134, 262],
  [133, 272],
  [127, 280],
  [122, 286],
  [117, 284],
  [113, 285],
  [111, 283],
]; // The path of the hose from the tap to his feet.
// How much water comes out, from 0 to 1.
const flowing = (t) => {
  const p = t - PRANK.at;
  return playing(PRANK, t) && p > STEPSON
    ? p < myLETSGO
      ? 1 - smooth(0, 0.35, p - STEPSON)
      : 1
    : 1;
};
onto(
  'lawn',
  (t, L) => {
    const w = WATERS,
      o = playing(w, t) && w.plan?.now(t - w.at);
    if (!o) return;
    const q = o.doing === 'out' ? o.k : o.doing === 'goes' ? 1 - o.k : 1,
      c = ink(K.KELLY, 6),
      at = ([x, y]) => [lerp(LAWN12.tap[0], x, q) - L, lerp(LAWN12.tap[1], y, q) - NARROW + oy],
      bulge = playing(PRANK, t) && flowing(t) < 0.5;
    lyingAt(LAWN12.tap[1] - NARROW + oy + 4, () =>
      HOSEWAY.slice(1).forEach((b, i) => {
        const [x0, y0] = at(HOSEWAY[i]),
          [x1, y1] = at(b);
        streak(x0, y0, x1, y1, c);
        streak(x0, y0 + 1, x1, y1 + 1, bulge && i < 3 ? c : ink(K.KELLY, 3));
      }),
    ); // It swells behind the foot.
  },
  -2,
);
afoot((t) => {
  const w = WATERS,
    all = [],
    p = t - PRANK.at,
    on = playing(PRANK, t),
    free = !HOMETIME.on && !elsewhere(t) && !raining(t) && !DOORS[LAWN12.door].gone;
  if (
    !playing(w, t) &&
    isDue(
      w,
      t,
      () => free && freeHouse(LAWN12.door) && !occupied(LAWN12.door) && !playing(YARDSTOP),
      6,
    )
  ) {
    const way = wayTo(doorstep(LAWN12.door), LAWN12.spot);
    w.plan = errand([
      { way, speed: 30, doing: 'out' },
      { at: LAWN12.spot, secs: rnd(40, 70), doing: 'waters' },
      { way, from: 1, to: 0, speed: 30, doing: 'goes' },
    ]);
    Object.assign(w, { at: t, stay: w.plan.secs, next: t + w.plan.secs + rnd(50, 120) });
  }
  const dt = tick(w, t);
  if (on) {
    w.at += dt;
    w.next += dt;
  }
  if (!playing(w, t) || !w.plan) return [];
  let o = w.plan.now(t - w.at);
  if (!o) return [];
  if (o.doing === 'waters' && !on && (!free || occupied(LAWN12.door) || playing(YARDSTOP))) {
    w.at = t - w.plan.when('goes');
    o = w.plan.now(t - w.at);
  } // He stops for rain, and for any gag that needs the lawn.
  const looks = on && p > LOOKSIN && p < myLETSGO + 1.5,
    hit = on && p > myLETSGO && p < myLETSGO + 1.5,
    sway = Math.sin(t * 0.8),
    d = o.doing === 'waters' ? -1 : o.d;
  all.push({
    ...o,
    d,
    who: FAN12,
    name: 'waterer',
    door: LAWN12.door,
    hop: hit ? Math.abs(Math.sin(t * 16)) * 3 : 0,
    then(X, Y, d, L, [hx, hy]) {
      const x = looks ? X + d * 7 : hx + d,
        y = looks ? Y - 19 : hy;
      streak(X + d * 2, Y - 8, x, y + 1, ink(K.KELLY, 5));
      fill(x - 1, x + 2, y - 1, y + 2, ink(K.GOLD, 6));
      if (o.doing !== 'waters') return;
      const f = flowing(t),
        lit = ink(WATER, 7),
        dim = ink(WATER, 4);

      if (hit) {
        stream(
          t,
          46,
          2.4,
          (q, i) => {
            const a = (cell(i, 941) - 0.5) * 2.4;
            put(
              X + d * 3 + a * 15 * q - d * q * 9,
              y + a * 5 * q - q * 9 + q * q * 26,
              i & 1 ? lit : dim,
              15 - q * 7,
            );
          },
          940,
        );
        return;
      } // The water hits his face.
      if (f > 0.05 && !looks)
        stream(
          t,
          Math.round(54 * f),
          1.5,
          (q, i) => {
            const far = (15 + sway * 3 + (cell(i, 942) - 0.5) * 7) * f,
              u = x + d * (3 + far * q),
              v = y - arch(q) * 7 * f + q * q * (Y - hy - 1) + (cell(i, 943) - 0.5) * 4 * q;
            put(u, v, i & 1 ? lit : dim, 14 - q * 4);
          },
          944,
        );
      else if (!looks && f <= 0.05 && (t * 1.4) % 1 < 0.3)
        put(x + d, y + 3 + ((t * 1.4) % 1) * 20, lit); // One last drop.
    },
  });
  if (on && p < PRANK.stay) {
    const k = w.kid,
      stands = p > STEPSON - 0.3 && p < myLETSGO;
    k.way ||= wayTo(doorstep(LAWN12.door), LAWN12.steps);
    const pos = thereAndBack(k.way, p, {
      sets: 0.1,
      home: myLETSGO + 0.5,
      speed: 46,
      back: 62,
      d: -1,
    });
    if (pos)
      all.push({
        ...pos,
        who: PRANKSTER,
        name: 'prankster',
        door: LAWN12.door,
        hop: stands && p > LOOKSIN ? (t * 9) & 1 : 0,
      });
  }
  return all;
});
gag('waterer', {
  colour: 'blue',
  title: 'BACKPRESSURE',
  about: 'The man with the 12 on his house waters the lawn, until somebody steps on the hose.',
  clue: 'THE MAN WITH THE 12 FLAG WATERS HIS LAWN NOW AND THEN. SAY HELLO.',
  dry: true,
  soaked: 'THE SKY IS DOING IT FOR ME.',
  where: () => [plotOf(LAWN12.door)],
  hint: `HE IS WATERING THE LAWN AGAIN. ${TAP} HIM.`,
  hinted: { passing: true },
  on: PRANK,
  during: 'BLUB.',
  busy: 'GO HAWKS!',
  when: () => WATERS.plan?.now(clock - WATERS.at)?.doing === 'waters',
  otherwise: 'GO HAWKS!',
  start({ n }) {
    Object.assign(PRANK, { at: clock });
    WATERS.kid = { way: null };
    const [dry_, kory1, kory2] = nextLine(
      [
        ['HUH. THE STREAM STOPPED.', 'BACKPRESSURE.', 'STREAMING RESUMED.'],
        ['WHO TURNED OFF THE WATER?', 'IT IS BUFFERING.', 'AND THERE GOES THE BUFFER.'],
      ],
      'hose',
    );
    play([
      [n, nextLine(['TWELVE MINUTES A DAY. GO HAWKS!', 'GREENEST LAWN IN THE LEAGUE.'], 'lawn12')],
      ['prankster', 'HEE HEE HEE.', STEPSON],
      [n, dry_, STEPSON + 1],
      ['kory', kory1, LOOKSIN + 0.5],
      [n, 'BLUB! BLUB! BLUB!', myLETSGO + 0.2],
      ['kory', kory2, myLETSGO + 2],
      [n, 'YOU ARE GROUNDED!', myLETSGO + 2.8],
    ]);
  },
});
clicks({ prankster: lines('HEE HEE!', 'IT IS A DENIAL OF SERVICE.') });
