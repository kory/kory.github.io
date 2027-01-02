# Commands and scene.json

Run all commands from the root of the repository. They need [Bun](https://bun.com) 1.5 or later, and `bun install` has to run once. The two shell scripts also need macOS with Google Chrome in the Applications folder.

## Commands

| Command                                                            | What it does                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bun scene/build.ts <scene>`                                       | Writes the small script that gets published. It also updates the `?v=` stamps in the pages that load it, so that browsers fetch the new version. |
| `bun scene/build.ts <scene> --dev`                                 | Writes `<scene>/preview.js`, a readable version with error checks and test tools.                                                                |
| `bun scene/new.ts <name>`                                          | Creates a new scene as a copy of the meadow. The name may contain small letters, digits and hyphens.                                             |
| `scene/look.sh <scene> <name> <seconds> <width> <height> ["code"]` | Takes a picture of the scene at the given second. The optional code can use `s.pokeAll()`, `s.wait(seconds)` and `s.run('code')`.                |
| `scene/same.sh <scene> save`                                       | Remembers what the scene looks like now, in `<scene>/same.txt`.                                                                                  |
| `scene/same.sh <scene>`                                            | Compares the scene with the remembered pictures.                                                                                                 |

`look.sh` saves pictures in the folder named by the environment variable `OUT`, or in a temporary folder. Set `BUILT=1` to skip the build.

## Format and lint

| Command           | What it does                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `bun fmt`         | Formats all files. The result is the same as with Prettier.                                                    |
| `bun fmt --check` | Lists the files that need formatting and changes nothing.                                                      |
| `bun lint`        | Looks for mistakes: first the recommended rules of ESLint and typescript-eslint, then the names in the scenes. |
| `bun run build`   | Builds both scenes for publishing.                                                                             |

`bunfig.toml` contains the settings. They are Prettier's defaults, except for single quotes and lines of up to 100 characters. To keep the layout of a statement, put `// prettier-ignore` above it.

The files of a scene share one scope, so the linter can't tell from a single file whether a name exists or is used. `scene/lint.ts` checks this on the joined script of each scene. `bun lint` includes it.

## scene.json

Each scene has a `scene.json` that tells the build what belongs to it.

| Field      | Meaning                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `out`      | The name of the published script.                                                                                                                                  |
| `pages`    | The pages that load the script, as paths relative to the scene's folder.                                                                                           |
| `style`    | Style sheets in those pages whose stamps should be updated too.                                                                                                    |
| `kit`      | The parts of the kit that the scene uses, in loading order.                                                                                                        |
| `files`    | The scene's own files that must load first, in this order. Without this field, `scene.js` loads first. All other files follow in alphabetical order, folders last. |
| `leave`    | Files that should not be part of the build.                                                                                                                        |
| `text`     | Words in the code that are replaced by the contents of a text file.                                                                                                |
| `pictures` | Words in the code that are replaced by a picture, which becomes part of the script.                                                                                |

Some parts of the kit depend on others: `houses` needs `plants`, `windows` needs `houses`, and `indoors` needs `windows`. The part called `sunset` needs a photo and its palette, as in `seattle/art`.
