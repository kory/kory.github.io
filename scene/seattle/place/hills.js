/* ---------- the mountains, and the wooded hills in front of them. PANO contains the material and the real distance of every dot, from elevation data. The distance goes from 6 (14 kilometres) to 46 (96 kilometres) ---------- */
let hillCol = null,
  hillArt = null,
  hillDream = null; // hillDream: the same with the colours of the dream.
const foothills = []; // The row where the wooded hills begin, for each column.
function paintHills() {
  // The ridges of the real mountain range in the last sunlight.
  if (!PANO) return;
  const { w, h, d, far } = PANO;
  hillCol = new Uint32Array(w * h);
  const R = [
      [0x434a76, 0x7c80a6],
      [0x434a76, 0x7c80a6],
      [0x3a3860, 0x82749c],
      [0x7672ac, 0xfffaf4],
    ].map((q) => q.map(rgb)),
    gold = rgb(0xffb070),
    mist = rgb(0xc69cb4),
    pink = rgb(0xffc4b4); // foothills, blue forest, bare rock, snow
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = d[y * w + x];
      if (!v) continue;
      const m = madeOf(v),
        s = shadeIn(v),
        X = x + X0,
        sun = sunny(X, 170),
        low = y / h;
      let c = mix(...R[m], clamp((s + (bay(x, y) - 0.5) * 0.8) / 7));
      if (m === 3) c = mix(c, pink, 0.16);
      c = mix(c, gold, sun * [0.08, 0.14, 0.16, 0.34][m]);
      c = mix(c, mist, m ? clamp(low - 0.35) * 0.6 : clamp(low - 0.72) * 0.9);
      c = mix(c, mix(rgb(0xe2b8b4), rgb(0xffc890), sun), 0.19 + smooth(0.3, 0.85, low) * 0.2);
      const away = far[y * w + x];
      hillCol[y * w + x] = afar(pack(c), away);
    }
  // The wooded hills across the water in two rows, traced from a photo.
  const FAR_HILLS = [
      [-210, 22],
      [-90, 27],
      [0, 18],
      [70, 21],
      [140, 27],
      [225, 20],
      [275, 23],
      [335, 30],
      [415, 25],
      [470, 22],
      [560, 27],
      [640, 20],
      [730, 24],
    ],
    NEAR_HILLS = [
      [-210, 14],
      [-120, 21],
      [-30, 15],
      [20, 11],
      [105, 18],
      [193, 26],
      [247, 14],
      [307, 25],
      [353, 18],
      [383, 22],
      [437, 19],
      [487, 12],
      [537, 20],
      [603, 10],
      [660, 17],
      [730, 12],
    ];
  const crest = (pts, x) => {
    let i = 0;
    while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const [a, p] = pts[i],
      [b, q] = pts[i + 1];
    return lerp(p, q, smooth(0, 1, (x - a) / (b - a)));
  };
  for (const [pts, dark, lite, k] of [
    [FAR_HILLS, 0x5a5e88, 0x8482a6, 0.24],
    [NEAR_HILLS, 0x2e3658, 0x565e84, 0.09],
  ])
    for (let x = 0; x < w; x++) {
      const X = x + X0,
        top = crest(pts, X) * 0.84 - 1 + noise(X * 0.11, k * 40) * 1.6 + noise(X * 0.6, 9) * 0.9,
        slope = crest(pts, X + 5) - crest(pts, X - 5),
        sun = sunny(X, 170);
      for (let y = Math.max(0, Math.round(h - top)); y < h; y++) {
        const down = (y - (h - top)) / top,
          q = clamp(
            0.42 +
              slope * 0.045 +
              (noise(X * 0.16 + y * 0.1, y * 0.3) - 0.5) * 0.55 -
              down * 0.1 +
              (y - (h - top) < 1.2 ? 0.3 : 0) +
              (bay(x, y) - 0.5) * 0.16,
          );
        let c = mix(rgb(dark), rgb(lite), Math.round(q * 6) / 6);
        c = mix(c, mix(rgb(0xd6b0b4), rgb(0xffc08c), sun * 0.35), k + down * down * 0.16);
        const edge = y - (h - top),
          wide = sunny(X, 260),
          airy = clamp((1 - down) * 1.1) * wide; // The light comes from behind, so the surfaces are dark, the air glows, and the top edge is bright.
        c = mix(c, rgb(0x2c2a4e), 0.16 * down * (1 - wide * 0.1));
        c = mix(
          c,
          rgb(0xe88a68),
          Math.round((airy * (k > 0.15 ? 0.1 : 0.05) + (bay(x, y) - 0.5) * 0.05) * 14) / 14,
        );
        hillCol[y * w + x] = afar(pack(c), pts === FAR_HILLS ? 3 : 1);
      }
    }
  for (let x = 0; x < w; x++)
    foothills[x] =
      h +
      1 -
      Math.round(
        Math.max(crest(FAR_HILLS, x + X0), crest(NEAR_HILLS, x + X0)) * 0.84 +
          noise((x + X0) * 0.11, 0.24 * 40) * 1.6,
      );
  hillArt = image(w, h, hillCol);
  hillDream = null;
}
function theRange(L) {
  if (hillArt)
    paste(
      NIGHT.warp
        ? (hillDream ||= image(
            hillArt.w,
            hillArt.h,
            hillCol.map((c) => c && ((NIGHT.warp(c) & 0xffffff) | (c & 0xff000000)) >>> 0),
          ))
        : hillArt,
      X0 - L - look * 0.7,
      HORIZON + oy - PANO.h + 1,
    );
}
