# Time and movement

All times are in seconds. `clock` is the current time, and it pauses while the page is hidden.

## Acts

An act is an object that describes something that lasts for a while. Its field `at` holds the time when it began, and `stay` holds its length.

| Function                       | Result                                                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `act(seconds, more)`           | A new act with any additional fields. Start it with `IT.at = clock`.                                                                                                |
| `playing(it, t)`               | Whether it is going on.                                                                                                                                             |
| `isOn(it, ...)`                | Whether it is going on or already planned.                                                                                                                          |
| `firstIn(it, key, run)`        | True once each time the act runs. `run` replaces the start time as the mark of a new run.                                                                           |
| `isDue(it, t, free, soon)`     | For things that start by themselves. True when `it.next` has passed, nothing else is going on, and `free()` is true. Otherwise it tries again after `soon` seconds. |
| `onCue(it, t)`                 | Starts an act every `it.every` seconds if nothing else is going on.                                                                                                 |
| `hold(seconds)`                | Keeps other gags out of this gag's zones. Gags do this by themselves for everything in `on`.                                                                        |
| `engaged(zones)`, `showtime()` | Whether a gag occupies these zones, and whether anything at all is going on.                                                                                        |
| `tick(object, t)`              | The seconds since the last call with this object.                                                                                                                   |

## Curves

| Function                          | Result                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `clamp(v, a, b)`, `lerp(a, b, k)` | A value kept between limits, and a value between two others.                    |
| `smooth(a, b, v)`                 | 0 before `a`, 1 after `b`, and a smooth change in between.                      |
| `during(a, end, rise, fall)`      | Rises from 0 to 1, stays there, and returns to 0 at `end`.                      |
| `arch(k)`                         | Rises from 0 to 1 and returns to 0 while `k` goes from 0 to 1.                  |
| `settle(k)`                       | Goes from 0 to 1 and slows down.                                                |
| `legAt(table, q)`                 | The current entry in a list of `[when, ...]`, and the progress to the next one. |

## Movement

| Function                                                | Result                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `inAnArc(k, from, to, high)`                            | The position of something that is thrown from one spot to another. A negative `high` gives a hanging line. |
| `route(corners)`                                        | A path along a list of corners. `.at(q)` is the position, `.long` the length.                              |
| `stream(t, n, speed, one)`                              | Calls `one(q, i)` for each of `n` particles in an endless stream, such as smoke. `q` goes from 0 to 1.     |
| `hinge(seconds)`, `flip(hinge)`, `ajar(hinge, t, rise)` | Something that opens and shuts, how to switch it, and how far open it is.                                  |

## Chance

| Function                 | Result                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| `rnd(a, b)`              | A random number.                                                                                    |
| `cell(x, y)`             | A random number from 0 to 1 that is always the same for the same arguments.                         |
| `freshPick(list, often)` | A random entry. Entries that haven't come up for a long time are more likely.                       |
| `oneOf(deck, list)`      | A random entry. Every entry comes up once before any is repeated. `deck` is an array that you keep. |
| `shuffled(list)`         | The list in random order.                                                                           |

## Sparks

`sparkle(x, y, n, [slow, fast], [brief, long])` throws sparks in all directions. `spray(x, y, n, [x0, x1], [y0, y1], colours)` throws coloured ones with the given speeds. `hearts(x, y)` shows hearts. `burst(x, y, n, make)` creates any other particles from the object that `make(i)` returns.
