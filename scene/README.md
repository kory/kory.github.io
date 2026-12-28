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
| `sky.js` | sky colours and sampling |
| `street.js` | everything that stands still: houses, trees, garden, vehicle shapes, clouds |
| `garden.js` | the near end of the garden, seen only on tall screens |
| `walkers.js` | people and dogs on the pavements |
| `clicks.js` | click zones, what each click does, all the speech lines (`TALK`, `GREET`) |
| `people.js` | doors, picnic, patio, Kory |
| `animals.js` | Pepper (`pup`, `ROUTE`), birds, gulls, fireflies |
| `boats.js` | ferry and barge |
| `plane.js` | the Cessna 172 |
| `cars.js` | van door, truck tailgate, the garage and its 1957 Chevrolet, the school bus |
| `shadows.js` | evening shadows |
| `room.js` | curtains and wall beside the view, on very wide screens only |
| `render.js` | the screen, and `render(t)`: one frame, back to front |
| `main.js` | swiping along the street, the loop (up to 120 a second, `govern` lowers it on slow machines), mouse, loading |
| `dev.js` | test tools, left out of the published file |

Good to know:

- Positions are world units; `x - L` puts them on screen, `y + oy` likewise. On our side of the street `oy` is already shifted by `NARROW`.
- A colour is `1 + material * 8 + shade`, shades 0 (dark) to 7 (light).
- `mid` and `near` are baked on the first frame (`bake`), so draw into them only while loading.
- `scenery` (sky to houses) and each tree are repainted about 30 times a second (`TICK`); everything drawn in `render` after them runs every frame.
- The sky repaints a quarter of its rows per frame and the water half. A jump of more than half a second repaints everything.
- With `SCENE_TEST`, `dev.js` prints fingerprints of 16 frames: run before and after a clean-up to prove nothing changed.
