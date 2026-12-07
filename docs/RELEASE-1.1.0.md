# Actix Icons 1.1.0 release checklist

## What is changing

- **764 additional distinct outline icons**, for **2,908 canonical icons** and **2,911 public names** including three aliases.
- `hand` and `clock` were already supported and remain byte-for-byte compatible. The new `chart` alias resolves to `chart-column` in JavaScript, Rust, SVG paths and the gallery.
- Additions cover charts, gestures, healthcare, mathematics, electrical circuits, nature, food, sports, vehicles, buildings, AI, development, networking and databases.
- All additions are from **Tabler Icons 3.55.0**, MIT-licensed by Paweł Kuna. Original notices ship in both packages.
- No runtime dependencies, API removals, changes to old SVGs, full duplicate sets, or artificial badge permutations.

## Release status

**1.0.0 remains published and usable.** This branch prepares **1.1.0**; pushing Git commits does not publish a new npm or crates.io version. Registry publication must be completed by an authenticated maintainer. No registry tokens belong in chat or source control.

## Review and validate

Follow the full checks in [Release maintenance](PUBLISHING.md). In particular:

```sh
npm ci
npm run generate
npm run validate
npm test
npm run test:types
npm run build
npm run test:browser
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
npm run check:packages
```

The compatibility test compares every 1.0.0 canonical SVG hash and alias with `metadata/releases/1.0.0.json`. The import selection, upstream archive integrity, individual SVG hashes and reviewed license hash are pinned in `metadata/imports/tabler-3.55.0.json` (the original 414 icons) and `metadata/imports/missing-350-tabler-3.55.0.json` (350 further icons). The latter batch has one issue per icon; see [the batch index](MISSING-350.md).

## Publish from the reviewed release checkout

First merge the reviewed changes and use the resulting release commit. Confirm that both manifests say **1.1.0** and the full checks pass. Do not reuse 1.0.0.

```sh
# npm: log in locally if needed; publish only the public workspace.
npm whoami
(cd packages/javascript && npm pack --dry-run && npm publish --access public)

# Cargo: authenticate locally using your normal Cargo credential flow.
cargo publish -p actix-icons --dry-run
cargo publish -p actix-icons
```

Do not run `npm publish` at the private repository root. If one registry succeeds and the other fails, retry only the failed registry; published versions cannot be overwritten.

## Verify the public packages

Use a fresh application outside this repository:

```sh
npm view actix-icons@1.1.0 version dist.integrity
npm install actix-icons@1.1.0
node --input-type=module -e "import {get} from 'actix-icons'; for (const n of ['hand','chart','clock','chart-sankey','ai-agent']) { if (!get(n)) throw new Error(n); }"

# In a separate Rust consumer:
cargo add actix-icons@1.1.0
```

```rust
use actix_icons::{get, icons};

fn main() {
    assert_eq!(get("chart"), Some(icons::chart_column()));
    println!("{}{}{}", icons::hand(), icons::chart(), icons::clock());
    assert!(get("chart-sankey").is_some());
}
```

Verify the new jsDelivr script and at least `/icons/chart.svg`, `/icons/chart-sankey.svg`, `/icons/hand-click.svg` and `/catalog.json` under `https://cdn.jsdelivr.net/npm/actix-icons@1.1.0/`. The gallery's CDN snippets use the catalog version; these new URLs require the new npm version to be public.

Only after verifying both registries, update the current stable version/URLs in README and guides, change the gallery/documentation pill from `preview` to `stable`, remove the preview notices, record the release in the changelog, regenerate documentation and create the `v1.1.0` tag/GitHub release. Website deployment is managed independently by the site owner.
