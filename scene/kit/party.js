/* ---------- the party: after an old cheat code, everybody dances ---------- */
function confetti(t) {
  if (t - party < 14 && t - party > 0)
    for (let i = 0; i < 70; i++) {
      const y = (cell(i, 123) * H + (t - party) * (26 + cell(i, 124) * 30)) % H;
      const x = onGlass(cell(i, 125) * W + Math.sin(t * 3 + i) * 5),
        m = [K.PINK, K.GOLD, K.TEAL, K.PLUM][i & 3];
      put(x, y, ink(m, 6));
      put(x + 1, y, ink(m, 4));
    } // Confetti.
}
// Up, up, down, down, left, right, left, right, B, A, or five quick clicks on the name.
const CHEERS = []; // [who shouts, after how many seconds].
const celebrate = () => {
    party = clock;
    hold(14);
    for (const [who, wait] of CHEERS) opening(() => say('PARTY MODE!', who, wait));
  },
  CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
let typed = [],
  taps = [];
addEventListener('keydown', (e) => {
  typed = [...typed, e.key.length > 1 ? e.key : e.key.toLowerCase()].slice(-10);
  if (typed.join(' ') === CODE) celebrate();
});
document.querySelector('h1')?.addEventListener('click', (e) => {
  taps = [...taps, e.timeStamp].slice(-5);
  if (taps.length > 4 && taps[4] - taps[0] < 2500) {
    taps = [];
    celebrate();
  }
});
onto('light', confetti, -1);
sighting('party', {
  bonus: true,
  title: 'UP UP DOWN DOWN',
  about:
    'Confetti, and everybody dances. It takes the old Konami cheat code, or five quick clicks on the name.',
  clue: 'AN OLD CHEAT CODE STILL WORKS HERE. SO DOES THE NAME, 5 TIMES, FAST.',
  on: partyOn,
});
