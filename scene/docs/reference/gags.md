# Gags, clicks and speech

## Options of gag(name, options)

`name` is what has to be clicked, or a list of names. Wherever an option holds words, you can give one line, a list of lines, or a function that receives the click.

### What it is

| Option            | Meaning                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `title`           | The title in the book of gags. Gags without a title aren't counted. Requires `on`.        |
| `about`           | A plain description for the book.                                                         |
| `clue`            | The text for visitors who ask the book for help. The default is `hint`.                   |
| `hint`, `hinted`  | A line that somebody in the scene may say about it, and options for `hintAt`.             |
| `colour`          | The colour of its speech bubbles. Any free colour is used if you leave it out.            |
| `kinds`, `kind()` | The variations of a gag as `{key: [title, about, clue]}`, and which one is running.       |
| `bonus`           | The book hides this gag until it has been found.                                          |
| `minor`           | A small reaction. It starts with the first click, at any time, and never blocks anything. |

### How it starts

| Option                   | Meaning                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `start(e)`               | Starts the gag. Return `false` if it can't start here.                                    |
| `clicks`                 | The number of clicks: `3`, `[2, 5]` for a random number, or a function. The default is 1. |
| `apart`                  | Everybody with this name counts their own clicks.                                         |
| `before`                 | The answers to the clicks before the last one.                                            |
| `hello`                  | The immediate answer if the first line of the gag comes more than a second later.         |
| `comes`                  | The vehicle that the gag begins with.                                                     |
| `always(e)`              | Runs with every click.                                                                    |
| `forgets`, `forgotten()` | The clicks are lost after this many seconds, and what happens then.                       |

### While it runs

| Option                  | Meaning                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `on`                    | What shows that the gag is on: an act, a stop, a vehicle, a closure, a function, or a list of these. |
| `during`                | The answer to a click while it is on.                                                                |
| `cast`                  | People from other files who take part without speaking.                                              |
| `joins(e)`, `joinIn(e)` | When a click takes part in another gag, and what happens then.                                       |
| `ends()`                | Winds the gag down early to make room for another one.                                               |
| `finishes`              | It is always played to the end.                                                                      |

### When and where it can run

| Option                 | Meaning                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `where`                | The zones that it occupies. Everything if you leave it out.                               |
| `rides`                | Vehicles and stops that belong to the gag and therefore don't block it.                   |
| `waits()`              | Something else that has to end first: a gag, or its description in words.                 |
| `busy`                 | The answer while it has to wait.                                                          |
| `when(e)`, `otherwise` | A condition, and the answer if it isn't met.                                              |
| `time`                 | A time of day from the scene's `times`.                                                   |
| `worlds`               | The [worlds](worlds-and-effects.md) in which it can run. The default is the present only. |
| `dry`, `soaked`        | It needs dry weather, and the answer in the rain.                                         |
| `weather`, `rains`     | It is a kind of weather, and whether that weather is wet.                                 |
| `anytime`              | It never waits for anything.                                                              |
| `walks`                | Its vehicle can stop anywhere and never has to turn round first.                          |
| `cannot`               | The answer if `start` returned `false`.                                                   |

## Other ways to react to a click

| Function                              | Use                                                               |
| ------------------------------------- | ----------------------------------------------------------------- |
| `clicks({name(e) {...}})`             | A small reaction without a gag.                                   |
| `lines('A', 'B')`                     | A reaction that says the lines in turn.                           |
| `dearly('A')`                         | The same with hearts.                                             |
| `talks({name: ['A', 'B']})`           | What somebody says when nothing else is happening.                |
| `hintAt(name, clicks, text, options)` | A hint for something that isn't a gag.                            |
| `sighting(name, options)`             | An entry in the book of gags for something that can't be clicked. |
| `surprise(run)`                       | Something that may happen by itself once in a while.              |

The click `e` contains `n` (the name), `i` (the number at the end of the name), `z` (the clickable area), `cx` and `cy` (its middle), and `x` and `y` (the position of the click).

## Clickable areas

| Function                             | Use                                               |
| ------------------------------------ | ------------------------------------------------- |
| `named(name, draw)`                  | Makes everything drawn inside clickable.          |
| `zoneAt(name, x, y, wide, up, down)` | An area around somebody's feet.                   |
| `zone(name, x0, y0, x1, y1)`         | Any rectangle.                                    |
| `moreOf(name, x0, y0, x1, y1)`       | An additional area for something that has one.    |
| `zoneOf(name)`                       | The current area with this name, or nothing.      |
| `ago(name)`                          | The number of seconds since the last click on it. |

The function `zone` has nothing to do with the zones in `where`. The first is an area of the screen, and the second is a part of the street.

## Speech

`say(text, name, wait, options)` shows one speech bubble. `play([[name, text, seconds, options], ...])` shows a dialogue. A dialogue of two or more lines keeps other gags out of the gag's zones until it is over.

| Option        | Meaning                                                   |
| ------------- | --------------------------------------------------------- |
| `up`, `aside` | Moves the bubble up or to the right, in dots.             |
| `beside`      | Puts it to the left (-1) or the right (1) of the speaker. |
| `at: [x, y]`  | Puts it at a spot in the world.                           |
| `under`       | Puts it below that spot.                                  |
| `glass`       | The spot is on the screen.                                |

`nextLine(list, key)` returns the next line of a list. `takeTurns(name, list)` says it. `byThemselves(script)` plays a dialogue that a click may interrupt.
