# Pixel scenes

An engine for living pixel-art scenes, a kit of things to put in them, and the scenes themselves.

| Folder | What it is |
|---|---|
| `engine/` | always there. Knows no place at all: drawing, depth, light, shadows, night, people, doors, traffic, clicking, speech, the loop |
| `kit/` | things a scene can pick from: `plants`, `houses`, `windows`, `indoors` (people at home, seen through the windows), `vehicles`, `sunset`, `clouds`, `night-sky`, `aurora`, `boats`, `model`, `plane`, `critters`, `party`, `gagbook`, `sound` (music, rain and wind, with a button to turn them on; the tunes are the scene's own). `sunset` needs a photo of a sky and its palette, as in `seattle/art`; without one, paint sky and water with a shader of your own, like `EVENING` in the meadow |
| `seattle/` | the homepage. Its own notes are in `seattle/README.md` |
| `meadow/` | the smallest scene there is, in one file, with one of everything: walkers, somebody who finds their way across the road, a gag, a vehicle that pulls over. Start here |

The rule that keeps this reusable: **the engine may only use the engine; the kit may use the engine; a scene may use both.** Whatever the engine has to know about a place, the scene tells it with `setting({...})`.

    deno run -A scene/new.ts harbor                  # a scene of your own to start from
    deno run -A scene/build.ts harbor --dev          # harbor/preview.js: readable, with test tools, and it complains about mistakes
    deno run -A scene/build.ts harbor                # the published script, and new ?v= stamps in the pages that use it
    scene/look.sh harbor noon 20 1728 1080           # a picture of it, stopped at second 20. More in the file
    scene/same.sh harbor save                        # before a clean-up: remember what it looks like
    scene/same.sh harbor                             # after it: is it still the same, dot for dot?

## Five things to know first

1. **Everything is drawn anew on every frame.** `paint(t, view)` says what goes where, in any order you like inside `inDepth`, each thing on its own (`apart(() => ..., () => ...)`), and the graphics card paints it. Nothing stays on the screen by itself, and nothing has to be cleared away. `t` is in seconds.
2. **Positions are in the world.** `x - L` puts them on the screen and `y + oy` does the same for rows. What is further away slides less when somebody looks around, so there are three left edges: `L` for the sky, `M` for the middle ground, `N` for the foreground. A layer hands its own to whoever draws on it: `onto('lawn', (t, L) => ...)`.
3. **Every dot has a depth**: the row where its thing touches the ground. Who hides whom, what lies in whose shadow, how light falls and what a click hits all follow from that. It is worked out from where you draw somebody's feet. Only if something isn't on the ground where it seems to be, say so: `groundedAt(row, draw)`.
4. **Light is not paint.** `halo` makes something shine, and it lights up whatever is around it. Glows have a layer of their own, and lie on top of the finished picture. So a strong one hides a small thing that shines: 9 to 12 is a lamp, more is a lot.
5. **A paint is a number**, `dye(WOOD, 4)`: a material and one of eight shades. Things and people have two different sets of materials, `WOOD` and `K.RED`, and the two don't mix.

## A new scene

1. `deno run -A scene/new.ts harbor`. Its page needs no more than a box with `<canvas id="view">` in it.
2. `scene.json` says which parts of the kit you want, where the script goes, and which pages load it. All of it is explained at the top of `build.ts`. (`houses` needs `plants`; `windows` needs `houses`, `indoors` needs `windows`.)
3. `setting({...})`: how big the world is, where the horizon, the sun, the pavements and the road are. Every field is explained in `engine/scene.js`, and every one has a default.
4. Paint what stands still, once, on one or more `paintedSheet()`s. Only grass, pavement and street lie flat on the ground, everything else stands up. If you have other ground, sand or planks, say so: `paintedSheet({lies: kinds(GRASS, WALK, STREET, CEDAR)})`. Set `sheet.bare` before putting anything on the hills, so that only houses and trees throw shadows.
5. `paint(t, view)` draws everything, on every frame.
6. For people who go somewhere (`afoot`), fill in `walkable` in `setting`: where they can walk, and on which layer they are drawn.
7. `gag(...)`, `clicks({...})`, `talks({...})`: what happens when somebody clicks.

Files share one scope, so a name can only be used once. The build tells you where a name is used twice. `scene.js` comes first, and whatever else is in the folder after it, by name. Only list files in `scene.json` when their order matters.

While building with `--dev`, a word that `setting` or `gag` doesn't know is an error, and so is a layer that is never drawn, a place that doesn't exist, or asking for a way before the picture is there.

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
| `draw.js` | laying things on the screen (`put`, `blit`, `cast`), how deep every dot is, and `forNow`, which all ways of drawing differently for a while are made of |
| `bow.js` | everybody bows, if a gag asks for it |
| `glow.js`, `lights.js`, `shadows.js` | light you can see, light that falls on things, and shadows. A picture can know how far away each of its dots is (`afar`), like the mountains, and then every ridge catches the light. What sunlight and moonlight are like is up to the scene (`sunlight`, `moonlight`: colour, strength, how golden an edge gets, how dark the shadows are, and how high it stands). From that and the distance of every dot the engine works out the rest, by looking along the ray: a low sun leaves faces and slopes dark, a high moon shines on all of them. The sun and the moon throw the long ones; every other light (a lamp, a headlight) gets its own by itself, from whatever stands in its way |
| `backdrop.js` | painted sheets whose leaves rustle, and trees that bend |
| `night.js`, `worlds.js` | day and night (`fadesAtNight`); the same place in another world (`world`) |
| `weather.js` | wind, rain, fog, puddles and floods. The scene says whether it is raining, and how hard the wind blows |
| `gags.js` | `gag`: counting clicks, waiting for a turn, the book of gags |
| `stage.js`, `speech.js`, `bubbles.js`, `sparks.js` | what is going on and whose turn it is; words; the boxes they are in; sparks, hearts, fireworks |
| `clicks.js` | what is where, what it does, and who drops a hint about it |
| `figures.js`, `doors.js`, `passers.js`, `road.js` | people and dogs; front doors; walkers; traffic. `closure` and `close` take the whole road for a while (a march, a game): it begins when the last car has gone, and nobody drives in. A vehicle with `pullsIn` parks in a gap at the kerb if there is one that close (`road.kerb` says where the gaps are), and stops in the road if not |
| `afoot.js` | people on foot. `wayTo(from, to)` finds the way round whatever stands there (path finding, a few milliseconds). The engine finds what that is by itself, on the painted sheets that `walkable.sheets` names, and in every drawing that hasn't moved for a while. Whatever can't be found like that, the scene adds in `walkable.solid`. `afoot((t) => [{x, y, p, d, name, then}, ...])` draws them, hidden dot by dot by whatever is nearer (`behindNearer`, gpu.js), and by nothing else. They wait at the kerb by themselves while something drives by, and traffic stops for whoever is on the road already. Who waits is a little late from then on: `timeOf(list)` is their time. `heeds` is for whoever walks along a pavement: should they wait? |
| `inview.js` | can you see it? Whatever is worth seeing makes a hole in the leaves in front of it: whoever belongs to a running gag (they come from the same file, or have a line in its scene; whoever only walks by doesn't count), whatever has words on it, whatever has just been clicked, and, only a little, the mouse. All of it happens by itself. `worthSeeing(foot, draw)` and `reveal(x0, x1, top, foot)` are for anything else. `hiddenAt` says how much of a vehicle would be hidden at a spot, and `parkAt` uses it to pull over where it is open |
| `dev.js` | test tools, left out of the published script |

## Helpers, so nothing is written twice

- `once(kept, key, make)`: draw it the first time, reuse it after that.
- `drawing(w, h, ox, oy, draw)`: a picture that never changes. `eyes(p, [x, x], y, shut)`: a face that blinks.
- `during(a, end, rise, fall)`: 0, up to 1, and back to 0 by the end. For anything that opens and closes.
- `ink(m, q)`, `tint(0xrrggbb)`: the colour of a material (`WOOD`, or `K.RED` from the brighter ones for people and animals), and one straight from a number. All of them are in one table, so anything can be painted with any of them.
- `blit(p, x, y, d)`: lays a drawing on the screen, mirrored if `d` is -1. Other colours than usual (`litInks`, `parkedInks`) come last. `cast` is the same for people and animals, who also dance at a party.
- `paste(image(w, h, paint), left, top)`: finished paint onto the screen. `sunny(x, wide)`: how near to the sun.
- `sprite.is(x, y, GRASS)`: what is this dot made of?
- `sheet(w, h, ox, oy, (p, ...pose) => ...)`: something with a few poses; call it with a pose and each is drawn only once. `grid(x0, x1, y0, y1, f)`: every dot in a box. `ajar(hinge, t, seconds)`: how far open a door is. `chassis(p, length, height)`: draws a car in fractions of its own size.
- `halo(x, y, rx, ry, colour, strength)`: a round glow that also lights its surroundings; `sheen`: one that doesn't; `beam`: a headlamp; `gleam`: one dot. `puff` is smoke, which is paint. `letters(text, x, y, dot)`: spell something out. `dots(x, y, spots, colour)`: a few single dots.
- `onScreen(x, margin)`: skip it if nobody can see it.
- `hinge(secs)`, `flip`, `since`: something that opens, closes, and shuts itself if forgotten.
- `say`, `hearts`, `spray` (up and out), `sparkle` (all around), `burst` (anything else).
- `scatter(R, n, x, y, a, b, f)`: evenly over an oval. `along(x0, y0, x1, y1, n, f)`: steps from here to there. `groove(y, every, deep)`: gaps between boards. `pattern(['.#.', '###'])`: a small shape as text, for `dots`. `packed([r, g, b], ...)`: several colours. `swung(angle)`: for whatever hangs. `lookingAt()`: `{L, M, N}`, what the screen shows right now.

## Things that happen

Put each one in a file of its own. It says for itself what it needs:

- `clicks({name({n, z, cx}) {...}, other: lines('HI!')})`: what happens when somebody clicks it. `lines` just talks, `dearly` talks with hearts. This is for remarks and small reactions only.
- `gag('name', {clicks: 3, before: ['HM.'], start(e) {...}, ...})`: anything bigger. How many clicks (`3`, `[2, 5]` for a random number, or a function), what it says before, during and while something else is on, and how it starts are up to the gag. `where: ['water']` says which zones it takes up (see below). Counting, waiting for the stage, the golden box and the hint are the engine's, the same for all (`engine/gags.js` lists everything a gag can say about itself). While building, a click that takes the stage without being a gag is an error.
- Who waits for whom: two gags can go on at the same time unless their **zones** overlap. A zone is a box on the ground, `[left, far, right, near]`, in rows as on our side of the street. So the sea is never in the way of the street, and a big zone is in the way of everything inside it. `SCENE.zones` names the usual ones, and `where` lists what a gag takes up: names, boxes of its own, or a function of the click that gives them. Whoever only crosses a zone leaves it out. The house a gag is at counts by itself (`occupies`), and `doorsInView()` and `freeHouse(i)` only offer houses that are free.
- Making room: the newest click wins. A small gag that is in the way is cut short: whoever is speaking finishes the sentence, the rest of its lines is dropped, and its `ends()` says how it winds down (the baby turns round, the neighbor goes in). Whatever takes up the road or everything is played to the end, and so is a gag that says `finishes: true`. Whoever still has to wait says what for, and begins by itself as soon as there is room. Only the last one clicked is ever waiting.
- Rain and `dry` gags: small ones make room for the rain (`rains: true`), and a click on a dry gag ends the rain. Nobody goes inside before their own scene is over.
- Whose words are whose: everything that belongs to a gag is said on tinted paper, with a frame, in the colour of that gag, and no two gags that are on together have the same. That goes for what it says as it starts, for the lines of its scenes, and for whatever is said from its file or by its `cast` while it is on. A gag may say which colour suits it (`colour: 'pink'`); otherwise, or if another one looks like that just now, it gets any that is free. While you are still clicking, the box fills up in that colour, and once the gag begins it gets a star. Small talk has plain paper without a frame, hints are blue, and whoever waits is grey (`markOf` in `engine/speech.js`).
- Nobody gets out of a vehicle that is still rolling: `stoodFor(stop)` is how long it has been standing still, and at `standsFor(stop)` it drives off again. `kerbSpot` finds a gap at the kerb for whoever `pullsIn`. If it is a little too late for that one, it stops just past it and backs in, and everybody waits until that is done, too.
- Vehicles can turn round: `turnRound(then)` in `engine/road.js`. They do it out of sight: on until they have left the picture, and back from there. One that is clicked into a gag when it has almost left the picture does that by itself, and then the gag begins. `walks: true` is for a gag where somebody gets out and does the rest on foot, like Ken: it stops wherever it is. `ownWay: true` is for a gag that looks after that itself, like the police.
- `weather: true` is for what is only up in the air: it is in nobody's way. When other weather comes, its `ends()` is called. At most `SCENE.atOnce` gags go on together. Somebody with lines in two of them says one thing after the other, and a line that comes too late is left out.
- What can be clicked. Most things say so by themselves: whoever is on foot (`afoot`) or drives (`driveBy`) by their name, `sheet.standing(draw, 'lamp')` for something painted, `grow(..., {name: 'leaves'})` for a tree, and `named('duck', () => cast(...))` for anything else: then all of it can be clicked, as large as it is drawn. If that isn't what you want, because it is tiny, say, or because you mean only a part of it, give the area by hand with `zone(name, x0, y0, x1, y1)` or `zoneAt(name, x, y, wide, up, down)`. An area given by hand always wins.
- A click goes through the leaves of a tree to whatever is behind it. Only if there is nothing, it is for the tree. `grow(..., {solid: true})` is for one that nobody can click through.
- `onto('road', draw, depth)`: where it belongs in the picture. The scene decides which places there are, and when each is drawn, by calling `drawOnto('road', t, L)`; `draw(t, L)` is called every frame. `depth` decides between things in the same place.
- `drives({wait, speed, body, name, tall, art})`, or with a `draw` of its own if it is more than a drawing: a vehicle that comes by now and then. Who is next is chosen like songs on shuffle (`freshPick`): never the one we just had, and the longer ago, the likelier. They come from either side. Draw it as if it drove to the left: from the other side, all of it is turned round for you, except the lettering. `fromNose(u)` says where something is on it, whichever way it faces; `across(x)` where a spot on the screen is while it is being drawn; `oneWay: true` if it can't turn round. Draw it with `driveBy(name, height)`, which takes care of its click area, shadow and tail lights. `summon(vehicle)` is for one that only comes when it is sent for, `pullUp(stop, spot)` stops it at a spot in the world.
- `hintAt(name, times, 'TEXT')`: what somebody lets slip about it.

And what they all share:

- `act(seconds)` is anything that happens for a while. Set `.at = clock` to start it; `playing(it)` says whether it is going on at this moment. `stops(seconds)` is the same for something that pulls over, and `leavesAt(stop, when)` says when it drives off again. `isOn(it)` also counts what is planned or still on its way, and that is what a gag means by `on: IT`, and a house by `occupies(() => door, IT)`. `close(ROAD, IT, ...)` keeps the street free for as long as it is on.
- `firstIn(act, 'rings')`: true once each time the act is on. For whatever must happen only once. There is nothing to reset.
- `getsOut(act, stop, still, errand(steps, true), {door})`: somebody gets out of the car that has pulled over, runs that errand, and gets in again, and then it drives off. It gives back `when('rings')`, for the lines in `play`.
- `inAnArc(k, from, to, high)`: whatever is thrown, or flies over there. `isDue(it, t, free)`: what comes by itself now and then.
- `wears: (p, {H, hip, sh, hx, hy, o}) => ...` on a person: clothes of their own, painted on top (`person`, figures.js).
- `play([[who, what, seconds in], ...])` runs a scene. With two lines or more it holds the stage until the last one is over (a single remark never does): nobody else chats, no hints, no other gag starts by itself. If somebody is still speaking, a line waits, and everything after it waits just as long. Where the words go: `[who, what, when, {up, aside, beside, at, under, glass}]`, and the same at the end of `say(what, who, wait, {...})`.
- `hold(seconds)` holds the gag's place for anything else that shouldn't be disturbed. `showtime()` says whether the stage is taken. `onCue(act, t)` starts a gag by itself every `act.every` seconds, when the stage is free. What starts by itself uses `byThemselves([...])` instead of `play`: a click may break in. So in `clicks`, ask `engaged()`, not `showtime()`.
- `parkAt(stop, spot, fits)`: whoever is on the road pulls over. `spot` (where you want it) is in the world, like everything it returns and what `fits` is asked about. If you think in the picture: `inView(W * .4)`. Where it is now and how fast, the road knows. If people have to get to it, say so in `fits(at)`, with `roomFor(x, y)`: it then picks the nearest place where no parked car is in the way.
- Shadows come by themselves: from everything painted on a big sheet that stands on the ground, and from every tree. Whoever moves about is drawn with `place`, which draws the shadow too.
- `sheet.standing((p) => ...)`: paint something on a big sheet that stands on the ground, a bird bath, a lamp post. People then walk round it and behind it. `lyingAt(row, draw)`: for what lies flat, like a rug.
- `stroller({row, speed, every})`: somebody who walks down the whole street now and then, and looks out for cars.
- `litInks(much)`: the colours for something that has its own light on after dark. `nearestOpen(x, rows)` and `openStretch(x, rows)`: where nothing is in front of the water.
- `errand([{way, doing}, {at, secs, doing}, ...])`: somebody does several things in a row. Left out, `at` is where the last step ended. `errand([...], true)`: out of a car first, and back into it at the end. Only there, a while, and home again: `thereAndBack(way, t, {sets, home})`. `surprise(() => ...)`: something that can happen all by itself once in a while. For a gag that begins with a vehicle, `comes: VEHICLE` does it.
- Who is where. If a gag takes somebody along who is usually somewhere else, it says so: `trips(() => [{name, from, back}])`. Everybody else asks `isAway(name)`, `backBy(name, ...)` or `tripOf(name)`, so nobody is ever in two places, or taken twice.
- `summon(VEHICLE, arrives, where)`: somebody is sent for. `arrives()` is called once they are in the picture. `sentFor`, `stillToCome` and `isGuest` tell how far that is.
- A gag that only happens at one time of day: `time: TIME.NIGHT`. The scene defines its times, as it does with what lamps run on: `const TIME = times({NIGHT: {now, picture, says}, ...})`. Whoever clicks it at another time sees that in the speech bubble.
- A gag that is built up click by click, and goes away again if nobody goes on: `forgets: 24, forgotten() {...}`.
- `raisedBy(rows, draw)` paints something higher up. Never change `oy` by hand.
- `moreOf('bath', x0, y0, x1, y1)`: an extra piece of something that can be clicked already.
- Somebody on foot is `afoot(t => [{...now, who, name, door}])`, where `now` comes from `strides` or an `errand`: the engine moves their legs, and opens that door when they are at it. `doorstep(door)` is where it is.
- `route(corners)` walks somebody along a path. `openUp(door)` and `throughDoor(...)` take them in or out of a house. `place(...)` draws a figure and its shadow. `legAt(table, q)` reads any timetable of `[when, ...]`.
- `stream(t, n, speed, (q, i) => ...)` is anything that keeps coming: smoke, steam, dust, drops. `arch(k)` is a hop, `settle(k)` rolls to a stop.
- `world('twenties', {during, begins, ends, from, look, instead, adds, wears})`: for a while the same street is in another time, or under snow. It is described once, in a file of its own (`seattle/worlds/twenties.js`, `meadow/winter.js`), and dissolves in and out by itself. See the top of `engine/worlds.js`.
- `inWorld('ferry', t, draw)`: something that may look different in another world. `onto('lawn', todays(draw))`: something that is only there today. A gag belongs to today unless it says `worlds`. Nobody else has to ask where we are; if somebody must: `elsewhere(t)`.
- Light: every dot on the canvas has a depth as well as a colour (`DEPTH` in `gpu.js`): the row where its thing touches the ground, and whether it lies flat or stands up. `cast`, `place` and the painted backdrop fill it in by themselves. Wrap a drawing in `groundedAt(row, draw)` if it isn't on the ground where it seems to be, such as something in the air or up a tree. At the end `lightUp()` goes over the picture once, with one rule for everything: what stands in front of a light shows us its dark side with a bright edge, what stands behind it is lit, and the ground takes light from everywhere.
- A lamp of any kind is a `fixture({power, light, glow, ...})` (`fixtures.js`): described once, and then `.shine(x, y, row)` on every frame, `.paint(p, draw)` for the part of a drawing that is lit, `.carries(draw)` for anything else that shines with it. Without another word it always has power. A scene can declare sources that fail, and which of them is the default, in `scene.js`: `const POWER = sources({GRID: t => ..., BATTERY: null})` and `setting({defaultPower: POWER.GRID})`, and then `fixture({power: POWER.BATTERY, ...})` for the exceptions. Each says how much of it is out just now, or `null` if it never fails. When a source fails, everything that runs on it goes dark by itself.
- Draw something that shines with `halo(x, y, rx, ry, colour, strong)` and there is nothing else to do. `light(x, y, reach, colour, strong, row)` is the same for something unseen; `row` is where on the ground it is. `torch` shines in one direction only, such as a headlamp, `beacon` is for one that turns, `lamp` for a homely one after dark, and `casts` for one endlessly far away, such as the moon (`FARLIGHT` in `lights.js` lists what it can say). Use `sheen` for whatever blinks: it doesn't light its surroundings, because light here may never flash.
- At the party (the old cheat code) every drawing dances by itself. If something is made of several parts, wrap them in `inBeat(x, draw)` so that they hop together.
- `within(x0, x1, draw)` lets a drawing show only between two edges.
- The names above mean the same thing everywhere: don't reuse them for something local.

## Good to know

- A click goes to whatever is really there (`findZone`): the last drawing with a dot on that spot, as long as the depth map says nothing nearer has covered it. Foliage doesn't count, so nobody is hidden behind a tree. For what isn't a drawing (flags, a star), and for a near miss, the topmost zone counts.
- The engine is formatted: `deno fmt --line-width 130 --single-quote scene/engine/*.js`. Drawings are not: there, a line is a stroke.

## Painting on the graphics card

Everything on the screen is painted by the graphics card. The code only says what goes where: `put`, `blit`, `cast`, `halo`, `light` and the rest add to one long list of strokes, which are painted in the order they were asked for. A gag never needs to know more than that.

- A golden text box means: your click has just started a gag. `gag` does that by itself, once per gag. What starts by itself is never golden.
- Never round a position before drawing (`Math.round(x)`). The engine puts everything, scenery and people alike, between the dots by one rule (`dotAt`), so all of it glides together when the view slides. `scene/same.sh` names whatever hops.
- Never go through a shape dot by dot. The code says what is where, and the card works out the dots. `engine/shapes.js` has boxes, ovals, lines, foam, light on the ground, text, and drawings that are turned or stretched; `pen` has the same tools as a `Sprite`; `kit/model.js` is for things in three dimensions. What never changes is drawn once, as a `Sprite`.
- Nothing waits for a shader. `SCENE.shaders()` lists the ones the first picture needs; any other is built in the background, and what it paints is left out until it is done. Brushes work the same way, and you don't have to do anything for it: the engine finds out by itself which ones are in the first picture.
- While the first shaders are being built, the engine rehearses the first frame (`rehearse`), so all drawings are ready by then. Don't do anything in `paint` that may happen only once.
- If none of those will do, write a brush: `const RING = brush(\`float d = length(vec2(AT - BIG / 2)); if (abs(d - K.x) > 1.) discard; paint(C, L / 16.);\`)`, then `RING(x, y, w, h, {c, l, k: [radius, 0, 0, 0]})`. `AT` is the dot within the shape, `BIG` its size, `P` the dot on the screen, `C` and `C2` colours, `L` how solid (0 to 16), `K` and `K2` four numbers of your own each (`k` and `k2`), `FLIPPED` whether it is turned round. `overlay: true` is for shadows and stains, which belong to what is there already.
- For a sky, water, or anything that changes the picture as it is so far, write a `shader` and lay it over with `wash(it, values, [x0, y0, x1, y1])`. Ask for `uniform sampler2D PICTURE` to get what has been painted up to then.
- In a shader, finish with one of four. `paint(colour, how solid)`: solid paint covers the glow behind it. `shine(colour, how strong)`: light. `retouch(colour)`: the same picture, only moved or tinted, and every glow stays. `outshine(colour before, colour after)`: light over the whole picture, which drowns out the lamps.
- Never `pow(x, 2.)` with an `x` that may be negative: some cards make black stripes of it. `sq(x)` is safe.
- A shader can take a depth apart with `rowOf(deep)` and `isFlat(deep)`, the same two as in the code.
- `mirror`, `FOOT`, `cut` and the like are how things are drawn just now. Never set one yourself: `facing`, `groundedAt`, `lyingAt`, `within`, `inBeat`, `together` and `behindNearer` do, and put it back.
- The finished picture can't be read back on every frame without making everything wait. `whatIsAt(x, y)` tells the depth and the paint at one spot, for a click.
- If the card forgets everything (a phone asleep), it is all made again. Make textures with `texture`, `image` or `Sprite`, and that takes care of itself.
- Without WebGL 2 the canvas stays empty, and the box around it gets the class `plain`.
