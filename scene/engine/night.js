/* ---------- night: the colour sets themselves are swapped, a little at a time, so drawing costs the same as by day. Lamps and lit windows keep theirs ---------- */
const NIGHT = { on: false, at: -99, level: 0, no: 1, warp: null, tint: [0, 0, 0] }, DAY = {}, FADES = [];
// a set of colours that changes at night. live: the one that is drawn with. dark(colour, i): what becomes of each. keep(i): these stay as they are. plain: not touched by a warp. As they were by day they stay in DAY[name]
const fadesAtNight = (name, live, dark = moonlit, keep = null, plain = false) => {
  DAY[name] = live.slice();
  const it = { name, live, dark, keep, plain }, was = FADES.findIndex((f) => f.name === name);
  if (was < 0) FADES.push(it);
  else FADES[was] = it;
};
fadesAtNight(
  'things',
  LUT,
  (c, i) => i - 1 >> 3 === WALK ? moonlit(c).map((v, k) => v * 1.25 + [6, 9, 14][k]) : moonlit(c),
  (i) => i - 1 >> 3 === LAMP,
);
fadesAtNight('folk', FLUT, moonlit, (i) => i - 1 >> 3 === K.GLOW, true); // stone catches the moonlight; lamps keep their own
function nightfall(level) {
  NIGHT.level = level;
  NIGHT.no++; // whoever keeps a copy of some colours can see that they are out of date
  for (const { name, live, dark, keep, plain } of FADES) {
    DAY[name].forEach((v, i) => {
      const c = v && NIGHT.warp && !plain ? NIGHT.warp(v) : v;
      live[i] = !c || keep && keep(i) ? v : pack(mix(bytes(c), dark(v, i), level));
    });
  }
  SCENE.nightfallen();
}
function night(t) {
  const a = smooth(0, 5, t - NIGHT.at), level = NIGHT.on ? a : 1 - a, { tint = null, warp = null } = SCENE.mood(t);
  if (level === NIGHT.level && warp === NIGHT.warp && !tint && !NIGHT.tint[1]) return;
  NIGHT.tint = tint || [0, 0, 0];
  NIGHT.warp = warp;
  nightfall(level);
}
const FAINT = FLUT.map((c) => pack(mix([c & 255, c >> 8 & 255, c >> 16 & 255], rgb(0x7c6c84), .3))); // colours seen across a mile of evening air
fadesAtNight('far', FAINT);
