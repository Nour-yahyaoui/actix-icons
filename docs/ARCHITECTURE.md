# Architecture & icon conventions

## One source, many targets

Canonical artwork lives in `icons/<primary-category>/<name>.svg`. `metadata/collection.json` describes each asset's tags, categories, style and license provenance. This is an upstream-derived collection, not a claim that Actix created Lucide or Feather's artwork. The new 764 Tabler outlines are MIT-licensed and retain Paweł Kuna's notice. The code is MIT, Lucide artwork is ISC with MIT-derived Feather artwork, and the additional Feather brand marks are MIT. Preserve `THIRD_PARTY_NOTICES.md` and the original notices under `licenses/`.

The 1.1.0 collection has **2,908 distinct icons** (2,144 from 1.0.0 plus 764 reviewed Tabler additions), including 13 Feather brand marks and eight filled adaptations. `chart` aliases `chart-column`; `home` is a documented alias of `house`; the identical upstream `clock-4` artwork is deduplicated as an alias of `clock`. Aliases never inflate the collection count. Lucide's other deprecated aliases are intentionally not imported. Eight useful filled shapes are supported, not a full duplicate of every outline icon. Brand marks may be trademarks; open-source copyright licenses do not imply endorsement or grant trademark rights.

## Canonical SVG specification

- One SVG root in the SVG namespace, transparent background, 24 × 24 viewBox and 24px width/height.
- Stroke `currentColor`, width `2`, rounded caps and joins.
- Outline assets use `fill="none"`; explicit filled variants use `fill="currentColor"`.
- Kebab-case ASCII names beginning with a letter; global uniqueness, even across categories.
- Only path, circle, ellipse, rect, line, polyline and polygon geometry. No scripts, CSS, groups, embedded raster data, references, external resources, entities, comments or editor metadata.
- Compact whitespace and attributes, preserving the reviewed upstream geometry. No lossy path rewriting or random/procedural filler.
- Explicit category, tags, source ID, upstream name and original upstream SHA-256 per asset. The upstream checksum records provenance, not the normalized/modified output bytes.

`generate.py` parses every SVG with Python's XML parser, validates geometry/path arguments (including compact arc flags), root attributes, names, source notices and checksums, missing/orphan files, categories, aliases and Rust identifier collisions. The allowlist is intentionally restrictive, not a general-purpose untrusted SVG sanitizer.

## Reproducible pipeline

```sh
npm ci
npm run generate
npm run validate  # read-only consistency check, including bundles and declarations
```

Generation uses Python 3.10+ standard library and pinned esbuild. It has **no network dependency** after development dependencies are installed. There are no timestamps or host-specific paths in generated outputs.

Outputs:

| Source | Output |
| --- | --- |
| SVGs + metadata | Rust `include_str!` assets, functions, sorted registry, complete accessor test |
| SVGs + metadata | JavaScript registry, flat CDN SVG directory, individual ESM SVG-string modules |
| Registry + DOM engine | ESM, CommonJS, browser IIFE and standalone-core bundles |
| Metadata | npm catalog, searchable gallery catalog, Rust identifier mapping |
| License notices | Package-bundled notices for both ecosystems |
| Markdown docs | Static, searchable-in-browser documentation page during website build |

Generated files are committed so Git dependencies and tarballs work without build scripts. CI rejects stale generated files. Managed asset directories are reconciled during generation to remove removed/renamed assets; `--check` never modifies files. Generated functions are skipped by rustfmt; handwritten code is formatted normally. Consumers need neither Python nor Node to use the Rust crate.

## Adding an icon

1. Draw or import reviewed, license-compatible geometry using the SVG standard above.
2. Put the SVG in `icons/<primary-category>/name.svg`.
3. Add exactly one entry in `metadata/collection.json`. Include tags, all applicable category slugs, `outline`/`filled`, and source provenance. For an original contribution, register a source with a version, URL, license, retained notice path and SHA-256 of that notice; record the submitted SVG's original checksum.
4. Run `npm run generate`; do not hand-edit generated outputs.
5. Run the full checks in `CONTRIBUTING.md` and visually review the actual shape at 16, 24 and 40px.
6. Update release counts/version notes when intentionally changing the collection.

Adding an SVG requires its one metadata record, not manual edits to multiple SDK exports. New icons can belong to multiple categories. Rust keywords map to a `_icon` suffix; canonical kebab-case maps to snake_case otherwise. No alias chains are allowed.

## Reviewed upstream sources

- Lucide **1.82.0**, Git commit `9cb3934c3628dfe3fbb34bc4c12209b2cee3a49f`: https://github.com/lucide-icons/lucide/tree/1.82.0
- Feather **4.29.2** npm distribution: https://github.com/feathericons/feather/tree/v4.29.2
- Tabler **3.55.0** npm distribution (764 selected outlines): https://github.com/tabler/tabler-icons/tree/v3.55.0
- Exact license texts: `licenses/LUCIDE.txt`, `licenses/FEATHER.txt`, `licenses/TABLER.txt`; their hashes are pinned in `metadata/collection.json`.

The initial import is reproducible with:

```sh
mkdir -p .cache/upstream
curl -fL https://codeload.github.com/lucide-icons/lucide/tar.gz/refs/tags/1.82.0 \
  -o .cache/upstream/lucide.tar.gz
tar -xzf .cache/upstream/lucide.tar.gz -C .cache/upstream
# Download through npm, which verifies the distribution integrity.
npm pack feather-icons@4.29.2 --pack-destination .cache/upstream
mkdir -p .cache/upstream/feather
tar -xzf .cache/upstream/feather-icons-4.29.2.tgz -C .cache/upstream/feather
python3 scripts/import-upstream.py \
  --lucide .cache/upstream/lucide-1.82.0 \
  --feather .cache/upstream/feather/package
npm run generate
```

`import-upstream.py` is a maintenance/import tool, not part of ordinary builds. Review the pinned revision, source license equality, geometry changes and per-file checksums when upgrading. It does not delete existing canonical SVGs; an upgrade that removes an icon must remove the corresponding old SVG deliberately (or validation catches it as an orphan). Category inheritance is expanded from upstream `$extends` metadata. The category map is explicit and deterministic; search tags are inherited from upstream rather than manufactured to increase the icon count.

## Runtime and bundle trade-offs

The Rust crate is `no_std`, dependency-free and embeds all SVGs. Typed access returns a small `Copy` descriptor; dynamic lookup is a binary search over static names. Linker elimination of unused data is compiler/build dependent; using the full registry intentionally keeps the complete collection reachable.

The full JavaScript entry includes the complete registry for offline `get()`/`create()`. Use `actix-icons/icon/<name>` plus `actix-icons/core` or direct SVG URLs when payload matters. The DOM engine lazily caches parsed templates per document, returns imported clones owned by the target document, preserves safe attributes, never rewrites an already-rendered SVG and does not install observers. No React/Vue runtime dependencies or framework component packages are implied.

The gallery pages through 64 icons at a time, filters names/tags/categories locally, exposes downloadable SVGs and code snippets, and persists only theme preference. No analytics, fonts, third-party CDNs, accounts or backend are required. The static website can be deployed to any host; the root `vercel.json` supplies an optional deployment configuration.

**Important:** the initial importer above reconstructs the 1.0.0 baseline. Run the Tabler importer below afterward to retain the 1.1.0 expansion; normal builds should only use `npm run generate`.

## Reproducing the 1.1.0 expansion

The bounded selection is `metadata/imports/tabler-3.55.0.json`, pinned to `@tabler/icons@3.55.0` by SHA-512 archive integrity and per-SVG SHA-256. Download that npm archive into an ignored cache, verify its integrity, and extract it. Run `python3 scripts/import-tabler.py --package PATH/TO/package`, then `npm run generate`. Normal builds do not download upstream packages. The importer removes only the invisible viewport helper and root class, preserves visible geometry, applies the canonical root attributes, and rejects duplicate geometry and unsafe markup. `licenses/TABLER.txt` is checksum-verified and bundled into both packages.

`metadata/releases/1.0.0.json` freezes every original SVG hash and alias so regression tests prevent accidental breaking changes. Aliases are never counted as additional icons.

### Additional 350-icon batch

The subsequent manifest `metadata/imports/missing-350-tabler-3.55.0.json` pins the exact 350 missing names requested by the user, each upstream SVG hash, category, archive integrity and license hash. After the original 414-icon import, reproduce this batch with:

```sh
python3 scripts/import-tabler.py --package PATH/TO/package \
  --manifest metadata/imports/missing-350-tabler-3.55.0.json
npm run generate
```

The 350 shapes are distinct after normalizing element/attribute order and whitespace. All 2,558 pre-batch SVGs and three aliases remain unchanged, checked against `metadata/baselines/pre-missing-350.json`. The original 414-icon manifest is intentionally unchanged; both manifests together account for the 764 Tabler additions. Issue links for every request are recorded in `metadata/requests/missing-350.json` and [the batch index](https://github.com/Nour-yahyaoui/actix-icons/blob/main/docs/MISSING-350.md).
