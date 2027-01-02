/* ---------- long shadows that point away from the setting sun, and from the moon after dark ---------- */
const DUSK = pack([34, 20, 52]),
  WARM = pack([255, 150, 84]);
const source = () => (NIGHT.level > 0.5 ? SCENE.moon()[0] : SCENE.sun()[0]),
  gloom = () =>
    clearSky() *
    (NIGHT.level > 0.5
      ? (2 * NIGHT.level - 1) * SCENE.moonlight.shadows
      : (1 - 2 * NIGHT.level) * SCENE.sunlight.shadows); // Where the light comes from. The moon's shadows are softer than the sun's, and at dusk there are none. lights.js handles the shadows of all other lights.
// The sun and the moon also light whatever stands in their way (lights.js). One replaces the other at nightfall. Their properties are sunlight and moonlight (scene.js).
// The sun is low and behind everything, so it only lights edges. The moon is high and lights the ground and every slope.
// The current position of the moon on the screen. It rises from behind the horizon at nightfall.
const moonRow = () => Math.round(lerp(SCENE.horizon + 14, SCENE.moon()[1], NIGHT.level) + oy);
// The position of the current light as [x, row]: the sun, or the moon after dark. Used by things that shade themselves, such as clouds.
const lightSpot = () => {
  const [x, row] = SCENE.sun();
  return [lerp(x, SCENE.moon()[0], NIGHT.level), lerp(row, moonRow() - oy, NIGHT.level)];
};
const skylight = (what) => lerp(SCENE.sunlight[what], SCENE.moonlight[what], NIGHT.level),
  highUp = (row) => (Math.atan((SCENE.horizon - row) / LENS) / TURN) * 360; // The angle in degrees of something that stands where it is painted.
// At nightfall, the sun sinks behind the landscape and its light goes with it. The moon only shines once it is up. In between it is dusk: the sky glows, and things in front of it look dark. low: how many rows the sun has sunk. Only its upper edge is then visible.
casts((t, L) => {
  const n = NIGHT.level,
    clear = clearSky(),
    [x, row] = SCENE.sun(),
    { sunlight, moonlight } = SCENE,
    edge = row - sunlight.wide + sunlight.low * n;
  return [
    {
      ...sunlight,
      x: x - L,
      row: edge + oy,
      high: sunlight.high ?? highUp(edge),
      strong: sunlight.strong * (1 - smooth(0.1, 0.6, n)) * clear,
      against: (1 - smooth(0.6, 1, n)) * clear,
      shadowed: true,
    },
    {
      ...moonlight,
      x: SCENE.moon()[0] - L,
      row: moonRow(),
      high: moonlight.high * smooth(0.4, 1, n),
      strong: moonlight.strong * smooth(0.55, 1, n) * clear,
      shadowed: true,
    },
  ];
});
const fan = (x, base) => clamp((x - source()) / (base - SCENE.horizon), -2.2, 2.2);
// Everything painted on a sheet that stands on the ground (depths, backdrop.js) casts a shadow: houses, trees, hedges, lamp posts. The shadow falls towards us and away from the light. Bare hills cast none.
const SHORT = 0.42; // The length of a shadow for each dot of height.
// How far down the picture the shadow reaches. Close to us (SCENE.ground.near) it points more to the side, so that it doesn't leave the picture at the bottom.
const shadowFalls = (row, k = SHORT, tall = 30) =>
  row >= (SCENE.ground?.near ?? Infinity)
    ? Math.min(k * 0.7, Math.max(0.08, (H - oy - 1 - row) / tall))
    : k;
let levelGround = 0; // The value of oy at the start of the frame. Our side of the street may be drawn higher.
function shadeSheet(p, X) {
  const l = gloom(),
    sx = Math.round(source() / 8) * 8,
    lower = oy - levelGround;
  if (l < 0.1 && NIGHT.level > 0.5) return;
  if (!p.standers) {
    // [x, the row of its foot, its height above that] for every dot that stands.
    const { w, deep } = p,
      stands = (i) => deep[i] && !(deep[i] & 1) && !(p.bare && p.d[i] === p.bare[i]);
    p.standers = [];
    deep.forEach((v, i) => {
      if (!stands(i)) return;
      const x = i % w,
        y = (i / w) | 0;
      // The ground below a roof edge or a branch doesn't show where it stands. A branch takes the lowest position among its neighbours, which is its trunk. Parts of buildings take the position of most of their neighbours, ignoring leaves.
      const leaf = LEAFY[p.d[i]],
        votes = new Map();
      let foot = v >> 1;
      for (const d of [-1, 1]) {
        for (
          let k = d < 0 ? 1 : 0;
          k < 10 && x + k * d >= 0 && x + k * d < w && stands(i + k * d);
          k++
        ) {
          const its = deep[i + k * d] >> 1;
          if (leaf) foot = Math.max(foot, its);
          else if (!LEAFY[p.d[i + k * d]]) votes.set(its, (votes.get(its) || 0) + 1);
        }
      }
      if (votes.size > 1) foot = [...votes].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
      if (foot > y && foot - y < 110) p.standers.push(x, foot, foot - y);
    });
    p.shades = {};
  }
  const map = (p.shades[sx + ',' + (H - oy)] ||= (() => {
    if (Object.keys(p.shades).length > 24) p.shades = {};
    const { w, h, ox, standers, deep } = p,
      dark = new Uint8Array(w * h),
      behind = new Uint16Array(w * h).fill(h);
    let first = h,
      last = 0;
    const darker = (at, much) => {
      if (dark[at] >= much) return;
      const v = (at / w) | 0;
      dark[at] = much;
      first = Math.min(first, v);
      last = Math.max(last, v);
    };
    // Two passes. The first finds where the light that each dot blocks would land. In the second, anything that is further from the light and in the way of the same light is in shadow.
    for (const onThings of [false, true]) {
      for (let i = 0; i < standers.length; i += 3) {
        const x = standers[i],
          foot = standers[i + 1],
          up = standers[i + 2],
          lands = (x) =>
            Math.round(
              x + clamp((x - ox - sx) / (foot + lower - SCENE.horizon), -2.2, 2.2) * SHORT * up,
            ),
          v = foot + Math.floor(up * shadowFalls(foot)),
          much = (up > 16 ? 5 : 6) + (foot >= (SCENE.ground?.near ?? Infinity) ? 3 : 0); // Bark is dark already.
        if (v >= h) continue;
        if (onThings) {
          const u = lands(x);
          if (u >= 0 && u < w && behind[v * w + u] < foot - 8) darker((foot - up) * w + x, 5);
          continue;
        }
        for (let y = foot - up + 1; up < 8 && y <= foot && deep[y * w + x] & 1; y++)
          darker(y * w + x, much); // The ground right at its foot.
        for (
          let u = Math.max(0, lands(x)), to = Math.min(w, Math.max(u + 1, lands(x + 1)));
          u < to;
          u++
        ) {
          // Up to the spot where the next dot lands, because a shadow gets wider.
          const at = v * w + u;
          behind[at] = Math.min(behind[at], foot);
          if (deep[at] & 1) darker(at, much);
        }
      }
    }
    const q = new Sprite(w, Math.max(1, last - first + 1), 0, 0);
    if (last >= first) q.d.set(dark.subarray(first * w, (last + 1) * w));
    q.first = Math.min(first, last);
    if (SCENE.ground && p === SHEETS[0]) {
      // The rest of the open ground is warm by day.
      const { top, deep, takes } = SCENE.ground,
        from = top * w;
      q.sunny = new Sprite(w, deep, 0, 0);
      for (let i = 0; i < w * deep; i++)
        q.sunny.d[i] = takes[p.d[from + i]] && !dark[from + i] ? 1 : 0;
    }
    return q;
  })());
  if (l >= 0.1) stain(map, X, map.first + oy, DUSK, l);
  if (map.sunny && NIGHT.level < 0.5)
    stain(map.sunny, X, SCENE.ground.top + oy, WARM, 2 * clearSky());
}
// Uses a drawing as a stain. The opacity is the value of the paint times k.
const STAIN = brush(
    `float l = floor(float(sprite(AT)) * K.x); if (l < 1.) discard; paint(C, l / 16.);`,
  ),
  stain = (art, x, y, c, k = 1, overlay = true) =>
    STAIN(x - art.ox, y - art.oy, art.w, art.h, { art, c, k: [k, 0, 0, 0], overlay });
// Draws somebody or something with its shadow. lift: the height above the ground.
const place = (p, x, y, d, L, lift = 0) => {
  throwShade(p, x, y, d, L);
  worthSeeing(y, () => groundedAt(y, () => cast(p, x, y - lift, d)));
};
// A drawing laid flat on the ground, away from the sun. For each dot of the ground, finds the first dot of the drawing from the top that lands there.
const TIPPED = brush(`
  float k = K.z, lean = K.w, whole = floor(K.x), part = K.x - whole; ivec4 size = ivec4(K2); bool back = FLIPPED;   // K2: the size of the drawing, and where in it somebody stands
 
  int row = P.y - PLACE.y; float dark = 0.;   // K.y: where the feet are, within the box. Between two dots, each gets its share
  for (int side = 0; side < 2; side++) {
    int dot = P.x - PLACE.x - side; bool found = false;
    for (int up = min(size.w, int(ceil((float(row) + 1. - K.y) / k))); !found && up >= 0 && float(up) * k + K.y >= float(row); up--) {
      if (floor(K.y + float(up) * k) != float(row) || size.w - up >= size.y) continue;
      for (int half_ = 0; !found && half_ < 2; half_++) {
        int off = dot - int(floor(whole + lean * float(up) + .5 * float(half_))), a = size.z + (back ? -off : off); if (a < 0 || a >= size.x || sprite(ivec2(a, size.w - up)) == 0) continue;
        found = true; dark += (side == 0 ? 1. - part : part) * max(0., L - (up > 16 ? 2. : up > 9 ? 1. : 0.));
      }
    }
  }
  if (dark < .5) discard; paint(C, dark / 16.);`);
// The scene says what stands where. The length, direction and darkness of the shadow follow the same rules for everything. L: how far the view has moved.
function throwShade(p, X, Y, d, L) {
  if (mirror) {
    // The sun stays where it is.
    const x = mirror - X;
    forNow(() => {
      mirror = 0;
      throwShade(readable(p), x, Y, -d, L);
    });
    return;
  }
  if (DEV) SHADES.add(p);
  const l = Math.round(6 * gloom());
  if (l < 1) return;
  // A shadow lies on the ground, so it follows the ground's dots. Only moving things share their shadow between two dots.
  const ground = Math.floor(X + L + 1e-6),
    part = clamp(X + L - ground);
  X = dotAt(ground - L);
  const lean = fan(ground + part, Y - levelGround) * SHORT,
    down = shadowFalls(Y - oy),
    far = lean * p.oy,
    x0 = Math.floor(X + Math.min(0, far) - Math.max(p.ox, p.w - p.ox)) - 1,
    x1 = Math.ceil(X + Math.max(0, far) + Math.max(p.ox, p.w - p.ox)) + 2,
    y0 = Math.floor(Y);
  groundedAt(Y, () =>
    TIPPED(x0, y0, x1 - x0 + 1, Math.ceil(p.oy * down) + 2, {
      art: p,
      c: DUSK,
      l,
      k: [X + part - x0, Y - y0, down, lean],
      k2: [p.w, p.h, p.ox, p.oy],
      flip: d < 0,
      overlay: true,
    }),
  );
}
const parkedShade = (c, L) =>
  throwShade(c.art, c.x - L + (c.turned ? c.w - 1 : 0), c.y - 1 + oy, c.turned ? -1 : 1, L);
const SHADES = new Set(); // The drawings that have a shadow. In the --dev build, things without one are reported (dev.js).
