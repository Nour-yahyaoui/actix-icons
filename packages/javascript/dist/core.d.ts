export interface IconOptions {
  /** Positive number (px), or a CSS dimension such as '1.25em'. Default 24. */
  size?: number | string;
  /** Additional CSS classes; combined with placeholder classes. */
  className?: string;
  /** Accessible label. Without a label, icons default to aria-hidden. */
  label?: string;
  /** Escaped via textContent. Also supplies an accessible name when label is absent. */
  title?: string;
  strokeWidth?: number;
  /** Safe presentation attributes: class, id, role, tabindex, focusable, aria-* and data-*. */
  attrs?: Record<string, string | number | boolean | null | undefined>;
  /** Optional owner document, useful in iframes or server-side DOM implementations. */
  document?: Document;
}
export interface CreateOptions extends IconOptions {
  selector?: string;
  /** Descendants are searched; the root itself is not replaced. */
  root?: Document | Element | DocumentFragment;
}
export interface IconLibrary {
  readonly names: readonly string[];
  get(name: string): string | undefined;
  createIcon(name: string, options?: IconOptions): SVGSVGElement | undefined;
  /** Returns the number of replaced placeholders; unknown icons are left untouched. */
  create(options?: CreateOptions): number;
}
export declare function createIconFromSvg(svg: string, options?: IconOptions): SVGSVGElement;
export declare function createLibrary(registry: Readonly<Record<string, string>>): IconLibrary;
