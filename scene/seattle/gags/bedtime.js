/* ---------- bedtime. At nightfall he comes over from the path, takes the baby and both girls inside, and comes back to sit down next to his wife. The baby is always carried. If there is a delivery to sign for just then, he takes them in first and hurries back. In the morning they all run out again ---------- */
const BED = {dad: null, kids: 0, led: false, asleep: false, ahead: 1, last: 0, since: -99, said: 0}, DAD = {h: 36, top: K.MOSS, leg: K.DENIM, skin: K.SKINA, hair: K.HONEY}, CARRYING = {...DAD, poses: null, push: 1}, SISTERS = [{h: 24, top: K.CREAM, leg: K.TAN, skin: K.SKINA, hair: K.HONEY, long: 1}, {h: 22, top: K.PINK, leg: K.PLUM, skin: K.SKINA, hair: K.HONEY, long: 1}];
const armful = drawing(12, 14, 6, 7, p => { p.ell(0, 2, 3.4, 3.2, K.CREAM, 6); p.ell(0, -2.4, 2.9, 2.8, K.SKINA, 6.2, 0, .5); p.box(-2, -6, 2, -5, K.HONEY, 6); eyes(p, [-1, 1], -3, true); });
// the way from the quilt, past his usual spot, down the path and into the house, which is behind us. Measured in dots from the quilt
const homeward = () => [[304, 404], [334, 411], [440, 412], [470, 391], [462, 412], [454, H - oy + 48]], POST = 3, eveningStretch = (way, n) => way.slice(1, n + 1).reduce((sum, [x, y], i) => sum + Math.hypot(x - way[i][0], y - way[i][1]), 0);
const alongWay = (way, s) => { for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= long || i === way.length - 1) { const k = clamp(s / long); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } s -= long; } };
const kidsOut = () => BED.kids <= 0, atPost = () => BED.dad === null || BED.dad === BED.post, seated = () => BED.dad === 0 && BED.asleep, kidsVoice = () => kidsOut() ? 'picnic' : 'indoors';
function bedtime(t) {
  const b = BED, way = homeward(), post = b.post = eveningStretch(way, POST), end = eveningStretch(way, 5), dt = clamp(t - b.last, 0, .2); b.last = t; b.dad ??= post; const walk = (goal, speed) => { if (goal !== b.dad) b.ahead = Math.sign(goal - b.dad); b.dad += clamp(goal - b.dad, -speed * dt, speed * dt); };
  const needed = sentFor(CONVOY) || DELIVERY.at > 0 && t < DELIVERY.at + PLUGGED + 6 || playing(ESCAPE, t);   // somebody has to sign for it
  if (!NIGHT.on) { b.led = b.asleep = false; walk(post, 46); if (b.kids > 0 && t - NIGHT.at > 1.4) { b.kids = Math.min(end, b.kids) - 62 * dt; if (b.kids < 1) b.kids = 0; } return; }
  if (b.led) { b.kids += (needed ? 56 : 42) * dt; walk(Math.min(end, b.kids + 14), 72); if (b.kids >= end) { b.kids = end; b.asleep = true; b.led = false; b.since = t; } }
  else if (b.kids > 0 && !b.asleep) { b.kids = Math.max(0, b.kids - 62 * dt); walk(post, 46); }   // it got dark while they were still on their way out: back to the quilt first
  else if (needed) { if (!b.asleep || t - b.since > .6) walk(post, 66); }
  else if (b.asleep) { if (t - b.since > 4.5) walk(0, 46); if (b.dad === 0 && b.said !== NIGHT.at && !showtime()) { b.said = NIGHT.at; byThemselves([['kory', 'ASLEEP. AFTER ONLY 40 EPOCHS.', .8], ['picnic', 'SIT. BEFORE THEY RESPAWN.', 3.6]]); } }
  else if (t - NIGHT.at > 5) { walk(0, 46); if (b.dad === 0) { b.led = true; b.ahead = 1; b.kids = 1; if (!showtime()) byThemselves([['picnic', 'BEDTIME. EVERYBODY.', .2], ['sister1', 'BUT WE ARE NOT TIRED!', 2.4]]); } }
}
function walkingHome(t, L) {
  bedtime(t); const b = BED, way = homeward(), end = eveningStretch(way, 5), figure = (o, s, name, tall, ahead = b.led ? 1 : -1) => { const [x, y] = alongWay(way, s), [x1] = alongWay(way, s + ahead * 2), d = x1 >= x ? 1 : -1, X = x - L, Y = y + oy; if (Y > H + 40) return; place(o, X, Y, d, 380, L, .4, 7); if (name) zoneAt(name, X, Y, 6, tall, 1); return [X, Y, d]; };
  if (b.kids > 0 && b.kids < end) { SISTERS.forEach((o, i) => figure(striding(o, b.kids - i * 13), Math.max(0, b.kids - i * 13), 'sister' + i, o.h)); if (!b.led) figure(toddler(t * 8 & 1), Math.min(end, b.kids + 13)); }
  if (!atPost() && !seated()) { const o = b.led ? CARRYING : DAD, still = b.dad === 0, spot = figure(still ? host(0) : striding(o, b.dad), b.dad, 'kory', 37, b.ahead); if (spot && b.led) cast(armful, spot[0] + spot[2] * 5, spot[1] - 21, spot[2]); }
  if (!kidsOut()) { const [x] = alongWay(way, end); zone('indoors', x - L - 8, H - 7, x - L + 8, H); }   // where their voices come from
}
onto('path', walkingHome, -1);
hintAt('picnic', 1, 'IT IS QUIET. TOO QUIET.', {when: () => seated()});
