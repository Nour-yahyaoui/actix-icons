// Inspect real archives and exercise isolated consumers. No registry publication.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
await mkdir(path.join(root, '.cache'), { recursive: true });
const temporary = await mkdtemp(path.join(root, '.cache/package-check-'));
try {
  const collection = JSON.parse(await readFile(path.join(root, 'metadata/collection.json'), 'utf8'));
  const expected = new Map(collection.icons.map((icon) => [icon.name, icon.file]));
  for (const [alias, target] of Object.entries(collection.aliases)) expected.set(alias, expected.get(target));
  const [pack] = JSON.parse(run('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', temporary], path.join(root, 'packages/javascript')));
  assert.equal(pack.name, 'actix-icons');
  const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pack.version, version);
  const members = new Set(pack.files.map((file) => file.path));
  for (const required of ['LICENSE', 'README.md', 'THIRD_PARTY_NOTICES.md', 'catalog.json', 'dist/actix-icons.js', 'dist/actix-icons.cjs', 'dist/actix-icons.min.js', 'dist/index.d.ts', 'dist/names.d.ts', 'dist/core.js', 'dist/core.cjs', 'dist/core.d.ts', 'dist/icon.d.ts']) assert.ok(members.has(required), `Missing npm member ${required}`);
  assert.equal([...members].filter((file) => file.startsWith('icons/') && file.endsWith('.svg')).length, expected.size);
  assert.equal([...members].filter((file) => file.startsWith('dist/icons/') && file.endsWith('.js')).length, expected.size);
  assert.equal([...members].some((file) => /(?:node_modules|\.env|\.cache|src\/)/.test(file)), false);
  const extract = path.join(temporary, 'npm-extract');
  await mkdir(extract);
  run('tar', ['-xzf', path.join(temporary, pack.filename), '-C', extract]);
  for (const [name, file] of expected) assert.equal(await readFile(path.join(extract, 'package/icons', `${name}.svg`), 'utf8'), (await readFile(path.join(root, file), 'utf8')).trim() + '\n');
  const packedCatalog = JSON.parse(await readFile(path.join(extract, 'package/catalog.json'), 'utf8'));
  for (const icon of packedCatalog.icons) {
    assert.ok(members.has(icon.file), `Broken catalog SVG path: ${icon.file}`);
    assert.equal(icon.sourceFile, expected.get(icon.name));
  }
  for (const source of Object.values(collection.sources)) assert.equal(await readFile(path.join(extract, 'package', source.notice), 'utf8'), await readFile(path.join(root, source.notice), 'utf8'));
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) assert.equal(await readFile(path.join(extract, 'package', file), 'utf8'), await readFile(path.join(root, file), 'utf8'));

  const consumer = path.join(temporary, 'consumer');
  await mkdir(consumer);
  await writeFile(path.join(consumer, 'package.json'), '{"name":"actix-package-consumer","private":true,"type":"module"}');
  run('npm', ['install', path.join(temporary, pack.filename), '--ignore-scripts', '--no-audit', '--no-fund', '--offline'], consumer);
  const javascript = `import assert from 'node:assert/strict';
import { get, names } from 'actix-icons';
import home from 'actix-icons/icon/home';
import { createLibrary } from 'actix-icons/core';
import { createRequire } from 'node:module';
assert.equal(names.length, ${expected.size});
assert.equal(get('home'), home);
assert.equal(get('chart'), get('chart-column'));
for (const name of ['hand', 'clock', 'chart-sankey', 'ai-agent', 'building-mosque']) assert.ok(get(name));
assert.equal(createRequire(import.meta.url)('actix-icons').get('home'), home);
assert.equal(createLibrary({home}).get('home'), home);
assert.ok(import.meta.resolve('actix-icons/icons/home.svg').endsWith('/icons/home.svg'));
console.log('Isolated npm ESM, CJS, individual module, core and SVG exports verified.');\n`;
  await writeFile(path.join(consumer, 'index.mjs'), javascript);
  console.log(run(process.execPath, ['index.mjs'], consumer).trim());
  // Compile the real documentation API against the installed, packed declarations.
  await writeFile(path.join(consumer, 'index.ts'), `import {get, create, createIcon, type IconName} from 'actix-icons';
import home from 'actix-icons/icon/home';
import {createIconFromSvg} from 'actix-icons/core';
const name: IconName = 'home';
const svg: string | undefined = get(name);
create({size:24});
createIcon('settings',{size:32,label:'Settings'});
createIconFromSvg(home);\n`);
  run(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict', '--module', 'NodeNext', '--target', 'ES2022', 'index.ts'], consumer);
  console.log(`npm package verified: ${expected.size} SVGs, ${pack.files.length} files, ${pack.size} packed bytes.`);

  console.log(run('cargo', ['package', '-p', 'actix-icons', '--allow-dirty', '--offline']).trim());
  const cargoArchive = path.join(root, `target/package/actix-icons-${version}.crate`);
  const cargoExtract = path.join(temporary, 'cargo-extract');
  await mkdir(cargoExtract);
  run('tar', ['-xzf', cargoArchive, '-C', cargoExtract]);
  const crate = path.join(cargoExtract, `actix-icons-${version}`);
  assert.equal((await readdir(path.join(crate, 'icons'))).length, collection.icons.length);
  for (const icon of collection.icons) assert.equal(await readFile(path.join(crate, 'icons', `${icon.name}.svg`), 'utf8'), (await readFile(path.join(root, icon.file), 'utf8')).trim() + '\n');
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) assert.equal(await readFile(path.join(crate, file), 'utf8'), await readFile(path.join(root, file), 'utf8'));
  for (const source of Object.values(collection.sources)) assert.equal(await readFile(path.join(crate, source.notice), 'utf8'), await readFile(path.join(root, source.notice), 'utf8'));
  const rustConsumer = path.join(temporary, 'rust-consumer');
  await mkdir(path.join(rustConsumer, 'src'), { recursive: true });
  await writeFile(path.join(rustConsumer, 'Cargo.toml'), `[package]\nname="actix-release-smoke"\nversion="0.0.0"\nedition="2021"\n[workspace]\n[dependencies]\nactix-icons={path=${JSON.stringify(crate)}}\n`);
  for (const file of ['docs/RUST.md', 'README.md']) {
    const rustReadme = await readFile(path.join(root, file), 'utf8');
    const example = rustReadme.match(/```rust\n([\s\S]*?)```/)[1];
    await writeFile(path.join(rustConsumer, 'src/main.rs'), example);
    run('cargo', ['run', '--offline', '--quiet'], rustConsumer);
  }
  console.log(`Cargo archive verified: ${collection.icons.length} embedded SVGs and isolated consumers of both Rust README examples.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
