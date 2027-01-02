/* ---------- the line for the ferry fills the whole street. One car tries to cut in, and the police notice ---------- */
const LINEUP = stops(31),
  GAP = 77,
  CUTTER = portrait(58, 30, (p) => mini(p, 56, DAFF, true)),
  INLINE = someCars(7),
  lineLong = () => INLINE.reduce((n, art) => n + art.w - 4, GAP),
  SIREN_ON = 13.6,
  TOWED = 23.6;
function ferryLine(x, y, bump, L) {
  // x is the position of the gap: one car ahead of it, and the others behind.
  const a = clock - LINEUP.at;
  let back = GAP;
  INLINE.forEach((art, i) => {
    const X = i ? x + back : x + 2 - art.w;
    if (i) back += art.w - 4;
    onTheRoad('inline' + i, art, X, y, bump, L);
  });
  if (LINE.scene !== 'police') {
    stuckAt0(x + 3, y, a, bump, L);
    return;
  }
  // The car drives past everybody on the outside and squeezes in. Then the police come, and it is towed away.
  if (a < 3.4 || a > TOWED + 5) return;
  const come = settle(clamp((a - 3.4) / 3)),
    far = Math.max(60, W + 40 - x),
    away = clamp((a - TOWED) / 4) ** 1.7 * (x + 190),
    X = x + 3 + far * (1 - come) - away,
    Y = y + Math.round(7 * Math.max(smooth(0, 0.16, 1 - come), smooth(0, 24, away)));
  onTheRoad('cutter', CUTTER, X, Y, 0, L);
  if (a > SIREN_ON) {
    const near = settle(clamp((a - SIREN_ON) / 3)),
      C = x - 88 + (W + 130 - x) * (1 - near) - away;
    if (away) streak(C + 78, Y - 6, X + 1, Y - 6, ink(DARK, 2));
    if (C < W + 20)
      patrolCar(
        Math.round(C),
        y + 8,
        (clock * 9) & 1 && (near < 1 || away) ? 1 : 0,
        L,
        0,
        Math.round(during(a - SIREN_ON - 3, TOWED - SIREN_ON - 3, 0.7) * 4),
      );
  }
}
function comesThrough() {
  // The gap is beside the white van, if that is visible.
  say('BEEP BEEP! FERRY LINE, COMING THROUGH!', 'inline0');
  for (const wait of [0, 0.8, 1.6])
    sparkle(
      ONROAD.x - 36 - wait * 62,
      SCENE.road.y + oy - 24,
      14,
      [12, 26],
      [0.7, 1.2],
      undefined,
      wait,
    ); // The visitor should look here and not at the boat.
  const van = VAN.x - lookingAt().M,
    wait = pullUp(LINEUP, van > GAP && van < W ? VAN.x - GAP : inView(W * 0.2));
  if (wait === null) return;
  LINEUP.stay = 31;
  (LINE.scene === 'police' ? uproar : tooSlow)(wait);
}
const LINE = {
  oneWay: true,
  wait: 17,
  speed: 62,
  lead: GAP,
  long: lineLong(),
  draw: ferryLine,
  art: INLINE[INLINE.length - 1],
};
// Two versions take turns, and the first one is random: either somebody cuts the line, or somebody in the line owns a time machine.
const SCENES = shuffled(['police', 'delorean']);
const REMARKS = [
  'TOOOT!',
  'STANDING ROOM ONLY.',
  'NEXT SAILING: EVENTUALLY.',
  'WE ARE ON TIME. BY FERRY STANDARDS.',
  'PLEASE RETURN TO YOUR CAR. NO, THE OTHER DECK.',
  'WHOEVER IS SETTING OFF THAT CAR ALARM: WE ALL HATE YOU.',
  'ONE BOAT IS IN THE SHOP. SO IS THE OTHER ONE.',
  'THE GALLEY IS OUT OF EVERYTHING BUT CLAM CHOWDER.',
  'THE JIGSAW PUZZLE IS MISSING ONE PIECE. IT HAS BEEN SINCE 1998.',
  'DO NOT FEED THE GULLS. THEY HAVE A UNION.',
  'VASHON WANTS A BRIDGE? VASHON DOES NOT WANT A BRIDGE.',
  'BIG WAVE FOR THE TOURISTS ON THE TOP DECK!',
];
function stuckAt0(x, y, a, bump, L) {
  // It revs, moves forward, and bumps into the car in front.
  const rev = during(a - 7.4, 3.2, 0.5, 0.3),
    creep = Math.round(4 * (smooth(8, 10.4, a) - smooth(11, 12.4, a))),
    X = x - creep;
  zone('stuckcar', X, y - 23, X + 66, y);
  inBeat(X, () => {
    groundedAt(y, () => drawCar(X + 33, y + (rev && (clock * 20) & 1 ? 1 : bump), WAITING));
    tailLights(X, y, [65, -10]);
    headlamps(X, y);
  });
  if (rev) {
    stream(clock, 10, 1.8, (q, i) =>
      puff(
        X + 58 + q * 24,
        y - 2 - q * 9 * cell(i, 413),
        2 + q * 5,
        1 + q * 4,
        ink(K.SNOW, 5),
        7 * (1 - q) * rev,
      ),
    );
    sparks(clock, X + 34, y - 10, 39, 13, rev * 0.5);
    light(X + 34, y - 9, 70, FLUX, rev * 0.8, y + 2);
  }
}
const tooSlow = (wait) =>
  play(
    [
      ['inline1', 'WE LEFT AT 5 AM.', 1.4],
      ['stuckcar', 'I ONLY NEED TO HIT 88 MPH.', 3.4],
      ['inline1', 'WE ARE DOING ZERO.', 5.8],
      ['stuckcar', '1 MPH... 2 MPH...', 8],
      ['inline0', 'HEY! WATCH THE PAINT!', 10.6],
      ['stuckcar', '86 TO GO.', 13],
      ['inline1', 'WHAT IS THE HURRY?', 15],
      ['stuckcar', 'I AM LATE FOR YESTERDAY.', 17.2],
      ['ferry', 'SORRY, WE ARE FULL. NEXT BOAT IN 90 MINUTES.', 20],
      ['stuckcar', 'I HAVE A TIME MACHINE AND I AM WAITING FOR A BOAT.', 23],
      ['inline1', 'I LOVE LIVING HERE.', 27.6],
    ],
    wait,
  );
const uproar = (wait) => {
  play(
    [
      ['inline1', 'WE LEFT AT 5 AM.', 1.6],
      ['inline1', 'HEY!!!', 5.6],
      ['inline0', 'HOOOONK!', 6.3],
      ['inline2', 'THERE IS A LINE!', 6.9],
      ['inline4', 'HONK! HONK!', 7.5],
      ['cutter', 'MY MODEL FOUND A SHORTCUT.', 8.8],
      ['inline1', 'I HAVE SEEN CRIMES. NEVER ONE LIKE THIS.', 10.6],
      ['kory', 'SOMEBODY CALL THE POLICE!', 12.4],
      ['police', 'WEE-OO! WEE-OO!', SIREN_ON + 0.9],
      ['police', 'CUTTING THE FERRY LINE? THAT IS 10 TO LIFE.', SIREN_ON + 3.4],
      ['cutter', 'BUT MY MODEL SAID IT WAS FINE!', SIREN_ON + 6],
      ['police', 'TELL IT TO THE JUDGE.', SIREN_ON + 8.2],
      ['inline1', 'JUSTICE.', TOWED + 1.4],
      ['ferry', 'SORRY, WE ARE FULL. NEXT BOAT IN 90 MINUTES.', TOWED + 3.2],
      ['inline1', 'I LOVE LIVING HERE.', TOWED + 6],
    ],
    wait,
  );
};
const toot = (words, e) => toots(words, (z) => middle(z) + 3, 1, [-4, 9], 7)(e);
const remarks = (e) =>
  toot(playing(KRAKEN) ? 'WE SAW NOTHING. FULL SPEED AHEAD.' : nextLine(REMARKS, e.n), e);
gag('ferry', {
  colour: 'teal',
  title: 'THE FERRY LINE',
  about: 'The whole street is full of cars waiting for the ferry.',
  clue: `${TAP} THE FERRY. THEN LOOK AT THE STREET.`,
  kinds: {
    police: ['NO CUTTING', 'Somebody cuts the line, and the police take them away.'],
    delorean: [
      'A SHORTCUT',
      'A DeLorean is stuck in the line. It cannot get up to 88 miles per hour.',
    ],
  },
  kind: () => LINE.scene,
  where: ['road'], // The cars are sent for.
  clicks: 3,
  before: [remarks],
  on: LINE,
  during: remarks,
  busy: remarks,
  start(e) {
    INLINE.splice(0, 7, ...someCars(7));
    LINE.long = lineLong();
    LINE.art = INLINE[INLINE.length - 1];
    LINE.scene = SCENES[(LINE.round = ((LINE.round ?? -1) + 1) & 1)];
    summon(LINE, comesThrough);
    toot('ALL CARS: LINE UP ON THE STREET!', e);
    const who = somebody();
    if (who) say('UH OH. LOOK AT THE STREET. FERRY LINE!', who, 2);
  },
});
clicks({
  stuckcar: lines(
    'THE ONE IN THE DRIVEWAY? ME, NEXT TUESDAY.',
    'ROADS. THIS IS WHY WE DO NOT NEED THEM.',
  ),
  cutter: lines('EXCUSE ME. VERY IMPORTANT BATCH JOB.', 'IT IS CALLED PRIORITY QUEUEING.'),
  inline: lines(
    'HONK!',
    'FIRST IN, FIRST OUT!',
    'WE HAVE SNACKS FOR THREE DAYS.',
    'I HAVE NOT MOVED SINCE FREMONT.',
  ),
});
