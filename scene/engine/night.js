/* ---------- night: the colour sets themselves are swapped, a little at a time, so drawing costs the same as by day. Lamps and lit windows keep theirs ---------- */
// lamps: how far the lamps are on: headlights, lights on ships and porches. After dark, and in the rain as well (weather.js)
const NIGHT = { on: false, at: -99, level: 0, far: 0, seen: 0, lamps: 0, no: 1, warp: null }, DAY = {}, FADES = [];
// a set of colours that changes at night. live: the one that is drawn with. dark(colour, i): what becomes of each. keep(i): these stay as they are. plain(i): not touched by a warp. As they were by day they stay in DAY[name]
const fadesAtNight = (name, live, dark = moonlit, keep = null, plain = () => false) => {
  DAY[name] = live.slice();
  const it = { name, live, dark, keep, plain }, was = FADES.findIndex((f) => f.name === name);
  if (was < 0) FADES.push(it);
  else FADES[was] = it;
};
const isFolk = (i) => madeOf(i) >= K.SKINA; // the materials of people and animals (colours.js)
fadesAtNight(
  'paints',
  LUT,
  (c, i) => madeOf(i) === WALK ? moonlit(c).map((v, k) => v * 1.25 + [6, 9, 14][k]) : moonlit(c),
  (i) => [LAMP, K.GLOW].includes(madeOf(i)),
  isFolk,
); // stone catches the moonlight; lamps keep their own. People stay as they are in a dream
function nightfall(level) {
  NIGHT.level = level;
  NIGHT.no++; // whoever keeps a copy of some colours can see that they are out of date
  for (const { name, live, dark, keep, plain } of FADES) {
    DAY[name].forEach((v, i) => {
      const c = v && NIGHT.warp && !plain(i) ? NIGHT.warp(v) : v;
      live[i] = !c || keep && keep(i) ? v : madeLike(v, pack(mix(bytes(c), dark(v, i), level)));
    });
  }
  SCENE.nightfallen();
}
// day and night change places in DUSK_TAKES seconds, from wherever the light is just now. Asked again in between, it goes on as it was, or turns round: it never starts over and never jumps
const DUSK_TAKES = 5;
function turnNight(on) { // false if it is on its way there already
  if (NIGHT.on === on) return false;
  NIGHT.on = on;
  NIGHT.at = clock;
  return true;
}
function night(t) {
  const dt = clamp(t - NIGHT.seen, 0, DUSK_TAKES), goal = +NIGHT.on, { warp = null } = SCENE.mood(t);
  NIGHT.seen = t;
  NIGHT.far = t - NIGHT.at > DUSK_TAKES ? goal : clamp(NIGHT.far + (goal ? dt : -dt) / DUSK_TAKES);
  const level = smooth(0, 1, NIGHT.far);
  powerNow(t); // fixtures.js
  if (level === NIGHT.level && warp === NIGHT.warp) return;
  NIGHT.warp = warp;
  nightfall(level);
}
const FAINT = LUT.map((c) => pack(mix([c & 255, c >> 8 & 255, c >> 16 & 255], rgb(0x7c6c84), .3))); // colours seen across a mile of evening air
fadesAtNight('far', FAINT);
// is it dark where the visitor is? Their clock and time zone say enough, nobody has to be asked for a place. Days are long in summer: north of the equator that is where clocks go forward by July, south of it by January, and where they never do the seasons hardly differ
const darkOutside = (now = new Date()) => {
  const year = now.getFullYear(),
    january = new Date(year, 0, 1).getTimezoneOffset(),
    july = new Date(year, 6, 1).getTimezoneOffset();
  const forward = (Math.max(january, july) - now.getTimezoneOffset()) / 60,
    june = Math.cos((now - new Date(year, 5, 21)) / 864e5 / 365.25 * TURN);
  const halfDay = 6.1 + june * (january > july ? 1.9 : january < july ? -1.3 : .5), dusk = .4;
  return Math.abs(now.getHours() + now.getMinutes() / 60 - forward - 12.2) > halfDay + dusk;
};
// the colours for whatever has a light of its own after dark, a cab with its lamp on, say: part of the way back to how they look by day. much: how far, 0 to 16. tint, warm: and how far towards the colour of that light
const LITINKS = new Map();
const litInks = (much, tint = 0, warm = 0) => {
  const key = [much |= 0, tint, warm].join();
  if (much < 1) return LUT;
  let it = LITINKS.get(key);
  if (it?.night !== NIGHT.no) {
    const inks = LUT.map((c, v) => v ? blend(c, warm ? blend(DAY.paints[v], tint, warm) : DAY.paints[v], much) : 0);
    LITINKS.set(key, it = Object.assign(inks, { night: NIGHT.no }));
  }
  return it;
};
