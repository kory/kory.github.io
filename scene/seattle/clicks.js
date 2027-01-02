/* ---------- what people say, and what happens after a click ---------- */
let lampOn = true;
// The garden.
clicks({
  lamp() {
    lampOn = !lampOn;
  },
  yardlamp() {
    yardLampOn = !yardLampOn;
  },
  bench: lines(
    'I HAVE HEARD EVERY BREAKUP ON THIS STREET.',
    'CREAK. THAT WAS ME, NOT YOU.',
    'RESERVED FOR SUNSETS.',
  ),
  urn({ z, cx }) {
    spray(cx, z.y0 + 4, 24, [-20, 20], [-46, -22], paints(6, TULIP, DAFF, LILAC, BLOOM), {
      g: 60,
      life: 1.5,
      s: 2,
    });
  },
  blossom: shed(BLOOM),
  blossom1: shed(WHITE),
  leaves: shed(LEAF),
  leaves2: shed(CLAY),
});
