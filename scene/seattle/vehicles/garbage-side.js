/* ---------- the newer garbage truck, which is loaded from the side. Two bins roll up, and an arm lifts them one after the other and empties them at the top ---------- */
const TRACK = 47,
  sideLoaderArt = sheet(146, 70, 6, 60, (p, f) => {
    // An automated side loader, drawn from a photo, in the local colours. TRACK: the position of the arm, measured from the nose.
    const G = K.KELLY,
      on = f;
    p.box(4, -9, 118, -6, K.INK, 1.6);
    p.box(30, -17, 118, -6, K.INK, 1.2);
    p.box(20, -35, 22, -9, K.INK, 2);
    p.box(22, -33, 28, -12, K.INK, 1);
    p.ell(25, -22, 2.6, 2.6, K.GREY, 3);
    p.box(23, -38, 25, -26, K.GREY, 5);
    p.box(26, -17, 28, -13, K.SNOW, 5);
    p.box(19, -12, 34, -9, K.INK, 1); // The machinery and the exhaust behind the cab.
    p.poly(
      [
        [0, -8],
        [0, -19],
        [3, -28],
        [5, -30],
        [18, -30],
        [19, -28],
        [19, -8],
      ],
      K.SNOW,
      (x, y) => (y < -28 ? 7 : 6.2 + (y + 20) * -0.05),
    );
    p.poly(
      [
        [1, -19],
        [3.4, -27],
        [5, -27],
        [3.6, -19],
      ],
      K.INK,
      2,
    );
    p.box(6, -27, 14, -19, K.INK, 2);
    p.box(16, -27, 18, -19, K.INK, 3);
    p.line(4, -28, 4, -9, K.GREY, 5);
    p.line(15, -28, 15, -9, K.GREY, 5);
    p.ell(11, -23, 2.3, 2.5, K.SKINA, 5.8);
    p.box(8, -26, 13, -24, K.GOLD, 6);
    eyes(p, [9, 11], -23);
    p.box(8, -21, 14, -19, K.MOSS, 7);
    p.box(5, -26, 6, -20, K.INK, 1);
    p.box(7, -16, 10, -14, G, 6);
    p.box(10, -16, 13, -14, K.GOLD, 6);
    p.box(12, -12, 14, -11, K.GREY, 3); // The driver in a lime vest, who never has to get out.
    p.box(-2, -9, 5, -5, K.INK, 2.4);
    p.box(-1, -13, 1, -10, K.GLOW, 7);
    p.box(6, -8, 14, -7, K.GREY, 6);
    p.box(6, -6, 14, -5, K.GREY, 5);
    p.box(7, -32, 11, -30, K.GOLD, on ? 7 : 4);
    // The long rear part with a round end.
    p.poly(
      [
        [62, -16],
        [62, -43],
        [108, -43],
        [114, -41],
        [119, -36],
        [121, -29],
        [121, -24],
        [118, -16],
      ],
      G,
      (x, y) => 4.2 + (y < -41 ? 1.2 : 0) - (y + 30) * 0.02 - Math.max(0, x - 112) * 0.16,
    );
    p.box(62, -45, 110, -43, G, 5.6);
    p.line(62, -42, 109, -42, G, 2);
    p.box(110, -43, 112, -16, G, 6);
    p.line(112, -42, 112, -17, G, 2);
    const lime = (x, h, w = 1) => p.box(x, -20 - h, x + w, -20, K.MOSS, 7);
    p.box(66, -20, 108, -19, K.MOSS, 7);
    lime(71, 15);
    p.box(69, -33, 74, -32, K.MOSS, 7);
    p.box(70, -34, 73, -33, K.MOSS, 6);
    p.put(71, -36, K.MOSS, 7);
    p.put(70, -21, K.MOSS, 7);
    p.put(72, -21, K.MOSS, 7);
    [
      [76, 4],
      [79, 11],
      [82, 7],
      [85, 14],
      [88, 9],
      [91, 12],
      [94, 6],
      [97, 9],
      [100, 5],
      [103, 7],
      [106, 3],
    ].forEach(([x, h]) => lime(x, h, 2)); // The name of the city on its side.
    // The opening at the top, between two towers.
    p.box(34, -44, 62, -16, G, (x, y) => 4 - (y + 30) * 0.02);
    p.box(39, -49, 57, -42, K.INK, 1);
    for (const [x, d] of [
      [34, 1],
      [57, -1],
    ]) {
      const u = d > 0 ? x : x + 5;
      p.poly(
        [
          [u, -42],
          [u, -53],
          [u + d * 2, -54],
          [u + d * 6, -44],
          [u + d * 6, -42],
        ],
        G,
        5.4,
      );
      p.put(u + d * 2, -48, K.INK, 1);
    }
    p.box(39, -43, 57, -42, G, 6.4);
    p.line(34, -30, 61, -30, G, 2.4);
    p.line(34, -29, 61, -29, G, 5.4);
    p.line(61, -44, 61, -17, G, 2);
    for (const [x, y, m] of [
      [37, -26, K.SNOW],
      [37, -23, K.SNOW],
      [54, -26, K.SNOW],
      [57, -26, K.GOLD],
    ])
      p.box(x, y, x + 2, y + 2, m, 6);
    p.box(56, -23, 58, -18, K.RED, 5); // stickers, and a fire extinguisher
    for (let x = 35; x < 119; x++) p.box(x, -18, x + 1, -16, (x - 35) % 8 < 4 ? K.RED : K.SNOW, 6);
    p.box(118, -24, 120, -20, K.RED, on ? 7 : 5);
    for (let k = 0; k < 3; k++) {
      p.box(56, -14 + k * 2.4, 74, -13 + k * 2.4, K.SNOW, 6);
      p.box(56, -13 + k * 2.4, 74, -12 + k * 2.4, K.GREY, 2.4);
    } // the fuel tank
    // The track of the arm from bottom to top: dark steel with a rung in every second row, rails with worn yellow paint, and a black hose beside it.
    p.box(TRACK - 3, -50, TRACK + 4, -4, K.INK, (x, y) => (y & 1 ? 2.4 : 5.4));
    p.box(TRACK - 3, -50, TRACK - 2, -4, K.BLOND, 3);
    p.box(TRACK + 3, -50, TRACK + 4, -4, K.BLOND, 2);
    p.box(TRACK - 3, -50, TRACK + 4, -49, K.BLOND, 3);
    p.line(TRACK + 6, -46, TRACK + 5, -30, K.INK, 1);
    p.line(TRACK + 5, -30, TRACK + 6, -8, K.INK, 1);
    p.poly(
      [
        [14, -7],
        [16, -12],
        [21, -14],
        [26, -12],
        [29, -7],
      ],
      K.INK,
      2.6,
    );
    tyres(p, [22, 86, 102], -5.2, 6.2, null, [3.4, K.GREY, 6], [K.INK, 1.6]);
    for (const x of [22, 86, 102]) p.ell(x, -5.2, 1.4, 1.4, K.INK, 2);
    p.box(113, -9, 115, -2, K.INK, 2);
  }),
  sideLoader = driveBy('garbage', 50, [120, -22]);
// A wheeled bin seen from its handle side and held in the middle. k: how far it has turned, 0 to 10. First its top leans away from us, and at the end it is upside down. lid: how far the lid hangs open.
const TIPS = 2.45,
  tubArt = sheet(34, 46, 17, 24, (p, m, k, lid) => {
    const a = (k / 10) * TIPS,
      c = Math.cos(a),
      n = Math.sin(a),
      at = (z, d) => -(z * c + d * n),
      half = (z) => 5 + (z + 9) / 15,
      face = (z0, d0, z1, d1, q) => {
        const y0 = at(z0, d0),
          y1 = at(z1, d1),
          [w0, w1] = [half(z0), half(z1)];
        if (Math.abs(y1 - y0) > 0.6)
          p.poly(
            [
              [-w0, y0],
              [w0, y0],
              [w1, y1],
              [-w1, y1],
            ],
            m,
            q,
          );
      };
    if (lid) {
      const y = at(6, 5);
      p.box(-6, y, 7, y + 3 + lid * 3, m, 6.4);
    } // it swings down on the far side
    if (c > 0) {
      face(-9, 5.5, 6, 5.5, 4.2);
      for (const x of [-3, 0, 3]) p.line(x, at(-6, 5.5), x, at(3, 5.5), m, 2.6);
    } else face(-9, -5.5, 6, -5.5, 3.4);
    if (n > 0.05) face(-9, -5.5, -9, 5.5, 2.2);
    if (!lid) {
      const y = at(6, 5.5);
      p.box(-7, y - 2, 8, y, m, 6.6);
      p.box(-4, y, 5, y + 1, m, 1.6);
    }
    for (const s of [-1, 1]) {
      const y = at(-8, 5.5);
      p.ell(s * 5, y, 1.6, 2.2, K.INK, 1.4);
      p.put(s * 5, y, K.GREY, 5);
    }
  });
// The gripper: a block on the track and two yellow fingers. grip: how far they are closed, 0 to 4.
const claw = sheet(34, 14, 17, 7, (p, grip) => {
  const u = 11 - grip;
  for (const s of [-1, 1]) {
    p.line(s * 4, -3, s * u, -2, K.BLOND, 2.6, 2);
    p.line(s * u, -2, s * (u - (grip > 2 ? 2 : 0)), 3, K.BLOND, 4, 2);
  }
  if (grip > 3) p.box(-6, 0, 7, 2, K.BLOND, 3.6);
});
// The steps for each bin. at: when the arm reaches for it. In seconds after that: GRABS it, holds it at the side of the truck, UP at the top, empties and shakes it, moves back, DOWN, and lets go.
const GRABS = 0.55,
  PULLED = 0.8,
  UP = 1.75,
  OVER = 2.2,
  SHAKEN = 2.9,
  BACKOVER = 3.3,
  DOWN = 4,
  LETSGO = 4.4,
  ARMBINS = [
    { m: K.DENIM, at: 1.6, waits: 0 },
    { m: K.KELLY, at: 6.7, waits: 19 },
  ],
  BESIDE = 6; // How much nearer to us than the road they are: in front of the truck and behind the cars parked on our side.
function byArm(a, x, y, t, real, sides) {
  // Everything that happens beside the truck, a seconds after it has stopped.
  const near_ = SCENE.road.y + oy + BESIDE - y; // The same row in both directions.
  // The bins are placed relative to the truck's final position, even while it is still moving. They come from the nearer side (sides), wait in line there, and return there.
  const slowing = clamp(real / BRAKE),
    rest =
      x - (real < BRAKE ? 64 * (BRAKE / 2 - real + BRAKE * (slowing ** 3 - slowing ** 4 / 2)) : 0),
    from = Math.max(-0.4, DUMP.called - DUMP.at);
  if (real >= BRAKE && real < DUMP.stay - BRAKE) DUMP.x = x;
  const spot = real >= DUMP.stay - BRAKE ? (mirror ? 2 * x - DUMP.x : DUMP.x) : rest;
  if (DUMP.chose !== DUMP.at) {
    const near = sides.map((u) => Math.abs(u - spot - TRACK));
    Object.assign(DUMP, { chose: DUMP.at, side: near.indexOf(Math.min(...near)) });
  }
  const edge = sides[DUMP.side] ?? sides[0],
    way = edge < spot + TRACK ? -1 : 1;
  const now = ARMBINS.find((b) => a > b.at && a < b.at + LETSGO),
    s = now ? a - now.at : 0,
    out = now
      ? smooth(0, 0.35, s) * (1 - smooth(GRABS, PULLED, s)) +
        smooth(DOWN, DOWN + 0.2, s) * (1 - smooth(DOWN + 0.25, LETSGO, s))
      : 0,
    high = now ? smooth(PULLED, UP, s) * (1 - smooth(BACKOVER, DOWN, s)) : 0,
    grip = Math.round(
      4 * (now ? smooth(0.3, GRABS, s) * (1 - smooth(DOWN + 0.15, DOWN + 0.3, s)) : 0),
    );
  const tip = now ? smooth(UP - 0.15, OVER, s) * (1 - smooth(SHAKEN, BACKOVER, s)) : 0,
    X = x + TRACK,
    row = lerp(1, near_, out),
    Y = y + row - 9 - high * 39 - tip * 6,
    shakes = now && s > OVER && s < SHAKEN ? (t * 14) & 1 : 0;
  {
    // The block on the track and the arm, behind the bin that it holds.
    const v = Math.round(y - 9 - high * 38);
    fill(X - 5, X + 6, v - 3, v + 3, ink(K.BLOND, 2));
    fill(X - 5, X + 6, v - 3, v - 2, ink(K.BLOND, 4));
    fill(X - 1, X + 2, v - 1, v + 1, ink(K.INK, 2));
    if (out > 0.1)
      for (const u of [-4, 3]) fill(X + u, X + u + 2, v, Math.round(Y) + 1, ink(K.BLOND, 2));
  }
  const bin = (b, bx, by, k, lid, lean = 0) => {
    const art = tubArt(b.m, k, lid);
    if (!k && by > y - 14) throwShade(art, Math.round(bx), Math.round(by) + 9, 1, 0);
    cast(art, Math.round(bx) + lean, Math.round(by), 1);
  };
  groundedAt(y + near_, () => {
    if (real > from && real < 15)
      for (const b of [...ARMBINS].sort((p, q) => (a > q.at + LETSGO) - (a > p.at + LETSGO))) {
        // The bin that is on its way home comes first, because it passes behind the other one.
        if (b === now) continue;
        const gone = a - b.at - LETSGO,
          comes = clamp((real - from) / (1.5 - from)),
          place = spot + TRACK + b.waits * way;
        let bx,
          by = y + near_ - 9;
        if (gone > 0 || real >= DUMP.stay - BRAKE) {
          const q = clamp((gone > 0 ? gone : 0) / 2.4);
          if (q === 1) continue;
          bx = lerp(spot + TRACK, edge, q ** 1.4);
          by -= 3 * Math.min(1, q * 4);
        } // On the way home, behind any bin that is still waiting.
        else if (b.waits && a > ARMBINS[0].at + LETSGO + 0.1)
          bx = lerp(place, spot + TRACK, smooth(ARMBINS[0].at + LETSGO + 0.1, b.at - 0.1, a));
        else bx = lerp(edge + b.waits * way, place, settle(comes));
        const rolls = gone > 0 || comes < 1 || (b.waits && a > ARMBINS[0].at + LETSGO + 0.1);
        bin(b, bx, by - (rolls && (t * 12) & 1 ? 1 : 0), 0, 0);
      }
    if (!now) return;
    const k = clamp(Math.round(tip * 10) - shakes, 0, 10);
    if (tip > 0.6)
      for (let i = 0; i < 40; i++) {
        const q = (s - OVER + 0.2 - cell(i, 280) * 0.75) / 0.26;
        if (q < 0 || q > 1) continue;
        const [m, l] = LITTER[i % 6],
          big = i % 5 === 0 ? 3 : 2,
          side = i & 1 ? 5 + cell(i, 281) * 2 : -8 + cell(i, 281) * 2,
          py = y - 52 + q * q * 10;
        fill(X + side, X + side + big, py, Math.min(py + big, y - 42), ink(m, l));
      } // The trash.
    bin(now, X, Y, k, tip > 0.8 ? 2 + shakes : tip > 0.5 ? 1 : 0);
    cast(claw(grip), Math.round(X), Math.round(Y), 1);
  });
}
function loadedByArm(x, y, bump, L) {
  // DUMP.again: when it has to press once more, because somebody threw something in.
  const a = clock - DUMP.at,
    busy = a >= 0 && a < DUMP.stay,
    packs = busy ? clamp((a - (a > DUMP.again - 0.7 ? DUMP.again : 11.3)) / 1.3) : 0,
    shudder = packs > 0 && packs < 1 && (clock * 16) & 1 ? 1 : 0;
  sideLoader(sideLoaderArt(busy ? (clock * 5) & 1 : 0), x, y, bump - shudder, L);
  if (packs > 0 && packs < 1)
    stream(
      clock,
      12,
      0.9,
      (q, i) => {
        puff(
          x + 24 + q * 9 + cell(i, 285) * 3,
          y - 40 - q * 17,
          2 + q * 4,
          2 + q * 3,
          ink(K.GREY, 3),
          6 * (1 - q),
        );
      },
      284,
    ); // The engine works harder for it.
  const van = VAN.x + 44 - L;
  byArm(
    busy ? a : 0,
    x,
    y + bump - shudder,
    clock,
    a,
    [-24, W + 24, ...(van > 30 && van < W - 30 ? [van] : [])].map(across),
  ); // From either end of the picture, or from behind the white van.
}
const SIDELOADER = {
  body: 121,
  stay: 13.8,
  room: 134,
  draw: loadedByArm,
  code: { after: 10.2, tail: 138, hopper: TRACK, high: 46, arc: 34, secs: 1.1 },
};
