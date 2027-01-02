# The Seattle scene

This scene is the homepage of the site. It shows a street in West Seattle at sunset, with the Olympic Mountains behind the houses. `index.html` and `seattle.html` both load it.

Build it with `deno run -A scene/build.ts seattle` from the root of the repository. The build writes `seattle.js`, so don't edit that file by hand. The [main README](../README.md) leads to the documentation of the engine.

## Files

| Path                   | Contents                                                                         |
| ---------------------- | -------------------------------------------------------------------------------- |
| `scene.js`             | The settings: the size of the world, the horizon, the road, the zones.           |
| `painting.js`          | The order of painting for one frame.                                             |
| `place/`               | The sky, the mountains, the street and the garden.                               |
| `life/`                | People and animals that are always there, and the flags.                         |
| `vehicles/`            | Vehicles that drive by or are parked. `parked.js` contains the cars at the kerb. |
| `sea/`                 | The ferry and the other boats.                                                   |
| `gags/`                | One file for each gag. Each starts with a description.                           |
| `worlds/`              | The 1920s, which the DeLorean leads to.                                          |
| `talk.js`, `clicks.js` | What people say when nothing is happening, and the reactions in the garden.      |
| `music.js`             | The tunes for day and night.                                                     |
| `art/`                 | The photo behind the sky, its palette, and the outline of the mountains.         |

`place/big-clouds.js` is not part of the page. The top of the file explains how to switch it on.

## Layers

Gags can add drawings to these layers with `onto`. They are listed from back to front: `behindRange`, `mountains`, `behindShip`, `offshore`, `sea`, `trees`, `houses`, `lawn`, `farPavement`, `verge`, `gutter`, `road`, `kerb`, `pavement`, `path`, `hands`, `air`, `light`.

## Peculiarities

The far side of the street is drawn closer to us than it really is. The constant `NARROW` holds the difference in rows. Positions of people on foot always use the rows of our side. Subtract `NARROW` when you paint something on the far side at the same row.

The driveway belongs to the DeLorean. `mindTheCar` tells people on the pavement to wait or to hurry when the car needs the space.

`emergencyCall(kind, x, L)` in `gags/callout.js` starts a fire or a medical emergency at one of the houses. The fire truck or the ambulance then comes without further instructions.

`seattle.html` shows the scene without the rest of the homepage. Some elements are missing there, so check that an element exists before you use it.

The fire truck, the ambulance and the police car are based on photos of real vehicles in Seattle.

## Repetitions to leave alone

Some code looks repetitive for a reason. Long runs of `p.box` and `p.ell` are drawings, and each line is a part of the picture. The heather in `place/street.js` uses its random numbers in a special order. If it used `scatter` like the rest, the flowers in the whole garden would move.
