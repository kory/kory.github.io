/* ---------- houses with front doors: doors open, somebody answers, and people go in and out ---------- */
const DOORS = [];
const HOMES = [
    { top: K.TEAL, leg: K.DENIM, skin: K.SKINB, hair: K.INK },
    { top: K.RED, leg: K.CREAM, skin: K.SKINA, hair: K.GREY, bun: 1, apron: 1 },
    { top: K.GOLD, leg: K.DENIM, skin: K.SKINC, hair: K.INK },
    { top: K.PLUM, leg: K.INK, skin: K.SKINA, hair: K.BROWN, long: 1 },
    { top: K.MOSS, leg: K.TAN, skin: K.SKINA, hair: K.GREY },
  ],
  VISIT = 8,
  ANSWERS = {};
// For the people who live there: the door opens without anybody answering.
// Call it as often as you like. The door stays open a little longer each time. People in afoot only need the field door.
const openUp = (i) => {
  const d = DOORS[i],
    a = clock - d.at;
  if (a > VISIT) {
    d.at = clock;
    d.family = true;
  } else if (d.family && a > VISIT / 2)
    d.at = clock - (a < VISIT - 0.5 ? VISIT / 2 : (0.4 * (VISIT - a)) / 0.5); // A door that is closing opens again from its current position.
};
// Somebody comes out to look after `wait` seconds, unless that is already planned.
const comesOut = (i, wait) => {
  const d = DOORS[i];
  if (clock < d.at) return;
  d.at = clock + wait;
  d.family = false;
  d.visits++;
};
// The position of somebody who comes out of the door, in the rows of our side (walkable.row).
const doorstep = (i, aside = 0, out = 0) => [
  DOORS[i].x + 4 + aside,
  SCENE.walkable.row(DOORS[i].foot + oy) + out,
];
const ajarBy = (d) => {
  const a = clock - d.at;
  return a < 0 || a > VISIT ? 0 : during(a, VISIT, 0.4, 0.5);
};
// q: 0 in the doorway, 1 out of sight inside. side: the direction in which they turn.
const throughDoor = (i, p, q, side, L) => {
  const d = DOORS[i],
    X = d.x - L,
    foot = d.foot + oy;
  within(X + Math.round(8 * (1 - ajarBy(d) * 0.75)), X + 8, () =>
    cast(p, X + 4 + side * q * 10, foot, side),
  );
};
const PORCHLIGHT = fixture({ light: [52, 0.34] }),
  HALLWAY = fixture({ light: [30, 0.9] });
// Lamplight in the open part. The rest is the door with a dark edge and two small panels.
const DOORWAY = brush(
  `int gone = int(K.x); solid(AT.x >= gone ? K.y > .5 ? tone(0.) : ink(${dye(
    LAMP,
  )} + clamp(int(floor(5.4 - float(AT.y) * .12 + bay(AT.x, AT.y) + .5)), 0, 7)) : tone(AT.x == gone - 1 ? 2. : AT.y < 5 && AT.x > 0 ? 6. : 4.), 0);`,
);
// If a dialogue has a line for 'door1', somebody stands in that door to say it. They come in time and stay until they have finished. Gags don't have to arrange this.
const SAME = 40; // After this many seconds, a different person may answer.
function speaksAt(i, t) {
  const d = DOORS[i],
    b = sayings.find(
      (b) =>
        b.scripted && b.text && b.name === 'door' + i && t > b.t0 - 1.1 && t < b.t0 + b.life * 0.8,
    );
  if (!b || d.gone || d.empty?.() || (t < d.at && d.at <= b.t0)) return;
  const a = t - d.at;
  if (a < 0 || a > VISIT || d.family) {
    d.at = t - 0.4 * ajarBy(d);
    d.family = false;
    if (!(t - d.spoke < SAME)) d.visits++;
  } else if (a > VISIT / 2 && a < VISIT - 1.5) d.at = t - VISIT / 2; // If they are already going inside, they come out again.
  d.spoke = t;
}
function doors(t, L) {
  DOORS.forEach((d, i) => {
    speaksAt(i, t);
    const X = d.x - L,
      a = t - d.at;
    if (d.gone || !onScreen(X, 20)) return; // gone: the whole house is missing.
    zone('door' + i, X - 2, d.y + oy - 2, X + 10, d.foot + oy + 1);
    PORCHLIGHT.shine(X + 4, d.foot - 14 + oy, d.foot + 6 + oy);
    if (a < 0 || a > VISIT) return;
    const open = during(a, VISIT, 0.4, 0.5),
      gone = Math.round(8 * (1 - open * 0.75));
    groundedAt(d.foot + oy, () =>
      DOORWAY(X, d.y + oy, 8, d.foot - d.y, {
        row: LUT,
        c: d.m,
        k: [gone, HALLWAY.on < 0.5 ? 1 : 0, 0, 0],
      }),
    ); // The door stands on its own step, behind whoever is in front of it.
    HALLWAY.shine(X + 4, d.foot - 6 + oy, d.foot + 1 + oy, { much: open }); // The light falls on the step.
    const out = during(a, VISIT - 0.5, 0.95, 1, 0.35);
    if (a < 0.3 || a > VISIT - 0.4 || d.family) return;
    const walk = out > 0.02 && out < 0.98,
      who = (i + d.visits) % HOMES.length,
      f = Math.floor(a * (walk ? 7 : 8)) & 3,
      k = who + (walk ? 'w' : 's') + f;
    cast(
      once(ANSWERS, k, () => resident(HOMES[who], f, walk || out < 0.5)),
      X + 4,
      d.foot - 1 + oy + out * (visited(i) ? 1 : 7),
      1,
    );
  });
}
// A door can have a function empty(), which says whether everybody is out. Then nobody answers, and noAnswer(silent) decides what happens. Returns true if somebody comes.
const answer = (i, silent) => {
  const d = DOORS[i];
  if (d.empty?.()) {
    d.noAnswer?.(silent);
    return false;
  }
  if (clock - d.at > VISIT || d.family) {
    // If the door is open because somebody has just used it, another person still answers.
    d.at = clock - 0.4 * ajarBy(d);
    d.family = false;
    d.visits++;
    if (!silent) say(nextLine(SCENE.greetings, 'door'), 'door' + i, 1.4);
  }
  return true;
};
// The visible doors where somebody is home, nobody is visiting and no gag is running, in random order.
// A gag at a house announces it with occupies(() => door). The function can also return nothing or a list. While the gag is on, nobody knocks there, visitors leave (passers.js), and no other gag can start on that ground (stage.js).
const OCCUPIED = [],
  // on: the house only counts while this is on (isOn, stage.js).
  occupies = (doors, on) => {
    OCCUPIED.push({ doors: on ? () => (isOn(on) ? doors() : null) : doors, file: FILE });
  },
  occupied = (i) => DOORS[i].gone || OCCUPIED.some(({ doors }) => takenDoors(doors).includes(i)),
  takenDoors = (doors) => [doors()].flat().filter((i) => DOORS[i]),
  // The ground that belongs to a house, as a zone. It reaches halfway to the next door on either side.
  plotOf = (i) => {
    const { x } = DOORS[i],
      [a, far, b, near] = boxOfZone(SCENE.homes),
      left = x - Math.max(...DOORS.map((d) => d.x).filter((u) => u < x)), // The distance to the next door, or Infinity.
      right = Math.min(...DOORS.map((d) => d.x).filter((u) => u > x)) - x; // Without a neighbour on one side, the ground is as wide there as on the other side.
    return [
      Math.max(a, x - (left < Infinity ? left / 2 : right / 2)),
      far,
      Math.min(b, x + (right < Infinity ? right / 2 : left / 2)),
      near,
    ];
  },
  // Whether a gag can use the house: nobody is visiting, and no other gag is on its ground.
  freeHouse = (i) => !visited(i) && !engaged([plotOf(i)]);
// These doors, the nearest one first. By default, all houses that exist at the moment.
const doorsBy = (x, among = DOORS.map((_, i) => i).filter((i) => !DOORS[i].gone)) =>
  [...among].sort((a, b) => Math.abs(DOORS[a].x - x) - Math.abs(DOORS[b].x - x));
const doorsInView = (room = 8) =>
  shuffled(
    DOORS.map((_, i) => i).filter(
      (i) => onScreen(DOORS[i].x - lookingAt().M, -room) && !DOORS[i].empty?.() && freeHouse(i),
    ),
  );
