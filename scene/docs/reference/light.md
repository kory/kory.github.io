# Light, night and weather

## Light

| Function                                         | Use                                                                                          |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `halo(x, y, rx, ry, colour, strength, row)`      | A visible glow that lights its surroundings.                                                 |
| `sheen(x, y, rx, ry, colour, strength)`          | A visible glow that lights nothing. Use it for anything that blinks.                         |
| `gleam(x, y, colour, strength)`                  | One glowing dot.                                                                             |
| `beam(x, y, long, wide, colour, strength)`       | The cone of a headlight.                                                                     |
| `light(x, y, reach, colour, strength, row)`      | Light without a visible source.                                                              |
| `torch(x, y, reach, colour, strength, row, way)` | Light in one direction: -1 is left, 1 is right.                                              |
| `beacon(x, y, reach, colours, strength, row)`    | A rotating light.                                                                            |
| `casts((t) => [...])`                            | A distant light such as the moon. The fields are listed at `FARLIGHT` in `engine/lights.js`. |

`row` is the row where the lamp touches the ground. Colours from `ink`, `pack` or `tint` work for all of them.

## Lamps

`fixture({power, light, glow, colour, flicker})` describes a lamp once. The [guide to lamps](../how-to/add-lamps.md) shows how to use it.

| Method                                 | Use                                            |
| -------------------------------------- | ---------------------------------------------- |
| `lamp.shine(x, y, row, {much, reach})` | Shows the light on this frame. `much` dims it. |
| `lamp.paint(p, draw)`                  | Paints the lit part of a drawing.              |
| `lamp.carries(draw)`                   | Ties other glowing things to the same power.   |
| `lamp.on`                              | How much power there is, from 0 to 1.          |

`sources({NAME: (t) => share, ...})` declares power sources. Each function returns how much of the source is out.

## Night

`NIGHT.on` says whether it is or will be night, and `NIGHT.level` goes from 0 to 1 during the 5 seconds of dusk. `NIGHT.lamps` is the level of street lamps and headlights, which also come on in the rain. `turnNight(on)` switches between day and night.

A scene defines the times of day that gags can ask for:

```js
const TIME = times({
  NIGHT: { now: () => NIGHT.on, picture: MOONPICTURE, says: 'COME BACK AT NIGHT.' },
});
```

## Weather

The scene decides about the weather with the [settings](scene-settings.md) `raining` and `windy`. The engine calculates the consequences and keeps them in `WEATHER`, with values from 0 to 1.

| Field            | Meaning                              |
| ---------------- | ------------------------------------ |
| `WEATHER.rain`   | how hard it is raining at the moment |
| `WEATHER.rained` | how wet the ground is                |
| `WEATHER.storm`  | how far a downpour has built up      |
| `WEATHER.flood`  | how far the street is under water    |

`wind(x, t)` is the strength of the wind at a place, from 0 to 1 in a breeze and up to 4 in a storm. `flagInWind(x, t)` and `adrift()` help with flags and with light things that fall.

## Sound

`kit/sound.js` adds a button that turns on music, rain and wind. Sound is always off at first. Each call of `music({...}, much)` in the scene adds a tune, and `much()` returns how loud it should be. The engine fades it out in the rain. All sounds are generated in the browser, and no audio files are needed.
