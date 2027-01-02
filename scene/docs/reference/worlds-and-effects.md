# Worlds and effects

## world(name, options)

A world is a temporary version of the scene. [This guide](../how-to/create-a-world.md) shows how to make one.

| Option           | Meaning                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `during`         | The act that the world belongs to. Required.                                                                                |
| `begins`, `ends` | The seconds after the start of the act when it begins to spread, and when the present returns. Each change takes 4 seconds. |
| `from()`         | The spot on the screen where it spreads from, as `[x, row]`.                                                                |
| `look`           | A line of shader code that changes the colour `c`.                                                                          |
| `shimmer`        | The colour of the ring's edge as `[r, g, b]`.                                                                               |
| `instead`        | Replacements by name, as functions, or `null` for nothing.                                                                  |
| `adds`           | Functions that draw additional things, by layer. They receive `t`, `L` and the seconds since the act began.                 |
| `wears(x, y)`    | Draws something on everybody's head.                                                                                        |

| Function                           | Use                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| `inWorld(name, t, draw, ...about)` | Draws something that another world may replace. `about` is passed to the replacement. |
| `todays(draw)`                     | Turns a drawing function for `onto` into one that only draws in the present.          |
| `onlyToday(t, draw)`               | Draws something in the present only.                                                  |
| `elsewhere(t)`                     | Whether the scene is mostly in another world.                                         |
| `visiting(t)`                      | The current visit as `{world, a, begins, ends, from}`, or `null`.                     |

Nothing starts by itself in another world: `isDue`, `onCue`, `surprise` and `stroller` all pause.

## effect(name, options)

An effect moves everybody who is alive. [This guide](../how-to/create-an-effect.md) shows how to make one.

| Option      | Meaning                                                                                |
| ----------- | -------------------------------------------------------------------------------------- |
| `much(t)`   | The strength from 0 to 1. Required.                                                    |
| `how`       | What each kind does, as a movement or `null`. Required, and every kind must be listed. |
| `toward(t)` | The position in the world that everybody turns to.                                     |
| `stills`    | Nobody walks or hops during the effect.                                                |
| `trees`     | How far the trees bend along.                                                          |

If several effects are active, the strongest one is used. The engine's own kinds are `person`, `resident` (a person who faces us), `dog` and `dogAhead` (a dog that faces us).

## Movements

| Movement         | Options                    | Use                                                                                                   |
| ---------------- | -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `tips`           | `far` (1.15), `high` (.46) | Bends at the hip. `far` is the angle, and `high` is the height of the hip compared to the whole body. |
| `leans`          | `far` (.45)                | Tips forward over the feet.                                                                           |
| `dips`           | `legs` (.42), `down` (.34) | Lowers the front legs. Both values are compared to the height.                                        |
| `lowers`         | `by` (.42), `high` (.2)    | Lowers the heads of a group.                                                                          |
| `shivers`        | `far` (1)                  | Moves everything above the feet sideways, in dots.                                                    |
| `leftwards(way)` |                            | Adapts a movement to a drawing that faces left.                                                       |

You can write a movement of your own as `{turns, of(p, much)}`. `of` returns two functions. `to(u, v)` gives the new position of a spot on the body. `from(u, v)` does the reverse and returns a list of possible origins. `u` counts forward from where the creature stands. `v` counts from the ground and is negative above it. Set `turns` if the creature should face the target.
