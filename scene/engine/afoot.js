/* ---------- people on foot: how they find their way around obstacles, and when they are drawn ---------- */
// SCENE.walkable describes the ground. Positions are in the world: x along the street, y the row of somebody's feet.
const STEP = [4, 3],
  BLOCKED = 400;
// Whether somebody can stand here. Pass it to parkAt, so that vehicles stop where people can reach them.
const roomFor = (x, y, wide = 6) =>
  !inTheWay().some(([a, b, c, d]) => x > a - wide && x < c + wide && y > b - 2 && y < d + 2);
// Obstacles are found automatically. They are everything that stands on the painted sheets (walkable.sheets), and every drawing that hasn't moved for a while, such as a stand or a parked car.
// walkable.solid() adds what can't be found this way, such as a low hedge that is painted as part of the ground, or a car outside the view.
const STOOD = new Map(),
  PATIENCE = 1.2;
let stoodAt = -9,
  painted = null;
function whoStands(t) {
  // Runs every frame, but only looks twice a second.
  if (t - stoodAt < 0.5 && t >= stoodAt) return;
  stoodAt = t;
  const {
      area: [x0, y0, x1, y1],
      slide,
      row,
    } = SCENE.walkable,
    { M, N } = lookingAt();
  for (const { p, left, flip, deep } of DRAWN) {
    const y = Math.round(row(rowOf(deep)));
    if (isFlat(deep) || y < y0 || y > y1) continue;
    const [a, b] = feetOf(p),
      L = lerp(M, N, slide(y)),
      x = Math.round(left + L + (flip ? p.w - b : a)),
      wide = b - a;
    if (wide < 3 || x + wide < x0 || x > x1) continue;
    const key = (x >> 1) + ',' + (y >> 1),
      was = STOOD.get(key);
    if (was && (t - was.last < 1 || was.last - was.since >= PATIENCE))
      was.last = t; // It is still there, or stood there before.
    else STOOD.set(key, { box: [x, y - 3, x + wide, y + 1], since: t, last: t });
  }
  // Something that should be visible and isn't has gone. Outside the view it stays on the list, but only if it stood there and wasn't just passing.
  for (const [
    key,
    {
      box: [a, , c, y],
      since,
      last,
    },
  ] of STOOD) {
    const L = lerp(M, N, slide(y));
    if (last < t && (last - since < PATIENCE || (a - L > 4 && c - L < W - 4))) STOOD.delete(key);
  }
}
// The part of a drawing that touches the ground: its lowest four rows.
const feetOf = (p) =>
  (p.feet_ ||= (() => {
    const [, , , low] = inked(p);
    let a = p.w,
      b = 0;
    for (let v = Math.max(0, low - 3); v <= low; v++) {
      for (let u = 0; u < p.w; u++) {
        if (p.d[v * p.w + u]) {
          a = Math.min(a, u);
          b = Math.max(b, u + 1);
        }
      }
    }
    return [a, b];
  })());
// The seconds somebody needs to leave the street completely. A gag should last that long, so that nobody vanishes. d is the direction, speed is in dots per second.
const tillOff = (x, d, speed, room = 40) => {
  const [lo, hi] = streetEnds();
  return Math.max(0, d > 0 ? hi + room - x : x - lo + room) / speed;
};
const inTheWay = () => {
  if (DEV && !underway) {
    throw new Error(
      'wayTo, roomFor: nobody knows yet what stands where. Ask once the picture is there: in afoot, or when something begins',
    );
  }
  const {
    solid,
    sheets,
    area: [, y0, , y1],
  } = SCENE.walkable;
  painted ||= sheets().flatMap(([p, up]) =>
    (p.sheet || bake(p), p.feet)
      .filter(([a, y, c]) => c - a > 1 && y + up > y0 && y + up < y1)
      .map(([a, y, c]) => [a, y + up - 1, c, y + up + 1]),
  );
  return [
    ...solid(),
    ...painted,
    ...[...STOOD.values()].filter((o) => o.last - o.since >= PATIENCE).map((o) => o.box),
  ];
};
// The path from one spot to another around all obstacles, as a route (motion.js). more: further obstacles as [x0, y0, x1, y1] on the ground, such as a car that has stopped. wide: the room needed on either side.
// Obstacles are very expensive to cross, but never impossible. Somebody who starts inside a flower bed can therefore leave it by the shortest way.
// out, into: they start or end inside something, such as the back of a truck, which hides them in there. high: the height of its floor, if there is a ramp (rampDown). clear: how far they go straight on after the ramp before they turn.
function wayTo(
  from,
  to,
  { more = [], wide = 6, out = null, into = null, high = 0, clear = 0 } = {},
) {
  const grid = groundGrid(),
    price = prices(grid, [...inTheWay(), ...more], wide),
    cells = cheapest(grid, price, from, to);
  const corners = pulledTight(grid, price, [from, ...cells.slice(1, -1).map(grid.middle), to]);
  const way = route([...(out ? [out] : []), ...corners, ...(into ? [into] : [])]);
  if (out && high) {
    const ahead = Math.sign(from[0] - out[0]) || 1;
    way.ramp = {
      x: from[0] - ahead * clear,
      y: from[1],
      ahead,
      high,
      deep: Math.abs(from[0] - out[0]) + 30,
    };
  }
  return way;
}
// The ground as a grid of cells (STEP), numbered row by row. cell(x, y) is the number of a cell, and middle(i) the spot at its centre.
const groundGrid = () => {
  const {
      area: [x0, y0, x1, y1],
    } = SCENE.walkable,
    [w, h] = STEP,
    cols = Math.ceil((x1 - x0) / w),
    rows = Math.ceil((y1 - y0) / h);
  return {
    cols,
    rows,
    size: cols * rows,
    cell: (x, y) =>
      clamp(((y - y0) / h) | 0, 0, rows - 1) * cols + clamp(((x - x0) / w) | 0, 0, cols - 1),
    middle: (i) => [x0 + ((i % cols) + 0.5) * w, y0 + (((i / cols) | 0) + 0.5) * h],
  };
};
// The cost of a step in every cell: the scene's toll, or BLOCKED inside an obstacle.
const prices = ({ size, cell, middle }, boxes, wide) => {
  const {
      area: [x0, y0, x1, y1],
      toll,
    } = SCENE.walkable,
    [w, h] = STEP,
    price = Float32Array.from({ length: size }, (_, i) => toll(...middle(i)));
  for (const [a, b, c, d] of boxes) {
    for (let y = Math.max(y0, b - 2); y < Math.min(y1, d + 2 + h); y += h) {
      for (let x = Math.max(x0, a - wide); x < Math.min(x1, c + wide + w); x += w) {
        const i = cell(x, y),
          [u, v] = middle(i);
        if (u > a - wide && u < c + wide && v > b - 2 && v < d + 2) price[i] = BLOCKED;
      }
    }
  }
  return price;
};
// The cheapest path through the cells (A*). Cells with a similar distance share a shelf, so no sorting is needed.
const CHEAPEST = 0.6; // No ground may cost less than this. Otherwise the search would no longer find the cheapest path.
function cheapest({ cols, rows, size, cell, middle }, price, from, to) {
  const goal = cell(...to),
    start = cell(...from),
    [gx, gy] = middle(goal),
    [w, h] = STEP;
  const cost = new Float32Array(size).fill(Infinity),
    came = new Int32Array(size).fill(-1),
    done = new Uint8Array(size),
    shelves = [];
  const far = (i) => Math.hypot(middle(i)[0] - gx, middle(i)[1] - gy) * CHEAPEST;
  const shelve = (i) => (shelves[(cost[i] + far(i)) | 0] ||= []).push(i);
  cost[start] = 0;
  shelve(start);
  for (let shelf = 0; shelf < shelves.length && !done[goal]; shelf++) {
    for (const i of shelves[shelf] || []) {
      // The list may grow while it is processed.
      if (done[i]) continue;
      done[i] = 1;
      const cx_ = i % cols,
        cy_ = (i / cols) | 0;
      for (let dy = -1; dy < 2; dy++) {
        for (let dx = -1; dx < 2; dx++) {
          const u = cx_ + dx,
            v = cy_ + dy,
            j = v * cols + u;
          if (u < 0 || v < 0 || u >= cols || v >= rows || done[j]) continue;
          const now = cost[i] + (Math.hypot(dx * w, dy * h) * (price[i] + price[j])) / 2;
          if (now < cost[j]) {
            cost[j] = now;
            came[j] = i;
            shelve(j);
          }
        }
      }
    }
  }
  const cells = [];
  for (let i = goal; i >= 0; i = came[i]) cells.unshift(i);
  return cells;
}
// Straightens the path wherever a straight line costs no more than the steps. Returns the remaining corners.
function pulledTight({ cell }, price, spots) {
  const straight = ([a, b], [c, d]) => {
    const long = Math.hypot(c - a, d - b),
      n = Math.max(1, Math.ceil(long / 3));
    let sum = 0;
    for (let k = 0; k < n; k++)
      sum += price[cell(lerp(a, c, (k + 0.5) / n), lerp(b, d, (k + 0.5) / n))];
    return (sum * long) / n;
  };
  const corners = [spots[0]];
  for (let last = 0, j = 1, steps = 0; j < spots.length; j++) {
    steps += straight(spots[j - 1], spots[j]);
    if (j - last > 1 && straight(spots[last], spots[j]) > steps * 1.01 + 0.5) {
      corners.push(spots[j - 1]);
      last = j - 1;
      steps = straight(spots[last], spots[j]);
    }
  }
  return [...corners, spots[spots.length - 1]];
}
// The position and direction after s dots of a path. home: they are on their way back.
const strides = (way, s, home) => {
  const here = way.at(clamp(s / (way.long || 1))),
    next = way.at(clamp((s + (home ? -4 : 4)) / (way.long || 1))),
    dx = next.x - here.x;
  return {
    x: here.x,
    y: here.y,
    d: Math.abs(dx) > 0.3 ? Math.sign(dx) : here.d * (home ? -1 : 1),
    moving: s > 0 && s < way.long,
    walked: home ? way.long - s : s, // The distance for the legs. It only ever grows, because otherwise people would walk backwards on the way home.
  };
};
// The position at time t of somebody who walks out, stays for a while and returns, or null while they aren't out. sets: when they leave. home: when they turn round, even if they haven't arrived.
// speed, back: the speed in each direction. d: the direction they face at the destination. The result has the field there while they stay.
const thereAndBack = (way, t, { sets, home = Infinity, speed = 44, back = speed, d = 1 }) => {
  const out = (Math.min(t, home) - sets) * speed,
    s = Math.min(out, way.long) - Math.max(0, t - home) * back;
  if (s < 0) return null;
  if (t > home || out < way.long) return { ...strides(way, s, t > home), home: t > home };
  const { x, y } = way.at(1);
  return { x, y, d, moving: false, there: true };
};
// Returns a function for use with play: when('rings') is the number of seconds from now until that step begins. at: the time when the errand begins.
const whenIn = (at, plan) => (doing) => at - clock + plan.when(doing);
// Keeps a vehicle waiting until the errand is over and the person is back inside.
const waitsFor = (stop, plan, at) => leavesAt(stop, at + plan.secs + STEPS_OUT + 0.1);
// The complete sequence: somebody gets out when the vehicle has stopped, runs an errand that was created with fromCar, and gets in again. Then the vehicle drives off. it: the act, which receives the plan. Returns when(doing).
const getsOut = (it, stop, still, plan, more) => {
  const at = still + STEPS_OUT;
  Object.assign(it, { plan, at, stay: plan.secs, ...more });
  waitsFor(stop, plan, at);
  return whenIn(at, plan);
};
// Several steps in a row. Each step is {way, speed, from, to} to walk along a path, with to < from for walking back, or {at: [x, y], secs, d} to stay. Without at, they stay where the last step ended. doing is a name of your choice.
// fromCar: they get out of a car first and into it again at the end (inside). Each takes STEPS_OUT seconds, in addition to the steps.
// now(a) describes the state after a seconds: {x, y, d, moving, walked, s}, plus doing, its progress k and its age since. It returns null after the end. when(doing) is the second when a step begins.
const errand = (steps, fromCar = false) => {
  let secs = 0,
    spot = null;
  const all = steps.map((o) => {
    const { way, speed = 34, from = 0, to = 1 } = o,
      takes = way ? (way.long * Math.abs(to - from)) / speed : o.secs,
      begins = secs;
    secs += takes;
    if (way) {
      const end = way.at(to);
      spot = [end.x, end.y];
    } else spot = o.at || spot;
    return { ...o, at: spot, from, to, takes, begins };
  });
  return {
    secs,
    steps: all,
    when: (doing) => all.find((o) => o.doing === doing).begins,
    now(when) {
      if (fromCar && (when < -STEPS_OUT || when > secs + STEPS_OUT)) return null;
      const a = fromCar ? clamp(when, 0, secs - 0.001) : when,
        o = a < 0 ? null : all.find((o) => a < o.begins + o.takes);
      if (!o) return null;
      const since = a - o.begins,
        k = since / o.takes,
        { way, from, to } = o;
      return {
        doing: o.doing,
        k,
        since,
        ...(way
          ? strides(way, lerp(from, to, k) * way.long, to < from)
          : { x: o.at[0], y: o.at[1], d: o.d || 1, moving: false }),
        s: way ? lerp(from, to, k) * way.long : 0,
        ...(fromCar && { inside: aboard(when, secs) }),
      };
    },
  };
};
const INCLINE = 18; // The length of a ramp.
const rampArt = sheet(INCLINE + 5, 24, 4, 18, (p, high) => {
  for (let u = -4; u < INCLINE; u++) {
    const top = Math.round(-high * (1 - Math.max(0, u) / INCLINE));
    p.box(u, top - 3, u + 1, top + 2, K.GREY, u % 4 ? 5 : 3);
    p.box(u, top + 2, u + 1, top + 4, K.INK, 3);
  }
});
// The ramp of a truck, for use in afoot: rampDown(way, open). open goes from 0 to 1, and x is the foot of the ramp.
const rampDown = (way, open) => {
  if (!way?.ramp || open <= 0) return [];
  const { x, y, ahead, high } = way.ramp;
  return [
    {
      x: x - ahead * INCLINE,
      y: y - 0.6,
      slope: way.ramp,
      then(X, Y) {
        const long = Math.round(INCLINE * open);
        if (ahead > 0) within(X - 4, X + long, () => blit(rampArt(high), X, Y));
        else within(X - long, X + 4, () => blit(rampArt(high), X - 1, Y, -1));
      },
    },
  ];
};
// The height above the ground on a ramp or on the floor of a truck. People in afoot are raised automatically. Call this for things they carry or push.
const heightAt = (x, y) =>
  Math.max(
    0,
    ...outNow.slopes.map((r) => {
      const up = (r.x - x) * r.ahead;
      return Math.abs(y - r.y) < 3 && up < r.deep ? r.high * clamp(up / INCLINE) : 0;
    }),
  );
// The time it takes to get in or out of a car. aboard(a, takes) returns how much of somebody is still inside, from 1 to 0. Above 1 they are invisible.
const STEPS_OUT = 0.9,
  aboard = (a, takes = Infinity) => Math.max(0, -a, a - takes) / STEPS_OUT;
// Adds people: afoot((t) => [{x, y, p, d, name, tall, hop, then}, ...]). Return null for somebody who isn't out. then(X, Y, d, L, [x, y]) draws whatever they hold. Its last argument is the position of the hand, if who is given. docs/reference/people.md lists all fields.
// Everybody is drawn with the layer that matches their row (walkable.floors), so that nearer things cover them.
// today: they belong to the present and dissolve when another world appears (worlds.js).
// pushes: how far something extends in front of them, such as a mower. Walkers stop for it (passers.js).
const PEDESTRIANS = [],
  afoot = (who) => {
    who.file = FILE;
    PEDESTRIANS.push(who);
    return who;
  },
  // The time of a group of people. It pauses while they wait at the kerb (waitsAtKerb). Keep the result of afoot to use it: const COOK = afoot(...), then timeOf(COOK, t).
  timeOf = (who, t = clock) => t - (KERBS.get(who)?.lag || 0);
// who: the description of a person, in place of a drawing (p). Their legs then move automatically.
// walked: the distance so far, as returned by strides and errand. late: a part of a step, so that people don't walk in step with each other.
const onFoot = (o) =>
  !o.who || o.p
    ? o
    : {
        ...o,
        p: pose(
          o.who,
          o.moving ? footing((o.walked || 0) / stride(o.who.h) + (o.late || 0)) : -1,
          person,
        ),
        tall: o.tall ?? o.who.h,
      };
const handOf = (who, X, Y, d) => {
  const [hx, hy] = pose(who, -1, person).hand;
  return [X + d * hx, Y + hy];
};
/* ---------- people who are away from their usual place ----------
   A gag may use somebody who normally stands in a fixed place. It announces this with trips, so that the same person never appears twice.
     trips(() => [{name, from, back}, ...], walk)     who is away, and from when to when. walk: their afoot function, if they wait at the kerb in it
     isAway(name)                                     whether this person is away now
     tripOf(name)                                     the entry that the gag returned for this person
     backBy(name, name, ...)                          the time when the last of them returns, including planned trips */
const TRIPS = [],
  trips = (list, walk) => TRIPS.push({ list, walk });
const tripOf = (name, t = clock) => {
  for (const { list, walk } of TRIPS) {
    const now = walk ? timeOf(walk, t) : t,
      trip = list().find((o) => o.name === name && now >= o.from && now < o.back);
    if (trip) return trip;
  }
  return null;
};
const isAway = (name, t) => !!tripOf(name, t);
const backBy = (...names) =>
  Math.max(
    -99,
    ...TRIPS.flatMap(({ list }) =>
      list()
        .filter((o) => names.includes(o.name))
        .map((o) => o.back),
    ),
  );
// door: their own front door. It opens when they approach it or come out.
// comesOutOf(door): return this shortly before somebody comes out, so that the door is open in time.
const COMES_NEAR = 22,
  opensFor = ({ x, y, door, inside = 0 }) => {
    if (door === undefined || inside >= 1) return;
    const [dx, dy] = doorstep(door);
    if (Math.hypot(x - dx, y - dy) < COMES_NEAR) openUp(door);
  };
const comesOutOf = (door) => {
  const [x, y] = doorstep(door);
  return { x, y, door };
};
let outNow = { t: NaN, all: [], slopes: [] };
// Whether something is being pushed right in front of somebody who walks at x in this row.
// Call this on every frame for something that moves along the pavement or blocks it, from a to b in this row. Everybody behind it stops until it has gone.
let ROLLING = [];
const rollsBy = (a, b, y) => {
  ROLLING = ROLLING.filter((o) => clock - o.t < 0.15 && o.t <= clock);
  ROLLING.push({ a, b, y, t: clock });
};
const pushedAt = (x, y, d, ahead) =>
  ROLLING.some((o) => {
    const gap = d > 0 ? o.a - x : x - o.b;
    return clock - o.t < 0.15 && Math.abs(o.y - y) < 12 && gap > -4 && gap < ahead + 10;
  }) ||
  outNow.all.some((o) => {
    if (!o.pushes || Math.abs(o.y - y) > 7) return false;
    const [a, b] = [o.x, o.x + (o.d || 1) * o.pushes].sort((p, q) => p - q),
      gap = d > 0 ? a - 6 - x : x - b - 6;
    return gap > -6 && gap < ahead;
  });
// For people who walk along a pavement: returns 'wait' or 'hurry' if something is up to `ahead` dots in front of them, otherwise an empty string.
const heeds = (t, x, y, d, ahead) =>
  allStill() ? 'wait' : SCENE.mind(t, x, d, ahead, y) || (pushedAt(x, y, d, ahead) ? 'wait' : '');
// Whether somebody is out for a walk between a and b in this row. People who push something ask this and wait.
const somebodyAt = (a, b, y) =>
  WALKERS.some(
    ({ here }) =>
      here &&
      Math.abs(clock - here.t) < 0.3 &&
      here.a < b &&
      here.b > a &&
      Math.abs(here.y - y) < 6,
  );
// Returns the people of one afoot function at their own time. That time stops while one of them would step in front of a vehicle. Once one of them is on the road, the others keep walking and the traffic waits.
const KERBS = new Map(),
  KERBTIME = 8;
function waitsAtKerb(who, t) {
  if (!KERBS.has(who)) KERBS.set(who, { lag: 0, held: 0, last: [] });
  const o = KERBS.get(who),
    { car } = CROSSING,
    dt = tick(o, t),
    now = (who(t - o.lag) || []).filter(Boolean).map(onFoot);

  if (!now.length) {
    o.lag = o.held = 0;
    o.last = now;
    return now;
  }
  const near = SCENE.road && car && t < car.t + 0.3 ? car : null,
    row = near?.row,
    on = (y) => y > row - 11 && y < row + 4;
  let steps = false,
    out = false;
  const same = o.last.length === now.length; // Without this, nobody could tell who is who.
  if (near) {
    now.forEach((p, i) => {
      if (!p.p || p.inside > 0.3) return;
      const was = o.last[i],
        dy = same && was.name === p.name ? p.y - was.y : 0;
      if (on(p.y)) {
        out = true;
        if (Math.abs(dy) > 0.01) CROSSING.people.push(p.x);
      } else if (dy && Math.sign(row - 3 - p.y) === Math.sign(dy) && on(p.y + Math.sign(dy) * 6)) {
        const far = near.speed * 1.5 * near.d; // Where it will be in a moment.
        if (
          near.speed > 3 &&
          p.x > Math.min(near.a, near.a + far) - 9 &&
          p.x < Math.max(near.b, near.b + far) + 9
        )
          steps = true;
      }
    });
  }
  if (steps && !out && o.held < KERBTIME && same) {
    o.lag += dt;
    o.held += dt;
    return o.last.map((p) => (p.who ? { ...p, p: pose(p.who, -1, person) } : p)); // They stand, so that they don't freeze in the middle of a step.
  }
  o.held = Math.max(0, o.held - dt);
  o.last = now;
  return now;
}
// Called by drawOnto for every layer. Draws the people whose rows belong to it (walkable.floors).
function passBy(layer, t) {
  const { floors } = SCENE.walkable,
    i = floors.findIndex((f) => f.layer === layer);
  if (i < 0) return;
  if (outNow.t !== t) whoIsOut(t);
  const { to, up = 0 } = floors[i],
    from = i ? floors[i - 1].to : -Infinity;
  const here = outNow.all.filter(({ y }) => y >= from && y < to).sort((a, b) => a.y - b.y);
  if (here.length) behindNearer(() => apart(...here.map((o) => () => drawAfoot(o, up, t))));
}
// Once a frame, asks every afoot function where its people are.
function whoIsOut(t) {
  CROSSING.people = [];
  const all = PEDESTRIANS.flatMap((who) =>
    (unlessBroken(who, waitsAtKerb, [who, t]) || []).map((o) => ({ ...o, file: who.file })),
  );
  all.forEach(opensFor);
  outNow = { t, all, slopes: all.filter((o) => o.slope).map((o) => o.slope) };
}
function drawAfoot(o, up, t) {
  // up: how much higher this part of the picture is drawn.
  const { p, d = 1, name, tall = 21, inside = 0 } = o,
    { M, N } = lookingAt(),
    L = lerp(M, N, SCENE.walkable.slide(o.y)),
    X = o.x - L,
    Y = o.y - up + oy;
  if (!onScreen(X, 40) || inside >= 1) return;
  // Somebody getting out of a car, with inside going from 1 to 0. On our side they step out of the door. On the far side they rise from behind the car.
  const { car } = CROSSING,
    beside = car && o.x > car.a - 8 && o.x < car.b + 8; // A car that has pulled in at the kerb stands further up.
  const door = inside > 0 && (o.car ? o.y > o.car.y : beside && o.y > car.row);
  const lift =
      (o.hop || 0) +
      (o.slope || o.carried ? 0 : heightAt(o.x, o.y)) -
      (door ? -3 * smooth(0.3, 0.45, inside) : 14 * inside),
    at = X;
  const all = () =>
    together(() => {
      if (p) place(p, at, Y, d, L, lift);
      if (o.then)
        groundedAt(Y, () => o.then(at, Y - lift, d, L, o.who && handOf(o.who, at, Y - lift, d)));
    });
  const draw = () => playsPart(o.file, name, () => worthSeeing(Y, all));
  if (door) throughCarDoor(o, X, Y, 1 - inside, L, draw);
  else if (o.today) onlyToday(t, draw);
  else draw();
  if (name && !(o.today && elsewhere(t))) zoneAt(name, X, Y - lift, 6, tall, 1);
}
// car: in the list of afoot, the parked car that somebody gets in or out of, as {x, y, w, art, turned, doors}. x is its left end in the world, and y its row on the ground. It isn't needed for the vehicle on the road.
// byTheCar returns the spot next to such a car, u dots behind its front. left: on its left side, where the driver gets in. Cars face left, or right if they are turned.
const byTheCar = ({ x, y, w, turned }, u, left = true) => [
  x + (turned ? w - u : u),
  left === !turned ? y + 4 : y - 14,
];
const carBeside = ({ car, x: at, y: foot }, X, Y) => {
  if (car) return { ...car, x: Math.round(X + car.x - at), y: Y + car.y - foot, body: car.w };
  const { x, y: row, turned, look, c } = ONROAD;
  return { x, y: row, turned, art: look?.art, body: bodyOf(c), doors: c.doors };
};
/* An open car door, cut out of the drawing of the car. A vehicle lists its doors as doors: [[from, to], ...], measured from its front. Without that list, a door is assumed wherever somebody gets out.
   The hinge is at the front. A sliding door is [from, to, 'slides'] and moves towards the back. In both cases, the inside of the car shows behind the door. The door reaches from just below the roof to the sill. */
const SILL = -7,
  DOORTOP = 33; // No door is higher than this, so things on the roof, such as police lights or a surfboard, stay where they are.
const doorOf = (art, [x0, x1]) =>
  once((art.doors_ ||= {}), x0 + ',' + x1, () => {
    const dots = [],
      top = (x) => {
        let y = -DOORTOP;
        while (y < SILL && !art.at(x, y)) y++;
        return y + 2;
      };
    for (let x = x0; x <= x1; x++)
      for (let y = top(x); y <= SILL; y++) if (art.at(x, y)) dots.push([x, y]);
    const high = -Math.min(...dots.map(([, y]) => y)),
      seat = x1 - Math.round((x1 - x0) * 0.35),
      wide = x1 - x0 + 1,
      size = [wide + 2, high + 4, 0, high + 1];
    return {
      panel: drawing(...size, (p) =>
        dots.forEach(([x, y]) => (p.d[(y + p.oy) * p.w + x - x0] = art.at(x, y))),
      ),
      hole: drawing(...size, (p) =>
        dots.forEach(([x, y]) => {
          const back = x >= seat && x < x1 - 1 && y > -high + 5,
            cushion = x >= seat - 5 && y > SILL - 5;
          p.put(x - x0, y, K.INK, y > SILL - 1 ? 4 : back || cushion ? 3 : 1);
        }),
      ),
    };
  });
// u: the progress from 0 to 1. The door opens, they get up inside, step out, and the door closes behind them.
const throughCarDoor = (o, X, Y, u, L, draw) => {
  const { x, y, turned, art, body, doors: listed } = carBeside(o, X, Y);
  if (!art) return draw();
  facing(turned, x, body, () => {
    const at = across(X) - x,
      doors = listed || [[Math.round(at) - 9, Math.round(at) + 9]],
      door = doors.reduce((a, b) =>
        Math.abs(a[0] + a[1] - 2 * at) <= Math.abs(b[0] + b[1] - 2 * at) ? a : b,
      ),
      { panel, hole } = doorOf(readable(art), door),
      stoops = o.p ? Math.max(0, o.p.oy - inked(o.p)[2] + 5 - panel.oy) : 0, // Keeps the head below the roof.
      open = smooth(0, 0.35, u) * (1 - smooth(0.72, 1, u)),
      slides = !!door[2],
      wide = door[1] - door[0],
      k = slides ? 1 : 1 - 0.78 * open,
      free = slides ? x + door[0] : x + door[0] + Math.round(wide * k);
    groundedAt(y + 1, () => {
      if (open > 0.02) {
        blit(hole, x + door[0], y);
        if (u > 0.25 && u < 0.55 && o.p) {
          within(free, x + door[1], () =>
            tucked(
              o.p,
              x + (door[0] * 0.4 + door[1] * 0.6),
              y - 3 + stoops + Math.round(5 * (1 - smooth(0.25, 0.5, u))),
              y + SILL,
            ),
          );
        }
        if (slides) return blit(panel, x + door[0] + Math.round(wide * open), y);
        spun(panel, x + door[0], y + Math.round(open), 0, k, 1 + 0.05 * open);
        fill(free, free + 1, y - panel.oy + 4, y + SILL + 2, ink(K.INK, 2)); // The thickness of the door.
      }
    });
  });
  if (u >= 0.55) draw();
};
