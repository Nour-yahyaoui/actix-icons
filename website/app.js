/* Real collection browser. All previews and downloads use the generated SVGs. */
(async () => {
  const $ = (selector) => document.querySelector(selector);
  const grid = $('#icon-grid');
  const search = $('#search');
  const style = $('#style-filter');
  const dialog = $('#icon-dialog');
  const params = new URLSearchParams(location.search);
  const state = { query: params.get('q') ?? '', category: params.get('category') ?? 'all', style: params.get('style') ?? 'all', limit: 64, selected: null, format: 'svg' };
  const categoryIcons = { all: 'grid-2x2', arrows: 'move-up-right', actions: 'mouse-pointer-2', interface: 'panels-top-left', files: 'folder', development: 'code-xml', devices: 'monitor', communication: 'message-circle', social: 'share-2', finance: 'chart-no-axes-combined', shopping: 'shopping-bag', education: 'graduation-cap', science: 'flask-conical', transportation: 'car', buildings: 'map-pin', nature: 'sun', media: 'play', security: 'shield-check', users: 'users', system: 'settings', notifications: 'bell', gaming: 'gamepad-2', ai: 'sparkles', databases: 'database', networking: 'cloud', shapes: 'shapes' };
  const featured = ['hand', 'chart-column', 'house', 'search', 'settings', 'menu', 'x', 'arrow-right', 'arrow-up-right', 'check', 'plus', 'minus', 'chevron-down', 'chevron-right', 'user', 'users', 'heart', 'star', 'bell', 'mail', 'message-circle', 'send', 'calendar', 'clock', 'image', 'camera', 'play', 'pause', 'volume-2', 'headphones', 'download', 'upload', 'link', 'external-link', 'copy', 'clipboard', 'pencil', 'trash', 'folder', 'file', 'file-text', 'code-xml', 'terminal', 'github', 'git-branch', 'globe', 'cloud', 'database', 'lock', 'shield-check', 'key-round', 'eye', 'eye-off', 'sun', 'moon', 'sparkles', 'zap', 'layers', 'layout-dashboard', 'sliders-horizontal', 'map-pin', 'compass', 'bookmark', 'shopping-bag', 'credit-card', 'circle-help'];
  let catalog, icons, matches;
  let toastTimer;
  function notify(message) {
    const toast = $('#toast');
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
  }
  function updateUrl() {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({ q: state.query, category: state.category === 'all' ? '' : state.category, style: state.style === 'all' ? '' : state.style, icon: state.selected?.name ?? '' })) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }
  function categories() {
    const fragment = document.createDocumentFragment();
    for (const [category, label] of [['all', 'All icons'], ...Object.entries(catalog.categories)]) {
      const button = document.createElement('button');
      button.className = `category-button${category === state.category ? ' selected' : ''}`;
      button.dataset.category = category;
      button.setAttribute('aria-pressed', String(category === state.category));
      button.title = label;
      const icon = ActixIcons.createIcon(categoryIcons[category]);
      if (icon) button.append(icon);
      const text = document.createElement('span');
      text.className = 'category-label';
      text.textContent = label;
      const count = document.createElement('span');
      count.className = 'category-count';
      count.textContent = (category === 'all' ? icons : icons.filter((icon) => icon.categories.includes(category))).length.toLocaleString('en-US');
      button.append(text, count);
      button.addEventListener('click', () => { state.category = category; filter(); });
      fragment.append(button);
      if (category === 'all') {
        const divider = document.createElement('hr');
        divider.className = 'category-separator';
        fragment.append(divider);
      }
    }
    $('#category-list').replaceChildren(fragment);
  }
  function appendCards(start = 0) {
    const fragment = document.createDocumentFragment();
    for (const icon of matches.slice(start, state.limit)) {
      const card = document.createElement('button');
      card.className = 'icon-card';
      card.dataset.iconName = icon.name;
      card.setAttribute('aria-label', `View ${icon.name} icon`);
      card.title = icon.name;
      const preview = ActixIcons.createIcon(icon.name);
      const name = document.createElement('span');
      name.textContent = icon.name;
      const plus = document.createElement('span');
      plus.className = 'card-plus';
      plus.setAttribute('aria-hidden', 'true');
      plus.textContent = '+';
      card.append(preview, name, plus);
      card.addEventListener('click', () => openDetails(icon));
      fragment.append(card);
    }
    grid.append(fragment);
    grid.setAttribute('aria-busy', 'false');
    $('#showing').textContent = `Showing ${Math.min(state.limit, matches.length).toLocaleString('en-US')} of ${matches.length.toLocaleString('en-US')} icons`;
    $('#load-more').hidden = state.limit >= matches.length;
    $('#empty-state').hidden = matches.length !== 0;
  }
  function filter() {
    state.limit = 64;
    const terms = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    matches = icons.filter((icon) => (state.category === 'all' || icon.categories.includes(state.category)) && (state.style === 'all' || icon.style === state.style) && terms.every((term) => icon.search.includes(term)));
    grid.replaceChildren();
    $('#result-count').textContent = matches.length.toLocaleString('en-US');
    $('#category-heading').textContent = state.query.trim() ? 'Search results' : catalog.categories[state.category] ?? 'All icons';
    for (const button of document.querySelectorAll('.category-button')) {
      const selected = button.dataset.category === state.category;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    appendCards();
    updateUrl();
  }
  function snippet() {
    const icon = state.selected;
    switch (state.format) {
      case 'html': return `<i data-icon="${icon.name}" aria-hidden="true"></i>\n<script>ActixIcons.create();</script>`;
      case 'rust': return `use actix_icons::icons;\n\nlet icon = icons::${icon.rustName}();\nprintln!("{}", icon);`;
      case 'js': return `import svg from 'actix-icons/icon/${icon.name}';\nimport { createIconFromSvg } from 'actix-icons/core';\n\ndocument.body.append(createIconFromSvg(svg));`;
      case 'cdn': return `<img src="https://cdn.jsdelivr.net/npm/actix-icons@${catalog.version}/icons/${icon.name}.svg" width="24" height="24" alt="${icon.name}">`;
      default: return ActixIcons.get(icon.name);
    }
  }
  function code() {
    $('#detail-code code').textContent = snippet();
    $('#detail-code').setAttribute('aria-labelledby', `tab-${state.format}`);
    for (const tab of document.querySelectorAll('[data-format]')) {
      const selected = tab.dataset.format === state.format;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    $('#copy-code span').textContent = `Copy ${{ svg: 'SVG', html: 'HTML', rust: 'Rust', js: 'JavaScript', cdn: 'CDN HTML' }[state.format]}`;
  }
  function openDetails(icon) {
    state.selected = icon;
    state.format = 'svg';
    $('#detail-name').textContent = icon.name;
    $('#detail-category').textContent = icon.categories.map((category) => catalog.categories[category]).join(' · ');
    $('#detail-style').textContent = icon.style;
    $('#detail-preview').replaceChildren(ActixIcons.createIcon(icon.name));
    $('#detail-tags').replaceChildren(...icon.tags.slice(0, 9).map((tag) => {
      const span = document.createElement('span'); span.textContent = tag; return span;
    }));
    $('#download-svg').href = `./icons/${icon.name}.svg`;
    $('#download-svg').download = `${icon.name}.svg`;
    const source = catalog.sources[icon.source];
    $('#detail-source').textContent = `Artwork: ${icon.source === 'lucide' ? 'Lucide' : 'Feather'} ${source.version} · ${source.license}. ${icon.style === 'filled' ? 'Filled adaptation by Actix. ' : ''}Retain third-party notices when redistributing.`;
    code();
    updateUrl();
    dialog.showModal();
  }
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { state.selected = null; updateUrl(); });
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  const tabs = [...document.querySelectorAll('[data-format]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { state.format = tab.dataset.format; code(); });
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      target.focus(); target.click();
    });
  });
  $('#copy-code').addEventListener('click', async () => {
    const value = snippet();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
      else {
        const textarea = document.createElement('textarea');
        textarea.value = value; textarea.style.position = 'fixed'; textarea.style.opacity = '0';
        dialog.append(textarea); textarea.select();
        const success = document.execCommand('copy'); textarea.remove();
        if (!success) throw new Error('Clipboard unavailable');
      }
      notify('Copied. Go make something great.');
    } catch { notify('Clipboard unavailable. Select and copy the code above.'); }
  });
  $('#size').addEventListener('input', (event) => {
    grid.style.setProperty('--preview-size', `${event.target.value}px`);
    $('#size-value').textContent = event.target.value;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !dialog.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
      event.preventDefault(); search.focus();
    }
  });
  try {
    const response = await fetch('./assets/catalog.json');
    if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
    catalog = await response.json();
    const rank = new Map(featured.map((name, index) => [name, index]));
    icons = catalog.icons.map((icon) => ({ ...icon, search: [icon.name, icon.name.replaceAll('-', ' '), ...icon.tags, ...icon.categories, ...Object.entries(catalog.aliases).filter(([, canonical]) => canonical === icon.name).map(([alias]) => alias)].join(' ').toLowerCase() })).sort((a, b) => (rank.get(a.name) ?? 10000) - (rank.get(b.name) ?? 10000) || a.name.localeCompare(b.name, 'en'));
    if (!catalog.categories[state.category]) state.category = 'all';
    if (!['all', 'outline', 'filled'].includes(state.style)) state.style = 'all';
    search.value = state.query; style.value = state.style;
    categories(); filter();
    let searchTimer;
    search.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { state.query = search.value; filter(); }, 90); });
    style.addEventListener('change', () => { state.style = style.value; filter(); });
    $('#load-more').addEventListener('click', () => { const start = state.limit; state.limit += 64; appendCards(start); });
    $('#clear-filters').addEventListener('click', () => { search.value = ''; style.value = 'all'; Object.assign(state, { query: '', category: 'all', style: 'all' }); filter(); search.focus(); });
    const initial = icons.find((icon) => icon.name === params.get('icon') || icon.name === catalog.aliases[params.get('icon')]);
    if (initial) openDetails(initial);
  } catch (error) {
    grid.setAttribute('aria-busy', 'false');
    const message = document.createElement('p'); message.className = 'loading';
    message.textContent = 'The collection could not load. Please refresh to try again.';
    grid.replaceChildren(message);
    $('#showing').textContent = 'Collection unavailable';
    console.error(error);
  }
})();
