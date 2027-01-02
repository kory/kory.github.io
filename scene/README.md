# Pixel scenes

This folder contains an engine for interactive pixel-art scenes that run in a web browser, and the scenes built with it. The homepage of this site is one of those scenes. Visitors can look around, click on things, and set off short animated jokes, which the code calls gags.

Everything is written in plain JavaScript and painted with WebGL 2. You need [Bun](https://bun.com) to build a scene. Run `bun install` once in the root of the repository. The published page has no dependencies.

## Folders

| Folder     | Contents                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `engine/`  | The code that every scene uses: drawing, light, people, traffic, clicks and speech. It knows nothing about any particular place. |
| `kit/`     | Optional parts that a scene can include, such as houses, plants, clouds and sound.                                               |
| `seattle/` | The homepage scene, a street in West Seattle. It has its own [README](seattle/README.md).                                        |
| `meadow/`  | The smallest complete scene. It is the starting point for new ones.                                                              |
| `docs/`    | The documentation.                                                                                                               |

The engine only uses the engine. The kit uses the engine, and a scene uses both. Please keep to this direction when you add code, because it is what allows a new scene to reuse the other two folders.

## Common commands

Run these from the root of the repository.

    bun scene/build.ts seattle           # build the homepage scene
    bun scene/build.ts seattle --dev     # build a readable version with error checks
    bun scene/new.ts harbor              # create a new scene called "harbor"
    scene/same.sh seattle                        # check that the pictures have not changed

[Commands and scene.json](docs/reference/commands.md) describes all of them.

## Documentation

If you are new here, start with the [tutorial](docs/tutorial.md). It takes you from an empty folder to a scene with a gag of your own.

The how-to guides answer one practical question each:

- [Add a gag](docs/how-to/add-a-gag.md)
- [Add a vehicle](docs/how-to/add-a-vehicle.md)
- [Make people walk somewhere](docs/how-to/make-people-walk.md)
- [Add lamps and power failures](docs/how-to/add-lamps.md)
- [Show the scene in another time or season](docs/how-to/create-a-world.md)
- [Make everybody do something at once](docs/how-to/create-an-effect.md)
- [Write your own shader](docs/how-to/write-a-shader.md)
- [Test a change](docs/how-to/test-a-change.md)

The reference lists every option and function you are likely to need:

- [Commands and scene.json](docs/reference/commands.md)
- [Scene settings](docs/reference/scene-settings.md)
- [Drawing](docs/reference/drawing.md)
- [Gags, clicks and speech](docs/reference/gags.md)
- [Time and movement](docs/reference/time-and-movement.md)
- [People and houses](docs/reference/people.md)
- [Vehicles and the road](docs/reference/vehicles.md)
- [Light, night and weather](docs/reference/light.md)
- [Worlds and effects](docs/reference/worlds-and-effects.md)
- [Source files](docs/reference/source-files.md)
- [Glossary](docs/reference/glossary.md)

The explanations describe how the engine works and why it was built that way:

- [Architecture](docs/explanation/architecture.md)
- [Depth and light](docs/explanation/depth-and-light.md)
- [How gags share the street](docs/explanation/sharing-the-street.md)
- [Rendering](docs/explanation/rendering.md)
