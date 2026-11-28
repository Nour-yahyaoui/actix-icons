import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const check = process.argv.includes('--check');
const base = 'packages/javascript';
const banner = '/*! Acitx Icons v1.0.0 | Code MIT; artwork ISC & MIT | See THIRD_PARTY_NOTICES.md */';
const targets = [
  ['src/index.js', 'dist/acitx-icons.js', 'esm', false],
  ['src/index.js', 'dist/acitx-icons.cjs', 'cjs', false],
  ['src/index.js', 'dist/acitx-icons.min.js', 'iife', true],
  ['src/core.js', 'dist/core.js', 'esm', true],
  ['src/core.js', 'dist/core.cjs', 'cjs', true],
];
async function output(file, contents) {
  if (check) {
    const actual = await readFile(file).catch(() => Buffer.alloc(0));
    if (!actual.equals(Buffer.from(contents))) throw new Error(`Stale bundle/types: ${file}; run npm run generate`);
  } else {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, contents);
  }
}
for (const [entry, dest, format, minify] of targets) {
  const result = await build({ entryPoints: [`${base}/${entry}`], outfile: `${base}/${dest}`, bundle: true,
    write: false, format, minify, target: ['es2020'], globalName: format === 'iife' ? 'AcitxIcons' : undefined,
    banner: { js: banner }, legalComments: 'none', charset: 'utf8' });
  await output(`${base}/${dest}`, result.outputFiles[0].contents);
}
for (const name of ['index.d.ts', 'core.d.ts', 'icon.d.ts']) {
  await output(`${base}/dist/${name}`, await readFile(`${base}/src/${name}`));
}
await output('website/assets/acitx-icons.min.js', await readFile(`${base}/dist/acitx-icons.min.js`));
console.log(check ? 'All bundles and declarations match source.' : 'Built ESM, CommonJS, browser IIFE, standalone core and TypeScript declarations.');
