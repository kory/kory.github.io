# Source files

## engine/

| File                                            | Contents                                                        |
| ----------------------------------------------- | --------------------------------------------------------------- |
| `maths.js`                                      | calculations, random numbers, curves                            |
| `scene.js`                                      | `SCENE`, which holds all settings, and `setting`                |
| `colours.js`                                    | materials and colours                                           |
| `fixtures.js`                                   | lamps and power sources                                         |
| `sprites.js`                                    | drawings                                                        |
| `motion.js`                                     | arcs, routes, streams of particles, hinges                      |
| `screen.js`                                     | the canvas and its size                                         |
| `gpu.js`                                        | the connection to the graphics card: shaders, textures, brushes |
| `draw.js`                                       | placing drawings on the screen, and their depth                 |
| `effects.js`                                    | effects that move everybody                                     |
| `glow.js`, `lights.js`, `shadows.js`            | visible glows, light on surfaces, shadows                       |
| `shapes.js`                                     | rectangles, ovals, lines and text                               |
| `stage.js`                                      | acts, zones, layers, dialogues                                  |
| `speech.js`, `bubbles.js`                       | text, and the speech bubbles around it                          |
| `sparks.js`                                     | sparks, hearts and other particles                              |
| `clicks.js`                                     | clickable areas, clicks, hints                                  |
| `gags.js`                                       | gags and the book of gags                                       |
| `backdrop.js`                                   | painted scenery and trees                                       |
| `night.js`, `weather.js`, `worlds.js`           | night, weather, other worlds                                    |
| `figures.js`                                    | drawings of people and dogs                                     |
| `doors.js`, `passers.js`, `afoot.js`, `road.js` | front doors, people out for a walk, people on errands, traffic  |
| `inview.js`                                     | makes leaves thinner in front of a gag                          |
| `frame.js`, `loop.js`                           | one frame, and when to draw the next one                        |
| `dev.js`                                        | checks and test tools, only in the `--dev` build                |

The build loads them in the order that is given in `build.ts`.

## kit/

| File                                                  | Contents                                                  |
| ----------------------------------------------------- | --------------------------------------------------------- |
| `plants.js`, `houses.js`, `windows.js`, `indoors.js`  | plants, houses, lit windows, and people seen through them |
| `vehicles.js`, `boats.js`, `plane.js`                 | drawings of cars, boats and a plane                       |
| `sunset.js`, `clouds.js`, `night-sky.js`, `aurora.js` | the sky                                                   |
| `critters.js`                                         | fireflies, butterflies, a cat                             |
| `model.js`                                            | three-dimensional objects                                 |
| `party.js`                                            | the hidden party mode                                     |
| `gagbook.js`                                          | the book of gags that visitors can open                   |
| `sound.js`                                            | music, rain and wind                                      |
