/** Dependency-free DOM engine. Import this entry with individual SVG modules for small bundles. */
const SVG_NS = 'http://www.w3.org/2000/svg';
const templates = new WeakMap();
const shapes = new Set(['svg', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
const geometry = new Set(['xmlns', 'width', 'height', 'viewBox', 'fill', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'points', 'opacity']);
const safeAttribute = (key) => /^(?:class|id|role|tabindex|focusable|aria-[a-z-]+|data-[a-z0-9-]+)$/.test(key);

function documentFor(options) {
  const doc = options.document ?? globalThis.document;
  if (!doc?.createElementNS) throw new Error('Actix Icons: a DOM document is required for rendering. Use get() for server-side SVG strings.');
  return doc;
}

function dimension(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return String(value);
  if (typeof value === 'string' && /^(?:\d*\.)?\d+(?:px|em|rem|%|vh|vw)?$/.test(value) && parseFloat(value) > 0) return value;
  throw new TypeError('Actix Icons: size must be a positive number or CSS dimension.');
}

function template(svg, doc) {
  let cache = templates.get(doc);
  if (!cache) templates.set(doc, cache = new Map());
  if (!cache.has(svg)) {
    // Canonical assets are validated at build time. Also reject active content in custom SVG input.
    const holder = doc.createElement('template');
    holder.innerHTML = svg;
    const element = holder.content.firstElementChild;
    if (!element || element.localName !== 'svg' || holder.content.childElementCount !== 1) throw new TypeError('Actix Icons: expected a single SVG.');
    for (const node of [element, ...element.querySelectorAll('*')]) {
      if (node.namespaceURI !== SVG_NS || !shapes.has(node.localName)) throw new TypeError('Actix Icons: unsupported SVG element.');
      for (const attr of node.attributes) {
        if (!geometry.has(attr.name) || /url\s*\(|javascript:|data:/i.test(attr.value)) throw new TypeError('Actix Icons: unsupported SVG attribute.');
      }
    }
    cache.set(svg, element);
  }
  return doc.importNode(cache.get(svg), true);
}

/** Render a trusted, standalone SVG string without loading the full icon collection. */
export function createIconFromSvg(svg, options = {}) {
  if (typeof svg !== 'string') throw new TypeError('Actix Icons: SVG must be a string.');
  const doc = documentFor(options);
  const element = template(svg, doc);
  const size = dimension(options.size ?? 24);
  element.setAttribute('width', size);
  element.setAttribute('height', size);
  if (options.strokeWidth !== undefined) {
    if (!Number.isFinite(options.strokeWidth) || options.strokeWidth <= 0 || options.strokeWidth > 24) throw new TypeError('Actix Icons: strokeWidth must be between 0 and 24.');
    element.setAttribute('stroke-width', String(options.strokeWidth));
  }
  element.setAttribute('focusable', 'false');
  for (const [key, value] of Object.entries(options.attrs ?? {})) {
    if (!safeAttribute(key)) throw new TypeError(`Actix Icons: unsupported attribute "${key}".`);
    if (value !== undefined && value !== null) element.setAttribute(key, String(value));
  }
  if (options.className) element.setAttribute('class', [element.getAttribute('class'), options.className].filter(Boolean).join(' '));
  if (options.label) element.setAttribute('aria-label', options.label);
  if (options.title) {
    const title = doc.createElementNS(SVG_NS, 'title');
    title.textContent = options.title;
    element.prepend(title);
    if (!element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) element.setAttribute('aria-label', options.title);
  }
  const labeled = element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby');
  if (!element.hasAttribute('aria-hidden')) {
    if (labeled) element.setAttribute('role', element.getAttribute('role') ?? 'img');
    else element.setAttribute('aria-hidden', 'true');
  }
  return element;
}

/** Create an isolated library from a trusted name → SVG map (no global state). */
export function createLibrary(registry) {
  const get = (name) => typeof name === 'string' && Object.hasOwn(registry, name) ? registry[name] : undefined;
  const names = Object.freeze(Object.keys(registry).sort());
  const createIcon = (name, options = {}) => {
    const svg = get(name);
    return svg === undefined ? undefined : createIconFromSvg(svg, options);
  };
  const create = (options = {}) => {
    const root = options.root ?? documentFor(options);
    const doc = root.ownerDocument ?? root;
    let count = 0;
    for (const placeholder of root.querySelectorAll(options.selector ?? '[data-icon]')) {
      // Repeated calls never replace already-rendered SVGs.
      if (placeholder.namespaceURI === SVG_NS || !get(placeholder.getAttribute('data-icon'))) continue;
      const attrs = { ...options.attrs };
      for (const { name, value } of placeholder.attributes) if (safeAttribute(name)) attrs[name] = value;
      const element = createIcon(placeholder.getAttribute('data-icon'), {
        ...options, document: doc, attrs,
        size: placeholder.getAttribute('data-size') ?? options.size ?? 24,
        label: placeholder.getAttribute('aria-label') ?? options.label,
      });
      placeholder.replaceWith(element);
      count++;
    }
    return count;
  };
  return Object.freeze({ get, names, createIcon, create });
}
