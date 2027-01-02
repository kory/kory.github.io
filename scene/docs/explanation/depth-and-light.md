# Depth and light

Every dot of the picture has a colour and a depth. The depth is the row where the object touches the ground. Most of what looks realistic in a scene follows from that one number.

## How depth works

The scene is seen from a slight height, so things closer to the visitor stand lower in the picture. A person whose feet are at row 300 is behind a car whose wheels are at row 320. The engine paints the car over the person, whatever order your code uses.

In most cases the engine knows the depth without being told. When you call `place(art, x, y)`, then `y` is the row of the feet, and the whole drawing gets that depth. A bird in the air is different, because its position says nothing about the ground below it. For such things, `groundedAt(row, draw)` sets the depth explicitly.

A dot also records whether it belongs to something upright or to something flat. A rug lies on the ground, so everybody can walk over it. You paint such things with `lyingAt`.

The far side of the street in the Seattle scene is drawn higher in the picture than it should be, to save space. The settings `walkable.row` and `floors` correct for this, so that people still cross the street in a straight line.

## How light works

Lamps don't change the picture immediately. The engine collects every light during the frame and applies all of them at the end, in one pass.

For each dot, that pass compares the depth of the surface with the depth of the lamp. Something behind the lamp is lit from the front. Something in front of the lamp shows its dark side to us, with a bright line along its edge. The ground receives light from every direction. Objects between a lamp and a surface cast a shadow.

The sun and the moon use the same rules, with parallel rays. The sun is low in the evening, so it leaves the fronts of the houses dark and makes their edges glow. The moon stands high and lights everything evenly.

## Glows are separate

A visible glow is kept on a layer of its own and laid over the finished picture. This keeps it soft, and it lets objects in front of the lamp cover it correctly. The disadvantage is that a strong glow can hide a small lamp. A strength of 9 to 12 is right for most lamps.

## Lights never flash

Flashing lights can trigger seizures in people with photosensitive epilepsy. All lights in the engine fade in and out. Police lights and other blinking things use `sheen`, which paints a glow but leaves the surroundings alone. Anything that flickers should change less than three times per second.

## Clicks use depth as well

When a visitor clicks, the engine checks which drawing has a dot at that position and whether something closer covers it. A click on a car therefore never reaches the person behind it. Leaves are an exception: a click goes through them, because visitors expect to reach what they can see through a tree.
