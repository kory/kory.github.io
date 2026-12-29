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
// on the road ahead, and on whoever is there: a long cone of light, the haze in it, and the lamp itself. It swells while the car is still out of the picture on the right, or it would pop up at the edge
const headlamps = (x, y) => {
  const n = NIGHT.level * smooth(0, 75, W + 85 - x);
  if (!n) return;
  torch(x - 3, y - 9, 215, HEADLIGHT, 1.5 * n, y + 1);
  light(x - 10, y - 6, 30, HEADLIGHT, .35 * n, y + 2);
  beam(x, y - 8, 130, 19, BEAM, 11 * n, 8);
  sheen(x, y - 8, 10, 8, BEAM, 13 * n);
};
const driveBy = (name, tall, lay = stamp, tail) => (art, x, y, bump, L) => {
    zone(name, x, y - tall, x + art.w - 12, y);
    throwShade(art, x, y - 2, 1, y - oy, L, .4);
    inBeat(x, () => {
      layCar(lay, art, x, y + bump);
      tailLights(x, y + bump, tail || tailOf(art));
      headlamps(x, y);
    });
  },
  neighbour = (...how) => driveBy(SCENE.commuter, 22)(...how);
// who drives by: a new order every time the page loads, then round and round. Seconds until the next one, speed, and how to draw it. Something ordinary always comes between two of the interesting ones
const ORDINARY = [],
  ordinary = (...arts) => {
    ORDINARY.push(...arts);
  },
  everyday = (i) => {
    const art = ORDINARY[i % ORDINARY.length];
    return {
      wait: 9.8,
      speed: 88,
      art,
      draw(x, y, bump, L) {
        neighbour(art, x, y, bump, L);
      },
    };
  };
// how long something is on the road: never less than it takes until its very end has left the picture
const staysFor = (c) =>
  c.stays || Math.max(c.wait, (SCENE.road.from - Math.min(reach[0], Math.round(home - W / 2)) + (c.long || 120) + 30) / c.speed);
// everybody interesting once, in any order, and an ordinary car after one in four of them
let TRAFFIC = null, LAP = 0;
const timetable = () => {
  const plain = shuffled(DRIVERS.map((_, i) => i % 4 === 0));
  TRAFFIC =
    (DRIVERS.length
      ? shuffled(DRIVERS).flatMap((c, i) => plain[i] && ORDINARY.length ? [c, everyday(i)] : [c])
      : ORDINARY.map((_, i) => everyday(i))).map((c) => ({ ...c, wait: staysFor(c) }));
  LAP = TRAFFIC.reduce((n, c) => n + c.wait, 0);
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
// some are never on the timetable. They only come when somebody asks: they slip in before whoever is next, and the road's clock waits for them
const GUEST = { next: [], now: null, from: 0, stay: 0 },
  summon = (c) => {
    onlyGags();
    GUEST.next.push(c);
  };
const sentFor = (c) => GUEST.next.includes(c) || GUEST.now === c;
// an ordinary car, wherever it is needed
const onTheRoad = (name, art, x, y, bump, L) => {
  if (!onScreen(x, 110, 90)) return;
  driveBy(name, 22)(art, x, y, bump, L);
};
// pull over at a spot where it can be seen: it drives on until then. Tells how many seconds that takes, or nothing if somebody else is standing there
const pullUp = (stop, x, spot, speed) => {
  if (!hail(stop)) return null;
  const wait = Math.max(0, x - spot - speed * BRAKE / 2) / speed;
  stop.at += wait;
  return wait;
};
let turnOf = -1, asleep = false;
function passing(t, L) {
  if (!SCENE.road || !DRIVERS.length && !ORDINARY.length) return;
  if (!TRAFFIC) timetable();
  const { from } = SCENE.road, now = roadTime(t) + 4.55, held = GUEST.now ? GUEST.from : now, lap = Math.floor(held / LAP);
  let q = held % LAP, n = 0;
  while (q >= TRAFFIC[n].wait) q -= TRAFFIC[n++].wait;
  q += now - held;
  if (now < 0) return;
  const fresh = lap * 99 + n !== turnOf;
  if (fresh) {
    turnOf = lap * 99 + n;
    asleep = NIGHT.on && TRAFFIC[n].daytime && ORDINARY.length;
  }
  if (GUEST.now && q >= GUEST.stay) {
    road.lost += GUEST.stay;
    q -= GUEST.stay;
    GUEST.now = null;
  }
  const usual = asleep ? everyday(6) : TRAFFIC[n]; // no school at night: somebody drives home instead
  if (GUEST.next.length && !GUEST.now) { // as soon as the road is clear (a hair late, or rounding could put it in the slot before). If the last one has gone by, nobody waits for the timetable
    const at = from - q * usual.speed - L;
    if (fresh || at > W + 60) {
      GUEST.now = GUEST.next.shift();
      GUEST.stay = staysFor(GUEST.now);
      GUEST.from = now - q + 1e-6;
      GUEST.now.due = true;
    } else if (at < -(usual.long || 120)) road.lost -= TRAFFIC[n].wait - q;
  }
  // to the nearest 64th of a dot: seconds this fine tremble in their last decimals, and whatever has stopped on the edge between two dots would jump back and forth, words and all
  const c = GUEST.now || usual,
    x = Math.round((from - q * c.speed) * 64) / 64 - L,
    y = SCENE.road.y + oy,
    bump = Math.sin(t * 11) > .8 ? 1 : 0;
  if (!c.everywhere && !onScreen(x, c.long || 120, 90)) return;
  if (c.everywhere) return;
  ages(t, () => inBeat(x, () => c.draw(x, y, bump, L, lap))); // it does its own driving
}
// who drives by now and then: how many seconds until the next one may come, the speed, how to draw it, and if need be how long it is (long), and whether it stays home at night (daytime)
const DRIVERS = [],
  drives = (vehicle) => {
    DRIVERS.push(vehicle);
  };
