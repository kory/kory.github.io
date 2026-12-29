/* ---------- long evening shadows, fanning out from the spot where the sun is going down, and after dark from under the moon ---------- */
const DUSK = pack([34, 20, 52]), WARM = pack([255, 150, 84]);
let shadeMap = null, moonMap = null;
const source = () => NIGHT.level > .5 ? SCENE.moon() : SCENE.sun()[0], gloom = () => Math.abs(1 - 2 * NIGHT.level); // where the light comes from; between the two there are no shadows at all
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
  cast(p, x, y - lift, d);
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
  l = Math.round(l * gloom());
  if (l < 1) return;
  if (DEV && Math.max(p.w, p.h, p.ox, p.oy) > 255) throw new Error('too big a drawing for a shadow');
  // it lies on the ground, so it goes by the ground's own dots: which one, and only whoever is walking gets a share of the next
  const ground = Math.floor(X + L + 1e-6), part = clamp(X + L - ground);
  X = dotAt(ground - L);
  const lean = fan(ground + part, base) * k,
    far = lean * p.oy,
    x0 = Math.floor(X + Math.min(0, far) - Math.max(p.ox, p.w - p.ox)) - 1,
    x1 = Math.ceil(X + Math.max(0, far) + Math.max(p.ox, p.w - p.ox)) + 2,
    y0 = Math.floor(Y);
  TIPPED(x0, y0, x1 - x0 + 1, Math.ceil(p.oy * k) + 2, {
    art: p,
    c: DUSK,
    l,
    k: [X + part - x0, Y - y0, k, lean],
    c2: (p.w | p.h << 8 | p.ox << 16 | p.oy << 24) >>> 0,
    flip: d < 0,
    flat: true,
  });
}
const parkedShade = (c, L, base, k) =>
  throwShade(c.art, c.x - L + (c.turned ? c.w - 1 : 0), c.y - 1 + oy, c.turned ? -1 : 1, base, L, k);
function treeShade(T, base, rx, L) { // trunk, then a dappled pool where the leaves are
  const f = fan(T.x, base), key = [f.toFixed(3), base, rx].join();
  if (T.shadeOf !== key) {
    T.shadeOf = key;
    const wide = rx + 80,
      p = T.shade = new Sprite(wide * 2, 48, wide, 8),
      dot = (x, y, l) => {
        const i = p.index(x, y);
        if (i >= 0 && !p.d[i]) p.d[i] = l;
      };
    for (let i = 0; i < 12; i++) for (let j = -1; j < 2; j++) dot(j + f * i, i, 6);
    for (let y = -10; y <= 10; y++) {
      for (let x = -rx; x <= rx; x++) {
        const e = Math.hypot(x / rx, y / 10);
        if (e < 1 && noise(x * .22 + T.x, y * .5) + (1 - e) * .5 > .56) dot(f * 22 + x + f * y, 22 + y, 5);
      }
    }
  }
  stain(T.shade, T.x - L, T.y + oy, DUSK);
}
