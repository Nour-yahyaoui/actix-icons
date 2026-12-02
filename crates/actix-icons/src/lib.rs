//! Consistent 24 × 24 SVG icons, embedded at compile time.
//!
//! No network, filesystem, allocation, unsafe code, or dependencies. Works in `no_std`.
//! Artwork is derived from Lucide, Feather and Tabler; see the bundled third-party notices.
//!
//! ```
//! use actix_icons::{get, icons};
//!
//! let home = icons::home();
//! assert!(home.svg().contains("viewBox=\"0 0 24 24\""));
//! assert_eq!(get("home"), Some(home));
//! assert_eq!(get("not-an-icon"), None);
//! println!("{}", icons::settings());
//! ```
//!
//! Names use kebab-case for [`get`], and snake_case for [`icons`]. Rust keywords
//! have an `_icon` suffix (e.g. [`icons::box_icon`]). `home` aliases `house`,
//! `clock-4` aliases `clock`, and `chart` aliases `chart-column`.
//! Returned SVGs are decorative markup by default: add `aria-hidden="true"`
//! to your wrapper, or supply an accessible label in the consuming application.
#![no_std]
#![forbid(unsafe_code)]
#![warn(missing_docs)]

use core::fmt;

#[rustfmt::skip]
mod generated;
pub use generated::{icons, ALL, NAMES};

/// An immutable icon backed entirely by compile-time static data.
///
/// Cheap to copy; use [`Icon::svg`] for a borrowed SVG or [`fmt::Display`] when
/// writing to an output. The SVG uses `currentColor`, 24px dimensions and a 24 × 24 viewBox.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Icon {
    name: &'static str,
    svg: &'static str,
    categories: &'static [&'static str],
    style: &'static str,
}

impl Icon {
    /// The canonical kebab-case name. Aliases resolve to this name.
    pub const fn name(self) -> &'static str {
        self.name
    }

    /// The embedded SVG markup, with no allocation or copying.
    pub const fn svg(self) -> &'static str {
        self.svg
    }

    /// Category slugs from the shared collection metadata.
    pub const fn categories(self) -> &'static [&'static str] {
        self.categories
    }

    /// `outline` or `filled`.
    pub const fn style(self) -> &'static str {
        self.style
    }
}

impl fmt::Display for Icon {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.svg)
    }
}

impl AsRef<str> for Icon {
    fn as_ref(&self) -> &str {
        self.svg
    }
}

/// Look up an icon by its exact, case-sensitive kebab-case name.
///
/// Uses a sorted static registry: O(log n), no hashing or allocation.
/// `home` resolves to `house`; `clock-4` resolves to `clock`. Unknown names return `None`.
///
/// ```
/// assert!(actix_icons::get("github").is_some());
/// assert!(actix_icons::get("Settings").is_none());
/// ```
pub fn get(name: &str) -> Option<Icon> {
    let canonical = generated::resolve_alias(name);
    NAMES.binary_search(&canonical).ok().map(|index| ALL[index])
}
