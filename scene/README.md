# Pixel scenes

An engine for living pixel-art scenes, a kit of things to put in them, and the scenes themselves.

| Folder | What it is |
|---|---|
| `engine/` | always there. Knows no place at all: drawing, depth, light, shadows, night, people, doors, traffic, clicking, speech, the loop |
| `kit/` | things a scene can pick from: `plants`, `houses`, `windows`, `indoors` (people at home, seen through the windows), `vehicles`, `sunset`, `clouds`, `night-sky`, `aurora`, `boats`, `model`, `plane`, `critters`, `party` |
| `seattle/` | the homepage. Its own notes are in `seattle/README.md` |
| `meadow/` | the smallest scene there is, in one file. Start here |

The rule that keeps this reusable: **the engine may only use the engine; the kit may use the engine; a scene may use both.** Whatever the engine has to know about a place, the scene tells it with `setting({...})`.

    deno run -A scene/build.ts seattle               # the published script, and new ?v= stamps in the pages that use it
    deno run -A scene/build.ts seattle --dev         # seattle/preview.js: readable, with test tools
    scene/look.sh seattle noon 20 1728 1080          # a picture of it, stopped at second 20. More in the file
    scene/same.sh seattle save                       # before a clean-up: remember what it looks like
    scene/same.sh seattle                            # after it: is it still the same?

## A new scene

1. Copy `meadow/` and give it a name. Its page needs no more than a box with `<canvas id="view">` in it.
2. `scene.json` says which parts of the kit you want, where the script goes, and which pages load it. All of it is explained at the top of `build.ts`. (`houses` needs `plants`; `windows` needs `houses`, `indoors` needs `windows`.)
3. `setting({...})`: how big the world is, where the horizon, the sun, the pavements and the road are. Every field is explained in `engine/scene.js`, and every one has a default.
4. Paint what stands still, once, on one or more `paintedSheet()`s. Set `sheet.bare` before putting anything on the hills, so that only houses and trees throw shadows.
5. `paint(t, view)` draws everything, on every frame, from back to front.
6. `gag(...)`, `clicks({...})`, `talks({...})`: what happens when somebody clicks.

Files share one scope, so a name can only be used once. Whatever is in the scene's folder is picked up by itself; only list files in `scene.json` when their order matters.

What comes for free: day and night, light and shadow, depth, leaves in the wind, swiping and looking around, clicks that find what is really there, speech bubbles that keep out of each other's way, hints, a frame rate that suits the machine, less motion for those who ask for it, and lights that never flash.

## The engine, file by file

| File | What is in it |
|---|---|
| `scene.js` | `SCENE`: all that the engine hears about a place, and `setting` |
| `maths.js` | sums, chance, noise, timing (`during`) |
| `colours.js` | the materials: `RAMP` for things, `K` for people and animals, each eight shades from dark to light |
| `sprites.js` | `Sprite`, which everything is drawn with; `drawing`, `sheet`, `portrait` |
| `motion.js` | arcs, timetables, walks along a path, smoke (`stream`), things that open (`hinge`) |
| `screen.js`, `frame.js`, `loop.js` | the canvas and its size; one frame; when to draw the next one, swiping, loading |
| `gpu.js` | everything about the graphics card (WebGL 2): the list of strokes, textures, shaders |
| `shapes.js` | boxes, lines, ovals, text and the like, one stroke each |
| `draw.js` | laying things on the screen (`put`, `blit`, `cast`, `stamp`), and how deep every dot is |
| `glow.js`, `lights.js`, `shadows.js` | light you can see, light that falls on things, and shadows. A picture can know how far away each of its dots is (`afar`), like the mountains, and then every ridge catches the light. What sunlight and moonlight are like is up to the scene (`sunlight`, `moonlight`: colour, strength, how golden an edge gets, how dark the shadows are, and how high it stands). From that and the distance of every dot the engine works out the rest, by looking along the ray: a low sun leaves faces and slopes dark, a high moon shines on all of them. The sun and the moon throw the long ones; every other light (a lamp, a headlight) gets its own by itself, from whatever stands in its way |
| `backdrop.js` | painted sheets whose leaves rustle, and trees that bend |
| `night.js`, `eras.js` | day and night (`fadesAtNight`); two versions of a place (`ages`) |
| `stage.js`, `speech.js`, `sparks.js` | what is going on and whose turn it is; words; sparks, hearts, fireworks |
| `clicks.js` | what is where, what it does, and who drops a hint about it |
| `figures.js`, `doors.js`, `passers.js`, `road.js` | people and dogs; front doors; walkers; traffic. `closure` and `close` take the whole road for a while (a march, a game): it begins when the last car has gone, and nobody drives in. A vehicle with `pullsIn` parks in a gap at the kerb if there is one that close (`road.kerb` says where the gaps are), and stops in the road if not |
| `afoot.js` | people on foot. `wayTo(from, to)` finds the way round whatever stands there (path finding, a few milliseconds). Nobody keeps a list of what that is: the engine takes it from the painted sheets, and from every drawing that hasn't moved for a while. `afoot((t) => [{x, y, p, d, name, then}, ...])` draws them, hidden dot by dot by whatever is nearer (`behindNearer`, gpu.js), and by nothing else |
| `inview.js` | can you see it? While a gag is running, whoever is out there says where they are (`notice`, by itself), and leaves in front of them thin out softly until it is over. `hiddenAt` says how much of a vehicle would be hidden at a spot, and `parkAt` uses it to pull over where it is open |
| `dev.js` | test tools, left out of the published script |

## Helpers, so nothing is written twice

- `once(kept, key, make)`: draw it the first time, reuse it after that.
- `drawing(w, h, ox, oy, draw)`: a picture that never changes. `eyes(p, [x, x], y, shut)`: a face that blinks.
- `during(a, end, rise, fall)`: 0, up to 1, and back to 0 by the end. For anything that opens and closes.
- `ink(m, q)`, `folk(m, q)`, `tint(0xrrggbb)`: colours for things, for people and animals, and straight from a number.
- `stamp` (things), `cast` (people and animals), `blit` (any palette, or mirrored): lay a drawing on the screen.
- `paste(paint, w, h, left, top)`: finished paint onto the screen. `sunny(x, wide)`: how near to the sun.
- `sprite.is(x, y, GRASS)`: what is this dot made of?
- `sheet(w, h, ox, oy, (p, ...pose) => ...)`: something with a few poses; call it with a pose and each is drawn only once. `grid(x0, x1, y0, y1, f)`: every dot in a box. `ajar(hinge, t, seconds)`: how far open a door is. `chassis(p, length, height)`: draws a car in fractions of its own size.
- Light is not paint: it has a layer of its own (`GLOW` and `COVER`), a colour and an opacity per dot, laid over the finished picture at the end. `halo(x, y, rx, ry, colour, strength)`: a round glow that also lights its surroundings; `sheen`: one that doesn't; `beam`: a headlamp; `glow(x, y, box, colour, strength(i, j))`: any shape; `gleam`: one dot. `puff` is smoke, which is paint. `letters(text, x, y, dot)`: spell something out. `dots(x, y, spots, colour)`: a few single dots.
- `onScreen(x, margin)`: skip it if nobody can see it.
- `hinge(secs)`, `flip`, `since`: something that opens, closes, and shuts itself if forgotten.
- `say`, `hearts`, `spray` (up and out), `sparkle` (all around), `burst` (anything else).
- `scatter(R, n, x, y, a, b, f)`: evenly over an oval. `along(x0, y0, x1, y1, n, f)`: steps from here to there. `groove(y, every, deep)`: gaps between boards. `pattern(['.#.', '###'])`: a small shape as text, for `dots`. `packed([r, g, b], ...)`: several colours. `swung(angle)`: for whatever hangs. `lookingAt()`: `{L, M, N}`, what the screen shows right now.

## Things that happen

Put each one in a file of its own. It says for itself what it needs:

- `clicks({name({n, z, cx}) {...}, other: lines('HI!')})`: what happens when somebody clicks it. `lines` just talks, `dearly` talks with hearts. This is for remarks and small reactions only.
- `gag('name', {clicks: 3, before: ['HM.'], start(e) {...}, ...})`: anything bigger. How many clicks (`3`, `[2, 5]` for a random number, or a function), what it says before, during and while something else is on, and how it starts are up to the gag. `where: ['water']` says in which places it plays, out of the ones the scene has named (`places` in `scene.js`; in Seattle road, lawn, garden, water and sky): only gags that share a place wait for each other. A place that isn't on the list is an error. Counting, waiting for the stage, the golden box and the hint are the engine's, the same for all (`engine/gags.js` lists everything a gag can say about itself). While building, a click that takes the stage without being a gag is an error.
- `onto('road', draw, depth)`: where it belongs in the picture. The scene decides which places there are, and when each is drawn, by calling `drawOnto('road', t, L)`; `draw(t, L)` is called every frame. `depth` decides between things in the same place.
- `drives({wait, speed, body, draw})`: a vehicle that comes by now and then. Who is next is chosen like songs on shuffle (`freshPick`): never the one we just had, and the longer ago, the likelier. They come from either side. Draw it as if it drove to the left: from the other side, all of it is turned round for you, except the lettering. `fromNose(u)` says where something is on it, whichever way it faces; `across(x)` where a spot on the screen is while it is being drawn; `oneWay: true` if it can't turn round. Draw it with `driveBy(name, height)`, which takes care of its click area, shadow and tail lights. `summon(vehicle)` is for one that only comes when it is sent for, `pullUp(stop, x, spot, speed)` parks it where it can be seen.
- `hintAt(name, times, 'TEXT')`: what somebody lets slip about it.

And what they all share:

- `act(seconds)` is anything that happens for a while. Set `.at = clock` to start it; `playing(it)` says whether it is on. `stops(seconds)` is the same for something that pulls over.
- `play([[who, what, seconds in], ...])` runs a scene. With two lines or more it holds the stage until the last one is over (a single remark never does): nobody else chats, no hints, no other gag starts by itself. A scene with a name can be called off with `callOffLines(name)`.
- `hold(seconds)` holds the gag's place for anything else that shouldn't be disturbed. `showtime()` says whether the stage is taken. `onCue(act, t)` starts a gag by itself every `act.every` seconds, when the stage is free. What starts by itself uses `byThemselves([...])` instead of `play`: a click may break in. So in `clicks`, ask `engaged()`, not `showtime()`.
- `parkAt(stop, x, spot, speed, fits)`: a vehicle pulls over. If people have to get to it, say so in `fits(at)`, with `roomFor(x, y)`: it then picks the nearest place where no parked car is in the way.
- Shadows come by themselves: from everything painted on a big sheet that stands on the ground, and from every tree (`shadeTrees`). Whoever moves about is drawn with `place`, which draws the shadow too.
- `sheet.standing((p) => ...)`: paint something on a big sheet that stands on the ground, a bird bath, a lamp post. People then walk round it and behind it. `lyingAt(row, draw)`: for what lies flat, like a rug.
- `errand([{way, doing}, {at, secs, doing}, ...])`: somebody does several things in a row. `surprise(() => ...)`: something that can happen all by itself once in a while.
- `route(corners)` walks somebody along a path. `openUp(door)` and `throughDoor(...)` take them in or out of a house. `place(...)` draws a figure and its shadow. `legAt(table, q)` reads any timetable of `[when, ...]`.
- `stream(t, n, speed, (q, i) => ...)` is anything that keeps coming: smoke, steam, dust, drops. `arch(k)` is a hop, `settle(k)` rolls to a stop.
- `ages(t, today, past)` draws one thing for today and another for another time, and dissolves between them where the ring is passing. `ERA.when` says when. `veil` in `draw.js` is what lets only some dots through.
- Light: every dot on the canvas has a depth as well as a colour (`DEPTH` in `gpu.js`): the row where its thing touches the ground, and whether it lies flat or stands up. `cast`, `place` and the painted backdrop fill it in by themselves. Wrap a drawing in `groundedAt(row, draw)` if it isn't on the ground where it seems to be, such as something in the air or up a tree. At the end `lightUp()` goes over the picture once, with one rule for everything: what stands in front of a light shows us its dark side with a bright edge, what stands behind it is lit, and the ground takes light from everywhere.
- Draw something that shines with `halo(x, y, rx, ry, colour, strong)` and there is nothing else to do. `light(x, y, reach, colour, strong, row)` is the same for something unseen; `row` is where on the ground it is. `torch` shines in one direction only, such as a headlamp; `trail` is for a line such as fire, `beacon` for one that turns, `lamp` for a homely one after dark, and `casts` for one endlessly far away, such as the moon. Use `sheen` for whatever blinks: it doesn't light its surroundings, because light here may never flash.
- At the party (the old cheat code) every drawing dances by itself. If something is made of several parts, wrap them in `inBeat(x, draw)` so that they hop together.
- `within(x0, x1, y0, y1, draw)` lets a drawing show only between two edges.
- The names above mean the same thing everywhere: don't reuse them for something local.

## Good to know

- Positions are world units; `x - L` puts them on screen, `y + oy` likewise.
- A colour is `1 + material * 8 + shade`, shades 0 (dark) to 7 (light).
- A click goes to whatever is really there (`findZone`): the last drawing with a dot on that spot, as long as the depth map says nothing nearer has covered it. Foliage doesn't count, so nobody is hidden behind a tree. For what isn't a drawing (flags, a star), and for a near miss, the topmost zone counts.
- The engine is formatted: `deno fmt --line-width 130 --single-quote scene/engine/*.js`. Drawings are not: there, a line is a stroke.

## Painting on the graphics card

Everything on the screen is painted by the graphics card. The code only says what goes where: `put`, `blit`, `cast`, `halo`, `light` and the rest add to one long list of strokes, which are painted in the order they were asked for. A gag never needs to know more than that.

- A golden text box means: your click has just started a gag. `gag` does that by itself, once per gag. What starts by itself is never golden.
- Never round a position before drawing (`Math.round(x)`). The engine puts everything, scenery and people alike, between the dots by one rule (`dotAt`), so all of it glides together when the view slides. `scene/same.sh` names whatever hops.
- Never go through a shape dot by dot. The code says what is where, and the card works out the dots. `engine/shapes.js` has boxes, ovals, lines, foam, light on the ground, text, and drawings that are turned or stretched; `pen` has the same tools as a `Sprite`; `kit/model.js` is for things in three dimensions. What never changes is drawn once, as a `Sprite`.
- Nothing waits for a shader. `SCENE.shaders()` lists the ones the first picture needs; any other is built in the background, and what it paints is left out until it is done.
- If none of those will do, write a brush: `const RING = brush(\`float d = length(vec2(AT - BIG / 2)); if (abs(d - K.x) > 1.) discard; paint(C, L / 16.);\`)`, then `RING(x, y, w, h, {c, l, k: [radius, 0, 0, 0]})`. `AT` is the dot within the shape, `BIG` its size, `P` the dot on the screen, `C` and `C2` colours, `L` how solid (0 to 16), `K` four numbers of your own.
- For a sky, water, or anything that changes the picture as it is so far, write a `shader` and lay it over with `wash(it, values, [x0, y0, x1, y1])`. Ask for `uniform sampler2D PICTURE` to get what has been painted up to then.
- In a shader, finish with `paint(colour, how solid)` or `shine(colour, how strong)`. Solid paint covers the glow behind it; if you only move or tint the picture, add `SAMEGLOW;` after it, or the glows go out.
- The finished picture can't be read back on every frame without making everything wait. `whatIsAt(x, y)` tells the depth and the paint at one spot, for a click.
- If the card forgets everything (a phone asleep), it is all made again. Make textures with `texture`, `image` or `Sprite`, and that takes care of itself.
- Without WebGL 2 the canvas stays empty, and the box around it gets the class `plain`.
