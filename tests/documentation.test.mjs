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
    assert.equal(page.querySelector('.version-pill').textContent, 'v1.1.0 preview');
    assert.ok(page.querySelector('a[href="https://www.npmjs.com/package/actix-icons"]'));
    assert.ok(page.querySelector('a[href="https://crates.io/crates/actix-icons"]'));
  }
  assert.match(landing.querySelector('.install-commands').textContent, /npm install actix-icons/);
  assert.match(landing.querySelector('.install-commands').textContent, /cargo add actix-icons/);
  assert.match(documentation.querySelector('.release-note').textContent, /Stable release 1\.0\.0/);
  assert.equal(landing.querySelector('.creator-credit a').href, 'https://github.com/Nour-yahyaoui');
});

test('source documentation contains complete guides, not an unfilled template', async () => {
  for (const file of ['website/documentation.html', 'website/documentation/index.html']) {
    const html = await read(file);
    assert.ok(!html.includes('<!-- GENERATED_DOCUMENTATION -->'), `${file} must contain rendered content`);
    const page = new JSDOM(html, { url: file.endsWith('index.html')
      ? 'https://example.com/documentation/' : 'https://example.com/documentation.html' }).window.document;
    for (const [id, text] of [
      ['installation', 'npm install actix-icons'], ['rust', 'cargo add actix-icons'],
      ['architecture', 'SVG'], ['publishing', 'future releases'],
      ['changelog', '1.0.0'], ['license', 'Cole Bemis'],
    ]) {
      const section = page.querySelector(`#${id}`);
      assert.ok(section, `${file}: missing #${id}`);
      assert.ok(section.textContent.includes(text), `${file}: missing ${text}`);
    }
    assert.ok(page.querySelectorAll('#documentation pre code').length >= 10, 'usage examples must be rendered');
    for (const selector of ['link[rel="stylesheet"]', 'script[src]']) {
      for (const asset of page.querySelectorAll(selector)) {
        const url = new URL(asset.getAttribute('href') ?? asset.getAttribute('src'), page.URL);
        assert.ok(!url.pathname.startsWith('/documentation/'), `incorrect asset URL: ${url}`);
      }
    }
    for (const link of page.querySelectorAll('.docs-nav a')) {
      assert.ok(page.querySelector(link.getAttribute('href')), `missing navigation target: ${link.href}`);
    }
    const ids = [...page.querySelectorAll('[id]')].map((element) => element.id);
    assert.equal(new Set(ids).size, ids.length, 'documentation anchors must be unique');
  }
});
