/* ---------- three clicks on the car in the driveway. It backs out, races off leaving two lines of fire, flies, and disappears. Everybody else spends a while in the 1920s (worlds/twenties.js) ---------- */
const LEAPS = 9.3,
  ARRIVES = 27.6,
  LANDED = ARRIVES + 2.7,
  JUMP = act(LANDED + 10, { clicks: 0, asked: 0 }),
  FLUX = pack([120, 220, 255]);
const ONSTREET = 1.05,
  WAITING = { yaw: -TURN / 4, k: ONSTREET }; // The car as it waits for the ferry, from the side.
// Nobody gets run over. As soon as the gag starts, people wait on both sides of the driveway, anybody on it hurries, and the car waits for them.
const DRIVEWAY_MOUTH = [HOME.x - 36, HOME.x + 66],
  IN_THE_WAY = { at: -99 },
  keepClear = (t) => JUMP.asked || (playing(JUMP, t) && t - JUMP.at < 4.2);
// For somebody who walks at x in the direction d and has something in front of them: returns 'wait', 'hurry', or an empty string. ahead: how far to look.
function mindTheCar(t, x, d, ahead, y = H) {
  if (!keepClear(t) || y < 340) return '';
  const [a, b] = DRIVEWAY_MOUTH,
    nose = x + d * ahead,
    edge = d > 0 ? nose - a : b - nose;
  if (edge > -2 && edge < 16) return 'wait';
  if (x + ahead > a && x - ahead < b) {
    IN_THE_WAY.at = t;
    return 'hurry';
  }
  return '';
}
const driven = (t) => playing(JUMP, t) && t - JUMP.at > 1 && t - JUMP.at < LANDED; // The car isn't in the driveway at the moment.
// A line of light consists of many spots that share its strength. Keep them within a quarter of their reach of each other, so that they blend.
const trail = (spots, reach, colour) =>
  spots.forEach(([x, y, strong, row], i) => {
    const [u, v] = spots[i ? i - 1 : Math.min(1, spots.length - 1)];
    light(
      x,
      y,
      reach,
      colour,
      strong * Math.min(1, (Math.hypot(x - u, y - v) / reach) * 1.25),
      row,
    );
  });
// The position of the car on the ground of our garden, its size, and its direction. Returns null while it is in between two times.
const ALOFT = 150,
  KERBSIDE = 104,
  TAKEOFFS = [
    { from: 6.9, to: LEAPS, lift: 0.3 },
    { from: 22.2, to: 24.7, x: KERBSIDE, lift: 0.1 },
  ],
  THEN = 12.6,
  PARKS = 15,
  TURNS = 20.8,
  REVERSED = 4.3,
  STREETSIDE = HOME.x + 42.6;
// At full speed along the kerb, over the houses, and away.
function takeOff({ x: x0, lift }, k, L) {
  const far = L + W * 0.74,
    spot = (k) => {
      const s = k ** (x0 ? 2 : 1.5),
        up = clamp((s - lift) / (1 - lift));
      return [lerp(x0 || L - 60, far, s), lerp(338, ALOFT, up ** 1.35), up];
    },
    [x, y, up] = spot(k),
    [x1, y1] = spot(k + 0.02);
  return {
    x,
    y,
    k: lerp(ONSTREET, 0.34, up),
    yaw: TURN / 4 + up * 0.35,
    pitch: Math.atan2(y - y1, x1 - x) * 0.9,
    air: up,
  };
}
// It leaves the driveway like a real car: straight back, then the front wheels turn and the rear swings into the street. It moves where its wheels point, and dips when it brakes.
function reversing(a) {
  const s = 97 * smooth(1, REVERSED, a),
    bend = clamp((s - 43) / 54),
    turn = (bend * TURN) / 4,
    t0 = Math.min(1, s / 43),
    y = bend ? 354 - 16 * Math.sin(turn) : lerp(HOME.y, 354, t0),
    b = a - REVERSED + 0.25,
    nod = b > 0 ? Math.sin(b * 11) * Math.exp(-b * 4) * 0.045 : 0;
  return {
    x: HOME.x + 8.6 * t0 + 34 * (1 - Math.cos(turn)),
    y,
    k: lerp(ONSTREET, HOME.k, (y - 338) / (HOME.y - 338)),
    yaw: HOME.yaw - bend * (TURN / 4 + HOME.yaw),
    pitch: nod,
    steer: 0.5 * during(s, 97, 14, 10, 34),
    air: 0,
  };
}
function onItsWay(a, L) {
  const far = L + W * 0.74;
  if (a < 4.9) return reversing(a);
  if (a < 6.2) {
    const u = (a - 4.9) / 1.3;
    return {
      x: lerp(STREETSIDE, L - 60, u * u),
      y: 338,
      k: 1,
      yaw: -TURN / 4,
      pitch: 0.05 * during(u, 1, 0.2, 0.6),
      air: 0,
    };
  } // It drives off to the left, out of sight, to gain speed.
  for (const run of TAKEOFFS)
    if (a >= run.from && a < run.to) return takeOff(run, (a - run.from) / (run.to - run.from), L);
  // In the 1920s it lands by the kerb, turns on the spot, and leaves the same way.
  if (a >= THEN && a < PARKS) {
    const u = (a - THEN) / (PARKS - THEN),
      v = (1 - u) ** 2;
    return {
      x: lerp(KERBSIDE, far, v),
      y: lerp(338, ALOFT, v) - (u > 0.84 ? arch((u - 0.84) / 0.16) * 2 : 0),
      k: lerp(ONSTREET, 0.3, v),
      yaw: -TURN / 4,
      pitch: -0.3 * Math.min(1, v * 3) + (u > 0.6 ? arch((u - 0.6) / 0.4) * 0.14 : 0),
      air: v,
    };
  }
  if (a >= PARKS && a < TAKEOFFS[1].from) {
    const u = smooth(TURNS, TAKEOFFS[1].from - 0.2, a);
    return {
      x: KERBSIDE,
      y: 338 - arch(u) * 9,
      k: ONSTREET,
      yaw: (lerp(-1, 1, u) * TURN) / 4,
      pitch: 0,
      air: arch(u) * 0.05,
    };
  }
  // The return: it comes down from the sky towards us.
  if (a < ARRIVES) return null;
  const u = clamp((a - ARRIVES) / (LANDED - ARRIVES)),
    v = (1 - u) ** 2,
    bump = u > 0.82 ? arch((u - 0.82) / 0.18) * 3 : 0;
  return {
    x: HOME.x + (far - HOME.x) * 0.45 * v,
    y: HOME.y - (HOME.y - ALOFT) * v - bump,
    k: lerp(HOME.k, 0.3, v ** 0.7),
    yaw: HOME.yaw - v * 0.7,
    pitch: -arch(u) * 0.16,
    air: v,
  };
}
const steaming = (t, x, y) =>
  stream(t, 9, 0.5, (q, i) =>
    puff(
      x + (cell(i, 411) - 0.5) * 26 + Math.sin(q * 5 + i) * 3,
      y - q * 34,
      2 + q * 6,
      2 + q * 4,
      ink(K.SNOW, 4),
      7 * (1 - q),
    ),
  );
const sparks = (t, x, y, wide, high, strong) => {
  for (let i = 0; i < 26 * strong; i++) {
    const q = (t * 2.2 + cell(i, 412)) % 1,
      r = (i / 26) * TURN + t;
    put(
      x + Math.cos(r) * wide * (0.8 + q * 0.5),
      y + Math.sin(r) * high * (0.8 + q * 0.5),
      i & 1 ? FLUX : ink(WHITE, 7),
      ((1 - q) * 16 * strong) | 0,
    );
  }
};
// The engine starts with the click, and the car leaves as soon as nobody is in the way. It has a lane of its own, so it doesn't wait for traffic.
function departure(t) {
  if (!JUMP.asked) return;
  const waited = t - JUMP.asked;
  if (t - IN_THE_WAY.at < 0.1 && waited > 1.6 && firstIn(JUMP, 'honks', JUMP.asked)) {
    say('BEEP BEEP! COMING OUT!', 'delorean');
  }
  if (waited < 0.3 || t - IN_THE_WAY.at < 0.1) return;
  JUMP.asked = 0;
  JUMP.at = t;
  play([
    ['kory', 'WHY IS EVERYTHING BROWN?', 11.6],
    ['delorean', 'WHAT YEAR IS IT?', PARKS + 0.2],
    ['horseless1', 'WHERE IS YOUR HORSE?', 17],
    ['door1', 'FOR SALE: $3,000. OUTRAGEOUS!', 18.6],
    ['delorean', 'NOPE. NOPE. NOPE.', TURNS],
    ['kory', 'WAIT! BUY ME A HOUSE!', 22.9],
    ['delorean', 'THE HOUSES COST $3,000. I PANICKED.', LANDED + 0.8],
    ['kory', 'SO YOU BOUGHT ONE. RIGHT?', LANDED + 4],
    ['delorean', 'THEY DID NOT TAKE CARDS.', LANDED + 6.6],
  ]);
}
const idling = (t) => JUMP.asked || (playing(JUMP, t) && t - JUMP.at < 1); // It is still parked, but about to leave.
onto('kerb', departure, -2);
const jumpRow = ({ y, k, air }) =>
  air ? oy + lerp(Math.max(338, y), 216, clamp(air * 1.05)) : y + oy + 2; // The ground below it: first the street, and further away as it climbs.
// A short piece of a line of fire. K: the height of the line at both ends, the size of the flames, and the time.
const BURNING = brush(`
  float wide = float(BIG.x), steep = abs(K.y - K.x) / wide, up = mix(K.x, K.y, (float(AT.x) + .5) / wide) + steep / 2. - float(AT.y), over = up - steep, tall = K.z * (2. + 5. * noise(float(P.x) * .35, K.w)); if (up < 0. || over >= max(1., tall)) discard;
  vec3 c = ink(up < 1. ? 0 : over < tall * .6 ? 1 : 2); if (L >= 16.) solid(c, 0); else if (L >= 1.) paint(c, floor(L) / 16.); else discard;`);
function flight(t, L, street) {
  // street: only the part on the road, behind people who stand at the kerb.
  if (!playing(JUMP, t)) return;
  const camera = (y) => cx - W / 2 + look * lerp(1.6, 2.6, clamp((y - 338) / 56));
  const a = t - JUMP.at;
  if (a < 1 || a > LANDED) return;
  for (const run of TAKEOFFS) {
    const long = run.to - run.from,
      fired = (a - run.from) / long;
    if (fired < 0 || a > run.to + 3.4) continue;
    let last = null;
    for (let i = 0; i <= 150; i++) {
      // Two lines of fire from the kerb up into the sky. They go out from the starting point onwards.
      const q = i / 150;
      if (q > fired) break;
      const l = Math.min(1, 1.5 - (a - run.from - q * long) / 2.2),
        at = takeOff(run, q, L),
        low = at.y > 337,
        here = [at.x - L - 22 * at.k, at.y + oy - at.air * 3];
      if (last && l > 0 && low === !!street)
        for (const v of [-1, 1]) {
          const [[x0, y0], [x1, y1]] = last[0] < here[0] ? [last, here] : [here, last],
            size = l * at.k,
            top = Math.min(y0, y1) - Math.ceil(size * 7) - 1;
          BURNING(
            x0,
            top + v * 2.2 * at.k,
            Math.max(1, Math.ceil(x1 - x0)),
            (Math.abs(y1 - y0) + size * 7 + 3) | 0,
            { row: FIRE, l: Math.min(16, l * 22), k: [y0 - top, y1 - top, size, t * 6 + v * 7] },
          );
        }
      last = here;
    }
    // The light of the fire, from the oldest flames to the wheels of the car.
    if (street) continue;
    const head = Math.min(1, fired),
      tail = clamp((a - run.from - 3.3) / long);
    if (tail < 1)
      trail(
        Array.from({ length: 13 }, (_, i) => {
          const q = lerp(tail, head, i / 12),
            at = takeOff(run, q, L);
          return [
            at.x - L - 22 * at.k,
            at.y + oy - at.air * 3,
            clamp(1.5 - (a - run.from - q * long) / 2.2) *
              smooth(0, 0.6, a - run.from) *
              1.05 *
              (0.96 + Math.sin(t * 6 + i) * 0.04),
            jumpRow(at) + 1,
          ];
        }),
        150,
        [1, 0.56, 0.16],
      );
  }
  if (!street)
    for (const run of TAKEOFFS)
      if (a >= run.to && a < run.to + 0.9) {
        const end = takeOff(run, 1, L),
          { x, y, k } = end;
        light(
          x - L,
          y + oy - 8 * k,
          110,
          FLUX,
          1.1 * (1 - smooth(run.to, run.to + 0.9, a)),
          jumpRow(end),
        );
      } // The remaining light fades, because nothing disappears from one frame to the next.
  const now = onItsWay(a, L);
  if (!now || (now.y < 352 && now.air < 0.02) !== !!street) return;
  L = camera(now.y);
  const { x, y, k, yaw, pitch, air, steer } = now,
    X = x - L,
    Y = y + oy,
    revving = TAKEOFFS.reduce(
      (n, { from }) =>
        n + smooth(from - 0.8, from - 0.3, a) * (1 - smooth(from + 0.1, from + 0.7, a)),
      0,
    ),
    leap =
      TAKEOFFS.reduce((n, { to }) => n + (a < to ? smooth(to - 1, to, a) : 0), 0) +
      [THEN, ARRIVES].reduce((n, at) => n + (a >= at ? 1 - smooth(at, at + 0.8, a) : 0), 0),
    gone = TAKEOFFS.find(({ to }) => a > to - 0.06 && a < to);
  const shiver = revving && (t * 20) & 1 ? 1 : 0,
    how = {
      yaw,
      pitch,
      k,
      steer,
      tilt: lerp(0.2, HOME.tilt, clamp((k - 1) / (HOME.k - 1))),
      lit: 1,
    };
  groundedAt(jumpRow(now), () => {
    drawCar(x - L, y + oy - shiver, how, NIGHT.level ? LUT : lampless());
    fluxGlow(X, Y, now, t);
  });
  zoneAt('delorean', X, Y, 26 * k, 20 * k, 1);
  const digs = a > 4.6 && a < 6 ? smooth(4.7, 5, a) * (1 - smooth(5.4, 6, a)) : 0;
  if (digs)
    stream(t, 12, 1.8, (q, i) =>
      puff(
        X + 18 + q * 30,
        Y - 2 - q * 12 * cell(i, 413),
        2 + q * 6,
        2 + q * 4,
        ink(K.SNOW, 5),
        8 * (1 - q) * digs,
      ),
    ); // Its wheels spin.
  if (revving && a > 9)
    stream(t, 12, 1.8, (q, i) =>
      puff(
        X - 20 - q * 30,
        Y - 2 - q * 12 * cell(i, 413),
        2 + q * 6,
        2 + q * 4,
        ink(K.SNOW, 5),
        8 * (1 - q) * revving,
      ),
    );
  if (leap) {
    sparks(t, X, Y - 9 * k, 40 * k, 20 * k, leap);
    light(
      X,
      Y - 8 * k,
      110,
      FLUX,
      leap *
        ((a > THEN - 0.1 && a < THEN + 1) || (a > ARRIVES - 0.1 && a < ARRIVES + 1)
          ? smooth(0, 0.4, a - (a > ARRIVES - 0.1 ? ARRIVES : THEN))
          : 1),
      jumpRow(now),
    );
  }
  if (a > ARRIVES || (a > THEN && a < TURNS)) steaming(t, X, Y - 16 * k);
  if (gone && JUMP.gone !== gone) {
    JUMP.gone = gone;
    sparkle(X, Y - 4, 26, [20, 60], [0.7, 1.5]);
  }
}
const FIRE = packed([255, 240, 170], [255, 176, 60], [240, 92, 40]);
onto('hands', flight, 3);
onto('kerb', (t, L) => flight(t, L, true), -1);
const TIMECAR = {
  oneWay: true,
  wait: 24,
  get stays() {
    return JUMP.asked ? 38 : Math.max(1, JUMP.at + 30 - clock);
  },
  everywhere: true,
  speed: 1,
  draw() {},
  due: false,
}; // This keeps ordinary traffic off the road meanwhile.
gag('delorean', {
  colour: 'orange',
  title: 'GREAT SCOTT',
  about: 'The DeLorean takes off through time, and the whole street spends a while in the 1920s.',
  kind: () => (playing(JUMP) ? '' : null),
  dry: true,
  soaked: 'NOT WITHOUT LIGHTNING.',
  hint: `${TAP} THE DELOREAN 3 TIMES. BRING A HAT.`,
  hinted: { first: 3 },
  clicks: 3,
  on: [JUMP, () => !!JUMP.asked],
  during: ({ n }) => say(JUMP.asked ? 'HOLD ON. PEDESTRIANS.' : 'VWOOOP!', n),
  busy: [
    'ONE DISASTER AT A TIME.',
    'I HAVE A TIME MACHINE. I CAN WAIT.',
    'NOT YET. OR ALREADY. HARD TO SAY.',
  ],
  before: [
    ({ n }) => {
      if (flip(GULLWING))
        takeTurns(
          n,
          [
            "WHERE WE'RE GOING, WE DON'T NEED ROADMAPS.",
            '1.21 GIGAFLOPS!',
            'GREAT SCOTT! IT SHIPPED ON TIME.',
          ],
          0.8,
        );
      else say('VWOOOP!', n);
    },
  ],
  start({ n }) {
    if (GULLWING.open) flip(GULLWING);
    JUMP.asked = clock;
    IN_THE_WAY.at = -99;
    summon(TIMECAR);
    say('88 MILES PER HOUR. HOLD MY COFFEE.', n);
  },
});
