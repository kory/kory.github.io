// deno run -A scene/build.ts          writes sunset.js (small, published) and stamps its fingerprint into index.html
// deno run -A scene/build.ts --dev    writes scene/preview.js (readable, with the test tools from src/dev.js)
import { minify } from "npm:terser@5.36.0";
const here = new URL(".", import.meta.url).pathname, read = (f: string) => Deno.readTextFileSync(here + f);
const dev = Deno.args.includes("--dev");
const FILES = ["core", "engine", "sky", "street", "garden", "walkers", "people", "animals", "boats", "plane", "cars", "clicks", "shadows", "room", "render", ...(dev ? ["dev"] : []), "main"];   // one scope, in this order
const picture = (f: string, type: string) => `data:image/${type};base64,` + Deno.readFileSync(here + "art/" + f).toBase64();

const code = `(() => {\nconst DEV = ${dev};\n` + FILES.map((f) => read(`src/${f}.js`)).join("\n") + "})();\n";
const full = code.replace("__PAL__", read("art/palette.txt").trim()).replace("__SKY__", picture("sky.jpg", "jpeg")).replace("__PANO__", picture("ridge.webp", "webp"));
if (dev) Deno.writeTextFileSync(here + "preview.js", full);
else {
  const small = (await minify(full, { ecma: 2020, compress: { passes: 3 }, format: { comments: false } })).code!;
  Deno.writeTextFileSync(here + "../sunset.js", small);
  const stamp = async (f: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", Deno.readFileSync(here + "../" + f)))].slice(0, 4).map((b) => b.toString(16).padStart(2, "0")).join("");
  let page = read("../index.html");   // a new address for every new version, so nobody is served a stale copy
  for (const f of ["sunset.js", "style.css"]) page = page.replace(new RegExp(f.replace(".", "\\.") + '(\\?v=\\w+)?"'), `${f}?v=${await stamp(f)}"`);
  Deno.writeTextFileSync(here + "../index.html", page);
  console.log(`sunset.js ${small.length} bytes`);
}
