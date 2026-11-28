import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const read = (path) => readFile(path, 'utf8');
const staleStatus = /release candidate|not (?:yet )?published|after (?:npm )?publication|before publication|prepared locally|publication[^\n.]*not[^\n.]*verified|\bUnreleased\b/i;

test('consumer documentation consistently describes the published stable release', async () => {
  for (const path of [
    'README.md', 'CHANGELOG.md', 'docs/JAVASCRIPT.md', 'docs/RUST.md',
    'docs/PUBLISHING.md', 'docs/VALIDATION.md', 'packages/javascript/README.md',
    'crates/actix-icons/README.md', 'website/index.html',
    'website/documentation.html', 'examples/raw-html.html',
  ]) {
    assert.doesNotMatch(await read(path), staleStatus, path);
  }
  for (const [source, generated, install, registry] of [
    ['docs/JAVASCRIPT.md', 'packages/javascript/README.md', 'npm install actix-icons', 'https://www.npmjs.com/package/actix-icons'],
    ['docs/RUST.md', 'crates/actix-icons/README.md', 'cargo add actix-icons', 'https://crates.io/crates/actix-icons'],
  ]) {
    const text = await read(source);
    assert.equal(await read(generated), text, `${generated} must match its source`);
    assert.ok(text.includes(install));
    assert.ok(text.includes(registry));
    assert.match(text, /Stable release 1\.0\.0 is published/);
  }
  assert.match(await read('docs/PUBLISHING.md'), /maintainer checklist for future releases/);
});

test('landing page and documentation offer stable release installation links', async () => {
  const landing = new JSDOM(await read('website/index.html')).window.document;
  const documentation = new JSDOM(await read('website/documentation.html')).window.document;
  for (const page of [landing, documentation]) {
    assert.equal(page.querySelector('.version-pill').textContent, 'v1.0.0 stable');
    assert.ok(page.querySelector('a[href="https://www.npmjs.com/package/actix-icons"]'));
    assert.ok(page.querySelector('a[href="https://crates.io/crates/actix-icons"]'));
  }
  assert.match(landing.querySelector('.install-commands').textContent, /npm install actix-icons/);
  assert.match(landing.querySelector('.install-commands').textContent, /cargo add actix-icons/);
  assert.match(documentation.querySelector('.release-note').textContent, /Stable release 1\.0\.0/);
  assert.equal(landing.querySelector('.creator-credit a').href, 'https://github.com/Nour-yahyaoui');
});
