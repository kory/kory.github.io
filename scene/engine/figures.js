/* ---------- people and dogs ---------- */
const CYCLE = 16, stride = (H) => H * .74, joint = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
function person(o, f) { // drawn walking to the right
  const H = o.h,
    p = living(new Sprite(Math.ceil(H * 1.7), Math.ceil(H * 1.15) + 3, Math.ceil(H * .7), Math.ceil(H * 1.12))),
    idle = f < 0,
    a = idle ? 0 : f / CYCLE * TURN,
    run = o.run ? 1.45 : 1,
    T = H * .245,
    S = H * .235,
    slim = o.slim || 1,
    R = Math.max(.9 * slim, H * .05 * slim);
  const leg = (ph) => {
      const th = Math.sin(ph) * .42 * run,
        bend = idle ? .04 : Math.max(0, Math.cos(ph)) * .85 * run + .06,
        k = joint(0, 0, th, T),
        ft = joint(k[0], k[1], th - bend, S);
      return { k, ft };
    },
    A = leg(a),
    B = leg(a + Math.PI),
    hip = -Math.max(A.ft[1], B.ft[1]) - .6,
    lean = o.run && !idle ? .16 : .04,
    sh = [Math.sin(lean) * H * .3, hip - H * .29];
  const drawLeg = (L, d) => {
    p.tube(0, hip, L.k[0], hip + L.k[1], R * 1.25, R * 1.05, o.leg, 4 - d);
    p.tube(L.k[0], hip + L.k[1], L.ft[0], hip + L.ft[1], R * 1.05, R * .85, o.bare ? o.skin : o.leg, 4 - d);
    p.tube(L.ft[0] - .2, hip + L.ft[1], L.ft[0] + H * .06, hip + L.ft[1] + .1, R * .8, R * .7, o.shoe ?? K.INK, 4 - d);
  };
  const drawArm = (ph, d, holding) => {
    const u = holding ? .5 : -Math.sin(ph) * .5 * run,
      e = holding ? 1.45 : u + (o.run && !idle ? 1.5 : .35),
      el = joint(sh[0], sh[1] + H * .03, u, H * .15),
      ha = joint(el[0], el[1], e, H * .14);
    p.tube(sh[0], sh[1] + H * .03, el[0], el[1], R, R * .9, o.top, 4.4 - d);
    p.tube(el[0], el[1], ha[0], ha[1], R * .85, R * .75, o.top, 4.6 - d);
    p.ell(ha[0], ha[1], R * .85, R * .85, o.skin, 5 - d);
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
      [[-H * .075, hip - H * .05], [H * .075, hip - H * .05], [H * .1 + Math.sin(a) * .5, hip + H * .13], [
        -H * .11 + Math.sin(a) * .5,
        hip + H * .13,
      ]],
      o.top,
      3.6,
    );
  }
  p.tube(0, hip - H * .02, sh[0], sh[1] + H * .02, H * .082 * slim, H * .088 * slim, o.top, 4.6);
  const hx = sh[0] + Math.sin(lean) * H * .14 + H * .012, hy = sh[1] - H * .115;
  if (o.tie !== undefined) { // a jacket that is open at the top, a white shirt and a tie
    const x = Math.round(sh[0] + H * .05), y = Math.round(sh[1]), low = Math.round(hip - H * .06);
    p.poly([[x - 1, y - 1], [x + 2, y - 1], [x + 2, low], [x + 1, low]], K.SNOW, 6.6);
    p.line(x + 1, y, x + 1, low, o.tie, 5);
    p.line(x - 2, y, x, low, o.top, 2);
    p.line(-H * .08, hip + H * .05, H * .1, hip + H * .05, o.top, 2.6);
  }
  p.tube(sh[0], sh[1], hx, hy, R * .8, R * .8, o.skin, 4);
  if (o.pony && o.hood === undefined) {
    p.tube(hx - H * .06, hy - H * .02, hx - H * .27, hy + H * .05 + Math.sin(a * 2) * 1.2, H * .05, H * .025, o.hair, 2);
  }
  if (o.long && o.hood === undefined) p.ell(hx - H * .04, hy + H * .05, H * .05, H * .095, o.hair, 3.4);
  p.ell(hx, hy, H * .066, H * .078, o.skin, 5);
  p.put(hx + H * .07, hy + H * .01, o.skin, 5);
  if (o.hood !== undefined) { // pulled up, and only the face looks out
    p.ell(hx - H * .03, hy - H * .004, H * .082, H * .098, o.hood, 4.2);
    p.ell(hx - H * .012, hy - H * .05, H * .082, H * .056, o.hood, 5.6);
    p.ell(hx + H * .045, hy + H * .018, H * .034, H * .048, o.skin, 5.4);
    p.put(hx + H * .07, hy + H * .01, o.skin, 5.4);
    if (o.bag !== undefined) p.ell(-H * .1, hip - H * .17, H * .055, H * .09, o.bag, 4);
    p.hand = drawArm(a, 0, o.lead || o.push);
    return p;
  }
  if (o.bald) { // a high dome that shines, and what is left of the hair in a ring round the back. hair: its colour
    const x = Math.round(hx), y = Math.round(hy); // the rim is darker: a low sun paints every edge in its own colour, and that would look like hair
    p.box(x - 1, y - 6, x + 2, y - 5, o.skin, 0);
    p.box(x - 2, y - 5, x + 3, y - 4, o.skin, 1);
    p.box(x - 3, y - 4, x + 3, y + 1, o.skin, 6);
    p.box(x - 3, y - 4, x - 2, y - 2, o.skin, 3);
    p.box(x, y - 4, x + 2, y - 3, K.SNOW, 7);
    p.put(x, y - 3, K.SNOW, 7);
    p.box(x - 3, y - 1, x - 1, y + 2, o.hair, 1.6);
  } else p.ell(hx - H * .018, hy - H * .035, H * .07, H * .058, o.hair, o.silver ? 1.4 : 4.4);
  if (o.bun) p.ell(hx - H * .08, hy - H * .06, H * .035, H * .035, o.hair, 4);
  if (o.silver) { for (const [u, v] of [[-.05, -.06], [0, -.075], [.03, -.06]]) p.put(hx + H * u, hy + H * v, K.GREY, 4); }
  if (o.leather) {
    const x = sh[0], y = sh[1];
    p.line(x + H * .06, y + 1, x + H * .04, hip - 1, K.SNOW, 5);
    p.line(x - H * .06, y + 2, x - H * .08, hip - 2, K.GREY, 4.4);
    p.line(x + H * .02, y, x, hip, K.GREY, 3);
    p.box(x - 2, y - 1, x + H * .1, y + 1, K.INK, 3.4);
    p.put(x + H * .08, y - 1, K.SNOW, 6);
    p.box(-H * .09, hip - 1, H * .09, hip, K.GREY, 3.4);
    p.put(hx + H * .045, hy + H * .012, K.INK, 1);
    p.put(hx + H * .01, hy + H * .012, K.INK, 5);
  } // it shines, and he wears glasses
  if (o.shades) {
    p.line(hx - H * .01, hy - H * .012, hx + H * .075, hy - H * .012, K.INK, 0);
    p.put(hx + H * .05, hy + H * .012, K.INK, 0);
  }
  if (o.hat !== undefined) {
    p.ell(hx - H * .005, hy - H * .06, H * .072, H * .045, o.hat, 5);
    p.line(hx, hy - H * .04, hx + H * .11, hy - H * .035, o.hat, 3.4);
  }
  if (o.helmet !== undefined) { // against the sun, with a brim all the way round
    p.ell(hx - H * .005, hy - H * .075, H * .08, H * .06, o.helmet, 6.4);
    p.line(hx - H * .12, hy - H * .035, hx + H * .13, hy - H * .035, o.helmet, 5);
  }
  if (o.bag !== undefined) p.ell(-H * .1, hip - H * .17, H * .055, H * .09, o.bag, 4);
  if (o.satchel !== undefined) { // a big one on the hip: a wide strap across the chest, a flap, a white mark on the front, and a letter that didn't fit
    const m = o.satchel,
      wide = Math.round(H * .37),
      tall = Math.round(H * .34),
      x = Math.round(-H * .27),
      y = Math.round(hip - H * .13);
    for (const k of [0, 1]) p.line(sh[0] + H * .06 + k, sh[1] - 1, x + wide - 3 + k, y, m, k ? 1 : 2.4);
    p.line(sh[0] - H * .05, sh[1], x + 1, y, m, 1);
    p.box(x + 2, y - 3, x + 5, y, K.SNOW, 7);
    p.box(x + 5, y - 2, x + 7, y, K.CREAM, 5);
    p.box(x, y, x + wide, y + tall - 1, m, 0);
    p.box(x + 1, y + tall - 1, x + wide - 1, y + tall, m, 0);
    const flap = Math.round(tall * .4);
    p.box(x + 1, y + 1, x + wide - 1, y + tall - 1, m, 3.4);
    p.box(x + 1, y, x + wide - 1, y + flap, m, 5.6);
    p.box(x + 1, y + flap, x + wide - 1, y + flap + 1, m, 1);
    const u = x + (wide >> 1), v = y + flap + 2, big = tall > 8; // nearly an eagle, or from further away just something white
    p.box(u - 2, v, u + 2, v + 1, K.SNOW, 7);
    if (big) p.box(u - 3, v + 1, u, v + 2, K.SNOW, 7), p.put(u + 2, v, K.SNOW, 7);
  }
  p.hand = drawArm(a, 0, o.lead || o.push);
  return p;
}
function dog(o, f) { // a trot: opposite corners move together
  const L = o.l,
    H = L * o.tall,
    p = living(new Sprite(Math.ceil(L * 2.1) + 4, Math.ceil(L * 1.5) + 6, Math.ceil(L * 1.05) + 2, Math.ceil(L * 1.4) + 2)),
    a = f / CYCLE * TURN,
    by = -H * 1.02 - Math.abs(Math.sin(a)) * .5,
    r = Math.max(.6, L * .055),
    leg = (x, ph, d) => {
      const th = Math.sin(ph) * .55,
        k = joint(x, by + L * .06, th, H * .5),
        ft = joint(k[0], k[1], th - Math.max(0, Math.cos(ph)) * .8, H * .46);
      p.tube(x, by, k[0], k[1], r * 1.5, r, o.c, 3.6 - d);
      p.tube(k[0], k[1], ft[0], Math.min(-.4, ft[1]), r, r * .8, o.sock ?? o.c, 4 - d);
    };
  leg(-L * .36, a, 1.6);
  leg(L * .32, a + 3.14, 1.6);
  const wag = Math.sin(a * 2) * .3;
  p.tube(-L * .45, by - L * .05, -L * (.66 + wag * .06), by - L * (.3 + wag * .2), r * 1.2, r * (o.fluff ? 1.7 : .8), o.c, 4.6);
  p.tube(-L * .36, by, L * .34, by - L * .02, L * .15, L * .17, o.c, 4.4);
  if (o.jacket !== undefined) p.tube(-L * .3, by - L * .04, L * .28, by - L * .06, L * .15, L * .165, o.jacket, 5.2);
  if (o.sock !== undefined) p.ell(L * .36, by + L * .06, L * .1, L * .12, o.sock, 5);
  leg(-L * .4, a + 3.14, 0);
  leg(L * .36, a, 0);
  const hx = L * .56, hy = by - L * .27 + Math.sin(a * 2) * .3;
  p.tube(L * .36, by - L * .06, hx, hy, L * .11, L * .09, o.c, 4.6);
  p.ell(hx, hy, L * .125, L * .115, o.c, 5);
  p.tube(hx + L * .06, hy + L * .03, hx + L * .2, hy + L * .05, L * .06, L * .05, o.sock ?? o.c, 5);
  p.put(hx + L * .23, hy + L * .02, K.INK, 1);
  p.put(hx + L * .06, hy - L * .03, K.INK, 0);
  if (o.perk) p.poly([[hx - L * .1, hy - L * .06], [hx - L * .04, hy - L * .25], [hx + L * .04, hy - L * .08]], o.c, 4);
  else p.ell(hx - L * .07, hy + L * .02, L * .05, L * .11, o.c, 2.4);
  p.line(L * .42, by - L * .14, L * .5, by - L * .06, o.collar ?? K.RED, 6);
  p.neck = [L * .45, by - L * .15];
  return p;
}
const footing = (q) => mod(Math.floor(q * CYCLE), CYCLE), // which step of it: never a negative one, that would be somebody who stands still
  striding = (o, s) => pose(o, footing(s / stride(o.h)), person);
// what somebody wears just now. In the rain whoever is out puts on a jacket and pulls up the hood, each at a moment of their own, and small dogs get a coat. slicker: its colour, if not that of what they wear anyway. Children's are yellow. bold: never wears one
const WARDROBE = new Map();
const rainwear = (o) => {
  if (WARDROBE.has(o)) return WARDROBE.get(o);
  const colour = o.slicker ?? (o.h < 18 ? K.GOLD : o.top), fresh = { poses: null, ahead: null };
  const worn = o.l
    ? { ...o, ...fresh, jacket: o.l < 13 ? K.GOLD : undefined }
    : { ...o, ...fresh, top: colour, hood: colour, coat: 1, hat: undefined, long: 0, bun: 0 };
  WARDROBE.set(o, worn);
  return worn;
};
const dressed = (o) =>
  WEATHER.hid && !o.bold && WEATHER.hid > 1 + cell((o.h || o.l) * 7, (o.top ?? o.c) * 13 + o.leg | 0) * 4 ? rainwear(o) : o;
const pose = (o, f, make) => {
  const wears = make === person || make === dog ? dressed(o) : o;
  return once(wears.poses ||= [], f, () => make(wears, f));
};
function dogAhead(o, f, back) { // the same dogs, facing us or going away
  const p = living(new Sprite(18, 20, 9, 17)),
    H = o.l * o.tall,
    wide = o.l * .17 + (o.fluff ? .5 : 0),
    low = -H * .55,
    top = -H * 1.05;
  for (const s of [-1, 1]) {
    const lift = (f & 1) === (s > 0 ? 1 : 0) ? 1 : 0;
    p.tube(s * wide * .6, low, s * wide * .65, -.6 - lift, .9, .8, o.sock ?? o.c, 3.6);
  }
  const head = () => {
    p.ell(0, top - 1.4, 2.4, 2.3, o.c, back ? 4.2 : 5.2);
    for (const s of [-1, 1]) {
      if (o.perk) p.tube(s * 1.6, top - 2.6, s * 2, top - 4.4, .8, .5, o.c, 4);
      else p.ell(s * 2.4, top - .8, .9, 1.7, o.c, 3);
    }
    if (!back) {
      p.put(-1, top - 1.8, K.INK, 1);
      p.put(1, top - 1.8, K.INK, 1);
      p.box(-.5, top - .8, 1, top + .4, K.INK, 1);
    }
  };
  if (back) head();
  p.ell(0, low - H * .16, wide + .6, H * .36, o.jacket ?? o.c, 4.6);
  if (o.collar !== undefined) p.line(-1.6, top + .8, 1.6, top + .8, o.collar, 5);
  if (back) p.tube(0, low - H * .3, [-1.6, 0, 1.6, 0][f], low - H * .3 - 3.6, .8, .6, o.c, 5.4);
  else head();
  p.neck = [0, top + 1];
  return p;
}
function resident(o, f, walk, back, knock) { // facing us, or seen from behind: f steps the feet, or waves when not walking; knock raises a hand
  const p = living(new Sprite(24, 28, 12, 25)),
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
  tube(-2.8, -12, -3.8, -8, 1, .9, o.top, 4);
  ell(-3.9, -7.2, .9, .9, o.skin, 5);
  if (knock) {
    tube(2.8, -12, 4.6, -14, 1, .9, o.top, 5);
    tube(4.6, -14, 3.6, -17 - f % 2, .9, .8, o.top, 5.4);
    ell(3.4, -18 - f % 2, 1.1, 1.1, o.skin, 6);
  } else if (walk) {
    tube(2.8, -12, 3.8, -8, 1, .9, o.top, 4);
    ell(3.9, -7.2, .9, .9, o.skin, 5);
  } else {
    tube(2.8, -12, 5, -13, 1, .9, o.top, 5);
    tube(5, -13, 5 + wave * .9, -17, .9, .8, o.top, 5.4);
    ell(5 + wave * 1.1, -17.8, 1.1, 1.1, o.skin, 6);
  }
  if (o.bag !== undefined) {
    if (back) {
      box(-2.6, -13, 2.6, -7.5, o.bag, 4.6);
      box(-1.6, -10, 1.6, -8, o.bag, 3);
    } else for (const s of [-1.8, 1.8]) tube(s, -13, s, -9, .5, .5, o.bag, 4);
  }
  ell(0, -16.4, 2.7, 2.9, o.skin, 5.2, 0, .5);
  if (o.hood !== undefined) {
    ell(0, -17, 3.6, 3.9, o.hood, 4.6);
    if (!back) {
      ell(0, -16, k > .9 ? 2.2 : 2.8, k > .9 ? 2.5 : 3, o.skin, 5.6, 0, .5);
      if (k > .9) ell(0, -18, 2, .8, o.hair, 4);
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
// some dogs to choose from. l: how long, tall: in lengths, c and sock: colours, fluff: a big tail, perk: ears up
const GOLDEN = { l: 15, tall: .52, c: K.TAN, fluff: 1 },
  LAB = { l: 13, tall: .5, c: K.INK, collar: K.GOLD },
  CORGI = { l: 12, tall: .3, c: K.TAN, sock: K.SNOW, perk: 1, collar: K.TEAL },
  PUFF = { l: 8, tall: .42, c: K.SNOW, fluff: 1, perk: 1, collar: K.PINK },
  SPOT = { l: 13, tall: .5, c: K.BROWN, sock: K.SNOW, perk: 1 };
