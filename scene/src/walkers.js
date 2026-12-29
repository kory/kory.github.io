/* ---------- neighbours out for a walk: every leg has a knee, and feet stay where they land ---------- */
const eyes = (p, xs, y, shut) => { for (const x of xs) p.put(x, y, shut ? K.SKINA : K.INK, shut ? 2 : 1); };
const CYCLE = 16, stride = H => H * .74, joint = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
function person(o, f) {                              // drawn walking to the right
  const H = o.h, p = new Sprite(Math.ceil(H * 1.7), Math.ceil(H * 1.15) + 3, Math.ceil(H * .7), Math.ceil(H * 1.12)), idle = f < 0, a = idle ? 0 : f / CYCLE * TURN, run = o.run ? 1.45 : 1, T = H * .245, S = H * .235, slim = o.slim || 1, R = Math.max(.9 * slim, H * .05 * slim);
  const leg = ph => { const th = Math.sin(ph) * .42 * run, bend = idle ? .04 : Math.max(0, Math.cos(ph)) * .85 * run + .06, k = joint(0, 0, th, T), ft = joint(k[0], k[1], th - bend, S); return {k, ft}; }, A = leg(a), B = leg(a + Math.PI), hip = -Math.max(A.ft[1], B.ft[1]) - .6, lean = o.run && !idle ? .16 : .04, sh = [Math.sin(lean) * H * .3, hip - H * .29];
  const drawLeg = (L, d) => { p.tube(0, hip, L.k[0], hip + L.k[1], R * 1.25, R * 1.05, o.leg, 4 - d); p.tube(L.k[0], hip + L.k[1], L.ft[0], hip + L.ft[1], R * 1.05, R * .85, o.bare ? o.skin : o.leg, 4 - d); p.tube(L.ft[0] - .2, hip + L.ft[1], L.ft[0] + H * .06, hip + L.ft[1] + .1, R * .8, R * .7, o.shoe ?? K.INK, 4 - d); };
  const drawArm = (ph, d, holding) => { const u = holding ? .5 : -Math.sin(ph) * .5 * run, e = holding ? 1.45 : u + (o.run && !idle ? 1.5 : .35), el = joint(sh[0], sh[1] + H * .03, u, H * .15), ha = joint(el[0], el[1], e, H * .14); p.tube(sh[0], sh[1] + H * .03, el[0], el[1], R, R * .9, o.top, 4.4 - d); p.tube(el[0], el[1], ha[0], ha[1], R * .85, R * .75, o.top, 4.6 - d); p.ell(ha[0], ha[1], R * .85, R * .85, o.skin, 5 - d); return ha; };
  if (idle) { drawLeg({k: [1.1, B.k[1]], ft: [1.3, B.ft[1]]}, 1.8); drawLeg({k: [-1, A.k[1]], ft: [-1.1, A.ft[1]]}, 0); } drawArm(a + Math.PI, 1.8, o.push); if (!idle) { drawLeg(B, 1.8); drawLeg(A, 0); }
  if (o.coat) p.poly([[-H * .075, hip - H * .05], [H * .075, hip - H * .05], [H * .1 + Math.sin(a) * .5, hip + H * .13], [-H * .11 + Math.sin(a) * .5, hip + H * .13]], o.top, 3.6);
  p.tube(0, hip - H * .02, sh[0], sh[1] + H * .02, H * .082 * slim, H * .088 * slim, o.top, 4.6); const hx = sh[0] + Math.sin(lean) * H * .14 + H * .012, hy = sh[1] - H * .115; p.tube(sh[0], sh[1], hx, hy, R * .8, R * .8, o.skin, 4);
  if (o.pony) p.tube(hx - H * .06, hy - H * .02, hx - H * .27, hy + H * .05 + Math.sin(a * 2) * 1.2, H * .05, H * .025, o.hair, 2); if (o.long) p.ell(hx - H * .04, hy + H * .05, H * .05, H * .095, o.hair, 3.4); p.ell(hx, hy, H * .066, H * .078, o.skin, 5); p.put(hx + H * .07, hy + H * .01, o.skin, 5); p.ell(hx - H * .018, hy - H * .035, H * .07, H * .058, o.hair, o.silver ? 1.4 : 4.4); if (o.bun) p.ell(hx - H * .08, hy - H * .06, H * .035, H * .035, o.hair, 4);
  if (o.silver) for (const [u, v] of [[-.05, -.06], [0, -.075], [.03, -.06]]) p.put(hx + H * u, hy + H * v, K.GREY, 4);
  if (o.leather) { const x = sh[0], y = sh[1]; p.line(x + H * .06, y + 1, x + H * .04, hip - 1, K.SNOW, 5); p.line(x - H * .06, y + 2, x - H * .08, hip - 2, K.GREY, 4.4); p.line(x + H * .02, y, x, hip, K.GREY, 3); p.box(x - 2, y - 1, x + H * .1, y + 1, K.INK, 3.4); p.put(x + H * .08, y - 1, K.SNOW, 6); p.box(-H * .09, hip - 1, H * .09, hip, K.GREY, 3.4); p.put(hx + H * .045, hy + H * .012, K.INK, 1); p.put(hx + H * .01, hy + H * .012, K.INK, 5); }   // it shines, and he wears glasses
  if (o.shades) { p.line(hx - H * .01, hy - H * .012, hx + H * .075, hy - H * .012, K.INK, 0); p.put(hx + H * .05, hy + H * .012, K.INK, 0); } if (o.hat !== undefined) { p.ell(hx - H * .005, hy - H * .06, H * .072, H * .045, o.hat, 5); p.line(hx, hy - H * .04, hx + H * .11, hy - H * .035, o.hat, 3.4); } if (o.bag !== undefined) p.ell(-H * .1, hip - H * .17, H * .055, H * .09, o.bag, 4);
  p.hand = drawArm(a, 0, o.lead || o.push); return p;
}
function dog(o, f) {                                 // a trot: opposite corners move together
  const L = o.l, H = L * o.tall, p = new Sprite(Math.ceil(L * 2.1) + 4, Math.ceil(L * 1.5) + 6, Math.ceil(L * 1.05) + 2, Math.ceil(L * 1.4) + 2), a = f / CYCLE * TURN, by = -H * 1.02 - Math.abs(Math.sin(a)) * .5, r = Math.max(.6, L * .055), leg = (x, ph, d) => { const th = Math.sin(ph) * .55, k = joint(x, by + L * .06, th, H * .5), ft = joint(k[0], k[1], th - Math.max(0, Math.cos(ph)) * .8, H * .46); p.tube(x, by, k[0], k[1], r * 1.5, r, o.c, 3.6 - d); p.tube(k[0], k[1], ft[0], Math.min(-.4, ft[1]), r, r * .8, o.sock ?? o.c, 4 - d); };
  leg(-L * .36, a, 1.6); leg(L * .32, a + 3.14, 1.6); const wag = Math.sin(a * 2) * .3; p.tube(-L * .45, by - L * .05, -L * (.66 + wag * .06), by - L * (.3 + wag * .2), r * 1.2, r * (o.fluff ? 1.7 : .8), o.c, 4.6);
  p.tube(-L * .36, by, L * .34, by - L * .02, L * .15, L * .17, o.c, 4.4); if (o.sock !== undefined) p.ell(L * .36, by + L * .06, L * .1, L * .12, o.sock, 5); leg(-L * .4, a + 3.14, 0); leg(L * .36, a, 0);
  const hx = L * .56, hy = by - L * .27 + Math.sin(a * 2) * .3; p.tube(L * .36, by - L * .06, hx, hy, L * .11, L * .09, o.c, 4.6); p.ell(hx, hy, L * .125, L * .115, o.c, 5); p.tube(hx + L * .06, hy + L * .03, hx + L * .2, hy + L * .05, L * .06, L * .05, o.sock ?? o.c, 5); p.put(hx + L * .23, hy + L * .02, K.INK, 1); p.put(hx + L * .06, hy - L * .03, K.INK, 0);
  if (o.perk) p.poly([[hx - L * .1, hy - L * .06], [hx - L * .04, hy - L * .25], [hx + L * .04, hy - L * .08]], o.c, 4); else p.ell(hx - L * .07, hy + L * .02, L * .05, L * .11, o.c, 2.4); p.line(L * .42, by - L * .14, L * .5, by - L * .06, o.collar ?? K.RED, 6); p.neck = [L * .45, by - L * .15]; return p;
}
const coolBaby = sheet(24, 26, 12, 22, (p, f) => {                               // the hidden boss of the street: up out of the pram, shades on
  const w = [0, 1.6, 0, -1.6][f & 3]; p.tube(0, 1, 0, -4, 2.8, 2.6, K.PINK, 5); for (const k of [-1, 1]) { p.tube(k * 2.4, -4, k * 5.4, -8 + w * k, 1.1, 1, K.PINK, 5.4); p.ell(k * 5.8, -9 + w * k, 1.3, 1.3, K.SKINA, 6); }
  p.ell(0, -9, 4, 3.8, K.SKINA, 6, 0, .6); p.line(0, -14, 1, -13, K.HONEY, 5); p.put(-1, -13, K.HONEY, 5); p.box(-4, -11, 4, -10, K.INK, 1); for (const x of [-3, 1]) { p.box(x, -10, x + 3, -8, K.INK, 0); p.put(x, -10, K.TEAL, 7); } p.box(-1, -7, 2, -6, K.RED, f & 2 ? 2 : 5);
});
const pram = sheet(26, 24, 8, 21, (p, f, empty) => { p.tube(-6, -13, 0, -8, .6, .6, K.INK, 4); p.poly([[0, -12], [13, -12], [11, -5], [2, -5]], K.TEAL, 4); p.poly([[0, -12], [1, -17], [5, -19], [8, -12]], K.TEAL, 5.4); if (!empty) p.ell(9, -13, 2, 2, K.SKINA, 5); for (const x of [2, 11]) { p.line(x, -5, x, -2, K.INK, 4); p.ell(x, -2, 2.4, 2.4, K.INK, 2); p.put(x + Math.cos(f / CYCLE * 6.28) * 1.4, -2 + Math.sin(f / CYCLE * 6.28) * 1.4, K.GREY, 6); } });
const GOLDEN = {l: 15, tall: .52, c: K.TAN, fluff: 1}, LAB = {l: 13, tall: .5, c: K.INK, collar: K.GOLD}, CORGI = {l: 12, tall: .3, c: K.TAN, sock: K.SNOW, perk: 1, collar: K.TEAL}, PUFF = {l: 8, tall: .42, c: K.SNOW, fluff: 1, perk: 1, collar: K.PINK}, SPOT = {l: 13, tall: .5, c: K.BROWN, sock: K.SNOW, perk: 1};
// side: 0 far pavement, 1 ours; at: where along the street; v: speed and direction; calls: stops now and then to knock at a door; then who, with an offset in pixels
const WALKERS = [
  {side: 1, at: .30, v: 9, who: [[0, {h: 27, top: K.RED, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN, long: 1, coat: 1, lead: 1}, GOLDEN]]},
  {side: 1, at: .62, v: -8, who: [[0, {h: 28, top: K.TEAL, leg: K.INK, skin: K.SKINC, hair: K.INK}], [11, {h: 26, top: K.GOLD, leg: K.PLUM, skin: K.SKINB, hair: K.INK, bun: 1}]]},
  {side: 1, at: .86, v: -9.5, who: [[0, {h: 28, top: K.PLUM, leg: K.DENIM, skin: K.SKINA, hair: K.GREY, hat: K.MOSS, lead: 1}, CORGI]]},
  {side: 1, at: .04, v: 25, who: [[0, {h: 27, top: K.PINK, leg: K.INK, skin: K.SKINA, hair: K.BLOND, bun: 1, run: 1, bare: 1, shoe: K.SNOW}]]},
  {side: 0, at: .47, v: -7.5, who: [[0, {h: 22, top: K.GOLD, leg: K.DENIM, skin: K.SKINB, hair: K.INK, hat: K.RED, lead: 1}, LAB]], calls: 1},
  {side: 0, at: .24, v: 6.5, who: [[0, {h: 22, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.BLOND, long: 1, coat: 1}], [-9, {h: 14, top: K.GOLD, leg: K.TEAL, skin: K.SKINA, hair: K.BLOND, bag: K.RED}]], calls: 1},
  {side: 0, at: .72, v: 7, who: [[0, {h: 21, top: K.TEAL, leg: K.CREAM, skin: K.SKINC, hair: K.INK, bun: 1, lead: 1}, PUFF]], calls: 1},
  {side: 0, at: .56, v: 7.5, who: [[0, {h: 22, top: K.PLUM, leg: K.INK, skin: K.SKINB, hair: K.BROWN, long: 1, push: 1}, null, 1]]},
  {side: 0, at: .93, v: -8, who: [[0, {h: 23, top: K.RED, leg: K.MOSS, skin: K.SKINA, hair: K.BROWN, bag: K.DENIM, lead: 1}, SPOT]], calls: 1}];
const footing = q => Math.floor(q * CYCLE) % CYCLE, striding = (o, s) => pose(o, footing(s / stride(o.h)), person);
const pose = (o, f, make) => once(o.poses ||= [], f, () => make(o, f));
function dogAhead(o, f, back) {                      // the same dogs, facing us or going away
  const p = new Sprite(18, 20, 9, 17), H = o.l * o.tall, wide = o.l * .17 + (o.fluff ? .5 : 0), low = -H * .55, top = -H * 1.05; for (const s of [-1, 1]) { const lift = (f & 1) === (s > 0 ? 1 : 0) ? 1 : 0; p.tube(s * wide * .6, low, s * wide * .65, -.6 - lift, .9, .8, o.sock ?? o.c, 3.6); }
  const head = () => { p.ell(0, top - 1.4, 2.4, 2.3, o.c, back ? 4.2 : 5.2); for (const s of [-1, 1]) if (o.perk) p.tube(s * 1.6, top - 2.6, s * 2, top - 4.4, .8, .5, o.c, 4); else p.ell(s * 2.4, top - .8, .9, 1.7, o.c, 3); if (!back) { p.put(-1, top - 1.8, K.INK, 1); p.put(1, top - 1.8, K.INK, 1); p.box(-.5, top - .8, 1, top + .4, K.INK, 1); } };
  if (back) head(); p.ell(0, low - H * .16, wide + .6, H * .36, o.c, 4.6); if (o.collar !== undefined) p.line(-1.6, top + .8, 1.6, top + .8, o.collar, 5); if (back) p.tube(0, low - H * .3, [-1.6, 0, 1.6, 0][f], low - H * .3 - 3.6, .8, .6, o.c, 5.4); else head(); p.neck = [0, top + 1]; return p;
}
// one caller at a time: they gather at the foot of the path, go up it side by side with their backs to us, knock, step back for a chat, and come down again facing us
const CALL = {w: null, door: 0, at: 0, up: 0, next: 2, step: 0}, CHAT = 9, GATHER = 1.2, SIDE_BY_SIDE = 9, middling = w => -(w.who.length + (w.who[0][2] ? 1 : 0) - 1) / 2 * SIDE_BY_SIDE;   // middling: where the first of them walks, so that together they are in the middle
function calling(w, t, L) {                          // where they are, how far they have walked, which way they go, and, on a visit, how far they have gathered and what we see of them
  const c = CALL, d = Math.sign(w.v), at = s => SOW - 60 + mod(w.at * (SOWN + 120) + w.v * s, SOWN + 120), street = 280 + (d < 0 ? 0 : 3), first = middling(w); w.lag ||= 0;
  if (c.w === w) { const a = t - c.at, whole = (c.up + GATHER) * 2 + CHAT; if (a < 0 || a > whole) { w.lag += clamp(a, 0, whole); c.w = null; c.next = t + 16; } }
  else if (w.calls && !c.w && t > c.next) {
    const x = at(t - w.lag), i = DOORS.findIndex(o => Math.abs(o.way(street) + first - x) < 1 && onScreen(o.x - L, -12) && onScreen(x - L, -12) && t - o.at > VISIT);
    if (i >= 0) Object.assign(c, {w, door: i, at: t, step: 0, up: Math.hypot(DOORS[i].way(0) - DOORS[i].way(street), street - DOORS[i].foot) / 8});
  }
  if (c.w !== w) return {x: at(t - w.lag), y: street, go: Math.abs(w.v) * (t - w.lag), d};
  const a = t - c.at, b = a - GATHER, talk = b - c.up, back = talk - CHAT, o = DOORS[c.door], q = back > 0 ? clamp(1 - back / c.up) : clamp(b / c.up), away = smooth(1.5, 2.3, talk), y = lerp(street, o.foot + 3 + away * 8, q), knock = talk > .3 && talk < 1.3, bend = o.way(y + 1) - o.way(y - 1);
  if (knock && !c.step) { c.step = 1; if (!showtime()) say('KNOCK KNOCK!', 'person' + WALKERS.indexOf(w) * 10); } if (talk > 1.4 && c.step === 1) { c.step = 2; answer(c.door, showtime()); }
  return {x: o.way(y), y, go: Math.abs(w.v) * (c.at - w.lag) + 8 * (clamp(b, 0, c.up) + clamp(back, 0, c.up)), d: Math.abs(bend) > 2.4 ? Math.sign(bend) * (back > 0 ? 1 : -1) : 0, visit: 1, gather: clamp(Math.min(a / GATHER, 1 - (back - c.up) / GATHER)), leaving: back > 0, home: d, stand: q === 1 && (away === 0 || away === 1), knock};
}
function walkers(side, t, L) {
  const span = SOWN + 120, list = WALKERS.filter(w => w.side === side).sort((a, b) => a.v - b.v);   // leftward walkers keep to the far edge, so they are drawn first
  for (const w of list) {
    const id = WALKERS.indexOf(w), far = side ? {x: SOW - 60 + mod(w.at * span + w.v * t, span), y: 364 + (w.v < 0 ? 0 : 3), go: Math.abs(w.v) * t, d: Math.sign(w.v)} : calling(w, t, L), {go, visit} = far, base = far.x - L, y = far.y + oy, ground = side ? 346 : far.y > 279 ? 281 : 244; if (base < -70 || base > W + 70) continue;
    // where somebody is, and how we see them: d for a side view, 0 when they face straight up or down the path. off: their place when walking along the street
    const standAt = (off, slot) => { if (!visit) return {x: base + off, d: far.d}; const from = middling(w) + off, to = middling(w) + slot * SIDE_BY_SIDE, slide = far.gather < 1 && Math.abs(to - from) > 2; return {x: base + lerp(from, to, far.gather), d: slide ? Math.sign(to - from) * (far.leaving ? -1 : 1) : far.d, go: slide ? go + far.gather * Math.abs(to - from) : go}; };
    const ahead = (o, make, f, ...how) => once(o.ahead ||= {}, [f, ...how].join(), () => make(o, f, ...how)), up = visit && !far.leaving;
    for (const [k, [off, o, pet, baby]] of w.who.entries()) {
      const {x, d, go: gone = go} = standAt(off, k), near = stride(o.h) * (o.run ? 1.5 : 1), step = far.stand ? 0 : Math.floor(gone / 2.6) & 3, rap = far.knock && !k;
      const p = d ? pose(o, far.stand ? 4 : footing(gone / near + off * .07 + 9), person) : ahead(o, (o, f, b, n) => resident(o, f, 1, b, n), rap ? t * 6 & 1 : step, up, rap), way = d || 1;
      zoneAt('person' + (id * 10 + k), x, y, 6, o.h, 0); throwShade(p, x, y, way, ground, L, .42, 7);
      if (pet) {
        const spot = standAt(Math.sign(w.v) * (o.h * .5 + pet.l * .8), 1), dx = spot.x, dd = spot.d, walked = spot.go ?? go, q = dd ? pose(pet, footing(walked / (pet.l * 1.35)), dog) : ahead(pet, dogAhead, (far.stand ? t * 5 : walked / 2) & 3, up), dw = dd || 1;
        throwShade(q, dx, y, dw, ground, L, .42, 7); zone('dog' + id, dx - pet.l * .8, y - pet.l * 1.1, dx + pet.l * .9, y + 1); cast(q, dx, y, dw);
        const hx = x + way * p.hand[0], hy = y + p.hand[1], nx = dx + dw * q.neck[0], ny = y + q.neck[1], slack = folk(K.INK, 3); along(hx, hy, nx, ny, Math.ceil(Math.max(Math.abs(nx - hx), Math.abs(ny - hy))) || 1, (x, y, k) => put(x, y + Math.sin(k * 3.14) * (d ? 2 : 1), slack));
      }
      if (baby) { const a = ago('baby'), up = during(a, 4.6, .22, .4), px = x + d * o.h * .52, hop = up > 0 ? Math.round(Math.abs(Math.sin(a * 9)) * 1.4) : 0, wheel = footing(go / 14), hy = y - 7 - up * 6 - hop; zone('baby', px + (d > 0 ? -1 : -14), y - 19 - up * 9, px + (d > 0 ? 14 : 1), y); if (up > 0) { const jig = Math.floor(a * 9) & 3; cast(coolBaby(jig), px + d * 8, hy, d); } throwShade(pram(wheel, false), px, y, d, 281, L, .42, 7); cast(pram(wheel, up > 0), px, y - (hop > 0 ? 1 : 0), d); } cast(p, x, y, way);
} }
}
