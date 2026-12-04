// Build: inline every stylesheet and script of src/index.html into ONE file, docs/index.html.
// No dependencies — run with `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const srcDir = join(root, 'src');
const outDir = join(root, 'docs');
let html = readFileSync(join(srcDir, 'index.html'), 'utf8');

const block = (name) => {
  const re = new RegExp(`<!-- build:${name} -->([\\s\\S]*?)<!-- /build:${name} -->`);
  const m = re.exec(html);
  if (!m) throw new Error(`build:${name} block not found in src/index.html`);
  return m;
};

// CSS
const cssBlock = block('css');
const css = [...cssBlock[1].matchAll(/href="([^"]+)"/g)].map(m => readFileSync(resolve(srcDir, m[1]), 'utf8')).join('\n');
html = html.replace(cssBlock[0], () => `<style>\n${css}\n</style>`);

// JS — keep the order of the <script> tags
const jsBlock = block('js');
const files = [...jsBlock[1].matchAll(/src="([^"]+)"/g)].map(m => m[1]);
const js = files.map(f => {
  const code = readFileSync(resolve(srcDir, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `/* ---- ${f.replace('../', '')} ---- */\n${code}`;
}).join('\n;\n');
const stamp = new Date().toISOString().slice(0, 10);
html = html.replace(jsBlock[0], () => `<script>\n/* Discrete Board — built ${stamp}. Edit the files in src/ and content/, then run: node build.mjs */\n${js}\n</script>`);

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'index.html'), html);
writeFileSync(join(outDir, '.nojekyll'), '');
console.log(`docs/index.html  ${(html.length / 1024).toFixed(0)} KB  (${files.length} scripts inlined)`);
