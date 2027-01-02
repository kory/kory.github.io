/* ---------- a living room around the view, only for screens that are wider than the view: a window frame, curtains and the wall ---------- */
const room = [0, 1].map(() => {
    const c = document.createElement('canvas');
    c.className = 'room';
    c.setAttribute('aria-hidden', 'true');
    return c;
  }),
  CURTAIN = 58;
function livingRoom(side, h, px) {
  // side: the remaining pixels on each side of the view.
  const w = Math.ceil(side);
  room.forEach((c, right) => {
    if (!w) return c.remove();
    if (!c.isConnected) cv.after(c);
    c.style[right ? 'right' : 'left'] = 0;
    c.style.width = side * px + 'px';
    if (c.width === w && c.height === h) return;
    c.width = w;
    c.height = h;
    const g = c.getContext('2d'),
      out = g.createImageData(w, h),
      d = new Uint32Array(out.data.buffer),
      p = new Sprite(w, h),
      rod = Math.round(h * 0.045),
      tie = h * 0.64;
    // x counts outward from the window.
    const lamp = 150,
      glow = (x, y) => Math.max(0, 1 - Math.hypot((x - lamp) / 120, (y - h * 0.5) / (h * 0.55)));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const stripe = (x + 6) % 22 < 11 ? 0.5 : 0,
          low = y > h * 0.74;
        p.put(
          x,
          y,
          low ? WOOD : STONE,
          (low ? 1.5 - ((x + 4) % 26 < 1 ? 1 : 0) + (y < h * 0.74 + 3 ? 2 : 0) : 0.7 + stripe) +
            glow(x, y) * 3 +
            (bay(x, y) - 0.5) * 0.8,
        );
      } // papered wall, panelling below
    if (w > 215) {
      p.line(lamp, h * 0.56, lamp, h - 8, DARK, 3, 1);
      p.box(lamp, h * 0.56, lamp + 2, h - 8, DARK, 3);
      p.ell(lamp + 1, h - 7, 11, 3, DARK, 3);
      p.poly(
        [
          [lamp - 9, h * 0.42],
          [lamp + 11, h * 0.42],
          [lamp + 18, h * 0.56],
          [lamp - 16, h * 0.56],
        ],
        LAMP,
        (x, y) => 6.6 - Math.abs(x - lamp) * 0.12,
      );
    } // a reading lamp
    const picture = (x, y, a, b, sky, land) => {
      p.box(x - 3, y - 3, x + a + 3, y + b + 3, WOOD, 5);
      p.box(x, y, x + a, y + b, TRIM, 6);
      p.box(x + 3, y + 3, x + a - 3, y + b - 3, sky, (q, z) => 6 - (z - y) * 0.12);
      p.poly(
        [
          [x + 3, y + b - 3],
          [x + 3, y + b * 0.6],
          [x + a * 0.35, y + b * 0.35],
          [x + a * 0.6, y + b * 0.62],
          [x + a * 0.78, y + b * 0.48],
          [x + a - 3, y + b * 0.66],
          [x + a - 3, y + b - 3],
        ],
        land,
        3.4,
      );
    };
    if (w > 130)
      picture(80, Math.round(h * 0.2), 40, 30, right ? SLATE : BLOOM, right ? NAVY : FIR);
    if (w > 250)
      picture(198, Math.round(h * 0.24), 34, 42, right ? BUTTER : SLATE, right ? SAGE : NAVY);
    p.box(0, 0, 5, h, TRIM, (x) => 6 - x * 0.7);
    p.box(5, 0, 6, h, DARK, 1); // the window frame
    const wide = Math.min(CURTAIN, w);
    p.box(0, rod, wide + 8, rod + 3, WOOD, 6);
    if (w > wide + 8) p.ell(wide + 9, rod + 1, 3.4, 3.4, WOOD, 6);
    for (let y = rod - 2; y < h; y++) {
      // The curtain is gathered at the tie and wide above and below it.
      const q = y < tie ? smooth(tie, rod, y) : smooth(tie, h * 1.25, y) * 0.75,
        x1 = wide,
        x0 = wide - (wide * 0.38 + (wide * 0.62 - 1) * Math.pow(q, 0.7));
      for (let x = Math.ceil(x0); x < x1; x++) {
        const u = (x - x0) / (x1 - x0);
        p.put(
          x,
          y,
          TULIP,
          2.9 +
            Math.sin(u * 31) * 1.7 +
            (u < 0.06 ? 1.2 : 0) +
            (1 - u) * 0.8 +
            (bay(x, y) - 0.5) * 0.7,
        );
      }
    }
    {
      const a = wide - wide * 0.38 - 1;
      p.box(a, tie - 2, wide, tie + 3, DAFF, (x, y) => 5.6 - (y - tie) * 0.5);
    } // the tie-back
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) d[y * w + (right ? x : w - 1 - x)] = LUT[p.d[y * w + x]];
    g.putImageData(out, 0, 0);
  });
}
