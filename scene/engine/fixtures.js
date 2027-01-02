/* ---------- lamps. Each lamp is described once. When its power fails, its glass, its glow and its light go dark together ----------
   A lamp runs on SCENE.defaultPower unless it names another source. Without any source it always has power. Declare sources that can fail at the top of scene.js:
   const POWER = sources({GRID: (t) => 0 to 1, how much of it is out, BATTERY: null, ...});   null: it never fails
   const PORCH = fixture({
     power: POWER.BATTERY,     only if it isn't the default
     light: [52, .34],         the reach and strength of the light. It only shows after dark
     glow: [24, 21, 7],        the visible glow: half its width, half its height, its strength
     colour: WARMTH,           the colour of both
     flicker: (t) => 1 + ...,  the brightness now, if it changes
   });
   PORCH.shine(x, y, row, {much, reach})   shows the light on this frame. much: how far it is turned up, 0 to 1. reach: overrides the reach
   PORCH.paint(p, draw)                    paints the lit part of a drawing. Without power it becomes dark glass
   PORCH.carries(draw)                     ties other glowing things to the same power
   PORCH.on                                how much power there is, 0 to 1
   The strength can also be a function of much. docs/how-to/add-lamps.md has examples ---------- */
const ALWAYS = { name: 'ALWAYS', fails: null, out: 0 }, // Used if the scene has no power sources.
  SOURCES = [],
  sources = (all) => {
    SOURCES.push(...Object.entries(all).map(([name, fails]) => ({ name, fails, out: 0 })));
    return Object.freeze(Object.fromEntries(SOURCES.map((it) => [it.name, it])));
  },
  // Once a frame: how much of each source is out.
  powerNow = (t) => {
    for (const it of SOURCES) if (it.fails) it.out = clamp(it.fails(t));
  },
  isOut = (source) => source.out > 0.5;
let share = 1; // The share of power for whatever is being drawn at the moment (carries).
const fixture = (how = {}) => {
  const { light: [reach, strong] = [0, 0], glow = null, colour = WARMTH, flicker = () => 1 } = how;
  if ('power' in how && !SOURCES.includes(how.power)) {
    throw new Error(`A fixture in ${FILE} runs on something that this scene doesn't have`);
  }
  const turned = (strong, much) => (typeof strong === 'function' ? strong(much) : strong * much);
  const source = () => how.power || SCENE.defaultPower || ALWAYS; // This is looked up each time, because doors and windows exist before the scene's settings.
  const it = {
    get on() {
      return 1 - source().out;
    },
    carries(draw) {
      forNow(() => {
        share *= it.on;
        draw();
      });
    },
    shine(x, y, row, { much = 1, reach: far = reach } = {}) {
      const now = much * flicker(clock);
      it.carries(() => {
        if (glow) sheen(x, y, glow[0], glow[1], colour, turned(glow[2], now));
        if (far) light(x, y, far, colour, turned(strong, now) * NIGHT.lamps, row);
      });
    },
    paint(p, draw) {
      p.lit(draw, source());
    },
  };
  return it;
};
