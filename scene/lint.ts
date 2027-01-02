// bun scene/lint.ts    checks the names in the scenes: whether each one exists, and whether it is used
// The files of a scene share one scope, so this has to look at the joined script. All other rules are part of bun lint.
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { here, join } from './parts';

const SCENES = readdirSync(here).filter((name) => existsSync(`${here}${name}/scene.json`));
const RULES = ['no-undef', 'no-unused-vars'];

type Report = { messages: { ruleId: string; line: number; message: string }[] };

const folder = mkdtempSync(`${tmpdir()}/lint-`);
const scenesWith = new Map<string, number>(); // How many scenes use each file.
const problems = new Map<string, { file: string; rule: string; scenes: number }>();

for (const name of SCENES) {
  const { code, starts } = join(name, true);
  const script = `${folder}/${name}.js`;
  writeFileSync(script, code);
  for (const { file } of starts) scenesWith.set(file, (scenesWith.get(file) ?? 0) + 1);

  const { stdout } = Bun.spawnSync(['bun', 'lint', '--no-script', '--format', 'json', script]);
  const reports: Report[] = JSON.parse(stdout.toString());
  for (const { ruleId, line, message } of reports.flatMap((report) => report.messages)) {
    if (!RULES.includes(ruleId)) continue;
    const { file, line: start } = starts.findLast((part) => part.line <= line)!;
    const text = `scene/${file}:${line - start + 1}  ${message}  ${ruleId}`;
    const seen = problems.get(text) ?? { file, rule: ruleId, scenes: 0 };
    problems.set(text, { ...seen, scenes: seen.scenes + 1 });
  }
}
rmSync(folder, { recursive: true });

// Something that one scene doesn't use may be needed by another one. It only counts as unused if no scene uses it.
const real = [...problems].filter(
  ([, { file, rule, scenes }]) => rule === 'no-undef' || scenes === scenesWith.get(file),
);
for (const [text] of real) console.error(text);
console.log(real.length ? `${real.length} problems with names` : 'All names exist and are used.');
process.exit(real.length ? 1 : 0);
