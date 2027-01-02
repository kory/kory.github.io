// deno run -A scene/build.ts [scene]          writes the small, published script, and stamps its fingerprint into the pages that use it
// deno run -A scene/build.ts [scene] --dev    writes <scene>/preview.js: readable, and with the test tools (engine/dev.js)
// A scene is a folder with a scene.json: {
//   "out": "seattle.js",                       where the published script goes
//   "pages": ["../../index.html"],             pages that load it, and "style": what else in them to stamp
//   "kit": ["houses", "vehicles"],             what it uses from kit/, in this order
//   "files": ["sky", "street"],                its own files, in this order. Without it, scene.js comes first. Whatever isn't listed comes after them, by name, folders last: gags/ needs no list
//   "leave": ["big-clouds"],                   not in the build
//   "text": {"__PAL__": "art/palette.txt"},    put into the script in place of the word, as text
//   "pictures": {"__SKY__": "art/sky.jpg"} }   and as a picture
// All files share one scope, the engine's first, then the kit's. So a name can only be used once
import { minify } from 'npm:terser@5.36.0';
const ENGINE = [
    'maths',
    'scene',
    'colours',
    'fixtures',
    'sprites',
    'motion',
    'screen',
    'gpu',
    'draw',
    'effects',
    'glow',
    'shapes',
    'lights',
    'stage',
    'speech',
    'sparks',
    'bubbles',
    'clicks',
    'gags',
    'shadows',
    'backdrop',
    'night',
    'weather',
    'worlds',
    'figures',
    'doors',
    'passers',
    'afoot',
    'inview',
    'road',
    'frame',
  ],
  LAST = ['loop'];

const here = new URL('.', import.meta.url).pathname,
  dev = Deno.args.includes('--dev'),
  name = Deno.args.find((a) => !a.startsWith('--')) ?? 'seattle',
  home = `${here}${name}/`;
const read = (f: string) => Deno.readTextFileSync(f),
  scene = JSON.parse(read(home + 'scene.json'));
const find = (dir = ''): string[] => {
  const all = [...Deno.readDirSync(home + dir)],
    js = all
      .filter(
        (e) =>
          e.isFile &&
          e.name.endsWith('.js') &&
          e.name !== 'preview.js' &&
          home + dir + e.name !== home + scene.out,
      )
      .map((e) => dir + e.name.slice(0, -3))
      .sort();
  return [
    ...js,
    ...all
      .filter((e) => e.isDirectory && e.name !== 'art')
      .map((e) => e.name)
      .sort()
      .flatMap((d) => find(`${dir}${d}/`)),
  ];
};
const found = find(),
  listed: string[] = scene.files ?? (found.includes('scene') ? ['scene'] : []), // scene.js comes first: it says what the place is like
  kit: string[] = scene.kit ?? [],
  own = [
    ...listed,
    ...found.filter((f) => !listed.includes(f) && !(scene.leave ?? []).includes(f)),
  ];
const engine = (list: string[]) => list.map((f) => `${here}engine/${f}.js`),
  files = [
    ...engine(ENGINE),
    ...kit.map((f) => `${here}kit/${f}.js`),
    ...own.map((f) => `${home}${f}.js`),
    ...engine(dev ? ['dev', ...LAST] : LAST),
  ];

for (const f of own)
  if (read(`${home}${f}.js`).startsWith('(()=>{'))
    throw new Error(
      `${name}/${f}.js is a script that has been built already. Delete it, or it ends up inside the new one`,
    );
// FILE: which one it is in just now. So the engine knows what belongs together: a gag, and whoever is in it (inGag, stage.js)
let code = `(() => {\nconst DEV = ${dev};\nlet FILE = '';\n${files.map((f) => `FILE = '${f.replace(here, '').replace(/\.js$/, '')}';\n${read(f)}`).join('\n')}})();\n`;
const put = (word: string, what: string) => {
  if (!code.includes(`'${word}'`))
    throw new Error(`${word} is in scene.json, but nowhere in the code`);
  code = code.replaceAll(`'${word}'`, `'${what}'`);
}; // only where it stands in quotes, not in a comment
for (const [word, f] of Object.entries<string>(scene.text ?? {})) put(word, read(home + f).trim());
for (const [word, f] of Object.entries<string>(scene.pictures ?? {}))
  put(
    word,
    `data:image/${f.split('.').pop()!.replace('jpg', 'jpeg')};base64,` +
      Deno.readFileSync(home + f).toBase64(),
  );

// all files share one scope. If a name is used twice, say where
// (two functions of the same name are no error in JavaScript: the later one quietly wins. So that is looked for here)
{
  const homes = new Map<string, string>();
  for (const f of files)
    for (const [, name_] of read(f).matchAll(/^function (\w+)/gm)) {
      if (homes.has(name_)) {
        console.error(
          `The function ${name_} is there twice, and all files share one scope: ${[homes.get(name_)!, f].map((f) => f.replace(here, '')).join(', ')}`,
        );
        Deno.exit(1);
      }
      homes.set(name_, f);
    }
}
// a lamp that says what it runs on (engine/fixtures.js) has to name a source that the scene has, and so has the scene's defaultPower. Misspelled, it would run on something else, and nobody would notice
const has = [
  ...(
    own
      .map((f) => read(`${home}${f}.js`))
      .join('\n')
      .match(/= sources\(\{(.*)\}\);/)?.[1] ?? ''
  ).matchAll(/(?:^|,)\s*([A-Z]+): /g),
].map(([, n]) => `POWER.${n}`);
for (const f of files)
  for (const [all, , from] of read(f)
    .replace(/^\/\*[^]*?\*\/|^\s*\/\/.*$/gm, '')
    .replace('defaultPower: null', '')
    .matchAll(/(\bfixture\(\{[^}]*?\bpower|\bdefaultPower): ([^,}\s]+)/g))
    if (!has.includes(from)) {
      console.error(
        `${f.replace(here, '')} says ${from}, but this scene has no such source: ${all.slice(0, 80)}\n  It has ${has.join(', ') || 'none'}`,
      );
      Deno.exit(1);
    }
try {
  new Function(code);
} catch (e) {
  const twice = String(e).match(/Identifier '(\w+)' has already/)?.[1];
  if (!twice) throw e;
  const code_ = (f: string) => read(f).replace(/\/\/.*$/gm, ''),
    plain = files.filter((f) =>
      new RegExp(`^(const|let|function|class) ${twice}\\b`, 'm').test(code_(f)),
    );
  const listed_ = files.filter(
      (f) =>
        !plain.includes(f) &&
        new RegExp(`(^|[,}\\])'"\\w]) *, *${twice} = |^  ${twice} = `, 'm').test(code_(f)),
    ),
    where = [...plain, ...listed_].map((f) => f.replace(here, '')); // on its own, or further on in a list
  console.error(
    `The name ${twice} is used twice, and all files share one scope: ${where.join(', ')}`,
  );
  Deno.exit(1);
}

if (dev) Deno.writeTextFileSync(home + 'preview.js', code);
else {
  const small = (
      await minify(code, { ecma: 2020, compress: { passes: 3 }, format: { comments: false } })
    ).code!,
    stamp = async (f: string) =>
      [...new Uint8Array(await crypto.subtle.digest('SHA-1', Deno.readFileSync(f)))]
        .slice(0, 4)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
  Deno.writeTextFileSync(home + scene.out, small);
  const outside = (
    await minify(
      read(here + 'engine/night.js')
        .match(/const darkOutside = [^]*?\n};/)![0]
        .replace('TURN', '6.2832'),
      { ecma: 2020 },
    )
  ).code!;
  for (const page of scene.pages ?? []) {
    // a new address for every new version, so nobody is served a stale copy
    let html = read(home + page);
    const folder = (home + page).replace(/[^/]*$/, '');
    for (const [f, at] of [
      [scene.out.split('/').pop()!, home + scene.out],
      ...(scene.style ?? []).map((f: string) => [f, folder + f]),
    ])
      html = html.replace(
        new RegExp(f.replace('.', '\\.') + '(\\?v=\\w+)?"'),
        `${f}?v=${await stamp(at)}"`,
      );
    html = html.replace(/const darkOutside = .*;(?=   \/\/ scene)/, () => outside); // is it night? The page has to know before the script is here
    html = html.replace(/data-size="\d+"/, `data-size="${new TextEncoder().encode(small).length}"`); // for the loading bar
    Deno.writeTextFileSync(home + page, html);
  }
  console.log(`${scene.out.split('/').pop()} ${small.length} bytes`);
}
