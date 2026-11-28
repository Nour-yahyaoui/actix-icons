import type { CreateOptions, IconOptions, IconLibrary } from './core.js';
export type { CreateOptions, IconOptions, IconLibrary } from './core.js';
export type { IconName } from './names.js';
export { createIconFromSvg, createLibrary } from './core.js';
export declare const names: readonly import('./names.js').IconName[];
/** Returns raw, unmodified SVG markup. Safe to import without a DOM. */
export declare function get(name: string): string | undefined;
export declare function createIcon(name: string, options?: IconOptions): SVGSVGElement | undefined;
export declare function create(options?: CreateOptions): number;
declare const library: IconLibrary;
export default library;
