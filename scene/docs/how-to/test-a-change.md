# How to test a change

There are four checks: the linter, a build that reports mistakes, a comparison of pictures, and a single picture at a chosen moment. The last three expect macOS with Google Chrome in the Applications folder.

## Format and lint

    bun fmt
    bun lint

The first command puts every file into the same layout. The second one reports likely bugs, names that don't exist, and variables that nothing uses.

## Look for mistakes

    bun scene/build.ts seattle --dev

This writes `preview.js`, a readable version with extra checks. The checks run when a page loads it, and `look.sh` and `same.sh` both do that. They report unknown options, unknown zones and layers, two things with the same name, and creatures that an effect has forgotten.

## Check that nothing else has changed

Run this before you change anything:

    scene/same.sh seattle save

Then make your change and compare:

    scene/same.sh seattle

The script renders the scene at three window sizes. It takes pictures at quiet moments, after clicking everything, at night, in the rain, in every world and during every effect. It prints `the same` if every dot matches, and otherwise the number of pictures that differ.

A line that starts with `HOPS` names something that doesn't glide along with the scenery when the view moves. The usual cause is a position that was rounded before drawing. Pass the exact position instead, and the engine will place it correctly.

If you wanted to change the picture, run `save` again afterwards.

## Take a picture

    scene/look.sh seattle noon 20 1728 1080

This renders the scene at second 20 in a window of 1728 by 1080 pixels, and prints where it has saved the picture. A last argument can run code first:

    scene/look.sh seattle clicked 20 1728 1080 "s.pokeAll(); s.wait(1)"

`s.pokeAll()` clicks everything, `s.wait(seconds)` lets time pass, and `s.run('...')` runs any code inside the scene.

## Test by hand as well

The automatic checks can't tell whether a gag is funny, or whether a movement looks right. Play it from start to finish on a wide screen and in a phone-sized window, by day and at night. Click other things while it runs.
