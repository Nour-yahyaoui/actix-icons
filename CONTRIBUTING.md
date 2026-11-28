# Contributing to Actix Icons

Thank you for helping make a useful, reusable open-source collection. The project is **Actix Icons**, and both registry packages are named **`actix-icons`**.

## Development

Use Node 20+, npm, Python 3.10+ and Rust 1.70+ with rustfmt/clippy (stable recommended):

```sh
npm ci
npm run build
npm run dev
```

The gallery runs on port 3000. Rebuild/restart after website changes. It needs no external services, database, environment variables or registry credentials. Do not add secrets or generated caches to Git.

## Documentation changes

Edit the guides in `docs/`, `CHANGELOG.md`, or `THIRD_PARTY_NOTICES.md`. For page layout and navigation, edit `scripts/templates/documentation.html`. Run `npm run generate` to update the complete, checked-in pages at `website/documentation.html` and `website/documentation/index.html`; do not edit those generated HTML files by hand. Both URLs contain the full guides even on a static host serving `website/` directly, with no client-side content fetch. `npm run validate` rejects missing or stale documentation, and `npm run build` copies the complete pages into `dist/` for deployment.

## Icon changes

1. Read the [SVG specification and architecture](docs/ARCHITECTURE.md).
2. Check existing names, aliases and search tags before adding artwork. Do not inflate the collection with duplicates or meaningless variants. Exact duplicate SVGs must be aliases.
3. Add a compact SVG in its primary category and a single provenance/metadata entry in `metadata/collection.json`. Tags should be useful search terms. Keep all license notices; do not import incompatible or unlicensed artwork. For original artwork, register a credited source and notice as described in the architecture guide.
4. Run `npm run generate`. Never manually edit registries, package SVG copies, `dist`, generated Rust, generated accessor tests or generated catalogs.
5. Visually review at 16, 24 and 40px, including both themes. Filled variants must be useful, explicitly named and retain their upstream attribution.
6. Update the collection counts and changelog when intentionally changing the collection. Add a regression test for bug fixes.

## Required checks

```sh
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

Browser tests may use an existing Chromium executable via `CHROMIUM_EXECUTABLE_PATH`. Install any required system libraries for your environment. The standard CI setup uses Playwright's own Chromium and `--with-deps`. Package checks require `tar`, Cargo and npm; archives are tested locally without publishing.

Keep runtime JavaScript and Rust dependency-free. Development-only dependencies are pinned in `package-lock.json`. CI must remain read-only with respect to registries; publishing is a separate maintainer action with explicit approval. See [Publishing](docs/PUBLISHING.md).

## Reporting issues

Include the icon name or API, expected/actual behavior, runtime/browser/Rust versions, and a minimal reproduction. Never include credentials or private data. For attribution or licensing concerns, identify the asset and upstream source so it can be reviewed promptly.

By submitting code or original artwork, you agree to license your contribution under this project's MIT terms, while preserving the license and attribution of any upstream-derived work. No trademark rights or endorsement are implied.
