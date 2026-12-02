import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import * as icons from '../packages/javascript/dist/actix-icons.js';
import home from '../packages/javascript/dist/icons/home.js';
import { createIconFromSvg, createLibrary } from '../packages/javascript/dist/core.js';

const browserBundle = await readFile('packages/javascript/dist/actix-icons.min.js', 'utf8');
const catalog = JSON.parse(await readFile('metadata/index.json', 'utf8'));
const dom = (html = '') => new JSDOM(`<!doctype html><html><body>${html}</body></html>`);

test('all SVGs and aliases are usable in SSR, ESM, CJS and the browser global', async () => {
  const require = createRequire(import.meta.url);
  const cjs = require('../packages/javascript/dist/actix-icons.cjs');
  const sandbox = {};
  vm.runInNewContext(browserBundle, sandbox);
  assert.equal(catalog.count, 2558);
  assert.equal(icons.names.length, 2561);
  assert.equal(icons.get('home'), home);
  assert.equal(icons.get('home'), icons.get('house'));
  assert.equal(icons.get('clock-4'), icons.get('clock'));
  for (const name of icons.names) {
    const svg = icons.get(name);
    assert.equal(cjs.get(name), svg);
    assert.equal(sandbox.ActixIcons.get(name), svg);
    assert.equal((await readFile(`packages/javascript/icons/${name}.svg`, 'utf8')).trim(), svg);
    assert.equal((await import(`../packages/javascript/dist/icons/${name}.js`)).default, svg);
    assert.match(svg, /viewBox="0 0 24 24"/);
    assert.match(svg, /currentColor/);
  }
  for (const name of ['__proto__', 'constructor', 'toString', '', 'Home', '../home', undefined, null]) {
    assert.equal(icons.get(name), undefined);
    assert.equal(icons.createIcon(name), undefined);
  }
  assert.ok(Object.isFrozen(icons.names));
  console.log(`Browser bundle: ${Buffer.byteLength(browserBundle)} bytes; gzip ${gzipSync(browserBundle).length} bytes`);
});

test('raw HTML: replace placeholders, keep safe attributes, do not repeat work', async () => {
  const { window } = dom('<main><i id="home" data-icon="home" class="original" aria-label="Home" data-size="32" onclick="bad()"></i><i data-icon="settings"></i><i data-icon="unknown"></i></main>');
  const root = window.document.querySelector('main');
  assert.equal(icons.create({ root, size: 20, className: 'added' }), 2);
  const svg = root.querySelector('#home');
  assert.equal(svg.localName, 'svg');
  assert.equal(svg.getAttribute('width'), '32');
  assert.equal(svg.getAttribute('class'), 'original added');
  assert.equal(svg.getAttribute('aria-label'), 'Home');
  assert.equal(svg.getAttribute('role'), 'img');
  assert.equal(svg.hasAttribute('aria-hidden'), false);
  assert.equal(svg.hasAttribute('onclick'), false);
  assert.equal(root.querySelector('svg[data-icon="settings"]').getAttribute('width'), '20');
  assert.equal(root.querySelector('svg[data-icon="settings"]').getAttribute('aria-hidden'), 'true');
  assert.equal(root.querySelector('i').dataset.icon, 'unknown');
  const mutations = [];
  const observer = new window.MutationObserver((records) => mutations.push(...records));
  observer.observe(root, { subtree: true, childList: true, attributes: true });
  assert.equal(icons.create({ root }), 0);
  await Promise.resolve();
  assert.equal(mutations.length, 0);
  observer.disconnect();
  root.insertAdjacentHTML('beforeend', '<i data-icon="github"></i>');
  assert.equal(icons.create({ root }), 1);
});

test('DOM options, ownership, escaped titles, accessibility and fresh clones', () => {
  const { document } = dom().window;
  const svg = icons.createIcon('settings', { document, size: '1.5em', className: 'icon', title: '<script>alert(1)</script>', strokeWidth: 1.5 });
  assert.equal(svg.ownerDocument, document);
  assert.equal(svg.getAttribute('width'), '1.5em');
  assert.equal(svg.getAttribute('stroke-width'), '1.5');
  assert.equal(svg.getAttribute('role'), 'img');
  assert.equal(svg.querySelector('title').textContent, '<script>alert(1)</script>');
  assert.equal(svg.querySelector('script'), null);
  const other = icons.createIcon('settings', { document });
  assert.equal(other.getAttribute('width'), '24');
  assert.equal(other.querySelector('title'), null);
  assert.equal(other.getAttribute('class'), null);
  assert.equal(other.getAttribute('aria-hidden'), 'true');
  assert.equal(other.getAttribute('focusable'), 'false');
  const labelled = createIconFromSvg(home, { document, attrs: { 'aria-labelledby': 'caption' } });
  assert.equal(labelled.getAttribute('role'), 'img');
  assert.equal(labelled.hasAttribute('aria-hidden'), false);
  assert.equal(createIconFromSvg(home, { document, label: 'Home', attrs: { 'aria-hidden': true } }).getAttribute('aria-hidden'), 'true');
  assert.throws(() => icons.createIcon('home'), /DOM document/);
});

test('standalone core, custom registry, scoped selectors and shadow roots', () => {
  const { document } = dom('<i data-icon="custom"></i><section><i class="pick" data-icon="custom"></i></section>').window;
  const custom = createLibrary({ custom: home });
  assert.equal(custom.create({ root: document.querySelector('section'), selector: '.pick' }), 1);
  assert.equal(document.querySelectorAll('i').length, 1);
  const shadow = document.createElement('div').attachShadow({ mode: 'open' });
  shadow.innerHTML = '<i data-icon="custom"></i>';
  assert.equal(custom.create({ root: shadow }), 1);
  assert.equal(shadow.querySelector('svg').getAttribute('aria-hidden'), 'true');
});

test('reject invalid options and active custom SVG content', () => {
  const { document } = dom().window;
  for (const size of [0, -1, NaN, Infinity, '', '10; color:red', 'url(evil)', 'banana']) {
    assert.throws(() => icons.createIcon('home', { document, size }), /size/);
  }
  for (const strokeWidth of [0, -1, NaN, Infinity, 25, '2']) {
    assert.throws(() => icons.createIcon('home', { document, strokeWidth }), /strokeWidth/);
  }
  assert.throws(() => icons.createIcon('home', { document, attrs: { onclick: 'bad()' } }), /unsupported attribute/);
  for (const svg of [
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" onload="bad()"></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><use href="https://evil.test/a.svg"/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><path fill="url(evil)"/></svg>',
    '<img src=x onerror=bad()>',
  ]) assert.throws(() => createIconFromSvg(svg, { document }), /Actix Icons/);
});

test('every canonical SVG renders and has consistent geometry', () => {
  const { document } = dom().window;
  for (const { name, style } of catalog.icons) {
    const svg = icons.createIcon(name, { document });
    assert.equal(svg.getAttribute('viewBox'), '0 0 24 24');
    assert.equal(svg.getAttribute('stroke'), 'currentColor');
    assert.equal(svg.getAttribute('fill'), style === 'filled' ? 'currentColor' : 'none');
    assert.ok(svg.childElementCount > 0);
  }
});


test('1.1.0 adds 414 distinct icons without changing any 1.0.0 SVG or alias', async () => {
  const baseline = JSON.parse(await readFile('metadata/releases/1.0.0.json', 'utf8'));
  const selection = JSON.parse(await readFile('metadata/imports/tabler-3.55.0.json', 'utf8'));
  assert.equal(selection.icons.length, 414);
  assert.equal(catalog.count - Object.keys(baseline.icons).length, 414);
  assert.equal(catalog.version, '1.1.0');
  for (const [name, digest] of Object.entries(baseline.icons)) {
    assert.equal(createHash('sha256').update(icons.get(name) + '\n').digest('hex'), digest, `Changed published SVG: ${name}`);
  }
  for (const [alias, target] of Object.entries(baseline.aliases)) {
    assert.equal(icons.get(alias), icons.get(target));
  }
  for (const { name } of selection.icons) {
    assert.ok(!baseline.icons[name], `Not an addition: ${name}`);
    assert.equal(catalog.icons.find((icon) => icon.name === name).source, 'tabler');
    assert.ok(icons.get(name));
  }
  assert.equal(icons.get('chart'), icons.get('chart-column'));
  for (const name of ['hand', 'chart', 'clock', 'chart-sankey', 'hand-click', 'ai-agent', 'lungs', 'building-mosque', 'http-post']) {
    const { document } = dom().window;
    assert.equal(icons.createIcon(name, { document }).localName, 'svg', name);
  }
  const pkg = JSON.parse(await readFile('packages/javascript/package.json', 'utf8'));
  const root = JSON.parse(await readFile('package.json', 'utf8'));
  assert.equal(pkg.version, catalog.version);
  assert.equal(root.version, catalog.version);
  assert.match(await readFile('crates/actix-icons/Cargo.toml', 'utf8'), /version = "1\.1\.0"/);
});
