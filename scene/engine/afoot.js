/* ---------- people on foot: how they get somewhere without walking into anything, and when it is their turn to be drawn ---------- */
// The scene says what its ground is like (footing, scene.js). All of it is measured in the world: x along the street, y the row where somebody's feet are
const STEP = [4, 3], BLOCKED = 400;
// is there room for somebody to stand here? Whatever stops for people should stop where they can get to it: parkAt(..., fits), road.js
const roomFor = (x, y, wide = 6) => !inTheWay().some(([a, b, c, d]) => x > a - wide && x < c + wide && y > b - 2 && y < d + 2);
// What is in the way? Nobody has to keep a list. It is whatever the painted sheets show standing on the ground (footing.sheets), and every drawing that hasn't moved for a while: a stand, a parked car, somebody who sells fish.
// solid(): what can't be seen that way, a low hedge that is painted as part of the ground, or a car that the view doesn't reach
const STOOD = new Map(), PATIENCE = 1.2;
let stoodAt = -9, painted = null;
function whoStands(t) { // called once a frame, looks twice a second
  if (t - stoodAt < .5 && t >= stoodAt) return;
  stoodAt = t;
  const { area: [x0, y0, x1, y1], slide, row } = SCENE.walkable, { M, N } = lookingAt();
  for (const { p, left, flip, deep } of DRAWN) {
    const y = Math.round(row(rowOf(deep)));
    if (isFlat(deep) || y < y0 || y > y1) continue;
    const [a, b] = feetOf(p), L = lerp(M, N, slide(y)), x = Math.round(left + L + (flip ? p.w - b : a)), wide = b - a;
    if (wide < 3 || x + wide < x0 || x > x1) continue;
    const key = (x >> 1) + ',' + (y >> 1), was = STOOD.get(key);
    if (was) was.last = t;
    else STOOD.set(key, { box: [x, y - 3, x + wide, y + 1], since: t, last: t });
  }
  for (const [key, { box: [a, , c, y], last }] of STOOD) { // it has gone, if it would be in view and isn't there any more
    const L = lerp(M, N, slide(y));
    if (last < t && a - L > 4 && c - L < W - 4) STOOD.delete(key);
  }
}
// the part of a drawing that touches the ground: its lowest four rows
const feetOf = (p) =>
  p.feet_ ||= (() => {
    const [, , , low] = inked(p);
    let a = p.w, b = 0;
    for (let v = Math.max(0, low - 3); v <= low; v++) {
      for (let u = 0; u < p.w; u++) {
        if (p.d[v * p.w + u]) {
          a = Math.min(a, u);
          b = Math.max(b, u + 1);
        }
      }
    }
    return [a, b];
  })();
// how long it takes somebody to walk off the street, all of it, so that nobody has to vanish: a gag lasts until the last one is gone. d: which way, speed: in dots a second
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
  const { solid, sheets, area: [, y0, , y1] } = SCENE.walkable;
  painted ||= sheets().flatMap(([p, up]) =>
    (p.sheet || bake(p), p.feet).filter(([a, y, c]) => c - a > 1 && y + up > y0 && y + up < y1).map((
      [a, y, c],
    ) => [a, y + up - 1, c, y + up + 1])
  );
  return [...solid(), ...painted, ...[...STOOD.values()].filter((o) => o.last - o.since >= PATIENCE).map((o) => o.box)];
};
// the way from one spot to another, round whatever stands there: a route (motion.js). more: what else is in the way just now, [x0, y0, x1, y1] on the ground: a car that has stopped, say. wide: how much room they need on either side
// Nothing is altogether impossible, only very expensive. So somebody who starts out in the middle of a flower bed still gets out of it, and by the shortest way
// out, into: they come from in there first, or go in there at last, straight through whatever it is: the back of a truck, which hides them until they are out of it. high: how high its floor is, if there is a ramp to walk down (rampDown). clear: how far they go straight on beyond the foot of it, before they turn: until the last of them is off it
function wayTo(from, to, { more = [], wide = 6, out = null, into = null, high = 0, clear = 0 } = {}) {
  const grid = groundGrid(), price = prices(grid, [...inTheWay(), ...more], wide), cells = cheapest(grid, price, from, to);
  const corners = pulledTight(grid, price, [from, ...cells.slice(1, -1).map(grid.middle), to]);
  const way = route([...(out ? [out] : []), ...corners, ...(into ? [into] : [])]);
  if (out && high) {
    const ahead = Math.sign(from[0] - out[0]) || 1;
    way.ramp = { x: from[0] - ahead * clear, y: from[1], ahead, high, deep: Math.abs(from[0] - out[0]) + 30 };
  }
  return way;
}
// the ground as a grid of cells (STEP), numbered row by row: cell(x, y) is the number of one, middle(i) the spot in the middle of it
const groundGrid = () => {
  const { area: [x0, y0, x1, y1] } = SCENE.walkable,
    [w, h] = STEP,
    cols = Math.ceil((x1 - x0) / w),
    rows = Math.ceil((y1 - y0) / h);
  return {
    cols,
    rows,
    size: cols * rows,
    cell: (x, y) => clamp((y - y0) / h | 0, 0, rows - 1) * cols + clamp((x - x0) / w | 0, 0, cols - 1),
    middle: (i) => [x0 + (i % cols + .5) * w, y0 + ((i / cols | 0) + .5) * h],
  };
};
// what a step costs in every cell: what the scene says (toll), and BLOCKED wherever one of the boxes is
const prices = ({ size, cell, middle }, boxes, wide) => {
  const { area: [x0, y0, x1, y1], toll } = SCENE.walkable,
    [w, h] = STEP,
    price = Float32Array.from({ length: size }, (_, i) => toll(...middle(i)));
  for (const [a, b, c, d] of boxes) {
    for (let y = Math.max(y0, b - 2); y < Math.min(y1, d + 2 + h); y += h) {
      for (let x = Math.max(x0, a - wide); x < Math.min(x1, c + wide + w); x += w) {
        const i = cell(x, y), [u, v] = middle(i);
        if (u > a - wide && u < c + wide && v > b - 2 && v < d + 2) price[i] = BLOCKED;
      }
    }
  }
  return price;
};
// the cheapest way, cell by cell (A*). What lies equally far is kept together on a shelf, so nothing has to be sorted
const CHEAPEST = .6; // no ground costs less than this, or it would not be the cheapest way any more that it finds
function cheapest({ cols, rows, size, cell, middle }, price, from, to) {
  const goal = cell(...to), start = cell(...from), [gx, gy] = middle(goal), [w, h] = STEP;
  const cost = new Float32Array(size).fill(Infinity),
    came = new Int32Array(size).fill(-1),
    done = new Uint8Array(size),
    shelves = [];
  const far = (i) => Math.hypot(middle(i)[0] - gx, middle(i)[1] - gy) * CHEAPEST;
  const shelve = (i) => (shelves[cost[i] + far(i) | 0] ||= []).push(i);
  cost[start] = 0;
  shelve(start);
  for (let shelf = 0; shelf < shelves.length && !done[goal]; shelf++) {
    for (const i of shelves[shelf] || []) { // it may still grow while we go through it
      if (done[i]) continue;
      done[i] = 1;
      const cx_ = i % cols, cy_ = i / cols | 0;
      for (let dy = -1; dy < 2; dy++) {
        for (let dx = -1; dx < 2; dx++) {
          const u = cx_ + dx, v = cy_ + dy, j = v * cols + u;
          if (u < 0 || v < 0 || u >= cols || v >= rows || done[j]) continue;
          const now = cost[i] + Math.hypot(dx * w, dy * h) * (price[i] + price[j]) / 2;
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
// and then pulled tight: straight on for as long as that costs no more than the steps did. Gives the corners that are left
function pulledTight({ cell }, price, spots) {
  const straight = ([a, b], [c, d]) => {
    const long = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(long / 3));
    let sum = 0;
    for (let k = 0; k < n; k++) sum += price[cell(lerp(a, c, (k + .5) / n), lerp(b, d, (k + .5) / n))];
    return sum * long / n;
  };
  const corners = [spots[0]];
  for (let last = 0, j = 1, steps = 0; j < spots.length; j++) {
    steps += straight(spots[j - 1], spots[j]);
    if (j - last > 1 && straight(spots[last], spots[j]) > steps * 1.01 + .5) {
      corners.push(spots[j - 1]);
      last = j - 1;
      steps = straight(spots[last], spots[j]);
    }
  }
  return [...corners, spots[spots.length - 1]];
}
// where somebody is after s dots of the way, and which way they face. home: they are on their way back
const strides = (way, s, home) => {
  const here = way.at(clamp(s / (way.long || 1))),
    next = way.at(clamp((s + (home ? -4 : 4)) / (way.long || 1))),
    dx = next.x - here.x;
  return {
    x: here.x,
    y: here.y,
    d: Math.abs(dx) > .3 ? Math.sign(dx) : here.d * (home ? -1 : 1),
    moving: s > 0 && s < way.long,
    walked: home ? way.long - s : s, // for their feet: it only ever grows, or they would walk backwards on the way home
  };
};
// several things in a row. steps: {way, speed, from, to} to walk (part of) a way, with to < from for backwards, or {at: [x, y], secs, d} to stay somewhere; doing: any name for it
// now(a), a seconds in: where they are {x, y, d, moving, walked, s}, what they are doing, how far along that is (k) and for how long already (since), or nothing once it is over. when(doing): when that begins
const errand = (steps) => {
  let secs = 0;
  const all = steps.map((o) => {
    const { way, speed = 34, from = 0, to = 1 } = o, takes = way ? way.long * Math.abs(to - from) / speed : o.secs, begins = secs;
    secs += takes;
    return { ...o, from, to, takes, begins };
  });
  return {
    secs,
    steps: all,
    when: (doing) => all.find((o) => o.doing === doing).begins,
    now(a) {
      const o = a < 0 ? null : all.find((o) => a < o.begins + o.takes);
      if (!o) return null;
      const since = a - o.begins, k = since / o.takes, { way, from, to } = o;
      return {
        doing: o.doing,
        k,
        since,
        ...(way ? strides(way, lerp(from, to, k) * way.long, to < from) : { x: o.at[0], y: o.at[1], d: o.d || 1, moving: false }),
        s: way ? lerp(from, to, k) * way.long : 0,
      };
    },
  };
};
const INCLINE = 18; // how long a ramp is
const rampArt = sheet(INCLINE + 5, 24, 4, 18, (p, high) => {
  for (let u = -4; u < INCLINE; u++) {
    const top = Math.round(-high * (1 - Math.max(0, u) / INCLINE));
    p.box(u, top - 3, u + 1, top + 2, K.GREY, u % 4 ? 5 : 3);
    p.box(u, top + 2, u + 1, top + 4, K.INK, 3);
  }
});
// the ramp out of a truck: afoot((t) => rampDown(way, open)). It slides out as far as it is open, 0 to 1. x is the foot of it
const rampDown = (way, open) => {
  if (!way?.ramp || open <= 0) return [];
  const { x, y, ahead, high } = way.ramp;
  return [{
    x: x - ahead * INCLINE,
    y: y - .6,
    slope: way.ramp,
    then(X, Y) {
      const long = Math.round(INCLINE * open);
      if (ahead > 0) within(X - 4, X + long, () => blit(rampArt(high), X, Y));
      else within(X - long, X + 4, () => blit(rampArt(high), X - 1, Y, -1));
    },
  }];
};
// how high up it is there: on a ramp, or on the floor of the truck behind it. Whoever is afoot gets it by themselves, each for the spot they stand on. For what they carry or push: ask, while it is being drawn
const heightAt = (x, y) =>
  Math.max(
    0,
    ...outNow.slopes.map((r) => {
      const up = (r.x - x) * r.ahead;
      return Math.abs(y - r.y) < 3 && up < r.deep ? r.high * clamp(up / INCLINE) : 0;
    }),
  );
// how long it takes to get in or out of a car. aboard(a, takes): how much of somebody is still in there, 1 to 0, a seconds after they are out, or before they get in again takes seconds later. More than 1: not to be seen
const STEPS_OUT = .5, aboard = (a, takes = Infinity) => Math.max(0, -a, a - takes) / STEPS_OUT;
// everybody who is out and about: afoot((t) => [{x, y, p, d, name, tall, hop, then}, ...]). p: the drawing, d: which way it faces, name and tall: for clicks, then(X, Y, d, L): whatever else there is to draw, once they stand there. inside: 1 while they sit in the car beside them, 0 once they are out (aboard). carried: it isn't on the ground, and finds out for itself how high it is (heightAt)
// Each is drawn together with whatever is just as far away (footing.floors), in front of what is behind them and behind what is in front. Nobody has to think about that any more
// today: they belong to the present, and dissolve along with it when the past comes (eras.js)
// pushes: how far something sticks out in front of them, a mower for instance. Whoever is out for a walk stops for it (passers.js)
const PEDESTRIANS = [],
  afoot = (who) => {
    who.file = FILE;
    PEDESTRIANS.push(who);
    return who;
  },
  // what time it is for them: while they wait at the kerb, theirs stands still (waitsAtKerb). For anything else that has to know how far they have got: const COOK = afoot(...), and then timeOf(COOK, t)
  timeOf = (who, t = clock) => t - (KERBS.get(who)?.lag || 0);
// who: what somebody looks like, instead of a drawing (p). Then they walk if they are moving, and stand if they aren't, and nobody has to think of their legs
// walked: how far they have come, as strides and errand say it. late: part of a step, so that not everybody is in step
const onFoot = (o) =>
  !o.who || o.p ? o : {
    ...o,
    p: pose(o.who, o.moving ? footing((o.walked || 0) / stride(o.who.h) + (o.late || 0)) : -1, person),
    tall: o.tall ?? o.who.h,
  };
// door: the front door that is theirs. It opens as they come near, and when they come out of it
// comesOutOf(door): instead of somebody, for a moment before they come out, so that it is open by then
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
// is something being pushed along right in front of somebody who walks at x, in that row?
// a machine that drives along where people walk, from a to b in the world, in that row (say it again on every frame): whoever it is in front of stops and lets it pass
let ROLLING = [];
const rollsBy = (a, b, y) => {
  ROLLING = ROLLING.filter((o) => clock - o.t < .15 && o.t <= clock);
  ROLLING.push({ a, b, y, t: clock });
};
const pushedAt = (x, y, d, ahead) =>
  ROLLING.some((o) => {
    const gap = d > 0 ? o.a - x : x - o.b;
    return clock - o.t < .15 && Math.abs(o.y - y) < 12 && gap > -4 && gap < ahead + 10;
  }) || outNow.all.some((o) => {
    if (!o.pushes || Math.abs(o.y - y) > 7) return false;
    const [a, b] = [o.x, o.x + (o.d || 1) * o.pushes].sort((p, q) => p - q), gap = d > 0 ? a - 6 - x : x - b - 6;
    return gap > -6 && gap < ahead;
  });
// for everybody who walks along a pavement, at x in that row, facing d: 'wait' or 'hurry', if there is something to look out for up to `ahead` dots in front of them. Nothing else has to be asked
const heeds = (t, x, y, d, ahead) =>
  bowing() ? 'wait' : SCENE.mind(t, x, d, ahead, y) || (pushedAt(x, y, d, ahead) ? 'wait' : '');
// and the other way round: is there anybody out for a walk between a and b, in that row? For whoever pushes it, who waits then
const somebodyAt = (a, b, y) =>
  WALKERS.some(({ here }) => here && Math.abs(clock - here.t) < .3 && here.a < b && here.b > a && Math.abs(here.y - y) < 6);
// everybody from one list (afoot), at their own time: it stands still for them while one of them would step in front of something that is passing. Once one of them is on the road, the rest don't stop any more: then it is up to the traffic to wait
const KERBS = new Map(), KERBTIME = 8;
function waitsAtKerb(who, t) {
  if (!KERBS.has(who)) KERBS.set(who, { lag: 0, held: 0, last: [] });
  const o = KERBS.get(who), { car } = CROSSING, dt = tick(o, t), now = (who(t - o.lag) || []).map(onFoot);

  if (!now.length) {
    o.lag = o.held = 0;
    o.last = now;
    return now;
  }
  const near = SCENE.road && car && t < car.t + .3 ? car : null, row = near?.row, on = (y) => y > row - 11 && y < row + 4;
  let steps = false, out = false;
  const same = o.last.length === now.length; // or nobody knows who is who
  if (near) {
    now.forEach((p, i) => {
      if (!p.p || p.inside > .3) return;
      const was = o.last[i], dy = same && was.name === p.name ? p.y - was.y : 0;
      if (on(p.y)) {
        out = true;
        if (Math.abs(dy) > .01) CROSSING.people.push(p.x);
      } else if (dy && Math.sign(row - 3 - p.y) === Math.sign(dy) && on(p.y + Math.sign(dy) * 6)) {
        const far = near.speed * 1.5 * near.d; // where it will be a moment from now
        if (near.speed > 3 && p.x > Math.min(near.a, near.a + far) - 9 && p.x < Math.max(near.b, near.b + far) + 9) steps = true;
      }
    });
  }
  if (steps && !out && o.held < KERBTIME && same) {
    o.lag += dt;
    o.held += dt;
    return o.last.map((p) => p.who ? { ...p, p: pose(p.who, -1, person) } : p); // and they stand, instead of stopping in mid-step
  }
  o.held = Math.max(0, o.held - dt);
  o.last = now;
  return now;
}
// called by drawOnto, for every layer of the picture: whoever is on foot in the rows that belong to it (walkable.floors)
function passBy(layer, t) {
  const { floors } = SCENE.walkable, i = floors.findIndex((f) => f.layer === layer);
  if (i < 0) return;
  if (outNow.t !== t) whoIsOut(t);
  const { to, up = 0 } = floors[i], from = i ? floors[i - 1].to : -Infinity;
  const here = outNow.all.filter(({ y }) => y >= from && y < to).sort((a, b) => a.y - b.y);
  if (here.length) behindNearer(() => apart(...here.map((o) => () => drawAfoot(o, up, t))));
}
// once a frame: asks every list where its people are
function whoIsOut(t) {
  CROSSING.people = [];
  const all = PEDESTRIANS.flatMap((who) =>
    (unlessBroken(who, waitsAtKerb, [who, t]) || []).map((o) => ({ ...o, file: who.file }))
  );
  all.forEach(opensFor);
  outNow = { t, all, slopes: all.filter((o) => o.slope).map((o) => o.slope) };
}
function drawAfoot(o, up, t) { // up: how much higher that part of the picture is drawn
  const { p, d = 1, name, tall = 21, inside = 0 } = o,
    { M, N } = lookingAt(),
    L = lerp(M, N, SCENE.walkable.slide(o.y)),
    X = o.x - L,
    Y = o.y - up + oy;
  if (!onScreen(X, 40) || inside >= 1) return;
  // somebody who gets out of a car (inside: 1 to 0). On our side of it we see them step out of the door. On the other they rise from behind it
  const door = inside > 0 && SCENE.road && o.y > SCENE.walkable.row(SCENE.road.y + oy);
  const lift = (o.hop || 0) + (o.slope || o.carried ? 0 : heightAt(o.x, o.y)) - (door ? 0 : 14 * inside),
    at = X - (door ? 13 * inside : 0);
  const all = () =>
    together(() => {
      if (p) place(p, at, Y, d, L, lift);
      if (o.then) groundedAt(Y, () => o.then(at, Y - lift, d, L));
    });
  const draw = () => playsPart(o.file, name, () => worthSeeing(Y, all));
  if (door) throughCarDoor(X, Y, inside, draw);
  else if (o.today) ages(t, draw);
  else draw();
  if (name) zoneAt(name, X, Y - lift, 6, tall, 1);
}
// the door swings open and shut again, and whoever comes out of it can only be seen in the opening
const throughCarDoor = (X, Y, inside, draw) => {
  const wide = Math.round(13 * Math.min(1, 4 * inside, 4 - 4 * inside));
  fill(X - 6, X - 6 + wide, Y - 22, Y - 8, ink(K.INK, 1));
  within(X - 6, X + 8, draw);
  fill(X - 6 + wide, X - 4 + wide, Y - 23, Y - 6, ink(K.GREY, 3));
};
