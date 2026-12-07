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

// Added names and generic chart alias must ship in public types and individual exports.
import chart from 'actix-icons/icon/chart';
import sankey from 'actix-icons/icon/chart-sankey';
import hand from 'actix-icons/icon/hand';
const addedNames: IconName[] = ['chart', 'hand', 'clock', 'hand-click', 'chart-sankey', 'ai-agent', 'building-mosque'];
void [chart, sankey, hand, addedNames];

// One representative from each of the 14 categories in the 350-icon request batch.
import accessPoint from 'actix-icons/icon/access-point';
import addressBook from 'actix-icons/icon/address-book';
import artboard from 'actix-icons/icon/artboard';
import polaroid from 'actix-icons/icon/polaroid';
const missingBatchNames: readonly IconName[] = [
  'abc', 'access-point', 'adjustments-alt', 'address-book', 'campfire',
  'camera-ai', 'book-clone', 'arrow-autofit-content', 'artboard',
  'circle-heart', 'polaroid', 'database-edit', 'currency-dinar', 'mood-happy',
];
void [accessPoint, addressBook, artboard, polaroid, missingBatchNames];
