# How to add lamps and power failures

Describe each lamp once with `fixture`, and then say on every frame where it is.

```js
const PORCH = fixture({ light: [52, 0.34], glow: [24, 21, 7] });

onto('lawn', (t, L) => PORCH.shine(300 - L, 232 + oy, 246 + oy));
```

`light` holds the reach of the light in dots and its strength. `glow` describes the visible glow around the lamp: half its width, half its height, and its strength. The third argument of `shine` is the row where the lamp's base touches the ground. The engine needs it to decide what is in front of the lamp and what is behind it.

The light only shows after dark and in the rain. Use values from about 9 to 12 for a strong glow, because a stronger one hides the lamp itself.

## Make the glass go dark

If the lamp is part of a drawing, paint its glass through the fixture:

```js
const lampArt = drawing(12, 30, 6, 28, (p) => {
  p.box(-1, -20, 1, 0, K.INK, 3);
  PORCH.paint(p, (p) => p.box(-3, -26, 3, -20, K.GOLD, 7));
});
```

Without power, the engine paints those dots as dark glass.

## Add power sources that can fail

Declare the sources in the scene's `scene.js`. Each has a function that returns how much of it is out, from 0 to 1. Use `null` for a source that never fails.

```js
const POWER = sources({ GRID: (t) => (playing(BLACKOUT, t) ? 1 : 0), BATTERY: null });
setting({ defaultPower: POWER.GRID });
```

Every fixture now runs on the grid unless it says otherwise. Give the exceptions their own source, for example `fixture({ power: POWER.BATTERY, light: [14, .3] })` for a phone. The build fails if a fixture names a source that doesn't exist.

## Add light without a lamp

`halo(x, y, rx, ry, colour, strength)` paints a glow and lights its surroundings. `light(x, y, reach, colour, strength, row)` adds light without a visible glow. `sheen` takes the same arguments as `halo` and doesn't light anything.

Use `sheen` for anything that blinks. Light on the surroundings must never flash, because flashing can trigger seizures in people with photosensitive epilepsy. As a rule, keep every flicker below three changes per second.
