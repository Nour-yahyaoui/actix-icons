use acitx_icons::{get, icons, ALL, NAMES};

#[test]
fn every_icon_is_embedded_and_round_trips() {
    assert_eq!(ALL.len(), 2144);
    assert_eq!(NAMES.len(), ALL.len());
    for (index, icon) in ALL.iter().enumerate() {
        assert_eq!(get(icon.name()), Some(*icon));
        assert_eq!(NAMES[index], icon.name());
        assert!(icon.svg().starts_with("<svg "));
        assert!(icon.svg().contains("viewBox=\"0 0 24 24\""));
        assert!(icon.svg().contains("currentColor"));
        assert!(icon.svg().trim().ends_with("</svg>"));
        assert!(!icon.categories().is_empty());
        assert_eq!(icon.as_ref(), icon.svg());
        assert!(matches!(icon.style(), "outline" | "filled"));
    }
    assert!(NAMES.windows(2).all(|pair| pair[0] < pair[1]));
}

#[test]
fn documented_api_aliases_and_rust_keywords() {
    let home = icons::home();
    assert_eq!(get("home"), Some(home));
    assert_eq!(home, icons::house());
    assert_eq!(home.name(), "house");
    assert_eq!(get("clock-4"), Some(icons::clock()));
    assert_eq!(icons::clock_4(), icons::clock());
    assert_eq!(get("settings"), Some(icons::settings()));
    assert_eq!(get("github"), Some(icons::github()));
    assert_eq!(get("box"), Some(icons::box_icon()));
    assert_eq!(get("type"), Some(icons::type_icon()));
    assert_eq!(get("move"), Some(icons::move_icon()));
    assert_eq!(format!("{}", home), home.svg());
    assert_eq!(icons::heart_filled().style(), "filled");
}

#[test]
fn unknown_and_untrusted_names_are_not_resolved() {
    for name in [
        "",
        "Home",
        "HOME",
        "not-an-icon",
        "../icons/home",
        "constructor",
        "__proto__",
        "home\0",
        " home",
        "home ",
    ] {
        assert_eq!(get(name), None);
    }
}

#[test]
fn public_types_are_send_sync() {
    fn assert_send_sync<T: Send + Sync>() {}
    assert_send_sync::<acitx_icons::Icon>();
}
