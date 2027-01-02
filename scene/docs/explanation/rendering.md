# Rendering

The graphics card paints everything. The JavaScript code only decides what goes where.

## Strokes

Functions such as `place`, `fill` and `halo` don't paint immediately. Each adds an entry to a list, called a stroke, with a position, a size and a few numbers. At certain points the engine sends the whole list to the graphics card, which fills in the dots.

One stroke costs the same whether it is small or large. Code that goes through a shape dot by dot creates thousands of strokes and is slow. Use a shape from `engine/shapes.js`, a prepared drawing or a brush instead.

Drawings are stored side by side on one large texture. Each is uploaded the first time it is used. `sheet` keeps every pose for this reason, because drawing it again would mean another upload.

## Positions between dots

When the visitor looks around, the scenery moves by fractions of a dot. If some objects were rounded to whole dots and others weren't, they would tremble against each other.

The engine applies one rule to everything, so all objects glide together. You should pass exact positions and leave the rounding to the engine. `scene/same.sh` detects objects that break this rule.

## Keeping the page responsive

Compiling shaders can take seconds on some computers. The engine lets the browser compile them in the background. The first picture appears once the shaders it needs are ready, and the others follow one by one.

While it waits, the engine goes through the first frame once without painting. This prepares all drawings and finds out which brushes the frame needs. A function called from `paint` can therefore run once before anything is visible. It must not do anything that should only happen on screen.

The engine measures how well the computer keeps up. If frames are late for three seconds in a row, it draws fewer of them. If things improve, it tries the full rate again.

## When the graphics card forgets

Browsers sometimes take the graphics card away from a page, for example when a phone goes to sleep. All textures and shaders are lost. The engine keeps a list of everything that it has created, and creates it again when the card returns.

This works automatically if you use `shader`, `brush`, `texture`, `drawing` and `feed`. Objects created directly with WebGL calls would stay lost.

## Without WebGL 2

If the browser doesn't support WebGL 2, the canvas stays empty. The element around it gets the class `plain`, so the page's style sheet can adapt.
