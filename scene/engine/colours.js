/* ---------- colours, and the materials that things are made of. Each material is a ramp from dark to light ---------- */
// A paint is a number that combines a material with one of eight shades, from 0 (dark) to 7 (light). The number 0 means no paint.
// dye(WOOD, 4) makes a paint. madeOf(paint) returns its material, and shadeIn(paint) its shade.
// The table LUT holds the colours. People and animals have brighter materials of their own, such as K.RED. Any material can be used for anything.
const dye = (m, shade = 0) => 1 + m * 8 + shade,
  madeOf = (paint) => (paint - 1) >> 3,
  shadeIn = (paint) => (paint - 1) & 7;
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255],
  mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  pack = (c) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
const tint = (hex) => pack(rgb(hex));
const blend = (a, b, t) =>
  (((((a & 0xff00ff) * (16 - t) + (b & 0xff00ff) * t) / 16) & 0xff00ff) |
    ((((a & 0xff00) * (16 - t) + (b & 0xff00) * t) / 16) & 0xff00) |
    0xff000000) >>>
  0;
const bytes = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255],
  moonlit = (c) => {
    const [r, g, b] = bytes(c);
    return [r * 0.3 + 5, g * 0.38 + 8, b * 0.6 + 22];
  },
  midnight = (c) => {
    const [r, g, b] = bytes(c),
      l = (r + g + b) / 3;
    return [8 + l * 0.13, 13 + l * 0.17, 36 + l * 0.3];
  };
// You can add as many materials as you like. A dot has two bytes for its paint (1 + material * 8 + shade), and the tables grow automatically (INKCOUNT).
const RAMP = {
  FIR: [0x101b1a, 0x4e6541],
  SIDE: [0x463e4e, 0xcfc0be],
  TRIM: [0x6b606a, 0xf0e6df],
  ROOF: [0x241d28, 0x7a6264],
  GRASS: [0x1b2e19, 0x7c924b],
  STREET: [0x37313c, 0x938487],
  WALK: [0x4a4248, 0xb1a09d],
  BRICK: [0x371c1f, 0xa8684e],
  WOOD: [0x241817, 0x89634d],
  HEDGE: [0x112117, 0x607b41],
  BLUE: [0x0b1e5a, 0x5f99f5],
  GREEN: [0x0d1e18, 0x608265],
  WHITE: [0x55505d, 0xf7f3f1],
  DARK: [0x0c0a10, 0x3f3a44],
  BLOOM: [0x82354f, 0xc9b7bc],
  CLAY: [0x542b21, 0xd89171],
  SLATE: [0x273346, 0x8da2b3],
  GLASS: [0x191c29, 0xa7847b],
  LAMP: [0xbc6b22, 0xffe9a4],
  TAIL: [0x540e0e, 0xff6749],
  FERRY: [0x394848, 0xf8f6ef],
  SAND: [0x3e332b, 0x9d846f],
  LEAF: [0x264322, 0xafb766],
  TULIP: [0x6f1a30, 0xc96d77],
  DAFF: [0x825c14, 0xc9b864],
  LILAC: [0x422d68, 0xac8ec4],
  SAGE: [0x2a3a34, 0xb4c69c],
  NAVY: [0x1c2c48, 0x82a4c4],
  BUTTER: [0x5c4230, 0xf4cf8c],
  STONE: [0x322c34, 0xbcaea6],
  CEDAR: [0x4a2d20, 0xd2a072],
  CREAM: [0x6e5f50, 0xfff0cc],
  AZURE: [0x0e3f58, 0x4cc4f2],
  EMERALD: [0x0b5a2c, 0x3fdc7c],
  MAGENTA: [0x5a0638, 0xff3aa8],
  GLACIER: [0x24466c, 0xa8cfee],
  CRIMSON: [0x3c0610, 0xf0303c],
  WATER: [0x2a5a8c, 0xf7f6f4], // Water in the air: drops, spray, a jet.
  SLUDGE: [0x47331f, 0xa37a50], // The same from a sewer.
};
const numbered = (ramps, from = 0) =>
  Object.fromEntries(Object.keys(ramps).map((name, m) => [name, from + m]));
const {
  FIR,
  SIDE,
  TRIM,
  ROOF,
  GRASS,
  STREET,
  WALK,
  BRICK,
  WOOD,
  HEDGE,
  BLUE,
  GREEN,
  WHITE,
  DARK,
  BLOOM,
  CLAY,
  SLATE,
  GLASS,
  LAMP,
  TAIL,
  FERRY,
  SAND,
  LEAF,
  TULIP,
  DAFF,
  LILAC,
  SAGE,
  NAVY,
  BUTTER,
  STONE,
  CEDAR,
  CREAM,
  AZURE,
  EMERALD,
  MAGENTA,
  GLACIER,
  CRIMSON,
  WATER,
  SLUDGE,
} = numbered(RAMP);
const FOLK = {
    SKINA: [0xa87464, 0xffe0cc],
    SKINB: [0xa06c58, 0xffd6bc],
    SKINC: [0xb48274, 0xffeade],
    BROWN: [0x2c1a18, 0x8a5a3c],
    BLOND: [0x8a5c2c, 0xf4cc7c],
    GREY: [0x6a6470, 0xe4dce0],
    INK: [0x15121c, 0x5a5468],
    RED: [0x7a1c2c, 0xf4705c],
    TEAL: [0x12504e, 0x6cd0b8],
    GOLD: [0x9a5e14, 0xffd060],
    PLUM: [0x482a62, 0xb884d8],
    DENIM: [0x1c2c50, 0x7090c4],
    CREAM: [0x9a8478, 0xfff2de],
    PINK: [0x9c3a62, 0xffa8c0],
    TAN: [0x7a4a24, 0xe8ac60],
    SNOW: [0xa498a4, 0xffffff],
    MOSS: [0x2c4424, 0x9cc068],
    HONEY: [0x47331f, 0xa37a50],
    AUBURN: [0x6c2a16, 0xe27c42],
    CLAUDE: [0x8a3c28, 0xf09474],
    GLOW: [0x9a5e14, 0xffd060],
    KELLY: [0x0a3420, 0x34ac62],
    SKIND: [0x7c4c38, 0xdca27a],
    SKINE: [0x9c6e52, 0xf6d2ae],
    POSTAL: [0x587cac, 0xd2e6fa],
    UTILITY: [0x7c3e0c, 0xffa050],
  },
  K = numbered(FOLK, Object.keys(RAMP).length);
// Light passes through these materials, so they never get a bright edge from the sun or a lamp (onEdge, lights.js). They are marked in the byte of the colour that is 255 for all others.
const EDGELESS = [WATER, SLUDGE],
  madeLike = (was, c) => ((c & 0xffffff) | (was & 0xff000000)) >>> 0; // Changes the colour and keeps that mark.
const LUT = (() => {
  const all = [
      ...Object.values(RAMP).map((ends) => [ends, 1.15]),
      ...Object.values(FOLK).map((ends) => [ends, 1]),
    ],
    out = new Uint32Array(8 + all.length * 8);
  all.forEach(([ends, bend], m) => {
    const [a, b] = ends.map(rgb);
    for (let s = 0; s < 8; s++) {
      out[dye(m, s)] = madeLike(
        (EDGELESS.includes(m) ? m : 255) << 24,
        pack(mix(a, b, Math.pow(s / 7, bend))),
      );
    }
  });
  return out;
})();
const INKCOUNT = LUT.length; // The number of different paints.
const ink = (m, q) => LUT[dye(m, q)]; // The colour of a material in one of its shades.
const paints = (q, ...m) => m.map((m) => ink(m, q));
const WARMTH = pack([255, 206, 120]),
  BEAM = pack([255, 226, 160]); // The colours of lamplight and headlights.
const packed = (...list) => list.map((c) => pack(c)); // Several colours at once, each as [red, green, blue].
