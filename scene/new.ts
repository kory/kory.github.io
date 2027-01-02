// bun scene/new.ts harbor    creates scene/harbor as a copy of the meadow, under a new name
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const here = `${import.meta.dir}/`;
const name = process.argv[2] ?? '';

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};
if (!/^[a-z][a-z0-9-]*$/.test(name))
  fail('Please give a name in small letters: bun scene/new.ts harbor');
if (readdirSync(here).includes(name)) fail(`scene/${name} already exists.`);

const title = name[0].toUpperCase() + name.slice(1);
mkdirSync(here + name);
for (const file of ['index.html', 'scene.js', 'scene.json']) {
  const text = readFileSync(`${here}meadow/${file}`, 'utf8')
    .replaceAll('meadow.js', `${name}.js`)
    .replaceAll('scene/build.ts meadow', `scene/build.ts ${name}`)
    .replaceAll('<title>Meadow', `<title>${title}`);
  writeFileSync(`${here}${name}/${file}`, text);
}
console.log(
  `scene/${name} is ready. Build it with: bun scene/build.ts ${name}. Then open scene/${name}/index.html.`,
);
