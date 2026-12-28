/* ---------- the ferry: green and white, lit up for the evening crossing ---------- */
const FERRYBOAT = (() => { const p = new Sprite(44, 18, 22, 14); p.poly([[-19, -3], [19, -3], [17, 1], [-17, 1]], K.SNOW, 5.6); p.box(-17, 0, 17, 1, K.MOSS, 1.6); p.box(-19, -4, 19, -3, K.MOSS, 3); for (let x = -15; x < 15; x += 3) p.box(x, -2, x + 2, -1, K.INK, 2.6);
  p.box(-16, -7, 16, -4, K.SNOW, 6.2); for (let x = -14; x < 15; x += 2) p.put(x, -6, K.GOLD, 7); p.box(-13, -8, 13, -7, K.SNOW, 5); for (const k of [-11, 11]) { p.box(k - 2, -10, k + 2, -8, K.SNOW, 6.4); p.box(k - 1, -9, k + 1, -8, K.INK, 3); } p.box(-2, -11, 2, -8, K.MOSS, 4); p.box(-2, -10, 2, -9, K.SNOW, 6); return p; })();
function ferry(t, L, wtop) {                         // all the way across, off one side and back round
  const span = 1030, x = 412 - ((t * .63) % span), X = (x < -270 ? x + span : x) - L, y = wtop + 9 + (Math.sin(t * .4) > .7 ? 1 : 0); if (X < -40 || X > W + 64) return; zone('ferry', X - 20, y - 12, X + 20, y + 2); cast(FERRYBOAT, X, y, 1);
  for (let i = 0; i < 22; i++) if (cell(i, t * 3 | 0) > .4) put(X + 17 + i, y + (i & 1), ink(FERRY, 6), 8 - i * .3); for (let i = -17; i < 17; i++) if (cell(i + 40, t * 2 | 0) > .55) put(X + i, y + 1, ink(FERRY, 7), 7);
}
/* ---------- a tug bringing a barge of containers down the Sound ---------- */
const BARGE = (() => { const p = new Sprite(74, 20, 2, 16), box = [K.RED, K.TEAL, K.GOLD, K.DENIM, K.RED, K.MOSS, K.CREAM, K.TEAL, K.GOLD, K.RED, K.DENIM, K.MOSS];
  p.poly([[0, -3], [13, -3], [12, 1], [2, 1]], K.INK, 3); p.box(0, -4, 13, -3, K.RED, 4); p.box(4, -7, 10, -4, K.CREAM, 5.4); for (const x of [5, 7]) p.put(x, -6, K.GOLD, 7); p.box(5, -9, 8, -7, K.CREAM, 6); p.box(9, -10, 11, -5, K.RED, 4.4); p.box(9, -10, 11, -9, K.INK, 2); p.line(6, -12, 6, -9, K.INK, 4); p.put(1, -5, K.INK, 2);   // the tug
  p.line(13, -3, 20, -3, K.INK, 3); p.poly([[19, -4], [51, -4], [49, 1], [21, 1]], K.BROWN, (x, y) => 3.6 - y * .5); p.box(19, -4, 51, -3, K.GREY, 5);
  for (let i = 0; i < 5; i++) for (let j = 0; j < (i === 0 || i === 4 ? 1 : 2); j++) { const x = 21 + i * 6, y = -7 - j * 3; p.box(x, y, x + 5, y + 3, box[(i * 5 + j * 3) % 12], 4.6); p.box(x, y, x + 5, y + 1, box[(i * 5 + j * 3) % 12], 6); } return p; })();
const FAINT = FLUT.map(c => pack(mix([c & 255, c >> 8 & 255, c >> 16 & 255], rgb(0x7c6c84), .3)));   // colours seen across a mile of evening air
function barge(t, L, wtop) {                         // heading right, tug in front: the drawing faces left, so it is laid down mirrored
  const span = 1030, X = (t * .32 + 346) % span - 290 - L, y = wtop + 6 + (Math.sin(t * .5) > .6 ? 1 : 0); if (X < -76 || X > W + 4) return; zone('barge', X - 1, y - 14, X + 52, y + 2); for (let b = 0; b < BARGE.h; b++) for (let a = 0; a < BARGE.w; a++) { const v = BARGE.d[b * BARGE.w + a]; if (v) put(Math.round(X) + 51 - a + BARGE.ox, y + b - BARGE.oy, FAINT[v]); }
  for (let i = 0; i < 50; i++) if (cell(i, 40 + (t * 2 | 0)) > .5) put(X + i + 2, y + 1 + (i & 1), ink(SIDE, 7), 6); for (let i = 0; i < 5; i++) { const q = (t * .3 + i / 5) % 1; if (bay(X + i | 0, i) < 1 - q) put(X + 41 - q * 8, y - 11 - q * 6, ink(SIDE, 3), 8); }
}
