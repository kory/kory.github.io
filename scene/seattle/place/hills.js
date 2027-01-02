/* ---------- the mountains and the wooded hills in front of them. PANO: what every dot of them is made of, and how far away it really is (from elevation data): 6 for 14 kilometres, 46 for 96 ---------- */
let hillCol = null, hillArt = null, hillDream = null;   // hillDream: the same, in the wrong colours
const foothills = [];                                 // where the wooded hills begin, column by column
// the hills stand HILLSUP rows higher than the foot of the range (all but one, so that a little more of the mountains shows), and so the mountains reach that much further up into the sky: as much of them can be seen as if there were no water in front. Not near the sun: that stays where it is, and so does the ridge below it
const HILLSUP = RANGEFOOT - HORIZON;
function raised({w, h, ...sheets}) {
  const tall = h + HILLSUP, lift = Array.from({length: w}, (_, x) => Math.round(HILLSUP * smooth(30, 130, Math.abs(x + X0 - SUNSPOT[0]))));
  const up = all => new Uint8Array(w * tall).map((_, i) => { const x = i % w, y = (i / w | 0) - HILLSUP + lift[x]; return y < 0 ? 0 : all[Math.min(y, h - 1) * w + x]; });
  return {w, h: tall, ...Object.fromEntries(Object.entries(sheets).map(([name, all]) => [name, up(all)]))};
}
function paintHills() {                              // every ridge of the real range, lit by the last of the sun
  if (!PANO) return; const {w, h, d, far} = PANO; hillCol = new Uint32Array(w * h); const R = [[0x434a76, 0x7c80a6], [0x434a76, 0x7c80a6], [0x3a3860, 0x82749c], [0x7672ac, 0xfffaf4]].map(q => q.map(rgb)), gold = rgb(0xffb070), mist = rgb(0xc69cb4), pink = rgb(0xffc4b4);   // foothills, blue forest, bare rock, snow
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[y * w + x]; if (!v) continue; const m = madeOf(v), s = shadeIn(v), X = x + X0, sun = sunny(X, 170), low = y / h; let c = mix(...R[m], clamp((s + (bay(x, y) - .5) * .8) / 7)); if (m === 3) c = mix(c, pink, .16); c = mix(c, gold, sun * [.08, .14, .16, .34][m]); c = mix(c, mist, m ? clamp(low - .35) * .6 : clamp(low - .72) * .9); c = mix(c, mix(rgb(0xe2b8b4), rgb(0xffc890), sun), .19 + smooth(.3, .85, low) * .2); const away = far[y * w + x]; hillCol[y * w + x] = afar(pack(c), away); }
  // the wooded foothills across the water, two rows deep, traced from a photo out of the window.
  const FAR_HILLS = [[-210, 22], [-90, 27], [0, 18], [70, 21], [140, 27], [225, 20], [275, 23], [335, 30], [415, 25], [470, 22], [560, 27], [640, 20], [730, 24]], NEAR_HILLS = [[-210, 14], [-120, 21], [-30, 15], [20, 11], [105, 18], [193, 26], [247, 14], [307, 25], [353, 18], [383, 22], [437, 19], [487, 12], [537, 20], [603, 10], [660, 17], [730, 12]];
  const crest = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, p] = pts[i], [b, q] = pts[i + 1]; return lerp(p, q, smooth(0, 1, (x - a) / (b - a))); };
  for (const [pts, dark, lite, k] of [[FAR_HILLS, 0x5a5e88, 0x8482a6, .24], [NEAR_HILLS, 0x2e3658, 0x565e84, .09]]) for (let x = 0; x < w; x++) {
    const X = x + X0, top = HILLSUP - 1 + crest(pts, X) * .84 + noise(X * .11, k * 40) * 1.6 + noise(X * .6, 9) * .9, slope = crest(pts, X + 5) - crest(pts, X - 5), sun = sunny(X, 170);
    for (let y = Math.max(0, Math.round(h - top)); y < h; y++) { const down = (y - (h - top)) / top, q = clamp(.42 + slope * .045 + (noise(X * .16 + y * .1, y * .3) - .5) * .55 - down * .1 + (y - (h - top) < 1.2 ? .3 : 0) + (bay(x, y) - .5) * .16); let c = mix(rgb(dark), rgb(lite), Math.round(q * 6) / 6); c = mix(c, mix(rgb(0xd6b0b4), rgb(0xffc08c), sun * .35), k + down * down * .16);
      const edge = y - (h - top), wide = sunny(X, 260), airy = clamp((1 - down) * 1.1) * wide;   // lit from behind: shaded faces, glowing air, a thin bright crest
      c = mix(c, rgb(0x2c2a4e), .16 * down * (1 - wide * .1)); c = mix(c, rgb(0xe88a68), Math.round((airy * (k > .15 ? .1 : .05) + (bay(x, y) - .5) * .05) * 14) / 14); hillCol[y * w + x] = afar(pack(c), pts === FAR_HILLS ? 3 : 1); }
  }
  for (let x = 0; x < w; x++) foothills[x] = h - HILLSUP + 1 - Math.round(Math.max(crest(FAR_HILLS, x + X0), crest(NEAR_HILLS, x + X0)) * .84 + noise((x + X0) * .11, .24 * 40) * 1.6); hillArt = image(w, h, hillCol); hillDream = null;
}
function theRange(L) {
  if (hillArt) paste(NIGHT.warp ? hillDream ||= image(hillArt.w, hillArt.h, hillCol.map(c => c && (NIGHT.warp(c) & 0xffffff | c & 0xff000000) >>> 0)) : hillArt, X0 - L - look * .7, RANGEFOOT + oy - PANO.h + 1);
}
