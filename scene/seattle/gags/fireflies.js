/* ---------- by day, each sister takes a jar, leaves the picnic, catches a few fireflies, and brings them back ---------- */
const JARS = { next: 25 + Math.random() * 40, crowd: [] },
  REACH = 1.5,
  GLOWFLY = pack([206, 236, 96]),
  HOTFLY = pack([250, 255, 170]);
trips(() => JARS.crowd.map((k) => ({ name: k.name, from: k.at, back: k.at + k.plan.secs })));
const jarArt = drawing(7, 9, 3, 8, (p) => {
  p.box(-2, -6, 3, 0, K.TEAL, 6.4);
  p.box(-1, -5, 2, -1, K.TEAL, 7);
  p.box(-2, -8, 3, -6, K.GREY, 5);
});
// A visible spot on our lawn with a firefly, away from the other sister, the picnic and the angel. Returns null if there is hardly any room.
function spotsFor(from, n, not) {
  const { N } = lookingAt(),
    all = [];
  for (let k = 0; k < 60 && all.length < n; k++) {
    const x = from[0] + rnd(-95, 150),
      y = rnd(388, 412);
    if (
      onScreen(x - N, -16) &&
      Math.abs(x - PICNIC[0]) > 48 &&
      Math.abs(x - 210) > 28 &&
      roomFor(x, y, 8) &&
      [...all, ...not].every(([a]) => Math.abs(a - x) > 26)
    )
      all.push([Math.round(x), Math.round(y)]);
  }
  return all.length === n ? all : null;
}
function offTheyGo() {
  const taken = [];
  JARS.crowd = KIDS.filter((k) => /^sister/.test(k.name) && !isAway(k.name) && k.free())
    .filter((_, i) => !i || Math.random() < 0.7)
    .flatMap((k, i) => {
      const spots = spotsFor(k.at, 3, taken);
      if (!spots) return [];
      taken.push(...spots);
      const steps = [];
      let here = k.at;
      for (const at of spots) {
        steps.push(
          { way: wayTo(here, at), speed: 52, doing: 'run' },
          { at, secs: REACH, doing: 'catch' },
        );
        here = at;
      }
      steps.push({ way: wayTo(here, k.at), speed: 40, doing: 'home' });
      return [{ ...k, spots, plan: errand(steps), at: clock + 0.2 + i * 0.7 }];
    });
  const [first] = JARS.crowd;
  if (!first) return;
  byThemselves([
    [
      first.name,
      nextLine(
        [
          'FIREFLIES! IN THE DAYTIME!',
          'THIS ONE IS NAMED GARY!',
          'THIS ONE IS ALSO NAMED GARY!',
          'SHHH. THEY ARE CHARGING.',
        ],
        'jars',
      ),
      0.4,
    ],
  ]);
}
// n: how many she has caught, and the progress of the current one.
const caughtBy = (k, o) => {
  const n = k.plan.steps.filter(
    (s) => s.doing === 'catch' && o.a >= s.begins + s.takes * 0.7,
  ).length;
  return n;
};
afoot((t) => {
  const j = JARS;
  if (
    isDue(
      j,
      t,
      () => !HOMETIME.on && !raining(t) && t > backBy('sister0', 'sister1') && atPost(),
      6,
    )
  ) {
    j.next = t + rnd(60, 130);
    offTheyGo();
  }
  return j.crowd.flatMap((k) => {
    const a = t - k.at,
      o = k.plan.now(a);
    if (!o) return [];
    const grabs = o.doing === 'catch',
      n = caughtBy(k, { a }),
      [p, hx, hy] = grabs ? k.eats(1, o.y) : k.runs(o.s, o.y);
    return [
      {
        x: o.x,
        y: o.y,
        d: o.moving ? o.d : 1,
        p,
        name: k.name,
        tall: 20,
        hop: grabs ? arch(clamp((o.since - REACH * 0.35) / (REACH * 0.45))) * 7 : 0,
        then(X, Y, d) {
          const x = X + d * hx,
            y = Y + hy + 3;
          blit(jarArt, x, y);
          if (!n) return;
          halo(x, y - 3, 3 + n * 1.6, 3 + n * 1.6, GLOWFLY, 3 + n * 2.4);
          for (let i = 0; i < n; i++)
            put(
              x - 1 + Math.round(1 + Math.sin(t * (2 + i) + i * 2) * 1.4),
              y - 2 - Math.round(1.4 + Math.cos(t * (1.7 + i * 0.6) + i) * 1.4),
              HOTFLY,
            ); // The fireflies move around in the jar.
        },
      },
    ];
  });
});
// The fireflies that haven't been caught yet.
onto('hands', (t, L) => {
  for (const k of JARS.crowd) {
    const a = t - k.at;
    if (a < 0 || a > k.plan.secs) continue;
    const n = caughtBy(k, { a });
    k.spots.forEach(([x, y], i) => {
      if (i < n) return;
      const X = x + 6 - L + Math.sin(t * 1.3 + i * 2) * 3,
        Y = y + oy - 25 + Math.sin(t * 1.9 + i) * 2,
        g = smooth(0, 1, a) * (0.75 + 0.25 * Math.sin(t * 2 + i));
      groundedAt(y + oy, () => {
        halo(X, Y, 5, 5, GLOWFLY, 7 * g);
        gleam(X, Y, HOTFLY, 15 * g);
      });
    });
  }
});
