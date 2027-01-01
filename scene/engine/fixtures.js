/* ---------- lamps. Each is described once. When its source of power fails, it goes dark: what is painted of it, its glow, and the light it gives. Nobody else has to think of it
   A lamp that doesn't say what it runs on has power, always. A scene can have sources that fail, and say which of them is the default, at the top of scene.js:
   const POWER = sources({GRID: (t) => 0 to 1, how much of it is out, BATTERY: null, ...});   null: it never fails
   setting({defaultPower: POWER.GRID, ...});
   const PORCH = fixture({
     power: POWER.BATTERY,     if it isn't the default
     light: [52, .34],         how far it reaches, and how strong it is. After dark only
     glow: [24, 21, 7],        the glow around it, if one can see that: how wide, how high, how strong
     colour: WARMTH,           what colour both of them are
     flicker: (t) => 1 + ...,  how bright it is just now, if it isn't steady
   });
   PORCH.shine(x, y, row, {much, reach})   here it is, on this frame. much: how far it is turned up, 0 to 1. reach: if this one reaches further than the others
   PORCH.paint(p, draw)                    the part of a drawing, or of a painted sheet, that is lit. Without power it is dark glass
   PORCH.carries(draw)                     anything else that shines with it: halo, sheen, light, stencil
   PORCH.on                                how much power it has, 0 to 1
   strong can also be a function of much, if it isn't simply that much of it ---------- */
const ALWAYS = { name: 'ALWAYS', fails: null, out: 0 }, // for a scene that doesn't say anything about power
  SOURCES = [],
  sources = (all) => {
    SOURCES.push(...Object.entries(all).map(([name, fails]) => ({ name, fails, out: 0 })));
    return Object.freeze(Object.fromEntries(SOURCES.map((it) => [it.name, it])));
  },
  // once a frame: how much of each is out
  powerNow = (t) => {
    for (const it of SOURCES) if (it.fails) it.out = clamp(it.fails(t));
  },
  isOut = (source) => source.out > .5;
let share = 1; // how much power there is for what is being drawn just now (carries)
const fixture = (how = {}) => {
  const { light: [reach, strong] = [0, 0], glow = null, colour = WARMTH, flicker = () => 1 } = how;
  if ('power' in how && !SOURCES.includes(how.power)) {
    throw new Error(`A fixture in ${FILE} runs on something that this scene doesn't have`);
  }
  const turned = (strong, much) => typeof strong === 'function' ? strong(much) : strong * much;
  const source = () => how.power || SCENE.defaultPower || ALWAYS; // looked up every time: doors and windows are there before the scene is
  const it = {
    get on() {
      return 1 - source().out;
    },
    carries(draw) {
      const was = share;
      share = was * it.on;
      draw();
      share = was;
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
