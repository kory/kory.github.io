# How to add a vehicle

This guide adds a van to the road, lets it stop when somebody clicks it, and has the driver walk to a door.

## Let it drive by

Draw the vehicle as if it drove to the left. The engine mirrors it when it comes from the other side, and keeps lettering readable.

```js
const MILK = {
  name: 'milk',
  wait: 12,
  speed: 70,
  body: 66,
  tall: 26,
  art: portrait(78, 34, (p) => truck(p, 78, WHITE)),
};
drives(MILK);
```

`portrait(w, h, draw)` makes a drawing whose point (0, 0) is at ground level near the left edge. `truck` comes from `kit/vehicles.js`. The engine adds the headlights, the brake lights, the shadow and the clickable area, and picks the vehicle at random from time to time.

`wait` is the least number of seconds until the next vehicle may follow. `body` is the length of the vehicle in dots.

If the vehicle has moving parts, leave out `art` and give it a function `draw(x, y, bump, L)`. Inside that function, call `driveBy(name, tall)(art, x, y, bump, L)` for the vehicle itself and paint the moving parts afterwards.

## Let it stop

A stop is an act for a vehicle. `parkAt` finds a place where the vehicle is in full view and can still brake in time.

```js
const MILKSTOP = stops(8);

clicks({
  milk({ n }) {
    if (!isOn(MILKSTOP)) parkAt(MILKSTOP, inView(W * 0.4));
    takeTurns(n, ['FRESH MILK!', 'WHOLE OR SKIMMED?'], 0.6);
  },
});
```

Positions on the street are always positions in the world. `inView(W * .4)` converts a position on the screen, here 40 percent from the left edge.

`parkAt` returns `null` if another vehicle has already stopped. Otherwise it returns an object with `at` (where the vehicle stands), `still` (the time at which it has stopped), `wait` (the seconds until it brakes) and `box` (the ground it covers).

## Let the driver get out

Plan the walk as an errand, which is a list of steps, and pass it to `getsOut`:

```js
const MILKRUN = act(0),
  MILKMAN = { h: 24, top: K.SNOW, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN };

function delivers(door) {
  const park = parkAt(MILKSTOP, DOORS[door].x);
  if (!park) return false;
  const front = doorstep(door),
    way = wayTo([park.at + fromNose(20), 338], front, { more: [park.box] });
  const when = getsOut(
    MILKRUN,
    MILKSTOP,
    park.still,
    errand(
      [
        { way, speed: 44, doing: 'goes' },
        { at: front, secs: 2, doing: 'rings' },
        { way, from: 1, to: 0, speed: 44, doing: 'returns' },
      ],
      true,
    ),
  );
  play([
    ['milk', 'MILK!', park.wait + 0.5],
    ['door' + door, 'AT LAST.', when('rings') + 0.5],
  ]);
  return true;
}

afoot((t) => {
  const now = MILKRUN.plan?.now(t - MILKRUN.at);
  return now ? [{ ...now, who: MILKMAN, name: 'milkman' }] : [];
});
```

`getsOut` starts the errand when the vehicle has stopped, and lets it drive off once the driver is back inside. It returns a function that tells you when a step begins, counted in seconds from now. Use that for the speech bubbles.

`wayTo` finds a path around parked cars, trees and other obstacles. `afoot` draws the driver. Pass the vehicle's `box` in `more`, or the path may lead through the vehicle itself.

## Send for it

`summon(MILK, arrives)` makes the vehicle the next one on the road. The function `arrives` runs as soon as the vehicle is in the picture.

Inside a gag, `comes: MILK` does this for you and calls `start` on arrival. The vehicle then also appears by itself once in a while.
