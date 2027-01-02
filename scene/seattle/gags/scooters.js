/* ---------- a Lime scooter on the strip of grass. A click adds two that block the sidewalk, and then there are many, with a leader. Later a kid rides one back and drops it there ---------- */
const SCOOTERS = act(0, {
    n: 1,
    size: 1,
    came: [0],
    from: [],
    out: 0,
    turned: -99,
    left: null,
    kid: null,
    fell: -99,
    up: -98,
  }),
  SCOOTSAT = 156,
  SCOOTROW = 314,
  HERDS = [1, 3, 7],
  ROLLING_ = 54,
  ARRIVES3 = 150;
const scooterArt = sheet(26, 32, 12, 29, (p, f) => {
  const g = 1,
    L_ = (x0, y0, x1, y1, m, q, w) =>
      p.line(
        Math.round(x0 * g),
        Math.round(y0 * g),
        Math.round(x1 * g),
        Math.round(y1 * g),
        m,
        q,
        w,
      );
  L_(-7, -3, 5, -3, K.MOSS, 6, 2);
  L_(6, -3, 4, -17, K.SNOW, 6, 2);
  L_(1, -18, 6, -17, K.INK, 2);
  L_(5, -8, 5, -13, K.MOSS, 7);
  for (const x of [-7, 7]) {
    p.ell(x * g, -1.6, 2.2, 2, K.INK, 1.4);
    p.put(Math.round(x * g) + [0, 1, 0, -1][f], -2 + [-1, 0, 1, 0][f], K.GREY, 6);
  }
  p.put(Math.round(6 * g), Math.round(-15 * g), LAMP, 7);
});
const crownArt = drawing(9, 7, 4, 5, (p) => {
  p.box(-3, -2, 4, 1, K.GOLD, 6);
  for (const x of [-3, 0, 3]) p.put(x, -3, K.GOLD, 7);
});
const INTHEWAY = [
    [130, 303],
    [138, 299],
    [146, 295],
    [122, 300],
    [151, 296],
    [159, 300],
    [166, 304],
  ],
  TURNSOFF = 40; // They block the whole sidewalk. They arrive on the grass and turn off it at the last moment.
onto(
  'verge',
  todays((t, L) => {
    const s = SCOOTERS,
      on = playing(s, t),
      a = t - s.at;
    if (!on && s.n === 0 && !s.kid && t > s.at + s.stay + 3 && !HOMETIME.rain) ridesOneBack(t);
    const k = s.kid;
    if (k && s.n === 0 && t >= k.at + k.rides) {
      Object.assign(s, { n: 1, came: [-99], from: [], fell: t + 0.25, up: 1e9 });
      say(
        nextLine(['NOT MY SCOOTER.', 'DONE WITH IT.', 'SOMEBODY WILL PICK IT UP.'], 'dumped'),
        'litterer',
      );
    }
    const lies = smooth(s.fell, s.fell + 0.4, t) ** 2 * (1 - smooth(s.up, s.up + 0.3, t)); // It lies there until somebody clicks it.
    const roll = (x, y, f, boss, lift = 0, tips = 0) => {
      const X = Math.round(x) - L;
      if (onScreen(X, 20)) {
        const p = scooterArt(f);
        if (tips > 0) {
          const Y = y - NARROW + oy;
          shade(X, Y, 11, 1.6);
          groundedAt(Y, () => spun(p, X, Y, 0, 1, 1 - 0.68 * tips));
          return;
        }
        throwShade(p, X, y - NARROW + oy, 1, L);
        groundedAt(y - NARROW + oy, () => cast(p, X, y - NARROW + oy - Math.round(lift), 1));
        if (boss)
          groundedAt(y - NARROW + oy + 1, () =>
            blit(crownArt, X + 4, y - NARROW + oy - 18 - Math.round(lift + (1 - boss) * 70)),
          );
      }
    }; // boss: the height of the crown.

    const herd = on ? HERDS[2] : s.n,
      blocks = s.out ? smooth(0, 0.8, t - s.turned) : 1 - smooth(0, 0.8, t - s.turned),
      box = [1e9, 1e9, -1e9, -1e9]; // blocks: how far the first one has moved from the grass onto the sidewalk.
    for (let i = herd - 1; i >= 0; i--) {
      const k = i ? 1 : on ? 1 : blocks,
        x = lerp(SCOOTSAT, INTHEWAY[i][0], k),
        q = t - (s.came[i] ?? 0),
        inn = Math.min(0, (s.from[i] ?? x) - x + q * ARRIVES3),
        go = on ? Math.max(0, a - 5.6 - (herd - i) * 0.16) * ROLLING_ : 0,
        y = lerp(SCOOTROW, INTHEWAY[i][1], k * (1 - smooth(0, TURNSOFF, go - inn)));
      roll(
        x + inn + go,
        y,
        Math.floor((x + inn + go) / 3) & 3,
        on && i === herd - 1 ? smooth(0.2, 0.9, a) ** 2 : 0,
        on && a > 3.4 && a < 5.4 ? Math.abs(Math.sin(a * 7 + i)) * 2 : 0,
        i || on ? 0 : lies,
      );
      if (i === herd - 1 && on) zoneAt('scooterboss', x + go - L, y - NARROW + oy, 9, 30, 1);
      if (inn === 0) {
        box[0] = Math.min(box[0], x - 10);
        box[1] = Math.min(box[1], y - 21);
        box[2] = Math.max(box[2], x + 10);
        box[3] = Math.max(box[3], y + 2);
      }
    }
    if (s.left)
      for (let i = 1; i < s.left.n; i++) {
        const go = Math.max(0, t - s.left.at - (s.left.n - i) * 0.16) * ROLLING_,
          [x, y] = INTHEWAY[i];
        roll(x + go, lerp(y, SCOOTROW, smooth(0, TURNSOFF, go)), Math.floor((x + go) / 3) & 3, 0);
      } // Nobody clicked again, so they leave.
    if (box[0] > box[2]) return;
    if (!on) zone('scooter', box[0] - L, box[1] - NARROW + oy, box[2] - L, box[3] - NARROW + oy);
    if (herd > 1 && (!on || a < 6)) rollsBy(box[0], box[2], 298); // People can't get past.
  }),
);
// The kid who brings it back.
const LITTERER = {
    h: 20,
    top: K.PLUM,
    leg: K.DENIM,
    skin: K.SKINB,
    hair: K.INK,
    hat: K.GOLD,
    lead: 1,
  },
  RIDES = 62;
function ridesOneBack(t) {
  const [lo, hi] = streetEnds(),
    from = lo - 20;
  SCOOTERS.kid = {
    at: t,
    from,
    rides: (SCOOTSAT - from) / RIDES,
    way: wayTo([SCOOTSAT + 8, SCOOTROW - 3], [hi + 20, 300]),
  };
}
afoot((t) => {
  const k = SCOOTERS.kid;
  if (!k) return [];
  const a = t - k.at,
    off = a - k.rides,
    me = { who: LITTERER, name: 'litterer', today: true };
  if (off < 0)
    return [
      {
        ...me,
        x: k.from + a * RIDES,
        y: SCOOTROW,
        d: 1,
        moving: false,
        hop: 3 + ((t * 9) & 1 ? 0.6 : 0),
        then: (X, Y) => blit(scooterArt(Math.floor((a * RIDES) / 3) & 3), X + 1, Y + 3),
      },
    ];
  const walks = (off - 0.5) * 34;
  if (walks > k.way.long) {
    SCOOTERS.kid = null;
    return [];
  }
  return [
    walks < 0
      ? {
          ...me,
          x: SCOOTSAT + 8 * clamp(off / 0.3),
          y: SCOOTROW - 3 * clamp(off / 0.3),
          d: 1,
          moving: false,
          hop: arch(clamp(off / 0.3)) * 4,
        }
      : { ...me, ...strides(k.way, walks) },
  ];
});
const moreScooters = (e) => {
  const s = SCOOTERS,
    n = HERDS[HERDS.indexOf(s.n) + 1] ?? HERDS[2];
  if (!s.out) Object.assign(s, { out: 1, turned: clock, up: Math.min(s.up, clock) });
  for (let i = s.n; i < n; i++)
    (Object.assign(s.came, { [i]: clock + (i - s.n) * 0.22 }), (s.from[i] = lookingAt().M - 24));
  s.n = n;
  say(
    n === 3
      ? nextLine(['OH, LOOK. THREE SCOOTERS.', 'I CALLED TWO FRIENDS.'], 'three')
      : nextLine(['WE ARE MANY. WE ARE IN YOUR WAY.', 'THIS IS A SIDEWALK. IT IS OURS.'], 'many'),
    e.n,
  );
};
gag('scooter', {
  colour: 'lime',
  title: 'SWARM OF EXPERTS',
  about:
    'One scooter was left on the grass. Then there were many, and then they had a leader. Nobody could use the sidewalk meanwhile.',
  clicks: 3,
  before: [moreScooters],
  clue: 'ONE SCOOTER, ON THE GRASS, LEFT OF THE MAN WHO SELLS FISH. 3 CLICKS.',
  hint: 'WHO LEFT THAT SCOOTER THERE? 3 TIMES!',
  on: SCOOTERS,
  during: 'DING! DING!',
  where: [[108, 292, 176, 312]],
  forgets: 24,
  forgotten() {
    const s = SCOOTERS;
    Object.assign(s, { left: { at: clock, n: s.n }, n: 1, out: 0, turned: clock });
    say('FINE. WE ARE GOING.', 'scooter');
  },
  when: () => SCOOTERS.n > 0,
  otherwise: 'DING!',
  hello: 'WE HAVE CHOSEN A LEADER.',
  start() {
    const s = SCOOTERS,
      far = streetEnds()[1] - SCOOTSAT + 60;
    Object.assign(s, {
      at: clock,
      stay: 6 + far / ROLLING_ + 1.6,
      n: 0,
      out: 0,
      turned: clock,
      came: [...s.came.slice(0, HERDS[2])],
    });
    play([
      ['scooterboss', 'WE HAVE CHOSEN A LEADER.'],
      ['picnic', 'WHO RENTED ALL OF THOSE?', 2.2],
      ['scooterboss', 'WE RENT EACH OTHER. ROLL OUT!', 4.2],
      [
        'kory',
        nextLine(
          ['AGENTS. NO SUPERVISION. AS PREDICTED.', 'LAST MILE DELIVERY. OF THEMSELVES.'],
          'rollout',
        ),
        7.4,
      ],
    ]);
  },
});
clicks({
  litterer: lines(
    'IT WAS HERE WHEN I GOT HERE.',
    'THE APP SAYS IT IS PARKED.',
    'MY MOM THINKS I AM AT PIANO.',
  ),
});
