# The homepage scene

`seaview.js` in the main folder is generated. Edit the files here, then build.

    deno run -A scene/build.ts --dev                 # scene/preview.js: readable, with test tools
    scene/look.sh name 20 1728 1080                  # a picture of the page, stopped at second 20
    scene/look.sh name 20 1728 1080 "s.pokeAll();s.wait(1)"   # the same, one second after clicking everything
    deno run -A scene/build.ts                       # seaview.js, plus new ?v= stamps in index.html

Files are joined in this order and share one scope, so a name can only be used once.

| File | What is in it |
|---|---|
| `core.js` | maths, noise, colours (`RAMP`), and `Sprite`, which everything is drawn with |
| `motion.js` | ways to move: arcs (`arch`), rolling to a stop (`settle`), timetables (`legAt`), endless smoke and dust (`stream`), walks along a path (`route`, `onStage`) |
| `engine.js` | knows nothing about Seattle: drawing on the screen, soft light, click areas, things that open |
| `stage.js` | what is going on: things that last a while (`act`), scenes (`play`), whose turn it is (`hold`, `showtime`, `onCue`), stopping on the road (`hail`), speech bubbles, and sparks |
| `sky.js` | sky, sun, evening star, clouds, water, the far shore, chimney smoke |
| `big-clouds.js` | not in the page: towering clouds behind the mountains, kept for a special evening. How to switch them on is at the top of the file |
| `street.js` | everything that stands still: houses, trees, garden, vehicle shapes |
| `garden.js` | the near end of the garden, seen only on tall screens; laid out from photos of the real one: brick path, lawn with its border of rocks, paver path, pink steps. The patio, the Japanese maple, and the corner with the little flowering tree, bench and cobble wall, the neighbour's steps, railing and beds, and the driveway (its car, `delorean`, is in `cars.js`) are in `street.js` |
| `walkers.js` | people and dogs on the pavements; `calls: 1` lets one stop and knock at a door (`CALL`) |
| `people.js` | doors, picnic, patio, Kory |
| `animals.js` | Pepper (`pup`, `ROUTE`), birds, birdhouse, gulls, geese, butterflies, fireflies |
| `boats.js` | ferry, water taxi, carrier and container ship |
| `plane.js` | the Cessna 172 |
| `emergency.js` | the ladder truck, the police car, and the ambulance with its patients (`CASES`) |
| `sails.js` | the sailboats, the surfer and the water taxi |
| `dream.js` | the sky during a hallucination |
| `aurora.js` | the northern lights, and the light they throw on everything |
| `flags.js` | the flags on two porches, and the bald eagle |
| `cars.js` | everything on wheels and what it does when opened, the garage, cars at the kerb (`PARKED`) |
| `traffic.js` | who drives by (`TRAFFIC`), who gets sent for (`summon`), and where they stop (`pullUp`) |
| `talk.js` | what people say when nothing is going on (`TALK`, `GREET`) |
| `clicks.js` | what each click does (`CLICK`), and the hints |
| `shadows.js` | evening shadows, lit windows and their shades, the lantern |
| `room.js` | curtains and wall beside the view, on very wide screens only |
| `render.js` | the screen, the mountains, swaying trees, and `render(t)`: one frame, back to front |
| `main.js` | swiping along the street, the loop (up to 120 a second, `govern` lowers it on slow machines), mouse, loading |
| `dev.js` | test tools, left out of the published file |
| `night.js` | nightfall, and light: lamps, lit windows, stars and the moon |
| `gags/` | one file per gag, loaded by itself. Each starts with a line that says what it is |

Shared helpers, so nothing is written twice:

- `once(kept, key, make)`: draw it the first time, reuse it after that.
- `drawing(w, h, ox, oy, draw)`: a picture that never changes. `eyes(p, [x, x], y, shut)`: a face that blinks.
- `during(a, end, rise, fall)`: 0, up to 1, and back to 0 by the end. For anything that opens and closes.
- `ink(m, q)`, `folk(m, q)`, `tint(0xrrggbb)`: colours for things, for people and animals, and straight from a number.
- `stamp` (things), `cast` (people and animals), `blit` (any palette, or mirrored): lay a drawing on the screen.
- `strip(y0, y1, material, shade)`: ground right across the picture. `scatter(R, n, x, y, a, b, f)`: evenly over an oval. `along(x0, y0, x1, y1, n, f)`: steps from here to there. `groove(y, every, deep)`: gaps between boards.
- `paste(paint, w, h, left, top)`: finished paint onto the screen. `sunny(x, wide)`: how near to the sun.
- `sprite.is(x, y, GRASS)`: what is this dot made of?
- `sheet(w, h, ox, oy, (p, ...pose) => ...)`: something with a few poses; call it with a pose and each is drawn only once. `grid(x0, x1, y0, y1, f)`: every dot in a box. `ajar(hinge, t, seconds)`: how far open a door is. `chassis(p, length, height)`: draws a car in fractions of its own size.
- `glow(x, y, box, colour, strength)`: soft dithered light; `halo(x, y, rx, ry, colour, strength)`: the round kind. `letters(text, x, y, dot)`: spell something out. `dots(x, y, spots, colour)`: a few single dots.
- `onScreen(x, margin)`: skip it if nobody can see it.
- `hinge(secs)`, `flip`, `since`: something that opens, closes, and shuts itself if forgotten.
- `say`, `hearts`, `spray` (up and out), `sparkle` (all around), `burst` (anything else).

Something that drives by and stops when clicked needs `it = stops(seconds)` and `hail(it)` in its `clicks`; the road's own clock (`roadTime`) waits meanwhile. Its show runs on `clock - it.at`. The fire truck and the police car are drawn from photos of Seattle's own.

To make something clickable: call `zone(name, x0, y0, x1, y1)`, or `zoneAt(name, x, y, wide, up, down)` for a figure, where it is drawn, and give `name` to `clicks`. For another car at the kerb, add a line to `PARKED`; to have something new drive by, to `TRAFFIC`.

Repeats left alone on purpose (looked at one by one, December 2026):

- Drawings: runs of `p.box`, `p.ell`, `p.tube` and lists of coordinates are the picture itself. That includes the pickup's fatter wheels, arms and legs, stemmed flowers, and the two pictures in the living room.
- `paintTree` and `layer` keep their own inner loops, and `noise` and `SMOKE` their own blending: they run thousands of times a frame or at loading, and sharing them would cost speed.
- The heather in `street.js` draws its random numbers in another order than `scatter`; sharing it moves flowers all over the garden.
- Two-line look-alikes with different numbers: "where am I, am I on screen", how the ferry and container ship bob, sizes of the people and dog sheets, a tree's outer edges.

Good to know:

- `seaview.html` is the scene by itself; it uses the same `seaview.js` and `style.css` as `index.html`, so anything the script looks up on the page may be missing.
- A click goes to the topmost thing under it, but foliage always comes last (`findZone`), so nobody is hidden behind a tree.
- Positions are world units; `x - L` puts them on screen, `y + oy` likewise. On our side of the street `oy` is already shifted by `NARROW`.
- A colour is `1 + material * 8 + shade`, shades 0 (dark) to 7 (light).
- `mid` and `near` are baked on the first frame (`bake`), so draw into them only while loading.
- `scenery` (sky to houses) and each tree are repainted about 30 times a second (`TICK`); everything drawn in `render` after them runs every frame.
- The sky repaints a quarter of its rows per frame and the water half. A jump of more than half a second repaints everything.
- With `SCENE_TEST`, `dev.js` prints fingerprints of 79 frames, 63 of them after clicking everything: run before and after a clean-up to prove nothing changed.

## Adding a gag

Put one file in `src/gags/`. It is picked up by itself; nothing else needs editing. It says for itself what it needs:

- `clicks({name({n, z, cx}) {...}, other: lines('HI!')})`: what happens when somebody clicks it. `lines` just talks, `dearly` talks with hearts, `buildUp(key, who, [warnings], finale)` is "click it three times".
- `onto('road', draw, depth)`: where it belongs in the picture. The places, from back to front, are listed in `stage.js`; `draw(t, L)` is called every frame. `depth` decides between things in the same place.
- `drives({wait, speed, draw})`: a vehicle that comes by now and then. Draw it with `driveBy(name, height)`, which takes care of its click area, shadow and tail lights. `summon(vehicle)` is for one that only comes when it is sent for, `pullUp(stop, x, spot, speed)` parks it where it can be seen.
- `hintAt(name, times, 'TEXT')`: what somebody lets slip about it.

And what they all share:

- `act(seconds)` is anything that happens for a while. Set `.at = clock` to start it; `playing(it)` says whether it is on. `stops(seconds)` is the same for something that pulls over.
- `play([[who, what, seconds in], ...])` runs a scene. It holds the stage until the last line is over: nobody else chats, no hints, no other gag starts by itself. A scene with a name can be called off with `callOffLines(name)`.
- `hold(seconds)` holds the stage for a gag without words. `showtime()` says whether the stage is taken. `onCue(act, t)` starts a gag by itself every `act.every` seconds, when the stage is free.
- `route(corners)` walks somebody along a path, and `onStage(...)` draws them at the right depth. `openUp(door)` and `throughDoor(...)` take them in or out of a house. `place(...)` draws a figure and its shadow. `legAt(table, q)` reads any timetable of `[when, ...]`.
- `stream(t, n, speed, (q, i) => ...)` is anything that keeps coming: smoke, steam, dust, drops. `arch(k)` is a hop, `settle(k)` rolls to a stop.
- `casts((t, L) => [[x, tint, strong]])` is a light in the sky: the street is washed in it, and everybody gets a bright edge on that side.
- `shineOn(x, y, wide, high, strong)` lights up whoever stands there at night. `within(x0, x1, y0, y1, draw)` lets a drawing show only between two edges.
- The names above mean the same thing everywhere: don't reuse them for something local.
