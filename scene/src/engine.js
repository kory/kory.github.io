/* ---------- the engine: everything here would work just as well in some other scene ---------- */
// laying things on the screen. l is how solid, 0 to 16
let mirror = 0; const facing = (turned, x, w, draw) => { if (turned) mirror = 2 * x + w - 1; draw(); mirror = 0; };   // turned: everything drawn in there comes out back to front, moving parts and all
const put = (x, y, c, l = 16) => { x |= 0; y |= 0; if (mirror) x = mirror - x; if (x >= 0 && y >= 0 && x < W && y < H) { const i = y * W + x; buf[i] = l >= 16 ? c : blend(buf[i], c, l | 0); } };
// lights in the sky: the moon, fireworks, an afterburner. Each source says every frame what it gives: [x on the screen, its tint from 0 to 1, how strong]. The whole street is washed in it (see skyWash), and whoever is out there gets a bright edge on the side that faces it
const SKYLIGHTS = [], casts = source => { SKYLIGHTS.push(source); }; let SHINE = []; const lookUp = (t, L) => { SHINE = SKYLIGHTS.flatMap(source => source(t, L)).filter(([, , strong]) => strong > .01); };
const rims = x => { if (mirror) x = mirror - x; const gain = lerp(5, 21, NIGHT.level); return SHINE.map(([u, tint, strong]) => [Math.min(12, strong * gain / (1 + ((u - x) / 190) ** 2)), pack(tint.map(v => 80 + v * 175)), (u > x ? 1 : -1) * (mirror ? -1 : 1)]).filter(([l]) => l >= 1); };
const blit = (p, x, y, inks, d = 1) => {
  const lit = SHINE.length ? rims(x) : SHINE, {w, h, ox, oy: foot} = p, q = p.d; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
    const v = q[b * w + a]; if (!v) continue; let c = inks[v];
    if (lit.length) { const top = !b || !q[(b - 1) * w + a]; for (const [l, tint, side] of lit) { const n = a + side * d; if (top) c = blend(c, tint, l | 0); else if (n < 0 || n >= w || !q[b * w + n]) c = blend(c, tint, l * .7 | 0); } }
    put(x + d * (a - ox), y + b - foot, c);
  }
};   // d = -1 lays it down mirrored
const cast = (p, x, y, d) => { if (clock - party < 14) { y -= Math.round(Math.abs(Math.sin(clock * 7 + x * .05)) * 4); if (clock * 3.5 & 1 && Math.abs(p.w / 2 - p.ox) < p.w * .2) d = -d; } blit(p, Math.round(x), y, NIGHT.level && p.w < 90 ? lamplight(x, y) : FLUT, d); },   // everybody dances when there's a party
  stamp = (p, x, y) => blit(p, x, y, LUT);   // people and animals; things
// finished paint, w by h, with its corner at left, top; rows above `first` are known to be empty
const paste = (paint, w, h, left, top, first = 0) => { const x0 = Math.max(0, -left), x1 = Math.min(w, W - left); for (let y = Math.max(first, -top); y < Math.min(h, H - top); y++) { const from = y * w, to = (y + top) * W + left; for (let x = x0; x < x1; x++) { const c = paint[from + x]; if (c) buf[to + x] = c; } } };
const dots = (x, y, spots, c, l) => { for (const [a, b] of spots) put(x + a, y + b, c, l); }, CROSS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
// draw something, but let it show only between x0 and x1: somebody going through a door, say. The rest of the picture stays as it was, up to 20 dots around
const within = (x0, x1, y0, y1, draw) => {
  x0 = Math.round(x0); x1 = Math.round(x1); const a = clamp(x0 - 20, 0, W), b = clamp(x1 + 20, 0, W), kept = []; for (let y = clamp(Math.round(y0), 0, H); y < clamp(Math.round(y1), 0, H); y++) kept.push([y, buf.slice(y * W + a, y * W + b)]);
  draw(); for (const [y, row] of kept) for (let x = a; x < b; x++) if (x < x0 || x >= x1) buf[y * W + x] = row[x - a];
};
const onScreen = (x, left, right = left) => x >= -left && x <= W + right;
// soft light, dithered: strength(i, j) for every dot in the box around x, y. u, v: where the dither starts, so it can stay put while the light moves
const glow = (x, y, [x0, x1, y0, y1], c, strength, u = 0, v = 0) => { for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const l = strength(i, j) + bay(u + i | 0, v + j | 0) - .6 | 0; if (l > 0) put(x + i, y + j, c, l); } };
const halo = (x, y, rx, ry, c, strong, u, v) => glow(x, y, [-rx | 0, rx | 0, -ry | 0, ry | 0], c, (i, j) => (1 - Math.hypot(i / rx, j / ry)) * strong, u, v);   // the round kind

// clicking. Every frame notes where things are; a click finds the topmost one
let ZONES = [], sayings = [], bits = []; const poked = {}, zone = (name, x0, y0, x1, y1, inks) => ZONES.push({name, x0, y0, x1, y1, inks}), ago = name => clock - (poked[name] ?? -99);
const zoneAt = (name, x, y, wide, up, down) => zone(name, x - wide, y - up, x + wide, y + down);   // around somebody's feet
const zoneOf = name => ZONES.find(z => z.name === name), middle = z => (z.x0 + z.x1) / 2;
const spotAt = (name, off, x0, y0, x1, y1, inks) => zone(name, x0 - off, y0 + oy, x1 - off, y1 + oy, inks);
// Leaves and blossoms (zones with inks) never get in the way: whoever is behind them comes first. A near miss counts too
function findZone(x, y) {
  const over = (z, miss) => x >= z.x0 - miss && x <= z.x1 + miss && y >= z.y0 - miss && y <= z.y1 + miss, top = test => { for (let i = ZONES.length - 1; i >= 0; i--) if (test(ZONES[i])) return ZONES[i]; return null; };
  const painted = z => { let hit = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) hit += z.inks.has(buf[(y + b | 0) * W + (x + a | 0)]); return hit > 1; };
  const hidden = z => z.behind !== undefined && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => mid.at(x + a + z.behind | 0, y + b - oy | 0));   // behind a house or a tree. A wire or a pole is too thin to count
  return top(z => !z.inks && over(z, 0) && !hidden(z)) || top(z => z.inks && over(z, 0) && painted(z)) || top(z => !z.inks && over(z, 3) && !hidden(z));
}

// anything that opens: flip() it when clicked, and since() tells how long ago that was. It shuts itself if forgotten
const hinge = secs => ({open: false, at: -99, secs}), flip = h => { h.open = !h.open; h.at = clock; return h.open; };
const since = (h, t) => { if (h.open && t - h.at > h.secs) { h.open = false; h.at = t; } return t - h.at; };
const ajar = (h, t, rise, fall = rise, late = 0) => { const a = since(h, t); return h.open ? smooth(late, rise, a) : 1 - smooth(0, fall, a); };   // how far open, 0 to 1
