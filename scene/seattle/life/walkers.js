const coolBaby = sheet(24, 26, 12, 22, (p, f) => {                               // the hidden boss of the street: up out of the pram, shades on
  const w = [0, 1.6, 0, -1.6][f & 3]; p.tube(0, 1, 0, -4, 2.8, 2.6, K.PINK, 5); for (const k of [-1, 1]) { p.tube(k * 2.4, -4, k * 5.4, -8 + w * k, 1.1, 1, K.PINK, 5.4); p.ell(k * 5.8, -9 + w * k, 1.3, 1.3, K.SKINA, 6); }
  p.ell(0, -9, 4, 3.8, K.SKINA, 6, 0, .6); p.line(0, -14, 1, -13, K.HONEY, 5); p.put(-1, -13, K.HONEY, 5); p.box(-4, -11, 4, -10, K.INK, 1); for (const x of [-3, 1]) { p.box(x, -10, x + 3, -8, K.INK, 0); p.put(x, -10, K.TEAL, 7); } p.box(-1, -7, 2, -6, K.RED, f & 2 ? 2 : 5);
});
const pram = sheet(26, 24, 8, 21, (p, f, empty) => { p.tube(-6, -13, 0, -8, .6, .6, K.INK, 4); p.poly([[0, -12], [13, -12], [11, -5], [2, -5]], K.TEAL, 4); p.poly([[0, -12], [1, -17], [5, -19], [8, -12]], K.TEAL, 5.4); if (!empty) p.ell(9, -13, 2, 2, K.SKINA, 5); for (const x of [2, 11]) { p.line(x, -5, x, -2, K.INK, 4); p.ell(x, -2, 2.4, 2.4, K.INK, 2); p.put(x + Math.cos(f / CYCLE * 6.28) * 1.4, -2 + Math.sin(f / CYCLE * 6.28) * 1.4, K.GREY, 6); } });
const withPram = ({x, y, d, o, go, L}) => { const a = ago('baby'), up = during(a, 4.6, .22, .4), px = x + d * o.h * .52, hop = up > 0 ? Math.round(Math.abs(Math.sin(a * 9)) * 1.4) : 0, wheel = footing(go / 14), hy = y - 7 - up * 6 - hop; zone('baby', px + (d > 0 ? -1 : -14), y - 19 - up * 9, px + (d > 0 ? 14 : 1), y); if (up > 0) { const jig = Math.floor(a * 9) & 3; cast(coolBaby(jig), px + d * 8, hy, d); } throwShade(pram(wheel, false), px, y, d, 281, L, .42, 7); cast(pram(wheel, up > 0), px, y - (hop > 0 ? 1 : 0), d); };
outWalking(
  {side: 1, at: .30, v: 9, who: [[0, {h: 27, top: K.RED, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN, long: 1, coat: 1, lead: 1}, GOLDEN]]},
  {side: 1, at: .62, v: -8, who: [[0, {h: 28, top: K.TEAL, leg: K.INK, skin: K.SKINC, hair: K.INK}], [11, {h: 26, top: K.GOLD, leg: K.PLUM, skin: K.SKINB, hair: K.INK, bun: 1}]]},
  {side: 1, at: .86, v: -9.5, who: [[0, {h: 28, top: K.PLUM, leg: K.DENIM, skin: K.SKINA, hair: K.GREY, hat: K.MOSS, lead: 1}, CORGI]]},
  {side: 1, at: .04, v: 25, who: [[0, {h: 27, top: K.PINK, leg: K.INK, skin: K.SKINA, hair: K.BLOND, bun: 1, run: 1, bare: 1, shoe: K.SNOW}]]},
  {side: 0, at: .47, v: -7.5, who: [[0, {h: 22, top: K.GOLD, leg: K.DENIM, skin: K.SKINB, hair: K.INK, hat: K.RED, lead: 1}, LAB]], calls: 1},
  {side: 0, at: .24, v: 6.5, who: [[0, {h: 22, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, long: 1, coat: 1}], [-9, {h: 14, top: K.GOLD, leg: K.TEAL, skin: K.SKINA, hair: K.BLOND, bag: K.RED}]], calls: 1},
  {side: 0, at: .72, v: 7, who: [[0, {h: 21, top: K.TEAL, leg: K.CREAM, skin: K.SKINC, hair: K.INK, bun: 1, lead: 1}, PUFF]], calls: 1},
  {side: 0, at: .56, v: 7.5, who: [[0, {h: 22, top: K.PLUM, leg: K.INK, skin: K.SKINB, hair: K.BROWN, long: 1, push: 1}, null, withPram]]},
  {side: 0, at: .93, v: -8, who: [[0, {h: 23, top: K.RED, leg: K.MOSS, skin: K.SKINA, hair: K.BROWN, bag: K.DENIM, lead: 1}, SPOT]], calls: 1});
clicks({
  door({i}) { answer(i); },
  person: speak,
  baby({n, z, cx}) { speak({n}); spray(cx, z.y0 + 4, 16, [-26, 26], [-48, -24], [K.PINK, K.GOLD, K.TEAL, K.SNOW].map(m => folk(m, 6)), {g: 70, s: 2}); },
  dog: dearly('WOOF!', 'I SMELL HAM. I ALWAYS SMELL HAM.', 'THAT TREE IS MINE. SO IS THAT ONE.'),
});
