/* ---------- the road: what a car looks like by day and by night, who drives by, who gets sent for, and where they stop ---------- */
// everything on the road is drawn by this: where to click it, its shadow, the thing itself, and its tail lights. tail: where the light is, if it can't be found on the drawing
const HEADLIGHT = [1, .88, .6];
const parkedInks = (inks = LUT) => {
  const out = inks.slice();
  for (let s = 0; s < 8; s++) out[dye(LAMP, s)] = LUT[dye(SLATE, Math.max(0, s - 1))];
  return out;
};
// headlights are for the dark: by day the lamps are plain glass, on whatever is driving too
let DAYLAMPS = null;
const lampless = (lay) => {
    DAYLAMPS ||= {
      things: parkedInks(DAY.things),
      folk: DAY.folk.map((c, i) => madeOf(i) === K.GLOW ? DAY.folk[dye(K.SNOW, 5)] : c),
    };
    return lay === stamp ? DAYLAMPS.things : DAYLAMPS.folk;
  },
  layCar = (lay, art, x, y, d = 1) => {
    if (NIGHT.lamps > .1 || clock - party < 14 || NIGHT.warp) lay(art, x, y, d);
    else blit(art, x, y, lampless(lay), d);
  };
// on the road ahead, and on whoever is there: a long cone of light, the haze in it, and the lamp itself. It swells while the car is still out of the picture, or it would pop up at the edge
// clear: how far it is to whoever drives in front. The haze ends there, softly, instead of running across them
const headlamps = (x, y, [u, v] = [0, -8], clear = Infinity) => {
  const n = NIGHT.lamps * smooth(0, 75, mirror ? mirror - x + 85 : W + 85 - x) * straight();
  if (!n) return;
  const X = x + u, Y = y + v, far = Math.min(130, clear - 1);
  torch(X, Y, 215, HEADLIGHT, 1.25 * n, y + 1);
  if (far > 8) beam(X, Y, far, 1.6 + far * SPREADS, BEAM, (4 + 3.5 * far / 130) * n, (y + 1 - Y) * far * SINKS);
  const wide = Math.max(5, Math.min(9, clear + 2));
  sheen(X - wide * .25, Y, wide, wide * .85, BEAM, 9 * n); // around the lamp, a little ahead of it: not on the car it belongs to, nor on the next one
  sheen(X - 1, Y, 4, 4, BEAM, 7 * n);
};
// water thrown up by the wheels: a little on a wet street, more in every puddle, and sheets of it in a flood. The box begins at the wheel, and it flies backwards. K: the time, how much, and which wheel
const SPRAY = brush(`
  float s = 0.; vec2 here = vec2(AT.x - 3, BIG.y - 1 - AT.y); int w_ = int(K.z);
  for (int i = 0; i < 26; i++) {
    float r = cell(i, 71 + w_), q = fract(K.x * (1.5 + r) + cell(i, 72 + w_)), far = (5. + cell(i, 73) * 16.) * (.5 + K.y * .6), high = (2.5 + r * 9.) * K.y; if (cell(i, 75 + w_) > .3 + K.y * .6) continue;
    vec2 o = floor(vec2(q * far, 4. * high * q * (1. - q * .9))), off = here - o; float wide = q < .5 && K.y > .5 ? 1. : 0.; if (off.x >= 0. && off.x <= wide && off.y >= 0. && off.y <= wide) s = max(s, 1. - q * .5);
  }
  // in deep water it is a whole sheet, thick at the wheel and torn to drops further back
  float u = here.x / (7. + 15. * K.y), top = K.y * 10. * sqrt(max(0., u)) * (1. - u * .7) * (.8 + .25 * sin(K.x * 7. - here.x * .35 + K.z) + .2 * sin(K.x * 11. - here.x * .9)); if (K.y > .9 && u > 0. && u < 1. && here.y < top && (cell(int(here.x - K.x * 46.) >> 1, int(here.y) + w_) * .6 + cell(int(here.x - K.x * 62.), int(here.y) * 3 + w_) * .4) > .16 + u * .62 - (1. - here.y / top) * .16) s = max(s, .62 + .3 * here.y / top);
  if (s <= 0.) discard; solid(mix(C2, C, s), 0);`),
  WHEELS = new Map();
// where a vehicle touches the ground: the middle of every tyre, from the drawing itself
const wheelsOf = (art) => {
  if (WHEELS.has(art)) return WHEELS.get(art);
  const { w, d, ox } = art, row = inked(art)[3] - 1, at = [];
  for (let x = 0, from = -1; x <= w; x++) {
    const on = x < w && d[row * w + x];
    if (on && from < 0) from = x;
    if (!on && from >= 0) {
      if (x - from > 2 && x - from < 16) at.push((from + x) / 2 - ox);
      from = -1;
    }
  }
  WHEELS.set(art, at);
  return at;
};
const trafficSpeed = () => clamp((roadTime(clock) - roadTime(clock - .1)) / .1) * CROSSING.go; // how fast the traffic goes just now, 0 to 1: it may be braking, or standing
function splashes(art, x, y, L) {
  const { wet, flood } = WEATHER;
  if (wet < .15) return;
  const fast = trafficSpeed();
  if (fast < .1) return;
  wheelsOf(art).forEach((u, i) => {
    const X = x + u,
      much = fast * (.28 * wet + .62 * puddleAt((mirror ? mirror - X : X) + L, y) + 1.15 * flood),
      wide = Math.ceil(16 + much * 20),
      tall = Math.ceil(5 + much * 12);
    SPRAY(X - 1, y + 1 - tall, wide, tall, { c: ink(WHITE, 7), c2: ink(SLATE, 5), k: [clock % 512, much, i * 5, 0] });
  });
}
let REARS = []; // where the cars in the same row end, those that have been drawn so far
const driveBy = (name, tall, lay = stamp, tail) => (art, x, y, bump, L) => {
    const top = y - Math.max(tall, art.oy - inked(art)[2]);
    zone(name, x, top, x + art.w - 12, y);
    if (ONROAD.drawing) Object.assign(ONROAD, { parts: ONROAD.parts + 1, look: { name, top: y - top, art, lay } });
    throwShade(art, x, y - 2, 1, L);
    inBeat(x, () => {
      layCar(lay, art, x, y + bump);
      tailLights(x, y + bump, tail || tailOf(art));
      headlamps(
        x,
        y + bump,
        headOf(art, lay === cast ? K.GLOW : LAMP),
        x - Math.max(-Infinity, ...REARS.filter((rear) => rear < x + 8)),
      );
      REARS.push(x + art.w - 12);
      splashes(art, x, y, L);
    });
  },
  neighbour = (...how) => driveBy(SCENE.commuter, 22)(...how);
// the ordinary cars, which come between the interesting ones
const ORDINARY = [],
  // some of them, for a queue: other ones every time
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
// the part of the street that can be seen at all, by whoever looks around: nobody may come or go inside it. lead: how much of a vehicle is ahead of its x, long: how much behind
const streetEnds = () => [Math.min(reach[0], Math.round(home - W / 2)), Math.max(reach[1], Math.round(home + W / 2))],
  startOf = (c) => SCENE.road.from + (c.lead || 0),
  hasLeft = (c, x) => x < streetEnds()[0] - (c.long || 120) - 30;
// how long something is on the road: never less than it takes until its very end has left the street
const staysFor = (c) => c.stays || Math.max(c.wait, (startOf(c) - streetEnds()[0] + (c.long || 120) + 30) / c.speed);
// who is next: whoever has been sent for, or somebody by chance (freshPick), and never two ordinary cars in a row
// They come from either side: turned means from left to right, and then everything about them is drawn back to front (facing, draw.js). shown: how much of it is in the picture already
// file: the gag that it has been clicked into. trip: which drive it is, a number that stays the same until it has gone. look: what was drawn of it last, and parts: how many vehicles it consists of (turnRound)
const ONROAD = {
    c: null,
    since: 0,
    trip: 0,
    stay: 0,
    plain: true,
    turned: false,
    shown: 0,
    look: null,
    parts: 0,
    drawing: false,
    file: '',
  },
  bodyOf = (c) => c.body ?? (c.art ? c.art.w - 10 : 80);
// u dots behind the nose of the one that is on the road, measured from its left end
const fromNose = (u) => ONROAD.turned ? bodyOf(ONROAD.c) - u : u;
const nextUp = (since) => {
  GUEST.now = GUEST.next.shift() || null;
  if (!GUEST.now) ONROAD.plain = ORDINARY.length && (!DRIVERS.length || !ONROAD.plain && Math.random() < .25);
  const c = GUEST.now || (ONROAD.plain ? everyday(freshPick(ORDINARY)) : freshPick(DRIVERS, (d) => d.often ?? 1));
  Object.assign(ONROAD, {
    c,
    since,
    trip: since,
    look: null,
    file: '',
    stay: staysFor(c),
    turned: GUEST.now ? c.turned : eitherWay(c),
  });
  c.due = !!GUEST.now;
};
// where a car's headlamp is: whatever is painted as a lamp at the very front of the drawing
const heads = new Map(),
  headOf = (art, paint) => {
    if (heads.has(art)) return heads.get(art);
    const { w, d, ox, oy } = art, dots = [];
    let front = w;
    for (let i = 0; i < d.length; i++) if (d[i] && (i / w | 0) < oy - 4) front = Math.min(front, i % w);
    for (let i = 0; i < d.length; i++) {
      if (d[i] && madeOf(d[i]) === paint && i % w < front + 9 && (i / w | 0) > oy - 26) dots.push([i % w, i / w | 0]);
    }
    const at = dots.length
      ? [Math.min(...dots.map(([x]) => x)) - ox, Math.round(dots.reduce((a, [, y]) => a + y, 0) / dots.length) - oy]
      : [0, -8];
    heads.set(art, at);
    return at;
  };
// where a car's tail light is: the red part at the very back of the drawing
const tails = new Map(),
  tailOf = (art) => {
    if (tails.has(art)) return tails.get(art);
    const { w, h, d, ox, oy } = art;
    let back = 0, n = 0, sum = 0;
    for (let i = 0; i < d.length; i++) if (d[i] && i % w > back && (i / w | 0) < oy - 6) back = i % w;
    for (let i = 0; i < d.length; i++) {
      if (d[i] && madeOf(d[i]) === TAIL && i % w > back - 5) {
        n++;
        sum += i / w | 0;
      }
    }
    const at = [back - ox - 1, n ? Math.round(sum / n) - oy : -11];
    tails.set(art, at);
    return at;
  };
const BRAKES = pack([255, 58, 44]);
function tailLights(x, y, [u, v]) { // on whenever they drive, and brighter while somebody has pulled them over
  const n = NIGHT.lamps * straight();
  const a = clock - road.stop.at,
    brake = a >= 0 ? during(a, road.stop.stay, .2, .3) : 0,
    on = .55 + .45 * brake,
    X = x + u,
    Y = y + v;
  fill(X - 1, X + 1, Y - 1, Y + 2, BRAKES, 12 + 4 * brake);
  if (n) light(X + 5, y - 4, 26, [1, .16, .12], 2.2 * n * on, y + 2); // it has no beam: it glows all around, and most of that is seen on the road behind
  if (brake > .5) put(X, Y, pack([255, 190, 170]));
  halo(X + 1, Y, 9 + 5 * n, 7 + 3 * n, BRAKES, (3 + 5 * n) * on);
}
// somebody can be sent for: they come next, and if the road is empty, at once. arrives(x): what happens as soon as they are in the picture. where: which zones they take up, until they have gone
const GUEST = { next: [], now: null },
  eitherWay = (c) => !c.oneWay && Math.random() < .5,
  summon = (c, arrives = null, where = onRoad(), turned = eitherWay(c)) => {
    Object.assign(c, { where, arrives, turned, file: actFile() });
    GUEST.next.push(c);
  };
// the road itself can be taken: a game, a march. It is sent for like a vehicle, only that there is nothing to see of it: it waits until the last car has gone (arrives), and as long as it stays, nobody drives there. close(...): for how long, and then as summon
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
  close = (c, secs, begins, where) => {
    c.stays = secs;
    summon(c, begins, where, false);
  },
  // is somebody driving there just now?
  busyRoad = () => !!ONROAD.c && !ONROAD.c.everywhere && ONROAD.shown > -20 && ONROAD.shown < W + bodyOf(ONROAD.c) + 20;
// whoever was sent for has driven out of the picture, with everything behind them. The street goes on for a while out there, but nobody has to wait for that
const hasPassed = () =>
  !!GUEST.now && GUEST.now === ONROAD.c && !GUEST.now.everywhere &&
  ONROAD.shown > W + Math.max(GUEST.now.long || 0, bodyOf(GUEST.now) + 12);
const sentFor = (c) => GUEST.next.includes(c) || GUEST.now === c;
// an ordinary car, wherever it is needed
const onTheRoad = (name, art, x, y, bump, L) => {
  if (!onScreen(across(x), 110, 110)) return;
  driveBy(name, 22)(art, x, y, bump, L);
};
// how far something still rolls once it starts to brake
const brakingWay = (speed) => speed * BRAKE / 2;
// what a vehicle takes up on the ground while it stands on the road with its left end at `at`, for wayTo({more}). aside: how many rows further up, at the kerb
const groundOf = (at, long, aside = 0) => {
  const foot = SCENE.walkable.row(SCENE.road.y + oy) - aside;
  return [at, foot - 9, at + long, foot + 1];
};
// pull over at a spot where it can be seen: it drives on until then. Tells how many seconds that takes, or nothing if somebody else is standing there
const pullUp = (stop, x, spot, speed) => {
  if (!hail(stop)) return null;
  const wait = Math.max(0, (ONROAD.turned ? spot - x : x - spot) - brakingWay(speed)) / speed;
  stop.at += wait;
  return wait;
};
// can whoever is on the road, x in the picture, still stop there, and in full view?
const reachable = (x, at, speed) => {
  const slows = brakingWay(speed), { M } = lookingAt(), long = bodyOf(ONROAD.c);
  return at - M >= 4 && at - M <= W - long - 4 && (ONROAD.turned ? at - M >= x + slows : at - M <= x - slows);
};
// the same, for a spot in the picture: where in the world it will stand, and when it stands still
// Of all the places it can still get to, it takes one where you can see it (openest, inview.js), and not too far from the one it wanted. fits(at): is that a good place otherwise?
// Whoever has pullsIn (how many dots further it would go for that) doesn't stand in the road if there is a gap at the kerb: it pulls in there. The scene says where the gaps are (road.kerb). aside: how many rows further up it stands then
// Gives {at, wait, still, aside, box}. box: what it takes up on the ground, for wayTo. fits(at, aside). gaps: other places at the kerb than the usual ones, [[from, to], ...]: where nobody should park, say
const parkAt = (stop, x, wanted, speed, fits = () => true, gaps = null) => {
  const { turned, c } = ONROAD, slows = brakingWay(speed), { M } = lookingAt(), long = bodyOf(c), { kerb } = SCENE.road;
  const reaches = (at) => reachable(x, at, speed), want = wanted + M;
  const up = kerb && c.pullsIn ? SCENE.road.y + (turned ? SCENE.road.nearer || 0 : 0) - kerb.y : 0;
  const gap =
    (up ? gaps || kerb.gaps(long) : []).map(([a, b]) => Math.round(clamp(want, a, b))).filter((at) =>
      Math.abs(at - want) <= c.pullsIn && reaches(at) && fits(at, up)
    )
      .sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
  const spots = [];
  for (let u = 4; u <= W - long - 4; u += 4) if (reaches(u + M) && fits(u + M, 0)) spots.push(u + M);
  const spot = (gap ?? openest(spots, want, long) ?? want) - M;
  const at = (turned ? Math.max(x + slows, spot) : Math.min(x - slows, spot)) + M,
    wait = pullUp(stop, x, spot, speed),
    aside = gap === undefined ? 0 : up;
  if (wait === null) return null;
  stop.aside = aside;
  return { at, wait, still: clock + wait + BRAKE, aside, box: groundOf(at, long, aside) };
};
// the open door at the back of a truck. x: where the truck ends, tall: how high the door is, open: 0 to 1. The ramp that goes with it: rampDown, afoot.js
const tailDoor = (x, y, tall, open) => {
  if (open > 0) fill(x, x + Math.ceil(3 * open), y - tall, y - 9, ink(SLATE, 3));
};
// how far up at the kerb whoever has stopped is by now: in while it brakes, and out again as it starts
const pulledIn = (t) => {
  const { at, stay, aside = 0 } = road.stop, a = t - at;
  return aside ? aside * smooth(.1, BRAKE, a) * (1 - smooth(stay - BRAKE, stay - .1, a)) : 0;
};
/* a vehicle turns round in the middle of the street: it brakes, swings its nose towards us and on to the other side, and drives back the way it came
     turnRound(then)        do that now, and then what. False if it can't, because it is standing there for something else
     tooFarAlong()          is the one on the road so close to the end of the picture that it couldn't stop in full view any more? Then it has to turn round first. A gag that is clicked does that by itself (gags.js)
   Any vehicle can do it. What it looks like from the front is made from its side (frontOf) */
const SWINGS = 1.5, UTURN = { stop: stops(BRAKE * 2 + SWINGS), then: null, done: true, was: false };
const turnRound = (then = null) => {
  if (!hail(UTURN.stop)) return false;
  Object.assign(UTURN, { then, done: false, was: ONROAD.turned });
  return true;
};
const comingRound = (t) => road.stop === UTURN.stop ? (t - UTURN.stop.at - BRAKE) / SWINGS : -9, // how far round it is: 0 to 1
  // the headlights go down before that, and come up again behind it: a beam that jumps from one side to the other would be a flash
  straight = () => {
    const k = comingRound(clock);
    return 1 - smooth(-.4, -.05, k) * (1 - smooth(1.05, 1.4, k));
  };
const tooFarAlong = () => {
  const { c, parts, turned } = ONROAD, { car } = CROSSING;
  if (!c?.speed || c.everywhere || c.oneWay || parts !== 1 || !car || clock - car.t > .3) return false;
  const x = car.a - lookingAt().M, slows = brakingWay(c.speed);
  return turned ? x + slows > W - bodyOf(c) - 4 : x - slows < 4;
};
// from the front, made from its side: as tall, in the colour that most of its nose has in every row. A windscreen goes where its windows are, and below that its lamps, a grille, a bumper and two tyres
const FRONTS = new Map();
const frontOf = (art, lay) => {
  if (FRONTS.has(art)) return FRONTS.get(art);
  const folks = lay === cast, dark = folks ? K.INK : DARK, [a, , top, bottom] = inked(art), tall = bottom - top + 1;
  const wide = Math.round(clamp(tall * .74, 20, 30)),
    half = Math.min(44, (art.w - a) * .5 | 0),
    rows = [],
    lamp = headOf(art, folks ? K.GLOW : LAMP)[1] + art.oy - top;
  const p = new Sprite(wide, tall, wide / 2 | 0, art.oy - top),
    set = (x, v, c) => {
      if (x >= 0 && x < wide && v >= 0 && v < tall) p.d[v * wide + x] = c;
    };
  for (let v = 0; v < tall; v++) { // what there is in this row: how much of it, and the commonest paint that isn't black
    const many = new Map();
    let n = 0, black = 0;
    for (let u = a; u < a + half; u++) {
      const c = art.d[(v + top) * art.w + u];
      if (!c) continue;
      n++;
      if (madeOf(c) === dark) black++;
      else many.set(c, (many.get(c) || 0) + 1);
    }
    rows.push({ n, black, c: [...many].sort((p, q) => q[1] - p[1])[0]?.[0] || 0 });
  }
  const roof = Math.max(0, rows.findIndex((r) => r.n > half * .3)),
    glass = rows.map((r, v) => v > roof && v < lamp - 2 && r.black > r.n * .22 ? v : -1).filter((v) => v >= 0);
  const from = glass[0] ?? roof + 2, to = Math.max(from + 4, glass.at(-1) ?? 0), sill = tall - 6;
  let c = rows.find((r, v) => v >= roof && r.c)?.c || dye(dark, 3);
  for (let v = 0; v < sill + 2; v++) {
    if (rows[v].c) c = rows[v].c;
    const slim = v < roof ? 7 : v <= to ? Math.round(lerp(3, 1, clamp((v - roof) / (to - roof)))) : v === to + 1 ? 1 : 0;
    if (v < roof && !rows[v].n) continue;
    for (let x = slim; x < wide - slim; x++) set(x, v, x === slim || x === wide - 1 - slim ? c - Math.min(2, c - 1 & 7) : c);
  }
  for (let v = from; v <= to; v++) {
    for (let x = 4; x < wide - 4; x++) set(x, v, dye(dark, x - v + from === 7 || x - v + from === 8 ? 4 : 2)); // and something shines in it
  }
  const at = clamp(lamp, to + 2, sill - 3);
  for (let x = 7; x < wide - 7; x++) for (let v = at; v < at + 3; v++) set(x, v, dye(dark, v - at & 1 ? 3 : 1));
  for (const u of [1, 2, 3, 4]) {
    for (const x of [u, wide - 1 - u]) for (const v of [at, at + 1]) set(x, v, dye(folks ? K.GLOW : LAMP, 7));
  }
  for (let x = 0; x < wide; x++) for (const v of [sill, sill + 1]) set(x, v, dye(dark, v === sill ? 4 : 2));
  for (let v = sill + 2; v < tall; v++) for (let u = 1; u < 6; u++) for (const x of [u, wide - 1 - u]) set(x, v, dye(dark, 1));
  FRONTS.set(art, p);
  return p;
};
// a long box that turns on the spot, seen from the side: one of its flanks gets shorter while its front gets wider, and then the other way round. front: a drawing of that. mid: where it stands, a: how far round it is, 0 to half a turn; was: it faced right to begin with. Gives how wide it is now: [from, to]
function turningBox(art, front, mid, y, a, was, inks) {
  const [left, right] = inked(art), long = right - left + 1, cos = Math.cos(a), sin = Math.sin(a), nose = (was ? 1 : -1) * cos;
  const side = Math.sign(nose) || 1, out = (front.w / 2 - 5) * sin; // they overlap a little: a nose is never quite flat
  const from = mid - Math.abs(nose) * long / 2 - out, to = mid + Math.abs(nose) * long / 2 + out;
  shade(mid, y, (to - from) / 2, 2);
  if (Math.abs(nose) > .03) {
    spun(readable(art, -side), mid - side * out + nose * (long / 2 - art.ox + left), y, 0, -nose, 1, inks);
  }
  if (sin > .06) spun(front, mid + nose * long / 2, y, 0, sin, 1, inks);
  return [from, to];
}
function swingRound(x, y, k) {
  const { c, look: { name, top, art, lay } } = ONROAD, a = Math.PI * smooth(0, 1, k);
  // where the middle of it is: that is not quite the same place once it is drawn back to front
  const [left, right] = inked(art),
    one = x - art.ox + left + (right - left + 1) / 2,
    other = 2 * x + bodyOf(c) - one,
    mid = lerp(one, other, UTURN.was ? 1 - a / Math.PI : a / Math.PI);
  const [from, to] = turningBox(
    art,
    frontOf(art, lay),
    mid,
    y,
    a,
    UTURN.was,
    NIGHT.lamps > .1 ? lay === stamp ? LUT : FLUT : lampless(lay),
  );
  zone(name, from, y - top, to, y);
  c.siren?.(mid, y);
}
// people and traffic look out for each other. A way across the street is worked out before anybody knows what will come along. So whoever is about to step onto the road waits at the kerb while something is passing (waitsAtKerb, afoot.js), and whatever drives brakes for everybody who is on the road already
// car: where it was on the last frame, from a to b in the world, which way (d), how fast, in which row, and when. people: where somebody is crossing just now. go: how much of its speed it has, 0 to 1. stands: for how long it has been held up
const CROSSING = { car: null, people: [], go: 1, stands: 0 }, PATIENT = 10;
function brakes(t) {
  const o = CROSSING, { car } = o, dt = tick(o, t);

  const inFront = car && t < car.t + .3 && o.people.some((x) => {
    const gap = (x - (car.d > 0 ? car.b : car.a)) * car.d;
    return gap > -6 && gap < 16 + car.full * .42;
  });
  const waits = inFront && o.stands < PATIENT && t >= road.stop.at; // on its way to a stop it has been told where to be, and when
  o.stands = inFront ? o.stands + dt : Math.max(0, o.stands - dt);
  o.go = clamp(o.go + (waits ? -dt / .55 : dt / .8));
  road.lost += Math.max(0, roadTime(t) - roadTime(t - dt)) * (1 - o.go); // only time that would have gone by: whoever stands still already isn't pushed back
}
function passing(t, L) {
  if (!SCENE.road || !DRIVERS.length && !ORDINARY.length) return;
  brakes(t);
  const now = roadTime(t), on = ONROAD;
  if (!on.c) nextUp(now - 4.55); // the first one is there already
  while (now - on.since >= on.stay) nextUp(on.since + on.stay);
  const at = startOf(on.c) - (now - on.since) * on.c.speed; // in the world: it isn't gone just because nobody is looking
  if (GUEST.next.length && !GUEST.now && (at > streetEnds()[1] + 60 || hasLeft(on.c, at))) nextUp(now);
  const c = on.c, q = now - on.since;
  // to the nearest 64th of a dot: seconds this fine tremble in their last decimals, and whatever has stopped on the edge between two dots would jump back and forth, words and all
  const [lo, hi] = streetEnds(), body = bodyOf(c), k = comingRound(t);
  if (!UTURN.done && k >= .5) { // halfway round: from here on it drives the other way, from the very same spot
    const was = Math.round((startOf(c) - q * c.speed) * 64) / 64, at_ = on.turned ? lo + hi - body - was : was;
    UTURN.done = true;
    on.turned = !on.turned;
    on.since = now - (startOf(c) - (on.turned ? lo + hi - body - at_ : at_)) / c.speed;
    on.stay = staysFor(c);
  }
  const { turned } = on,
    driven = Math.round((startOf(c) - (now - on.since) * c.speed) * 64) / 64,
    lane = k > 0 && k < 1 ? UTURN.was ? 1 - k : k : turned ? 1 : 0,
    x = (turned ? lo + hi - body - driven : driven) - L,
    y = SCENE.road.y + oy + Math.round(lane * (SCENE.road.nearer || 0)) - Math.round(pulledIn(t)),
    bump = Math.sin(t * 11) > .8 ? 1 : 0;
  on.shown = turned ? x + body : W - x;
  CROSSING.car = {
    a: x + L,
    b: x + L + body,
    d: turned ? 1 : -1,
    full: c.speed || 0,
    speed: (c.speed || 0) * trafficSpeed(),
    row: SCENE.walkable.row(y),
    t,
  };
  if (!c.everywhere && (on.shown < -90 || on.shown > W + (c.long || 120))) return;
  acting(GUEST.now ? c.where : ROAD, () => {
    if (c.arrives && (c.everywhere || on.shown > 40)) {
      const { arrives } = c;
      c.arrives = null;
      arrives(x);
    }
    // groundedAt: whatever is painted or mounted on it stands where it stands, so the light sees one thing, and no edges around the lettering
    if (k > 0 && k < 1 && on.look) {
      ages(t, () => groundedAt(y, () => worthSeeing(y, () => swingRound(x, y, k), true)));
      return;
    }
    ages(t, () =>
      facing(turned, x, body, () =>
        inBeat(x, () =>
          groundedAt(y, () => {
            REARS = [];
            Object.assign(on, { parts: 0, drawing: true });
            worthSeeing(y, () => c.draw(x, y, bump, L), true);
            on.drawing = false;
          })))); // it does its own driving, and whatever is said on the way is said on the road
  }, GUEST.now ? c.file : on.file);
  // it has come round, and has been drawn, so that whatever happens next knows where it is
  if (UTURN.then && clock >= UTURN.stop.at + UTURN.stop.stay) {
    const { then } = UTURN;
    UTURN.then = null;
    then();
  }
}
// who drives by now and then: how many seconds until the next one may come, the speed, how to draw it, and if need be how long it is (long), how much of that is the vehicle itself (body), how often it comes compared to the others (often), and whether it only ever comes from the right (oneWay)
const DRIVERS = [],
  drives = (vehicle) => {
    DRIVERS.push(vehicle);
  };
