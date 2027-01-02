// Finds the files of a scene and joins them into one script. build.ts and lint.ts use this.
//
// A scene is a folder with a scene.json. docs/reference/commands.md describes its fields.
// All files share one scope: first the engine's, then the kit's, then the scene's own. A name can therefore only be used once.
import { readdirSync, readFileSync } from 'node:fs';

// The engine's files in loading order. dev.js is only part of the preview.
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
];
const LAST = ['loop'];

export const here = `${import.meta.dir}/`;
export const read = (file: string) => readFileSync(file, 'utf8');
export const short = (file: string) => file.replace(here, '');

type Settings = {
  out: string;
  pages?: string[];
  style?: string[];
  kit?: string[];
  files?: string[];
  leave?: string[];
  text?: Record<string, string>;
  pictures?: Record<string, string>;
};

export class BuildError extends Error {}

// All scripts in a scene's folder by name, subfolders last. Built scripts are left out.
function ownFiles(home: string, out: string, dir = ''): string[] {
  const entries = readdirSync(home + dir, { withFileTypes: true });
  const scripts = entries
    .filter(
      (e) => e.isFile() && e.name.endsWith('.js') && ![out, 'preview.js'].includes(dir + e.name),
    )
    .map((e) => dir + e.name.slice(0, -3))
    .sort();
  const folders = entries
    .filter((e) => e.isDirectory() && e.name !== 'art')
    .map((e) => e.name)
    .sort();
  return [...scripts, ...folders.flatMap((folder) => ownFiles(home, out, `${dir}${folder}/`))];
}

export function join(name: string, dev: boolean) {
  const home = `${here}${name}/`;
  const scene: Settings = JSON.parse(read(`${home}scene.json`));
  const found = ownFiles(home, scene.out);
  const listed = scene.files ?? (found.includes('scene') ? ['scene'] : []);
  const own = [
    ...listed,
    ...found.filter((f) => !listed.includes(f) && !scene.leave?.includes(f)),
  ].map((f) => `${home}${f}.js`);
  const engine = (list: string[]) => list.map((f) => `${here}engine/${f}.js`);
  const files = [
    ...engine(ENGINE),
    ...(scene.kit ?? []).map((f) => `${here}kit/${f}.js`),
    ...own,
    ...engine(dev ? ['dev', ...LAST] : LAST),
  ];

  const built = own.find((f) => read(f).startsWith('(()=>{'));
  if (built)
    throw new BuildError(
      `${short(built)} is a script that has already been built. Delete it, or it becomes part of the new one.`,
    );

  // FILE is the file that is running. It tells the engine what belongs together, such as a gag and the people in it (inGag, stage.js).
  let code = `(() => {\nconst DEV = ${dev};\nlet FILE = '';\n`;
  const starts: { file: string; line: number }[] = [];
  code += files
    .map((file) => `FILE = '${short(file).replace(/\.js$/, '')}';\n${read(file)}`)
    .join('\n');
  code += '})();\n';
  let line = 4;
  for (const file of files) {
    starts.push({ file: short(file), line: line + 1 });
    line += read(file).split('\n').length + 1;
  }

  // Texts and pictures replace their word only where it stands in quotes, and not in comments.
  const put = (word: string, what: string) => {
    if (!code.includes(`'${word}'`))
      throw new BuildError(`${word} is in scene.json, but nowhere in the code.`);
    code = code.replaceAll(`'${word}'`, () => `'${what}'`);
  };
  for (const [word, file] of Object.entries(scene.text ?? {})) put(word, read(home + file).trim());
  for (const [word, file] of Object.entries(scene.pictures ?? {})) {
    const type = file.split('.').pop()!.replace('jpg', 'jpeg');
    put(word, `data:image/${type};base64,${readFileSync(home + file, 'base64')}`);
  }

  checkFunctions(files);
  checkPower(own, files);
  checkNames(code, files);
  return { home, scene, files, code, starts };
}

// JavaScript allows two functions with the same name and silently uses the later one. Here it is an error.
function checkFunctions(files: string[]) {
  const homes = new Map<string, string>();
  for (const file of files) {
    for (const [, name] of read(file).matchAll(/^function (\w+)/gm)) {
      const other = homes.get(name);
      if (other)
        throw new BuildError(
          `The function ${name} exists twice, and all files share one scope: ${short(other)}, ${short(file)}`,
        );
      homes.set(name, file);
    }
  }
}

// A lamp that names its power source (engine/fixtures.js) must use one that the scene has, and so must defaultPower. Otherwise a spelling mistake would go unnoticed.
function checkPower(own: string[], files: string[]) {
  const sources =
    own
      .map(read)
      .join('\n')
      .match(/= sources\(\{([^]*?)\}\);/)?.[1] ?? '';
  const has = [...sources.matchAll(/(?:^|,)\s*([A-Z]+): /g)].map(([, name]) => `POWER.${name}`);
  for (const file of files) {
    const code = read(file)
      .replace(/^\/\*[^]*?\*\/|^\s*\/\/.*$/gm, '')
      .replace('defaultPower: null', '');
    for (const [all, , from] of code.matchAll(
      /(\bfixture\(\{[^}]*?\bpower|\bdefaultPower): ([^,}\s]+)/g,
    )) {
      if (!has.includes(from))
        throw new BuildError(
          `${short(file)} uses ${from}, but this scene has no such source: ${all.slice(0, 80)}\n  It has ${has.join(', ') || 'none'}.`,
        );
    }
  }
}

// If the joined code doesn't compile because a name is declared twice, says in which files.
function checkNames(code: string, files: string[]) {
  try {
    new Function(code);
  } catch (error) {
    const files_ = files.map((file) => ({ file, code: read(file).replace(/\/\/.*$/gm, '') }));
    for (const { code: one } of files_) {
      for (const [, name] of one.matchAll(/^(?:(?:const|let|class) | {2})(\w+)(?: =|,|;)/gm)) {
        const declares = new RegExp(
          `^(const|let|function|class) ${name}\\b|^ {2}${name}( =|,$|;$)`,
          'm',
        );
        const where = files_.filter((f) => declares.test(f.code)).map((f) => short(f.file));
        if (where.length > 1 && String(error).includes(`'${name}'`))
          throw new BuildError(
            `The name ${name} is used twice, and all files share one scope: ${where.join(', ')}`,
          );
      }
    }
    throw error;
  }
}
