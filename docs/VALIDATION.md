# 1.0.0 local validation report

Date: **2026-11-27 (UTC)**. This records local implementation checks, not registry publication, external CDN verification, a hosted deployment or a completed GitHub Actions run.

## Collection

- **2,144 distinct canonical SVGs**, all parsed and validated.
- **25 populated categories**, inherited/reviewed upstream tags and explicit per-icon provenance.
- 2,123 unique Lucide outlines, 13 Feather brand marks and eight useful filled adaptations.
- **Two non-counted aliases**: `home` → `house`, `clock-4` → `clock`.
- The initial upstream set contained one byte-identical pair, `clock`/`clock-4`. It was deduplicated rather than counted twice. Exact duplicates are now rejected by validation.
- All 2,146 public SVG names/paths resolve in the npm package. The Cargo package embeds the 2,144 canonical assets; aliases share canonical values.
- Original ISC/MIT notices are preserved, pinned by SHA-256, and copied into both package formats. Combined attribution is also included. No raster images, active SVG content or network references are present in canonical artwork.

## Passed checks

| Check | Result |
| --- | --- |
| `npm run generate` | Deterministic SDK/assets/catalog/notice generation |
| `npm run validate` | Every SVG, name, viewBox, geometry, attribute, category, source notice and generated output matches |
| `npm test` | 6 JavaScript tests and 8 Python tests passed |
| `npm run test:types` | Real public package exports, options, per-icon types and generated name union compile |
| `cargo fmt --all` and `cargo fmt --all -- --check` | Passed |
| `cargo clippy --workspace --all-targets --offline -- -D warnings` | Passed without warnings |
| `cargo check --workspace --offline` | Passed |
| `cargo test --workspace --offline` | 5 integration tests and 2 doctests passed |
| `RUSTDOCFLAGS='-D warnings' cargo doc --workspace --no-deps --offline` | API docs build without warnings |
| `npm run build` | Complete static gallery, generated documentation and all direct SVG files built |
| `npm run test:browser` | 6 real Chromium tests passed at desktop (1440 × 1000) and mobile (390 × 844) sizes |
| `npm run check:packages` | Real archives inspected, all assets compared, isolated consumers passed |
| `git diff --check` | No whitespace errors in tracked changes |

JavaScript tests compare every SVG across ESM, CommonJS, browser-global and individual-module distributions, render every canonical icon, and cover unknown/prototype names, SSR, safe attribute preservation, ownership, accessibility, title escaping, scoped selectors, shadow roots, invalid options and repeated calls with **zero repeat mutations**. Python tests exercise malformed/unsafe SVGs, geometry, duplicate names/artwork, missing/orphan files, invalid metadata, missing licenses, changed notice checksums and identifier conventions.

Rust's generated accessor regression test calls **every public icon function**, including both aliases, and compares it with dynamic lookup. Handwritten tests also cover registry ordering, static SVG metadata, keyword names, Display/AsRef, missing names and Send/Sync.

Browser tests cover real raw-HTML script integration, MIME types and direct SVG paths, unknown-path 404s, search, categories, style filters, size controls, pagination, deep links, dialog keyboard behavior, copy actions, downloadable SVG contents, theme persistence, responsive overflow, complete documentation, unique anchor IDs and visible upstream licensing. Clipboard tests use a controlled browser Clipboard API stub to verify the exact copied value without relying on OS clipboard permissions.

Archive checks unpack the actual npm tarball and Cargo crate, verify every SVG and retained license notice against the canonical source, verify catalog distribution paths, install the npm tarball into an isolated project, and check ESM/CJS/core/individual/SVG exports and TypeScript declarations. Cargo's package verification recompiles the archived crate, then isolated consumers compile and run the actual code fences from **both Rust README examples**.

## Measured payloads

With the pinned esbuild version:

- Full browser IIFE: **827,212 bytes** uncompressed, **107,563 bytes** gzip.
- Standalone ESM core: **3,433 bytes** uncompressed, **1,577 bytes** gzip.
- Individual icon modules import no registry. Direct SVGs require no JavaScript.
- Package sizes are reported by `npm run check:packages`; the npm tarball is approximately **0.82 MB**, and the Cargo crate approximately **0.23 MB**. Exact archive bytes can change with documentation updates and Git VCS metadata.

## Local tools and CI scope

- Node **22.22.3**, npm **10.9.8**, Python **3.11.2**.
- Rust/Cargo **1.85.1**, with rustfmt and clippy.
- Chromium **138.0.7204.0**, driven by Playwright **1.56.1**.

The restricted sandbox does not initially include Rust or a browser and cannot reach the usual Rust/Playwright binary-download hosts. Temporary toolchains/browser components were provisioned from npm mirrors into ignored caches; browser shared libraries were supplied locally. None are runtime dependencies or committed project artifacts. Standard CI installs Rust and Playwright through their normal setup tools.

The GitHub Actions workflow is prepared, but **has not been run remotely in this session**. The Rust 1.70 minimum-version job is configured, **not locally exercised**; rerun the normal CI matrix before a public release. Stable 1.85.1 checks above have been run locally.

## External release status and remaining actions

- `npm view acitx-icons name version` returned **E404** on this date. This does not reserve the name or prove publication rights.
- `npm whoami` returned **ENEEDAUTH**. This environment is not authenticated to npm; no npm publication was attempted.
- Cargo/crates.io publication and package-name ownership have not been verified.
- No public jsDelivr URL is claimed live. The sandbox's outbound-host restrictions prevent external CDN/crates.io verification here.
- A local live preview runs on port 3000; that is **not** a claimed production website deployment.
- A static-host build and root `vercel.json` are ready; no hosted project was created or deployed.

See [Publishing](PUBLISHING.md) for authentication/approval, name/ownership checks, exact publish commands, CDN verification, independent consumer tests and the final release-announcement checklist. No credentials, tokens or secrets are committed.
