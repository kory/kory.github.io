/* ---------- houses with front doors: they open, somebody answers, people go in and out ---------- */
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
// the family goes in and out by itself: the door opens, and nobody comes to see who is there
// Say it as often as you like: it stays open for as long as somebody says so, and a while longer. Whoever is on foot only has to say which door is theirs (door, afoot.js)
const openUp = (i) => {
  const d = DOORS[i], a = clock - d.at;
  if (a > VISIT) {
    d.at = clock;
    d.family = true;
  } else if (d.family && a > VISIT / 2) d.at = clock - (a < VISIT - .5 ? VISIT / 2 : .4 * (VISIT - a) / .5); // if it is just closing, it opens again from there
};
// somebody comes out to have a look, wait seconds from now: unless that is planned already
const comesOut = (i, wait) => {
  const d = DOORS[i];
  if (clock < d.at) return;
  d.at = clock + wait;
  d.family = false;
  d.visits++;
};
// where somebody stands who comes out of it, in rows as on our side (walkable.row)
const doorstep = (i, aside = 0, out = 0) => [DOORS[i].x + 4 + aside, SCENE.walkable.row(DOORS[i].foot + oy) + out];
const ajarBy = (d) => {
  const a = clock - d.at;
  return a < 0 || a > VISIT ? 0 : during(a, VISIT, .4, .5);
};
// q: 0 in the doorway, 1 out of sight round the corner. side: which way they turn once inside
const throughDoor = (i, p, q, side, L) => {
  const d = DOORS[i], X = d.x - L, foot = d.foot + oy;
  within(X + Math.round(8 * (1 - ajarBy(d) * .75)), X + 8, () => cast(p, X + 4 + side * q * 10, foot, side));
};
const PORCHLIGHT = fixture({ light: [52, .34] }), HALLWAY = fixture({ light: [30, .9] });
// lamplight as far as it is open; the rest is the door, with a dark edge and two little panels
const DOORWAY = brush(
  `int gone = int(K.x); solid(AT.x >= gone ? K.y > .5 ? tone(0.) : ink(${
    dye(LAMP)
  } + clamp(int(floor(5.4 - float(AT.y) * .12 + bay(AT.x, AT.y) + .5)), 0, 7)) : tone(AT.x == gone - 1 ? 2. : AT.y < 5 && AT.x > 0 ? 6. : 4.), 0);`,
);
// whoever has a line in a scene and is called after a door stands there to say it: they come in time, and stay until they have said it. No gag has to see to that
const SAME = 40; // after so many seconds somebody else may come to it
function speaksAt(i, t) {
  const d = DOORS[i],
    b = sayings.find((b) => b.scripted && b.text && b.name === 'door' + i && t > b.t0 - 1.1 && t < b.t0 + b.life * .8);
  if (!b || d.gone || d.empty?.() || t < d.at && d.at <= b.t0) return;
  const a = t - d.at;
  if (a < 0 || a > VISIT || d.family) {
    d.at = t - .4 * ajarBy(d);
    d.family = false;
    if (!(t - d.spoke < SAME)) d.visits++;
  } else if (a > VISIT / 2 && a < VISIT - 1.5) d.at = t - VISIT / 2; // (if they are on their way in already, they come out again)
  d.spoke = t;
}
function doors(t, L) {
  DOORS.forEach((d, i) => {
    speaksAt(i, t);
    const X = d.x - L, a = t - d.at;
    if (d.gone || !onScreen(X, 20)) return; // gone: the whole house is
    zone('door' + i, X - 2, d.y + oy - 2, X + 10, d.foot + oy + 1);
    PORCHLIGHT.shine(X + 4, d.foot - 14 + oy, d.foot + 6 + oy);
    if (a < 0 || a > VISIT) return;
    const open = during(a, VISIT, .4, .5), gone = Math.round(8 * (1 - open * .75));
    groundedAt(
      d.foot + oy,
      () => DOORWAY(X, d.y + oy, 8, d.foot - d.y, { row: LUT, c: d.m, k: [gone, HALLWAY.on < .5 ? 1 : 0, 0, 0] }),
    ); // it stands on its own doorstep, behind whoever is at the door
    HALLWAY.shine(X + 4, d.foot - 6 + oy, d.foot + 1 + oy, { much: open }); // it falls on the step
    const out = during(a, VISIT - .5, .95, 1, .35);
    if (a < .3 || a > VISIT - .4 || d.family) return;
    const walk = out > .02 && out < .98,
      who = (i + d.visits) % HOMES.length,
      f = Math.floor(a * (walk ? 7 : 8)) & 3,
      k = who + (walk ? 'w' : 's') + f;
    cast(
      once(ANSWERS, k, () => resident(HOMES[who], f, walk || out < .5)),
      X + 4,
      d.foot - 1 + oy + out * (visited(i) ? 1 : 7),
      1,
    );
  });
}
// a door may have an empty(): is everybody out? Then nobody comes, however long one knocks, and noAnswer(silent) says what happens instead. True if somebody does come
const answer = (i, silent) => {
  const d = DOORS[i];
  if (d.empty?.()) {
    d.noAnswer?.(silent);
    return false;
  }
  if (clock - d.at > VISIT || d.family) { // if it is open because one of them has just gone through, somebody comes to it all the same
    d.at = clock - .4 * ajarBy(d);
    d.family = false;
    d.visits++;
    if (!silent) say(nextLine(SCENE.greetings, 'door'), 'door' + i, 1.4);
  }
  return true;
};
// the doors that can be seen just now, where somebody is home, nobody is calling and no other gag is on, in any order
// a gag that plays at a house says which one: occupies(() => door). Nothing, or a list, will do as well. As long as it is on, nobody who is out for a walk goes calling there, and whoever is there already says goodbye (passers.js). And its ground is taken: no other gag begins there (stage.js)
const OCCUPIED = [],
  // on: only as long as that is on (isOn, stage.js)
  occupies = (doors, on) => {
    OCCUPIED.push({ doors: on ? () => isOn(on) ? doors() : null : doors, file: FILE });
  },
  occupied = (i) => DOORS[i].gone || OCCUPIED.some(({ doors }) => takenDoors(doors).includes(i)),
  takenDoors = (doors) => [doors()].flat().filter((i) => DOORS[i]),
  // the ground that belongs to a house, as a zone: halfway to the next door on either side
  plotOf = (i) => {
    const { x } = DOORS[i],
      [a, far, b, near] = boxOfZone(SCENE.homes),
      left = x - Math.max(...DOORS.map((d) => d.x).filter((u) => u < x)), // how far away the next one is, or Infinity
      right = Math.min(...DOORS.map((d) => d.x).filter((u) => u > x)) - x; // nobody on one side? Then it is as wide there as on the other
    return [
      Math.max(a, x - (left < Infinity ? left / 2 : right / 2)),
      far,
      Math.min(b, x + (right < Infinity ? right / 2 : left / 2)),
      near,
    ];
  },
  // is that house free for a gag? Nobody is calling there, and no other gag is on its ground
  freeHouse = (i) => !visited(i) && !engaged([plotOf(i)]);
// these doors, the nearest one first. Otherwise every house that is there just now
const doorsBy = (x, among = DOORS.map((_, i) => i).filter((i) => !DOORS[i].gone)) =>
  [...among].sort((a, b) => Math.abs(DOORS[a].x - x) - Math.abs(DOORS[b].x - x));
const doorsInView = (room = 8) =>
  shuffled(
    DOORS.map((_, i) => i).filter((i) => onScreen(DOORS[i].x - lookingAt().M, -room) && !DOORS[i].empty?.() && freeHouse(i)),
  );
