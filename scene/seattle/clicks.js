/* ---------- who says what, and what happens when you click ---------- */
let lampOn = true;
const PINKS = kinds(BLOOM, WHITE), ROSES = kinds(BLOOM), GREENS = kinds(LEAF), MAPLES = kinds(LEAF, CLAY);   // which paints count as blossom or leaf when you click
// the garden itself
clicks({
  lamp() { lampOn = !lampOn; },
  bench: lines('I HAVE HEARD EVERY BREAKUP ON THIS STREET.', 'CREAK. THAT WAS ME, NOT YOU.', 'RESERVED FOR SUNSETS.'),
  urn({z, cx}) { spray(cx, z.y0 + 4, 24, [-20, 20], [-46, -22], paints(6, TULIP, DAFF, LILAC, BLOOM), {g: 60, life: 1.5, s: 2}); },
  blossom: shed(BLOOM),
  blossom1: shed(WHITE),
  leaves: shed(LEAF),
  leaves2: shed(CLAY),
});
