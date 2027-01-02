/* ---------- a Cessna with floats, like those on Lake Union, seen from the front. It appears over the peaks, flies over the roof, turns behind us and flies back. If the scene has water, it sometimes lands there and takes off again ---------- */
const FLIGHT = (SCENE.flight = {
  water: null,
  first: 8,
  takes: 25,
  over: 1.07,
  behind: 5,
  turns: 7,
  small: 4,
  y: 101,
}); // over: the plane is out of sight a little after it has passed the top of the screen. behind, turns: the seconds it needs to turn behind us and out there. water: {row(): where the water begins, free(x): the nearest open spot, or nothing}.
// n: the wingspan in dots. Each part is measured in wingspans from the middle of the plane: across, down, and towards the nose. yaw: 0 towards us, a quarter turn to the right, half a turn away from us.
// aim: the direction of the nose on the screen. The nose leans that way and the tail the other, so the belly is visible while it climbs.
function cessna(X, Y, inks, n, roll, t, aim = [0, 0], yaw = 0) {
  const p = pen(X, Y, inks),
    c = Math.cos(roll),
    s = Math.sin(roll),
    front = Math.cos(yaw),
    side = Math.sin(yaw),
    at = (x, y, z = 0) => [
      ((x * c - y * s) * front + z * (side + aim[0])) * n,
      (x * s + y * c + z * aim[1]) * n,
    ];
  const bar = ([x0, y0, z0 = 0], [x1, y1, z1 = 0], r, m, q, r1 = r) => {
    const [a, b] = at(x0, y0, z0),
      [d, e] = at(x1, y1, z1);
    if (Math.max(r, r1) * n < 0.7) p.line(a, b, d, e, m, q);
    else p.tube(a, b, d, e, r * n, r1 * n, m, q);
  };
  const shape = (pts, m, q) =>
      p.poly(
        pts.map((v) => at(...v)),
        m,
        q,
      ),
    disc = ([x, y, z = 0], rx, ry, m, q, k = 1) => {
      const [a, b] = at(x, y, z);
      if (rx * n < 0.8) p.put(a, b, m, q);
      else p.ell(a, b, rx * n, ry * n, m, q, 0, k);
    };
  const T = -0.5,
    broad = Math.abs(side) > 0.25,
    ours = side > 0 ? -1 : 1; // broad: how much of its flank we see. ours: which flank.
  const tail = () => {
    if (broad)
      shape(
        [
          [0, -0.02, T + 0.1],
          [0, -0.135, T - 0.02],
          [0, -0.135, T - 0.07],
          [0, 0, T - 0.03],
        ],
        K.RED,
        4,
      );
    else bar([0, -0.01, T], [0, -0.135, T - 0.04], 0.007, K.RED, 4);
    bar([-0.155, -0.012, T], [0.155, -0.012, T], 0.006, K.SNOW, 4);
    bar([0, -0.01, T], [0, -0.005, -0.06], 0.016, K.SNOW, 3.6, 0.056);
  }; // fin, tailplane, and the long tapering tail
  const float = (d) => () => {
    // two long ones, and the struts that hold them
    for (const z of [-0.12, 0.06])
      bar([d * 0.05, 0.046, z], [d * 0.108, 0.092, z], 0.006, K.GREY, 5);
    bar([d * 0.056, 0.036, -0.01], [d * 0.25, -0.074, -0.01], 0.0065, K.SNOW, 4);
    bar([0, 0.088, -0.02], [d * 0.112, 0.088, -0.02], 0.0045, K.GREY, 4);
    const ends = [
        [d * 0.112, 0.108, -0.24],
        [d * 0.112, 0.106, 0.2],
      ],
      near = front < 0 ? ends[0] : ends[1];
    if (front < 0) ends.reverse();
    bar(...ends, front < 0 ? 0.025 : 0.02, K.SNOW, 4, front < 0 ? 0.02 : 0.025);
    disc(near, 0.025, 0.023, K.SNOW, 6);
    if (n > 22 && !broad)
      bar(
        [d * 0.112 - 0.018, 0.098, near[2]],
        [d * 0.112 + 0.018, 0.098, near[2]],
        0.004,
        K.RED,
        5,
      );
  };
  const cabin = () => {
    if (broad) bar([0, -0.012, -0.1], [0, -0.004, 0.05], 0.06, K.SNOW, 5, 0.062);
    disc([0, -0.01], 0.068, 0.07, K.SNOW, 5);
  };
  const wing = (d) => () => {
    for (const z of [-0.075, -0.04, 0]) {
      const under = z ? 3.4 : 5.6;
      bar([0, -0.079, z], [d * 0.5, -0.092, z], 0.013, K.SNOW, under);
      bar([d * 0.42, -0.0895, z], [d * 0.5, -0.092, z], 0.013, K.RED, under - 1.2);
    }
  }; // half of the high wing, red tips: its underside, then the front edge
  const extra = () => inWorld('planeExtra', t, () => {}, bar); // whatever it has in another world: a second pair of wings
  const glass = () => {
    if (front < -0.2) return;
    shape(
      [
        [-0.05, -0.07, 0.02],
        [0.05, -0.07, 0.02],
        [0.062, -0.022, 0.07],
        [-0.062, -0.022, 0.07],
      ],
      K.DENIM,
      2.4,
    );
    if (n > 40 && !broad) {
      bar([0, -0.066, 0.02], [0, -0.024, 0.07], 0.002, K.SNOW, 5);
      bar([-0.036, -0.06, 0.03], [-0.042, -0.034, 0.06], 0.003, K.DENIM, 6.4);
    }
  }; // windshield
  const flank = () => {
    if (!broad) return;
    const x = ours * 0.062;
    for (const [a, b] of [
      [-0.115, -0.05],
      [-0.035, 0.035],
    ])
      shape(
        [
          [x, -0.062, a],
          [x, -0.062, b],
          [x, -0.018, b + 0.008],
          [x, -0.018, a],
        ],
        K.DENIM,
        2.4,
      );
    bar([ours * 0.03, 0.01, -0.44], [x, 0.02, 0.14], 0.006, K.RED, 4.4);
  }; // the windows, and a stripe all along it
  const nose = () => {
    bar([0, 0.012, 0.04], [0, 0.018, 0.15], 0.062, K.SNOW, 5, 0.054);
    if (front > 0.2) disc([0, 0.018, 0.16], 0.058, 0.047, K.SNOW, 5.8);
    bar([-0.053, 0.034, 0.16], [0.053, 0.034, 0.16], 0.006, K.RED, 4.4);
    if (front > 0.3)
      for (const d of [-1, 1]) disc([d * 0.03, 0.006, 0.165], 0.015, 0.009, K.INK, 1, 0);
  }; // cowling, a stripe, two air intakes
  const propeller = () => {
    if (n > 14) {
      const a = t * 47,
        x = Math.cos(a) * 0.086,
        y = Math.sin(a) * 0.086;
      bar([-x, 0.01 - y, 0.2], [x, 0.01 + y, 0.2], 0.004, K.GREY, 2.4);
    }
    disc([0, 0.01, 0.2], 0.012, 0.012, K.RED, 5.4);
  }; // propeller and spinner
  const back = () => {
    if (front < 0) disc([0, -0.03, -0.06], 0.05, 0.034, K.DENIM, 2.4);
  }; // the rear window
  const parts = [
    [0, -0.3, tail],
    [0, -0.11, back],
    [-0.11, -0.1, float(-1)],
    [0.11, -0.1, float(1)],
    [0, -0.08, cabin],
    [-0.25, -0.06, wing(-1)],
    [0.25, -0.06, wing(1)],
    [0, -0.05, extra],
    [ours * 0.062, -0.04, flank],
    [0, 0.05, glass],
    [0, 0.1, nose],
    [0, 0.2, propeller],
  ]; // The position of each part: across, and towards the nose.
  for (const [, , part] of parts
    .map(([x, z, part]) => [x, z * front - x * side, part])
    .sort((a, b) => a[1] - b[1]))
    part(); // The farthest part first.
  return at;
}
// A barrel roll, calculated from the forces. It starts with a shallow dive to one side to gain speed and room. Then the plane pulls up and makes one wide turn around the inside of an imaginary barrel.
// It rolls steadily while lift, which always points out of the top of the wings, and gravity do the steering. At the end it levels out. The loop is much wider than the plane, which distinguishes a barrel roll from a spin.
const ROLL = (() => {
  const dt = 1 / 120,
    dive = 1.5,
    over = 3.3,
    out = 1.5,
    ramp = 0.5,
    lift = 1.45,
    gravity = 0.62,
    steps = Math.round(over / dt),
    lean = [0];
  for (let i = 1; i <= steps; i++) {
    const u = i * dt;
    lean.push(lean[i - 1] + Math.min(1, u / ramp, (over - u) / ramp));
  }
  const fly = (up) => {
    let x = 0,
      y = 0,
      vx = 0,
      vy = up;
    const path = [];
    for (let i = 1; i <= steps; i++) {
      const a = (lean[i] * TURN) / lean[steps];
      vx += Math.sin(a) * lift * dt;
      vy += (Math.cos(a) * lift - gravity) * dt;
      x += vx * dt;
      y += vy * dt;
      path.push([x, y, a]);
    }
    return { path, x, y, vy };
  };
  const up = -fly(0).y / over,
    mid = fly(up),
    side = mid.x / 2,
    low = 0.75,
    all = [],
    curve = (p0, m0, p1, m1, u) =>
      (2 * u ** 3 - 3 * u * u + 1) * p0 +
      (u ** 3 - 2 * u * u + u) * m0 +
      (3 * u * u - 2 * u ** 3) * p1 +
      (u ** 3 - u * u) * m1; // Just enough to return to the same height.
  const n1 = Math.round(dive / dt),
    n2 = Math.round(out / dt);
  for (let i = 0; i <= n1; i++) {
    const u = i / n1;
    all.push([-side * smooth(0, 1, u), curve(0, 0, -low, up * dive, u), -0.5 * arch(u) ** 2]);
  }
  for (const [x, y, a] of mid.path) all.push([x - side, y - low, a]);
  for (let i = 1; i <= n2; i++) all.push([side, curve(-low, mid.vy * out, 0, 0, i / n2), TURN]);
  const heights = all.map((p) => p[1]);
  return {
    all,
    dt,
    takes: all.length * dt,
    side,
    high: Math.max(...heights),
    deep: -Math.min(...heights),
    begun: -99,
    hello: -99,
    owed: false,
    from: 0,
    room: 1,
    late: 0,
    slow: 0,
  };
})();
function rolling(t) {
  // [sideways, up, lean] at this moment. Afterwards it banks gently back into its lane.
  const a = t - ROLL.begun;
  if (a < 0 || a > ROLL.takes + 6) return [0, 0, 0];
  const eased = smooth(0, 5, a),
    at = Math.min(ROLL.all.length - 1.001, a / ROLL.dt),
    before = ROLL.all[at | 0],
    [x, y, lean] = ROLL.all[(at | 0) + 1].map((v, i) => lerp(before[i], v, at % 1)),
    home = clamp((a - ROLL.takes) / 5),
    back = smooth(0, 1, home);
  return [ROLL.from * (1 - eased) + x * (1 - back), y, lean - Math.sin(home * TURN) * 0.16];
}
const laneTime = (t) => t - ROLL.late - ROLL.slow * smooth(0, ROLL.takes, t - ROLL.begun); // It approaches more slowly during the stunt.
const ONWATER = [
    'I AM A FLOATING POINT OPERATION.',
    'NO RUNWAY. JUST VIBES.',
    'TECHNICALLY WE ARE A BOAT NOW.',
  ],
  LEAVING = ['BACK TO THE CLOUD.', 'THE DUCKS LET US GO FIRST.'],
  GROUNDED = [
    'WAITING FOR SUMMER. IT IS ON A TUESDAY.',
    'VISIBILITY: I CAN SEE THE PROPELLER.',
    'I AM NOT PARKED. I AM IDLE COMPUTE.',
  ],
  LANDING = [
    'GRADIENT DESCENT IN PROGRESS.',
    'PLEASE RETURN YOUR WEIGHTS TO THE UPRIGHT POSITION.',
  ];
// The largest roll that is possible now, in dots, and its duration. The sky above, the mountains below and the screen limit it.
const rollRoom = (t, now) => {
  const slow = ROLL.takes * lerp(0.55, 0.97, clamp((now.n - 20) / 40)),
    top = lane(laneTime(t) + (ROLL.takes - slow) * 0.55) || now;
  return {
    slow,
    room: Math.min(
      now.n * 1.7,
      (top.y - top.n * 0.25) / ROLL.high,
      Math.max(12, 176 + oy - now.y) / ROLL.deep,
      (W * 0.3) / ROLL.side,
    ),
  };
};
const canRoll = (t, now) => now.n <= 78 && rollRoom(t, now).room >= now.n * 0.42;
const stunt = (t) => {
  if (WHEEL.at !== null) return 'NOT NOW. I AM FLYING BY HAND. BOTH HANDS.';
  // The answer to a click: a barrel roll if there is room. If the plane is too close, it waves with its wings. Returns what it is going to do.
  const now = lane(laneTime(t));
  if (!now || t - ROLL.begun < ROLL.takes) return 'DO A BARREL ROLL!';
  if (!canRoll(t, now)) {
    if (t - ROLL.hello > 2.6) ROLL.hello = t;
    ROLL.owed = true;
    return now.away ? 'HANG ON. LET ME GET SOME ROOM.' : 'TOO CLOSE! WATCH MY NEXT PASS!';
  }
  ROLL.owed = false; // If it is too near at the moment, it does the roll later. On the way out it only has to get a little further away.
  const { slow, room } = rollRoom(t, now),
    aside = rolling(t)[0] * ROLL.room;
  ROLL.late = t - laneTime(t);
  ROLL.begun = t;
  ROLL.slow = slow;
  ROLL.room = room;
  ROLL.from = aside / room;
  return 'DO A BARREL ROLL!'; // The size of the roll is fixed at the start.
};
// The normal path: over the middle of the visible street, a little to the right on wide screens, away from the name, and never wider than the screen.
// It approaches, passes over us, turns round out of sight, flies back, and turns again over the peaks. out: it is on its way back.
const TRIP = { at: null, out: false, wish: false, chosen: null, aside: 0, since: 0 },
  COMES = FLIGHT.takes * FLIGHT.over,
  WHOLETRIP = COMES * 2 + FLIGHT.behind + FLIGHT.turns;
function lane(t) {
  const { first, takes, over, behind, turns } = FLIGHT,
    a = mod(t - (TRIP.at ?? first), WHOLETRIP);
  if (t < first || (a > COMES && a < COMES + behind)) return null;
  const away = a > COMES,
    gone = a - COMES - behind,
    q = Math.max(0, away ? over - gone / takes : a / takes),
    turn = clamp((gone - COMES) / turns),
    { n, x, y: row } = laneSpot(q, t);
  return {
    n,
    q,
    away: away && turn < 0.5,
    x:
      x +
      Math.sin((turn * TURN) / 2) * 14 +
      (TRIP.aside || 0) * (1 - smooth(0, 14, clock - TRIP.since)),
    y: row,
  };
}
function laneSpot(q, t) {
  // Its size and position at this share of the way: 0 over the peaks, 1 right above us.
  const { small, y } = FLIGHT,
    big = clamp(W * 0.9, 90, 190),
    n = small * Math.pow(big / small, q),
    near = (n - small) / (big - small),
    wide = W > H;
  return {
    n,
    x: home + W * ((wide ? 0.62 : 0.5) - 0.5 + near * (wide ? 0.04 : 0)),
    y: lerp(y + oy, -big * 0.04, Math.pow(near, 3)) + Math.sin(t * 0.8) * Math.min(3, n * 0.06),
  };
}
/* ---------- landing when it is already too close. It makes a wide turn in front of us, flies back towards the peaks, and lands from there. If it is even closer, it passes over our heads first ---------- */
const WHEEL = { at: null, q: 0, x: 0, d: 1 },
  TURNBACK = 5.5,
  TOONEAR = 44,
  PASSESBY = 0.88,
  HURRY = 0.8; // HURRY: how much faster it flies back in the rain.
function wheeling(t) {
  // A half turn: ahead for a while, then across, then away.
  const u = clamp((t - WHEEL.at) / TURNBACK),
    turned = (v) => (TURN / 2) * smooth(0, 1, v);
  let on = 0,
    over = 0;
  for (let i = 0; i < 40; i++) {
    const v = (u * (i + 0.5)) / 40,
      h = turned(v),
      c = Math.cos(h);
    on += (c * (c < 0 ? WHEEL.speeds : 1) * u) / 40;
    over += (Math.sin(h) * u) / 40;
  }
  const q = WHEEL.q + (on * TURNBACK) / FLIGHT.takes,
    at = laneSpot(q, t),
    k = turned(u);
  if (u >= 1) {
    WHEEL.at = null;
    Object.assign(TRIP, {
      at: t - COMES - FLIGHT.behind - (FLIGHT.over - q) * FLIGHT.takes,
      out: true,
      chosen: false,
      aside: 0,
    });
    TRIP.aside = at.x + WHEEL.x + WHEEL.d * over * WHEEL.wide - lane(t).x;
    TRIP.since = clock;
    return lane(t);
  }
  return {
    ...at,
    q,
    x: at.x + WHEEL.x + WHEEL.d * over * WHEEL.wide,
    away: false,
    yaw: WHEEL.d * k,
    bank: WHEEL.d * Math.sin(k) * 0.55,
    sways: Math.cos(k),
  };
}
const turnsBack = (t, now) =>
  Object.assign(WHEEL, {
    at: t,
    q: now.q,
    x: now.x - laneSpot(now.q, t).x,
    d: now.x < W / 2 ? 1 : -1,
    wide: Math.min(W * 0.4, now.n * 2.6),
    speeds: HOMETIME.rain ? 1 + HURRY : 1,
  });
/* ---------- landing and taking off. It approaches the water in a straight line, and turns once it is low. It slides to a stop, waits, turns round, and takes off in the other direction. d: the direction of the approach, 1 is to the right ---------- */
// x, drifts: its last position and sideways speed, so that the movement continues smoothly.
const SWIM = {
    at: -99,
    on: false,
    d: 1,
    spot: 0,
    from: null,
    out: 0,
    down: 0,
    v: 0,
    splashed: false,
    last: 0,
    waited: false,
    x: null,
    drifts: 0,
  },
  HEADSBACK = 3.6,
  SLIDE = 3,
  SITS = 3,
  COMESROUND = 4.2,
  READY = SITS + COMESROUND + 1.6,
  LIFTS = 3.2,
  SWIMSIZE = 21,
  LOWENOUGH = 0.62; // The seconds, and its size on the water, where it is smaller than the boats. We never see only its flank, so a wing is always visible.
const gathers = (u) => (u < 2.2 ? 2.2 * ((u / 2.2) ** 3 - (u / 2.2) ** 4 / 2) : u - 1.1); // The sideways distance after u seconds, while it gains speed in the first turn.
function swimming(t) {
  // Its position on or above the water at this moment.
  const { d, from, out, down, v } = SWIM,
    u = t - SWIM.at,
    s = clamp(u - down, 0, SLIDE),
    rest = u - down - SLIDE,
    w = Math.max(0, rest - READY),
    top = 3.6,
    slows = clamp((w - REJOINS) / 4.5),
    run =
      ((w < top
        ? 6.5 * w * w
        : 6.5 * top * top +
          13 * top * (Math.min(w, REJOINS) - top) +
          13 * top * 4.5 * (slows - slows ** 3 + slows ** 4 / 2)) *
        v) /
      30,
    up = Math.max(0, w - LIFTS),
    climb = 14 * (Math.sqrt(1 + (up * up) / 2) - 1);
  const k = clamp(1 + u / SWIM.nears),
    n =
      u < 0
        ? from.n * Math.pow(SWIM.size / from.n, k)
        : lerp(SWIM.size, SWIMSIZE, 1 - (1 - clamp(u / 3)) ** 2),
    low = LOWENOUGH * smooth(0, 1, k) + (1 - LOWENOUGH) * smooth(1, down, u),
    first = clamp(u / 3),
    round = clamp((u - out) / HEADSBACK),
    quarter = (TURN / 4) * 0.88,
    afloat = u >= down && !up,
    speed = u < down ? 1 : w ? clamp(w / LIFTS) : 1 - s / SLIDE;
  const yaw =
    u < out
      ? lerp(from.away ? (-d * TURN) / 2 : 0, -d * quarter, smooth(0, 1, first))
      : rest < SITS
        ? lerp(-d * quarter, d * quarter, smooth(0, 1, round))
        : lerp(d * quarter, -d * quarter, smooth(SITS, SITS + COMESROUND, rest));
  const far =
    -gathers(clamp(u, 0, out)) -
    (Math.sin((round * TURN) / 2) * HEADSBACK) / (TURN / 2) +
    clamp(u - out - HEADSBACK, 0, down - out - HEADSBACK) +
    s -
    (s * s) / 2 / SLIDE; // Out, round, back, and to a stop.
  return {
    n,
    yaw,
    low,
    afloat,
    speed,
    u,
    up,
    d: w ? -d : d,
    away: false,
    bank:
      (Math.sin((first * TURN) / 2) * (from.away ? 1 : -1) + Math.sin((round * TURN) / 2)) *
      0.42 *
      d,
    x: from.x + SWIM.drift * (k - (k * k) / 2) + d * (v * far - run),
    y:
      lerp(from.y, FLIGHT.water.row() + 4 + n * 0.2, low) -
      climb +
      (afloat ? Math.sin(t * 1.9) * 0.5 : 0),
    tilt:
      u < down
        ? 0.14 * Math.sin((k * TURN) / 2) +
          0.1 * Math.sin((clamp(u / down) * TURN) / 2) -
          0.1 * smooth(down - 1.6, down - 0.3, u)
        : -0.1 * (1 - smooth(0, 1.2, s)) - 0.16 * smooth(LIFTS - 0.7, LIFTS + 1, w),
  };
}
// The take-off: it climbs along the water, turns away from us, and joins its normal way back over the peaks. BLENDS: the seconds that this takes.
const REJOINS = LIFTS + 0.5,
  BLENDS = 6.5;
function rejoining(t) {
  const now = swimming(t),
    w = t - SWIM.at - SWIM.down - SLIDE - READY,
    k = clamp((w - REJOINS) / BLENDS);
  if (w < REJOINS) return now;
  const { takes, over, behind, small } = FLIGHT,
    big = clamp(W * 0.9, 90, 190);
  if (!SWIM.back) {
    SWIM.back = true;
    Object.assign(TRIP, {
      at:
        laneTime(t) -
        (COMES + behind + (over - Math.log(16 / small) / Math.log(big / small)) * takes - BLENDS),
      out: true,
      chosen: false,
      aside: 0,
    });
  } // By then it is as small as it would be on the normal path.
  const up = lane(laneTime(t));
  if (!up) return now;
  const q = smooth(0, 1, k),
    turned = smooth(0, 0.8, k);
  if (k >= 1) {
    SWIM.on = false;
    TRIP.aside = now.x - up.x;
    TRIP.since = t;
    return lane(laneTime(t));
  }
  return {
    ...now,
    n: lerp(now.n, up.n, q),
    y: lerp(now.y, up.y, q),
    yaw: lerp(now.yaw, (-SWIM.d * TURN) / 2, turned),
    bank: -Math.sin((clamp(k / 0.8) * TURN) / 2) * 0.4 * SWIM.d,
    tilt: now.tilt * (1 - q),
    sways: lerp(1, -1, turned),
  };
}
const flying = (t) =>
  SWIM.on ? rejoining(t) : WHEEL.at !== null ? wheeling(laneTime(t)) : lane(laneTime(t));
// The plane doesn't fly in the rain. It lands as soon as it can, and its time stops until the rain is over.
function sitItOut(t) {
  const s = SWIM,
    dt = tick(s, t),
    rest = t - s.at - s.down - SLIDE;
  if (!s.on) {
    s.waited = false;
    const now = flying(t);
    if (!now) {
      s.x = null;
      return;
    }
    if (dt) s.drifts = s.x === null ? 0 : (now.x - s.x) / dt;
    s.x = now.x;
    if (WHEEL.at === null && TRIP.at !== null) TRIP.at -= dt * inAHurry(now);
    return;
  }
  if (HOMETIME.rain && t - s.at < s.down) s.at -= dt * 0.8; // It is in a hurry.
  if (HOMETIME.rain && rest > SITS - 0.4 && rest < READY) {
    s.at += dt;
    s.waited = true;
  } else if (s.waited && rest > READY) {
    s.waited = false;
    if (!showtime()) say(LEAVING[0], 'plane');
  }
}
// Whether this is a good moment to land. The water must be ahead at about the right distance. On the way towards us that is far out, and on the way back soon after it has passed over us.
const goodMoment = (now) =>
  !!now &&
  !SWIM.on &&
  WHEEL.at === null &&
  clock - ROLL.begun > ROLL.takes &&
  (now.away ? now.n > 30 && now.n < 48 : !TRIP.out && now.n > 3 && now.n < 13);
// Its speed in the rain: a little faster, and more so when it is far out and only has to come back.
const inAHurry = (now) =>
  HURRY * WEATHER.rain * (TRIP.out ? lerp(3, 1, smooth(12, 24, now.n)) : 1 - smooth(24, 40, now.n));
function landFrom(now) {
  // It lands on the nearest open water without a ship, from either side. Taking off uses the same distance.
  const x = now.x + rolling(clock)[0] * ROLL.room,
    pace = Math.log(clamp(W * 0.9, 90, 190) / FLIGHT.small) / FLIGHT.takes,
    size = now.away
      ? Math.min(26, now.n * Math.exp(-pace * 2.8))
      : Math.max(20, now.n * Math.exp(pace * 2.8)),
    nears = Math.abs(Math.log(size / now.n)) / pace,
    drift = clamp(SWIM.drifts, -20, 20) * nears,
    over = x + drift / 2,
    spot = FLIGHT.water.free(over);
  if (spot === null) return false;
  const d = Math.random() < 0.5 ? -1 : 1,
    v = clamp(W * 0.042, 12, 24),
    more = (d * (spot - over)) / v - 1.1 - SLIDE / 2,
    out = 3.2 + Math.max(0, -more),
    back = 3.2 + Math.max(0, more);
  Object.assign(SWIM, {
    at: clock + nears,
    nears,
    size,
    drift,
    on: true,
    d,
    spot,
    v,
    out,
    down: out + HEADSBACK + back,
    from: { ...now, x },
    splashed: false,
    back: false,
  });
  TRIP.wish = false;
  return true;
}
function plotTrip(t) {
  if (WHEEL.at !== null) return; // Each time it turns round, there is a chance of one in six that it lands. TRIP.wish: somebody has asked for it.
  const a = t - (TRIP.at ??= FLIGHT.first);
  if (a > WHOLETRIP) {
    Object.assign(TRIP, { at: TRIP.at + WHOLETRIP, out: false, chosen: null });
    return;
  }
  if (!FLIGHT.water) return;
  if (!TRIP.out && a > COMES) Object.assign(TRIP, { out: true, chosen: null });
  const now = lane(t),
    asked = TRIP.wish,
    { rain } = HOMETIME;
  if (!now) {
    if (rain && a > COMES && a < COMES + FLIGHT.behind) TRIP.at -= COMES + FLIGHT.behind - a;
    return;
  } // Nobody sees it turn behind us, so in the rain this happens at once.
  if (
    (rain || asked) &&
    !TRIP.out &&
    now.n >= TOONEAR &&
    now.q < PASSESBY &&
    clock - ROLL.begun > ROLL.takes
  ) {
    turnsBack(t, now);
    return;
  }
  TRIP.chosen ??= Math.random() < 1 / 6;
  if ((asked || rain || TRIP.chosen) && goodMoment(now) && landFrom(now) && asked) {
    CLICK.plane.gag.counts = {};
    opening(() => say(SWIMS, 'plane'), 'plane');
  } // If a ship is in the way, it keeps trying until it is too late.
}
const SWIMS = 'GOING DOWN FOR A SWIM!',
  goDown = () => {
    const now = lane(laneTime(clock));
    if (goodMoment(now) && landFrom(now)) return true;
    TRIP.wish = true;
    return false;
  };
function foamBehind(X, Y, { n, d, speed }) {
  // White water behind it, more at a higher speed, and a little around it while it stands.
  const foot = Math.round(Y + n * 0.125),
    c = ink(WATER, 7),
    long = n * (0.2 + speed * 0.9),
    wavy = {
      gaps: [0.35, 0.4],
      l: [6 + 8 * speed, 4 + 6 * speed],
      tick: (clock * (3 + speed * 6)) | 0,
      zig: true,
    };
  speckle(d > 0 ? X - n * 0.12 - long : X + n * 0.12, foot, long, c, { ...wavy, seed: 611 });
  speckle(X - n * 0.22, foot + 1, n * 0.44, c, { ...wavy, seed: 612 });
  if (speed > 0.15)
    stream(
      clock,
      14,
      1.2,
      (q, i) =>
        put(
          X - d * n * (0.1 + q * (0.25 + cell(i, 612) * 0.5)),
          foot - arch(q) * n * 0.22 * cell(i, 613) * speed,
          c,
          (15 * (1 - q) * speed) | 0,
        ),
      614,
    );
}
const planeIsNear = (t) => {
  const now = flying(t);
  return !!now && now.n > 110;
}; // It is nearer than a flock of geese, judging by its size.
const GLINT = brush(
  `float l = floor((1. - length(vec2(AT - BIG / 2)) / K.x) * K.y); if (l < 2.) discard; if (l >= 16.) solid(C, 0); else paint(C, l / 16.);`,
); // A lamp that is brightest in the middle.
// Once it is low, it stays in its own strip of water, slightly further out than most ships, so nearer things hide it.
function plane(t, L) {
  const now = SWIM.on && flying(t);
  if (!now || now.u < 0) return drawPlane(t, L); // Until then it flies in front of the trees.
  behindNearer(() => groundedAt(FLIGHT.water.row() + 8, () => drawPlane(t, L)));
}
function drawPlane(t, L) {
  sitItOut(t);
  if (!SWIM.on) plotTrip(laneTime(t));
  const now = flying(t);
  if (!now) return;
  if (
    !SWIM.on &&
    WHEEL.at === null &&
    ROLL.owed &&
    now.n > 17 &&
    (now.away ? canRoll(t, now) && t - ROLL.hello > 1.8 : now.n < 30 && t - ROLL.hello > 6)
  )
    say(stunt(t), 'plane');
  const [aside, up, lean] = SWIM.on ? [0, 0, 0] : rolling(t),
    { n, afloat } = now,
    rock = t - ROLL.hello,
    wag = during(rock, 2.6, 0.3, 1.1),
    X = now.x - L + aside * ROLL.room - Math.cos(rock * 7.25) * n * 0.035 * wag,
    Y = now.y - up * ROLL.room;
  if (X < -n || X > W + n || Y < -n) return;
  // The nose points to where the plane will be in a moment.
  const soon = rolling(t + 0.2),
    later = rolling(t + 0.26),
    k = ((ROLL.room / n) * 0.3) / 0.06,
    aim = SWIM.on
      ? [0, now.tilt]
      : [clamp((later[0] - soon[0]) * k, -0.5, 0.5), clamp((soon[1] - later[1]) * k, -0.5, 0.5)],
    yaw = now.yaw ?? (now.away ? TURN / 2 : 0);
  if (afloat) {
    foamBehind(X, Y, now);
    if (!SWIM.splashed) {
      SWIM.splashed = true;
      if (!HOMETIME.rain)
        spray(X - now.d * n * 0.1, Y + n * 0.12, 16, [-24, 24], [-22, -6], [ink(WATER, 7)], {
          g: 60,
          s: 1,
        });
      if (!showtime() && onScreen(X, -20)) say('FLOATING POINT LANDING.', 'plane', 0.6);
    }
  }
  const sways =
      Math.sin(t * 0.7) * 0.035 * (afloat ? 0.4 : 1) + lean + Math.sin(rock * 7.25) * wag * 0.42,
    roll = sways * (now.sways ?? (now.away ? -1 : 1)) + (now.bank || 0),
    inks = n < 26 && !(SWIM.on && now.low > 0.5) ? FAINT : LUT; // It looks hazy in the distance, except on the water, where nobody would notice it.
  zone(
    'plane',
    X - Math.max(14, n / 2),
    Y - Math.max(10, n * 0.18),
    X + Math.max(14, n / 2),
    Y + Math.max(10, n * 0.17),
  );
  let at;
  const fly = () => {
    at = cessna(X, Y, inks, n, roll, t, aim, yaw);
  };
  if (SWIM.on && now.u >= 0) fly();
  else groundedAt(rowAt((LENS * 11) / n), fly); // Its wingspan is 11 metres, which gives the distance.
  const light = (x, y, c, r, l) => {
    const [u, v] = at(x, y);
    GLINT(X + u - r, Y + v - r, r * 2 + 1, r * 2 + 1, { c, k: [r + 0.7, l, 0, 0] });
  };
  if (Math.cos(yaw) > 0.1)
    light(-0.2, -0.082, pack([255, 244, 208]), Math.min(5, (2 + n * 0.03) | 0), 18); // The landing light shines forward, so nobody behind the plane sees it.
  const r = Math.min(4, (1 + n * 0.03) | 0),
    tip = 15,
    port = Math.sin(yaw) < 0.7,
    starboard = Math.sin(yaw) > -0.7;
  if (port) light(0.5, -0.092, pack([255, 60, 50]), r, tip);
  if (starboard) light(-0.5, -0.092, pack([70, 255, 130]), r, tip);
  if (SWIM.on)
    for (const [u, c, on] of [
      [0.5, pack([255, 60, 50]), port],
      [-0.5, pack([70, 255, 130]), starboard],
    ])
      if (on) {
        const [a, b] = at(u, -0.092);
        sheen(X + a, Y + b, 5, 4, c, 9 * NIGHT.lamps);
      } // Red and green lights on the wingtips that never blink. From the side only one is visible.
  const beat = t % 4;
  if (beat < 0.1 || (beat > 0.2 && beat < 0.3))
    for (const d of [-0.5, 0.5]) light(d, -0.092, pack([255, 255, 255]), r + 2, 20); // The white double flash of the strobe lights.
}
const WHENDOWN = ({ n }) =>
  say(
    TRIP.wish
      ? clock - ROLL.begun < ROLL.takes
        ? 'OK. RIGHT AFTER THIS STUNT.'
        : lane(laneTime(clock))?.away
          ? 'OK. JUST A LITTLE FURTHER OUT.'
          : 'OK. LANDING AFTER THE NEXT TURN.'
      : stunt(clock),
    n,
  );
gag('plane', {
  colour: 'sky',
  title: 'FLOATING POINT LANDING',
  about: 'The seaplane lands on the water, floats there for a while, and takes off again.',
  where: ['sky'],
  anytime: true,
  clicks: 3,
  hint: `${TAP} THE PLANE 3 TIMES. IT CAN SWIM.`,
  hinted: { passing: true },
  on: () => SWIM.on,
  during: ({ n }) =>
    say(
      nextLine(
        swimming(clock).afloat
          ? HOMETIME.rain
            ? GROUNDED
            : ONWATER
          : swimming(clock).up
            ? LEAVING
            : LANDING,
        n,
      ),
      n,
    ),
  before: [WHENDOWN],
  cannot: WHENDOWN,
  start({ n }) {
    if (FLIGHT.water && !goDown()) return false;
    say(FLIGHT.water ? SWIMS : stunt(clock), n);
  }, // It is too late this time. It promises to do it later, and the golden box appears then.
});
sighting('roll', {
  minor: true,
  title: 'DO A BARREL ROLL',
  about: 'The seaplane does a barrel roll.',
  clue: `${TAP} THE PLANE. ONCE IS ENOUGH.`,
  on: () => clock - ROLL.begun < ROLL.takes,
});
