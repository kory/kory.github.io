/* ---------- light you can see: glows, halos and beams, on a layer of their own. And smoke, which is paint ---------- */
// Light isn't paint. It has a layer of its own, a colour and an opacity for every dot, and is laid over the finished picture at the very end (show, gpu.js). So it stays soft whatever it falls on, and whatever is painted in front of it afterwards covers it
// one dot of it. l: how strong, 0 to 16, and anything in between
const GLEAM = brush(`shine(C, L);`),
  gleam = (x, y, c, l) => {
    if (l >= .1) GLEAM(x, y, 1, 1, { c, l: Math.min(l, 16) });
  };
const soft = (q) => q < 1 ? (1 - q * q) ** 2 : 0; // from 1 in the middle to 0 at the edge, without a corner anywhere
// round
const SHEEN = brush(
  `vec2 q = (vec2(AT) + floor(-K.xy) - SLIDE) / K.xy; float near = 1. - dot(q, q); if (near <= 0.) discard; shine(C, near * near * K.z);`,
);
const sheen = (x, y, rx, ry, c, strong) => {
  const a = Math.floor(-rx), b = Math.floor(-ry);
  if (strong > .1) {
    SHEEN(x + a, y + b, Math.floor(rx) - a + 2, Math.floor(ry) - b + 2, { c, k: [rx, ry, strong, 0] });
  }
};
// something that shines, and lights up what is around it (lights.js)
const halo = (x, y, rx, ry, c, strong, row) => {
  sheen(x, y, rx, ry, c, strong);
  light(x, y, Math.max(rx, ry) * 2 + 8, c, strong * .018, row);
};
// a headlamp shining to the left: how far, how wide at the end, how much it points down
const BEAMS = brush(`
  float i = float(AT.x) - K.x - SLIDE.x, j = float(AT.y) - K.y - 2. - SLIDE.y, q = -i / K.x; if (q < 0. || q > 1.) discard; float off = abs(j - q * K.w) / (1.6 + q * K.y);
  if (off >= 1.) discard; float soft = 1. - off * off; shine(C, soft * soft * pow(1. - q, 1.5) * K.z);`);
const beam = (x, y, long, wide, c, strong, drop = 0) => {
  long = Math.round(long);
  wide = Math.ceil(wide);
  if (strong > .1) {
    BEAMS(x - long, y - wide - 2, long + 2, wide * 2 + 6 + Math.ceil(drop), {
      c,
      k: [long, wide, strong, drop],
    });
  }
};
// not light but paint: a soft cloud of smoke, steam or dust, dithered. u, v: where the dither starts, so it can stay put while the cloud moves
const PUFFED = brush(`
  ivec2 at = AT + ivec2(trunc(-K.xy)); int uv = int(K.w);
  float l = floor((1. - length((vec2(at) - SLIDE) / K.xy)) * K.z + bay(at.x + (uv & 3), at.y + (uv >> 2)) - .6); if (l < 1.) discard; paint(C, l / 16.);`);
const puff = (x, y, rx, ry, c, strong, u = 0, v = 0) => {
  const a = Math.trunc(-rx), b = Math.trunc(-ry);
  PUFFED(x + a, y + b, Math.floor(rx) - a + 2, Math.floor(ry) - b + 2, {
    c,
    k: [rx, ry, strong, (u & 3) + (v & 3) * 4],
  });
};
