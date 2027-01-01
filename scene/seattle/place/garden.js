/* ---------- the near end of the garden, seen from the porch, which only phones and other tall screens reach ---------- */
const PATHLIGHT = fixture();
{ // left to right, as it really is: shrubs, the sunken driveway, the brick path, the lawn with its border of rocks, the paver path down to the pink steps, more shrubs
  const FROM = 417, sheet = drawing(WORLD, TALL, -X0, 0, P => {   // painted on its own sheet, and only the rows from here down are used: ordinary screens end above it
    P.d.set(near.d); const R = seeded(123), between = ranged(R), pathX = y => 456 - (y - FROM) * .25, pathW = y => 18 + (y - FROM) * .35, border = x => 421 + Math.pow(clamp((x - 206) / 212), 1.7) * 8;
    const shrub = (x, y, a, b, m, tips, n) => { blob(P, x, y, a, b, x + 400 | 0, m, 2.8); scatter(R, n, x, y - 1, a, b, (u, v) => P.put(u, v, tips, between(3.6, 6.4))); };
    const fern = (x, y, r) => { for (let i = 0; i < 13; i++) { const a = -Math.PI * (i + .5) / 13, q = r * between(.75, 1.05); for (let k = 0; k < q; k++) P.put(x + Math.cos(a) * k, y + Math.sin(a) * k * .8 + k * k * .03, LEAF, 2.6 + k / q * 3.4); } };
    const light = (x, y) => { P.box(x, y - 7, x + 1, y + 1, DARK, 1); PATHLIGHT.paint(P, () => P.box(x - 1, y - 8, x + 2, y - 6, LAMP, 7)); P.box(x - 3, y - 9, x + 4, y - 8, DARK, 2); P.box(x - 2, y - 10, x + 3, y - 9, SLATE, 3); };   // along the edge of a path, and nowhere else

    // the lawn, from the brick path round to the pavers
    for (let y = FROM; y < TALL; y++) for (let x = Math.ceil(patioX(y) + patioHalf(y) + 2); x < pathX(y) - pathW(y) - 3; x++) if (x > 200 && y > border(x)) P.put(x, y, GRASS, 2.4 + noise(x * .12, y * .3) * 2.4 + (cell(x, y) - .5) * 1.5 + (y - FROM) * .02);

    // long grasses and orange poppies to the left of the brick path
    const grass = (x, y, h, n, m) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2 + between(-.1, .1); P.line(x + a * 2, y, x + a * h * .5, y - h * (1 - a * a * .4), m, between(3, 5)); P.put(x + a * h * .62, y - h * (1 - a * a * .4) + 1, m, 5); } };
    for (const [x, y, h, n, m] of [[129, 439, 15, 9, BUTTER], [134, 432, 12, 8, SAGE], [133, 447, 14, 9, BUTTER], [141, 429, 9, 7, LEAF], [128, 430, 11, 7, SAGE], [122, 441, 12, 8, SAGE], [121, 448, 12, 8, BUTTER]]) grass(x, y, h, n, m);
    blob(P, 150, 440, 17, 7, 61, LEAF, 2.6); blob(P, 166, 446, 11, 5, 62, LEAF, 2.4);
    for (const [x, y] of [[136, 437], [143, 434], [150, 432], [157, 435], [147, 440], [154, 441], [163, 439], [139, 443], [161, 445], [169, 443], [147, 446], [175, 447]]) { P.line(x + .5, y + 2, x + between(-1, 2), y + 5, LEAF, 5); P.box(x - 1, y, x + 2, y + 1, LAMP, 3.4); P.put(x, y + 1, TAIL, 7); P.put(x - 1, y - 1, LAMP, 4); P.put(x + 1, y - 1, LAMP, 4); }   // poppies

    // one low line of rocks where the bed meets the grass, all the way round
    for (let x = 211; x < 404;) { const a = between(3.2, 5.6); x += a; rock(P, R, x, border(x) + between(-.6, .6), a, a * between(.55, .7), R() < .5 ? WALK : R() < .6 ? SIDE : STONE); x += a * .8; }
    fern(383, 427, 11);

    // the path: grey pavers between brick edges, down to the steps
    for (let y = FROM; y < 437; y++) { const c = pathX(y), w = pathW(y); for (let x = Math.floor(c - w - 3); x < c + w + 3; x++) { const e = Math.abs(x - c), row = y - FROM >> 2; if (e > w) P.put(x, y, CLAY, 4.8 + groove(y, 3, 2)); else P.put(x, y, WALK, 2.8 + cell(Math.floor((x - c + 60 + (row & 1) * 4) / 8), row + 20) * 2.2 + groove(y - FROM, 4, 1.7) + groove(x - c + 60 + (row & 1) * 4, 8, 1.7)); } }

    // the big dark pot by the lamp, where the rocks run out
    P.ell(413, 431, 9, 2, DARK, 1); P.poly([[404, 420], [422, 420], [419, 431], [407, 431]], DARK, x => 6.6 - (x - 404) * .22); P.ell(413, 419.6, 10, 2.2, STONE, 1.6); P.ell(413, 419.6, 8, 1.3, WOOD, 1.6);

    // the silvery mound and the shrubs to the right, and the big ones at the left end
    for (const [x, y, a, b, m, tips] of [[-44, 434, 22, 11, HEDGE, LEAF], [566, 433, 20, 9, HEDGE, LEAF], [606, 438, 22, 11, FIR, HEDGE], [648, 434, 20, 10, HEDGE, LEAF], [684, 440, 16, 9, FIR, SAGE]]) shrub(x, y, a, b, m, tips, a * b * .5);
    shrub(520, 431, 24, 12, SAGE, SAGE, 150); scatter(R, 60, 520, 428, 22, 9, (u, v) => P.put(u, v, WHITE, between(3, 5))); shrub(546, 443, 12, 6, HEDGE, TULIP, 26); fern(584, 446, 11);

    // the pink porch steps, a pot at each end, and the iron railing down both sides
    for (let k = 0; k < 4; k++) { const y = 437 + k * 3, w = 28 + k * 4; P.box(450 - w, y, 450 + w, y + 2, TULIP, 6.4); P.box(450 - w, y + 2, 450 + w, y + 3, TULIP, 3); }
    for (const d of [-1, 1]) {
      const X = k => Math.round(450 + d * k), top = k => 428 - 8.6 * (1 - Math.exp((32 - k) / 16)), foot = k => 439 + (k - 32) * .9;   // from the post at the foot of the steps, rising and curving away as the stairs come up toward us
      for (let k = 36, gap = 3.4; k < 82; k += gap, gap += .35) P.box(X(k), top(k), X(k) + 1, foot(k), DARK, 1.6);
      along(32, 0, 85, 0, 106, k => { P.put(X(k), foot(k) - 2, DARK, 2); P.put(X(k), top(k) + 1, DARK, 1); P.put(X(k), top(k), DARK, 3); P.put(X(k), top(k) - 1, SLATE, 2); });
      for (const [k, y, end] of [[32, 427, 441], [85, 419, TALL]]) { P.box(X(k) - 1, y, X(k) + 1, end, DARK, 2.4); P.box(X(k) - 2, y - 2, X(k) + 2, y, SLATE, 2.4); }
      P.poly([[X(24) - 4, 434], [X(24) + 4, 434], [X(24) + 3, 440], [X(24) - 3, 440]], WHITE, 4.6); P.box(X(24) - 5, 433, X(24) + 5, 435, SLATE, 5); P.ell(X(24), 432, 3.6, 2, LEAF, 4); P.put(X(24) - 1, 431, TULIP, 7); P.put(X(24) + 2, 432, BLOOM, 7);
    }
    for (const [x, y] of [[159, 431], [180, 446], [430, 428]]) light(x, y);
  });
  near.d.set(sheet.d.subarray(FROM * WORLD), FROM * WORLD);
}
