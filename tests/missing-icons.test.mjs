import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { get, createIcon } from '../packages/javascript/dist/actix-icons.js';

const read = (file) => readFile(file, 'utf8');
const json = async (file) => JSON.parse(await read(file));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

test('all 350 requested icons ship as distinct canonical SVGs in every distribution', async () => {
  const manifest = await json('metadata/imports/missing-350-tabler-3.55.0.json');
  const catalog = await json('metadata/index.json');
  const collection = await json('metadata/collection.json');
  const baseline = await json('metadata/baselines/pre-missing-350.json');
  const original = await json('metadata/imports/tabler-3.55.0.json');
  assert.equal(manifest.icons.length, 350);
  assert.equal(new Set(manifest.icons.map((icon) => icon.name)).size, 350);
  assert.equal(catalog.count, Object.keys(baseline.icons).length + 350);
  assert.equal(original.icons.length, 414, 'the previous import manifest must stay intact');
  assert.equal(manifest.integrity, original.integrity);
  assert.equal(manifest.noticeSha256, sha(await read('licenses/TABLER.txt')));
  const distinct = new Set();
  const { document } = new JSDOM('').window;
  for (const icon of manifest.icons) {
    const { name } = icon;
    assert.ok(!(name in baseline.icons), `${name} was already present`);
    const record = catalog.icons.find((item) => item.name === name);
    assert.ok(record, `${name} missing from the gallery catalog`);
    assert.equal(record.source, 'tabler');
    assert.equal(record.upstreamSha256, icon.upstreamSha256);
    assert.equal(record.categories[0], icon.category);
    assert.ok(record.tags.length > 0);
    const canonical = await read(`icons/${icon.category}/${name}.svg`);
    assert.equal(await read(`crates/actix-icons/icons/${name}.svg`), canonical);
    assert.equal(await read(`packages/javascript/icons/${name}.svg`), canonical);
    assert.equal(get(name) + '\n', canonical);
    assert.equal((await import(`../packages/javascript/dist/icons/${name}.js`)).default, get(name));
    const rendered = createIcon(name, { document, size: 24 });
    assert.equal(rendered.localName, 'svg');
    assert.equal(rendered.getAttribute('viewBox'), '0 0 24 24');
    assert.equal(rendered.getAttribute('aria-hidden'), 'true');
    assert.equal(rendered.querySelector('script,image,use,foreignObject'), null);
    distinct.add(canonical);
  }
  assert.equal(distinct.size, 350, 'no byte-identical count padding');
  assert.equal(collection.icons.filter((icon) => icon.source === 'tabler').length, 764);
  assert.ok(catalog.icons.find((icon) => icon.name === 'bong').tags.includes('420'));
  assert.ok(catalog.icons.find((icon) => icon.name === 'panorama-horizontal').tags.includes('360'));
  assert.ok(catalog.icons.every((icon) => icon.tags.every((tag) => typeof tag === 'string' && tag.length > 0)));
});

test('the 350-icon batch preserves every previous canonical SVG and alias', async () => {
  const baseline = await json('metadata/baselines/pre-missing-350.json');
  assert.equal(Object.keys(baseline.icons).length, 2558);
  const collection = await json('metadata/collection.json');
  for (const [name, checksum] of Object.entries(baseline.icons)) {
    assert.equal(sha(get(name) + '\n'), checksum, `Changed pre-batch icon: ${name}`);
  }
  assert.deepEqual(collection.aliases, baseline.aliases);
  for (const [alias, target] of Object.entries(baseline.aliases)) {
    assert.equal(get(alias), get(target));
  }
});

test('each of the 350 requests has its own real issue reference and index entry', async () => {
  const manifest = await json('metadata/imports/missing-350-tabler-3.55.0.json');
  const ledger = await json('metadata/requests/missing-350.json');
  const index = await read('docs/MISSING-350.md');
  assert.equal(ledger.issues.length, 350);
  assert.equal(new Set(ledger.issues.map((issue) => issue.number)).size, 350);
  assert.deepEqual(ledger.issues.map((issue) => issue.name), manifest.icons.map((icon) => icon.name));
  for (const issue of ledger.issues) {
    assert.ok(Number.isSafeInteger(issue.number) && issue.number > 0);
    assert.equal(issue.url, `https://github.com/Nour-yahyaoui/actix-icons/issues/${issue.number}`);
    assert.ok(index.includes(`[SVG](../icons/${manifest.icons.find((icon) => icon.name === issue.name).category}/${issue.name}.svg)`));
    assert.ok(index.includes(`[#${issue.number}](${issue.url})`));
  }
});
