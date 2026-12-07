# Actix-Icons

**Small details. Endless possibilities.**

A real, multi-platform icon library with **2,908 distinct icons**, **25 categories**, canonical SVG artwork, a dependency-free Rust crate, JavaScript/HTML distributions, and a searchable static gallery.

> **Stable release 1.0.0 is available now.** Install **`actix-icons`** from [npm](https://www.npmjs.com/package/actix-icons) or [crates.io](https://crates.io/crates/actix-icons), or use the versioned jsDelivr script directly in HTML. See the [GitHub release](https://github.com/Nour-yahyaoui/actix-icons/releases/tag/v1.0.0) for release notes and source downloads.

## 1.1.0 collection update

This checkout prepares **1.1.0** with **764 additional distinct outline icons** and the `chart` alias. The published **1.0.0** release remains ready to install; the new icons and alias require the 1.1.0 package once released (or a local build of this checkout). Existing icons and APIs are unchanged. See [the 1.1.0 release checklist](docs/RELEASE-1.1.0.md).

The latest batch adds **350 more icons**, each tracked by a separate GitHub issue in [the batch index](docs/MISSING-350.md). New names include `access-point`, `address-book`, `campfire`, `camera-ai`, `artboard`, `polaroid`, `database-edit`, `currency-dinar`, and `mood-happy`.

Try `hand`, `clock`, `chart`, `hand-click`, `chart-sankey`, `lungs`, `building-mosque`, `http-post`, or `ai-agent` in the gallery.

## What's included

- **2,123 unique Lucide outlines**, 13 Feather brand marks, eight filled adaptations and **764 Tabler outlines**. Reviewed ISC/MIT sources; no random/generated filler.
- 24 × 24 SVGs, stroke width 2, rounded joins/caps and `currentColor`.
- `actix-icons` Rust crate: compile-time assets, `no_std`, no dependencies, no allocations, typed functions and dynamic lookup.
- `actix-icons` JavaScript package: ESM, CommonJS, browser global, TypeScript declarations, DOM replacement, accessibility defaults, per-icon modules and a standalone core.
- Flat, CDN-ready SVG paths, deterministic metadata and an offline-capable runtime.
- Gallery: name/tag search, 25 category filters, filled/outline filters, preview size, light/dark themes, copy SVG/HTML/Rust/JS and direct SVG downloads.
- Reproducible generation, strict SVG/license validation, exhaustive SDK tests, real-browser tests and archive/isolated-consumer checks.

`chart` aliases `chart-column`; `home` aliases `house`; `clock-4` aliases `clock` (the upstream artwork is identical). Aliases work across distributions but are **not** counted as distinct icons.

## Develop the gallery locally

Development requirements: **Node 20+**, npm, **Python 3.10+**, and **Rust 1.70+** with rustfmt/clippy. Consumers of the Rust crate do not need Node or Python. Plain-HTML consumers do not need a build system.

```sh
npm ci
npm run build
npm run dev
# Open the live gallery on port 3000.
# /documentation.html — full documentation
# /examples/raw-html.html — working plain-script integration
# /icons/home.svg — real direct SVG path
```

The development/static server binds to `0.0.0.0:3000`, accepts preview hosts, and uses only same-origin assets. Set `PORT` to change the port. Rebuild/restart after editing website source; this intentionally simple server is not a hot-reloading framework. Deploy `dist` to any static host; the included [Vercel configuration](vercel.json) builds to this output directory automatically. No backend or environment variables are required.

## Rust

Add the published crate to your application:

```toml
[dependencies]
actix-icons = "1.0"
```

Or run `cargo add actix-icons`. The crate is available on [crates.io](https://crates.io/crates/actix-icons), with API documentation on [docs.rs](https://docs.rs/actix-icons).

```rust
use actix_icons::{get, icons};

fn main() {
    let home = icons::home();
    println!("{}", home);

    if let Some(icon) = get("settings") {
        println!("{}", icon);
    }
}
```

`Icon` is `Copy`, implements `Display`/`AsRef<str>`, and exposes `svg()`, `name()`, `categories()` and `style()`. `ALL` and `NAMES` enumerate canonical icons. Lookup is exact kebab-case and returns `None` for unknown names. Function names are snake_case; Rust keywords receive `_icon`, e.g. `icons::box_icon()`. [Complete Rust guide](docs/RUST.md).

## Plain HTML — no Node, npm or framework

Use the published browser bundle directly from jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js"></script>
<i data-icon="home"></i>
<i data-icon="settings" data-size="32" aria-label="Settings"></i>
<i data-icon="github" class="toolbar-icon"></i>
<script>
  ActixIcons.create();
</script>
```

You can also self-host `dist/actix-icons.min.js` from the npm package. The [raw HTML example](examples/raw-html.html) demonstrates self-hosting in the built website. Repeated `create()` calls skip rendered SVGs and unknown names. Safe CSS classes, IDs, `data-*` and ARIA attributes are preserved.

## JavaScript / TypeScript

Install the published package:

```sh
npm install actix-icons
```

For an exact version, use `npm install actix-icons@1.0.0`. No registry login is needed to install the public package.

```js
import { create, get, createIcon } from 'actix-icons';

create({ selector: '[data-icon]', size: 24 });
const svg = get('home'); // raw SVG string, SSR-safe; undefined if missing
const element = createIcon('settings', { size: 32, label: 'Settings' });
if (element) document.body.append(element);
```

For small bundles, import **only one icon plus the standalone renderer**:

```js
import home from 'actix-icons/icon/home';
import { createIconFromSvg } from 'actix-icons/core';
document.body.append(createIconFromSvg(home, { size: '1.25em', label: 'Home' }));
```

The full browser entry includes the complete collection (measured by the test suite with the pinned build). The standalone core is ~3.4 KB raw / ~1.6 KB gzip and does not import any icons. Use individual modules or direct SVGs for selective loading. Runtime dependencies: **zero**. Supported browsers: modern evergreen browsers with ES2022 APIs (`Object.hasOwn`). [Complete API, CSS, accessibility, React and Vue examples](docs/JAVASCRIPT.md).

## Direct SVG & CDN

Use versioned jsDelivr URLs for the published package:

```html
<img src="https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/home.svg"
     alt="Home" width="24" height="24">
```

- Browser bundle: `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js`
- Individual SVG: `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/settings.svg`
- Searchable catalog: `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/catalog.json`
- Floating latest: `https://cdn.jsdelivr.net/npm/actix-icons/dist/actix-icons.min.js` (pin versions in production).

Inline SVG inherits CSS `color`. External SVGs loaded with `<img>` **do not** inherit parent text color; use inline SVG or CSS masks for that behavior. jsDelivr distributes npm releases automatically; no separate CDN upload is required. Pin `@1.0.0` for reproducible production integrations.

## Accessibility

DOM-rendered, unlabeled icons default to `aria-hidden="true"` and `focusable="false"`. A label/title gives the SVG an accessible name and `role="img"`; explicit ARIA choices are respected. Name icon-only controls on their button/link and leave the artwork decorative. Raw SVG strings are unlabelled; supply accessibility in the host view. Titles are inserted as text, never HTML.

## Collection categories

Arrows & navigation · Actions & interactions · Interface & layout · Files & folders · Development & programming · Devices & hardware · Communication · Social media · Business & finance · E-commerce & shopping · Education · Science & mathematics · Transportation · Buildings & locations · Weather & nature · Media & entertainment · Security & privacy · Users & profiles · System & settings · Notifications · Gaming · AI & machine learning · Databases & infrastructure · Networking & cloud · Shapes & symbols.

## Repository

```text
icons/<category>/          Canonical SVGs (source of truth)
metadata/collection.json  Per-icon metadata, provenance, aliases and pinned notices
metadata/index.json       Generated search/API catalog
crates/actix-icons/        Published, standalone Rust crate
packages/javascript/      npm package, flat SVGs, ESM/CJS/IIFE/types
website/                  Static gallery and documentation template
scripts/                  Import, validate, generate, bundle, pack-check and serve
tests/                    JS, Python, TypeScript and Playwright tests
licenses/                 Original upstream notices
.github/workflows/        CI, including MSRV and browser/package checks
```

## Develop and validate

```sh
npm ci
npm run generate
npm run validate
npm test
npm run test:types
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo check --workspace
cargo test --workspace
cargo doc --workspace --no-deps
npm run build
npx playwright install --with-deps chromium
npm run test:browser
npm run check:packages
```

`check:packages` builds and inspects **real npm and Cargo archives**, compares every asset with the source, and runs isolated JS/TypeScript and Rust README consumers. It does not publish. Generated files are committed so downstream installation requires no generator. A new icon needs one SVG and one metadata record, then `npm run generate`; no manual SDK exports.

- [Architecture, SVG specification, generation and pinned upstreams](docs/ARCHITECTURE.md)
- [Contributing](CONTRIBUTING.md)
- [Publishing and CDN verification](docs/PUBLISHING.md)
- [Validation report](docs/VALIDATION.md)
- [Changelog](CHANGELOG.md)

## License & attribution

Library code: [MIT](LICENSE). Artwork: Lucide **1.82.0** (ISC, including Feather-derived MIT artwork), Feather **4.29.2** (MIT), Tabler **3.55.0** (MIT), and eight credited filled adaptations. Full original copyright/license notices are preserved in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [licenses/](licenses/) and **both release packages**. This is a curated distribution of upstream artwork, not a claim of original authorship. Brand marks remain trademarks of their respective owners.

**Actix Icons** uses **`actix-icons`** for both npm and Cargo, `actix_icons` for Rust imports, and `ActixIcons` for the browser global. It is not affiliated with the Actix web framework.
