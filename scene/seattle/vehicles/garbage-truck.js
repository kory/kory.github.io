/* ---------- the garbage truck stops after a click, and two bins are emptied. There are two versions: an old one that is loaded by hand (garbage-rear.js) and a new one with an arm (garbage-side.js). Either may appear ---------- */
// again: when it has to press once more, because somebody threw something in.
const DUMP = act(12, { again: Infinity }),
  LITTER = [
    [K.SNOW, 7],
    [K.SNOW, 6],
    [K.GREY, 5],
    [K.TEAL, 6],
    [K.PINK, 6],
    [K.GOLD, 6],
  ],
  WHICH = { trip: NaN, model: null };
// The version of this trip. body: its length. room: the space it needs in front of the white van. code: how somebody throws in their old code (gags/rewrite.js): when they arrive, where they stand, how far behind the nose and how high it goes in, and the throw.
const dumpster = () => {
  if (!WHICH.model || (ONROAD.c === HAULER && WHICH.trip !== ONROAD.trip))
    Object.assign(WHICH, {
      trip: ONROAD.trip,
      model: Math.random() < 0.5 ? REARLOADER : SIDELOADER,
    });
  return WHICH.model;
};
const HAULER = {
  wait: 14,
  speed: 64,
  long: 150,
  get body() {
    return dumpster().body;
  },
  draw(...how) {
    dumpster().draw(...how);
  },
};
drives(HAULER);
const RUBBISH = [
  'GARBAGE COLLECTION DAY! BRING OUT YOUR CODE!',
  'YOU WROTE THIS BY HAND? AWW. IN IT GOES.',
  'SIX MONTHS OF YOUR WORK? CLAUDE REDID IT AT LUNCH.',
  'DO NOT CRY. CLAUDE KEPT ONE OF YOUR COMMENTS.',
  'GARBAGE IN, CLAUDE OUT.',
  "ONE MAN'S TRASH IS CLAUDE'S CONTEXT WINDOW.",
  'YOUR CLEVER ONE-LINER? CLAUDE CALLED IT "A GOOD START".',
  'I USED TO COME WEEKLY. NOW I COME EVERY COMMIT.',
  'CAREFUL, THAT BAG IS YOUR ENTIRE 2023.',
  "CLAUDE SAYS YOU'RE ABSOLUTELY RIGHT. THEN IT CALLED ME.",
  'RELAX. NEXT WEEK I HAUL AWAY WHAT CLAUDE WROTE.',
];
// It drives on to the gap in front of the white van, where it is clearly visible. rewrite: somebody brings more to throw away (gags/rewrite.js).
function cleanUp(rewrite) {
  const park = parkAt(
    DUMP,
    ONROAD.turned
      ? clamp(95, inView(66), inView(W - 136))
      : beforeVan(dumpster().room, inView(W - 190 + 178 - dumpster().room)),
  );
  if (!park) return false;
  const { wait } = park,
    far = wait > 2;
  Object.assign(DUMP, { called: clock, stay: dumpster().stay, again: Infinity });
  if (far) say('LOOKING FOR PARKING. THIS IS SEATTLE.', 'garbage');
  if (rewrite) oldCode(park.at);
  else takeTurns('garbage', RUBBISH, far ? wait + 1.1 : 0.5);
}
gag('garbage', {
  colour: 'green',
  title: 'CLAUDE REWROTE IT',
  about:
    'Somebody runs after the garbage truck to throw out their old code. Claude has rewritten it.',
  clue: `${TAP} THE GARBAGE TRUCK A FEW TIMES. SOMEBODY HAS OLD CODE.`,
  kind: () => (REWRITE.at > DUMP.called ? '' : null),
  hello: 'BACKING UP! BEEP. BEEP.',
  where: ['road'],
  hint: 'GOT ANY OLD CODE TO DUMP?',
  hinted: { passing: true },
  on: DUMP,
  during: ({ n }) =>
    clock < DUMP.at ? say('STILL LOOKING FOR PARKING.', n) : takeTurns(n, RUBBISH),
  start: () => cleanUp(Math.random() < 0.3),
});
