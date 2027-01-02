/* ---------- the secret gag: on some nights, a figure stands far back by the evergreens for a few seconds and looks at you ---------- */
// It is a hidden gag, so nothing mentions it.
const BRINE = { at: -99, met: -99, next: 0, spot: 0, from: 0, night: -1 },
  LINGERS = 20,
  UNSEEN = [186, 318, 440];
const brineArt = drawing(10, 21, 5, 20, (p) => {
  // Everything about him is square.
  p.box(-3, -20, 3, -14, K.SKINB, 4);
  p.box(-3, -20, 3, -18, K.BROWN, 2);
  p.put(-3, -18, K.BROWN, 2);
  p.put(2, -18, K.BROWN, 2);
  p.box(-1, -15, 1, -14, K.BROWN, 3);
  p.box(-3, -14, 3, -7, K.TEAL, 4);
  p.box(-5, -14, -3, -7, K.SKINB, 3);
  p.box(3, -14, 5, -7, K.SKINB, 3);
  p.box(-5, -14, -3, -12, K.TEAL, 3);
  p.box(3, -14, 5, -12, K.TEAL, 3);
  p.box(-3, -7, 3, 0, K.DENIM, 2);
});
const FADEIN = brush(
  `int v = sprite(AT); if (v == 0 || float(AT.y) >= K.x || cell(AT.x * 5 + 3, AT.y * 11 + 7) > K.y) discard; solid(ink(v), v);`,
); // He is drawn dot by dot, and only above the roof.
const ridgeAt = (x) =>
  once((BRINE.rows ||= {}), x, () => {
    let low = 0;
    for (let u = x - 5; u < x + 6; u++)
      for (let y = 150; y < 246; y++)
        if (ROOFS[mid.at(u, y)]) {
          low = Math.max(low, y);
          break;
        }
    return low;
  }); // The lowest edge of the roof in front of him, so that there is never a gap below him.
function herobrine(t, L) {
  const b = BRINE;
  if (NIGHT.level < 0.95) {
    b.at = -99;
    b.night = -1;
    return;
  }
  if (b.night !== NIGHT.at) {
    b.night = NIGHT.at;
    b.next = t + rnd(30, 90);
  }
  // He waits until nothing else is going on, and a moment longer. When he is the last gag to be found, he appears more often.
  const seen = UNSEEN.filter((x) => onScreen(x - L, -20));
  if (isDue(b, t, () => seen.length, 4))
    Object.assign(b, {
      at: t,
      spot: seen[(Math.random() * seen.length) | 0],
      from: home,
      next: t + LINGERS + (foundAll() ? rnd(30, 50) : rnd(70, 160)),
    });
  const a = t - b.at;
  if (a > LINGERS) return;
  if (Math.abs(home - b.from) > 60) {
    b.at = -99;
    return;
  } // He disappears when somebody clicks on him or moves towards him. Moving only the mouse doesn't make him leave.
  const X = b.spot - L,
    row = ridgeAt(b.spot),
    Y = row + 7,
    k = smooth(0, 3, a),
    top = Y + oy - brineArt.oy;
  groundedAt(230 + oy, () =>
    FADEIN(X - brineArt.ox, top, brineArt.w, brineArt.h, {
      art: brineArt,
      row: LUT,
      k: [row + oy - top, k, 0, 0],
    }),
  );
  if (k > 0.3)
    groundedAt(230 + oy, () => {
      const on = smooth(0.3, 1, k),
        c = pack([235, 248, 255]);
      for (const u of [-2, 1]) {
        put(X + u, Y - 17 + oy, pack([255, 255, 255]), (16 * on) | 0);
        sheen(X + u + 0.5, Y - 16.5 + oy, 2.4, 2.4, c, 7 * on);
      }
      sheen(X, Y - 16.5 + oy, 9, 6, c, 1.6 * on);
    }); // His eyes glow. They fade in slowly together with him.
  zone('herobrine', X - 12, Y - 26 + oy, X + 12, row + 4 + oy);
}
onto('houses', todays(herobrine));
clicks({
  herobrine({ n, x, y }) {
    BRINE.at = -99;
    BRINE.met = clock;
    say('...', n, 0, { at: [x, y] });
  },
});
sighting('herobrine', {
  bonus: true,
  title: '/* REMOVED */',
  about: 'You clicked on somebody who was never there.',
  clue: 'SOME NIGHTS, SOMEBODY BEHIND THE HOUSES LOOKS BACK.',
  on: () => clock - BRINE.met < 1,
});
