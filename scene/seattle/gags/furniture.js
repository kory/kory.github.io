/* ---------- two movers and a piece of furniture that is larger than the door ---------- */
const MOVERS = [
    { h: 25, top: K.GOLD, leg: K.DENIM, skin: K.SKINC, hair: K.INK, hat: K.RED, push: 1 },
    { h: 22, top: K.GOLD, leg: K.INK, skin: K.SKINA, hair: K.AUBURN, push: 1, slim: 1.3 },
  ],
  IDLERS = MOVERS.map((o) => ({ ...o, push: 0, poses: null })),
  HAUL = act(0, { plan: null, door: 0, thing: '' }),
  UNLOADING = stops(8);
// The pieces of furniture from the front, measured from the middle, and the sound when they hit the ground.
const THINGS = {
  sofa: [
    'THUD!',
    (p) => {
      p.box(-15, -7, 15, 4, K.RED, 4);
      p.box(-13, -7, 0, -1, K.RED, 5.6);
      p.box(1, -7, 13, -1, K.RED, 5.6);
      p.box(-16, -4, -12, 5, K.RED, 5);
      p.box(12, -4, 16, 5, K.RED, 5);
      p.box(-12, 0, 12, 2, K.RED, 6.4);
      for (const x of [-14, 13]) p.box(x, 5, x + 2, 7, K.BROWN, 3);
    },
  ],
  piano: [
    'PLONK!',
    (p) => {
      p.box(-14, -9, 14, 6, K.INK, 3);
      p.box(-14, -9, 14, -7, K.INK, 6);
      p.box(-15, -1, 15, 2, K.INK, 4.6);
      for (let x = -13; x < 13; x++) p.put(x, -1, K.SNOW, x % 3 ? 7 : 0);
      p.box(-14, 2, -11, 7, K.INK, 4);
      p.box(11, 2, 14, 7, K.INK, 4);
      p.box(-5, -7, 5, -3, K.SNOW, 6);
    },
  ],
  treadmill: [
    'WRRRRR.',
    (p) => {
      p.box(-16, 3, 15, 7, K.INK, 2.6);
      p.box(-15, 3, 12, 4, K.GREY, 4);
      p.line(12, 4, 16, -9, K.GREY, 5, 2);
      p.box(9, -10, 17, -7, K.INK, 2);
      p.box(11, -9, 15, -8, K.TEAL, 7);
      p.box(6, -4, 14, -3, K.GREY, 6);
    },
  ],
  bed: [
    'BOING!',
    (p) => {
      p.box(-16, -9, -13, 7, K.BROWN, 4);
      p.box(13, -4, 16, 7, K.BROWN, 4);
      p.box(-13, -3, 13, 4, K.SNOW, 6);
      p.box(-6, -4, 13, 4, K.DENIM, 5);
      p.box(-12, -5, -7, -2, K.SNOW, 7);
      p.box(-13, 4, 13, 5, K.BROWN, 3);
    },
  ],
};
// The same pieces from the end, which is the only way they fit through a door.
const ENDS = {
  treadmill: (p) => {
    p.box(-4, 3, 4, 7, K.INK, 3);
  },
  sofa: (p) => {
    p.box(-4, -8, 0, 4, K.RED, 4);
    p.box(-4, -3, 4, 5, K.RED, 5.4);
    p.box(-4, -3, 4, -2, K.RED, 6.6);
    for (const x of [-4, 2]) p.box(x, 5, x + 2, 7, K.BROWN, 3);
  },
  piano: (p) => {
    p.box(-4, -9, 4, 6, K.INK, 3.4);
    p.box(-4, -9, 4, -8, K.INK, 6);
    p.box(1, -1, 4, 2, K.INK, 5.4);
    for (const x of [-4, 2]) p.box(x, 6, x + 2, 7, K.INK, 2);
  },
  bed: (p) => {
    p.box(-4, -5, 4, 5, K.BROWN, 4);
    p.box(-4, -5, 4, -4, K.BROWN, 6);
    p.box(-3, -8, 3, -5, K.DENIM, 5);
    for (const x of [-4, 2]) p.box(x, 5, x + 2, 7, K.BROWN, 3);
  },
};
const endArt = sheet(12, 20, 6, 11, (p, thing) => ENDS[thing](p));
const thingArt = sheet(36, 20, 18, 11, (p, thing) => THINGS[thing][1](p));
function moveIn() {
  const { M } = lookingAt(),
    door = doorsInView(20)[0];
  if (door === undefined) return false;
  const d = DOORS[door],
    turned = ONROAD.turned,
    park = parkAt(
      UNLOADING,
      clamp(d.x + (turned ? 30 : -134), inView(6), inView(W - 128)),
      (at, aside) =>
        [318, 326].every((y) => roomFor(at + fromNose(104 + INCLINE + 20), y - aside, 27)),
    );
  if (!park) return false;
  const { at: truck, still } = park,
    back = [truck + fromNose(104 + INCLINE + 20), 326 - park.aside],
    front = doorstep(door, 0, 6),
    way = wayTo(back, front, {
      more: [park.box],
      wide: 27,
      out: [truck + fromNose(74), 326 - park.aside],
      high: 9,
      clear: 20,
    }),
    at = still + 0.6,
    slow = { way, speed: 21 };
  // Where they put it down: as soon as the truck isn't in front of it.
  const [t0, , t1] = park.box,
    seen = (k) => {
      const o = way.at(k);
      return o.x < t0 - 32 || o.x > t1 + 46 || o.y < 264;
    },
    rest = [0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9].find(seen) ?? 0.9;
  const thing = freshPick(THINGS);
  if (thing === 'treadmill') {
    const plan = errand([
        { ...slow, to: rest, doing: 'carry' },
        { at: Object.values(way.at(rest)).slice(0, 2), secs: 15.5, doing: 'treads' },
        { way, from: rest, to: 0, speed: 30, doing: 'on' },
      ]),
      T = whenIn(at, plan)('treads');
    Object.assign(HAUL, { plan, way, thing, door, at, stay: plan.secs });
    leavesAt(UNLOADING, at + plan.secs + 0.1);
    play([
      ['boxtruck', 'SPECIAL DELIVERY! IT IS ALREADY RUNNING!', park.wait + 0.5],
      ['furniture', 'WRRRRR.', T + 0.3],
      ['mover0', 'ALMOST THERE.', T + 1.6],
      ['mover1', 'YOU ARE ON THE TREADMILL.', T + 4],
      ['mover0', 'THE DOOR IS NOT GETTING ANY CLOSER.', T + 6.4],
      [
        'kory',
        nextLine(['ZERO PROGRESS. GREAT THROUGHPUT.', 'HE IS IN A TRAINING LOOP.'], 'loop'),
        T + 9.2,
      ],
      ['door' + door, 'TAKE YOUR TIME.', T + 11.8],
      ['mover1', 'WE WILL COME BACK TOMORROW.', T + 14],
    ]);
    answer(door, true);
    return true;
  }
  const plan = errand([
    { ...slow, to: rest, doing: 'carry' },
    { at: Object.values(way.at(rest)).slice(0, 2), secs: 4.2, doing: 'drop' },
    { ...slow, from: rest, doing: 'on' },
    { at: front, secs: 2.5, doing: 'bonk' },
    { at: front, secs: 1.3, doing: 'turn' },
    { at: front, secs: 2.4, doing: 'tall' },
    { at: front, secs: 1.8, doing: 'lay' },
    { at: front, secs: 2.6, doing: 'shove' },
    { at: front, secs: 3.6, doing: 'proud' },
    { way, from: 1, to: 0, speed: 52, doing: 'run' },
  ]);
  Object.assign(HAUL, { plan, way, thing, door, at, stay: plan.secs });
  leavesAt(UNLOADING, at + plan.secs + 0.1);
  const t = whenIn(at, plan),
    name = 'door' + door;
  play([
    ['boxtruck', 'SPECIAL DELIVERY! 70 BILLION PARAMETERS!', park.wait + 0.5],
    ['mover0', 'LEFT. NO, MY LEFT.', at - clock + 1],
    ['furniture', THINGS[thing][0], t('drop') + 0.3],
    ['mover1', 'MY FOOT! MY OTHER FOOT!', t('drop') + 0.9],
    ['mover0', 'RELAX. IT HAS REDUNDANCY.', t('drop') + 2.8],
    ['furniture', 'BONK! BONK!', t('bonk') + 0.2],
    ['mover0', 'DIMENSION MISMATCH!', t('bonk') + 1.2],
    ['mover1', 'TRY TRANSPOSING IT!', t('turn') - 0.1],
    ['mover0', 'NOW IT IS TOO TALL!', t('tall') + 0.7],
    ['mover1', 'THE LONG WAY! END FIRST!', t('lay') - 0.1],
    ['mover0', 'PUUUUSH!', t('shove') + 0.2],
    [name, 'I ORDERED A LAMP.', t('proud') + 0.9],
    ['mover1', 'DRIVE. DRIVE!', t('run') + 0.1],
  ]);
  return true;
}
// How far the back of the truck is open. It opens shortly before the first mover comes out and closes shortly after the last one is in.
const unloads = ({ at, stay }) => during(clock - at + 0.6, stay + 1.2, 0.5);
afoot(() => rampDown(HAUL.way, unloads(HAUL)));
afoot((t) => {
  const h = HAUL,
    a = t - h.at,
    o = h.plan?.now(a);
  if (!o || a > h.stay) return [];
  const { doing, k, since, x, y } = o,
    dn = doing,
    down = playing(BEDJUMP, t)
      ? Math.min(1, (t - BEDJUMP.at) * 4, (BEDJUMP.at + BEDJUMP.stay - t) * 4)
      : 0,
    walks = !down && (dn === 'carry' || dn === 'on'),
    atDoor = ['bonk', 'turn', 'tall', 'lay', 'shove'].includes(dn),
    gone = dn === 'proud' || dn === 'run',
    all = [];
  const treads = dn === 'treads',
    fall = down
      ? down
      : treads
        ? during(since, 15.5, 0.3)
        : dn === 'drop'
          ? clamp(since / 0.25) * (1 - smooth(3.4, 4, since))
          : 0,
    wobble = down
      ? 0
      : walks
        ? Math.sin(t * 5) * 0.1 + Math.sin(t * 2.3) * 0.08
        : dn === 'drop'
          ? 0.12 * fall
          : 0,
    tip =
      dn === 'turn'
        ? smooth(0, 1, k)
        : dn === 'tall'
          ? 1
          : dn === 'lay'
            ? 1 - smooth(0, 0.5, k)
            : 0,
    yaw = dn === 'lay' ? smooth(0.5, 1, k) : dn === 'shove' ? 1 : 0,
    knock = dn === 'bonk' || dn === 'tall' ? Math.abs(Math.sin(since * 5)) * 4 : 0; // tip: it stands on its end. yaw: it is turned to go in end first.
  if (!gone)
    all.push({
      x,
      y: y + 0.2,
      carried: true,
      then(X, Y) {
        // The piece of furniture with a mover at each end.
        const [l, r] = [-19, 19].map((u) => heightAt(x + u, y)),
          slant = Math.atan2(l - r, 38),
          V =
            Y - (l + r) / 2 - lerp(13, 7, fall) - tip * 5 - knock + (walks && (t * 5) & 1 ? 1 : 0);
        zone('furniture', X - 12, V - 10, X + 12, V + 8);
        if (yaw < 0.75) {
          spun(thingArt(h.thing), X, V, slant + wobble + (tip * TURN) / 4, 1 - yaw * 0.95);
          if (!down && !treads && fall > 0.9 && since < 0.9)
            for (const s of [-1, 1])
              stream(
                since,
                6,
                0.8,
                (q, i) =>
                  puff(
                    X + s * (12 + q * 14),
                    Y - 2 - q * 6 * cell(i, 651),
                    2 + q * 4,
                    2 + q * 3,
                    ink(K.SNOW, 5),
                    9 * (1 - q),
                  ),
                650,
              );
          return;
        }
        // They push it in end first, a little further each time, and then it slides to one side inside.
        const D = DOORS[h.door].x - lookingAt().M,
          q = dn === 'shove' ? k : 0,
          into =
            (Math.floor(clamp(q / 0.6) * 3 + 0.001) / 3) * 6 +
            (q < 0.6 ? Math.sin((q / 0.2) * TURN) * 0.6 : 0),
          off = clamp((q - 0.68) / 0.32) ** 1.4 * 14,
          draw = () => blit(endArt(h.thing), D + 4 + off, V - into);
        if (into > 2) within(D, D + 8, draw);
        else draw();
      },
    });
  if (atDoor) openUp(h.door); // It stays open until they have finished.
  if (dn === 'proud' && firstIn(h, 'pops')) {
    const D = DOORS[h.door].x + 4 - lookingAt().M;
    sparkle(D, y - NARROW + oy - 12, 14, [14, 34], [0.5, 0.9]);
  }
  MOVERS.forEach((m, i) => {
    if (treads) {
      const up = i ? 0 : during(since, 15.1, 0.5, 0.5, 0.5),
        on = up > 0,
        aside = during(since, 15.4, 0.5),
        late = since > 11 ? 1.7 : 1;
      all.push({
        x: i ? x + 19 + 7 * aside : lerp(x - 19, x - 1 + Math.sin(since * 1.1) * 2, up),
        y: y + 1.4 - up * 0.4,
        p: pose(IDLERS[i], on ? footing(since * 1.9 * late) : -1, person),
        d: i ? -1 : 1,
        name: 'mover' + i,
        tall: m.h,
        hop: up * 4 + arch(up) * 3,
      });
      return;
    }
    const s = i ? 1 : -1,
      close = Math.max(tip * 7, yaw * 9) + (gone ? 4 : 0),
      hurt = !down && dn === 'drop' && i && since < 3,
      U = dn === 'run' ? x + s * 6 : x + s * (19 - close),
      step = down
        ? -1
        : o.moving
          ? footing((o.walked / stride(m.h)) * (dn === 'run' ? 1 : 1.6) + i * 0.3)
          : walks
            ? 0
            : -1,
      art = pose(gone || hurt || down ? IDLERS[i] : m, step, person);
    all.push({
      x: U,
      y: y + (i ? 1.2 : 0.6) + (atDoor ? 2 : 0),
      p: art,
      d: dn === 'run' ? o.d : dn === 'proud' ? s : -s,
      name: 'mover' + i,
      tall: m.h,
      hop: hurt ? Math.abs(Math.sin(since * 9)) * 5 : dn === 'shove' && (t * 12) & 1 ? 1 : 0,
    });
  });
  return all;
});
surprise(() => summon(BOXTRUCK, moveIn, ['road'], false)); // The truck comes from the right, so its back door is free.
const HAULERSAY = [
  'DO YOU KNOW HOW MUCH A COUCH WEIGHTS?',
  'WE ARE MOVING IT TO THE CLOUD. BY TRUCK.',
  'FRAGILE? IT ALL IS, IF YOU TRY.',
  'WE ALSO DO DATA MIGRATIONS.',
];
gag('boxtruck', {
  colour: 'orange',
  title: 'DIMENSION MISMATCH',
  about: 'Two movers try to get furniture through a door that is too small for it.',
  kinds: {
    treadmill: ['TRAINING LOOP', 'It was a treadmill, and it was already running.'],
    sofa: ['SOFA', 'It was a sofa.'],
    piano: ['PIANO', 'It was a piano.'],
    bed: ['BED', 'It was a bed.'],
  },
  kind: () => HAUL.thing,
  hello: 'THIS IS THE PLACE!',
  where: ['road'],
  hint: `SOMEBODY IS GETTING A COUCH. ${TAP} THE TRUCK.`,
  hinted: { passing: true },
  on: UNLOADING,
  during: HAULERSAY,
  busy: HAULERSAY,
  start: () => moveIn(),
});
clicks({
  mover: lines(
    'LIFT WITH YOUR LEGS. OR HIS.',
    'PIVOT! LIKE A STARTUP!',
    'I HAVE A DEGREE IN THIS. IN PHILOSOPHY.',
  ),
});
occupies(() => HAUL.door, UNLOADING);
