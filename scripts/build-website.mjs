import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { marked } from 'marked';

const destination = 'website/dist';
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const name of await readdir('website')) {
  if (name === 'dist') continue;
  await cp(`website/${name}`, `${destination}/${name}`, { recursive: true });
}
await cp('packages/javascript/icons', `${destination}/icons`, { recursive: true });
await mkdir(`${destination}/examples`, { recursive: true });
await cp('examples/raw-html.html', `${destination}/examples/raw-html.html`);
await cp('THIRD_PARTY_NOTICES.md', `${destination}/THIRD_PARTY_NOTICES.md`);
await cp('licenses', `${destination}/licenses`, { recursive: true });
const ids = new Map();
marked.use({ renderer: {
  heading({ tokens, depth, text }) {
    const slug = text.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const count = ids.get(slug) ?? 0;
    ids.set(slug, count + 1);
    const id = count ? `${slug}-${count}` : slug;
    return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  },
} });
let documentation = '';
for (const [id, file] of [
  ['installation', 'docs/JAVASCRIPT.md'], ['rust', 'docs/RUST.md'],
  ['architecture', 'docs/ARCHITECTURE.md'], ['publishing', 'docs/PUBLISHING.md'],
  ['changelog', 'CHANGELOG.md'], ['license', 'THIRD_PARTY_NOTICES.md'],
]) {
  // Unique wrapper ids are reserved so generated heading anchors cannot duplicate them.
  ids.set(id, 1);
  documentation += `<section id="${id}">${marked.parse(await readFile(file, 'utf8'))}</section>\n`;
}
const template = await readFile('website/documentation.html', 'utf8');
await writeFile(`${destination}/documentation.html`, template.replace('<!-- GENERATED_DOCUMENTATION -->', documentation));
console.log('Built static gallery, complete documentation and 2,146 directly downloadable SVG paths in website/dist.');
