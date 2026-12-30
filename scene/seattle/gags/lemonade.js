/* ---------- lemonade, on the far side of the street ---------- */
const SELLER = {h: 15, top: K.PINK, leg: K.TEAL, skin: K.SKINA, hair: K.AUBURN, bun: 1, poses: {}}, STAND = drawing(26, 26, 13, 24, p => {
  p.box(-10, -9, 10, -1, K.GOLD, 6); p.box(-11, -11, 11, -9, K.SNOW, 7); for (let x = -9; x < 9; x += 4) p.box(x, -9, x + 2, -1, K.CREAM, 6); p.box(-6, -7, 6, -3, K.SNOW, 7); for (const x of [-4, -2, 0, 2]) p.put(x + 1, -5, K.RED, 5); p.box(5, -15, 9, -11, K.GOLD, 7); p.box(5, -15, 9, -14, K.SNOW, 7); p.box(-9, -13, -7, -11, K.GOLD, 7); p.box(-6, -13, -4, -11, K.GOLD, 7);
});
function lemonade(t, L) { const X = 462 - L, Y = 294 + oy, a = ago('lemonade'), f = a < 3 ? 1 + (t * 5 & 1) * 2 : 0; if (!onScreen(X, 16)) return; if (!fetching('lemonade', t)) { const o = dressed(SELLER); place(once(o.poses ||= {}, f, () => resident(o, f, !f)), X - 1, Y - 5, 1, L); } place(STAND, X, Y, 1, L); zoneAt('lemonade', X, Y, 12, 21, 0); }
onto('farPavement', lemonade, -1);
const sells = dearly('99 CENTS. OR ONE GPU.', 'IT IS MOSTLY LEMON. LEGALLY I CAN SAY THAT.', 'FREE REFILLS. RATE LIMITS APPLY.', 'I AM SEVEN AND I HAVE EMPLOYEES.'), waters = dearly('NOW WITH FREE REFILLS. FROM ABOVE.', 'IT IS LESS LEMON THAN BEFORE. I LOWERED THE PRICE TO 98 CENTS.', 'I DO NOT CLOSE. I SCALE DOWN.');
clicks({
  lemonade: e => fetching('lemonade') ? say('BACK IN 5. MARKET RESEARCH.', e.n) : fairWeather() ? sells(e) : waters(e),
});
