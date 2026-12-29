/* ---------- one graphics card, delivered: two black cars, an armoured truck, two men in sunglasses, a velvet cushion and a leather jacket ---------- */
const DELIVERY = stops(18), PARCEL = {x: 0, home: 0, at: -99}, CHIP = pack([122, 255, 132]), HANDOVER = 8.4, PLUGGED = 20.6;
const escort = portrait(72, 32, p => wagon(p, 70, DARK)), armoured = drawing(112, 58, 4, 50, p => {   // boxy, riveted, and far too big for what's in it
  p.poly([[0, -8], [0, -20], [4, -23], [10, -36], [26, -36], [26, -8]], K.GREY, (x, y) => 2.6 - (y + 20) * .03); p.poly([[6, -24], [11, -34], [16, -34], [16, -24]], K.INK, 2); p.box(18, -34, 25, -24, K.INK, 2); p.line(8, -26, 13, -33, K.SNOW, 4); p.box(17, -36, 18, -8, K.INK, 1); p.box(20, -20, 23, -19, K.SNOW, 5); p.box(-1, -16, 2, -12, K.GLOW, 7); p.box(-2, -10, 28, -6, K.INK, 2);
  p.box(27, -44, 104, -8, K.GREY, (x, y) => 2.2 - (y + 30) * .02); p.box(27, -45, 104, -43, K.GREY, 5); p.box(27, -11, 104, -10, K.MOSS, 7); p.box(27, -8, 104, -5, K.INK, 1.4); for (let x = 29; x < 104; x += 5) { p.put(x, -41, K.SNOW, 5); p.put(x, -9, K.SNOW, 4); } p.box(98, -40, 99, -16, K.INK, 1); p.box(102, -38, 104, -18, K.INK, 2);
  letters('HANDLE WITH VRAM', 34, -19, (u, v) => p.put(u, v, K.MOSS, 7)); p.box(103, -18, 105, -14, K.RED, 5); tyres(p, [15, 78, 92], -5.4, 6, null, [3.2, K.GREY, 4], [K.INK, 1.6]);
});
const agent = hair => ({h: 28, top: K.INK, leg: K.INK, skin: hair === K.BLOND ? K.SKINA : K.SKINC, hair, shades: 1}), AGENTS = [agent(K.INK), agent(K.BLOND)], COURIER = [28, 31, 36].map(h => ({h, top: K.INK, leg: K.INK, skin: K.SKINE, hair: K.GREY, silver: 1, leather: 1, slim: 1.2, push: 1}));   // the boss brings it himself, in the jacket. Three sizes: he comes closer
const NVIDIA = (dots => drawing(Math.max(...dots.map(d => d[0])) + 1, Math.max(...dots.map(d => d[1])) + 1, 0, 0, p => { for (const [x, y] of dots) p.d[y * p.w + x] = 1; }))(pattern(['......###########', '......###########', '...###.....######', '.##...####...####', '##..##....##..###', '#..#..###..##..##', '##..#.###.##..###', '.##..####....####', '...##.......#####', '......###########', '......###########'])), LOGO = pack([118, 200, 20]);
const founder = sheet(32, 46, 13, 42, (p, f) => {      // face to face: short silvering hair, black glasses, the big grin and the leather jacket. f: 0 holding it out, 1 hands free, 2 a blink
  const J = K.INK; for (const k of [-1, 1]) { p.tube(k * 2, -14, k * 2.3, -2, 2, 1.7, J, k < 0 ? 2.6 : 1.8); p.box(k * 2.4 - 2, -2, k * 2.4 + 2, 0, J, 1); }
  p.tube(-3.8, -23, -5.8, -18.4, 1.9, 1.6, J, 3); p.tube(-5.8, -18.4, f ? -4.8 : -2, f ? -14.4 : -16.4, 1.5, 1.3, J, 2.6); p.ell(f ? -4.6 : -.6, f ? -13.2 : -16.2, 1.3, 1.3, K.SKINE, 5.4);
  p.poly([[-5, -24], [5, -24], [4.8, -13], [-4.8, -13]], J, 2.4); p.poly([[-1.6, -24], [2, -24], [.4, -18]], J, .4); p.box(-1, -26, 2, -23, K.SKINE, 4); p.poly([[-4, -25], [-1.4, -25], [-.6, -20], [-3, -22]], J, 4.4); p.poly([[4.6, -25], [2, -25], [1, -20], [3.6, -22]], J, 3.8);          // the collar, open over a black shirt
  p.line(0, -19, 0, -13, K.GREY, 5); p.line(-4, -20, -3, -17, K.GREY, 2.6); p.line(3, -19, 4, -17, K.GREY, 2); p.put(-3, -22, K.SNOW, 6); p.put(3, -22, K.SNOW, 5); p.box(-4, -14, 5, -13, K.GREY, 2.4); p.put(-6, -20, K.GREY, 4);                                               // zip and shine
  p.tube(3.8, -23, 6, -18.8, 1.9, 1.6, J, 2.4); if (f) { p.tube(6, -18.8, 9, -21.6, 1.5, 1.3, J, 3); p.ell(9.6, -22.6, 1.4, 1.4, K.SKINE, 6); } else { p.tube(6, -18.8, 8.4, -16.4, 1.5, 1.3, J, 3); p.ell(9.4, -16, 1.3, 1.3, K.SKINE, 5.6); }
  const dye = {d: [K.INK, 5], g: [K.GREY, 1], s: [K.GREY, 4], f: [K.SKINE, 6], l: [K.SKINE, 7], k: [K.SKINE, 4], b: [K.INK, 2], r: [K.INK, 7], e: f === 2 ? [K.SKINE, 3] : [K.BROWN, 0], w: [K.SNOW, 7]};   // the face, dot by dot
  ['...gsggs...', '..gsgsgsgg.', '.dgsggsggsd', '.dggdgdggdd', '.dgffffffgd', '.dffffffffd', '.frrrffrrrf', 'kflelrrlelf', 'kfgggffgggk', '.ffffkkffff', '.ffwwwwwwf.', '..ffffffff.', '...kffffk..'].forEach((row, y) => [...row].forEach((c, x) => { if (dye[c]) p.put(x - 5, y - 38, ...dye[c]); }));
});
function parcel(x, y, strong) {                      // five dots wide. It hums
  const n = NIGHT.level; halo(x, y - 2, 15 + 8 * strong, 12 + 6 * strong, CHIP, 4 + 5 * strong + 3 * n + Math.sin(clock * 3)); fill(x - 3, x + 3, y - 5, y, folk(K.INK, 2)); for (const u of [-2, 1]) fill(x + u, x + u + 1, y - 4, y - 1, CHIP); fill(x - 1, x + 1, y - 5, y - 4, CHIP);
}
// if it was ordered, it knows the address, and stops by itself.
const guarded = driveBy('gputruck', 24), hauled = driveBy('gputruck', 45, cast, [104, -16]);
function convoy(x, y, bump, L) {
  PARCEL.x = x + L; zone('gputruck', x, y - 40, x + 256, y); if (CONVOY.due && x < W - 20) { CONVOY.due = false; CLICK.gputruck({n: 'gputruck', z: zoneOf('gputruck')}); }
  delivering(clock, L, 1, true);
  const a = clock - DELIVERY.at, blink = clock * 1.4 & 1; for (const at of [0, 190]) guarded(escort, x + at, y, bump, L);
  hauled(armoured, x + 78, y, -bump, L); for (const [u, k] of [[30, 0], [220, 1]]) { const c = blink ^ k ? CHIP : BEAM; dots(x + u, y - 24 + bump, [[0, 0], [1, 0], [2, 0]], c); sheen(x + u + 1, y - 24, 8, 6, c, 5 + 4 * NIGHT.level); }
  stencil(NVIDIA, x + 135, y - 40 - bump, LOGO); words('NVIDIA', x + 132, y - 27 - bump, NIGHT.level ? pack([236, 244, 236]) : folk(K.SNOW, 7)); if (NIGHT.level) halo(x + 143, y - 34, 24, 14, LOGO, 5 * NIGHT.level);
  delivering(clock, L, 1);
}
// the three of them: over to the path and back
const ERRANDS = [[AGENTS[0], 0, 486, 367, 1], [null, .4, 447, 393, 1], [AGENTS[1], .8, 498, 365, 1]];
function delivering(t, L, stage, hidden) {           // hidden: the first few steps, still behind the truck
  const a = t - DELIVERY.at; if (a < 1.3 || a > DELIVERY.stay - .6) return; const rear = PARCEL.x + 184;
  ERRANDS.forEach(([who, late, ex, ey, look], i) => {
    const out = clamp((a - 1.4 - late) / 4), back = clamp((a - 13 - late * .5) / 3.6), q = out - back; if (q <= 0) return; const spot = route([[rear - 16, 333], [rear + 5, 335], [494, 346], [486, 363], ...(who ? [] : [[456, 368]]), [ex, ey]], 1.4).at(q), at = onStage(spot, L, stage); if (!at || stage === 1 && spot.leg > 1 === !!hidden) return;
    const {x, y} = at, o = who || COURIER[stage - 1], stands = q === 1, d = stands ? (i === 1 ? look : look * (Math.sin(t * 1.1 + i * 2) > -.3 ? 1 : -1)) : spot.d * (back > 0 ? -1 : 1), p = !stands ? striding(o, spot.s) : i === 1 ? founder(t % 3.7 < .16 ? 2 : a < HANDOVER ? 0 : 1) : pose(o, -1, person);
    if (i === 1) lamp(x, y - 13, 40, .5, y + 6); place(p, x, y, d, 346, L, .4, 6); zoneAt(i === 1 ? 'courier' : 'agent' + i, x, y, 6, o.h, 1);
    if (i === 1 && a < HANDOVER) { const hx = stands ? x + 7 : x + d * p.hand[0] + d * 2, hy = stands ? y - 18 : y + p.hand[1]; for (const v of [0, 1, 2]) fill(hx - 4, hx + 5, hy + v, hy + v + 1, folk(K.RED, 5 - v)); put(hx - 4, hy + 3, folk(K.GOLD, 7)); put(hx + 4, hy + 3, folk(K.GOLD, 7)); parcel(hx, hy, 0); }
  });
}
function collection(t, L) {                          // they live by his feet ever after, and the dog runs past in front of them
  const a = t - DELIVERY.at, y = 391 + oy; if (a >= 14.4 && a < 60 && PARCEL.at !== DELIVERY.at) { PARCEL.at = DELIVERY.at; PARCEL.home++; } ages(t, () => { for (let i = 0; i < Math.min(4, PARCEL.home); i++) parcel(482 + i * 7 - L, y - 1 + (i & 1), 0); });
}
function myPrecious(t, L) {                          // the new one floats over, and is held up to the light
  const a = t - DELIVERY.at, x = 470 - L, y = 391 + oy; if (a < HANDOVER || a >= 14.4) return;
  const over = smooth(0, 1, a - HANDOVER), down = smooth(13.4, 14.4, a), up = over * (1 - down); parcel(lerp(lerp(461, 470, over), 482 + Math.min(3, PARCEL.home) * 7, down) - L, y - lerp(18, 19, over) * (1 - down) - 1 - Math.sin(t * 2) * up, up);
  if (up > .5) for (let i = 0; i < 9; i++) { const r = i / 9 * TURN + t * .35; streak(x + Math.cos(r) * 9, y - 22 + Math.sin(r) * 9, x + Math.cos(r) * 25, y - 22 + Math.sin(r) * 25, CHIP, 4.6 * up, 0); }
}
const DIMMED = shader(`uniform sampler2D PICTURE; uniform vec2 FROM; uniform float CALM, OUT; void main() { vec2 d = vec2(P) - FROM; float far = clamp((length(d * vec2(1, 1.1)) - 24.) / 46., 0., 1.), k = 1. - max(CALM * far, OUT); if (k > .992) discard; paint(texelFetch(PICTURE, P, 0).rgb * vec3(k, k, min(1., k + .055)), 1.); SAMEGLOW; }`);
function dimming(t, L) {                              // the world goes quiet and dark around the two of you while you hold it, and darker still when you plug it in. Slowly, both times
  const a = t - DELIVERY.at, calm = a > 0 && a < 16 ? during(a - 7, 7.2, 1.2, 1.4) * .6 : 0, out = brownout(t) * .68; if (calm < .01 && out < .01) return; const x0 = 461 - L, y0 = 372 + oy - NARROW;
  wash(DIMMED, {FROM: [x0, y0], CALM: calm, OUT: out});
}
const receiving = t => t - DELIVERY.at > 2 && t - DELIVERY.at < 16;   // no time for the dog just now
const brownout = t => { const a = t - DELIVERY.at; return !DELIVERY.hot && a > PLUGGED && a < PLUGGED + 5 ? during(a - PLUGGED, 4.4, .5, 1.4) : overloaded(t); };   // and then he plugs it in
// it only comes when it is sent for
const CONVOY = {wait: 18, speed: 58, draw: convoy, long: 265};
onto('pavement', (t, L) => delivering(t, L, 2)); onto('path', (t, L) => delivering(t, L, 3)); onto('path', collection); onto('hands', myPrecious); onto('light', dimming);
gag('kory', {
  hint: `${TAP} THAT GUY 3 TIMES. HE NEEDS A GPU.`, clicks: 3, before: [speak], busy: speak, on: () => sentFor(CONVOY) || clock < DELIVERY.at + Math.max(DELIVERY.stay, PLUGGED + 5) || clock < MELT.at + MELT.stay,
  during(e) { if (GUEST.next.includes(CONVOY)) say('TRACKING SAYS: ANY SECOND NOW.', e.n); else if (!CONVOY.due && !playing(DELIVERY)) speak(e); },
  start({n}) { summon(CONVOY); say(PARCEL.home ? 'ONE MORE GPU. FOR THE KIDS.' : 'OK, FINE. I ORDERED A GPU.', n); hush(); },
});
gag('gputruck', {
  rides: CONVOY, on: () => clock < DELIVERY.at + DELIVERY.stay, during: 'NOTHING TO SEE HERE. 24 GB OF NOTHING.',
  start({n, z}) {
    const you = zoneOf('kory'), wait = pullUp(DELIVERY, z.x0, you ? middle(you) - 164 : 40, 58), first = DELIVERY.first = !DELIVERY.first, hot = DELIVERY.hot = PARCEL.home % 2 === 1; say('MAKE WAY! GPU COMING THROUGH!', n);
    play([['pup', 'WOOF! WOOF! WOOF!', .4], ['agent0', 'SECTOR CLEAR.', 1.7], ['pup', 'IS IT FOR ME? IS IT FOR ME?', 3.7], ['agent0', 'DOG NOT CLEAR. REPEAT: DOG NOT CLEAR.', 8], ['pup', 'WOOF! WOOF!', 12.6], ['courier', first ? 'THE MORE YOU BUY, THE MORE YOU SAVE.' : 'BACK SO SOON? THE MORE YOU BUY...', 5.8], ['kory', first ? 'ONLY 14 MONTHS LATE. IT IS BEAUTIFUL.' : 'THIS ONE IS FOR WORK.', 10.6], ['agent2', 'THE PACKAGE IS HOME. MOVE OUT.', 14.4], ['kory', 'OK. PLUGGING IT IN...', 18.4], ...(hot ? [] : [[kidsVoice(), 'DAAAD! THE LIGHTS!', PLUGGED + 1.2], ['kory', 'WORTH IT.', PLUGGED + 4.2]])], wait); if (hot) tooMany(wait + PLUGGED);   // the first one takes the lights out, the second one the snow
  },
});
clicks({
  courier: lines('THE MORE YOU BUY, THE MORE YOU SAVE.', 'IT JUST WORKS.', 'YES. ALWAYS THIS JACKET.'),
  agent: lines('...', 'I WAS NEVER HERE.', 'STEP AWAY FROM THE TENSOR CORES.'),
});
