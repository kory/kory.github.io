/* ---------- about every third time, the garage contains somebody with a chop saw in place of the Bel Air ---------- */
const SHOPBULB = fixture({ light: [44, 0.9], colour: [1, 0.78, 0.48] });
const SAWYER = {
    h: 18,
    top: K.RED,
    leg: K.DENIM,
    skin: K.SKINA,
    hair: K.BROWN,
    silver: 1,
    slim: 1.2,
    push: 1,
  },
  SAWING = act(25.2, { deck: [], cut: 0 }),
  CUTS = [6, 10.2, 14.4],
  CUTTING = 1.7,
  PLANK = 20;
// He works just outside the garage, in the rows of the far side.
const OUTDOORS = route([
  [258, 242],
  [286, 242],
  [283, 250],
]);
// Whoever comes out of the garage appears from behind its wall, and has to fit under the door.
const inGarage = (L, draw) => within(278 - L, 296 - L, draw),
  stooped = (o) => (o.low ||= { ...o, h: 16, bold: 1, poses: null });
const sawArt = sheet(24, 22, 10, 19, (p, down) => {
  // The stand, the table, and the arm with the blade. down: 0 is up, 3 is all the way through.
  p.line(-5, 0, 4, -7, K.GREY, 4);
  p.line(5, 0, -4, -7, K.GREY, 5);
  p.box(-6, -8, 7, -7, K.INK, 4);
  p.box(-6, -9, 7, -8, K.GREY, 5);
  p.box(-6, -11, -5, -9, K.INK, 3); // the fence
  const y = -15 + down * 1.4;
  p.tube(6, -9, 4, y + 1, 0.9, 0.8, K.INK, 4);
  p.ell(0, y, 3.3, 3.3, K.GREY, 6.4, 0, 0.4);
  p.put(0, y, K.INK, 3);
  p.poly(
    [
      [-3.6, y],
      [-3.2, y - 2],
      [0, y - 4],
      [3.2, y - 2],
      [3.6, y],
    ],
    K.GOLD,
    5,
  );
  p.box(2, y - 4, 5, y - 2, K.GOLD, 4);
  p.box(-5, y - 4, -2, y - 3, K.INK, 3); // blade, guard, motor, handle
});
function chopping(t, L) {
  const s = SAWING,
    a = t - s.at;
  if (!playing(s, t)) return;
  const out = smooth(1.2, 3.6, a) * (1 - smooth(21.4, 23.6, a)),
    moving = out > 0 && out < 1;
  if (out <= 0) return;
  const at = OUTDOORS.at(out),
    inside = at.leg === 1,
    x = at.x - L,
    y = Math.round(at.y) + oy,
    now = CUTS.findIndex((c) => a >= c && a < c + CUTTING),
    q = now < 0 ? 0 : (a - CUTS[now]) / CUTTING,
    down = now < 0 ? 0 : Math.round(3 * smooth(0, 0.3, q) * (1 - smooth(0.75, 1, q))),
    done = CUTS.filter((c) => a > c + CUTTING * 0.72).length,
    bench = Math.round(x) + 11; // he wheels it out in front of him
  SHOPBULB.shine(288 - L, 230 + oy, y + 2, { much: out }); // the bulb in the garage
  const man = pose(inside ? stooped(SAWYER) : SAWYER, moving ? footing(t * 1.1) : -1, person),
    draw = () => {
      place(
        man,
        x,
        y,
        a > 12 && moving && !inside ? 1 : a > 12 && moving ? -1 : 1,
        L,
        down && (t * 22) & 1 ? 1 : 0,
      );
      groundedAt(y + 1, () => blit(sawArt(down), bench, y + 1));
      if (!moving && a < 21) {
        const left = PLANK - done * 4;
        groundedAt(y + 1, () => {
          fill(bench - left + 3, bench + 3, y - 9, y - 8, ink(K.TAN, 6));
          fill(bench - left + 3, bench + 3, y - 8, y - 7, ink(K.TAN, 3));
        });
      } // what is left of the plank
    };
  if (inside) inGarage(L, draw);
  else draw();
  if (!moving)
    CUTS.forEach((c, i) => {
      const f = a - c - CUTTING * 0.72;
      if (f < 0 || a > 21.6) return;
      const fall = Math.min(1, f / 0.35),
        X = bench + 4 + i * 4 + fall * 3,
        Y = lerp(y - 8, y + 1 + (i % 2), fall * fall);
      fill(X, X + 4, Y - 1, Y, ink(K.TAN, 6));
      fill(X, X + 4, Y, Y + 1, ink(K.TAN, 3));
    }); // and what isn't
  if (down > 1)
    stream(
      t,
      26,
      0.8,
      (k, i) =>
        put(
          bench + 2 + k * (6 + cell(i, 731) * 10),
          y - 9 - arch(k) * (3 + cell(i, 732) * 8) + k * k * 10,
          ink(K.TAN, 5 + (i & 1)),
          (15 * (1 - k)) | 0,
        ),
      730,
    ); // sawdust
  zoneAt('sawyer', x, y, 5, 18, 1);
  if (!inside) zone('chopsaw', bench - 6, y - 19, bench + 8, y + 1);
}
onto('lawn', chopping, 2);
const TODAY = () => (SAWING.card ??= oneOf(SAWING.deck, [true, false, false])); // This is decided once and stays the same until the door has opened.
gag('garage', {
  ends() {
    const a = clock - SAWING.at;
    if (a > 3.6 && a < 21.4) {
      SAWING.at = clock - 21.4;
      shutter.at = SAWING.at;
    }
  }, // he packs up, and down comes the door
  colour: 'brown',
  title: 'MEASURE ONCE, CUT TWICE',
  about: 'Somebody in the garage saws the same board again and again. It is still too short.',
  kind: () => (playing(SAWING) ? '' : null),
  hello: 'RATTLE RATTLE!',
  where: [[250, 236, 305, 290]],
  hint: 'WONDER WHAT IS IN THAT GARAGE.',
  on: () => isOn(SAWING, STANDOFF),
  during: (e) => say(playing(SAWING) ? 'VRRRRR!' : 'HONK HONK!', e.n),
  when: () =>
    playing(SAWING) ||
    playing(STANDOFF) ||
    (!shutter.open && !GARAGE.out && !SPIN.asked && !engaged([[250, 236, 305, 290]]) && TODAY()),
  otherwise: (e) => {
    SAWING.card = null;
    garageDoor(e);
  },
  start() {
    Object.assign(SAWING, { at: clock, card: null });
    Object.assign(shutter, { open: true, at: clock, secs: 23.6 }); // Meanwhile the car is parked elsewhere (chevy.js).
    play([
      ['sawyer', 'MEASURE ONCE.', 4],
      ['chopsaw', 'VRRRRRRRRR!', CUTS[0] + 0.1],
      ['sawyer', 'CUT TWICE.', CUTS[0] + 2],
      ['chopsaw', 'VRRRRRRRRR!', CUTS[1] + 0.1],
      ['sawyer', 'CUT IT AGAIN.', CUTS[1] + 2],
      ['chopsaw', 'VRRRRRRRRR!', CUTS[2] + 0.1],
      ['sawyer', 'STILL TOO SHORT.', CUTS[2] + 2.1],
      ['kory', 'HE IS PRUNING. IT IS NOT GETTING BETTER.', CUTS[2] + 4.4],
      ['sawyer', 'IT IS A COASTER NOW.', CUTS[2] + 6.8],
    ]);
  },
});
clicks({
  sawyer: lines(
    'I WATCHED ONE VIDEO.',
    'THE DECK WILL BE DONE BY JUNE. I DID NOT SAY WHICH ONE.',
    'I HAVE ALL TEN FINGERS. SO FAR.',
    'SMELL THAT? THAT IS CEDAR. AND REGRET.',
  ),
  chopsaw: lines('VRRRR!', 'CLICK.'),
});
