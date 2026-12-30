/* ---------- long evening shadows, fanning out from the spot where the sun is going down, and after dark from under the moon ---------- */
const DUSK = pack([34, 20, 52]), WARM = pack([255, 150, 84]);
const source = () => NIGHT.level > .5 ? SCENE.moon() : SCENE.sun()[0],
  gloom = () =>
    clearSky() *
    (NIGHT.level > .5 ? (2 * NIGHT.level - 1) * SCENE.moonlight.shadows : (1 - 2 * NIGHT.level) * SCENE.sunlight.shadows); // where the light comes from. The moon's are softer than the sun's, and between the two there are none at all. Those of all other lights: lights.js
// the same two that throw the shadows shine on whatever stands in their way (lights.js), and one takes over from the other as the night falls. What each is like: sunlight and moonlight, scene.js.
// The sun is low, and behind everything: it only catches edges. The moon is high, and shines on the ground and on every slope
// where the moon is on the screen: she comes up as the night falls
const moonRow = () => Math.round(lerp(SCENE.horizon + oy + 14, W > H ? 52 : 118, NIGHT.level));
// where in the scene the light is, [x, row]: the sun, and after dark the moon. For whatever shades itself, like a cloud
const lightSpot = () => {
  const [x, row] = SCENE.sun();
  return [lerp(x, SCENE.moon(), NIGHT.level), lerp(row, moonRow() - oy, NIGHT.level)];
};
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
  const n = NIGHT.level, clear = clearSky(), [x, row] = SCENE.sun(), { low, wide } = SCENE.sunlight;
  return [
    shines(
      x - L,
      row - wide + low * n + oy,
      { ...SCENE.sunlight, high: SCENE.sunlight.high ?? highUp(row - wide + low * n) },
      (1 - smooth(.1, .6, n)) * clear,
      (1 - smooth(.6, 1, n)) * clear,
    ),
    shines(
      SCENE.moon() - L,
      moonRow(),
      { ...SCENE.moonlight, high: SCENE.moonlight.high * smooth(.4, 1, n) },
      smooth(.55, 1, n) * clear,
    ),
  ];
});
const fan = (x, base) => clamp((x - source()) / (base - SCENE.horizon), -2.2, 2.2);
// everything that is painted on a sheet and stands on the ground (depths, backdrop.js) throws a shadow by itself: a house, a tree, a hedge, a lamp post. It falls towards us, and away from the light. Only the bare hills throw none
const SHORT = .42; // how long a shadow is, for each dot of height
// and how far down the picture it comes for that. Right in front of us (SCENE.ground.near) it lies flatter, more to the side: as flat as it takes, or it would fall below the edge of the picture
const falls = (row, k = SHORT, tall = 30) =>
  row >= (SCENE.ground?.near ?? Infinity) ? Math.min(k * .7, Math.max(.08, (H - oy - 1 - row) / tall)) : k;
let levelGround = 0; // oy at the start of the frame. Our side of a street may be drawn a little higher
function shadeSheet(p, X) {
  const l = gloom(), sx = Math.round(source() / 8) * 8, lower = oy - levelGround;
  if (l < .1 && NIGHT.level > .5) return;
  if (!p.standers) { // [x, the row of its foot, how high above that], for every dot that stands
    const { w, deep } = p, stands = (i) => deep[i] && !(deep[i] & 1) && !(p.bare && p.d[i] === p.bare[i]);
    p.standers = [];
    deep.forEach((v, i) => {
      if (!stands(i)) return;
      const x = i % w, y = i / w | 0;
      // an eave or a bough doesn't stand where the ground shows below it. A bough stands where the lowest of its neighbours does, its trunk. Anything that was built stands where most of its neighbours do, leaves not counted
      const leaf = LEAFY[p.d[i]], votes = new Map();
      let foot = v >> 1;
      for (const d of [-1, 1]) {
        for (let k = d < 0 ? 1 : 0; k < 10 && x + k * d >= 0 && x + k * d < w && stands(i + k * d); k++) {
          const its = deep[i + k * d] >> 1;
          if (leaf) foot = Math.max(foot, its);
          else if (!LEAFY[p.d[i + k * d]]) votes.set(its, (votes.get(its) || 0) + 1);
        }
      }
      if (votes.size > 1) foot = [...votes].reduce((a, b) => b[1] > a[1] ? b : a)[0];
      if (foot > y && foot - y < 110) p.standers.push(x, foot, foot - y);
    });
    p.shades = {};
  }
  const map = p.shades[sx + ',' + (H - oy)] ||= (() => {
    if (Object.keys(p.shades).length > 24) p.shades = {};
    const { w, h, ox, standers, deep } = p, dark = new Uint8Array(w * h), behind = new Uint16Array(w * h).fill(h);
    let first = h, last = 0;
    const darker = (at, much) => {
      if (dark[at] >= much) return;
      const v = at / w | 0;
      dark[at] = much;
      first = Math.min(first, v);
      last = Math.max(last, v);
    };
    // twice: where does the light that every dot is in the way of land? Then: whatever is in the way of the same light, further from it, is in the shade itself
    for (const onThings of [false, true]) {
      for (let i = 0; i < standers.length; i += 3) {
        const x = standers[i],
          foot = standers[i + 1],
          up = standers[i + 2],
          lands = (x) => Math.round(x + clamp((x - ox - sx) / (foot + lower - SCENE.horizon), -2.2, 2.2) * SHORT * up),
          v = foot + Math.floor(up * falls(foot)),
          much = (up > 16 ? 5 : 6) + (foot >= (SCENE.ground?.near ?? Infinity) ? 3 : 0); // bark is dark already
        if (v >= h) continue;
        if (onThings) {
          const u = lands(x);
          if (u >= 0 && u < w && behind[v * w + u] < foot - 8) darker((foot - up) * w + x, 5);
          continue;
        }
        for (let y = foot - up + 1; up < 8 && y <= foot && deep[y * w + x] & 1; y++) darker(y * w + x, much); // the ground right at its foot
        for (let u = Math.max(0, lands(x)), to = Math.min(w, Math.max(u + 1, lands(x + 1))); u < to; u++) { // up to where the next dot lands: a shadow gets wider
          const at = v * w + u;
          behind[at] = Math.min(behind[at], foot);
          if (deep[at] & 1) darker(at, much);
        }
      }
    }
    const q = new Sprite(w, Math.max(1, last - first + 1), 0, 0);
    if (last >= first) q.d.set(dark.subarray(first * w, (last + 1) * w));
    q.first = Math.min(first, last);
    if (SCENE.ground && p === SHEETS[0]) { // what is left of the open ground is warm by day
      const { top, deep, takes } = SCENE.ground, from = top * w;
      q.sunny = new Sprite(w, deep, 0, 0);
      for (let i = 0; i < w * deep; i++) q.sunny.d[i] = takes[p.d[from + i]] && !dark[from + i] ? 1 : 0;
    }
    return q;
  })();
  if (l >= .1) stain(map, X, map.first + oy, DUSK, l);
  if (map.sunny && NIGHT.level < .5) stain(map.sunny, X, SCENE.ground.top + oy, WARM, 2 * clearSky());
}
// a drawing used as a stain: the higher its paint, the more solid, times k
const STAIN = brush(`float l = floor(float(sprite(AT)) * K.x); if (l < 1.) discard; paint(C, l / 16.);`),
  stain = (art, x, y, c, k = 1, flat = true) => STAIN(x - art.ox, y - art.oy, art.w, art.h, { art, c, k: [k, 0, 0, 0], flat });
// one dot of shade, for shapes that are easier to spell out. Each dot only once, or it gets darker still
const darken = (x, y, l) => l >= 1 && stroke(0, Math.trunc(x), y, 1, 1, DUSK, l, NOTHING, 0, 0, 0, 0, false, true);
// somebody or something, and its shadow. lift: how high off the ground
const place = (p, x, y, d, L, lift = 0) => {
  throwShade(p, x, y, d, L);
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
// the scene says what stands where. How long its shadow is, which way it falls and how dark it is, is the same for everybody. L: how far the view has moved
function throwShade(p, X, Y, d, L) {
  if (mirror) { // the sun stays where it is
    const was = mirror;
    mirror = 0;
    throwShade(readable(p), was - X, Y, -d, L);
    mirror = was;
    return;
  }
  if (DEV) SHADES.add(p);
  const l = Math.round(6 * gloom());
  if (l < 1) return;
  if (DEV && Math.max(p.w, p.h, p.ox, p.oy) > 255) throw new Error('too big a drawing for a shadow');
  // it lies on the ground, so it goes by the ground's own dots: which one, and only whoever is walking gets a share of the next
  const ground = Math.floor(X + L + 1e-6), part = clamp(X + L - ground);
  X = dotAt(ground - L);
  const lean = fan(ground + part, Y - levelGround) * SHORT,
    down = falls(Y - oy),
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
const parkedShade = (c, L) => throwShade(c.art, c.x - L + (c.turned ? c.w - 1 : 0), c.y - 1 + oy, c.turned ? -1 : 1, L);
const SHADES = new Set(); // which drawings have a shadow. Only while building: whoever stands around without one is named (dev.js)
