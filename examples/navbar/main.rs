//! One-file Actix Web + Actix Icons navbar demo.
//!
//! Copy this file to `src/main.rs` in a Rust binary project, then add:
//!
//! [dependencies]
//! actix-web = "4"
//! actix-icons = "1.0.0"
//!
//! Run `cargo run` and open http://localhost:8080.
//! All HTML, CSS, JavaScript and icon SVGs are served by this file.
//! Artwork attribution: https://github.com/Nour-yahyaoui/actix-icons/blob/v1.0.0/THIRD_PARTY_NOTICES.md

use actix_icons::icons;
use actix_web::{web, App, HttpResponse, HttpServer};
use std::sync::OnceLock;

static HTML: OnceLock<String> = OnceLock::new();

fn render_page() -> String {
    let mut html = PAGE.to_owned();
    for (placeholder, icon) in [
        ("__HOME__", icons::home()),
        ("__FOLDER__", icons::folder()),
        ("__MESSAGE__", icons::message_circle()),
        ("__SETTINGS__", icons::settings()),
        ("__GITHUB__", icons::github()),
        ("__SUN__", icons::sun()),
        ("__MOON__", icons::moon()),
        ("__MENU__", icons::menu()),
        ("__ARROW__", icons::arrow_up_right()),
        ("__SPARKLES__", icons::sparkles()),
        ("__HEART__", icons::heart()),
        ("__CODE__", icons::code_xml()),
    ] {
        html = html.replace(placeholder, icon.svg());
    }
    html
}

async fn index() -> HttpResponse {
    // Build the inline SVG page once, without runtime icon files or requests.
    let html = HTML.get_or_init(render_page);
    HttpResponse::Ok()
        .content_type("text/html; charset=utf-8")
        .insert_header(("X-Content-Type-Options", "nosniff"))
        .insert_header(("Referrer-Policy", "strict-origin-when-cross-origin"))
        .body(html.as_str())
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    let server =
        HttpServer::new(|| App::new().route("/", web::get().to(index))).bind(("0.0.0.0", 8080))?;
    println!("Actix Icons navbar preview: http://localhost:8080");
    server.run().await
}

const PAGE: &str = r##"<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="Nour Yahyaoui">
<meta name="description" content="A single-file Rust navbar preview built with Actix Web and Actix Icons.">
<title>Actix Icons · Navbar preview</title>
<style>
:root{color-scheme:light;--bg:#f7f9f5;--surface:#fff;--ink:#203025;--muted:#667568;--line:#e0e7dc;--green:#347542;--tint:#eaf3e5;--shadow:0 12px 40px #20302508;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
:root[data-theme=dark]{color-scheme:dark;--bg:#131b16;--surface:#1b271f;--ink:#eaf2e5;--muted:#a7b5a2;--line:#334337;--green:#a4d68b;--tint:#293e29;--shadow:0 12px 40px #0002}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink)}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;cursor:pointer}svg{width:20px;height:20px;flex-shrink:0;vertical-align:middle}a:focus-visible,button:focus-visible{outline:2px solid var(--green);outline-offset:5px}button,a{touch-action:manipulation}button{background:none;border:0}.skip{position:absolute;top:-60px;left:16px;padding:12px;background:var(--surface);z-index:5}.skip:focus{top:10px}
.topbar{background:var(--surface);border-bottom:1px solid var(--line)}.navbar{position:relative;max-width:1200px;min-height:80px;margin:auto;padding:0 32px;display:flex;align-items:center;gap:32px}.brand{display:flex;align-items:center;gap:11px;white-space:nowrap;font-size:18px;font-weight:750;letter-spacing:-.6px}.brand-mark{width:36px;height:36px;border-radius:10px;background:var(--green);color:var(--surface);display:grid;place-items:center}.brand small{font-weight:400;color:var(--muted);font-size:18px}.nav-links{display:flex;align-items:center;gap:5px;margin:auto}.nav-link{display:flex;align-items:center;gap:8px;padding:11px 13px;color:var(--muted);font-size:13px;border-radius:8px;white-space:nowrap}.nav-link svg{width:17px;height:17px}.nav-link:hover,.nav-link[aria-current=page]{background:var(--tint);color:var(--green)}.nav-link[aria-current=page]{font-weight:600}.tools{display:flex;align-items:center;gap:9px}.icon-button{display:grid;place-items:center;width:37px;height:37px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--muted)}.icon-button:hover{color:var(--green);background:var(--tint)}.icon-button svg{width:18px;height:18px}.avatar{width:35px;height:35px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;font-size:11px;font-weight:700;background:var(--tint);color:var(--green);margin-left:5px}.mobile-menu{display:none}.sun-icon{display:none}[data-theme=dark] .sun-icon{display:inline}[data-theme=dark] .moon-icon{display:none}
main{max-width:1040px;margin:auto;padding:85px 32px 30px}.eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--green);font-size:11px;font-weight:650;letter-spacing:1.4px;text-transform:uppercase}.eyebrow:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px var(--tint)}h1{font-size:clamp(36px,5vw,58px);line-height:1.12;letter-spacing:-2.4px;max-width:650px;margin:23px 0 20px;font-weight:650}h1 span{color:var(--green)}.intro{max-width:540px;line-height:1.9;color:var(--muted);font-size:15px}.author{display:inline-flex;align-items:center;gap:7px;color:var(--green);font-size:12px;margin-top:11px}.author:hover{text-decoration:underline;text-underline-offset:4px}.author svg{width:15px;height:15px}.preview{margin-top:46px;background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}.preview-heading{padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:15px;border-bottom:1px solid var(--line)}.preview-heading h2{font-size:13px;font-weight:600;margin:0}.badge{font:10px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--muted);border:1px solid var(--line);border-radius:5px;padding:5px 8px;white-space:nowrap}.icons{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;padding:24px}.sample{display:flex;align-items:center;flex-direction:column;gap:17px;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:24px 8px;color:var(--green)}.sample svg{width:28px;height:28px}.sample span{font:10px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--muted)}.status{border-top:1px solid var(--line);padding:16px 22px;font-size:12px;color:var(--muted);line-height:1.7}.status strong{font-weight:600;color:var(--ink)}code{font:12px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--green)}footer{display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap;margin-top:24px;color:var(--muted);font-size:11px;line-height:1.7}footer a:hover{color:var(--green);text-decoration:underline}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:850px){.navbar{padding:0 20px;gap:15px}.brand{margin-right:auto}.nav-link{padding:10px;font-size:12px;gap:6px}.tools{gap:6px}.avatar{display:none}}
@media(max-width:680px){.navbar{min-height:72px}.mobile-menu{display:grid}.nav-links{display:none;position:absolute;left:12px;right:12px;top:80px;z-index:2;background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:8px}.nav-links.open{display:flex;flex-direction:column;align-items:stretch}.nav-link{padding:13px;font-size:14px}.tools{gap:8px}.brand{font-size:17px}.brand small{font-size:17px}.brand-mark{width:32px;height:32px}.icon-button{width:34px;height:34px}main{padding:50px 20px 25px}h1{letter-spacing:-1.5px;font-size:39px}.intro{font-size:14px}.preview{margin-top:32px}.preview-heading{padding:16px}.preview-heading h2{font-size:12px}.badge{font-size:9px}.icons{grid-template-columns:repeat(3,minmax(0,1fr));padding:16px;gap:10px}.sample{padding:21px 5px}.status{padding:15px 16px;font-size:11px}footer{font-size:10px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
</style>
</head>
<body>
<a href="#preview" class="skip">Skip to preview</a>
<header class="topbar">
  <div class="navbar">
    <a class="brand" href="/" aria-label="Actix Icons home"><span class="brand-mark" aria-hidden="true">__SPARKLES__</span><span>actix <small>icons</small></span></a>
    <nav class="nav-links" id="main-nav" aria-label="Main navigation">
      <a class="nav-link" href="#home" data-section="Home" aria-current="page"><span aria-hidden="true">__HOME__</span>Home</a>
      <a class="nav-link" href="#projects" data-section="Projects"><span aria-hidden="true">__FOLDER__</span>Projects</a>
      <a class="nav-link" href="#messages" data-section="Messages"><span aria-hidden="true">__MESSAGE__</span>Messages</a>
      <a class="nav-link" href="#settings" data-section="Settings"><span aria-hidden="true">__SETTINGS__</span>Settings</a>
    </nav>
    <div class="tools">
      <a class="icon-button" href="https://github.com/Nour-yahyaoui/actix-icons" target="_blank" rel="noopener noreferrer" aria-label="View Actix Icons on GitHub"><span aria-hidden="true">__GITHUB__</span></a>
      <button class="icon-button" id="theme" type="button" aria-label="Switch to dark theme"><span class="moon-icon" aria-hidden="true">__MOON__</span><span class="sun-icon" aria-hidden="true">__SUN__</span></button>
      <a class="avatar" href="https://github.com/Nour-yahyaoui" target="_blank" rel="noopener noreferrer" aria-label="Nour Yahyaoui on GitHub">NY</a>
      <button class="icon-button mobile-menu" id="menu" type="button" aria-label="Toggle navigation" aria-controls="main-nav" aria-expanded="false"><span aria-hidden="true">__MENU__</span></button>
    </div>
  </div>
</header>
<main id="preview">
  <div class="eyebrow">Actix Web × Actix Icons</div>
  <h1>A little detail.<br><span>A better navbar.</span></h1>
  <p class="intro">A small, responsive preview powered by your Rust icon library. Real inline SVGs, inherited colors, and everything in one Rust file.</p>
  <a class="author" href="https://github.com/Nour-yahyaoui" target="_blank" rel="noopener noreferrer">Created by Nour Yahyaoui <span aria-hidden="true">__ARROW__</span></a>
  <section class="preview" aria-labelledby="preview-title">
    <div class="preview-heading"><h2 id="preview-title">Small icons. Ready for your next idea.</h2><span class="badge">actix-icons 1.0.0</span></div>
    <div class="icons">
      <div class="sample"><span aria-hidden="true">__HOME__</span><span>home</span></div>
      <div class="sample"><span aria-hidden="true">__FOLDER__</span><span>folder</span></div>
      <div class="sample"><span aria-hidden="true">__MESSAGE__</span><span>message-circle</span></div>
      <div class="sample"><span aria-hidden="true">__SETTINGS__</span><span>settings</span></div>
      <div class="sample"><span aria-hidden="true">__HEART__</span><span>heart</span></div>
      <div class="sample"><span aria-hidden="true">__CODE__</span><span>code-xml</span></div>
    </div>
    <div class="status" role="status" aria-live="polite">Selected: <strong id="selected">Home</strong><br>Try the navbar, theme switch, or mobile menu. This is a UI preview, not separate backend pages.</div>
  </section>
  <footer><span>One file · Inline SVG · No frontend dependencies</span><a href="https://github.com/Nour-yahyaoui/actix-icons/blob/v1.0.0/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener noreferrer">Lucide / Feather artwork · ISC & MIT</a></footer>
</main>
<script>
const root = document.documentElement;
const themeButton = document.getElementById('theme');
function applyTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
}
let savedTheme;
try { savedTheme = localStorage.getItem('actix-navbar-theme'); } catch {}
applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeButton.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('actix-navbar-theme', root.dataset.theme); } catch {}
});
const menuButton = document.getElementById('menu');
const nav = document.getElementById('main-nav');
function closeMenu() { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); }
menuButton.addEventListener('click', () => menuButton.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
const links = [...nav.querySelectorAll('[data-section]')];
function selectSection() {
  const active = links.find(link => link.hash === location.hash) || links[0];
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.getElementById('selected').textContent = active.dataset.section;
  closeMenu();
}
window.addEventListener('hashchange', selectSection);
selectSection();
document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); if (getComputedStyle(menuButton).display !== 'none') menuButton.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.navbar')) closeMenu(); });
</script>
</body>
</html>"##;
