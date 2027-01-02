# Drawing

Positions on the screen are `x - L` and `y + oy` for a world position `x`, `y`. Opacity runs from 0 to 16 unless a table says otherwise.

## Materials

A paint combines a material with one of eight shades, from 0 (dark) to 7 (light). Materials for things have plain names such as `WOOD`, `GRASS` and `STREET`. Materials for people and animals belong to `K`, such as `K.RED` and `K.DENIM`. Both lists are in `engine/colours.js`, and you can use any material for anything.

| Function                            | Result                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------- |
| `ink(material, shade)`              | The colour of a paint, for functions that expect a colour.                  |
| `dye(material, shade)`              | The number of a paint, for drawings.                                        |
| `tint(0xrrggbb)`, `pack([r, g, b])` | A colour that isn't a material.                                             |
| `fadesAtNight(name, colours)`       | Makes a list of colours darken at night.                                    |
| `litInks(much)`, `parkedInks()`     | Colours for something with its own light, and for a car with its lamps off. |

## Creating drawings

| Function                             | Use                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `drawing(w, h, ox, oy, draw)`        | One fixed picture. `ox`, `oy` is the position of the point (0, 0) inside it.                        |
| `sheet(w, h, ox, oy, draw)`          | A picture with several poses. Call the result with a pose. Each pose is drawn once and then reused. |
| `creature(kind, w, h, ox, oy, draw)` | The same for a living thing, which can take part in [effects](worlds-and-effects.md).               |
| `portrait(w, h, draw)`               | A picture of a vehicle. Its point (0, 0) is on the ground at the left.                              |

The function `draw` receives a pad `p` with these tools. `m` is a material and `s` a shade, or a function of the position that returns a shade.

| Tool                                   | What it draws                           |
| -------------------------------------- | --------------------------------------- |
| `p.put(x, y, m, s)`                    | one dot                                 |
| `p.box(x0, y0, x1, y1, m, s)`          | a rectangle                             |
| `p.poly(points, m, s)`                 | a polygon                               |
| `p.ell(x, y, rx, ry, m, s)`            | a shaded ball                           |
| `p.tube(x0, y0, x1, y1, r0, r1, m, s)` | a shaded limb with a radius at each end |
| `p.line(x0, y0, x1, y1, m, s, width)`  | a line                                  |

`eyes(p, [x, x], y, shut)` draws two eyes. `pattern(['.#.', '###'])` turns text into a list of dots.

## Putting things on the screen

| Function                                         | Use                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------ |
| `place(art, x, y, d, L)`                         | A drawing with its shadow. Set `d` to -1 to mirror it.                   |
| `cast(art, x, y, d)`                             | A person or an animal without a shadow.                                  |
| `blit(art, x, y, d, inks)`                       | Any other drawing, optionally with other colours.                        |
| `spun(art, x, y, angle, sx, sy)`                 | A drawing that is rotated and stretched.                                 |
| `tucked(art, x, y, row)`                         | Only the part above a row, for something that rises from behind an edge. |
| `paste(image, left, top)`                        | A finished picture.                                                      |
| `put`, `fill`, `streak`, `oval`, `dots`, `words` | One dot, a rectangle, a line, an oval, a few dots, and small text.       |
| `puff(x, y, rx, ry, colour, strength)`           | A soft cloud of smoke or dust.                                           |

## Changing how things are drawn

Each of these functions takes another function as its last argument, and only affects what is drawn inside it. Never change the variables `oy`, `mirror`, `FOOT` or `cut` yourself.

| Function                         | Effect                                           |
| -------------------------------- | ------------------------------------------------ |
| `groundedAt(row, draw)`          | It stands on the ground at this row.             |
| `lyingAt(row, draw)`             | It lies flat on the ground, like a rug.          |
| `raisedBy(rows, draw)`           | It is drawn higher up.                           |
| `within(x0, x1, draw)`           | It only shows between two edges.                 |
| `facing(turned, x, width, draw)` | It is mirrored as a whole.                       |
| `together(draw)`                 | Its parts move as one during an effect.          |
| `inBeat(x, draw)`                | Its parts dance as one during the party.         |
| `apart(draw, draw, ...)`         | Each function draws a separate thing.            |
| `inDepth(draw)`                  | Everything is sorted from far to near.           |
| `named(name, draw)`              | Everything in it can be clicked under this name. |

## Scenery

| Function                                | Use                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------- |
| `paintedSheet({lies})`                  | A large picture that is painted once. `lies` lists the materials that are flat ground. |
| `sheet.standing(draw, name)`            | Paints an object that stands on the ground. People walk around it.                     |
| `sheet.is(x, y, material)`              | Tells whether a dot is made of a material.                                             |
| `layer(sheet, shift, t)`                | Shows a sheet.                                                                         |
| `grow(...)`, `drawTree(tree, shift, t)` | Creates and draws a tree that bends in the wind.                                       |
| `removable(sheet, box, paint)`          | Paints something that can be removed later, such as a whole house.                     |
| `onto(layer, draw, depth)`              | Adds `draw(t, L)` to a layer. A higher `depth` is drawn later.                         |
| `drawOnto(layer, t, L)`                 | Used by the scene to draw a layer at the right moment.                                 |

The layer `light` always exists. It is drawn last, on top of the finished picture.
