/* Shared navigation, theme and decorative icons; no external services. */
(() => {
  let theme = 'light';
  try { theme = localStorage.getItem('acitx-theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}
  const applyTheme = () => {
    document.documentElement.dataset.theme = theme;
    for (const button of document.querySelectorAll('.theme-toggle')) {
      const next = theme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', `Switch to ${next} theme`);
      button.replaceChildren(AcitxIcons.createIcon(theme === 'dark' ? 'sun' : 'moon'));
    }
  };
  document.querySelectorAll('.theme-toggle').forEach((button) => button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('acitx-theme', theme); } catch {}
    applyTheme();
  }));
  applyTheme();
  AcitxIcons.create();
})();
