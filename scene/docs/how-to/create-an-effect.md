# How to make everybody do something at once

An effect makes every person and animal in the scene move in a certain way for a while. In the Seattle scene, everybody bows during one of the gags. In the meadow, everybody shivers in winter.

Define the effect once, next to the gag that needs it:

```js
effect('shiver', {
  much: (t) => (playing(GLOBE, t) ? 0.5 + 0.5 * Math.sin(t * 16) : 0),
  how: {
    'person resident dog dogAhead': shivers(),
    cat: null,
  },
});
```

`much` returns the strength of the effect at time `t`, from 0 to 1. The effect is off while it returns 0.

`how` says what each kind of living thing does. A key can name several kinds, separated by spaces. Every kind in the scene must be listed, and `null` means that this kind doesn't take part. If you forget one, the `--dev` build stops and tells you its name.

## Choose the movements

| Movement         | What it does                                                  |
| ---------------- | ------------------------------------------------------------- |
| `tips()`         | bends forward at the hip, for people                          |
| `dips()`         | lowers the front legs and the head, for animals on four legs  |
| `leans()`        | tips forward over the feet, for birds                         |
| `lowers()`       | lowers the heads of a whole group that is seen from the front |
| `shivers()`      | moves everything above the feet a little to the side          |
| `leftwards(way)` | the same movement for a drawing that faces left               |

All drawings are expected to face right or to look straight at the visitor. Use `leftwards` for the others, or they will bow backwards.

## Point it at something

Add `toward: (t) => x` to make everybody face a position in the world. Those who look the other way turn round.

Add `stills: true` to stop everybody from walking and hopping while the effect is on. Add `trees: 2.6` to let the trees bend along.

## Name a new kind of creature

Whoever can take part has a kind, which is the first argument when you create the drawing:

```js
const fox = creature('fox', 24, 18, 12, 16, (p, f) => {
  /* ... */
});
```

After adding a creature, add its kind to every effect in the scene. The `--dev` build reminds you.

Objects that people hold or wear move with them if both are drawn inside `together(() => { ... })`. The engine already does this for everybody in `afoot`.
