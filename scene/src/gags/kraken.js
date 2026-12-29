/* ---------- something very large under the ferry: the water darkens and boils, up come the arms, then the head. It gives the boat a good squeeze, and thinks better of it ---------- */
const KRAKEN = act(11.5), GLOWWORM = pack([130, 255, 220]);
const armsUp = a => { const k = clamp((a - 1) / 1.5), over = k < 1 ? 1 - (1 - k) ** 3 * Math.cos(k * 5) : 1; return over * (1 - smooth(8.6, 10.6, a)); }, headUp = a => smooth(2.3, 4, a) * (1 - smooth(8.4, 10.2, a)), squeeze = a => during(a - 3.6, 5.2, .8, .9);
const skin = (q, lit) => { const i = 1 + K.PLUM * 8 + clamp(Math.round(q), 0, 7); return NIGHT.level ? blend(FLUT[i], DAY.folk[i], lit * NIGHT.level | 0) : FLUT[i]; };
// one arm, laid down disc by disc from the water up. bend: how it curves as it goes, curl: how tightly the tip rolls in, side: which way
function arm(x, y, long, thick, side, bend, curl, sway, t, lag) {
  let u = x, v = y; for (let s = 0; s < long; s += .7) {
    const q = s / long, r = Math.max(.8, thick * (1 - q * .86)), way = -TURN / 4 + side * (bend * q + curl * q ** 4) + Math.sin(t * 2.1 + q * 3.4 + lag) * sway * q; u += Math.cos(way) * .7; v += Math.sin(way) * .7; if (v > y + 1 && q > .1) break;
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + .4) put(u + i, v + j, skin(4.4 - i / r * 1.5 - j / r * 1.3 - (Math.floor(s) % 5 === 0 ? .7 : 0), 6 + (i * side < -r * .4 ? 4 : 0)));
    if (Math.floor(s / 3.5) !== Math.floor((s - .7) / 3.5) && r > 1.3) { const px = u - Math.sin(way) * side * -r * .75, py = v + Math.cos(way) * side * -r * .75; dots(px, py, r > 2.6 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]], NIGHT.level > .4 ? GLOWWORM : folk(K.PINK, 7)); if (NIGHT.level > .4) halo(px, py, 4, 4, GLOWWORM, 6); }   // suckers down the inside; after dark they glow
  }
  for (let i = -thick - 3; i <= thick + 3; i++) if (cell(i + lag * 9 | 0, t * 6 | 0) > .35) put(x + i, y + 1 + (i & 1), ink(WHITE, 7), 14);                               // foam where it breaks the water
}
const kraken = (t, L, wtop) => { const [x] = shuttle(t, 412, -1, .63); return [Math.round(x - L), wtop + 14]; };
function krakenBehind(t, L, wtop) {
  if (!playing(KRAKEN, t)) return; const a = t - KRAKEN.at, [X, y] = kraken(t, L, wtop), up = armsUp(a), head = headUp(a), dark = during(a, KRAKEN.stay, 1.2, 1.4);
  halo(X, y + 1, 66, 13, pack([14, 12, 40]), 10 * dark); for (let i = 0; i < 40 * dark; i++) { const q = (t * (1.2 + cell(i, 270)) + cell(i, 271)) % 1; put(X + (cell(i, 272) - .5) * 124, y + 7 - cell(i, 273) * 13 - q * 3, ink(WHITE, 7), (1 - q) * 14 | 0); }                          // a shadow, and the water starting to boil
  if (up > .02) for (const [u, long, thick, side, bend, curl, lag] of [[-42, 54, 4.2, 1, .5, 5.4, 0], [42, 56, 4.2, -1, .4, 5.6, 1.2]]) arm(X + u, y - 2, long * up, thick, side, bend, curl, .5, t, lag);
  if (head > .02) {                                  // the head, broad and domed, with two unblinking eyes. Well, nearly unblinking
    const cy = y + 24 - head * 50 + Math.sin(t * 1.7) * 1.2, rx = 18, ry = 21, day = DAY.folk; for (let v = -ry; v < 44; v++) { const wide = v < 0 ? rx * Math.sqrt(1 - (v / ry) ** 2) : rx * (1 - Math.sin(Math.min(v, 30) / 30 * Math.PI) * .1); for (let u = -Math.ceil(wide); u <= wide; u++) { if (cy + v > y + 2) continue; const e = u / rx, spot = noise(u * .22 + 40, v * .2) > .66 ? -1.1 : 0; put(X + u, cy + v, skin(4.7 - e * 1.7 - v / ry * 1.6 + spot + (Math.abs(u) > wide - 1.6 ? 1.2 : 0) + (bay(u + 90, v + 90) - .5) * .8, 6)); } }
    // the eyes are gone before the hull stops hiding them, so they never show under the boat
    const wink = t % 3.7 < .16 ? .15 : 1, look = Math.sin(t * .9) * 1.4; for (const s of [-1, 1]) { const ex = Math.round(X + s * 8.5), ey = Math.round(cy + 1); if ((NIGHT.level || head > .6) && ey < y - 12) halo(ex, ey, 10, 8, pack([255, 214, 90]), (3 + 6 * NIGHT.level) * head); for (let v = -4; v <= 4; v++) for (let u = -5; u <= 5; u++) { const lid = v < -1.4 - u * s * -.42 ? 1 : 0; if (ey + v > y - 7 || Math.hypot(u / 5, v / (4 * wink)) > 1) continue; put(ex + u, ey + v, lid ? skin(1.6, 3) : Math.abs(u - look) < 1.2 ? day[1 + K.INK * 8] : day[1 + K.GOLD * 8 + (v < 1 ? 7 : 5)]); } for (let u = -5; u <= 5; u++) if (ey - 2 + u * s * -.42 <= y - 7) put(ex + u, ey - 2 + u * s * -.42, skin(1.2, 2)); }   // scowling
    zone('kraken', X - rx, cy - ry, X + rx, Math.min(y - 14, cy + 10));
  }
}
const heave = t => { if (!playing(KRAKEN, t)) return [0, 0]; const s = squeeze(t - KRAKEN.at); return [Math.round(s * (3 + Math.sin(t * 4) * 1)), s * Math.sin(t * 2.2) * 3]; };   // how far the ferry is hoisted, and how far it lists
function krakenInFront(t, L, wtop) {
  if (!playing(KRAKEN, t)) return; const a = t - KRAKEN.at, [X, y] = kraken(t, L, wtop), up = armsUp(a), grip = squeeze(a); if (up <= .02) return;
  arm(X - 22, y + 5, 40 * up, 3.9, 1, 1.7 + grip * .5, 4.6, .3 - grip * .15, t, 3); arm(X + 24, y + 5, 38 * up, 3.9, -1, 1.7 + grip * .5, 4.4, .3 - grip * .15, t, 5.5);                       // two arms right over the decks
  const swing = smooth(4.6, 5.3, a) - smooth(6.2, 7.2, a) * .8; arm(X + 62, y + 3, 36 * up, 3.4, 1, .2 + swing * 1.75, 1.6 - swing * 1.3, .3 * (1 - swing), t, 7);                                      // and one that comes down flat on the water
  const splash = (from, u0, wide, high, count) => { const q = a - from; if (q < 0 || q > 1.8) return; for (let i = 0; i < count; i++) { const vx = (cell(i, 274) - .5) * 2 * wide, vy = high * (.3 + .7 * cell(i, 275)), h = vy * q - 46 * q * q; if (h > 0) grid(0, h > 6 ? 2 : 1, 0, 2, (u, v) => put(X + u0 + (cell(i, 276) - .5) * wide * 1.3 + vx * q + u, y + 4 - h + v, ink(WHITE, 7), 15 - q * 5 | 0)); } };   // thrown up, and back into the water
  for (const [from, u] of [[1.1, -42], [1.16, 42], [1.22, -22], [1.28, 24], [1.34, 62]]) splash(from, u, 18, 48, 16); splash(2.7, 0, 36, 52, 40); splash(5.2, 90, 34, 58, 50); splash(9.7, 0, 32, 40, 36);
}
onto('behindFerry', krakenBehind); onto('sea', krakenInFront);
clicks({
  kraken: lines('BLUB.', 'GRRRBLBLBLBL!'),
});
