/* ---------- once in every flood a gust takes the top off one of the three big evergreens (FIRS, evergreens.js), whichever is in the picture. It tips over and goes down behind the roofs. When the weather is fine again it grows back, faster than trees do ---------- */
const SNAPPED = {tree: null, piece: null, at: -99, grows: Infinity, flood: 0, next: null, since: 0, seen: -99}, REGROWTH = 5, NEEDLES = kinds(FIR), breaksAt = T => T.top + Math.round((T.foot - T.top) * .4);
const GRIEF = [[['kory', 'DECISION TREE. PRUNED.'], ['patio1', 'I PREDICTED THAT, TOO.', 2.6]], [['picnic', 'WAS THAT A TREE?'], ['kory', 'IT WAS A RANDOM FOREST. NOW IT IS JUST RANDOM.', 2]], [['kory', 'THAT BRANCH WAS NEVER MERGED.'], ['picnic', 'NOT NOW, HONEY.', 2.8]]];
onto('houses', (t, L) => {
  const s = SNAPPED; if (!s.piece) {
    if (WEATHER.storm < .9 || !raining(t) || s.flood === DRIZZLE.began) { s.next = null; return; }
    // one tree for every flood. It waits for a gust, though not forever, and until nothing else is going on over there
    if (!s.next || !onScreen(s.next.x - L, -12)) { const near_ = FIRS.filter(({x}) => onScreen(x - L, -12)); s.next = near_.length ? freshPick(FIRS, T => near_.includes(T) ? 1 : 0) : null; s.since = t; if (!s.next) return; }
    const T = s.next; if (playing(GREENERY, t) || engaged(['lawn']) || showtime() || wind(T.x, t) < 2.8 - (t - s.since) * .08) return; measure(T); const cut = breaksAt(T);
    Object.assign(s, {tree: T, cut, i: FIRS.indexOf(T), piece: liftOut(mid, [T.x - T.side, T.top - 4, T.x + T.side, cut], NEEDLES, T.x, cut), at: t, grows: Infinity, flood: DRIZZLE.began, fell: false}); EAGLE.tops = null; say('CRACK!', 'evergreen' + s.i); byThemselves(freshPick(GRIEF).map(([who, what, at = 0]) => [who, what, at + 3]));
  }
  const {tree: {x}, cut, i, piece: {art, back}} = s, a = t - s.at, X = x + bentBy(x - X0, cut, t) - L, Y = cut + oy;
  if (s.grows === Infinity && fairWeather() && a > 12) s.grows = t + 4; const up = clamp((t - s.grows) / REGROWTH);
  if (up === 1) { back(); s.piece = null; EAGLE.tops = null; if (onScreen(X, 0) && !showtime()) say('PRUNED. RETRAINED. GOOD AS NEW.', 'evergreen' + i); return; }
  groundedAt(213 + oy, () => { for (const [u, high] of [[-2, 1], [-1, 4], [0, 2], [1, 5], [2, 2]]) fill(X + u, X + u + 1, Y - high * (1 - up), Y + 2, ink(WOOD, u & 1 ? 7 : 5)); });   // what is left, and splintered
  if (up > 0) groundedAt(213 + oy, () => tucked(art, X, Y + Math.round((1 - up) * art.h), Y + 1));
  // it hangs on for a moment, and then goes over, faster and faster, and down
  const falls = Math.max(0, a - 1.5), angle = Math.min(2.3, .1 * Math.min(1, a * 3) + .62 * a * a), y = Y + falls * falls * 120 - Math.min(1, a) * 2; if (a > 2.9) return;
  behindNearer(() => groundedAt(213 + oy, () => spun(art, X + Math.sin(Math.min(1.6, angle)) * 5 + falls * 22, y, angle, 1, 1)));
  if (falls > .85 && !s.fell) { s.fell = true; if (onScreen(X, 0)) s.seen = t; if (onScreen(X, 0)) burst(X + 26, 206 + oy, 34, () => ({x: X + 26 + rnd(-22, 22), y: 200 + oy + rnd(-6, 6), vx: rnd(-10, 34), vy: rnd(-44, -14), g: 60, sway: 1, life: rnd(1, 2.2), c: ink(FIR, 3 + (Math.random() * 4 | 0))})); }
});
sighting('snapped', {title: 'RANDOM FOREST, PRUNED', about: 'The storm broke the top off one of the big evergreens.', clue: 'THE BIG EVERGREENS DO NOT LIKE FLOODS.', on: () => clock - SNAPPED.seen < 1});   // only once it has gone down, and only if it could be seen
