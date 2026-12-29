/* ---------- who says what, and what happens when you click ---------- */
let lampOn = true;
const inkOf = m => new Set(Array.from({length: 8}, (_, q) => ink(m, q))), PINKS = new Set(), ROSES = new Set(), GREENS = new Set(), MAPLES = new Set();
function recolour() {                                // which colours count as blossom or leaf when you click; they change at night
  const rosy = Array.from({length: 8}, (_, q) => folk(K.PINK, q)); for (const [set, ...from] of [[PINKS, inkOf(BLOOM), inkOf(WHITE)], [ROSES, rosy], [GREENS, inkOf(LEAF)], [MAPLES, inkOf(LEAF), inkOf(CLAY)]]) { set.clear(); for (const c of from) for (const v of c) set.add(v); }
}
recolour();
// until the first click: somebody lets on that everything here can be clicked, and now and then something glints
let tried = false, tellAt = .3, glintAt = .5;
const invite = () => {
  const near = ZONES.filter(z => !z.inks && z.x0 > 12 && z.x1 < W - 12 && z.y1 < H - 4 && !/peaks|window|star|door/.test(z.name)), who = somebody();
  if (clock > tellAt && who) { idly(`PSST! ${TAP} ON ANYTHING!`, who); sayings[sayings.length - 1].life = 9; tellAt = clock + 28; hush(); }
  if (clock > glintAt && near.length) { const z = near[Math.random() * near.length | 0]; sparkle(middle(z), z.y0 + 2, 7, [5, 12], [.7, 1.2]); glintAt = clock + .9; }
};
// after that, whoever is around lets slip where the good ones are: what to click, how often it takes, and the hint. Only what's in view and hasn't been found yet, and it glints while they say it
const presses = {}, visible = z => z && onScreen(middle(z), -10) && z.y1 > 4 && z.y0 < H - 6, somebody = (free = () => true) => ['kory', 'picnic', 'patio1', 'patio0'].find(n => visible(zoneOf(n)) && free(n)), zoneLike = name => ZONES.find(z => (z.name === name || z.name.replace(/\d+$/, '') === name) && visible(z)); let nudgeAt = 9, told = [];
const nudge = () => {
  if (clock < nudgeAt) return; const open = HINTS.filter(h => (!h.when || h.when()) && (presses[h.name] || 0) < h.times && zoneLike(h.name)), fresh = open.filter(h => !told.includes(h)), from = fresh.length ? fresh : open, pick = told.length && from.find(h => h.passing) || from[0]; if (!pick) { nudgeAt = clock + 5; return; }
  const who = somebody(n => !n.startsWith(pick.name) && !sayings.some(b => b.name === n && b.t0 <= clock)); if (!who) { nudgeAt = clock + 1; return; }
  if (!fresh.length) told = []; told.push(pick); idly(pick.text, who); sayings[sayings.length - 1].life += 2; const z = zoneLike(pick.name); for (const wait of [.3, 1.5, 2.7]) sparkle(middle(z), z.y0 + 3, 9, [8, 18], [.7, 1.2], undefined, wait); nudgeAt = clock + 14;
};
const quiet = () => { if (!showtime()) return false; sayings = sayings.filter(b => !b.idle); chatAt = Math.max(chatAt, clock + 4); nudgeAt = Math.max(nudgeAt, clock + 6); return true; };   // no thinking out loud and no hints during a gag, and whoever was in the middle of that stops
const idly = (...what) => { say(...what); sayings[sayings.length - 1].idle = true; };
let chatAt = 4; const chatter = () => { if (quiet()) return; if (!tried) invite(); nudge(); if (clock < chatAt) return; const near = ZONES.filter(z => TALK[z.name] && z.x0 > 24 && z.x1 < W - 24); if (!near.length || sayings.some(b => TALK[b.name])) { chatAt = clock + 2; return; } const z = near[Math.random() * near.length | 0]; idly(nextLine(TALK[z.name], z.name), z.name); if (z.name === 'baby') poked.baby = clock; chatAt = clock + rnd(12, 18); };   // now and then somebody thinks out loud
// the garden itself
clicks({
  window({i}) { const l = LIGHTS[i]; l[5] = !l[5]; l.at = clock; },
  lamp() { lampOn = !lampOn; },
  bench: lines('BEST SEAT IN WEST SEATTLE.', 'CREAK...', 'SIT. STAY. ENJOY THE SUNSET.'),
  urn({z, cx}) { spray(cx, z.y0 + 4, 24, [-20, 20], [-46, -22], paints(6, TULIP, DAFF, LILAC, BLOOM), {g: 60, life: 1.5, s: 2}); },
  blossom: shed(BLOOM),
  blossom1: shed(WHITE),
  leaves: shed(LEAF),
  leaves2: shed(CLAY),
});
function poke(x, y) {
  if (!tried) cv.parentNode.classList.add('played'); tried = back.stale = true; const z = findZone(x, y); if (!z) { if (y < HORIZON + oy - 62) burst(x, y, 1, () => ({vx: rnd(70, 110) * (Math.random() < .5 ? -1 : 1), vy: rnd(24, 40), life: 1.1, star: 1})); return; }   // empty sky: a shooting star
  const n = z.name, [, kind, i] = n.match(/^(\D+)(\d*)$/), does = CLICK[n] || CLICK[kind]; poked[n] = clock; presses[n] = (presses[n] || 0) + 1; if (kind !== n) presses[kind] = (presses[kind] || 0) + 1; nudgeAt = Math.max(nudgeAt, clock + 7); if (does) does({n, i, z, cx: middle(z), cy: (z.y0 + z.y1) / 2, x, y});
}
