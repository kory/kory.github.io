# The homepage scene

A West Seattle sunset, looking over the neighbours' roofs to the Olympic Mountains. `seattle.js` is generated, and is what the homepage loads: edit the rest, then `deno run -A scene/build.ts seattle`. How everything works is in `../README.md`.

| Where | What is in it |
|---|---|
| `scene.json` | which files, in which order, and what is taken from the kit |
| `scene.js` | the place: its size, the horizon, the road and the pavements, and what the engine is told about them |
| `painting.js` | one frame, back to front: `paintFar` and `paintNear` |
| `place/` | sky and far shore, mountains, the street, our garden, the lamps, the living room beside very wide screens, the sky of a hallucination. `big-clouds.js` is not in the page: how to switch it on is at the top of the file |
| `life/` | walkers, picnic, patio, Kory, Pepper (`pup`), birds, bunnies and the cat, flags and the eagle |
| `vehicles/` | whatever drives by or is parked. `parked.js` has the cars at the kerb (`PARKED`) and the ordinary traffic |
| `sea/` | ferry, carrier, container ship, sailboats, surfer, water taxi |
| `gags/` | one file per gag. Each starts with a line that says what it is |
| `talk.js`, `clicks.js` | what people say when nothing is going on, and what clicking the garden does |
| `art/` | the photo of the sunset, its colours, and the skyline |

Clicks, hints and timetables live in the file of whatever they belong to.

- The places a gag can add itself to (`onto`), from back to front: mountains, behindShip, offshore, sea, trees (only to be clicked), houses, lawn, farPavement, road, kerb, pavement, path, hands, air, light.
- On our side of the street `oy` is already shifted by `NARROW`. `onStage(...)` draws somebody on a walk at the right depth.
- Whoever walks across the driveway is told by `mindTheCar` to wait or to hurry.
- The fire truck, the ambulance and the police car are drawn from photos of Seattle's own.
- `seaview.html` is the scene by itself; it uses the same script and `style.css` as `index.html`, so anything the script looks up on the page may be missing.
- Several stories behind one click: `shuffled([...])` when the page opens, then one after another (`ORDER` in `evergreens.js`, `SCENES` in `ferryline.js`). A vehicle with `everywhere: true` does its own driving, and gets the road to itself for `stays` seconds.
- `emergencyCall(kind, x, L)` (`gags/callout.js`) sets off a fire or somebody fainting at one of the houses in `HOUSECALLS`; the truck pulls up there by itself. `unloading(x, y, e)` in `vehicles/ambulance.js` is how the medic and the stretcher get out of the ambulance, `e` seconds in; run it backwards and they get in.

Repeats left alone on purpose (looked at one by one, December 2026):

- Drawings: runs of `p.box`, `p.ell`, `p.tube` and lists of coordinates are the picture itself. That includes the pickup's fatter wheels, arms and legs, stemmed flowers, and the two pictures in the living room.
- The heather in `place/street.js` draws its random numbers in another order than `scatter`; sharing it moves flowers all over the garden.
- Two-line look-alikes with different numbers: "where am I, am I on screen", how the ferry and container ship bob, sizes of the people and dog sheets, a tree's outer edges.
