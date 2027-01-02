# How to write your own shader

Most scenes never need a custom shader. Look through the [drawing reference](../reference/drawing.md) first, because it has boxes, ovals, lines, smoke, glows and text. Write a brush when you need a small shape that changes all the time. Write a full shader when you want to change a large part of the picture.

## A brush for a small shape

```js
const CIRCLE = brush(`
  float d = length(vec2(AT - BIG / 2));
  if (abs(d - K.x) > 1.) discard;
  paint(C, L / 16.);`);

CIRCLE(x, y, 20, 20, { c: ink(K.GOLD, 7), l: 16, k: [radius, 0, 0, 0] });
```

The brush runs once for every dot in a box at `x`, `y`. These variables are available:

| Variable  | Meaning                                                  |
| --------- | -------------------------------------------------------- |
| `AT`      | the dot inside the box, counted from its top left corner |
| `BIG`     | the size of the box                                      |
| `P`       | the dot on the screen                                    |
| `C`, `C2` | the colours that you pass as `c` and `c2`                |
| `L`       | the opacity that you pass as `l`, from 0 to 16           |
| `K`, `K2` | four numbers each, which you pass as `k` and `k2`        |
| `FLIPPED` | whether the box is mirrored                              |

Set `overlay: true` for shadows and stains. They take the depth of whatever lies below them.

## A shader for a large area

```js
const DAWN = shader(`uniform sampler2D PICTURE; uniform float MUCH;
void main() {
  vec3 c = texelFetch(PICTURE, P, 0).rgb;
  retouch(mix(c, c.bgr, MUCH));
}`);

wash(DAWN, { MUCH: 0.2 }, [0, 0, W, 120]);
```

`wash` runs the shader on a rectangle, or on the whole picture if you leave the rectangle out. A uniform called `PICTURE` contains everything that has been painted so far.

## Finish with the right function

| Function                  | Use it for                                                 |
| ------------------------- | ---------------------------------------------------------- |
| `paint(colour, opacity)`  | solid paint. It covers any glow behind it.                 |
| `solid(colour, paint)`    | the same at full opacity, and it records the kind of paint |
| `shine(colour, strength)` | light                                                      |
| `retouch(colour)`         | a change to the existing picture. Glows stay as they are.  |
| `outshine(before, after)` | light over the whole picture that drowns out the lamps     |

Use `sq(x)` to square a number. `pow(x, 2.)` produces black stripes on some graphics cards if `x` is negative.

## Know when it is ready

Shaders are compiled in the background, and whatever they paint is missing until they are done. List a shader in `SCENE.shaders` if the first frame needs it. Brushes are handled automatically.
