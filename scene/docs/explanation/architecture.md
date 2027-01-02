# Architecture

If you're looking for where to put something:

- **Only makes sense in this one scene?** Put it in the scene, such as `seattle/`. All the jokes live there.
- **Another scene might want it, but not every scene?** `kit/`. Houses, clouds and the plane are in there. A scene lists the parts it wants in `scene.json`, and the rest doesn't get shipped.
- **Every scene needs it?** `engine/`. It can't mention anything from the kit or from a scene, so if you're about to type `ferry` in there, you're in the wrong folder.

Start in the scene and move things down when a second gag needs them. `firstIn` and `getsOut` both began as the same few lines copied between gags.

## There are no imports

The build pastes all the files into one big function, so everything at the top level of any file is visible in all the others. That's why a gag can just call `place` or `play`, and it's also why `const DOOR` in your new gag might already exist somewhere else:

```
The name KITE is used twice, and all files share one scope: harbor/scene.js, harbor/kite.js
```

You'll hit that one a lot. Pick a more specific name and move on.

Two other things will surprise you:

- **Order matters at the top level.** The files run one after another: engine, kit, then the scene's own. If you use something from a later file while yours is still loading, you get `Cannot access 'X' before initialization`. Inside a function it's fine, because by the time it's called everything has loaded. If you can't avoid it, list the files in the right order under `files` in `scene.json`, including `scene` itself.
- **A missing `const` is silent.** The script isn't in strict mode, so assigning to a name you never declared creates a global and carries on. `gags/arrest.js` went live like that once, because of a `;` where there should have been a `,`. `bun lint` catches it now, so run it before you commit.

Your editor won't be much help here. It looks at one file at a time and thinks half the names are undefined.

## Animate from `t`, don't keep positions

We redraw the whole scene every frame, so a gag only needs to remember when it started:

```js
const age = t - KITE.at;
const y = 200 - age * 12;
```

If you catch yourself writing `kite.y -= 2`, back up. It'll run twice as fast on a 120 Hz screen, and `look.sh` jumps straight to the second you ask for, so your screenshot will show a kite that never left the ground.

Some things do need state, like which cars are parked where. Keep that to a minimum, because it's always the part that breaks.

## Errors look different in the two builds

In the `--dev` build, an exception in a drawing callback stops the scene, so you can't miss it. It also checks a lot that plain JavaScript wouldn't: misspelled options, zones that don't exist, drawings on a layer the scene never paints.

The published build has none of those checks. If your callback throws there, the engine logs the error, drops that one callback for good and keeps going. So when something has simply disappeared from the live page, open the console before you go looking for a drawing bug.

The annoying part is that `index.html` always loads the published build. To see the `--dev` checks you have to go through `scene/look.sh` or `scene/same.sh`, which swap in `preview.js`.
