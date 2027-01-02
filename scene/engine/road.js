/* ---------- the road: what cars look like by day and by night, which vehicle comes next, how to send for one, and where they stop ---------- */
// Draws any vehicle: its clickable area, its shadow, the vehicle and its tail lights. tail: the position of the light, if it can't be found in the drawing.
const HEADLIGHT = [1, 0.88, 0.6];
// Headlights are only on in the dark. By day, and on parked cars, they look like plain glass.
const parkedInks = (inks = LUT) =>
  inks.map((c, i) => {
    const m = madeOf(i),
      s = shadeIn(i);
    return m === LAMP
      ? LUT[dye(SLATE, Math.max(0, s - 1))]
      : m === K.GLOW
        ? inks[dye(K.SNOW, 5)]
        : c;
  });
let DAYLAMPS = null;
const lampless = () => (DAYLAMPS ||= parkedInks(DAY.paints)),
  layCar = (art, x, y, d = 1) =>
    cast(art, x, y, d, NIGHT.lamps > 0.1 || clock - party < 14 || NIGHT.warp ? LUT : lampless());
// The light in front of a car: a long cone on the road, haze, and the lamp itself. It grows while the car is still outside the picture, so that it doesn't appear suddenly at the edge.
// clear: the distance to the car in front. The haze fades out there.
const headlamps = (x, y, [u, v] = [0, -8], clear = Infinity) => {
  const n = NIGHT.lamps * smooth(0, 75, mirror ? mirror - x + 85 : W + 85 - x);
  if (!n) return;
  const X = x + u,
    Y = y + v,
    far = Math.min(130, clear - 1);
  torch(X, Y, 215, HEADLIGHT, 1.25 * n, y + 1);
  if (far > 8)
    beam(
      X,
      Y,
      far,
      1.6 + far * SPREADS,
      BEAM,
      (4 + (3.5 * far) / 130) * n,
      (y + 1 - Y) * far * SINKS,
    );
  const wide = Math.max(5, Math.min(9, clear + 2));
  sheen(X - wide * 0.25, Y, wide, wide * 0.85, BEAM, 9 * n); // The light starts slightly ahead of the lamp, so that it doesn't fall on the car itself.
  sheen(X - 1, Y, 4, 4, BEAM, 7 * n);
};
// Water from the wheels: a little on a wet street, more in puddles, and a whole sheet in a flood. The box begins at the wheel, and the water flies backwards. K: the time, the amount, and the number of the wheel.
const SPRAY = brush(`
  float s = 0.; vec2 here = vec2(AT.x - 3, BIG.y - 1 - AT.y); int w_ = int(K.z);
  for (int i = 0; i < 26; i++) {
    float r = cell(i, 71 + w_), q = fract(K.x * (1.5 + r) + cell(i, 72 + w_)), far = (5. + cell(i, 73) * 16.) * (.5 + K.y * .6), high = (2.5 + r * 9.) * K.y; if (cell(i, 75 + w_) > .3 + K.y * .6) continue;
    vec2 o = floor(vec2(q * far, 4. * high * q * (1. - q * .9))), off = here - o; float wide = q < .5 && K.y > .5 ? 1. : 0.; if (off.x >= 0. && off.x <= wide && off.y >= 0. && off.y <= wide) s = max(s, 1. - q * .5);
  }
  // in deep water it is a whole sheet, thick at the wheel and torn to drops further back
  float u = here.x / (7. + 15. * K.y), top = K.y * 10. * sqrt(max(0., u)) * (1. - u * .7) * (.8 + .25 * sin(K.x * 7. - here.x * .35 + K.z) + .2 * sin(K.x * 11. - here.x * .9)); if (K.y > .9 && u > 0. && u < 1. && here.y < top && (cell(int(here.x - K.x * 46.) >> 1, int(here.y) + w_) * .6 + cell(int(here.x - K.x * 62.), int(here.y) * 3 + w_) * .4) > .16 + u * .62 - (1. - here.y / top) * .16) s = max(s, .62 + .3 * here.y / top);
  if (s <= 0.) discard; solid(mix(C2, C, s), 0);`);
// Where a vehicle touches the ground: the middle of each tyre, found in the drawing.
const wheelsOf = (art) =>
  once(art, 'wheels_', () => {
    const { w, d, ox } = art,
      row = inked(art)[3] - 1,
      at = [];
    for (let x = 0, from = -1; x <= w; x++) {
      const on = x < w && d[row * w + x];
      if (on && from < 0) from = x;
      if (!on && from >= 0) {
        if (x - from > 2 && x - from < 16) at.push((from + x) / 2 - ox);
        from = -1;
      }
    }
    return at;
  });
const trafficSpeed = () => clamp((roadTime(clock) - roadTime(clock - 0.1)) / 0.1) * CROSSING.go; // The current speed of the traffic, from 0 to 1. Vehicles may be braking or standing.
function splashes(art, x, y, L) {
  const { wet, flood } = WEATHER;
  if (wet < 0.15) return;
  const fast = trafficSpeed();
  if (fast < 0.1) return;
  wheelsOf(art).forEach((u, i) => {
    const X = x + u,
      much = fast * (0.28 * wet + 0.62 * puddleAt((mirror ? mirror - X : X) + L, y) + 1.15 * flood),
      wide = Math.ceil(16 + much * 20),
      tall = Math.ceil(5 + much * 12);
    SPRAY(X - 1, y + 1 - tall, wide, tall, {
      c: muddy(ink(WATER, 7), 6),
      c2: muddy(ink(WATER, 3), 3),
      k: [clock % 512, much, i * 5, 0],
    });
  });
}
// The colour of water, mixed with the dirt that is on the street.
const muddy = (c, q) =>
  madeLike(c, blend(c, ink(SLUDGE, q), Math.round(14 * WEATHER.murk * WEATHER.flood)));
let REARS = []; // The ends of all cars in the same row that have been drawn so far.
const driveBy = (name, tall, tail) => (art, x, y, bump, L) => {
    const top = y - Math.max(tall, art.oy - inked(art)[2]);
    zone(name, x, top, x + art.w - 12, y);
    if (ONROAD.drawing)
      Object.assign(ONROAD, { parts: ONROAD.parts + 1, look: { name, top: y - top, art } });
    throwShade(art, x, y - 2, 1, L);
    inBeat(x, () => {
      layCar(art, x, y + bump);
      tailLights(x, y + bump, tail || tailOf(art));
      headlamps(
        x,
        y + bump,
        headOf(art),
        x - Math.max(-Infinity, ...REARS.filter((rear) => rear < x + 8)),
      );
      REARS.push(x + art.w - 12);
      splashes(art, x, y, L);
    });
  },
  // Most vehicles are a single drawing: {name, tall, tail, art}, as in driveBy. more(x, y, bump, L) draws anything that moves or shines.
  plainly = (c, x, y, bump, L) => {
    driveBy(c.name, c.tall, c.tail)(c.art, x, y, bump, L);
    c.more?.(x, y, bump, L);
  },
  neighbour = (...how) => driveBy(SCENE.commuter, 22)(...how);
// Ordinary cars, which come between the interesting vehicles.
const ORDINARY = [],
  // Some ordinary cars for a queue, chosen at random.
  someCars = (n) => shuffled([...ORDINARY]).slice(0, n),
  ordinary = (...arts) => {
    ORDINARY.push(...arts);
  },
  everyday = (art) => ({
    wait: 9.8,
    speed: 88,
    art,
    draw(x, y, bump, L) {
      neighbour(art, x, y, bump, L);
    },
  });
// The left and right end of the street that visitors can see by looking around. Vehicles only appear and disappear outside it. lead: the part of a vehicle in front of its x. long: the part behind it.
const streetEnds = () => [
    Math.min(reach[0], Math.round(home - W / 2)),
    Math.max(reach[1], Math.round(home + W / 2)),
  ],
  startOf = (c) => SCENE.road.from + (c.lead || 0),
  hasLeft = (c, x) => x < streetEnds()[0] - (c.long || 120) - 30,
  // Converts a position for a vehicle that comes from the left. Everything is calculated as if it came from the right and then mirrored.
  fromLeft = (c, x) => streetEnds()[0] + streetEnds()[1] - bodyOf(c) - x;
// A vehicle that was sent for only has to be well outside the picture before the next one comes. Nobody should wait for something they can't see. at: the position as if it came from the right.
const wellPast = ({ c, turned }, at, L) => {
  const room = 110;
  return turned
    ? fromLeft(c, at) - (c.long || 0) > L + W + room
    : at + Math.max(c.long || 0, bodyOf(c)) < L - room;
};
// How long a vehicle stays on the road: at least until its end has left the street.
const staysFor = (c) =>
  c.stays || Math.max(c.wait, (startOf(c) - streetEnds()[0] + (c.long || 120) + 30) / c.speed);
// Chooses the next vehicle: the next one that was sent for, or a random one (freshPick). Two ordinary cars never follow each other.
// turned: it drives from left to right and is drawn mirrored (facing, draw.js). shown: how much of it is in the picture. x, y: the left end and the row of the wheels, on the screen.
// file: the gag that it was clicked into. trip: a number for this drive. look: what was drawn of it last. parts: the number of vehicles it consists of (turnRound).
const ONROAD = {
    c: null,
    since: 0,
    trip: 0,
    stay: 0,
    plain: true,
    turned: false,
    shown: 0,
    x: 0,
    y: 0,
    look: null,
    parts: 0,
    drawing: false,
    file: '',
  },
  bodyOf = (c) => c.body ?? (c.art ? c.art.w - 10 : 80);
// The position of something u dots behind the front of the current vehicle, measured from its left end.
const fromNose = (u) => (ONROAD.turned ? bodyOf(ONROAD.c) - u : u);
const nextUp = (since) => {
  GUEST.now = GUEST.next.shift() || null;
  if (!GUEST.now)
    ONROAD.plain = ORDINARY.length && (!DRIVERS.length || (!ONROAD.plain && Math.random() < 0.25));
  const c =
    GUEST.now?.c ||
    (ONROAD.plain ? everyday(freshPick(ORDINARY)) : freshPick(DRIVERS, (d) => d.often ?? 1));
  Object.assign(ONROAD, {
    c,
    since,
    trip: since,
    look: null,
    file: '',
    stay: staysFor(c),
    turned: GUEST.now ? GUEST.now.turned : eitherWay(c),
  });
};
// The position of a headlight: the lamp at the very front of the drawing.
const headOf = (art) =>
  once(art, 'head_', () => {
    const { w, d, ox, oy } = art,
      dots = [];
    let front = w;
    for (let i = 0; i < d.length; i++)
      if (d[i] && ((i / w) | 0) < oy - 4) front = Math.min(front, i % w);
    for (let i = 0; i < d.length; i++) {
      if (
        d[i] &&
        [LAMP, K.GLOW].includes(madeOf(d[i])) &&
        i % w < front + 9 &&
        ((i / w) | 0) > oy - 26
      ) {
        dots.push([i % w, (i / w) | 0]);
      }
    }
    return dots.length
      ? [
          Math.min(...dots.map(([x]) => x)) - ox,
          Math.round(dots.reduce((a, [, y]) => a + y, 0) / dots.length) - oy,
        ]
      : [0, -8];
  });
// The position of a tail light: the red part at the very back of the drawing.
const tailOf = (art) =>
  once(art, 'tail_', () => {
    const { w, h, d, ox, oy } = art;
    let back = 0,
      n = 0,
      sum = 0;
    for (let i = 0; i < d.length; i++)
      if (d[i] && i % w > back && ((i / w) | 0) < oy - 6) back = i % w;
    for (let i = 0; i < d.length; i++) {
      if (d[i] && madeOf(d[i]) === TAIL && i % w > back - 5) {
        n++;
        sum += (i / w) | 0;
      }
    }
    return [back - ox - 1, n ? Math.round(sum / n) - oy : -11];
  });
const BRAKES = pack([255, 58, 44]);
function tailLights(x, y, [u, v]) {
  // They are on while it drives and brighter while it stands.
  const n = NIGHT.lamps;
  const a = clock - road.stop.at,
    brake = a >= 0 ? during(a, road.stop.stay, 0.2, 0.3) : 0,
    on = 0.55 + 0.45 * brake,
    X = x + u,
    Y = y + v;
  fill(X - 1, X + 1, Y - 1, Y + 2, BRAKES, 12 + 4 * brake);
  if (n) light(X + 5, y - 4, 26, [1, 0.16, 0.12], 2.2 * n * on, y + 2); // It has no beam. It glows in all directions, mostly visible on the road behind.
  if (brake > 0.5) put(X, Y, pack([255, 190, 170]));
  halo(X + 1, Y, 9 + 5 * n, 7 + 3 * n, BRAKES, (3 + 5 * n) * on);
}
// Sends for a vehicle. It comes next, or immediately if the road is empty. arrives(): runs as soon as it is in the picture. where: the zones it occupies until it has gone.
// This belongs to a single drive. The same vehicle can also pass by chance, and then it doesn't count as sent for.
// sentFor(c): on its way or already there. stillToCome(c): on its way and not visible yet.
// isGuest(c): on the road because it was sent for. sendAway(c): it doesn't have to come any more, unless it is already on the road.
const GUEST = { next: [], now: null },
  eitherWay = (c) => !c.oneWay && Math.random() < 0.5,
  summon = (c, arrives = null, where = onRoad(), turned = eitherWay(c)) => {
    GUEST.next.push({ c, where, arrives, turned, file: actFile() });
  },
  isGuest = (c) => GUEST.now?.c === c,
  inTheQueue = (c) => GUEST.next.some((o) => o.c === c),
  sentFor = (c) => inTheQueue(c) || isGuest(c),
  stillToCome = (c) => inTheQueue(c) || (isGuest(c) && !!GUEST.now.arrives),
  sendAway = (c) => {
    GUEST.next = GUEST.next.filter((o) => o.c !== c);
  };
// Something can occupy the whole road, such as a parade. It is sent for like a vehicle, but there is nothing to draw. It waits for the last car to leave (arrives), and no traffic comes while it lasts. close(...) takes the duration, and otherwise the same as summon.
const closure = () => ({
    wait: 0,
    speed: 0,
    stays: 0,
    everywhere: true,
    draw() {},
    get lead() {
      return home - SCENE.road.from;
    },
  }),
  // secs: the duration, or an act. With an act, the road is free again when the act is over.
  close = (c, secs, begins, where) => {
    Object.assign(c, {
      stays: secs.stay === undefined ? secs : Infinity,
      act: secs.stay === undefined ? null : secs,
    });
    summon(c, begins, where, false);
  },
  // Whether something is driving on the road at the moment.
  busyRoad = () =>
    !!ONROAD.c &&
    !ONROAD.c.everywhere &&
    ONROAD.shown > -20 &&
    ONROAD.shown < W + bodyOf(ONROAD.c) + 20;
// Whether a vehicle that was sent for has left the picture completely. The street continues outside the picture, but nobody has to wait for that.
const hasPassed = () =>
  !!GUEST.now &&
  !GUEST.now.c.everywhere &&
  ONROAD.shown > W + Math.max(GUEST.now.c.long || 0, bodyOf(GUEST.now.c) + 12);
// Draws an ordinary car at any position.
const onTheRoad = (name, art, x, y, bump, L) => {
  if (!onScreen(across(x), 110, 110)) return;
  driveBy(name, 22)(art, x, y, bump, L);
};
// The distance it still rolls after it begins to brake.
const brakingWay = (speed) => (speed * BRAKE) / 2;
// The ground that a vehicle covers when its left end is at `at`. Pass it to wayTo({more}). aside: how many rows further up it stands at the kerb.
const groundOf = (at, long, aside = 0) => {
  const foot = SCENE.walkable.row(SCENE.road.y + oy) - aside;
  return [at, foot - 9, at + long, foot + 1];
};
// Positions on the street are always in the world. inView(40) converts a position 40 dots from the left edge of the picture.
const inView = (u) => u + lookingAt().M;
// Lets the vehicle stop at this position. It continues driving until it gets there. Returns the seconds until then, or null if another vehicle is standing there.
const pullUp = (stop, spot, gap = null) => {
  // gap: the gap at the kerb that it uses (kerbSpot).
  if (!hail(stop)) return null;
  const {
      x,
      c: { speed },
    } = ONROAD,
    far = spot - inView(x),
    wait = Math.max(0, (ONROAD.turned ? far : -far) - brakingWay(speed)) / speed;
  stop.at += wait;
  if (gap) Object.assign(stop, { aside: gap.up, by: gap.by, backs: gap.by && 0.4 + gap.by / 24 });
  return wait;
};
// Whether the vehicle can still stop there in full view.
const reachable = (at) => {
  const { c, x } = ONROAD,
    slows = brakingWay(c.speed),
    { M } = lookingAt(),
    long = bodyOf(c);
  return (
    at - M >= 4 &&
    at - M <= W - long - 4 &&
    (ONROAD.turned ? at - M >= x + slows : at - M <= x - slows)
  );
};
// The nearest gap at the kerb that the vehicle can still reach, if it uses gaps at all (pullsIn). want: a position in the world. Returns {at, up, by}: the position, how many rows further up that is, and the distance to back in.
// by: if it is slightly too late, by at most BACKS dots, the vehicle stops past the gap and backs in by this distance.
const BACKS = 50;
const kerbSpot = (want, fits = () => true, gaps = null) => {
  const { turned, c, x } = ONROAD,
    { kerb, y, nearer = 0 } = SCENE.road;
  if (!kerb || !c.pullsIn) return null;
  const { M } = lookingAt(),
    slows = brakingWay(c.speed),
    up = y + (turned ? nearer : 0) - kerb.y,
    long = bodyOf(c);
  const first = x + M + (turned ? slows : -slows), // The first position where it could stand still.
    far = ({ at, by }) => Math.abs(at - want) + (by ? 30 : 0);
  return (
    (gaps || kerb.gaps(long))
      .flatMap(([a, b]) => [
        ...[want, first].map((at) => Math.round(clamp(at, a, b))),
        ...Array.from(
          { length: Math.max(0, Math.floor((b - a) / 4)) },
          (_, i) => Math.round(a) + i * 4,
        ), // All positions along the gap are tried, because a hydrant may block the door at some of them.
      ])
      .map((at) => ({ at, up, by: Math.max(0, turned ? first - at : at - first) }))
      .filter(
        ({ at, by }) =>
          by <= BACKS &&
          at - M >= 4 &&
          at - M <= W - long - 4 &&
          Math.abs(at - want) <= c.pullsIn &&
          fits(at, up),
      )
      .sort((p, q) => far(p) - far(q))[0] || null
  );
};
// Chooses a position near the desired one where the vehicle is clearly visible (openest, inview.js). fits(at, aside): whether a position is acceptable.
// A vehicle with pullsIn uses a gap at the kerb if one is close enough. Its value is the extra distance it would drive. The scene lists the gaps in road.kerb. aside: how many rows further up it then stands.
// Returns {at, wait, still, aside, box}. box: the ground it covers, for wayTo. gaps: other gaps than the usual ones as [[from, to], ...], for example where parking isn't allowed.
const parkAt = (stop, want, fits = () => true, gaps = null) => {
  const { turned, c, x } = ONROAD,
    slows = brakingWay(c.speed),
    { M } = lookingAt(),
    long = bodyOf(c);
  const gap = kerbSpot(want, fits, gaps);
  const spots = [];
  for (let u = 4; u <= W - long - 4; u += 4)
    if (reachable(u + M) && fits(u + M, 0)) spots.push(u + M);
  const spot = gap?.at ?? openest(spots, want, long) ?? want;
  const at = gap?.at ?? (turned ? Math.max(x + M + slows, spot) : Math.min(x + M - slows, spot)),
    aside = gap?.up || 0,
    wait = pullUp(stop, spot, gap);
  if (wait === null) return null;
  return {
    at,
    wait,
    still: clock + wait + BRAKE + stop.backs,
    aside,
    box: groundOf(at, long, aside),
  };
};
// The open door at the back of a truck. x: the end of the truck. tall: the height of the door. open: 0 to 1. Use it together with rampDown (afoot.js).
const tailDoor = (x, y, tall, open) => {
  if (open > 0) fill(x, x + Math.ceil(3 * open), y - tall, y - 9, ink(SLATE, 3));
};
// How many rows up towards the kerb a stopped vehicle is at the moment. It moves in while braking and out again when it starts.
const pulledIn = (t) => {
  const { at, stay, aside = 0, backs } = road.stop,
    a = t - at;
  const into = backs
    ? smooth(BRAKE + 0.4 + (backs - 0.4) * 0.25, BRAKE + backs - 0.1, a)
    : smooth(0.1, BRAKE, a);
  return aside ? aside * into * (1 - smooth(stay - BRAKE, stay - 0.1, a)) : 0;
};
// Backs slowly into a gap. The clock of the road stands still meanwhile, so it is moved back along with the vehicle.
const backingIn = (t) => {
  const s = road.stop,
    on = ONROAD;
  if (!s.by || s.done === 1 || t < s.at + BRAKE) return;
  const k = smooth(0, 1, clamp((t - s.at - BRAKE - 0.4) / (s.backs - 0.4)));
  on.since += ((k - s.done) * s.by) / on.c.speed;
  s.done = k;
  const { car } = CROSSING;
  if (car) rollsBy(car.a, car.b, car.row); // People on foot wait for it.
};
/* Turning round. The vehicle drives out of the picture and comes back from there, so nobody sees it turn.
     turnRound(then)        starts this, and calls then() when half of the vehicle is visible again. Returns false if the vehicle is standing there for something else
     tooFarAlong()          whether the vehicle is so close to the edge of the picture that it can't stop in full view any more. A gag then turns it round before it begins (gags.js), unless the gag has the option walks */
const UTURN = { then: null, due: false, trip: -1 };
const turnRound = (then = null) => {
  if (UTURN.due) return true;
  if (clock < road.stop.at + road.stop.stay) return false;
  Object.assign(UTURN, { then, due: true, trip: ONROAD.trip });
  return true;
};
const tooFarAlong = () => {
  const { c, parts, turned } = ONROAD,
    { car } = CROSSING;
  if (!c?.speed || c.everywhere || c.oneWay || parts !== 1 || !car || clock - car.t > 0.3)
    return false;
  const x = car.a - lookingAt().M,
    slows = brakingWay(c.speed);
  return turned ? x + slows > W - bodyOf(c) - 4 : x - slows < 4;
};
// People and traffic watch out for each other. A path is planned before anybody knows what will drive by. People therefore wait at the kerb while something passes (waitsAtKerb, afoot.js), and vehicles brake for anybody who is already on the road.
// car: the vehicle on the last frame, from a to b in the world, with its direction, speed, row and time. people: where somebody is crossing. go: the current share of its speed. stands: the seconds it has been held up.
const CROSSING = { car: null, people: [], go: 1, stands: 0 },
  PATIENT = 10;
function brakes(t) {
  const o = CROSSING,
    { car } = o,
    dt = tick(o, t);

  const inFront =
    car &&
    t < car.t + 0.3 &&
    o.people.some((x) => {
      const gap = (x - (car.d > 0 ? car.b : car.a)) * car.d;
      return gap > -6 && gap < 16 + car.full * 0.42;
    });
  const waits = inFront && o.stands < PATIENT && t >= road.stop.at; // A vehicle that is about to stop already knows its position and time.
  o.stands = inFront ? o.stands + dt : Math.max(0, o.stands - dt);
  o.go = clamp(o.go + (waits ? -dt / 0.55 : dt / 0.8));
  road.lost += Math.max(0, roadTime(t) - roadTime(t - dt)) * (1 - o.go); // Only time that would have passed is added, so a standing vehicle doesn't move backwards.
}
// Decides whether the next vehicle should come. now: the time on the clock of the road.
function whoIsNext(now, t, L) {
  const on = ONROAD;
  if (!on.c) nextUp(now - 4.55); // The first vehicle is already there when the page opens.
  if (UTURN.trip !== on.trip) Object.assign(UTURN, { then: null, due: false });
  backingIn(t);
  while (!UTURN.due && now - on.since >= on.stay) nextUp(on.since + on.stay);
  if (GUEST.now?.c.act && !GUEST.now.arrives && !isOn(GUEST.now.c.act)) nextUp(now);
  const at = startOf(on.c) - (now - on.since) * on.c.speed; // In the world, because it still exists when nobody can see it.
  if (
    GUEST.next.length &&
    !GUEST.now &&
    !UTURN.due &&
    (at > streetEnds()[1] + 60 || hasLeft(on.c, at) || wellPast(on, at, L))
  ) {
    nextUp(now);
  }
}
// The current position in the world, rounded to 1/64 of a dot. Small errors in the time would otherwise make a standing vehicle jump back and forth.
const drivenTo = (now) => {
  const { c, since, turned } = ONROAD,
    at = Math.round((startOf(c) - (now - since) * c.speed) * 64) / 64;
  return turned ? fromLeft(c, at) : at;
};
// Turns the vehicle round outside the picture, far enough away that it can still stop at the edge.
function comesBack(now, L) {
  const on = ONROAD,
    { c } = on,
    at = drivenTo(now),
    out = Math.max(24, brakingWay(c.speed)) + 8;
  if (on.turned ? at - L <= W + out : at - L + bodyOf(c) >= -out) return;
  UTURN.due = false;
  on.turned = !on.turned;
  on.since = now - (startOf(c) - (on.turned ? fromLeft(c, at) : at)) / c.speed;
  on.stay = staysFor(c);
}
function passing(t, L) {
  if (!SCENE.road || (!DRIVERS.length && !ORDINARY.length)) return;
  brakes(t);
  const now = roadTime(t),
    on = ONROAD;
  whoIsNext(now, t, L);
  if (UTURN.due) comesBack(now, L);
  const { c, turned } = on,
    body = bodyOf(c),
    x = drivenTo(now) - L,
    y = SCENE.road.y + oy + (turned ? SCENE.road.nearer || 0 : 0) - Math.round(pulledIn(t));
  on.shown = turned ? x + body : W - x;
  Object.assign(on, { x, y });
  CROSSING.car = {
    a: x + L,
    b: x + L + body,
    d: turned ? 1 : -1,
    full: c.speed || 0,
    speed: (c.speed || 0) * trafficSpeed(),
    row: SCENE.walkable.row(y),
    t,
  };
  if (c.everywhere || (on.shown >= -90 && on.shown <= W + (c.long || 120))) drivesBy(t, L);
}
// The vehicle is in the picture. First runs whatever should happen on its arrival, and then draws it.
function drivesBy(t, L) {
  const on = ONROAD,
    { c, x, y, turned } = on,
    body = bodyOf(c),
    bump = Math.sin(t * 11) > 0.8 ? 1 : 0,
    guest = GUEST.now;
  acting(
    guest ? guest.where : ROAD,
    () => {
      if (guest?.arrives && (c.everywhere || on.shown > 40)) {
        const { arrives } = guest;
        guest.arrives = null;
        arrives();
      }
      // groundedAt gives everything mounted on the vehicle the same depth, so the light treats it as one object.
      onlyToday(t, () =>
        facing(turned, x, body, () =>
          inBeat(x, () =>
            groundedAt(y, () => {
              REARS = [];
              Object.assign(on, { parts: 0, drawing: true });
              worthSeeing(
                y,
                () => (c.draw ? c.draw(x, y, bump, L) : plainly(c, x, y, bump, L)),
                true,
              );
              on.drawing = false;
            }),
          ),
        ),
      ); // With everywhere, the vehicle controls its own movement. Anything said on the way counts as said on the road.
    },
    guest ? guest.file : on.file,
  );
  // It has returned and has been drawn, so the next step knows its position.
  if (UTURN.then && !UTURN.due && on.shown >= Math.min(body, W) / 2) {
    const { then } = UTURN;
    UTURN.then = null;
    then();
  }
}
// Registers a vehicle that drives by now and then. docs/reference/vehicles.md lists its fields: wait, speed, draw or art, doors, long, body, often and oneWay.
const DRIVERS = [],
  drives = (vehicle) => {
    DRIVERS.push(vehicle);
  };
