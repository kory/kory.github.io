/* ---------- the garbage truck is about to leave when somebody comes running with a box of old code, because Claude has rewritten it again ---------- */
const REWRITE = act(0, { tossed: Infinity, way: null, door: 0 }),
  REGRETS = [
    ['WAIT! TAKE MY OLD CODE TOO!', 'AGAIN?', 'CLAUDE REWROTE IT. THIRD TIME THIS WEEK.'],
    [
      'HOLD THE TRUCK! ONE MORE REPO!',
      'DID WE NOT DO THIS ON TUESDAY?',
      'CLAUDE REWROTE THE REWRITE.',
    ],
    [
      'STOP! THIS IS LEGACY CODE NOW!',
      'IT IS STILL WARM.',
      'IT IS FROM THIS MORNING. CLAUDE REWROTE IT.',
    ],
  ];
const HURRIES = 46,
  HAULS = HOMES.map((o) => ({ ...o, h: 22, push: 1, poses: null })),
  EMPTYHANDED = HOMES.map((o) => ({ ...o, h: 22, poses: null }));
const oldBox = drawing(16, 20, 8, 17, (p) => {
  p.box(-6, -8, 7, 2, K.TAN, (x, y) => 5.4 - y * -0.06);
  p.box(-6, -8, 7, -7, K.TAN, 7);
  for (const [x, y, w] of [
    [-5, -12, 5],
    [-1, -14, 5],
    [2, -11, 4],
  ]) {
    p.box(x, y, x + w, -8, K.SNOW, 7);
    for (let v = y + 1; v < -8; v += 2) p.box(x + 1, v, x + w - 1, v + 1, K.GREY, 5);
  }
  letters('V3', -4, -5, (x, y) => p.put(x, y, K.INK, 2));
});
surprise(() => summon(HAULER, () => cleanUp(true), ['road']));
function oldCode(truck) {
  // truck: the position where it will stop.
  const r = REWRITE,
    { body, code } = dumpster(),
    tail = truck + fromNose(code.tail);
  r.door = doorsBy(tail, doorsInView(10))[0] ?? 0;
  const d = DOORS[r.door];
  r.way = wayTo(doorstep(r.door), [tail, 330], { more: [[truck, 326, truck + body, 336]] });
  r.at = DUMP.at + code.after;
  const takes = r.way.long / HURRIES;
  r.tossed = r.at + Math.max(takes - 0.4, 3) + 4.4; // This ends when the dialogue is over.
  r.stay = r.tossed - r.at + 1.4 + takes;
  r.code = code;
  r.hopper = fromNose(code.hopper);
  r.faces = ONROAD.turned ? 1 : -1;
  DUMP.again = r.tossed - DUMP.at + 1.4;
  DUMP.stay = DUMP.again + 4;
  const [shout, ask, reply] = nextLine(REGRETS, 'regrets'),
    at = r.at - clock,
    there = at + takes;
  play([
    [
      'garbage',
      'GARBAGE COLLECTION DAY! BRING OUT YOUR CODE!',
      Math.max(0.4, DUMP.at - clock + 0.6),
    ],
    ['coder', shout, at + 0.5],
    ['garbage', ask, Math.max(there - 0.4, at + 3)],
    ['coder', reply, Math.max(there - 0.4, at + 3) + 1.8],
    ['garbage', 'SAME TIME THURSDAY?', DUMP.at + DUMP.again - clock + 1.2],
    ['coder', 'MAKE IT WEDNESDAY.', DUMP.at + DUMP.again - clock + 3.2],
  ]);
}
afoot((t) => {
  const r = REWRITE;
  if (!playing(r, t)) return [];
  const threw = t >= r.tossed,
    o_ = thereAndBack(r.way, t, { sets: r.at, home: r.tossed + 1.4, speed: HURRIES });
  if (!o_) return [];
  const { x, y, d, moving, walked } = o_;
  r.x = x;
  const o = (threw ? EMPTYHANDED : HAULS)[(r.door + 2) % HOMES.length],
    p = pose(o, moving ? footing(walked / stride(22)) : -1, person);
  return [
    {
      x,
      y,
      p,
      d: moving ? d : r.faces,
      door: r.door,
      name: 'coder',
      then(X, Y, d) {
        if (threw) return;
        blit(oldBox, X + d * (p.hand[0] + 1), Y + p.hand[1] + (moving && (t * 9) & 1 ? 1 : 0));
        if (moving)
          stream(t, 5, 1.1, (q, i) =>
            put(
              X - d * (2 + q * 14),
              Y - 18 + q * 13 + Math.sin(q * 9 + i) * 2,
              ink(K.SNOW, 7),
              (15 * (1 - q)) | 0,
            ),
          );
      },
    },
  ]; // loose pages
});
function flyingCode(t, L) {
  // The box flies over the tailgate, or over the whole truck and in at the top.
  const r = REWRITE,
    { secs, high, arc } = r.code || {},
    k = (t - r.tossed) / secs,
    X = DUMP.x + r.hopper,
    Y = 317 + oy - high;
  if (!(k >= 0 && k <= 3)) return;
  if (k < 1)
    groundedAt(330 + oy, () =>
      spun(
        oldBox,
        ...inAnArc(k, [r.x - L + r.faces * 6, 312 + oy - 10], [X, Y], arc),
        k * 6 * r.faces,
      ),
    );
  else if (firstIn(r, 'lands', r.tossed)) {
    spray(
      X,
      Y - 2,
      26,
      [-34, 34],
      [-60, -24],
      [K.SNOW, K.SNOW, K.GREY].map((m) => ink(m, 7)),
      { g: 60, s: 2 },
    );
  }
}
onto('road', flyingCode, 1);
clicks({
  coder: lines(
    'I LIKED VERSION TWO.',
    'IT HAD COMMENTS. WITH FEELINGS.',
    'THE NEW ONE IS SHORTER. IT DELETED THE TESTS.',
  ),
});
occupies(() => REWRITE.door, REWRITE);
