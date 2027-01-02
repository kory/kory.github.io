/* ---------- a rubber duck in the birdbath that listens to programmers ---------- */
const DUCK = drawing(12, 12, 5, 9, (p) => {
  p.ell(0, -1.6, 3.8, 2.3, K.GOLD, 6);
  p.put(-4, -3, K.GOLD, 6);
  p.ell(1.6, -5, 2.2, 2.1, K.GOLD, 6.6);
  p.box(4, -5, 6, -4, K.RED, 6);
  p.put(2, -6, K.INK, 0);
});
function duck(t, L) {
  const X = 414 + Math.sin(t * 0.7) * 1.4 - L,
    Y = 387 + oy + (Math.sin(t * 1.9) > 0.5 ? 1 : 0);
  if (!onScreen(X, 8)) return;
  named('duck', () => cast(DUCK, X, Y, 1));
}
onto('hands', duck, 1);
hintAt('duck', 1, 'STUCK ON A BUG? ASK THE DUCK.');
clicks({
  duck: lines(
    'HAVE YOU TRIED EXPLAINING IT TO ME?',
    'QUACK. READ THE ERROR MESSAGE.',
    'IT WORKS ON MY BIRDBATH.',
    'SO WHAT DID YOU EXPECT IT TO DO?',
  ),
});
