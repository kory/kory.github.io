/* ---------- the engine: everything here would work just as well in some other scene ---------- */
// laying things on the screen. l is how solid, 0 to 16
const put = (x, y, c, l = 16) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) { const i = y * W + x; buf[i] = l >= 16 ? c : blend(buf[i], c, l); } };
const blit = (p, x, y, inks, d = 1) => { for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const v = p.d[b * p.w + a]; if (v) put(x + d * (a - p.ox), y + b - p.oy, inks[v]); } };   // d = -1 lays it down mirrored
const cast = (p, x, y, d) => blit(p, Math.round(x), y, FLUT, d), stamp = (p, x, y) => blit(p, x, y, LUT);   // people and animals; things
// finished paint, w by h, with its corner at left, top; rows above `first` are known to be empty
const paste = (paint, w, h, left, top, first = 0) => { const x0 = Math.max(0, -left), x1 = Math.min(w, W - left); for (let y = Math.max(first, -top); y < Math.min(h, H - top); y++) { const from = y * w, to = (y + top) * W + left; for (let x = x0; x < x1; x++) { const c = paint[from + x]; if (c) buf[to + x] = c; } } };
const dots = (x, y, spots, c, l) => { for (const [a, b] of spots) put(x + a, y + b, c, l); }, CROSS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const onScreen = (x, left, right = left) => x >= -left && x <= W + right;
// soft light, dithered: strength(i, j) for every dot in the box around x, y. u, v: where the dither starts, so it can stay put while the light moves
const glow = (x, y, [x0, x1, y0, y1], c, strength, u = 0, v = 0) => { for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const l = strength(i, j) + bay(u + i | 0, v + j | 0) - .6 | 0; if (l > 0) put(x + i, y + j, c, l); } };

// clicking. Every frame notes where things are; a click finds the topmost one
let ZONES = [], sayings = [], bits = []; const poked = {}, zone = (name, x0, y0, x1, y1, inks) => ZONES.push({name, x0, y0, x1, y1, inks}), ago = name => clock - (poked[name] ?? -99);
const zoneAt = (name, x, y, wide, up, down) => zone(name, x - wide, y - up, x + wide, y + down);   // around somebody's feet
const zoneOf = name => ZONES.find(z => z.name === name), middle = z => (z.x0 + z.x1) / 2;
const spotAt = (name, off, x0, y0, x1, y1, inks) => zone(name, x0 - off, y0 + oy, x1 - off, y1 + oy, inks);
function findZone(x, y) {
  for (let i = ZONES.length - 1; i >= 0; i--) { const z = ZONES[i]; if (x < z.x0 || x > z.x1 || y < z.y0 || y > z.y1) continue; if (z.inks) { let hit = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) hit += z.inks.has(buf[(y + b | 0) * W + (x + a | 0)]); if (hit < 2) continue; } return z; } return null;
}

// anything that opens: flip() it when clicked, and since() tells how long ago that was. It shuts itself if forgotten
const hinge = secs => ({open: false, at: -99, secs}), flip = h => { h.open = !h.open; h.at = clock; return h.open; };
const since = (h, t) => { if (h.open && t - h.at > h.secs) { h.open = false; h.at = t; } return t - h.at; };

// speech
const FONT = {'C': '011100100100011', 'J': '001001001101010', 'M': '101111111101101', 'Q': '010101101110011', 'R': '110101110101101', 'S': '011100010001110', 'U': '101101101101111', 'V': '101101101101010', 'X': '101101010101101', 'Y': '101101010010010', 'Z': '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110', '.': '000000000000010', ',': '000000000010100', '?': '110001010000010', '\'': '010010000000000', '+': '000010111010000', '-': '000000111000000', A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', N: '110101101101101', O: '010101101101010', P: '110101110100100', T: '111010010010010', W: '101101101111101', '!': '010010010000010', ' ': '000000000000000'};
const said = {}, nextLine = (list, key) => list[said[key] = ((said[key] ?? -1) + 1) % list.length];   // takes turns
const wrap = text => { const out = ['']; for (const word of text.split(' ')) { const last = out[out.length - 1]; if (last && last.length + word.length > 21) out.push(word); else out[out.length - 1] = last ? last + ' ' + word : word; } return out; };
const say = (text, name, wait = 0, dx = 0, dy = 0, spot = null) => { sayings = sayings.filter(b => b.name !== name || wait); sayings.push({text, lines: wrap(text), name, t0: clock + wait, life: text.length < 12 ? 1.7 : 2 + text.length * .06, dx, dy, spot}); };

// sparks, petals, smoke, hearts
const rnd = (a, b) => a + Math.random() * (b - a);
const burst = (x, y, n, make) => { for (let i = 0; i < n; i++) bits.push(Object.assign({x, y, vx: 0, vy: 0, g: 0, life: 1.4, t0: clock, c: 0, s: 1}, make(i, i / n * TURN))); };
const spray = (x, y, n, [x0, x1], [y0, y1], colours, more) => burst(x, y, n, i => ({vx: rnd(x0, x1), vy: rnd(y0, y1), c: colours[i % colours.length], ...more}));   // up and out
const sparkle = (x, y, n, [slow, fast], [brief, long], rise = v => v) => burst(x, y, n, (_, a) => ({vx: Math.cos(a) * rnd(slow, fast), vy: rise(Math.sin(a) * rnd(slow, fast)), life: rnd(brief, long), c: ink(LAMP, 7), twinkle: 1}));   // all around
const hearts = (x, y) => burst(x, y, 5, () => ({x: x + rnd(-9, 9), y: y - rnd(0, 5), vy: rnd(-18, -11), vx: rnd(-3, 3), life: 1.6, c: folk(K.PINK, 6), heart: 1}));
const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], heart = (x, y, c, solid = 1) => HEART.forEach((row, j) => [...row].forEach((ch, i) => ch === 'x' && bay(x + i | 0, y + j | 0) < solid && put(x + i, y + j, c)));   // solid below 1 lets it dissolve
function reactions(t) {
  bits = bits.filter(b => t - b.t0 < b.life); for (const b of bits) { const a = Math.max(0, t - b.t0), x = b.x + b.vx * a + (b.sway ? Math.sin(a * 5 + b.x) * 3 : 0), y = b.y + b.vy * a + b.g * a * a / 2, left = 1 - a / b.life;
    if (b.star) { const c = pack([255, 250, 224]); for (let i = 0; i < 22; i++) if (i < a * 90) put(x - b.vx * i * .011, y - b.vy * i * .011, c, clamp((1 - i / 22) * 16 * Math.min(1, left * 2.4), 0, 16) | 0); dots(x, y, CROSS.slice(0, 2), c, 9); }
    else if (b.bird) { const f = Math.sin(a * 22) > 0; dots(x, y, [[0, 0], [-1, 0], [1, 0], [-2, 0]], ink(NAVY, 6)); put(x - 3, y, ink(DAFF, 6)); for (const k of [0, 1]) put(x + k, y + (f ? -1 : 1), ink(NAVY, 7)); if (f) put(x + 1, y - 2, ink(NAVY, 7)); }
    else if (b.heart) { if (left > .15) heart(x - 2, y, b.c); }
    else if (!b.twinkle || Math.sin(a * 20 + b.vx) > -.4) { for (let j = 0; j < (b.s > 1 && left > .3 ? 2 : 1); j++) put(x + j, y, b.c, left < .25 ? 8 : 16); if (b.twinkle && left > .5) dots(x, y, CROSS, b.c, 9); } }
  sayings = sayings.filter(b => t - b.t0 < b.life); const paper = pack([255, 246, 230]), dark = pack([58, 32, 58]);
  for (const b of sayings) { const a = t - b.t0; if (a < 0) continue; const z = zoneOf(b.name); if (!z) continue; const at = b.spot || [middle(z), z.y0], w = Math.max(...b.lines.map(l => l.length)) * 4 + 5, tall = b.lines.length * 7 + 4, pop = a < .12 ? 2 : 0, x = Math.round(clamp(at[0] - w / 2 + b.dx, 1, W - w - 1)), y = Math.round(Math.max(1, at[1] - tall - 4 + b.dy + pop)), faint = b.dx ? 9 : 16; for (let j = 0; j < tall; j++) for (let i = 0; i < w; i++) if (!((i === 0 || i === w - 1) && (j === 0 || j === tall - 1))) put(x + i, y + j, paper, faint); if (!b.dx) for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) put(clamp(at[0], x + 3, x + w - 5) + i, y + tall + j, paper); b.lines.forEach((line, n) => [...line].forEach((ch, k) => { const g = FONT[ch] || FONT['?']; for (let i = 0; i < 15; i++) if (g[i] === '1') put(x + 3 + k * 4 + i % 3, y + 3 + n * 7 + (i / 3 | 0), dark, faint); })); }
}
