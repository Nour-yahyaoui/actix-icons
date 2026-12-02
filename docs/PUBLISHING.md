# Release maintenance

## Current release: 1.0.0

Actix Icons **1.0.0 is published and ready to use** on [npm](https://www.npmjs.com/package/actix-icons) and [crates.io](https://crates.io/crates/actix-icons). Consumers can run `npm install actix-icons` or `cargo add actix-icons`; no checkout, local tarball or registry login is required. The browser bundle and SVGs are distributed through jsDelivr from the npm package. See the [GitHub release](https://github.com/Nour-yahyaoui/actix-icons/releases/tag/v1.0.0) for release notes and source downloads.

The steps below are a **maintainer checklist for future releases**, not prerequisites for installing the current release. Use **Actix Icons** for the product name, **`actix-icons`** for both registries, `actix_icons` for Rust imports and `ActixIcons` for the browser global. Never put credentials or tokens in the repository or chat.

## Next version: 1.1.0

The current checkout prepares 1.1.0 with 414 additional icons, the `chart` alias and unchanged 1.0.0 SVGs/APIs. See the [1.1.0 release checklist](https://github.com/Nour-yahyaoui/actix-icons/blob/main/docs/RELEASE-1.1.0.md) for exact publish and consumer verification steps. The published 1.0.0 remains ready to use until the next registry release is verified.

## 1. Prepare the next version

Choose a new semantic version and update the workspace/package manifests, lockfiles, changelog, versioned examples and website labels together. Keep generator templates and their generated outputs consistent. Released versions are immutable: do not attempt to republish 1.0.0. Repository README edits do not modify archives already published to a registry; include documentation updates in the next package release.

## 2. Validate a clean checkout

Requirements: Node 20+, npm, Python 3.10+, Rust 1.70+ with rustfmt and clippy (current stable recommended).

```sh
npm ci
npm run generate
npm run validate
npm test
npm run test:types
npm run build
npx playwright install --with-deps chromium
npm run test:browser
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo check --workspace
cargo test --workspace
cargo doc --workspace --no-deps
npm run check:packages
```

Review `git diff`, all upstream notices, all 25 categories and the gallery. The package checker packs both ecosystems, verifies actual archive member lists, counts and notices, checks every SVG against the canonical bytes, and installs the npm tarball into an isolated temporary project to test ESM, CommonJS, individual imports and TypeScript. Cargo packaging also recompiles the packaged crate. Do not publish from a checkout containing unreviewed changes.

## 3. Publish the next npm version

Use your own authenticated npm CLI (interactive login or an authorized trusted publishing workflow). Confirm the new manifest version before publishing:

```sh
npm whoami
npm view actix-icons name version maintainers
cd packages/javascript
npm pack --dry-run
npm publish --access public
# npm will prompt for any required account verification/OTP.
```

Publish the **packages/javascript** directory, not the private workspace root. All generated bundles, declarations, catalog, flat SVGs, README, license and notices are included in its `files` allowlist. Use credentials only in your local CLI or an approved secret store.

## 4. Publish the next crates.io version

Authenticate your Cargo CLI locally or configure an approved publishing workflow using credentials held in its secret store. From the repository root:

```sh
cargo package --list -p actix-icons
cargo publish -p actix-icons --dry-run
cargo publish -p actix-icons
```

No source path outside the packaged crate is required. The package includes all embedded assets and notices; downstream compilation needs neither a generator nor network access for runtime icon use.

## 5. Verify each new release

After publishing a new version, independently verify the registry metadata, actual package contents, HTTP status and MIME types. Set `VERSION` to the new version being released (the commands below default to the current stable release):

```sh
VERSION=1.0.0
npm view "actix-icons@$VERSION" version dist.integrity
curl -fI "https://cdn.jsdelivr.net/npm/actix-icons@$VERSION/dist/actix-icons.min.js"
curl -fL "https://cdn.jsdelivr.net/npm/actix-icons@$VERSION/icons/home.svg"
curl -fL "https://cdn.jsdelivr.net/npm/actix-icons@$VERSION/icons/settings.svg"
curl -fL "https://cdn.jsdelivr.net/npm/actix-icons@$VERSION/icons/github.svg"
curl -fI "https://crates.io/api/v1/crates/actix-icons/$VERSION/download"
```

Open `examples/raw-html.html` with the pinned public CDN script URL and check replacement, styling, repeat calls and accessibility. Test an npm install and a Cargo consumer outside the repository. Allow for normal registry/CDN propagation and record the verification results for the new version.

Current stable URLs:

- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js`
- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/home.svg`
- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/catalog.json`

Floating latest: `https://cdn.jsdelivr.net/npm/actix-icons/dist/actix-icons.min.js` (not recommended for reproducible production builds). CDN caching is managed by jsDelivr. For self-hosting, apply long immutable cache headers only to immutable version paths; keep the gallery and mutable assets revalidated. Do not add `immutable` to mutable `/icons` or unversioned script URLs.

## 6. Website deployment (optional)

```sh
npm ci
npm run build
# Deploy the contents of dist to your static host.
```

For Vercel, import this Git repository, keep the project root at the repository root, use build command `npm run build`, output directory `dist`, framework `Other`, and Node 22. The root `vercel.json` configures those settings and conservative revalidation headers. No database, environment variables or secrets are needed for the gallery. The site owner manages deployment separately; website hosting is not required to install or use the packages.

## 7. Announce the new release

After verifying the new registry versions and CDN URLs, record the version and release notes, update the gallery/docs, and create a GitHub release for the reviewed commit and version tag. Announce a hosted website only when its deployment has also been verified. The existing v1.0.0 release does not need to be recreated. CI validates only; it never publishes on push and needs no registry secrets. Require explicit maintainer approval for each future public release.
