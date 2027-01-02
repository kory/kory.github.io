/* ---------- night: the tables of colours fade to darker ones, so drawing costs the same as by day. Lamps and lit windows keep their colours ---------- */
// lamps: how far lamps are turned on, such as headlights and porch lights. They are on after dark and in the rain (weather.js).
const NIGHT = { on: false, at: -99, level: 0, far: 0, seen: 0, lamps: 0, no: 1, warp: null },
  DAY = {},
  FADES = [];
// Registers a list of colours that changes at night. live: the list that is used for drawing. dark(colour, i): the colour at night. keep(i): colours that don't change. plain(i): colours that a dream doesn't affect. DAY[name] keeps the original colours.
const fadesAtNight = (name, live, dark = moonlit, keep = null, plain = () => false) => {
  DAY[name] = live.slice();
  const it = { name, live, dark, keep, plain },
    was = FADES.findIndex((f) => f.name === name);
  if (was < 0) FADES.push(it);
  else FADES[was] = it;
};
const isFolk = (i) => madeOf(i) >= K.SKINA; // The materials of people and animals (colours.js).
fadesAtNight(
  'paints',
  LUT,
  (c, i) => (madeOf(i) === WALK ? moonlit(c).map((v, k) => v * 1.25 + [6, 9, 14][k]) : moonlit(c)),
  (i) => [LAMP, K.GLOW].includes(madeOf(i)),
  isFolk,
); // Stone catches the moonlight, and lamps keep their colour. People look normal in a dream.
function nightfall(level) {
  NIGHT.level = level;
  NIGHT.no++; // Changes whenever the colours do, so that copies can be updated.
  for (const { name, live, dark, keep, plain } of FADES) {
    DAY[name].forEach((v, i) => {
      const c = v && NIGHT.warp && !plain(i) ? NIGHT.warp(v) : v;
      live[i] = !c || (keep && keep(i)) ? v : madeLike(v, pack(mix(bytes(c), dark(v, i), level)));
    });
  }
}
// Day and night change within DUSK_TAKES seconds. If they are switched again meanwhile, the change turns round from its current state and never jumps.
const DUSK_TAKES = 5;
function turnNight(on) {
  // Returns false if it is already changing in that direction.
  if (NIGHT.on === on) return false;
  NIGHT.on = on;
  NIGHT.at = clock;
  return true;
}
function night(t) {
  const dt = clamp(t - NIGHT.seen, 0, DUSK_TAKES),
    goal = +NIGHT.on,
    { warp = null } = SCENE.mood(t);
  NIGHT.seen = t;
  NIGHT.far = t - NIGHT.at > DUSK_TAKES ? goal : clamp(NIGHT.far + (goal ? dt : -dt) / DUSK_TAKES);
  const level = smooth(0, 1, NIGHT.far);
  powerNow(t); // This comes from fixtures.js.
  if (level === NIGHT.level && warp === NIGHT.warp) return;
  NIGHT.warp = warp;
  nightfall(level);
}
const FAINT = LUT.map((c) =>
  pack(mix([c & 255, (c >> 8) & 255, (c >> 16) & 255], rgb(0x7c6c84), 0.3)),
); // Colours as they look through a mile of evening air.
fadesAtNight('far', FAINT);
// Whether it is dark where the visitor is. Their clock and time zone are enough to estimate this. In summer, days are longer. North of the equator, clocks are ahead in July, and south of it in January. Where clocks never change, the seasons hardly differ.
const darkOutside = (now = new Date()) => {
  const year = now.getFullYear(),
    january = new Date(year, 0, 1).getTimezoneOffset(),
    july = new Date(year, 6, 1).getTimezoneOffset();
  const forward = (Math.max(january, july) - now.getTimezoneOffset()) / 60,
    june = Math.cos(((now - new Date(year, 5, 21)) / 864e5 / 365.25) * TURN);
  const halfDay = 6.1 + june * (january > july ? 1.9 : january < july ? -1.3 : 0.5),
    dusk = 0.4;
  return Math.abs(now.getHours() + now.getMinutes() / 60 - forward - 12.2) > halfDay + dusk;
};
// Colours for something with its own light after dark, such as a lit cabin. much: how far they return to the daytime colours, from 0 to 16. tint, warm: how far they shift towards the colour of that light.
const LITINKS = new Map();
const litInks = (much, tint = 0, warm = 0) => {
  const key = [(much |= 0), tint, warm].join();
  if (much < 1) return LUT;
  let it = LITINKS.get(key);
  if (it?.night !== NIGHT.no) {
    const inks = LUT.map((c, v) =>
      v ? blend(c, warm ? blend(DAY.paints[v], tint, warm) : DAY.paints[v], much) : 0,
    );
    LITINKS.set(key, (it = Object.assign(inks, { night: NIGHT.no })));
  }
  return it;
};
