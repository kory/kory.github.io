/* ---------- long evening shadows, fanning out from the spot where the sun is going down, and after dark from under the moon ---------- */
const DUSK = pack([34, 20, 52]), WARM = pack([255, 150, 84]);
let shadeMap = null, moonMap = null;
const source = () => NIGHT.level > .5 ? SCENE.moon() : SCENE.sun()[0],
  gloom = () =>
    NIGHT.level > .5 ? (2 * NIGHT.level - 1) * SCENE.moonlight.shadows : (1 - 2 * NIGHT.level) * SCENE.sunlight.shadows; // where the light comes from. The moon's are softer than the sun's, and between the two there are none at all. Those of all other lights: lights.js
// the same two that throw the shadows shine on whatever stands in their way (lights.js), and one takes over from the other as the night falls. What each is like: sunlight and moonlight, scene.js.
// The sun is low, and behind everything: it only catches edges. The moon is high, and shines on the ground and on every slope
// where the moon is on the screen: she comes up as the night falls
const moonRow = () => Math.round(lerp(SCENE.horizon + oy + 14, W > H ? 52 : 118, NIGHT.level));
const shines = (
    x,
    seen,
    { colour, strong, lights, high, reach },
    much,
    against = 0,
  ) => [x, colour, strong * much, lights, high, reach, true, against, seen],
  skylight = (what) => lerp(SCENE.sunlight[what], SCENE.moonlight[what], NIGHT.level),
  highUp = (row) => Math.atan((SCENE.horizon - row) / LENS) / TURN * 360; // for whatever stands where it is painted: how many degrees that is
// As the night falls the sun goes down behind whatever there is, and its light with it. The moon only shines once she is up. In between it is dusk: nothing shines, but the sky still glows, and whatever stands in front of that is dark. low: how many rows the sun has sunk. What still shows of it is its upper edge
casts((t, L) => {
  const n = NIGHT.level, [x, row] = SCENE.sun(), { low, wide } = SCENE.sunlight;
  return [
    shines(
      x - L,
      row - wide + low * n + oy,
      { ...SCENE.sunlight, high: SCENE.sunlight.high ?? highUp(row - wide + low * n) },
      1 - smooth(.1, .6, n),
      1 - smooth(.6, 1, n),
    ),
    shines(SCENE.moon() - L, moonRow(), { ...SCENE.moonlight, high: SCENE.moonlight.high * smooth(.4, 1, n) }, smooth(.55, 1, n)),
  ];
});
const fan = (x, base) => clamp((x - source()) / (base - SCENE.horizon), -2.2, 2.2);
// a house or a tree. A sheet's bare: what it looked like before anything stood on it, a hillside, say. That throws no shadows
const solid = (x, y) => {
  const p = SHEETS[0], v = p.at(x, y);
  return v && !(p.bare && v === p.bare[p.index(x, y)]);
};
function shadowsFrom(sx) { // everything that stands on the first sheet, laid down across the ground, away from a light at sx
  if (!SCENE.ground) return null;
  const { top, deep, above, takes } = SCENE.ground,
    { wide, left, horizon } = SCENE,
    stretch = .36,
    map = new Sprite(wide, deep),
    paint = SHEETS[0].d;
  for (let j = 0; j < deep; j++) {
    for (let i = 0; i < wide; i++) {
      const X = i + left, y = top + j, bx = sx + (X - sx) * (top - horizon) / (y + 1 - horizon), up = top - 2 - (j + 1) / stretch;
      if (takes[paint[y * wide + i]]) map.d[j * wide + i] = up > above && solid(bx, up) ? 5 : 1;
    }
  }
  return Object.assign(map, { sx });
}
function bakeShadows() {
  shadeMap = shadowsFrom(SCENE.sun()[0]);
}
// whatever else is painted on a sheet and stands on the ground (depths, backdrop.js) throws a shadow by itself: a hedge, a bench, a lamp post. It falls towards us, and away from the light
const SHORT = .42; // how long a shadow is, for each dot of height
// and how far down the picture it comes for that. Right in front of us (SCENE.ground.near) it lies flatter, more to the side: as flat as it takes, or it would fall below the edge of the picture
const falls = (row, k = SHORT, tall = 30) =>
  row >= (SCENE.ground?.near ?? Infinity) ? Math.min(k * .7, Math.max(.08, (H - oy - 1 - row) / tall)) : k;
let levelGround = 0; // oy at the start of the frame. Our side of a street may be drawn a little higher
function shadeSheet(p, X) {
  const l = gloom(), sx = Math.round(source() / 8) * 8, lower = oy - levelGround, top = SCENE.ground ? SCENE.ground.top + 4 : 0;
  if (l < .1) return;
  if (!p.standers) { // [x, the row of its foot, how high above that], for every dot that stands. The houses have a shadow of their own (groundShade)
    p.standers = [];
    p.deep.forEach((v, i) => {
      const foot = v >> 1, up = foot - (i / p.w | 0);
      if (v && !(v & 1) && up > 0 && up < 110 && (foot > top || p !== SHEETS[0])) p.standers.push(i % p.w, foot, up);
    });
    p.shades = {};
  }
  if (!p.standers.length) return;
  const map = p.shades[sx + ',' + (H - oy)] ||= (() => {
    if (Object.keys(p.shades).length > 24) p.shades = {};
    const { w, h, ox, standers, deep } = p,
      first = standers.reduce((a, v, i) => i % 3 === 1 ? Math.min(a, v) : a, h),
      q = new Sprite(w, h - first, 0, 0);
    for (let i = 0; i < standers.length; i += 3) {
      const x = standers[i],
        foot = standers[i + 1],
        up = standers[i + 2],
        lean = clamp((x - ox - sx) / (foot + lower - SCENE.horizon), -2.2, 2.2);
      const u = Math.round(x + lean * SHORT * up),
        v = foot + Math.floor(up * falls(foot)),
        at = v * w + u,
        dark = (up > 30 ? 4 : up > 16 ? 5 : 6) + (foot >= (SCENE.ground?.near ?? Infinity) ? 3 : 0); // bark is dark already
      if (u < 0 || u >= w || v >= h || !(deep[at] & 1)) continue;
      const to = (v - first) * w + u;
      if (q.d[to] < dark) q.d[to] = dark;
    }
    q.first = first;
    return q;
  })();
  stain(map, X, map.first + oy, DUSK, l);
}
// l: how dark in the shade; by day the rest is warm
const SHADED = brush(
  `int v = sprite(AT); if (v == 5) { if (L < 1.) discard; paint(C, L / 16.); } else if (v == 1 && K.x > 0.) paint(C2, 2. / 16.); else discard;`,
);
function groundShade(L) {
  if (!SCENE.ground) return;
  const night = NIGHT.level > .5;
  if (night && (!moonMap || moonMap.sx !== SCENE.moon())) moonMap = shadowsFrom(SCENE.moon());
  const art = night ? moonMap : shadeMap;
  SHADED(SCENE.left - L, SCENE.ground.top + oy, art.w, art.h, {
    art,
    c: DUSK,
    c2: WARM,
    l: Math.round(5 * gloom()),
    k: [NIGHT.level < .5, 0, 0, 0],
  });
}
// a drawing used as a stain: the higher its paint, the more solid, times k
const STAIN = brush(`float l = floor(float(sprite(AT)) * K.x); if (l < 1.) discard; paint(C, l / 16.);`),
  stain = (art, x, y, c, k = 1, flat = true) => STAIN(x - art.ox, y - art.oy, art.w, art.h, { art, c, k: [k, 0, 0, 0], flat });
// one dot of shade, for shapes that are easier to spell out. Each dot only once, or it gets darker still
const darken = (x, y, l) => l >= 1 && stroke(0, Math.trunc(x), y, 1, 1, DUSK, l, NOTHING, 0, 0, 0, 0, false, true);
// somebody or something, and its shadow. lift: how high off the ground
const place = (p, x, y, d, base, L, k, l, lift = 0) => {
  throwShade(p, x, y, d, base, L, k, l);
  groundedAt(y, () => cast(p, x, y - lift, d));
  if (staged()) notice(x - p.w / 4, x + p.w / 4, y - lift - p.oy + inked(p)[2] - 2, y); // leaves make way for whoever is out there while something is going on
};
// any drawing, tipped over onto the ground away from the sun. For every dot on the ground: which dot of the drawing, from the top down, is the first to land here?
const TIPPED = brush(`
  float k = K.z, lean = K.w, whole = floor(K.x), part = K.x - whole; ivec4 size = ivec4(HOW.w & 255u, HOW.w >> 8 & 255u, HOW.w >> 16 & 255u, HOW.w >> 24); bool back = (HOW.y & 256u) != 0u;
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
function throwShade(p, X, Y, d, base, L, k = .42, l = 6) {
  if (mirror) { // the sun stays where it is
    const was = mirror;
    mirror = 0;
    throwShade(readable(p), was - X, Y, -d, base, L, k, l);
    mirror = was;
    return;
  }
  if (DEV) SHADES.add(p);
  l = Math.round(l * gloom());
  if (l < 1) return;
  if (DEV && Math.max(p.w, p.h, p.ox, p.oy) > 255) throw new Error('too big a drawing for a shadow');
  // it lies on the ground, so it goes by the ground's own dots: which one, and only whoever is walking gets a share of the next
  const ground = Math.floor(X + L + 1e-6), part = clamp(X + L - ground);
  X = dotAt(ground - L);
  const lean = fan(ground + part, base) * k,
    down = falls(Y - oy, k),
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
      c2: (p.w | p.h << 8 | p.ox << 16 | p.oy << 24) >>> 0,
      flip: d < 0,
      flat: true,
    }));
}
const parkedShade = (c, L, base, k) =>
  throwShade(c.art, c.x - L + (c.turned ? c.w - 1 : 0), c.y - 1 + oy, c.turned ? -1 : 1, base, L, k);
const SHADES = new Set(); // which drawings have a shadow. Only while building: whoever stands around without one is named (dev.js)
// every tree that stands between these two rows. How wide the pool of shade is depends on how wide its boughs reach
const shadeTrees = (from, to, L) => {
  for (const T of TREES) if (T.y >= from && T.y < to) treeShade(T, T.y + oy - levelGround, crownOf(T), L);
};
const crownOf = (T) =>
  T.crown ||= (() => {
    const ends = [];
    T.forEach((b, i) => ends[i] = (ends[b.par] || 0) + Math.cos(b.a) * b.len);
    return clamp(Math.round(Math.max(...ends.map(Math.abs))), 12, 60);
  })();
function treeShade(T, base, rx, L) { // trunk, then a dappled pool where the leaves are
  const f = Math.round(fan(T.x, base) * 40) / 40, s = falls(T.y, SHORT, 64) / SHORT, key = [f, base, rx, s].join();
  if (T.shadeOf !== key) {
    T.shadeOf = key;
    const wide = rx + 80,
      p = T.shade = new Sprite(wide * 2, 48, wide, 8),
      dot = (x, y, l) => {
        const i = p.index(x, y);
        if (i >= 0 && !p.d[i]) p.d[i] = l;
      };
    for (let i = 0; i < 12; i++) for (let j = -1; j < 2; j++) dot(j + f * i, i * s, 6);
    for (let y = Math.ceil(-10 * s); y <= 10 * s; y++) {
      for (let x = -rx; x <= rx; x++) {
        const e = Math.hypot(x / rx, y / 10 / s);
        if (e < 1 && noise(x * .22 + T.x, y * .5) + (1 - e) * .5 > .56) dot(f * 22 + x + f * y / s, 22 * s + y, 5);
      }
    }
  }
  groundedAt(T.y + oy, () => stain(T.shade, T.x - L, T.y + oy, DUSK, gloom()));
}
