/* ---------- a rock ---------- */
const ROCK = { x: 354, y: 391, at: -99 },
  rockArt = drawing(13, 9, 6, 7, (p) => {
    p.ell(0, -2.6, 5.4, 3.2, STONE, 4.6);
    p.ell(-1.4, -3.8, 2.8, 1.4, STONE, 6);
    p.box(-4, 0, 5, 1, STONE, 2);
    p.put(3, -2, STONE, 3);
  });
onto('path', (t, L) => {
  const X = ROCK.x - L,
    Y = ROCK.y + oy;
  if (onScreen(X, 10)) named('rock', () => place(rockArt, X, Y, 1, L));
});
gag('rock', {
  minor: true,
  title: 'ROCK',
  about: 'It is a rock.',
  clue: 'IT IS NOT HIDDEN. IT IS A ROCK.',
  on: () => clock - ROCK.at < 1,
  start() {
    ROCK.at = clock;
  },
}); // nothing happens
