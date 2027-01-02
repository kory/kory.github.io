# How to show the scene in another time or season

A world is a temporary version of the same street, such as the 1920s or winter. It spreads across the picture from one spot, stays for a while, and dissolves again. Describe it in a file of its own. Existing gags don't need any changes.

`seattle/worlds/twenties.js` and `meadow/winter.js` are complete examples.

## Write the gag that leads there

A world belongs to an act, and a gag starts that act. List the act in the gag's `on`.

```js
const GLOBE = act(26);

gag('globe', {
  title: 'SNOW DAY',
  about: 'Somebody shook the snow globe.',
  clicks: 2,
  on: GLOBE,
  during: 'STOP SHAKING ME.',
  start({ n }) {
    GLOBE.at = clock;
    play([
      [n, 'BRR!', 0.2],
      ['farmer', 'THE FORECAST SAID SUNNY.', 6],
    ]);
  },
});
```

Leave out `where`. The gag then occupies the whole scene, and other gags wait until the world has gone.

## Describe the world

```js
world('winter', {
  during: GLOBE,
  begins: 1,
  ends: 21,
  from: () => [W / 2, 284],
  look: 'float l = dot(c, vec3(77, 150, 29)) / 256.; c = mix(c, vec3(l + 30.), .7);',
  instead: { scarecrow: (x, y) => place(snowmanArt(), x, y) },
  adds: { lawn: (t) => snowfall(t) },
});
```

`begins` and `ends` count from the start of the act. The ring needs 4 seconds to cross the picture each time, so the act must last at least 4 seconds longer than `ends`.

`look` is a line of shader code that changes every colour. The variable `c` is the colour, with red, green and blue between 0 and 255.

## Replace things

Anything that looks different in another world must be drawn through `inWorld`:

```js
inWorld('scarecrow', t, () => place(scarecrow(), x, y, 1, L), x, y);
```

The third argument draws the normal version. Everything after it is passed to the replacement that the world lists under `instead`. A replacement of `null` means that the thing is missing in that world.

## Remove things that belong to the present

Wrap a layer in `todays` if it should disappear in every other world:

```js
onto(
  'lawn',
  todays((t, L) => scooters(t, L)),
);
```

For a person in `afoot`, add `today: true` to their entry. Vehicles disappear without any help. The clickable areas always follow what the visitor sees.

## Add a gag that only exists there

Gags belong to the present by default. Set `worlds: 'winter'` for one that can only be started in winter, or `worlds: 'any'` for one that works everywhere.

Build with `--dev` to check the world. The checks report a replacement that nothing ever asks for, and a world that no gag leads to.
