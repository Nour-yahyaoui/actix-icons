# Publishing 1.0.0

## Current status: prepared, not published

No npm or crates.io credentials have been requested or stored. Neither package has been published by this project session. No registry ownership, public CDN accessibility or hosted website deployment is claimed. jsDelivr serves the **npm package after npm publication**; a local tarball or GitHub repository is not an npm release.

Before publishing, check that `actix-icons` is available in both registries or that your account has ownership. A prepared name is not a reservation. If it is taken, coordinate ownership or update every package name/example/versioned URL consistently before release. Use **Actix Icons** for the product name and **`actix-icons`** for both registries; Rust imports use `actix_icons`, and the browser global is `ActixIcons`.

## 1. Validate a clean checkout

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

## 2. Publish npm (maintainer action)

Use your own authenticated npm CLI (interactive login or an authorized trusted publishing workflow). Do not put tokens in the repository or chat.

```sh
npm whoami
npm view actix-icons name version maintainers
# E404 may mean the name is available; verify in the registry UI as well.
cd packages/javascript
npm pack --dry-run
npm publish --access public
# npm will prompt for any required account verification/OTP.
```

An E404 is not evidence of ownership; a name may still be blocked by policy. Publish the **packages/javascript** directory, not the private workspace root. All generated bundles, declarations, catalog, flat SVGs, README, license and notices are already included in its `files` allowlist. Version 1.0.0 is immutable once published; do not reuse a released version.

## 3. Publish crates.io (maintainer action)

Authenticate your Cargo CLI locally or set up trusted publishing using credentials stored only in the deployment platform's secret store. Then:

```sh
cargo publish -p actix-icons --dry-run
cargo publish -p actix-icons
```

Check the archive from `cargo package --list -p actix-icons`. No source path outside the packaged crate is required. The actual package includes all embedded assets and notices; downstream compilation requires neither a generator nor network access for runtime icon use.

## 4. Verify public artifacts and CDN (required)

Only **after successful npm publication**, independently verify HTTP status, MIME types and actual content:

```sh
npm view actix-icons@1.0.0 version dist.integrity
curl -fI 'https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js'
curl -fL 'https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/home.svg'
curl -fL 'https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/settings.svg'
curl -fL 'https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/github.svg'
curl -fI 'https://crates.io/api/v1/crates/actix-icons/1.0.0/download'
```

Open `examples/raw-html.html` with its script URL changed to the pinned public CDN URL and verify replacement, styling, repeat calls and accessibility. Test an npm install and a Cargo consumer outside this repository. Allow for normal registry/CDN propagation, but do not declare success until the URLs and contents are confirmed. Network access in this build sandbox is restricted; external CDN/crates.io verification must run in an environment with access to those hosts.

Versioned paths:

- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/dist/actix-icons.min.js`
- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/icons/home.svg`
- `https://cdn.jsdelivr.net/npm/actix-icons@1.0.0/catalog.json`

Floating latest: `https://cdn.jsdelivr.net/npm/actix-icons/dist/actix-icons.min.js` (not recommended for reproducible production builds). CDN caching is managed by jsDelivr. For self-hosting, apply long immutable cache headers only to immutable version paths; keep the gallery and mutable assets revalidated. Do not add `immutable` to mutable `/icons` or unversioned script URLs.

## 5. Website deployment (optional)

```sh
npm ci
npm run build
# Deploy the contents of dist to your static host.
```

For Vercel, import this Git repository, keep the project root at the repository root, use build command `npm run build`, output directory `dist`, framework `Other`, and Node 22. The root `vercel.json` configures those settings and conservative revalidation headers. The build writes the site to root `dist`, matching Vercel's default output directory even if the dashboard has an existing `dist` override. No database, environment variables or secrets are needed for the gallery. No Vercel project is created automatically; pick your team/domain and approve deployment in the provider before announcing a live site.

## 6. Release announcement

After both registry versions, CDN URLs and any website deployment are independently verified, update the README/gallery publication notice, record the verification date/URLs, and create a GitHub release for the reviewed commit. CI intentionally validates only; it never publishes on push and needs no registry secrets. Use explicit approval for a public 1.0.0 release.
