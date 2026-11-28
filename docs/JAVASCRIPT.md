# Actix Icons · JavaScript & HTML

2,144 consistent icons, a dependency-free DOM engine, ESM, CommonJS, browser global, TypeScript types, individual SVG files and tree-shakable SVG-string modules. Lucide/Feather artwork; bundled ISC/MIT attribution must be retained.

**Publication status:** 1.0.0 is prepared, not published or verified on npm/jsDelivr. The npm/CDN URLs below are the intended post-publication URLs, not a claim of availability. For local use, run `npm ci && npm run build` at the repository root. Serve `dist` or install the generated tarball described below.

## Plain HTML (no Node, npm or build tool)

After publication:

```html
<script src="https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js"></script>
<i data-icon="home"></i>
<i data-icon="settings" data-size="32" class="toolbar-icon" aria-label="Settings"></i>
<i data-icon="github"></i>
<script>ActixIcons.create();</script>
```

Run `create()` after placeholders exist (end of body, or after DOMContentLoaded). When self-hosting, copy `dist/actix-icons.min.js` from this package and replace the script URL with your local path. `examples/raw-html.html` in the repository is an executable local example.

## npm / JavaScript

```sh
# After publication
npm install actix-icons
# Before publication: npm pack from packages/javascript, then install its tarball.
```

```js
import { create, get, createIcon } from 'actix-icons';
create({ selector: '[data-icon]', size: 24 });
const svgString = get('home'); // string | undefined, works without a DOM
const element = createIcon('settings', { size: 32, label: 'Settings' });
if (element) document.body.append(element);
```

CommonJS: `const { get } = require('actix-icons')`. `home` aliases `house`; `clock-4` aliases `clock`. Names are case-sensitive kebab-case. Unknown names return `undefined`; `create()` leaves unknown placeholders untouched. `names` is a sorted, read-only list including supported aliases. TypeScript consumers may import the generated `IconName` union. `catalog.json` includes categories, tags, provenance and Rust names. Its `file` field is the flat SVG path relative to the package or website root; `sourceFile` records the canonical repository path. Source license notices are included under `licenses/` as well as the combined third-party notice.

## Small bundles: load only what you use

The full entry and browser global contain the entire collection (about 1 MB before compression, measured during builds). This is convenient but **not** a tiny initial download. For performance-sensitive applications:

```js
import home from 'actix-icons/icon/home';
import { createIconFromSvg } from 'actix-icons/core';
document.body.append(createIconFromSvg(home, { size: '1.25em', label: 'Home' }));
```

Each `icon/*` ESM module exports only one SVG string; standalone `core` does not import the collection. Or use direct SVGs, which do not need JavaScript at all.

## API and options

- `get(name)` → original SVG string or `undefined` (SSR-safe).
- `createIcon(name, options?)` → fresh `SVGSVGElement` or `undefined`. Requires a DOM for known names.
- `create(options?)` → number of replacements. Searches descendants of `root` (default `document`) with `selector` (default `[data-icon]`). Repeated calls skip existing SVGs; call again after adding new placeholders. No MutationObserver or background work.
- `createIconFromSvg(svg, options?)`: render a trusted standalone SVG string. Rejects unsupported/active elements and attributes; not a general-purpose SVG sanitizer.
- `createLibrary({ name: svg })`: isolated custom registry; returns the same four API members including `names`.

Rendering options: `size` (positive number in px, or CSS dimension), `strokeWidth` (positive number ≤24), `className` (combined with existing classes), `label`, `title` (inserted as text, not HTML), `attrs`, and optional `document` for iframes/DOM implementations. `create()` additionally takes `root` and `selector`. Placeholder `data-size` and ARIA attributes take precedence over global options. Safe placeholder attributes (`id`, `class`, `role`, `tabindex`, `focusable`, `aria-*`, `data-*`) are preserved; event handlers, style and arbitrary HTML attributes are not copied. Use CSS classes for styling. CSS units accepted: px, em, rem, %, vh, vw.

```js
ActixIcons.create({
  size: 20,
  className: 'icon',
  attrs: { 'aria-hidden': 'true' }
});
```

## Accessibility & CSS

Unlabeled DOM icons default to `aria-hidden="true"` and `focusable="false"`. A `label`, `title`, `aria-label` or `aria-labelledby` supplies an accessible name and defaults to `role="img"`. Explicit `aria-hidden` is respected. Name icon-only buttons on the **button**; keep their SVG decorative. `title` is safely inserted with `textContent`. Raw `get()` strings do not acquire these DOM accessibility defaults.

```html
<button aria-label="Open settings"><i data-icon="settings"></i></button>
<style>
  .toolbar-icon { color: #635bff; width: 1.25em; height: 1.25em; }
</style>
```

Inline SVGs inherit `currentColor`. An external `<img>` SVG does **not** inherit text color from the parent document; it normally renders black. Use inline SVG or a CSS mask if inherited colors are needed.

## Direct SVG / CDN

The repository's SVGs can be used immediately through jsDelivr's GitHub CDN, without waiting for npm publication. The flat files are maintained in `packages/javascript/icons/`:

```html
<img src="https://cdn.jsdelivr.net/gh/alphaa-pixel/actix-icons@main/packages/javascript/icons/house.svg" width="24" height="24" alt="Home">
```

For reproducible production deployments, replace `@main` with a reviewed Git tag or commit hash. The gallery's icon detail panel includes a **CDN** tab that generates this URL for each icon.

After npm publication, each asset will also be available at a flat, versioned package path:

```html
<img src="https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/house.svg" width="24" height="24" alt="Home">
```

Versioned script: `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js`.
Floating latest: `https://cdn.jsdelivr.net/npm/actix-icons/dist/actix-icons.min.js` (convenient, not reproducible; pin a version for production). jsDelivr controls CDN caching. Self-hosted immutable version paths may use `Cache-Control: public, max-age=31536000, immutable`; never apply that policy to mutable latest URLs.

## React and Vue

These are framework-neutral SVGs, not framework component packages. Import individual, trusted SVG modules for minimal bundles; do not run the DOM replacer over framework-managed elements.

React:

```jsx
import home from 'actix-icons/icon/home';
export function HomeIcon() {
  return <span aria-hidden="true" className="icon" dangerouslySetInnerHTML={{ __html: home }} />;
}
// Only use bundled/trusted markup here; never untrusted user content.
```

Vue:

```vue
<script setup>
import home from 'actix-icons/icon/home';
</script>
<template><span aria-hidden="true" class="icon" v-html="home" /></template>
```

For a no-inline-markup approach, use the documented `<img>` URL in any framework. Svelte supports `{@html home}` and other frameworks can consume SVG strings or asset URLs under their usual trusted-markup rules.

See repository `docs/PUBLISHING.md` for release/verification instructions and `THIRD_PARTY_NOTICES.md` for attribution and trademark caveats.
