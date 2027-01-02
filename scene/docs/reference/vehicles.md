# Vehicles and the road

## Fields of a vehicle

| Field                 | Meaning                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `name`, `tall`        | the name for clicks, and the height of the clickable area                                                             |
| `art`                 | the drawing, facing left                                                                                              |
| `draw(x, y, bump, L)` | draws the vehicle if it is more than one drawing                                                                      |
| `wait`                | the least number of seconds until the next vehicle                                                                    |
| `speed`               | dots per second                                                                                                       |
| `body`                | the length of the vehicle itself                                                                                      |
| `long`                | the length including anything behind it                                                                               |
| `doors`               | the positions of the car doors, counted from the front: `[[from, to], ...]`. A sliding door is `[from, to, 'slides']` |
| `often`               | how likely it is compared to others; the default is 1                                                                 |
| `oneWay`              | it only ever comes from the right                                                                                     |
| `pullsIn`             | how many dots it will drive further for a gap at the kerb                                                             |
| `everywhere`, `stays` | it controls its own movement, and occupies the road for this many seconds                                             |

`drives(vehicle)` adds it to the traffic. `ordinary(art, ...)` adds plain cars that come between the interesting ones.

## Stopping

| Function                                | Result                                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `stops(seconds)`                        | A new stop, which is an act for a vehicle.                                                                                       |
| `parkAt(stop, x, fits, gaps)`           | Lets the vehicle on the road stop near `x`, in full view. `fits(at, aside)` can refuse a place. Returns `null` if it can't stop. |
| `pullUp(stop, x)`                       | Lets it stop exactly at `x`. Returns the seconds until it brakes, or `null`.                                                     |
| `leavesAt(stop, time)`                  | Sets when it drives off.                                                                                                         |
| `stoodFor(stop)`                        | How long it has been standing still. Negative while it is still rolling.                                                         |
| `getsOut(act, stop, still, plan, more)` | Lets somebody get out, run an errand, and get in again.                                                                          |
| `waitsFor(stop, plan, at)`              | Keeps the vehicle there until an errand is over.                                                                                 |

The result of `parkAt` contains `at`, `wait`, `still`, `aside` and `box`. `aside` is the number of rows that the vehicle stands further up because it has pulled in at the kerb.

`inView(u)` converts a position on the screen to one in the world. `fromNose(u)` is the position of something `u` dots behind the front of the current vehicle, measured from its left end.

## Calling a vehicle

| Function                                  | Result                                                            |
| ----------------------------------------- | ----------------------------------------------------------------- |
| `summon(vehicle, arrives, where, turned)` | Sends for it. `arrives()` runs when it is in the picture.         |
| `sentFor(vehicle)`                        | It is on its way or already there.                                |
| `stillToCome(vehicle)`                    | It is on its way.                                                 |
| `isGuest(vehicle)`                        | It is on the road because somebody sent for it.                   |
| `sendAway(vehicle)`                       | It doesn't have to come any more.                                 |
| `turnRound(then)`                         | The current vehicle leaves the picture and comes back from there. |

## Closing the road

`closure()` creates an object that can occupy the road like a vehicle, for a parade or a game. `close(it, secondsOrAct, begins)` waits for the last car to leave and then calls `begins()`. The road stays empty for the given time, or for as long as the act is on.
