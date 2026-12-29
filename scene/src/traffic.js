/* ---------- traffic: who drives by, who gets sent for, and where they stop ---------- */
// who drives by: a new order every time the page loads, then round and round. Seconds until the next one, speed, and how to draw it. Something ordinary always comes between two of the interesting ones
const everyday = i => ({wait: 9.8, speed: 88, art: COMMUTERS[i % COMMUTERS.length], draw(x, y, bump, L) { neighbour(COMMUTERS[i % COMMUTERS.length], x, y, bump, L); }});
let TRAFFIC = null, LAP = 0; const timetable = () => { TRAFFIC = shuffled(DRIVERS).flatMap((c, i) => [c, everyday(i)]); LAP = TRAFFIC.reduce((n, c) => n + c.wait, 0); };
// where a car's tail light is: the red part at the very back of the drawing
const tails = new Map(), tailOf = art => { if (tails.has(art)) return tails.get(art); const {w, h, d, ox, oy} = art; let back = 0, n = 0, sum = 0; for (let i = 0; i < d.length; i++) if (d[i] && i % w > back && (i / w | 0) < oy - 6) back = i % w; for (let i = 0; i < d.length; i++) if (d[i] && d[i] - 1 >> 3 === TAIL && i % w > back - 5) { n++; sum += i / w | 0; } const at = [back - ox - 1, n ? Math.round(sum / n) - oy : -11]; tails.set(art, at); return at; };
const BRAKES = pack([255, 58, 44]); function tailLights(x, y, [u, v]) {   // on whenever they drive, and brighter while somebody has pulled them over
  const n = NIGHT.level, a = clock - road.stop.at, brake = a >= 0 ? during(a, road.stop.stay, .2, .3) : 0, on = .55 + .45 * brake, X = Math.round(x + u), Y = y + v; grid(X - 1, X + 1, Y - 1, Y + 2, (p, q) => put(p, q, BRAKES, 12 + 4 * brake | 0)); if (brake > .5) put(X, Y, pack([255, 190, 170]));
  halo(X + 1, Y, 9 + 5 * n, 7 + 3 * n, BRAKES, (3 + 8 * n) * on, X, 0); glow(X + 4, y + 1, [-14, 34, -4, 5], BRAKES, (i, j) => (i < 0 ? 1 + i / 14 : 1 - i / 34) * (1 - Math.abs(j) / 6) * (1 + 7 * n) * on, X, 0);   // and red on the road behind
}
// some are never on the timetable. They only come when somebody asks: they slip in before whoever is next, and the road's clock waits for them
const GUEST = {next: [], now: null, from: 0}, summon = c => { GUEST.next.push(c); };
const sentFor = c => GUEST.next.includes(c) || GUEST.now === c;
// an ordinary car, wherever it is needed
const onTheRoad = (name, art, x, y, bump, L) => { if (!onScreen(x, 100, 20)) return; driveBy(name, 22)(art, x, y, bump, L); };
// pull over at a spot where it can be seen: it drives on until then. Tells how many seconds that takes, or nothing if somebody else is standing there
const pullUp = (stop, x, spot, speed) => { if (!hail(stop)) return null; const wait = Math.max(0, x - spot - speed * BRAKE / 2) / speed; stop.at += wait; return wait; }, beforeVan = (room, otherwise) => { const van = zoneOf('car6'); return van ? van.x0 - room : otherwise; };
let turnOf = -1, asleep = false; function passing(t, L) {
  if (!TRAFFIC) timetable();   const now = roadTime(t) + 4.55, held = GUEST.now ? GUEST.from : now, lap = Math.floor(held / LAP); let q = held % LAP, n = 0; while (q >= TRAFFIC[n].wait) q -= TRAFFIC[n++].wait; q += now - held; if (now < 0) return; const fresh = lap * 99 + n !== turnOf; if (fresh) { turnOf = lap * 99 + n; asleep = NIGHT.on && TRAFFIC[n].daytime; }
  if (GUEST.now && q >= GUEST.now.wait) { road.lost += GUEST.now.wait; q -= GUEST.now.wait; GUEST.now = null; }
  const usual = asleep ? everyday(6) : TRAFFIC[n];   // no school at night: somebody drives home instead
  if (GUEST.next.length && !GUEST.now) {              // as soon as the road is clear (a hair late, or rounding could put it in the slot before). If the last one has gone by, nobody waits for the timetable
    const at = 700 - q * usual.speed - L; if (fresh || at > W + 60) { GUEST.now = GUEST.next.shift(); GUEST.from = now - q + 1e-6; GUEST.now.due = true; } else if (at < -(usual.long || 120)) road.lost -= TRAFFIC[n].wait - q;
  }
  const c = GUEST.now || usual, x = 700 - q * c.speed - L, y = 317 + oy, bump = Math.sin(t * 11) > .8 ? 1 : 0; if (!onScreen(x, c.long || 120, 60)) return;
  c.draw(x, y, bump, L, lap);
  for (let i = 0; i < 62; i++) { const w = 1.5 + i * .2; for (let j = -w; j <= w; j++) { const l = (1 - i / 62) * 7 * (1 - Math.abs(j) / w * .6) + bay(x - i | 0, j | 0) - .5 | 0; if (l > 0) put(x - i, y - 7 + i * .1 + j, BEAM, l); } }
}
