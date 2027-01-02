/* ---------- people and dogs ---------- */
const CYCLE = 16,
  stride = (H) => H * 0.74,
  joint = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const personAlive = living('person'),
  dogAlive = living('dog'),
  dogAheadAlive = living('dogAhead'),
  residentAlive = living('resident');
function person(o, f) {
  // The person walks to the right.
  const H = o.h,
    p = personAlive(
      new Sprite(
        Math.ceil(H * 1.7),
        Math.ceil(H * 1.15) + 3,
        Math.ceil(H * 0.7),
        Math.ceil(H * 1.12),
      ),
    ),
    idle = f < 0,
    a = idle ? 0 : (f / CYCLE) * TURN,
    run = o.run ? 1.45 : 1,
    T = H * 0.245,
    S = H * 0.235,
    slim = o.slim || 1,
    R = Math.max(0.9 * slim, H * 0.05 * slim);
  const leg = (ph) => {
      const th = Math.sin(ph) * 0.42 * run,
        bend = idle ? 0.04 : Math.max(0, Math.cos(ph)) * 0.85 * run + 0.06,
        k = joint(0, 0, th, T),
        ft = joint(k[0], k[1], th - bend, S);
      return { k, ft };
    },
    A = leg(a),
    B = leg(a + Math.PI),
    hip = -Math.max(A.ft[1], B.ft[1]) - 0.6,
    lean = o.run && !idle ? 0.16 : 0.04,
    sh = [Math.sin(lean) * H * 0.3, hip - H * 0.29];
  const drawLeg = (L, d) => {
    p.tube(0, hip, L.k[0], hip + L.k[1], R * 1.25, R * 1.05, o.leg, 4 - d);
    p.tube(
      L.k[0],
      hip + L.k[1],
      L.ft[0],
      hip + L.ft[1],
      R * 1.05,
      R * 0.85,
      o.bare ? o.skin : o.leg,
      4 - d,
    );
    p.tube(
      L.ft[0] - 0.2,
      hip + L.ft[1],
      L.ft[0] + H * 0.06,
      hip + L.ft[1] + 0.1,
      R * 0.8,
      R * 0.7,
      o.shoe ?? K.INK,
      4 - d,
    );
  };
  const drawArm = (ph, d, holding) => {
    const u = holding ? 0.5 : -Math.sin(ph) * 0.5 * run,
      e = holding ? 1.45 : u + (o.run && !idle ? 1.5 : 0.35),
      el = joint(sh[0], sh[1] + H * 0.03, u, H * 0.15),
      ha = joint(el[0], el[1], e, H * 0.14);
    p.tube(sh[0], sh[1] + H * 0.03, el[0], el[1], R, R * 0.9, o.top, 4.4 - d);
    p.tube(el[0], el[1], ha[0], ha[1], R * 0.85, R * 0.75, o.top, 4.6 - d);
    p.ell(ha[0], ha[1], R * 0.85, R * 0.85, o.skin, 5 - d);
    return ha;
  };
  if (idle) {
    drawLeg({ k: [1.1, B.k[1]], ft: [1.3, B.ft[1]] }, 1.8);
    drawLeg({ k: [-1, A.k[1]], ft: [-1.1, A.ft[1]] }, 0);
  }
  drawArm(a + Math.PI, 1.8, o.push);
  if (!idle) {
    drawLeg(B, 1.8);
    drawLeg(A, 0);
  }
  if (o.coat) {
    p.poly(
      [
        [-H * 0.075, hip - H * 0.05],
        [H * 0.075, hip - H * 0.05],
        [H * 0.1 + Math.sin(a) * 0.5, hip + H * 0.13],
        [-H * 0.11 + Math.sin(a) * 0.5, hip + H * 0.13],
      ],
      o.top,
      3.6,
    );
  }
  p.tube(
    0,
    hip - H * 0.02,
    sh[0],
    sh[1] + H * 0.02,
    H * 0.082 * slim,
    H * 0.088 * slim,
    o.top,
    4.6,
  );
  const hx = sh[0] + Math.sin(lean) * H * 0.14 + H * 0.012,
    hy = sh[1] - H * 0.115;
  p.tube(sh[0], sh[1], hx, hy, R * 0.8, R * 0.8, o.skin, 4);
  if (o.pony && o.hood === undefined) {
    p.tube(
      hx - H * 0.06,
      hy - H * 0.02,
      hx - H * 0.27,
      hy + H * 0.05 + Math.sin(a * 2) * 1.2,
      H * 0.05,
      H * 0.025,
      o.hair,
      2,
    );
  }
  if (o.long && o.hood === undefined)
    p.ell(hx - H * 0.04, hy + H * 0.05, H * 0.05, H * 0.095, o.hair, 3.4);
  p.ell(hx, hy, H * 0.066, H * 0.078, o.skin, 5);
  p.put(hx + H * 0.07, hy + H * 0.01, o.skin, 5);
  if (o.hood !== undefined) {
    // The hood is up, and only the face is visible.
    p.ell(hx - H * 0.03, hy - H * 0.004, H * 0.082, H * 0.098, o.hood, 4.2);
    p.ell(hx - H * 0.012, hy - H * 0.05, H * 0.082, H * 0.056, o.hood, 5.6);
    p.ell(hx + H * 0.045, hy + H * 0.018, H * 0.034, H * 0.048, o.skin, 5.4);
    p.put(hx + H * 0.07, hy + H * 0.01, o.skin, 5.4);
    if (o.bag !== undefined) p.ell(-H * 0.1, hip - H * 0.17, H * 0.055, H * 0.09, o.bag, 4);
    p.hand = drawArm(a, 0, o.lead || o.push);
    return p;
  }
  if (!o.bald)
    p.ell(hx - H * 0.018, hy - H * 0.035, H * 0.07, H * 0.058, o.hair, o.silver ? 1.4 : 4.4);
  if (o.bun) p.ell(hx - H * 0.08, hy - H * 0.06, H * 0.035, H * 0.035, o.hair, 4);
  if (o.silver) {
    for (const [u, v] of [
      [-0.05, -0.06],
      [0, -0.075],
      [0.03, -0.06],
    ])
      p.put(hx + H * u, hy + H * v, K.GREY, 4);
  }
  if (o.shades) {
    p.line(hx - H * 0.01, hy - H * 0.012, hx + H * 0.075, hy - H * 0.012, K.INK, 0);
    p.put(hx + H * 0.05, hy + H * 0.012, K.INK, 0);
  }
  if (o.hat !== undefined) {
    p.ell(hx - H * 0.005, hy - H * 0.06, H * 0.072, H * 0.045, o.hat, 5);
    p.line(hx, hy - H * 0.04, hx + H * 0.11, hy - H * 0.035, o.hat, 3.4);
  }
  if (o.helmet !== undefined) {
    // A sun hat with a brim all the way round.
    p.ell(hx - H * 0.005, hy - H * 0.075, H * 0.08, H * 0.06, o.helmet, 6.4);
    p.line(hx - H * 0.12, hy - H * 0.035, hx + H * 0.13, hy - H * 0.035, o.helmet, 5);
  }
  if (o.bag !== undefined) p.ell(-H * 0.1, hip - H * 0.17, H * 0.055, H * 0.09, o.bag, 4);
  o.wears?.(p, { H, hip, sh, hx, hy, o }); // Clothes that only this person wears. H: the height. hip: the row of the hip. sh: [x, y] of the shoulders. hx, hy: the middle of the head.
  p.hand = drawArm(a, 0, o.lead || o.push);
  return p;
}
function dog(o, f) {
  // The dog trots, so opposite corners move together.
  const L = o.l,
    H = L * o.tall,
    p = dogAlive(
      new Sprite(
        Math.ceil(L * 2.1) + 4,
        Math.ceil(L * 1.5) + 6,
        Math.ceil(L * 1.05) + 2,
        Math.ceil(L * 1.4) + 2,
      ),
    ),
    a = (f / CYCLE) * TURN,
    by = -H * 1.02 - Math.abs(Math.sin(a)) * 0.5,
    r = Math.max(0.6, L * 0.055),
    leg = (x, ph, d) => {
      const th = Math.sin(ph) * 0.55,
        k = joint(x, by + L * 0.06, th, H * 0.5),
        ft = joint(k[0], k[1], th - Math.max(0, Math.cos(ph)) * 0.8, H * 0.46);
      p.tube(x, by, k[0], k[1], r * 1.5, r, o.c, 3.6 - d);
      p.tube(k[0], k[1], ft[0], Math.min(-0.4, ft[1]), r, r * 0.8, o.sock ?? o.c, 4 - d);
    };
  leg(-L * 0.36, a, 1.6);
  leg(L * 0.32, a + 3.14, 1.6);
  const wag = Math.sin(a * 2) * 0.3;
  p.tube(
    -L * 0.45,
    by - L * 0.05,
    -L * (0.66 + wag * 0.06),
    by - L * (0.3 + wag * 0.2),
    r * 1.2,
    r * (o.fluff ? 1.7 : 0.8),
    o.c,
    4.6,
  );
  p.tube(-L * 0.36, by, L * 0.34, by - L * 0.02, L * 0.15, L * 0.17, o.c, 4.4);
  if (o.jacket !== undefined)
    p.tube(-L * 0.3, by - L * 0.04, L * 0.28, by - L * 0.06, L * 0.15, L * 0.165, o.jacket, 5.2);
  if (o.sock !== undefined) p.ell(L * 0.36, by + L * 0.06, L * 0.1, L * 0.12, o.sock, 5);
  leg(-L * 0.4, a + 3.14, 0);
  leg(L * 0.36, a, 0);
  const hx = L * 0.56,
    hy = by - L * 0.27 + Math.sin(a * 2) * 0.3;
  p.tube(L * 0.36, by - L * 0.06, hx, hy, L * 0.11, L * 0.09, o.c, 4.6);
  p.ell(hx, hy, L * 0.125, L * 0.115, o.c, 5);
  p.tube(
    hx + L * 0.06,
    hy + L * 0.03,
    hx + L * 0.2,
    hy + L * 0.05,
    L * 0.06,
    L * 0.05,
    o.sock ?? o.c,
    5,
  );
  p.put(hx + L * 0.23, hy + L * 0.02, K.INK, 1);
  p.put(hx + L * 0.06, hy - L * 0.03, K.INK, 0);
  if (o.perk)
    p.poly(
      [
        [hx - L * 0.1, hy - L * 0.06],
        [hx - L * 0.04, hy - L * 0.25],
        [hx + L * 0.04, hy - L * 0.08],
      ],
      o.c,
      4,
    );
  else p.ell(hx - L * 0.07, hy + L * 0.02, L * 0.05, L * 0.11, o.c, 2.4);
  p.line(L * 0.42, by - L * 0.14, L * 0.5, by - L * 0.06, o.collar ?? K.RED, 6);
  p.neck = [L * 0.45, by - L * 0.15];
  return p;
}
const footing = (q) => mod(Math.floor(q * CYCLE), CYCLE), // The number of the step. It is never negative, because -1 means standing still.
  striding = (o, s) => pose(o, footing(s / stride(o.h)), person);
// The clothes of the moment. In the rain, people put on a jacket with a hood, each at a slightly different time, and small dogs get a coat. slicker: the colour of the jacket. Children's jackets are yellow. bold: never wears one.
const WARDROBE = new Map();
const rainwear = (o) => {
  if (WARDROBE.has(o)) return WARDROBE.get(o);
  const colour = o.slicker ?? (o.h < 18 ? K.GOLD : o.top),
    fresh = { poses: null, ahead: null };
  const worn = o.l
    ? { ...o, ...fresh, jacket: o.l < 13 ? K.GOLD : undefined }
    : { ...o, ...fresh, top: colour, hood: colour, coat: 1, hat: undefined, long: 0, bun: 0 };
  WARDROBE.set(o, worn);
  return worn;
};
const dressed = (o) =>
  WEATHER.hid &&
  !o.bold &&
  WEATHER.hid > 1 + cell((o.h || o.l) * 7, ((o.top ?? o.c) * 13 + o.leg) | 0) * 4
    ? rainwear(o)
    : o;
const pose = (o, f, make) => {
  const wears = make === person || make === dog ? dressed(o) : o;
  return once((wears.poses ||= []), f, () => make(wears, f));
};
function dogAhead(o, f, back) {
  // The same dogs from the front or from behind.
  const p = dogAheadAlive(new Sprite(18, 20, 9, 17)),
    H = o.l * o.tall,
    wide = o.l * 0.17 + (o.fluff ? 0.5 : 0),
    low = -H * 0.55,
    top = -H * 1.05;
  for (const s of [-1, 1]) {
    const lift = (f & 1) === (s > 0 ? 1 : 0) ? 1 : 0;
    p.tube(s * wide * 0.6, low, s * wide * 0.65, -0.6 - lift, 0.9, 0.8, o.sock ?? o.c, 3.6);
  }
  const head = () => {
    p.ell(0, top - 1.4, 2.4, 2.3, o.c, back ? 4.2 : 5.2);
    for (const s of [-1, 1]) {
      if (o.perk) p.tube(s * 1.6, top - 2.6, s * 2, top - 4.4, 0.8, 0.5, o.c, 4);
      else p.ell(s * 2.4, top - 0.8, 0.9, 1.7, o.c, 3);
    }
    if (!back) {
      p.put(-1, top - 1.8, K.INK, 1);
      p.put(1, top - 1.8, K.INK, 1);
      p.box(-0.5, top - 0.8, 1, top + 0.4, K.INK, 1);
    }
  };
  if (back) head();
  p.ell(0, low - H * 0.16, wide + 0.6, H * 0.36, o.jacket ?? o.c, 4.6);
  if (o.collar !== undefined) p.line(-1.6, top + 0.8, 1.6, top + 0.8, o.collar, 5);
  if (back) p.tube(0, low - H * 0.3, [-1.6, 0, 1.6, 0][f], low - H * 0.3 - 3.6, 0.8, 0.6, o.c, 5.4);
  else head();
  p.neck = [0, top + 1];
  return p;
}
function resident(o, f, walk, back, knock) {
  // A person from the front or from behind. f moves the feet, or the hand when they aren't walking. knock raises a hand.
  const p = residentAlive(new Sprite(24, 28, 12, 25)),
    k = (o.h || 21) / 21,
    up = walk ? [0, 1, 0, -1][f] : 0,
    wave = walk ? 0 : [0, 1, 2, 1][f];
  const tube = (a, b, c, d, r, s, m, q) => p.tube(a * k, b * k, c * k, d * k, r * k, s * k, m, q),
    ell = (x, y, a, b, ...m) => p.ell(x * k, y * k, a * k, b * k, ...m),
    box = (a, b, c, d, m, q) => p.box(a * k, b * k, c * k, d * k, m, q),
    put = (x, y, m, q) => p.put(x * k, y * k, m, q);
  for (const s of [-1, 1]) {
    const lift = up === s ? 1.6 : 0;
    tube(s * 1.5, -7, s * 1.6, -1 - lift, 1.3, 1.1, o.leg, 4 - (s > 0));
    box(s * 1.6 - 1, -1 - lift, s * 1.6 + 1.6, 1 - lift, K.INK, 3);
  }
  if (o.long && !back) ell(0, -15, 3.4, 4, o.hair, 3);
  tube(0, -7.5, 0, -12, 2.5, 2.9, o.top, 4.8);
  if (o.coat) box(-3, -8, 3, -4, o.top, 4);
  if (o.apron) {
    box(-2, -10, 2, -5, K.SNOW, 5.6);
    box(-1, -12, 1, -10, K.SNOW, 5);
  }
  tube(-2.8, -12, -3.8, -8, 1, 0.9, o.top, 4);
  ell(-3.9, -7.2, 0.9, 0.9, o.skin, 5);
  if (knock) {
    tube(2.8, -12, 4.6, -14, 1, 0.9, o.top, 5);
    tube(4.6, -14, 3.6, -17 - (f % 2), 0.9, 0.8, o.top, 5.4);
    ell(3.4, -18 - (f % 2), 1.1, 1.1, o.skin, 6);
  } else if (walk) {
    tube(2.8, -12, 3.8, -8, 1, 0.9, o.top, 4);
    ell(3.9, -7.2, 0.9, 0.9, o.skin, 5);
  } else {
    tube(2.8, -12, 5, -13, 1, 0.9, o.top, 5);
    tube(5, -13, 5 + wave * 0.9, -17, 0.9, 0.8, o.top, 5.4);
    ell(5 + wave * 1.1, -17.8, 1.1, 1.1, o.skin, 6);
  }
  if (o.bag !== undefined) {
    if (back) {
      box(-2.6, -13, 2.6, -7.5, o.bag, 4.6);
      box(-1.6, -10, 1.6, -8, o.bag, 3);
    } else for (const s of [-1.8, 1.8]) tube(s, -13, s, -9, 0.5, 0.5, o.bag, 4);
  }
  ell(0, -16.4, 2.7, 2.9, o.skin, 5.2, 0, 0.5);
  if (o.hood !== undefined) {
    ell(0, -17, 3.6, 3.9, o.hood, 4.6);
    if (!back) {
      ell(0, -16, k > 0.9 ? 2.2 : 2.8, k > 0.9 ? 2.5 : 3, o.skin, 5.6, 0, 0.5);
      if (k > 0.9) ell(0, -18, 2, 0.8, o.hair, 4);
    }
  } else ell(0, -18.6, 3, 1.7, o.hair, 4.4);
  if (back && o.hood === undefined) ell(0, -17, 3, o.long ? 4.4 : 2.8, o.hair, 4);
  if (o.bun) ell(0, back ? -18.4 : -20.6, 1.4, 1.3, o.hair, 5);
  if (o.hat !== undefined) ell(0, -19, 3.3, 1.7, o.hat, 5);
  if (!back) {
    put(-1.4, -16.4, K.INK, 1);
    put(1, -16.4, K.INK, 1);
    box(-1, -15, 1, -14, K.RED, 5);
  }
  p.hand = [3.9 * k, -7.2 * k];
  return p;
}
// Some dogs to choose from. l: the length. tall: the height compared to it. c, sock: colours. fluff: a big tail. perk: pointed ears.
const GOLDEN = { l: 15, tall: 0.52, c: K.TAN, fluff: 1 },
  LAB = { l: 13, tall: 0.5, c: K.INK, collar: K.GOLD },
  CORGI = { l: 12, tall: 0.3, c: K.TAN, sock: K.SNOW, perk: 1, collar: K.TEAL },
  PUFF = { l: 8, tall: 0.42, c: K.SNOW, fluff: 1, perk: 1, collar: K.PINK },
  SPOT = { l: 13, tall: 0.5, c: K.BROWN, sock: K.SNOW, perk: 1 };
