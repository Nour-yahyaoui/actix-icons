# Actix Icons · Rust

2,908 consistent SVG icons, compiled into your program. Zero dependencies, no runtime filesystem or network, no allocation, `no_std` compatible. Artwork derives from Lucide, Feather and Tabler, with full notices included.

**Stable release 1.0.0 is published on [crates.io](https://crates.io/crates/actix-icons).** Add it with `cargo add actix-icons`, or include this dependency in your Cargo manifest:

**1.1.0 update:** this guide and checkout include 764 new Tabler outline icons (2,908 distinct icons total) and `chart` → `chart-column`. These additions require version 1.1.0; the published 1.0.0 package remains usable with its original 2,144 icons. See the repository [1.1.0 release checklist](https://github.com/Nour-yahyaoui/actix-icons/blob/main/docs/RELEASE-1.1.0.md) for publication steps.

```toml
[dependencies]
actix-icons = "1.0"
```

```rust
use actix_icons::{get, icons};

fn main() {
    let home = icons::home();
    println!("{}", home);
    if let Some(icon) = get("settings") {
        println!("{}", icon);
    }
    assert_eq!(get("home"), Some(icons::house()));
    assert!(get("unknown-icon").is_none());
}
```

The crate returns SVG markup; it does not open a GUI or draw icons in the terminal. Insert the SVG into an HTML view, render it with an SVG-capable UI framework, or save `icon.svg()` to an SVG file. Full API documentation is available on [docs.rs](https://docs.rs/actix-icons).

## API

- `icons::home()`, `icons::settings()`, `icons::github()` and the other generated accessors return a copyable, strongly typed `Icon`. There is one accessor per canonical icon, plus the `chart`, `home` and `clock-4` aliases.
- `get(name: &str) -> Option<Icon>`: case-sensitive, kebab-case lookup, O(log n), no allocation.
- `Icon::svg() -> &'static str`: embedded SVG markup.
- `Icon::name()`: canonical name (`home` resolves to `house`; `clock-4` resolves to `clock`).
- `Icon::categories()`: static slice of category slugs.
- `Icon::style()`: `outline` or `filled`.
- `Display` and `AsRef<str>` for writing or borrowing markup.
- `ALL: &[Icon]` and `NAMES: &[&str]`: sorted canonical registry, no aliases counted.

Snake-case accessors map directly to SVG names. Rust keywords receive `_icon`: `box` → `icons::box_icon()`, `type` → `icons::type_icon()`, `move` → `icons::move_icon()`. See `catalog.json` / `metadata/index.json` for the generated `rustName` mapping. SVG bytes are embedded with `include_str!`; generating exports is a repository maintenance step, not a build script or consumer toolchain requirement.

## Styling and accessibility

All icons use a 24 × 24 viewBox, `currentColor`, stroke width 2, and rounded caps/joins. Eight `*-filled` variants use `fill="currentColor"`. Style the surrounding HTML or target the SVG:

```html
<span aria-hidden="true" class="icon"><!-- insert icons::home() SVG here --></span>
<style>.icon { color: rebeccapurple } .icon svg { width: 1.25em; height: 1.25em }</style>
```

Raw SVG strings do not include accessible labels. For decorative icons use an `aria-hidden="true"` wrapper. For meaningful standalone graphics add a descriptive label and `role="img"` in your view layer. Give icon-only buttons their accessible names on the button, not just the artwork. Do not interpolate unescaped user text into SVG markup.

Minimum supported Rust: 1.70, edition 2021. CI checks the minimum and current stable. See the repository's `THIRD_PARTY_NOTICES.md` for ISC/MIT artwork attribution, and `docs/PUBLISHING.md` for release instructions.
