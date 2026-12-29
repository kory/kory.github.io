/* ---------- the old cheat code, and everybody dances ---------- */
let party = -99; function confetti(t) {
  if (t - party < 14 && t - party > 0) for (let i = 0; i < 70; i++) { const y = (cell(i, 123) * H + (t - party) * (26 + cell(i, 124) * 30)) % H; put(cell(i, 125) * W + Math.sin(t * 3 + i) * 5, y, folk([K.PINK, K.GOLD, K.TEAL, K.PLUM][i & 3], 6)); put(cell(i, 125) * W + Math.sin(t * 3 + i) * 5 + 1, y, folk([K.PINK, K.GOLD, K.TEAL, K.PLUM][i & 3], 4)); }   // confetti
}
// up, up, down, down, left, right, left, right, B, A; or five quick clicks on the name
const celebrate = () => { party = clock; hold(14); for (const [who, wait] of WISHERS) say('PARTY MODE!', who, wait); }, CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'; let typed = [], taps = [];
addEventListener('keydown', e => { typed = [...typed, e.key.length > 1 ? e.key : e.key.toLowerCase()].slice(-10); if (typed.join(' ') === CODE) celebrate(); });
document.querySelector('h1')?.addEventListener('click', e => { taps = [...taps, e.timeStamp].slice(-5); if (taps.length > 4 && taps[4] - taps[0] < 2500) { taps = []; celebrate(); } });
onto('light', confetti, -1);
