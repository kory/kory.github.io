/* ---------- the road: what a car looks like by day and by night, who drives by, who gets sent for, and where they stop ---------- */
// everything on the road is drawn by this: where to click it, its shadow, the thing itself, and its tail lights. tail: where the light is, if it can't be found on the drawing
const HEADLIGHT = [1, .88, .6];
const parkedInks = (inks = LUT) => {
  const out = inks.slice();
  for (let s = 0; s < 8; s++) out[1 + LAMP * 8 + s] = LUT[1 + SLATE * 8 + Math.max(0, s - 1)];
  return out;
};
// headlights are for the dark: by day the lamps are plain glass, on whatever is driving too
let DAYLAMPS = null;
const lampless = (lay) => {
    DAYLAMPS ||= {
      things: parkedInks(DAY.things),
      folk: DAY.folk.map((c, i) => i - 1 >> 3 === K.GLOW ? DAY.folk[1 + K.SNOW * 8 + 5] : c),
    };
    return lay === stamp ? DAYLAMPS.things : DAYLAMPS.folk;
  },
  layCar = (lay, art, x, y, d = 1) => {
    if (NIGHT.level || clock - party < 14 || NIGHT.warp) lay(art, x, y, d);
    else blit(art, x, y, lampless(lay), d);
  };
// on the road ahead, and on whoever is there: a long cone of light, the haze in it, and the lamp itself. It swells while the car is still out of the picture, or it would pop up at the edge
const headlamps = (x, y) => {
  const n = NIGHT.level * smooth(0, 75, mirror ? mirror - x + 85 : W + 85 - x);
  if (!n) return;
  torch(x - 3, y - 9, 215, HEADLIGHT, 1.5 * n, y + 1);
  light(x - 10, y - 6, 30, HEADLIGHT, .35 * n, y + 2);
  beam(x, y - 8, 130, 19, BEAM, 11 * n, 8);
  sheen(x, y - 8, 10, 8, BEAM, 13 * n);
};
const driveBy = (name, tall, lay = stamp, tail) => (art, x, y, bump, L) => {
    const top = y - Math.max(tall, art.oy - inked(art)[2]), left = mirror ? mirror - x - art.w + 12 : x;
    zone(name, x, top, x + art.w - 12, y);
    if (staged(true)) notice(left, left + art.w - 12, top, y); // something is going on out there
    throwShade(art, x, y - 2, 1, y - oy, L, .4);
    inBeat(x, () => {
      layCar(lay, art, x, y + bump);
      tailLights(x, y + bump, tail || tailOf(art));
      headlamps(x, y);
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
const ONROAD = { c: null, since: 0, stay: 0, plain: true, turned: false, shown: 0 },
  bodyOf = (c) => c.body ?? (c.art ? c.art.w - 10 : 80);
// u dots behind the nose of the one that is on the road, measured from its left end
const fromNose = (u) => ONROAD.turned ? bodyOf(ONROAD.c) - u : u;
const nextUp = (since) => {
  GUEST.now = GUEST.next.shift() || null;
  if (!GUEST.now) ONROAD.plain = ORDINARY.length && (!DRIVERS.length || !ONROAD.plain && Math.random() < .25);
  const c = GUEST.now || (ONROAD.plain ? everyday(freshPick(ORDINARY)) : freshPick(DRIVERS, (d) => d.often ?? 1));
  Object.assign(ONROAD, { c, since, stay: staysFor(c), turned: GUEST.now ? c.turned : eitherWay(c) });
  c.due = !!GUEST.now;
};
// where a car's tail light is: the red part at the very back of the drawing
const tails = new Map(),
  tailOf = (art) => {
    if (tails.has(art)) return tails.get(art);
    const { w, h, d, ox, oy } = art;
    let back = 0, n = 0, sum = 0;
    for (let i = 0; i < d.length; i++) if (d[i] && i % w > back && (i / w | 0) < oy - 6) back = i % w;
    for (let i = 0; i < d.length; i++) {
      if (d[i] && d[i] - 1 >> 3 === TAIL && i % w > back - 5) {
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
  const n = NIGHT.level;
  if (n) light(x + u + 5, y - 9, 34, [1, .2, .14], .6 * n, y + 2);
  const a = clock - road.stop.at,
    brake = a >= 0 ? during(a, road.stop.stay, .2, .3) : 0,
    on = .55 + .45 * brake,
    X = x + u,
    Y = y + v;
  fill(X - 1, X + 1, Y - 1, Y + 2, BRAKES, 12 + 4 * brake);
  if (brake > .5) put(X, Y, pack([255, 190, 170]));
  halo(X + 1, Y, 9 + 5 * n, 7 + 3 * n, BRAKES, (3 + 8 * n) * on);
  pool(X + 4, y + 1, 14, 34, 6, BRAKES, (1 + 6 * n) * on); // and red on the road behind
}
// somebody can be sent for: they come next, and if the road is empty, at once. arrives(x): what happens as soon as they are in the picture. where: which places they take up, until they have gone
const GUEST = { next: [], now: null },
  eitherWay = (c) => !c.oneWay && Math.random() < .5,
  summon = (c, arrives = null, where = onRoad(), turned = eitherWay(c)) => {
    Object.assign(c, { where, arrives, turned });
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
const sentFor = (c) => GUEST.next.includes(c) || GUEST.now === c;
// an ordinary car, wherever it is needed
const onTheRoad = (name, art, x, y, bump, L) => {
  if (!onScreen(across(x), 110, 110)) return;
  driveBy(name, 22)(art, x, y, bump, L);
};
// pull over at a spot where it can be seen: it drives on until then. Tells how many seconds that takes, or nothing if somebody else is standing there
const pullUp = (stop, x, spot, speed) => {
  if (!hail(stop)) return null;
  const wait = Math.max(0, (ONROAD.turned ? spot - x : x - spot) - speed * BRAKE / 2) / speed;
  stop.at += wait;
  return wait;
};
// the same, for a spot in the picture: where in the world it will stand, and when it stands still
// Of all the places it can still get to, it takes one where you can see it (openest, inview.js), and not too far from the one it wanted. fits(at): is that a good place otherwise?
// Whoever has pullsIn (how many dots further it would go for that) doesn't stand in the road if there is a gap at the kerb: it pulls in there. The scene says where the gaps are (road.kerb). aside: how many rows further up it stands then
// Gives {at, wait, still, aside, box}. box: what it takes up on the ground, for wayTo. fits(at, aside)
const parkAt = (stop, x, wanted, speed, fits = () => true) => {
  const { turned, c } = ONROAD, slows = speed * BRAKE / 2, { M } = lookingAt(), long = bodyOf(c), { kerb } = SCENE.road;
  const reaches = (at) => at - M >= 4 && at - M <= W - long - 4 && (turned ? at - M >= x + slows : at - M <= x - slows),
    want = wanted + M;
  const up = kerb && c.pullsIn ? SCENE.road.y + (turned ? SCENE.road.nearer || 0 : 0) - kerb.y : 0;
  const gap =
    (up ? kerb.gaps(long) : []).map(([a, b]) => Math.round(clamp(want, a, b))).filter((at) =>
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
  const foot = SCENE.footing.row(SCENE.road.y + oy) - aside;
  return { at, wait, still: clock + wait + BRAKE, aside, box: [at, foot - 9, at + long, foot + 1] };
};
// how far up at the kerb whoever has stopped is by now: in while it brakes, and out again as it starts
const pulledIn = (t) => {
  const { at, stay, aside = 0 } = road.stop, a = t - at;
  return aside ? aside * smooth(.1, BRAKE, a) * (1 - smooth(stay - BRAKE, stay - .1, a)) : 0;
};
function passing(t, L) {
  if (!SCENE.road || !DRIVERS.length && !ORDINARY.length) return;
  const now = roadTime(t), on = ONROAD;
  if (!on.c) nextUp(now - 4.55); // the first one is there already
  while (now - on.since >= on.stay) nextUp(on.since + on.stay);
  const at = startOf(on.c) - (now - on.since) * on.c.speed; // in the world: it isn't gone just because nobody is looking
  if (GUEST.next.length && !GUEST.now && (at > streetEnds()[1] + 60 || hasLeft(on.c, at))) nextUp(now);
  const c = on.c, q = now - on.since;
  // to the nearest 64th of a dot: seconds this fine tremble in their last decimals, and whatever has stopped on the edge between two dots would jump back and forth, words and all
  const { turned } = on,
    [lo, hi] = streetEnds(),
    body = bodyOf(c),
    driven = Math.round((startOf(c) - q * c.speed) * 64) / 64,
    x = (turned ? lo + hi - body - driven : driven) - L,
    y = SCENE.road.y + oy + (turned ? SCENE.road.nearer || 0 : 0) - Math.round(pulledIn(t)),
    bump = Math.sin(t * 11) > .8 ? 1 : 0;
  on.shown = turned ? x + body : W - x;
  if (!c.everywhere && (on.shown < -90 || on.shown > W + (c.long || 120))) return;
  acting(GUEST.now ? c.where : ROAD, () => {
    if (c.arrives && (c.everywhere || on.shown > 40)) {
      const { arrives } = c;
      c.arrives = null;
      arrives(x);
    }
    ages(t, () => facing(turned, x, body, () => inBeat(x, () => c.draw(x, y, bump, L)))); // it does its own driving, and whatever is said on the way is said on the road
  });
}
// who drives by now and then: how many seconds until the next one may come, the speed, how to draw it, and if need be how long it is (long), how much of that is the vehicle itself (body), how often it comes compared to the others (often), and whether it only ever comes from the right (oneWay)
const DRIVERS = [],
  drives = (vehicle) => {
    DRIVERS.push(vehicle);
  };
