# People and houses

## What a person looks like

A person is an object with these fields. Only the first five are required.

| Field                                   | Meaning                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `h`                                     | height in dots, about 20 to 28 for adults                                   |
| `top`, `leg`, `skin`, `hair`            | the colours of the shirt, trousers, skin and hair                           |
| `slim`                                  | the width of the body; 1 is normal                                          |
| `long`, `pony`, `bun`, `bald`, `silver` | the hairstyle                                                               |
| `hat`, `helmet`, `hood`, `shades`       | what they wear on the head                                                  |
| `coat`, `bare`, `shoe`, `bag`           | a coat, short trousers, the colour of the shoes, a backpack                 |
| `lead`, `push`                          | one arm, or both, stretched forward                                         |
| `run`                                   | they run                                                                    |
| `bold`                                  | they never wear a raincoat                                                  |
| `wears(p, body)`                        | paints extra clothes. `body` contains `H`, `hip`, `sh`, `hx`, `hy` and `o`. |

A dog has the fields `l` (length), `tall` (height compared to the length), `c` (colour), `sock`, `collar`, `fluff` and `perk`.

`pose(who, step, person)` returns the drawing of a person who faces right, and `resident(who, step)` one who faces us. A step of -1 is standing still.

## Showing people

`afoot((t) => [...])` adds people who walk freely. The function returns one entry for each person who is out.

| Field                    | Meaning                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `x`, `y`                 | the position of the feet on the ground                                                                               |
| `who` or `p`             | what the person looks like, or a finished drawing                                                                    |
| `d`                      | 1 for facing right, -1 for facing left                                                                               |
| `name`, `tall`           | the name for clicks, and the height of the clickable area                                                            |
| `moving`, `walked`       | whether the legs move, and the distance walked so far                                                                |
| `door`                   | the front door that opens when they are near it                                                                      |
| `hop`                    | how far above the ground they are                                                                                    |
| `inside`                 | 1 while they sit in a car, 0 when they are out                                                                       |
| `car`                    | the parked car that they get in or out of: `{x, y, w, art, turned, doors}`. Leave it out for the vehicle on the road |
| `pushes`                 | the length of something they push, so that others keep away                                                          |
| `today`                  | they belong to the present and vanish in another world                                                               |
| `then(X, Y, d, L, hand)` | draws what they hold                                                                                                 |

`byTheCar(car, u, left)` returns the spot next to a parked car, `u` dots behind its front. Use `left = true` for drivers, because they sit on the left. A car that faces left shows us its left side, so its driver gets in on our side. For the vehicle on the road, Seattle has `besideCar` (`seattle/gags/rides.js`).

`outWalking(...)` adds people who walk along a pavement all the time, and some who knock on doors. `stroller({name, row, speed, every})` is somebody who crosses the street's whole length now and then.

## Finding the way

| Function                        | Result                                                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `wayTo(from, to, options)`      | A path around all obstacles. `more` adds boxes to avoid, and `wide` is the width needed.                               |
| `roomFor(x, y, wide)`           | Whether somebody can stand there.                                                                                      |
| `errand(steps, fromCar)`        | A plan with several steps. With `fromCar`, the person gets out of a car first and back in at the end.                  |
| `plan.now(seconds)`             | The current position, the name of the step (`doing`), its progress from 0 to 1 (`k`) and its age in seconds (`since`). |
| `plan.when(name)`, `plan.secs`  | When a step begins, and the length of the whole plan.                                                                  |
| `whenIn(at, plan)`              | A function that gives the seconds from now until a step begins.                                                        |
| `thereAndBack(way, t, options)` | A simple walk to a place and back.                                                                                     |

## Who is where

Call `trips(() => [{name, from, back}])` when a gag takes somebody away from their usual place. `isAway(name)`, `backBy(name)` and `tripOf(name)` then give the answers to everybody else.

## Houses

`DOORS` lists the front doors. Each has an `x` and the row of its threshold, `foot`.

| Function                     | Result                                                |
| ---------------------------- | ----------------------------------------------------- |
| `answer(door, silent)`       | Rings the bell. Returns false if nobody is home.      |
| `openUp(door)`               | Opens the door without anybody answering.             |
| `doorstep(door, aside, out)` | The position in front of the door.                    |
| `doorsInView()`              | The doors that are visible and free, in random order. |
| `doorsBy(x)`                 | All doors, the nearest one first.                     |
| `freeHouse(door)`            | Whether a gag can take place there.                   |
| `occupies(() => door, on)`   | Announces that a gag uses this house.                 |
| `plotOf(door)`               | The ground that belongs to the house, as a zone.      |
