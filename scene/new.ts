// deno run -A scene/new.ts harbor     makes scene/harbor/, a scene of its own to start from: the meadow, under a new name
const here = new URL('.', import.meta.url).pathname,
  name = Deno.args[0];
if (!/^[a-z][a-z0-9-]*$/.test(name ?? ''))
  throw new Error('What is it called? Small letters only: deno run -A scene/new.ts harbor');
const home = `${here}${name}/`,
  title = name[0].toUpperCase() + name.slice(1);
if (['engine', 'kit'].includes(name) || [...Deno.readDirSync(here)].some((e) => e.name === name))
  throw new Error(`scene/${name} is there already`);
Deno.mkdirSync(home);
for (const f of ['index.html', 'scene.js', 'scene.json'])
  Deno.writeTextFileSync(
    home + f,
    Deno.readTextFileSync(`${here}meadow/${f}`)
      .replaceAll('meadow.js', `${name}.js`)
      .replaceAll('scene/build.ts meadow', `scene/build.ts ${name}`)
      .replaceAll('<title>Meadow', `<title>${title}`),
  );
console.log(
  `scene/${name} is ready. Build it: deno run -A scene/build.ts ${name}, and open scene/${name}/index.html`,
);
