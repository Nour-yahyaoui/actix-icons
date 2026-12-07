# Changelog

All notable changes are documented here. This project follows semantic versioning.

## 1.1.0 — Next release

### Added

- 764 distinct Tabler 3.55.0 outline icons, bringing the collection to **2,908 distinct SVGs** across 25 categories. Three aliases bring the public name/path count to **2,911**; aliases do not count as new artwork.
- A separately tracked batch of 350 additional names across text/alignment, devices, system actions, communication, maps, media, documents, arrows, design, shapes, photography, databases, currencies and moods. See [the issue index](https://github.com/Nour-yahyaoui/actix-icons/blob/main/docs/MISSING-350.md). Each requested name is a distinct canonical SVG, not an alias.
- Charts (Sankey, treemap, histogram, funnel, cohort, donut), gestures, healthcare, circuits, sports, food, transport, buildings, AI, HTTP methods and database relationships.
- `chart` → `chart-column` alias across dynamic lookup, Rust accessors, TypeScript, individual imports and direct SVG files. Existing `hand` and `clock` remain available.
- Reproducible, bounded Tabler importer with pinned upstream archive integrity, per-icon hashes and full MIT attribution to Paweł Kuna.
- Frozen 1.0.0 SVG/alias compatibility checks and expanded gallery, archive, Rust and TypeScript tests.

### Compatibility and release

- Every 1.0.0 icon name, alias and SVG remains unchanged; APIs and runtime dependency counts are unchanged.
- Package manifests and lockfiles are prepared for 1.1.0. The published 1.0.0 packages remain usable. See [the 1.1.0 release checklist](https://github.com/Nour-yahyaoui/actix-icons/blob/main/docs/RELEASE-1.1.0.md) for registry publication and verification.

## 1.0.0

Initial stable release, published on [npm](https://www.npmjs.com/package/actix-icons) and [crates.io](https://crates.io/crates/actix-icons). Use the JavaScript bundle and individual SVGs through jsDelivr, or install either package directly. [GitHub release and source downloads](https://github.com/Nour-yahyaoui/actix-icons/releases/tag/v1.0.0).

### Collection

- 2,144 distinct, reviewed-source icons in 25 categories.
- 2,123 Lucide 1.82.0 outlines, 13 Feather 4.29.2 brand marks, eight filled adaptations.
- 24 × 24 viewBox, stroke width 2, rounded joins/caps and currentColor.
- `home` alias for `house`, and exact upstream duplicate `clock-4` aliased to `clock`; aliases are not counted as distinct artwork.
- Per-icon tags, categories, source provenance and retained ISC/MIT license notices.

### Rust

- Dependency-free, no_std crate with compile-time embedded SVGs.
- Copyable Icon descriptors, Display/AsRef, static metadata, typed accessors and binary-search dynamic lookup.
- Automatically generated exports and exhaustive accessor round-trip tests.

### Web

- ESM, CommonJS and plain-script browser distribution with TypeScript declarations.
- Dependency-free DOM replacement, configurable sizing, safe attribute preservation and accessibility defaults.
- Standalone core, individual SVG-string modules and flat SVG files for selective loading.
- Searchable, category-filtered gallery with size/style controls, light/dark themes, copy and download.

### Tooling

- Deterministic SVG validation/generation, pinned import sources, package integrity checks and isolated consumer smoke tests.
- Rust, JavaScript, Python, TypeScript and real-browser regression tests.
- CI, publishing checklist and static-host/Vercel configuration; no automatic public release.
