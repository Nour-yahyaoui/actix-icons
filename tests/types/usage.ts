import library, { get, create, createIcon, names, type IconName } from 'actix-icons';
import { createIconFromSvg, createLibrary } from 'actix-icons/core';
import home from 'actix-icons/icon/home';

const name: IconName = 'home';
const canonical: IconName = 'brain-circuit';
const svg: string | undefined = get(name);
const element: SVGSVGElement | undefined = createIcon(canonical, { size: '1em', attrs: { 'aria-hidden': true } });
const replacements: number = create({ root: document.body, className: 'icon' });
const list: readonly IconName[] = names;
createIconFromSvg(home, { label: 'Home' });
createLibrary({ custom: home }).create({ root: document });
library.get('settings');
// @ts-expect-error: invalid icon name in generated union
const invalid: IconName = 'this-is-not-an-icon';
// @ts-expect-error: size must be a number or CSS string
createIcon('home', { size: false });
void [svg, element, replacements, list, invalid];
