# The homepage scene

`sunset.js` in the main folder is generated. Edit the files here, then build.

    deno run -A scene/build.ts --dev                 # scene/preview.js: readable, with test tools
    scene/look.sh name 20 1728 1080                  # a picture of the page, stopped at second 20
    scene/look.sh name 20 1728 1080 "s.pokeAll();s.wait(1)"   # the same, one second after clicking everything
    deno run -A scene/build.ts                       # sunset.js, plus new ?v= stamps in index.html

Files are joined in this order and share one scope, so a name can only be used once.

| File | What is in it |
|---|---|
| `core.js` | maths, noise, colours (`RAMP`), and `Sprite`, which everything is drawn with |
| `engine.js` | knows nothing about Seattle: drawing on the screen, soft light, click areas, things that open, speech bubbles, sparks |
| `sky.js` | sky, sun, evening star, clouds, water, the far shore, chimney smoke |
| `big-clouds.js` | not in the page: towering clouds behind the mountains, kept for a special evening. How to switch them on is at the top of the file |
| `street.js` | everything that stands still: houses, trees, garden, vehicle shapes |
| `garden.js` | the near end of the garden, seen only on tall screens |
| `walkers.js` | people and dogs on the pavements |
| `people.js` | doors, picnic, patio, Kory |
| `animals.js` | Pepper (`pup`, `ROUTE`), birds, birdhouse, gulls, geese, butterflies, fireflies |
| `boats.js` | ferry and barge |
| `plane.js` | the Cessna 172 |
| `cars.js` | everything on wheels and what it does when opened, the garage, cars at the kerb (`PARKED`) and driving by (`TRAFFIC`) |
| `clicks.js` | all the speech lines (`TALK`, `GREET`) and what each click does (`CLICK`) |
| `shadows.js` | evening shadows, lit windows, the lantern |
| `room.js` | curtains and wall beside the view, on very wide screens only |
| `render.js` | the screen, the mountains, swaying trees, and `render(t)`: one frame, back to front |
| `main.js` | swiping along the street, the loop (up to 120 a second, `govern` lowers it on slow machines), mouse, loading |
| `dev.js` | test tools, left out of the published file |

Shared helpers, so nothing is written twice:

- `once(kept, key, make)`: draw it the first time, reuse it after that.
- `drawing(w, h, ox, oy, draw)`: a picture that never changes. `eyes(p, [x, x], y, shut)`: a face that blinks.
- `during(a, end, rise, fall)`: 0, up to 1, and back to 0 by the end. For anything that opens and closes.
- `ink(m, q)`, `folk(m, q)`, `tint(0xrrggbb)`: colours for things, for people and animals, and straight from a number.
- `stamp` (things), `cast` (people and animals), `blit` (any palette, or mirrored): lay a drawing on the screen.
- `strip(y0, y1, material, shade)`: ground right across the picture. `scatter(R, n, x, y, a, b, f)`: evenly over an oval. `along(x0, y0, x1, y1, n, f)`: steps from here to there. `groove(y, every, deep)`: gaps between boards.
- `paste(paint, w, h, left, top)`: finished paint onto the screen. `sunny(x, wide)`: how near to the sun.
- `sprite.is(x, y, GRASS)`: what is this dot made of?
- `glow(x, y, box, colour, strength)`: soft dithered light. `dots(x, y, spots, colour)`: a few single dots.
- `onScreen(x, margin)`: skip it if nobody can see it.
- `hinge(secs)`, `flip`, `since`: something that opens, closes, and shuts itself if forgotten.
- `say`, `hearts`, `spray` (up and out), `sparkle` (all around), `burst` (anything else).

To make something clickable: call `zone(name, x0, y0, x1, y1)`, or `zoneAt(name, x, y, wide, up, down)` for a figure, where it is drawn, and add `name` to `CLICK`. For another car at the kerb, add a line to `PARKED`; to have something new drive by, to `TRAFFIC`.

Repeats left alone on purpose (looked at one by one, December 2026):

- Drawings: runs of `p.box`, `p.ell`, `p.tube` and lists of coordinates are the picture itself. That includes the pickup's fatter wheels, arms and legs, stemmed flowers, and the two pictures in the living room.
- `paintTree` and `layer` keep their own inner loops, and `noise` and `SMOKE` their own blending: they run thousands of times a frame or at loading, and sharing them would cost speed.
- The heather in `street.js` draws its random numbers in another order than `scatter`; sharing it moves flowers all over the garden.
- Two-line look-alikes with different numbers: "where am I, am I on screen", how the ferry and barge bob, sizes of the people and dog sheets, a tree's outer edges.

Good to know:

- Positions are world units; `x - L` puts them on screen, `y + oy` likewise. On our side of the street `oy` is already shifted by `NARROW`.
- A colour is `1 + material * 8 + shade`, shades 0 (dark) to 7 (light).
- `mid` and `near` are baked on the first frame (`bake`), so draw into them only while loading.
- `scenery` (sky to houses) and each tree are repainted about 30 times a second (`TICK`); everything drawn in `render` after them runs every frame.
- The sky repaints a quarter of its rows per frame and the water half. A jump of more than half a second repaints everything.
- With `SCENE_TEST`, `dev.js` prints fingerprints of 79 frames, 63 of them after clicking everything: run before and after a clean-up to prove nothing changed.
