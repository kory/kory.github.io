/* ---------- lit windows: they turn on one after the other, somebody closes the shade after a click, and at night they light up the lawn ---------- */
// front: the rows in which a window must be to light up the lawn in front of the house.
const WINDOWS = (SCENE.windows = { front: [0, 0] });
const WINDOWLAMP = fixture({ light: [56, 0.3] });
/* ---------- windows, and the lantern ---------- */
const shadeAt = (l, t) => {
  const a = t - (l.pulled ?? -99);
  return l[5]
    ? smooth(0, 1.1, a) + Math.sin((clamp((a - 1.1) / 0.4) * TURN) / 2) * -0.05
    : 1 - smooth(0, 0.28, a);
}; // How far down the shade is. It closes slowly with a small bounce, and opens quickly. Porch lamps and door panes have no shade and only go out.
// K: the brightness, the position of the shade, and the origin of the dither pattern.
const GLOWING = brush(`
  if (sprite(AT) == 0) discard; float y = float(AT.y), l = K.x, b = bay(AT.x + (int(K.z) & 3), AT.y + (int(K.z) >> 2));
  if (y < K.y) { solid(y >= K.y - 1. ? ink(${dye(WOOD, 4)}) : ink(${dye(TRIM)} + clamp(int(floor(5.7 + l * 1.4 - y * .06 + b * .5)), 0, 7)), 0); return; }
  float a = floor(clamp(l * 15., 0., 16.)); if (a < 1.) discard; paint(ink(${dye(LAMP)} + clamp(int(floor(2.9 + l * 3.6 - y * .16 + b)), 0, 7)), a / 16.);`);
function lamps(t, L) {
  // Windows turn on one after the other, and change as if somebody lived there.
  windowLight(L);
  for (const l0 of LIGHTS) {
    if (l0.gone) continue; // The whole house is gone.
    const [x0, y0, x1, y1, p] = l0,
      tall = y1 - y0 > 4,
      down = tall ? shadeAt(l0, t) : 0,
      hem = y0 + down * (y1 - y0),
      id = x0 * 7 + y0;
    if (!l0.glass) windowPaint(l0);
    if (!l0.glass.any) continue;
    const on =
        l0[5] && !tall
          ? 0
          : still.matches
            ? 1
            : smooth(1 + cell(id, 1) * 9, 2.2 + cell(id, 1) * 9, t),
      l =
        Math.min(1.25, p) *
        on *
        (0.92 + Math.sin(t * 1.7 + id) * 0.05 + (cell(id, (t * 2) | 0) > 0.93 ? -0.12 : 0)) *
        (1 - (1 - WINDOWLAMP.on) * 0.94);
    if (l < 0.05 && !down) continue;
    const part = (x0 & 3) + (y0 & 3) * 4;
    GLOWING(x0 - L, y0 + oy, x1 - x0, y1 - y0, {
      art: l0.glass,
      row: LUT,
      k: [l, hem - y0, part, 0],
    });
    if (down) {
      const x = ((x0 + x1) >> 1) - L,
        y = Math.round(hem) + oy;
      put(x, y, ink(WOOD, 5));
      if (hem < y1 - 1) put(x, y + 1, ink(DAFF, 7));
    } // The ring for pulling the shade.
  }
}
// The visible part of the glass, without what is behind a bush.
function windowPaint(l) {
  const [x0, y0, x1, y1] = l;
  let n = 0;
  l.glass = drawing(x1 - x0, y1 - y0, 0, 0, (p) =>
    grid(x0, x1, y0, y1, (x, y) => {
      if (SHEETS[0].is(x, y, GLASS)) {
        p.d[(y - y0) * p.w + x - x0] = 1;
        n++;
      }
    }),
  );
  l.glass.any = n >= (x1 - x0) * (y1 - y0) * 0.25; // Mostly behind a bush.
}
let WINDOWLIGHTS = null;
const windowLight = (L) => {
  // Windows next to each other share one light.
  if (!NIGHT.lamps) return;
  if (!WINDOWLIGHTS) {
    WINDOWLIGHTS = [];
    for (const [x0, y0, x1, y1, p] of LIGHTS.filter(
      ({ 0: x0, 1: y0, 2: x1, 3: y1, gone }) =>
        !gone && x1 - x0 > 6 && y0 > WINDOWS.front[0] && y1 < WINDOWS.front[1],
    ).sort((a, b) => a[0] - b[0])) {
      const x = (x0 + x1) / 2,
        was = WINDOWLIGHTS[WINDOWLIGHTS.length - 1];
      if (was && x - was.x1 < 30) {
        was.x1 = x;
        was.p += Math.min(1, p) * 0.2;
      } else WINDOWLIGHTS.push({ x0: x, x1: x, y: (y0 + y1) / 2, p: Math.min(1, p) });
    }
  }
  for (const { x0, x1, y, p } of WINDOWLIGHTS)
    WINDOWLAMP.shine((x0 + x1) / 2 - L, y + oy, WINDOWS.front[1] + 4 + oy, { much: p });
};
// A whole house has disappeared or returned. These are its windows.
const vacant = (panes, gone) => {
  for (const l of panes) l.gone = gone;
  WINDOWLIGHTS = null;
};
const pullShade = ({ i }) => {
  const l = LIGHTS[i];
  l[5] = !l[5];
  l.pulled = clock;
};
clicks({ window: pullShade });
