/* ---------- five little monkeys. Click the bed while the movers carry it (furniture.js). They put it down, and every kid on the street jumps on it. One after another falls off, as in the nursery rhyme ---------- */
const BEDJUMP = act(15, { x: 0, y: 0, kids: [], mama: null }),
  FALLS_OFF = (i) => 4.4 + i * 1.75,
  BEDTOP = 11,
  MAMA = { h: 25, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.AUBURN, long: 1, lead: 1 };
let bedKids = null;
const fiveOfThem = () =>
  (bedKids ||= [
    ...PUPILS.map((o) => ({ ...o, bag: undefined, run: 1, poses: null })),
    { h: 18, top: K.GOLD, leg: K.DENIM, skin: K.SKINB, hair: K.INK, run: 1 },
  ]);
// Whether the bed is outside and on level ground.
const bedOut = () => {
  const o = HAUL.thing === 'bed' && playing(HAUL) && HAUL.plan.now(clock - HAUL.at);
  return o && ['carry', 'drop', 'on'].includes(o.doing) && heightAt(o.x, o.y) < 1 && o.y < 312
    ? o
    : null;
};
function jumpOnIt() {
  const o = bedOut();
  if (!o) return false;
  const homes = doorsBy(o.x).slice(0, 2),
    side = o.x > DOORS[homes[0]].x ? 1 : -1;
  Object.assign(BEDJUMP, {
    at: clock,
    x: o.x,
    y: o.y,
    kids: fiveOfThem().map((who, i) => {
      const door = homes[i % homes.length];
      return {
        who,
        door,
        way: wayTo(doorstep(door), [o.x - 8 + i * 4, o.y + 3]),
        sets: 0.2 + i * 0.35,
      };
    }),
  });
  const spot = [o.x + side * 34, o.y + 7];
  BEDJUMP.mama = errand([
    { at: doorstep(homes[0]), secs: 2.2, doing: 'in' },
    { way: wayTo(doorstep(homes[0]), spot), speed: 42, doing: 'comes' },
    { at: spot, secs: 30, d: -side, doing: 'calls' },
  ]);
  BEDJUMP.back = wayTo(spot, doorstep(homes[0]));
  BEDJUMP.home = homes[0];
  const theirs = ['boxtruck', 'furniture', 'mover0', 'mover1', 'door' + HAUL.door];
  for (const b of sayings)
    if (b.scripted && b.t0 > clock && theirs.includes(b.name)) b.t0 += BEDJUMP.stay; // The movers continue their dialogue afterwards.
  play([
    ['furniture', 'BOING! BOING! BOING!', 1.4, { up: 28 }],
    ['mover0', 'HEY! WE ARE WORKING HERE!', 2.8, { beside: -1 }],
    ['monkey0', 'OW!', FALLS_OFF(0) + 0.5],
    ['mama', 'ONE FELL OFF AND BUMPED HIS HEAD!', 6],
    ['mama', 'DOCTOR? YES. THE BED AGAIN.', 8.4],
    ['phone', 'NO MORE MONKEYS JUMPING ON THE BED!', 10.6],
    [
      'kory',
      nextLine(
        ['FIVE AGENTS. ONE RESOURCE. NO LOCK.', 'HE HAS BEEN SAYING THAT FOR YEARS. IT IS CACHED.'],
        'monkeys',
      ),
      13.2,
    ],
  ]);
}
// Time stands still for the movers meanwhile.
onto('road', (t) => {
  const dt = tick(BEDJUMP, t);
  if (playing(BEDJUMP, t)) {
    HAUL.at += dt;
    UNLOADING.stay += dt;
  }
});
afoot((t) => {
  const b = BEDJUMP,
    a = t - b.at,
    all = [];
  if (a < 0 || a > b.stay + 9) return [];
  b.kids.forEach((k, i) => {
    const s = (a - k.sets) * 62,
      off = a - FALLS_OFF(i),
      side = i & 1 ? 1 : -1,
      one = { who: k.who, name: 'monkey' + i };
    if (s < 0) return;
    if (s < k.way.long) {
      all.push({ ...strides(k.way, s), ...one, door: k.door });
      return;
    }
    const x = b.x - 8 + i * 4;
    if (off < 0) {
      const u = (a * 1.5 + i * 0.37) % 1;
      all.push({
        x: x + Math.sin(a * 1.3 + i) * 2,
        y: b.y + 0.5 + i * 0.1,
        d: side,
        ...one,
        moving: true,
        walked: a * 40,
        carried: true,
        hop: Math.min(1, (s - k.way.long) / 20) * BEDTOP + arch(u) * 10,
      });
      return;
    }
    const to = [x + side * (17 + i * 2), b.y + 4 + i * 0.6];
    if (off < 0.7) {
      const q = off / 0.7;
      all.push({
        x: lerp(x, to[0], q),
        y: lerp(b.y + 1, to[1], q),
        d: -side,
        ...one,
        hop: lerp(BEDTOP, 0, q) + arch(q) * 15,
        moving: true,
        walked: a * 90,
      });
      return;
    }
    const dizzy = off - 0.7,
      runs = (dizzy - 1.3) * 56;
    k.back ||= wayTo(to, doorstep(k.door));
    if (runs > k.back.long) return;
    if (runs > 0) {
      all.push({ ...strides(k.back, runs), ...one, door: k.door });
      return;
    }
    all.push({
      x: to[0],
      y: to[1],
      d: -side,
      ...one,
      then(X, Y) {
        for (let n = 0; n < 3; n++) {
          const r = t * 5 + (n * TURN) / 3;
          put(
            Math.round(X + Math.cos(r) * 5),
            Math.round(Y - k.who.h - 2 + Math.sin(r) * 1.6),
            ink(K.GOLD, 7),
          );
        }
      },
    }); // The kid sees stars.
  });
  const goes = (a - b.stay + 0.6) * 44,
    m = goes > 0 ? (goes < b.back.long ? strides(b.back, goes) : null) : b.mama?.now(a);
  if (m && m.doing !== 'in')
    all.push({
      ...m,
      who: MAMA,
      name: 'mama',
      door: b.home,
      then(X, Y, d) {
        const calls = m.doing === 'calls',
          x = X + d * 3,
          y = Y - 21;
        if (!calls) return;
        fill(x, x + 2, y, y + 4, ink(K.INK, 2));
        zone('phone', x - 3, y - 2, x + 5, y + 5);
      },
    });
  return all;
});
gag('furniture', {
  anytime: true,
  where: [],
  colour: 'pink',
  title: 'FIVE LITTLE MONKEYS',
  about:
    'All the kids on the street jump on the bed that the movers are carrying. The doctor is against it.',
  clue: `SOMETIMES THE MOVERS BRING A BED. ${TAP} IT ON THE WAY TO THE DOOR.`,
  hint: 'THAT BED LOOKS BOUNCY.',
  hinted: { when: () => !!bedOut() },
  when: () => !!bedOut() && !playing(BEDJUMP),
  otherwise: ['CREAK.', 'SQUEAK.'],
  on: BEDJUMP,
  during: ['BOING!', 'CREEEAK!'],
  cast: ['mover0', 'mover1'],
  start: () => jumpOnIt(),
});
clicks({
  monkey: lines('BOING!', 'HIGHER!', 'I AM A MONKEY! OOH OOH!'),
  mama: lines('FIVE KIDS. ZERO SLEEP.', 'I SAID NO JUMPING. THREE EPOCHS AGO.'),
});
