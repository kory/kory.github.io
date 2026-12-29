/* ---------- the angel's hallucination, after dark: the sky, and only the sky, turns into a Van Gogh, slowly, and slowly back. (By day everything just sways, and is very sure of itself: that part is in tricks.js) ---------- */
const deepness = t => playing(dream, t) ? during(t - dream.at, dream.stay, 4, 4) * smooth(.5, 1, NIGHT.level) : 0;
const NIGHTBLUES = [0x101c4c, 0x1a3478, 0x24509c, 0x3a72b8, 0x5e9aca, 0x96c4d4, 0xcfe0b8], STARLIGHT = [0xb8681c, 0xe09a26, 0xf4c63c, 0xfbe27a, 0xfff4c0, 0xfffbe4, 0xfffbe4], PAINTS = [NIGHTBLUES, STARLIGHT].map(l => l.map(c => pack(rgb(c))));
// the two great whirls, and the stars: across, down, how big (of the sky's height), which way round, how much gold
const WHIRLS = [[.43, .46, .5, 1, .16], [.61, .66, .36, -1, .1], [.2, .3, .3, 1, .9], [.86, .26, .36, -1, 1], [.07, .66, .2, 1, .9], [.33, .13, .15, -1, .95], [.55, .15, .17, 1, .95], [.71, .2, .14, 1, .9], [.77, .7, .18, -1, .9], [.95, .72, .17, 1, .9], [.28, .72, .16, -1, .9]];
let canvas = null; function stretch(h) {             // which whirl each dot of sky belongs to, worked out once: how far round it, how far out
  if (canvas && canvas.w === W && canvas.h === h) return canvas; const n = W * h, own = new Int8Array(n).fill(-1), out = new Float32Array(n), round = new Float32Array(n), wide = Math.min(1, W / 330);
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { let best = 0; WHIRLS.forEach(([u, v, r], k) => { const R = r * Math.min(h, 150) * (k < 2 ? 1.05 : .95) * (.55 + wide * .45), dx = (x - u * W) / (k < 2 ? 1.45 : 1), dy = y - v * h, q = Math.hypot(dx, dy), near = 1 - q / R; if (near > best) { best = near; const i = y * W + x; own[i] = k; out[i] = q; round[i] = Math.atan2(dy, dx) / TURN; } }); }
  return canvas = {w: W, h, own, out, round};
}
function dreamSky(t) {
  const deep = deepness(t); if (deep <= 0) return; const h = Math.min(H, HORIZON + oy + 2), a = t - dream.at, {own, out, round} = stretch(h), l = 8 * deep | 0; if (!l) return;
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = own[i]; let band, along, tone, gold = 0; if (k >= 0) {                      // strokes going round and round
      const q = out[i], [, , , way, warm] = WHIRLS[k], arm = k < 2 ? round[i] * 2 * way : 0, s = q / 2.6 - arm * 2 + a * (k < 2 ? .35 : 0); band = Math.floor(s) + k * 50; along = round[i] * Math.max(5, Math.round(q * .75)) * way - a * (1.1 + 5 / (q + 6));
      tone = k < 2 ? 3.2 + Math.sin(s * 1.05) * 2.3 : Math.max(0, 6.4 - q * .3); gold = warm * (k < 2 ? (q < 7 ? 6 : 1) : q < 5 ? 9 : 1.5 - q * .055 + (band & 1 ? .25 : -.2));
    } else { const wave = y + Math.sin(x * .021 + a * .35) * 9 + Math.sin(x * .05 - a * .5 + y * .03) * 4, s = wave / 2.7; band = Math.floor(s) + 700; along = x / 9 - a * 1.5 + band * .37; tone = 1.5 + Math.sin(wave * .085 + 1) * 1.2 + y / h * 1.6; }   // and the wind between them, rolling by
    const dab = Math.floor(along + cell(band, 250)), grain = cell(dab, band & 1023), edge = mod(along + cell(band, 250), 1), q = clamp(Math.round(tone + (grain - .5) * 2.4 - (edge < .1 ? .8 : 0)), 0, 6); put(x, y, PAINTS[gold > .35 + grain * .5 ? 1 : 0][gold > 5 ? 5 : q], l);
  }
}
// by day the colours go a little wrong instead
const trippy = c => { const [r, g, b] = bytes(c); return pack(mix([r, g, b], [g, b, r], .8)); };
