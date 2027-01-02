# Architecture

A scene is one JavaScript file that paints a canvas many times per second. The build creates that file by joining the engine, the chosen parts of the kit and the scene's own files.

## Three parts

The engine contains everything that would be the same in any place. It knows how light falls, how people find their way, and how a click becomes a gag. It doesn't know that there is a ferry in Seattle.

The kit holds things that several scenes might want, such as a house or a cloud. A scene picks the parts it needs, and the rest never reaches the browser.

A scene describes one place. It paints the landscape, adds people and vehicles, and defines the gags. It talks to the engine in two ways: it passes its settings to `setting`, and it registers things by calling functions such as `gag`, `drives` and `onto`.

When two gags need the same solution, it belongs in the engine. This is how functions such as `getsOut` and `firstIn` came about. Each replaced code that had been written by hand in several gags, with small differences and sometimes with mistakes.

## One shared scope

All files share one scope, without imports or exports. A gag can therefore use `place` or `play` directly, which keeps its file short. The price is that every name has to be unique across more than a hundred files. The build checks this and names both files when it finds a conflict.

The engine also remembers which file each piece of code came from. It uses this to decide who takes part in a gag. Everybody drawn by the gag's file belongs to it, and their speech bubbles share its colour.

## Nothing is stored in the picture

The picture is painted from scratch on every frame. No object has to be moved, hidden or cleaned up. Each drawing function looks at the time and paints what should be visible now.

Most functions therefore receive the time `t` and calculate everything from it. An act stores only when it began. If you know that a kite has been flying for 3 seconds, you can work out where it is, without remembering where it was before.

This makes gags easy to test, because the picture at a given second is always the same. It also means that a mistake in one frame can't spoil the next one.

## Mistakes stay local

Every drawing function runs separately. If one of them throws an error in the published page, the engine leaves out that function from then on, and everything else carries on. In the `--dev` build the error stops the page, so that you notice it.

The `--dev` build also looks for mistakes that JavaScript would ignore. It reports misspelled options, layers that are never drawn, and people drawn without a place to stand. These checks are left out of the published script.
