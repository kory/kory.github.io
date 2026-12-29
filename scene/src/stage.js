/* ---------- the stage: what is going on, who says what, and the sparks that fly ---------- */
// everything that happens for a while: when it began, and how long it lasts
const act = (stay, more) => ({at: -99, stay, ...more}), playing = (a, t = clock) => t >= a.at && t - a.at < a.stay;
// whatever pulls over when you click it, as often as you like. The road's own clock waits meanwhile, so whoever comes next is never early
const BRAKE = 1.3, stops = act, road = {lost: 0, stop: stops(BRAKE)};
const hail = stop => { const was = road.stop; if (clock >= was.at && clock - was.at < was.stay) return false; if (clock >= was.at) road.lost += was.stay - BRAKE; road.stop = stop; stop.at = clock; return true; };   // false while somebody is still standing there
const roadTime = t => { const {at, stay} = road.stop, a = t - at, ease = u => BRAKE * (u ** 3 - u ** 4 / 2); return t - road.lost - (a <= 0 ? 0 : a < BRAKE ? ease(a / BRAKE) : a < stay - BRAKE ? a - BRAKE / 2 : stay - BRAKE - ease(clamp((stay - a) / BRAKE))); };
const SIREN = pack([255, 80, 70]);

// speech
const FONT = {'"': '55000', '%': '51245', ':': '02020', '(': '24442', ')': '21112', C: '34443', J: '11152', M: '57755', Q: '25563', R: '65655', S: '34216', U: '55557', V: '55552', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716', '.': '00002', ',': '00024', '?': '61202', '\'': '22000', '+': '02720', '-': '00700', A: '25755', B: '65656', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', K: '55655', L: '44447', N: '65555', O: '25552', P: '65644', T: '72222', W: '55575', '!': '22202', ' ': '00000'};   // five rows a letter, each the three dots of one octal digit
// who says what next. Most people take their lines in order; vehicles, boats and flags shuffle theirs like a deck of cards: all of them once, in any order, before any comes up again
const said = {}, decks = {}, MIXED = /^(car|firetruck|police|ambulance|cases|garbage|schoolbus|delorean|flag|sail|watertaxi)/;
const nextLine = (list, key) => {
  if (!MIXED.test(key)) return list[said[key] = ((said[key] ?? -1) + 1) % list.length]; const deck = decks[key] ||= []; if (!deck.length) { deck.push(...shuffled(list.map((_, i) => i))); if (deck.length > 1 && deck[deck.length - 1] === said[key]) deck.reverse(); } return list[said[key] = deck.pop()];
};
// spell something out, dot by dot, in the little font: 4 dots across per letter, 5 high
const letters = (text, x, y, dot) => [...text].forEach((ch, n) => [...(FONT[ch] || FONT['?'])].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row >> 2 - i & 1) dot(x + n * 4 + i, y + j); }));
const wrap = text => { const out = ['']; for (const word of text.split(' ')) { const last = out[out.length - 1]; if (last && last.length + word.length > 21) out.push(word); else out[out.length - 1] = last ? last + ' ' + word : word; } return out; };
// where the page's own words and buttons are, in the picture's dots, so that nobody talks behind them
let posted = [], postedAt = -9; const signs = t => {
  if (t >= postedAt && t - postedAt < 1) return posted; postedAt = t; const r = cv.getBoundingClientRect(); return posted = [...document.querySelectorAll('h1, nav a, .more, .tip')].filter(e => getComputedStyle(e).opacity > .1).map(e => { const q = e.getBoundingClientRect(); return [(q.left - r.left) / r.width * W - 2, (q.top - r.top) / r.height * H - 2, (q.right - r.left) / r.width * W + 2, (q.bottom - r.top) / r.height * H + 2]; });
};
// a gag has the stage to itself. Anything with a line still to come holds it until that line is over, and so does whatever has pulled over or been sent for: a new gag gets this for free. hold is for the few without words
const STAGE = {until: -99}, hold = secs => { STAGE.until = Math.max(STAGE.until, clock + secs); }, showtime = () => clock < STAGE.until || clock < road.stop.at + road.stop.stay || !!GUEST.now || GUEST.next.length > 0;
const say = (text, name, wait = 0, dx = 0, dy = 0, spot = null, beside = 0) => {   // beside: -1 puts the words to the left of it, 1 to the right
  sayings = sayings.filter(b => b.name !== name || wait || b.t0 > clock); sayings.push({text, lines: wrap(text), name, t0: clock + wait, life: text.length < 12 ? 1.7 : 2 + text.length * .06, dx, dy, spot, beside}); if (wait) hold(wait + sayings[sayings.length - 1].life); };

// a scene is a list of lines: [who, what, how many seconds in]. A whole show can be called off again by its name
const play = (script, wait = 0, show) => { for (const [who, what, at = 0, ...where] of script) { say(what, who, wait + at, ...where); sayings[sayings.length - 1].show = show; } }, callOffLines = show => { sayings = sayings.filter(b => b.show !== show); STAGE.until = clock; };

// a gag that starts by itself, every so many seconds. If another one is on, it waits in the wings
const onCue = (a, t) => { a.next ??= a.every; if (t < a.next || showtime()) return false; a.at = t; a.next = t + a.every; hold(a.stay); return true; };

const counted = {}, every = (name, n) => (counted[name] = (counted[name] || 0) + 1) % n === 0;   // true on every nth click
const takeTurns = (n, list, wait, deck = n) => say(nextLine(list, deck), n, wait);   // deck: whose turn it is, if one character has several sets of lines
// a warning, another warning, and then the big one; and round again. Each warning is a line for n, or something to do
const buildUp = (key, n, warnings, finale) => { const i = counted[key] = (counted[key] || 0) + 1, step = (i - 1) % (warnings.length + 1), w = warnings[step]; if (step === warnings.length) finale(); else if (typeof w === 'string') say(w, n); else w(); };
const speak = ({n}) => { if (sayings.some(b => b.name === n && b.t0 > clock && b.t0 - clock < 3)) return; takeTurns(n, TALK[n] || GREET); hush(); }, hush = () => { chatAt = Math.max(chatAt, clock + 9); };   // and nobody interrupts for a while
const lines = (...list) => ({n}) => takeTurns(n, list), dearly = (...list) => ({n, z, cx}) => { takeTurns(n, list); hearts(cx, z.y0); }, swings = (h, opening, closing, wait = 0) => ({n}) => { const open = flip(h); say(open ? opening : closing, n, open ? wait : 0); };
const shed = m => ({x, y}) => burst(x, y, 34, () => ({x: x + rnd(-22, 22), y: y + rnd(-14, 14), vx: rnd(-16, 16), vy: rnd(-16, 6), g: 26, sway: 1, life: rnd(1.6, 2.8), c: ink(m, 3 + (Math.random() * 5 | 0)), s: 2}));
const toots = (text, x, y, drift, q) => ({n, z}) => { say(text, n, 0, 0, 0, null, z.x0 > 40 ? -1 : 1); spray(x(z), z.y0 + y, 12, drift, [-16, -5], [ink(SIDE, q)], {life: 2, s: 2}); };   // the words go beside the smoke, not over it
const paints = (q, ...m) => m.map(m => ink(m, q));

// what happens when you click it: by its own name first (car6), then by its kind (car). Each gets n (name), i (its number), z (area), cx, cy (its middle), x, y (the click)
// Every file brings its own: clicks({name: what to do, ...})
const CLICK = {}, clicks = more => { Object.assign(CLICK, more); };
// what is worth finding: its name, how many clicks it takes, and what somebody lets slip about it. passing: not here for long, so it goes before the others; first: 1 is told before 2; when: only then
const TAP = matchMedia('(pointer: coarse)').matches ? 'TAP' : 'CLICK', HINTS = [], hintAt = (name, times, text, more) => { HINTS.push({name, times, text, first: 99, ...more}); HINTS.sort((a, b) => a.first - b.first); };
// who drives by now and then: how many seconds until the next one may come, the speed, how to draw it, and if need be how long it is (long), and whether it stays home at night (daytime)
const DRIVERS = [], drives = vehicle => { DRIVERS.push(vehicle); };
// where in the picture something belongs, from back to front: mountains, behindFerry, sea, houses, lawn, farPavement, road, kerb, pavement, path, hands, air, light. render.js says what stands around it
const PLACES = {}, onto = (where, draw, depth = 0) => { (PLACES[where] ||= []).push({draw, depth}); PLACES[where].sort((a, b) => a.depth - b.depth); }, drawOnto = (where, ...at) => { for (const {draw} of PLACES[where] || []) draw(...at); };   // depth: the higher, the nearer

// sparks, petals, smoke, hearts
const rnd = (a, b) => a + Math.random() * (b - a);
const burst = (x, y, n, make) => { for (let i = 0; i < n; i++) bits.push(Object.assign({x, y, vx: 0, vy: 0, g: 0, life: 1.4, t0: clock, c: 0, s: 1}, make(i, i / n * TURN))); };
const spray = (x, y, n, [x0, x1], [y0, y1], colours, more) => burst(x, y, n, i => ({vx: rnd(x0, x1), vy: rnd(y0, y1), c: colours[i % colours.length], ...more}));   // up and out
const sparkle = (x, y, n, [slow, fast], [brief, long], rise = v => v, wait = 0) => burst(x, y, n, (_, a) => ({t0: clock + wait, vx: Math.cos(a) * rnd(slow, fast), vy: rise(Math.sin(a) * rnd(slow, fast)), life: rnd(brief, long), c: ink(LAMP, 7), twinkle: 1}));   // all around
const hearts = (x, y) => burst(x, y, 5, () => ({x: x + rnd(-9, 9), y: y - rnd(0, 5), vy: rnd(-18, -11), vx: rnd(-3, 3), life: 1.6, c: folk(K.PINK, 6), heart: 1}));
const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], heart = (x, y, c, solid = 1) => HEART.forEach((row, j) => [...row].forEach((ch, i) => ch === 'x' && bay(x + i | 0, y + j | 0) < solid && put(x + i, y + j, c)));   // solid below 1 lets it dissolve
function reactions(t) {
  bits = bits.filter(b => t - b.t0 < b.life); for (const b of bits) { const a = Math.max(0, t - b.t0), x = b.x + b.vx * a + (b.sway ? Math.sin(a * 5 + b.x) * 3 : 0), y = b.y + b.vy * a + b.g * a * a / 2, left = 1 - a / b.life;
    if (b.star) { const c = pack([255, 250, 224]); for (let i = 0; i < 22; i++) if (i < a * 90) put(x - b.vx * i * .011, y - b.vy * i * .011, c, clamp((1 - i / 22) * 16 * Math.min(1, left * 2.4), 0, 16) | 0); dots(x, y, CROSS.slice(0, 2), c, 9); }
    else if (b.trail) {                              // a firework: each spark slows, droops and drags a glowing tail
      if (t < b.t0) continue; if (b.flash && a < 1.2) halo(b.x, b.y, 26, 22, b.c, 7 * smooth(0, .3, a) * (1 - smooth(.3, 1.2, a)), 0, 0); for (let i = b.trail; i >= 0; i--) { const u = a - i * .03; if (u < 0) continue; const k = b.drag ? (1 - Math.exp(-u * 2.4)) / 2.4 : u, X = b.x + b.vx * k, Y = b.y + b.vy * k + b.g * u * u / 2, l = (1 - i / (b.trail + 1)) * 16 * Math.min(1, left * 2.2) | 0; put(X, Y, i ? b.c : pack([255, 250, 235]), l); if (i < 4) put(X + 1, Y, b.c, l * .8 | 0); }
    }
    else if (b.bird) { const f = Math.sin(a * 22) > 0; dots(x, y, [[0, 0], [-1, 0], [1, 0], [-2, 0]], ink(NAVY, 6)); put(x - 3, y, ink(DAFF, 6)); for (const k of [0, 1]) put(x + k, y + (f ? -1 : 1), ink(NAVY, 7)); if (f) put(x + 1, y - 2, ink(NAVY, 7)); }
    else if (b.heart) { if (left > .15) heart(x - 2, y, b.c); }
    else if (!b.twinkle || Math.sin(a * 20 + b.vx) > -.4) { for (let j = 0; j < (b.s > 1 && left > .3 ? 2 : 1); j++) put(x + j, y, b.c, left < .25 ? 8 : 16); if (b.twinkle && left > .5) dots(x, y, CROSS, b.c, 9); } }
  sayings = sayings.filter(b => t - b.t0 < b.life); const paper = pack([255, 246, 230]), dark = pack([58, 32, 58]);
  for (const b of sayings) { const a = t - b.t0; if (a < 0 || !b.dx && sayings.some(o => o.name === b.name && !o.dx && o.t0 > b.t0 && o.t0 <= t)) continue; const z = zoneOf(b.name); if (!z) continue; const s = b.beside, at = b.spot || [s ? s < 0 ? z.x0 + 5 : z.x1 - 5 : middle(z), z.y0 + (s ? 3 : 0)], w = Math.max(...b.lines.map(l => l.length)) * 4 + 5, tall = b.lines.length * 7 + 4, pop = a < .12 ? 2 : 0; let x = Math.round(clamp(at[0] - (s ? s < 0 ? w - 4 : 4 : w / 2) + b.dx, 1, W - w - 1)), under = b.spot && b.spot[2], y = Math.round(Math.max(1, (under ? at[1] : at[1] - tall - 4) + b.dy + pop)), aside = false;
    for (const [x0, y0, x1, y1] of signs(t)) if (x < x1 && x + w > x0 && y < y1 && y + tall + 3 > y0) { if (y0 > H / 2) y = Math.round(y0 - tall - 5); else { y = Math.round(y1 + 3); if (y + tall > z.y0) { aside = true; x = Math.round(z.x1 + 5 + w < W ? z.x1 + 5 : z.x0 - 5 - w); } } }   // under the menu: beside whoever is talking, instead of above
    const faint = b.dx ? 9 : 16; for (let j = 0; j < tall; j++) for (let i = 0; i < w; i++) if (!((i === 0 || i === w - 1) && (j === 0 || j === tall - 1))) put(x + i, y + j, paper, faint); if (aside) { const left = x > z.x0; for (let j = 0; j < 3; j++) for (let i = -j; i <= j; i++) put(left ? x - 3 + j : x + w + 2 - j, y + 6 + i, paper); } else if (!b.dx) for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) put(clamp(at[0], x + 3, x + w - 5) + i + (s < 0 ? j : 0), under ? y - 1 - j : y + tall + j, paper); b.lines.forEach((line, n) => letters(line, x + 3, y + 3 + n * 7, (u, v) => put(u, v, dark, faint))); }
}
