/* ---------- the school bus stops. By day it picks up the children from across the street, and after dark it brings them home. Its door is on the right. If it comes from the right, they get in on the far side, out of sight. If it comes from the left, they cross in front of it and get in on our side ---------- */
const PUPILS = [
  { h: 17, top: K.RED, leg: K.DENIM, skin: K.SKINB, hair: K.INK, bag: K.GOLD },
  { h: 15, top: K.TEAL, leg: K.INK, skin: K.SKINA, hair: K.AUBURN, bag: K.PINK, long: 1 },
  { h: 19, top: K.PLUM, leg: K.TAN, skin: K.SKINC, hair: K.INK, bag: K.TEAL },
  { h: 16, top: K.MOSS, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, bag: K.RED, bun: 1 },
];
const SCHOOLRUN = { on: [], home: false },
  TROT = 44;
const boarding = (bus, i) => (ONROAD.turned ? [bus + fromNose(27), 339] : [bus + 30 + i * 9, 324]),
  canBoard = (bus, i) => {
    const [x, y] = boarding(bus, i);
    return roomFor(x, y, 8) && (ONROAD.turned || roomFor(x, 317, 8));
  }; // No parked car may block the door.
function busStop() {
  // home: it is evening, and they are on their way back. The bus stops where no tree hides it.
  const { M } = lookingAt(),
    home = NIGHT.on,
    park = parkAt(BUSSTOP, clamp(74, inView(6), inView(W - 156)), (at) =>
      [0, 1, 2, 3].every((i) => canBoard(at, i)),
    );
  if (!park) return false;
  const { at: bus, wait, still } = park,
    doors = doorsInView(),
    many = doors.length
      ? Math.min(2 + ((Math.random() * 3) | 0), [0, 1, 2, 3].filter((i) => canBoard(bus, i)).length)
      : 0;
  boardedBefore();
  const free = LOAD.seats.flatMap((o, n) => (o ? [] : [n]));
  SCHOOLRUN.home = home;
  SCHOOLRUN.nearDoor = ONROAD.turned;
  SCHOOLRUN.on = shuffled(PUPILS)
    .slice(0, many)
    .map((o, i) => {
      const door = doors[i % doors.length],
        d = DOORS[door],
        way = wayTo(doorstep(door), boarding(bus, i), { more: [park.box] }),
        takes = way.long / TROT,
        late = !home && i === many - 1 ? 3.4 : 0; // Nobody steps in front of the bus before it stands still. One child is always late.
      return {
        o,
        i,
        door,
        way,
        seat: free[i],
        sets: home
          ? still + 0.8 + i * 0.9
          : Math.max(clock + 0.3 + i * 0.8, still + (ONROAD.turned ? 2.4 : 0.4) + i * 0.5 - takes) +
            late,
        takes,
      };
    });
  LOAD.run = SCHOOLRUN.on;
  const last = Math.max(
    still + 2,
    ...SCHOOLRUN.on.map((k) => (home ? k.sets + 1.2 : k.sets + k.takes)),
  );
  leavesAt(BUSSTOP, last + 0.9);
  const [one] = SCHOOLRUN.on,
    end = SCHOOLRUN.on[many - 1],
    at = (t) => t - clock;
  if (!one) {
    say('NOBODY AT THIS STOP. EMPTY BATCH.', 'schoolbus');
    return;
  }
  play(
    home
      ? [
          ['schoolbus', 'END OF EPOCH! EVERYBODY OUT!', wait + 0.4],
          ['pupil' + one.i, 'I LEARNED SO MUCH TODAY!', at(one.sets) + 1],
          ['door' + one.door, 'LIKE WHAT?', at(one.sets) + 3.2],
          ['door' + one.door, 'I FORGOT.', at(one.sets) + 5.2],
          ['kory', 'CATASTROPHIC FORGETTING.', at(one.sets) + 7.2],
        ]
      : [
          ['schoolbus', 'ALL ABOARD! BATCH SIZE: ' + many + '.', wait + 0.4],
          ['door' + one.door, 'DID YOU PACK YOUR CONTEXT?', at(one.sets) + 0.8],
          ['pupil' + end.i, 'WAIT! CLAUDE ATE MY HOMEWORK!', at(end.sets) + 0.5],
          ['schoolbus', 'NEXT STOP: SUPERVISED LEARNING.', at(last) + 0.7],
        ],
  );
}
afoot((t) =>
  SCHOOLRUN.on.flatMap((k) => {
    const { home } = SCHOOLRUN,
      a = t - k.sets,
      s = (home ? k.takes - a : a) * TROT,
      step = SCHOOLRUN.nearDoor ? 0.6 : 0,
      up = a < 0 ? -a / step : (a - k.takes) / step;
    if (!home && a < 0 && a > -0.5) return [comesOutOf(k.door)];
    if (home ? a < -step || a > k.takes : a < 0 || a > k.takes + step) return []; // The last part of the path is the step of the bus.
    return [
      {
        ...strides(k.way, s, home),
        moving: true,
        walked: a * TROT,
        who: k.o,
        door: k.door,
        name: 'pupil' + k.i,
        hop: up > 0 ? up * 7 : (a * 5) & 1,
      },
    ];
  }),
);
gag('schoolbus', {
  colour: 'gold',
  title: 'SUPERVISED LEARNING',
  about: 'The school bus stops for the neighborhood kids.',
  kinds: {
    there: ['ALL ABOARD', 'By day it picks them up.', 'TRY THE SCHOOL BUS BY DAY.'],
    home: ['END OF EPOCH', 'After dark it brings them home.', 'TRY THE SCHOOL BUS AFTER DARK.'],
  },
  kind: () => (SCHOOLRUN.home ? 'home' : 'there'),
  hello: 'STOP REQUESTED!',
  where: ['road'],
  comes: SCHOOLBUS,
  hint: 'HERE COMES THE SCHOOL BUS!',
  hinted: { passing: true },
  on: BUSSTOP,
  during: ['HI! HI! HI!', 'HI KORY!', 'WE LEARNED LONG DIVISION!'],
  always: ({ cx, z }) => hearts(cx, z.y0),
  start: busStop,
});
clicks({
  pupil: lines(
    'I TRADED MY LUNCH FOR A LIZARD.',
    'THE BUS SMELLS LIKE A SECRET.',
    'MY HOMEWORK HALLUCINATED.',
  ),
});
occupies(() => SCHOOLRUN.on.map((k) => k.door), BUSSTOP);
