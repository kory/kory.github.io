# Tutorial: build your first scene

In this tutorial you will create a scene, put a lighthouse in it, and make the lighthouse react to clicks. You need [Bun](https://bun.com) and a browser with WebGL 2. Some JavaScript experience helps, but you don't need to know anything about graphics.

Run every command from the root of the repository.

## 1. Create the scene

    bun scene/new.ts harbor
    bun scene/build.ts harbor

The first command copies the meadow scene into a new folder, `scene/harbor`. The second one combines the engine, the kit and your scene into a single file, `scene/harbor/harbor.js`.

Open `scene/harbor/index.html` in your browser. You should see a farmhouse on a country road, with a few people and some traffic. Move the mouse to the left and right to look around.

## 2. Draw a lighthouse

Create the file `scene/harbor/lighthouse.js`. The build includes every JavaScript file in the scene's folder, so you don't have to register it anywhere.

```js
const lighthouseArt = drawing(20, 46, 10, 43, (p) => {
  p.poly(
    [
      [-5, 0],
      [5, 0],
      [3, -30],
      [-3, -30],
    ],
    K.SNOW,
    6,
  );
  p.box(-5, -12, 5, -7, K.RED, 5);
  p.box(-4, -24, 4, -19, K.RED, 5);
  p.box(-4, -31, 5, -30, K.INK, 3);
  p.box(-2, -36, 3, -31, K.GOLD, 6);
  p.poly(
    [
      [-4, -36],
      [5, -36],
      [0, -41],
    ],
    K.RED,
    4,
  );
});
```

`drawing` creates a picture that is 20 dots wide and 46 dots high. The next two numbers, 10 and 43, say where the point (0, 0) is inside it. We put that point in the middle of the lighthouse, at ground level. Everything above the ground therefore has a negative y.

Each shape ends with a material and a shade. `K.RED` is a material, and its shades run from 0 (dark) to 7 (light).

## 3. Put it on the lawn

Add this below the drawing:

```js
onto('lawn', (t, L) => {
  const x = 760 - L,
    y = 264 + oy;
  named('lighthouse', () => place(lighthouseArt, x, y, 1, L));
});
```

`onto` adds something to a layer of the scene, in this case the lawn. The engine calls your function on every frame, and passes the time in seconds and the left edge of the view.

The lighthouse stands at 760 in the world. Subtracting `L` turns that into a position on the screen, which changes as the visitor looks around. `oy` does the same for the vertical direction.

`place` paints the drawing and its shadow. `named` makes it clickable under the name "lighthouse".

Build the scene again and reload the page. The lighthouse is to the right of the large tree, so you may have to look to the right.

## 4. Make it react

So far, nothing happens when you click the lighthouse. We will give it a gag that starts with the second click.

Add this line at the top of the file. An act is something that goes on for a while, and this one lasts 10 seconds.

```js
const LIGHTHOUSE = act(10);
```

Then add the gag at the end of the file:

```js
gag('lighthouse', {
  title: 'BEACON',
  about: 'The lighthouse lights up and complains about the sea.',
  where: ['lawn'],
  clicks: 2,
  before: ['THERE IS NO SEA HERE.'],
  on: LIGHTHOUSE,
  during: 'I AM WORKING.',
  hint: `${TAP} THE LIGHTHOUSE TWICE.`,
  start({ n }) {
    LIGHTHOUSE.at = clock;
    play([
      [n, 'FINE. I WILL SHINE ANYWAY.', 0.3],
      ['farmer', 'WHO ORDERED A LIGHTHOUSE?', 3.5],
    ]);
  },
});
```

The first click shows the line from `before`. The second click calls `start`, which sets the beginning of the act to the current time, `clock`. `play` then shows two speech bubbles, one after 0.3 seconds and one after 3.5 seconds. The name `n` is whatever was clicked.

## 5. Light the lamp

The lamp should only shine during the gag. Replace the `onto` block with this one:

```js
onto('lawn', (t, L) => {
  const x = 760 - L,
    y = 264 + oy;
  named('lighthouse', () => place(lighthouseArt, x, y, 1, L));
  if (playing(LIGHTHOUSE, t)) {
    const much = during(t - LIGHTHOUSE.at, LIGHTHOUSE.stay, 1, 2);
    groundedAt(y, () => halo(x, y - 34, 18, 14, WARMTH, 11 * much));
  }
});
```

`playing` is true while the act goes on. `during` rises from 0 to 1 in the first second and returns to 0 in the last two, so the lamp fades in and out. `halo` paints the glow and lights up the surroundings. `groundedAt` tells the engine that the lamp belongs to something standing at row `y`, although it hangs in the air.

Build the scene, reload the page, and click the lighthouse twice. It lights up and starts to talk.

## 6. Check your work

The normal build is small and hides mistakes. This command builds a second version with checks and takes a picture of the scene at second 20:

    scene/look.sh harbor first 20 1200 700

It prints the path of the picture. If you have misspelled an option or used a layer that doesn't exist, it prints the error as well. The script expects Google Chrome in the Applications folder of a Mac.

## What to do next

[Add a gag](how-to/add-a-gag.md) covers gags in more depth, including vehicles and rain. To change the landscape itself, edit `scene/harbor/scene.js` with the [scene settings](reference/scene-settings.md) next to it. The [architecture](explanation/architecture.md) page explains how the parts you have just used fit together.
