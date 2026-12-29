/* ---------- click a cloud and it drizzles. Nobody opens an umbrella: this is Seattle ---------- */
let drizzle = -99; function rain(t) {
  const a = during(t - drizzle, 11, 1.2, 2); if (a > 0) for (let i = 0; i < 260 * a; i++) { const fast = 150 + cell(i, 120) * 70, y = (cell(i, 121) * H + t * fast) % H, x = mod(cell(i, 122) * W - y * .16, W); for (let k = 0; k < 4; k++) put(x - k * .16, y + k, ink(SLATE, 7), 7); }
}
onto('light', rain, -1);
hintAt('cloud', 1, `SEATTLE TIP: ${TAP} A CLOUD.`);
clicks({
  cloud({n}) { drizzle = clock; takeTurns(n, ['DRIP. DROP.', 'CLOUD COMPUTING.', '100% CHANCE OF SEATTLE.']); say('UMBRELLA? WHAT UMBRELLA?', 'kory', 2.4); },
});
