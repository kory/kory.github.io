# Scene settings

`setting({...})` tells the engine about a place. Call it in `scene.js`. Every field has a default, and nested objects are merged, so you only list what differs. In the `--dev` build, an unknown field is an error.

Distances are in dots. Heights are rows of the scene, counted from the top.

## Size and view

| Field                  | Meaning                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| `left`, `wide`, `tall` | The left edge, the width and the height of the world.                    |
| `horizon`, `water`     | The row of the horizon, and how many rows of water lie below it.         |
| `zoom(w, h)`           | How many pixels of the screen make up one dot.                           |
| `least`                | The smallest width of the view.                                          |
| `sit()`                | Where the view is at first and how far it can move: `{home, reach, oy}`. |
| `parallax`             | How much faster the middle ground and the foreground move than the sky.  |
| `resized()`            | Runs after the window has changed its size.                              |
| `beside(side, h, px)`  | What to show next to the view on a very wide screen.                     |

## Painting

| Field                          | Meaning                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------- |
| `paint(t, view)`               | Paints one frame. `view` contains `L`, `M`, `N`, `midShift` and `nearShift`. |
| `eachFrame()`                  | Updates anything on the page outside the canvas.                             |
| `pictures`, `loaded(pictures)` | Pictures to load at the start, and what to do with them.                     |
| `shaders()`                    | The shaders that the first frame needs.                                      |

## Light

| Field                   | Meaning                                                                         |
| ----------------------- | ------------------------------------------------------------------------------- |
| `sun()`, `moon()`       | The positions of the sun and the moon as `[x, row]`.                            |
| `sunlight`, `moonlight` | The properties of their light, described below.                                 |
| `mood(t)`               | Returns `{warp}`, a function that changes every colour.                         |
| `gloom(t)`, `gloomy`    | How much of the town's general glow is missing at night, and from which row on. |
| `defaultPower`          | The power source of every lamp that doesn't name one.                           |

Both lights have the same fields. `colour` is red, green and blue from 0 to 1. `strong` sets the brightness of lit edges, and `gilt` sets how much of the colour they take on. `fronts` and `lights` say how much colour and light reaches surfaces that face the visitor. `shadows` is the darkness of shadows from 0 to 1, and `high` is the angle above the horizon in degrees. `reach` is the distance to the side at which the light has lost half its strength. `wide`, `low` and `halo` describe the visible sun: its radius, how far it sinks at nightfall, and the size of its glow.

## Weather

| Field              | Meaning                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| `raining(t)`       | 0 for dry, 1 for rain, 2 for a downpour that floods the street.             |
| `leaks(t)`         | How far the street is flooded without rain, from 0 to 1.                    |
| `murky(t)`         | How dirty the water is, from 0 to 1.                                        |
| `windy(t)`         | The strength of the wind: 0 is a breeze, 1 a gale, 1.5 a storm.             |
| `smooth`, `floods` | The materials that shine when wet, and those that can be flooded.           |
| `haze`             | The distances in metres where the fog begins and where it hides everything. |
| `lost`             | A pattern for the names of things that nobody can click in the fog.         |
| `gap()`            | A hole in the rain clouds as `[x, row, width]`.                             |
| `drift`            | Where clouds start again after leaving the picture.                         |
| `bend(y)`          | How far leaves at that height move in the wind.                             |

## Street and people

| Field                     | Meaning                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `pavements`               | The pavements, the far one first: `[{y, shade, doorShade}]`.                                                                                   |
| `walk`                    | Where people out for a walk begin, and the distance after which they start again.                                                              |
| `strollers`               | The largest number of people out for a walk on each side of the street.                                                                        |
| `road`                    | `{y, from, nearer, kerb}`: the row of the road, where vehicles appear, how much closer the second lane is, and where the gaps for parking are. |
| `commuter`                | The name of an ordinary car.                                                                                                                   |
| `ground`                  | The open ground that the sun warms: `{top, deep, takes, near}`.                                                                                |
| `mind(t, x, d, ahead, y)` | Returns `'wait'` or `'hurry'` if a walker should react to something special.                                                                   |
| `carry(...)`              | Draws what people out for a walk hold in their hands.                                                                                          |
| `walkable`                | Where people can walk. See below.                                                                                                              |

`walkable` has these fields:

| Field        | Meaning                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| `area`       | The ground that people can reach, as `[left, far, right, near]`.                                        |
| `toll(x, y)` | The cost of walking there. Use 1 normally, less for pavements and more for the road. The minimum is .6. |
| `sheets()`   | The painted sheets whose objects people walk around: `[[sheet, rows to add], ...]`.                     |
| `solid()`    | Other obstacles, as a list of boxes.                                                                    |
| `row(y)`     | Converts a row of the screen to a row on the ground.                                                    |
| `floors`     | The layers that people are drawn on, from back to front: `[{layer, to, up}]`.                           |
| `slide(y)`   | 0 where the ground moves like the middle ground, 1 where it moves like the foreground.                  |
| `zones`      | The zones in which a gag makes the leaves in front of it thinner.                                       |

## Gags and speech

| Field                                          | Meaning                                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `zones`, `homes`                               | The named zones, and the name of the one in which the houses stand.                                                             |
| `atOnce`                                       | The largest number of gags at the same time. The default is 3.                                                                  |
| `book`                                         | The name under which the browser stores the gags that a visitor has found.                                                      |
| `greetings`                                    | What people say when they have no lines of their own.                                                                           |
| `hello`, `busy`, `soaked`, `cannot`, `turning` | Standard answers of a gag: when it starts late, has to wait, is rained off, can't start here, or its vehicle has to turn round. |
| `opens`                                        | The first line of every visit, as `[who, what]`.                                                                                |
| `hosts`, `shy`                                 | Who gives hints, and a pattern for names that are never mentioned.                                                              |
| `mixed`                                        | A pattern for names whose lines come in random order.                                                                           |
| `signs`                                        | The elements of the page that speech bubbles keep clear of.                                                                     |
| `thinks(name)`, `missed(x, y)`                 | Called when somebody thinks aloud, and when a click hits nothing.                                                               |
