/* ---------- the geese discuss who should lead. About a hundred more arrive, and together they form something in the sky ---------- */
const MEETING = act(20, { off: 14.6, lap: -1, spots: null, from: [] }),
  lapOf = (t) => Math.floor((t + 9.5) / 64),
  meeting = (t) => playing(MEETING, t) || MEETING.lap === lapOf(t); // Afterwards they are gone for the rest of this round.
const farGoose = sheet(14, 12, 6, 6, (p, f) => {
  p.line(-5, 0, 4, 0, K.INK, 2);
  p.line(-2, 1, 3, 1, K.PLUM, 2);
  const up = [-3, -2, 1, 2, 1, -2][f];
  p.line(0, 0, 2, up, K.PLUM, 2);
  p.line(1, 0, 3, up, K.PLUM, 3);
}); // They are further away, so that a word fits into the sky.
function convene(t, L) {
  if (!playing(MEETING, t)) return;
  const a = t - MEETING.at,
    big = W > H,
    wide = big ? 12 : 10,
    tall = big ? 5 : 4.5,
    X = onGlass(big ? W * 0.46 : 76),
    Y = Math.max(big ? 24 : 92, HORIZON + oy - (big ? 106 : 116)),
    gone = Math.max(0, a - MEETING.off),
    leave = gone * gone * 26 + gone * 14;
  MEETING.spots ||= (() => {
    const out = [];
    letters('HONK', 0, 0, (x, y) => {
      for (const half of [0, 1])
        for (const side of [0, 0.5]) out.push([x + side - 0.25, y * 2 + half]);
    });
    return out;
  })();
  MEETING.from.forEach(([x0, y0], i) => {
    const k = smooth(4, 7, a),
      row = Math.ceil(i / 2),
      sd = i & 1 ? 1 : -1;
    aGoose(
      i,
      lerp(x0 - Math.min(a, 6) * 7, X - 46 + row * 15, k) - leave,
      lerp(y0 + Math.sin(a * 2 + i) * 2, Y + tall * 4.5 + row * 9 * sd, k) - gone * gone * i * 0.6,
      t,
    );
  }); // The first five fly in front.
  MEETING.spots.forEach(([u, v], i) => {
    const late = 4.4 + cell(i, 431) * 2.6,
      k = smooth(late, late + 2.2, a);
    if (a < late) return;
    const x0 = cell(i, 432) < 0.7 ? W + 20 + cell(i, 433) * 60 : -30 - cell(i, 433) * 50,
      y0 = cell(i, 434) * (HORIZON + oy) * 0.8;
    cast(
      farGoose(((t * 9 + (u + v) * 0.7) | 0) % 6),
      lerp(x0, X + u * wide, k) - leave * (0.8 + cell(i, 435) * 0.5),
      Math.round(
        lerp(y0, Y + v * tall, k) +
          Math.sin(t * 1.1 + u * 0.5) * 0.8 -
          gone * gone * cell(i, 436) * 3,
      ),
      1,
    );
  });
}
onto('air', convene, -1);
gag('goose', {
  ends() {
    const a = clock - MEETING.at;
    if (a < MEETING.off) {
      MEETING.off = a;
      MEETING.stay = a + 5.4;
    }
  }, // They fly away from wherever they are.
  colour: 'brown',
  title: 'CONSENSUS PROTOCOL',
  about: 'The geese stop to discuss who is leading, and a hundred more turn up for the meeting.',
  dry: true,
  where: ['sky'],
  hint: 'THOSE GEESE LOOK LOST.',
  hinted: { passing: true },
  clicks: 3,
  on: MEETING,
  during: 'HONK!',
  busy: 'HONK!',
  before: ['HONK!', 'HONK. WE ARE RECALCULATING.'],
  start() {
    const { L } = lookingAt();
    MEETING.at = clock;
    MEETING.off = 14.6;
    MEETING.stay = 20;
    MEETING.lap = lapOf(clock);
    MEETING.from = [0, 1, 2, 3, 4].map((i) => gooseAt(i, clock, L));
    play([
      ['goose0', 'WHO IS LEADING?', 0.3],
      ['goose3', 'I THOUGHT YOU WERE.', 2.3],
      ['kory', 'DECENTRALIZED TRAINING. NOBODY IS IN CHARGE.', 5],
      ['goose2', 'WE HAVE REACHED CONSENSUS.', 8],
      ['picnic', 'PROFOUND.', 11.2],
      ['goose1', 'MEETING ADJOURNED.', 13],
    ]);
  },
});
