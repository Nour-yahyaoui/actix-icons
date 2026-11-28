import './generate-documentation.mjs';
import { cp, mkdir, readdir, rm } from 'node:fs/promises';

const destination = 'dist';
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
console.log('Built static gallery, complete documentation and 2,146 directly downloadable SVG paths in dist.');
