// bun scene/build.ts [scene]          writes the small, published script, and updates the pages that load it
// bun scene/build.ts [scene] --dev    writes <scene>/preview.js: readable, with error checks and test tools (engine/dev.js)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { minify } from 'terser';
import { BuildError, here, join, read } from './parts';

const args = process.argv.slice(2);
const dev = args.includes('--dev');
const name = args.find((arg) => !arg.startsWith('--')) ?? 'seattle';

const stamp = (file: string) =>
  createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8);

// Updates a page: the ?v= stamps, so that browsers fetch the new version, the size for the loading bar, and darkOutside.
function update(page: string, files: [name: string, path: string][], size: number) {
  let html = read(page);
  for (const [file, path] of files) {
    html = html.replace(
      new RegExp(`${file.replace('.', '\\.')}(\\?v=\\w+)?"`),
      `${file}?v=${stamp(path)}"`,
    );
  }
  // The page has to know whether it is dark before the script has loaded.
  const darkOutside = read(`${here}engine/night.js`)
    .match(/const darkOutside = [^]*?\n};/)![0]
    .replace('TURN', '2 * Math.PI');
  html = html.replace(
    /(\/\/ scene\/build\.ts copies.*\n)[^]*?(\/\/ end of the copy)/,
    (_, before, after) => `${before}${darkOutside}\n${after}`,
  );
  html = html.replace(/data-size="\d+"/, `data-size="${size}"`);
  writeFileSync(page, html);
  Bun.spawnSync(['bun', 'fmt', '--no-script', page]);
}

try {
  const { home, scene, code } = join(name, dev);
  if (dev) {
    writeFileSync(`${home}preview.js`, code);
  } else {
    const { code: small } = await minify(code, {
      ecma: 2020,
      compress: { passes: 3 },
      format: { comments: false },
    });
    writeFileSync(home + scene.out, small!);
    for (const page of scene.pages ?? []) {
      const folder = (home + page).replace(/[^/]*$/, '');
      const styles = (scene.style ?? []).map((file): [string, string] => [file, folder + file]);
      update(
        home + page,
        [[scene.out.split('/').pop()!, home + scene.out], ...styles],
        Buffer.byteLength(small!),
      );
    }
    console.log(`${scene.out.split('/').pop()} ${small!.length} bytes`);
  }
} catch (error) {
  if (!(error instanceof BuildError)) throw error;
  console.error(error.message);
  process.exit(1);
}
