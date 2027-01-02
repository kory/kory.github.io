# How to make people walk somewhere

This guide shows three ways to put people in motion: on a fixed errand, strolling along the whole street, and temporarily away from their usual place.

Your scene must fill in `walkable` in its [settings](../reference/scene-settings.md). Without it the engine doesn't know where people can walk.

## Describe the person

A person is an object with a height and colours:

```js
const NEIGHBOR = { h: 23, top: K.PINK, leg: K.DENIM, skin: K.SKINA, hair: K.BROWN, long: 1 };
```

The [people reference](../reference/people.md) lists the other fields, such as `hat`, `coat` and `bag`. For clothes that only one person wears, add a function `wears(p, body)` that paints them on top.

## Send somebody on an errand

```js
const ERRAND = act(0);

function visits(door) {
  const way = wayTo([402, 264], doorstep(door));
  ERRAND.plan = errand([
    { way, speed: 34 },
    { at: doorstep(door), secs: 5, doing: 'waits' },
    { way, from: 1, to: 0 },
  ]);
  Object.assign(ERRAND, { at: clock, stay: ERRAND.plan.secs });
}

afoot((t) => {
  const now = playing(ERRAND, t) && ERRAND.plan.now(t - ERRAND.at);
  return now ? [{ ...now, who: NEIGHBOR, name: 'neighbor' }] : [];
});
```

`wayTo` computes the path once, so call it when the errand begins and keep the result. Each step either follows a `way` or stays `at` a spot for some seconds. `doing` is a name of your choice that lets you find out later what the person is doing.

The function you pass to `afoot` runs on every frame and returns everybody who is out. The engine moves their legs, hides them behind whatever is nearer, and makes them wait at the kerb when a car comes.

## Let somebody stroll along the street

```js
const JOGGER = stroller({ name: 'jogger', row: 366, speed: 30, every: [60, 120] });

afoot((t) => {
  const now = JOGGER.walk(t);
  return now
    ? [
        {
          x: now.x,
          y: 366,
          d: now.d,
          who: NEIGHBOR,
          moving: !now.stands,
          walked: now.s,
          name: 'jogger',
        },
      ]
    : [];
});
```

The jogger crosses the whole street, disappears, and returns after 60 to 120 seconds. They stop when somebody clicks them.

## Take somebody away from their usual place

Some people have a fixed place, like the children on the lawn. If your gag uses one of them, announce it with `trips`:

```js
trips(() =>
  playing(ERRAND) ? [{ name: 'farmer', from: ERRAND.at, back: ERRAND.at + ERRAND.stay }] : [],
);
```

Code that draws the farmer in the usual place can then ask `isAway('farmer')` and skip it. This prevents the same person from appearing twice.

## Use the front doors

`answer(door)` rings the bell and lets somebody open. It returns false if nobody is home. `openUp(door)` opens the door without anybody appearing. To show somebody going through a door, give their entry in `afoot` the field `door`, and the engine opens it when they get there.
