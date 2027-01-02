# How to add a gag

A gag is a joke that somebody sets off by clicking on something. Here's a complete one, a kite that leaves after two clicks:

```js
const KITE = act(8); // it lasts 8 seconds
const kiteArt = drawing(14, 20, 7, 10, (p) => {
  p.poly(
    [
      [0, -9],
      [6, -2],
      [0, 9],
      [-6, -2],
    ],
    K.RED,
    5,
  );
});

onto('lawn', (t, L) => {
  const age = playing(KITE, t) ? t - KITE.at : 0;
  const x = 560 - L,
    y = 268 + oy;
  named('kite', () => groundedAt(y, () => blit(kiteArt, x, y - 24 - age * 12)));
});

gag('kite', {
  title: 'GONE WITH THE WIND',
  about: 'The kite leaves without its string.',
  where: ['lawn'],
  clicks: 2,
  before: ['IT TUGS.'],
  on: KITE,
  during: 'TOO LATE.',
  start({ n }) {
    KITE.at = clock;
    play([
      [n, 'GOODBYE!', 0.2],
      ['farmer', 'THAT WAS A RENTAL.', 2.5],
    ]);
  },
});
```

Save it as `kite.js` in the folder of a scene you made with `bun scene/new.ts` and build. There's nothing to import or register, because the build picks up every `.js` file it finds in there. In Seattle, gags go in `seattle/gags/`, and you'd swap the farmer for somebody who lives there, like `kory`. If `drawing` and `onto` are new to you, do the [tutorial](../tutorial.md) first.

Keep each gag in its own file. That's more than tidiness: the engine uses the file to work out who's part of the gag, so a second gag in `kite.js` would get mixed up with this one.

## When it doesn't work

Typos in option names are the easy case, since the `--dev` build throws `kite: a gag has no option 'click'`. These three don't throw anything:

**It plays, but clicking again starts it over, and the book of gags never lists it.** You forgot `KITE.at = clock` in `start`. The lines play either way, so it looks fine at first, but as far as the engine knows the gag never ran.

**One of the lines never shows up.** The first item in each `play` line is the name of something clickable that's on screen right now. If nobody has that name, the line is dropped.

**Nothing happens when you click.** The name you pass to `gag` has to match the one in `named` (or `zoneAt`) exactly.

## Pick the smallest `where` you can

`where` lists the zones your gag takes up. Two gags can only run together if their zones don't overlap, so a gag that claims too much locks visitors out of everything else. Leave it out and it claims the entire scene, which you almost never want.

Seattle's zones are `sky`, `water`, `lawn`, `farwalk`, `road`, `nearwalk` and `garden`, and they're defined in `seattle/scene.js`. You can mix in a box of your own as `[left, far, right, near]`.

Think twice before you take `road`. When a visitor clicks something new, the engine cuts a small gag short to make room, but anything on the road plays to the end because a truck can't just vanish. Everybody else waits for you, so keep those short.

If your gag holds something open or leaves people standing around, give it an `ends()` that cleans up, since it can be cut short at any point.

## If it can't always start

Return `false` from `start` and put the excuse in `cannot`:

```js
  cannot: 'NO WIND.',
  start() {
    if (!windy) return false;
```

Don't call `say` before you return `false`. Nobody would see it, and the `--dev` build throws if you try.

For the common cases there are options, so you don't need a check in `start`. `dry: true` is for gags that don't work in the rain, and `time: TIME.NIGHT` for ones that only happen after dark. Both give the visitor a sensible answer for free.

## Gags that arrive by car

Use `comes` with the vehicle, and `start` runs when it drives into view:

```js
gag('pizza', { comes: PIZZACAR, where: ['road', 'lawn'], on: PIZZARUN, start: () => delivers() });
```

This also puts it in the pool of things that happen on their own now and then. [Add a vehicle](add-a-vehicle.md) covers the car itself, and getting somebody out of it and up to a door.

## Things that should happen once

Your `onto` callback runs every frame, so a plain `if (age > 3) sparkle(...)` sparkles until the gag ends. Use `firstIn`:

```js
if (age > 3 && firstIn(KITE, 'snaps')) sparkle(x, y, 20, [20, 50], [0.5, 1]);
```

It resets itself for the next run. Keep it last in the condition, because calling it is what uses it up.

## Try it without clicking through everything

`look.sh` takes a screenshot of the `--dev` build and prints any errors. This clicks the kite twice and waits three seconds, in a scene called `harbor`:

    scene/look.sh harbor kite 20 1440 900 "s.run(\`CLICK.kite({n: 'kite'})\`); s.wait(1); s.run(\`CLICK.kite({n: 'kite'})\`); s.wait(3)"

It's an ugly command, but `s.pokeAll()` won't do here. It clicks _everything_, so your kite ends up waiting its turn behind whatever else was on the lawn.

Add a `hint` once it works, or nobody will find it. All the other options are in the [gag reference](../reference/gags.md).
