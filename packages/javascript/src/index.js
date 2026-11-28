import { registry } from './registry.js';
import { createLibrary } from './core.js';

const library = createLibrary(registry);
export const { get, create, createIcon, names } = library;
export { createIconFromSvg, createLibrary } from './core.js';
export default library;
