import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Marked } from 'marked';

// Keep a complete HTML page in website/ as well as the deployable dist/ output.
// Static hosts serving website/ must never expose an empty build-time template.
const sections = [
  ['installation', 'docs/JAVASCRIPT.md'], ['rust', 'docs/RUST.md'],
  ['architecture', 'docs/ARCHITECTURE.md'], ['publishing', 'docs/PUBLISHING.md'],
  ['changelog', 'CHANGELOG.md'], ['license', 'THIRD_PARTY_NOTICES.md'],
];
const ids = new Map(sections.map(([id]) => [id, 1]));
const markdown = new Marked({ renderer: {
  heading({ tokens, depth, text }) {
    const slug = text.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const count = ids.get(slug) ?? 0;
    ids.set(slug, count + 1);
    const id = count ? `${slug}-${count}` : slug;
    return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  },
} });
let documentation = '';
for (const [id, file] of sections) {
  const content = markdown.parse(await readFile(file, 'utf8'));
  if (!content.trim()) throw new Error(`Empty documentation section: ${file}`);
  documentation += `<section id="${id}">${content}</section>\n`;
}
const marker = '<!-- GENERATED_DOCUMENTATION -->';
const template = await readFile('scripts/templates/documentation.html', 'utf8');
if (template.split(marker).length !== 2) {
  throw new Error('Documentation template must contain exactly one content marker.');
}
const banner = '<!-- Generated from docs/*.md by scripts/generate-documentation.mjs. Do not edit this HTML directly. -->\n';
for (const [file, shell] of [
  ['website/documentation.html', template],
  // The directory URL must load CSS/JS from the site root, while keeping #anchors local.
  ['website/documentation/index.html', template.replace(/(href|src)="\.\//g, '$1="../')],
]) {
  const html = banner + shell.replace(marker, documentation);
  if (process.argv.includes('--check')) {
    const actual = await readFile(file, 'utf8').catch(() => '');
    if (actual !== html) throw new Error(`Stale documentation: ${file}; run npm run generate`);
  } else {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
  }
}
console.log(process.argv.includes('--check')
  ? 'Complete HTML documentation pages match their Markdown sources.'
  : 'Generated complete HTML documentation at /documentation.html and /documentation/.');
