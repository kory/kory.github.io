/* ---------- Bigfoot lives in the gap between two houses. He walks out, looks at you, and walks back ---------- */
const BIGFOOT = { gone: -99, met: -99, x: 0 },
  bigfootArt = sheet(46, 46, 21, 42, (p, f) => {
    // The famous walk to the right, with large shoulders, no neck, and long arms. f: 0 to 3 are steps, 4 is the look at us.
    const s = [0.9, 0.15, -0.9, -0.15, 0.75][f],
      C = K.BROWN,
      limb = (x0, y0, x1, y1, x2, y2, r, q) => {
        p.tube(x0, y0, x1, y1, r, r * 0.92, C, q);
        p.tube(x1, y1, x2, y2, r * 0.92, r * 0.84, C, q);
      };
    limb(5, -24, 7 + s * 4, -16.5, 6 + s * 8, -8, 2.7, 2);
    limb(-1, -13, 1 - s * 4, -7.5, -1 - s * 7, -2, 3.3, 2.2);
    p.ell(0.6 - s * 7, -1, 4.6, 1.7, C, 2.4); // the far arm and leg
    p.tube(-1.4, -13, 1.6, -24, 5.8, 7.2, C, 4);
    p.ell(2, -26, 7.8, 4.8, C, 4.6);
    limb(-0.6, -13, 2 + s * 4, -7.5, s * 7, -2, 3.6, 4.2);
    p.ell(1.8 + s * 7, -1, 5, 1.8, C, 4.6); // a barrel of a body, big feet
    p.ell(7, -30, 4.2, 4.4, C, 4.6);
    p.ell(5.4, -33.6, 2.8, 2.6, C, 5);
    if (f === 4) p.ell(7.6, -29.4, 2.7, 2.6, K.HONEY, 4.4, 0, 0.5);
    else p.ell(9.4, -29.4, 1.8, 2.5, K.HONEY, 4.4, 0, 0.5); // The head comes straight out of the shoulders and has a pointed crown.
    for (const x of f === 4 ? [6, 9] : [9]) p.put(x, -30, K.INK, 0);
    p.box(f === 4 ? 7 : 10, -29, f === 4 ? 9 : 11, -28, C, 3); // two calm eyes and a flat nose
    limb(-0.6, -24.5, -2 - s * 4, -16, -s * 8, -7.4, 3.1, 5.2);
    p.ell(0.4 - s * 8.2, -6, 1.9, 1.9, C, 3); // the near arm, all the way down
    for (let k = 0; k < 420; k++) {
      const x = Math.floor(cell(k, 130) * 40) - 18,
        y = -Math.floor(cell(k, 131) * 38) - 2;
      if (!p.is(x, y, C)) continue;
      if (!p.at(x, y + 1)) {
        p.put(x, y + 1, C, 2);
        if (k & 1) p.put(x, y + 2, C, 1.4);
      } else if (!p.at(x - 1, y)) p.put(x - 1, y + 1, C, 3);
      else if (k % 4 === 0) {
        p.put(x, y, C, 5.8);
        p.put(x, y + 1, C, 3);
      }
    } // ragged fur, hanging off every edge
  });
// He appears somewhere else every time. Either he walks out from behind a corner (from, to, and the visible side), or he rises behind something (its upper edge, and how much of him shows).
const HAUNTS = [
  { from: 250, to: 286, y: 250, shows: [262, 999] },
  { to: 346, top: 196, tall: 23 },
  { from: 546, to: 510, y: 250, shows: [-99, 533] },
  { to: 497, top: 224, tall: 25 },
]; // by the garage, over the brick house's roof, from the house on the right, over the fence
function bigfoot(t, L) {
  const time = t + 28,
    visit = Math.floor(time / 58),
    q = time % 58,
    shy = t - BIGFOOT.gone;
  if (q > 9) return;
  if (BIGFOOT.visit !== visit) {
    const free = HAUNTS.filter((h) => h !== BIGFOOT.haunt && onScreen(h.to - L, -16));
    BIGFOOT.visit = visit;
    BIGFOOT.out = 0;
    BIGFOOT.haunt = free.length ? free[(cell(visit, 190) * free.length) | 0] : HAUNTS[0];
  }
  const h = BIGFOOT.haunt;
  if (!h.top && shy >= 12 && engaged(['lawn'])) BIGFOOT.gone = t; // With too many people on the lawn, he leaves again or doesn't appear at all.
  const seen = t - BIGFOOT.gone < 12,
    look = seen ? shy < 1 : q >= 3 && q < 5.6;
  if (!seen) BIGFOOT.out = q < 3 ? q / 3 : q < 5.6 ? 1 : 1 - (q - 5.6) / 3.2;
  const out = seen ? BIGFOOT.out - Math.max(0, shy - 1) * 0.9 : BIGFOOT.out;
  if (out <= 0) return;
  const way = h.top ? 1 : Math.sign(h.to - h.from),
    d = !look && (seen || q >= 5.6) ? -way : way,
    x = h.top ? h.to + (look ? 0 : Math.sin(t * 3)) : lerp(h.from, h.to, out),
    y = h.top ? h.top + 38 - Math.round(h.tall * smooth(0, 1, out)) : h.y,
    p = bigfootArt(look || h.top ? 4 : Math.floor(x / 3.2) & 3);
  if (!h.top && out > 0.5) throwShade(p, x - L, y + oy, d, L);
  // His real position is behind the roof or the fence, and not on the water in the background.
  groundedAt((h.top ? 236 : h.y) + oy, () => {
    if (h.top) tucked(p, x - L, y + oy, h.top + oy, d);
    else within(...h.shows.map((u) => u - L), () => tucked(p, x - L, y + oy, 999, d));
  });
  if (out > 0.35)
    zoneAt('bigfoot', x + d * 3 - L, (h.top || y) + oy, 12, h.top ? h.top - y + 38 : 36, 0);
}
onto('houses', bigfoot);
gag('bigfoot', {
  bonus: true,
  clue: 'DID SOMETHING BIG JUST MOVE?',
  minor: true,
  title: 'LOW CONFIDENCE DETECTION',
  about: 'You caught Bigfoot between the houses.',
  on: () => clock - BIGFOOT.met < 2,
  start({ n }) {
    BIGFOOT.gone = BIGFOOT.met = clock;
    takeTurns(n, ['YOU SAW NOTHING.', 'LOW CONFIDENCE DETECTION.', 'I AM JUST AN OUTLIER.']);
  },
});
