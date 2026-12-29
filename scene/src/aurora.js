/* ---------- the northern lights: click the mountains after dark. Curtains hanging in real space, sixty miles up: they snake towards us and away again, near folds towering overhead,
   far ones sinking to the horizon, and wherever a fold turns edge-on the light piles up. Everything below takes on their colour ---------- */
const AURORA = act(80, {w: 0, h: 0, glow: null, height: null, bloom: null, over: null, woven: -99, tint: [0, 0, 0]}), TONES = 96;
const dancing = t => t >= AURORA.at ? during(t - AURORA.at, AURORA.stay, 6, 9) * NIGHT.level : 0;
const storm = t => during(t - AURORA.at - 18, 44, 10, 14);        // it begins as one quiet green arc, then breaks up into swirls of pink and violet, then settles
// the colour at each height, from the hem to where it is lost among the stars; calm, and at the height of the storm
const SKYINKS = [[[0, [150, 255, 120]], [.1, [70, 255, 120]], [.32, [38, 236, 150]], [.55, [40, 190, 190]], [.78, [84, 110, 214]], [1, [130, 60, 190]]], [[0, [255, 60, 150]], [.08, [255, 110, 170]], [.15, [140, 245, 150]], [.25, [40, 235, 160]], [.36, [70, 150, 235]], [.52, [150, 80, 240]], [.75, [205, 60, 215]], [1, [235, 50, 140]]]]
  .map(stops => Array.from({length: TONES}, (_, i) => { const q = i / (TONES - 1), k = Math.max(1, stops.findIndex(([at]) => at >= q)), [a, c] = stops[k - 1], [b, d] = stops[k]; return mix(c, d, clamp((q - a) / (b - a))); }));
const HANG = Float32Array.from({length: 128}, (_, i) => { const q = i / 127; return smooth(0, .075, q) * (Math.exp(-q * 2.9) + .24 * Math.exp(-(((q - .5) / .24) ** 2))) * (1 - smooth(.72, 1, q)); });   // how bright a ray is on its way up
const CURTAINS = [{near: 1.95, sway: .62, curls: 4.2, curl: .15, bright: 1.05, seed: 1.3, speed: 1}, {near: 2.9, sway: .7, curls: 6.5, curl: .1, bright: .8, seed: 6.2, speed: -.7}, {near: 1.45, sway: .3, curls: 3.4, curl: .17, bright: .8, seed: 11.7, speed: .6, wild: 1}];
const gently = v => 1.12 + .3 * Math.log(1 + Math.exp((v - 1.12) / .3));   // no curtain comes nearer than this, and none stops there abruptly
function weave(t, L) {
  const w = W, h = HORIZON + oy | 0; if (AURORA.w !== w || AURORA.h !== h) Object.assign(AURORA, {w, h, woven: -99, glow: new Float32Array(w * h), height: new Float32Array(w * h), over: new Float32Array(w)});
  if (t >= AURORA.woven && t - AURORA.woven < .045) return; AURORA.woven = t;
  const {glow, height, over} = AURORA, a = t - AURORA.at, wild = storm(t), pan = (L - home + w / 2) * .2, tall = Math.min(h, w * .72), n = Math.round(w * 3.2); glow.fill(0); height.fill(0);
  for (const {near, sway, curls, curl, bright, seed, speed, wild: late} of CURTAINS) {
    const shown = bright * (late ? wild : 1), fold = curl * (.3 + wild * .95), surge = mod(a * .06 * speed + seed, 1.7) - .35; if (shown < .02) continue; for (let i = 0; i < n; i++) {
      const s = i / n, slow = a * .05 * speed, loose = noise(s * 5 + slow, seed), turn = s * TURN * curls + a * .13 * speed + loose * 5 + seed, reach = fold * (.35 + loose * 1.2);
      const across = lerp(-1.35, 1.35, s) + Math.sin(turn) * reach + Math.sin(turn * 2.3 + a * .1) * reach * .22, away = gently(near + Math.sin(s * 5.3 + slow * 2.2 + seed) * sway + Math.sin(s * 11 - slow * 1.6) * sway * .28 + Math.cos(turn) * reach * near * 1.5);   // where this ray stands
      const x0 = w / 2 + across * w / 2 - pan; if (x0 < -30 || x0 > w + 30) continue;
      const along = s * 46 * Math.sign(speed), rays = noise(along * 1.1 + a * .22, seed + 20) * .5 + noise(along * 3.7 - a * .3, seed + 40 + a * .05) * .32 + noise(along * 9 + a * .5, seed + 60) * .18, patch = wild * .05 + (1 - wild * .05) * smooth(.24, .6, noise(s * 6.5 - slow * 1.4, seed + 80 + a * .02)), rush = Math.exp(-(((s - surge) / .09) ** 2)) * (.4 + wild);
      const l = shown * (.16 + smooth(.32, .74, rays) * .95) * patch * (1 + rush * 1.1) * .36; if (l < .006) continue;
      const foot = h - tall * .92 / away - 3, long = tall * (.62 + rays * .62 + rush * .2) / away ** .7, lean = (across * .11 + Math.sin(turn) * .03);                 // rays draw together far overhead
      const top = Math.max(0, Math.ceil(foot - long)), step = 127 / long; for (let y = Math.min(h - 1, foot | 0); y >= top; y--) {
        const q = (foot - y) * step, e = HANG[q | 0] * l, x = x0 - lean * (foot - y), u = Math.floor(x), f = x - u; if (u < 0 || u >= w - 1) continue; const at = y * w + u, e1 = e * f, e0 = e - e1; glow[at] += e0; glow[at + 1] += e1; height[at] += e0 * q; height[at + 1] += e1 * q;
      }
    }
  }
  for (const b of [glow, height]) for (let y = 0; y < h; y++) { let i = y * w, was = b[i]; for (const end = i + w - 1; i < end; i++) { const here = b[i]; b[i] = was * .27 + here * .46 + b[i + 1] * .27; was = here; } }   // rays are soft-edged
  bloomOver(w, h, glow); const r = 30, raw = new Float32Array(w); for (let x = 0; x < w; x++) { let sum = 0; for (let y = 0; y < h; y += 3) sum += glow[y * w + x]; raw[x] = sum * 7 / h; }
  let sum = 0; for (let x = -r; x < w; x++) { sum += (raw[x + r] || 0) - (raw[x - r - 1] || 0); if (x >= 0) over[x] = sum / (r * 2 + 1); }   // how much light there is overhead, softly
}
const CELL = 6; function bloomOver(w, h, glow) {     // the soft light in the air around the curtains: a small blurred copy
  const bw = Math.ceil(w / CELL) + 2, bh = Math.ceil(h / CELL) + 2, size = bw * bh; let b = AURORA.bloom; if (!b || b.length !== size) b = AURORA.bloom = new Float32Array(size); b.fill(0); AURORA.bw = bw;
  for (let y = 0; y < h; y++) { const row = (y / CELL | 0) * bw, from = y * w; for (let x = 0; x < w; x++) b[row + (x / CELL | 0)] += glow[from + x]; } let c = new Float32Array(size);
  for (let k = 0; k < 3; k++) for (const [d, len] of [[1, bw], [bw, bh]]) { for (let i = 0; i < size; i++) { const p = d === 1 ? i % bw : i / bw | 0; c[i] = (b[i] * 2 + (p > 0 ? b[i - d] : b[i]) + (p < len - 1 ? b[i + d] : b[i])) / 4; } [b, c] = [c, b]; }
  AURORA.bloom = b; const k = 1 / (CELL * CELL); for (let i = 0; i < size; i++) b[i] *= k;
}
let toned = -1; const TONE = new Float32Array(TONES * 3);
function mixTones(wild) { if (Math.abs(wild - toned) < .01) return; toned = wild; for (let i = 0; i < TONES; i++) mix(SKYINKS[0][i], SKYINKS[1][i], wild).forEach((v, c) => { TONE[i * 3 + c] = v; }); }
const shine = (i, e, q, d) => {                      // lay light e, from height q, over a dot of sky or water, in dithered steps like everything else here
  const v = Math.floor((1 - Math.exp(-e * 1.45)) * 26 + d) / 26; if (v <= 0) return; const at = Math.min(TONES - 1, q | 0) * 3, c = buf[i], hot = Math.max(0, v - .8) * 1.3, stay = 1 - v * .55;
  const r = (c & 255) * stay + (TONE[at] + (255 - TONE[at]) * hot) * v, g = (c >> 8 & 255) * stay + (TONE[at + 1] + (255 - TONE[at + 1]) * hot) * v, b = (c >> 16 & 255) * stay + (TONE[at + 2] + (255 - TONE[at + 2]) * hot) * v; buf[i] = capped(r, g, b);
};
function northernLights(t, L) {
  const n = dancing(t); if (n <= 0) return; weave(t, L); mixTones(storm(t)); const {glow, height, bloom, bw, w, h} = AURORA, scale = TONES / 128;
  for (let y = 0; y < h; y++) {
    const v = Math.max(0, y / CELL - .5), j = v | 0, fv = v - j, haze = .055 * Math.exp((y - h) / 26); for (let x = 0; x < w; x++) {
      const i = y * w + x, u = Math.max(0, x / CELL - .5), k = u | 0, fu = u - k, at = j * bw + k, soft = (bloom[at] * (1 - fu) + bloom[at + 1] * fu) * (1 - fv) + (bloom[at + bw] * (1 - fu) + bloom[at + bw + 1] * fu) * fv, e = glow[i], all = (e + soft * .42 + haze) * n;
      if (all > .012) shine(i, all, e > .004 ? (height[i] / e * e + 34 * soft * .42) / (e + soft * .42) * scale : 26, bay(x, y));
    }
  }
}
function auroraOnWater(t, L, wtop) {                 // the same light upside down, broken up by the ripples
  const n = dancing(t); if (n <= 0) return; const {glow, height, w, h} = AURORA; for (let y = wtop + 1; y < Math.min(H, wtop + SEA); y++) for (let x = 0; x < w; x++) {
    const j = y - wtop, u = clamp(x + Math.round(Math.sin(y * 1.9 + t * 1.6 + x * .03) * (1 + j * .1)), 0, w - 1), at = Math.max(0, h - 1 - Math.round(j * h / 40)) * w + u, e = glow[at] * n * (cell(x + L >> 2, y * 3 + (t * 2.5 | 0)) > .4 ? 1.1 : .4); if (e > .02) shine(y * w + x, e, height[at] / glow[at] * TONES / 128, bay(x, y));
  }
}
function auroraWash(t, from, to, solid) {            // whatever stands under the brightest part of the sky is lit the most
  const n = dancing(t); if (n <= 0) return; const {over, w} = AURORA, [r, g, b] = AURORA.tint.map(v => v * 1.5); for (let x = 0; x < w; x++) {
    const l = Math.min(1.1, over[x] * n); if (l < .02) continue; const kr = 256 + r * l * 256 | 0, kg = 256 + g * l * 256 | 0, kb = 256 + b * l * 256 | 0;
    for (let y = Math.max(0, from), i = y * w + x; y < Math.min(H, to); y++, i += w) { if (solid && !solid(x, y)) continue; const c = buf[i], R = (c & 255) * kr >> 8, G = (c >> 8 & 255) * kg >> 8, B = (c >> 16 & 255) * kb >> 8; if ((c & 255) < 150) buf[i] = ((B > 255 ? 255 : B) << 16 | (G > 255 ? 255 : G) << 8 | (R > 255 ? 255 : R) | 0xff000000) >>> 0; }
  }
}
// the light that falls on every colour in the picture, as a share of its own daytime colour
const auroraTint = t => { const n = dancing(t), breath = .86 + .14 * Math.sin(t * .8) * Math.sin(t * .31); return mix([.02, .23, .1], [.2, .1, .26], storm(t) * .75).map(v => v * n * breath); };
