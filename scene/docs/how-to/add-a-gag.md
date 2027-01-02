# How to add a gag

A gag is a small animated story that a visitor starts by clicking on something. This guide assumes that you have a scene and know how to draw in it. If you don't, follow the [tutorial](../tutorial.md) first.

## Create the file

Put each gag in a file of its own, for example `scene/seattle/gags/kite.js`. The engine uses the file to decide what belongs together. Everything in one file gets the same colour of speech bubble while the gag is on.

All files of a scene share one scope, so each name can only be used once. The build reports a name that is used twice.

## Describe the gag

```js
const KITE = act(12);

gag('kite', {
  title: 'GRADIENT ASCENT',
  about: 'The kite flies off with somebody attached to it.',
  where: ['lawn'],
  clicks: 3,
  before: ['IT TUGS.', 'IT TUGS HARDER.'],
  on: KITE,
  during: 'HELP!',
  start({ n }) {
    KITE.at = clock;
    play([
      [n, 'GOODBYE!', 0.2],
      ['kory', 'LET GO OF THE STRING.', 3],
    ]);
  },
});
```

The first argument is the name of whatever has to be clicked. Use the name that you gave it with `named` or `zoneAt` when you drew it. A list of names also works, and then a click on any of them counts.

`on` tells the engine how long the gag lasts. It can be an act, a stop, a vehicle, a function, or a list of these. The engine needs it for two things: it keeps other gags out of the way, and it notes in the book of gags that this one has been seen.

## Say where it takes place

`where` lists the parts of the street that the gag occupies. Two gags can only run at the same time if their zones don't overlap. The scene defines names for its zones in `setting`, and you can also give a box of your own as `[left, far, right, near]`.

If you leave `where` out, the gag occupies the whole scene and nothing else can run alongside it. Choose the smallest zones that are true. A gag in the sky should not block the road.

## React to rain and to the time of day

Add `dry: true` to a gag that can't happen in the rain. A click on it then ends the rain, and the gag starts once it is dry.

Add `time: TIME.NIGHT` if it only happens at night. The available times are defined by the scene. Anybody who clicks at the wrong time gets an answer that says when to come back.

## Start it with a vehicle

Use `comes` for a gag that begins when a vehicle arrives. The engine also sends that vehicle by itself from time to time.

```js
gag('pizza', { comes: PIZZACAR, where: ['road', 'lawn'], on: PIZZARUN, start: () => delivers() });
```

[Add a vehicle](add-a-vehicle.md) explains how to create one.

## Do something only once

Your drawing function runs on every frame. Use `firstIn` for anything that must happen a single time during the gag, such as a burst of sparks:

```js
if (t - KITE.at > 3 && firstIn(KITE, 'snaps')) sparkle(x, y, 20, [20, 50], [0.5, 1]);
```

It returns true once each time the act runs, and you never have to reset it. Put it last in the condition, because asking counts as doing it.

## Give a hint

`hint` is a line that one of the people in the scene may say when nothing else is going on. `clue` is the longer text for visitors who ask the book of gags for help. If you leave out `clue`, the book uses the hint.

## Check it

Build with `--dev` and click through the gag. The [gag reference](../reference/gags.md) lists every option, and [Test a change](test-a-change.md) describes the automatic checks.
