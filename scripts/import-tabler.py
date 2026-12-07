#!/usr/bin/env python3
"""Import the reviewed Tabler 3.55.0 selection from an extracted npm package.

Download @tabler/icons@3.55.0, verify its registry integrity, and extract outside
tracked source. Usage: python3 scripts/import-tabler.py --package PATH
For the additional 350-icon batch, pass
--manifest metadata/imports/missing-350-tabler-3.55.0.json.
Normal builds never download or re-import upstream artwork.
"""
import argparse
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from generate import ROOT, ROOT_ATTRS, validate_svg


def normalize(raw):
    upstream = ET.fromstring(raw)
    # Only remove the invisible viewport helper. Never rewrite visible geometry.
    children = []
    for child in upstream:
        if child.attrib == {'stroke': 'none', 'd': 'M0 0h24v24H0z', 'fill': 'none'}:
            continue
        tag = child.tag.split('}')[-1]
        attrs = ''.join(f' {key}="{value}"' for key, value in child.attrib.items())
        if len(child) or (child.text or '').strip():
            raise ValueError('Unexpected nested upstream SVG content')
        children.append(f'<{tag}{attrs}/>')
    attrs = {'xmlns': 'http://www.w3.org/2000/svg', **ROOT_ATTRS, 'fill': 'none'}
    svg = '<svg' + ''.join(f' {k}="{v}"' for k, v in attrs.items()) + '>' + ''.join(children) + '</svg>\n'
    validate_svg(svg)
    return svg


def signature(svg):
    node = ET.fromstring(svg)
    # Ignore attribute/element ordering and whitespace when screening duplicates.
    return tuple(sorted((child.tag.split('}')[-1], tuple(sorted(
        (k, ' '.join(v.split())) for k, v in child.attrib.items()))) for child in node))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--package', type=Path, required=True)
    parser.add_argument('--manifest', type=Path, default=ROOT / 'metadata/imports/tabler-3.55.0.json',
                        help='Reviewed selection manifest (defaults to the original 414 additions)')
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    package = json.loads((args.package / 'package.json').read_text())
    if package['name'] != manifest['package'] or package['version'] != manifest['version']:
        raise ValueError('Wrong upstream package/version')
    license_bytes = (args.package / 'LICENSE').read_bytes()
    if hashlib.sha256(license_bytes).hexdigest() != manifest['noticeSha256']:
        raise ValueError('Upstream license differs from reviewed notice')
    data = json.loads((ROOT / 'metadata/collection.json').read_text())
    metadata = json.loads((args.package / 'icons.json').read_text())
    by_name = {icon['name']: icon for icon in data['icons']}
    geometry = {signature((ROOT / icon['file']).read_text()): icon['name'] for icon in data['icons']}
    pending = []
    for selection in manifest['icons']:
        name, category = selection['name'], selection['category']
        path = args.package / 'icons/outline' / f'{name}.svg'
        raw = path.read_bytes()
        digest = hashlib.sha256(raw).hexdigest()
        if digest != selection['upstreamSha256']:
            raise ValueError(f'Upstream bytes changed: {name}')
        svg = normalize(raw)
        shape = signature(svg)
        if name in by_name:
            if by_name[name]['source'] != 'tabler' or (ROOT / by_name[name]['file']).read_text() != svg:
                raise ValueError(f'Existing icon collision: {name}')
            continue
        if name in data['aliases'] or shape in geometry:
            raise ValueError(f'Duplicate name/artwork: {name}; use an alias instead')
        geometry[shape] = name
        target = f'icons/{category}/{name}.svg'
        pending.append((target, svg))
        data['icons'].append({'name': name, 'file': target, 'categories': [category],
            'tags': list(dict.fromkeys(str(tag).strip() for tag in
                [*name.split('-'), *metadata[name]['tags']] if str(tag).strip())),
            'style': 'outline', 'source': 'tabler', 'upstreamName': name,
            'upstreamSha256': digest})
    # All input checks pass before updating any canonical files.
    for target, svg in pending:
        (ROOT / target).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / target).write_text(svg)
    (ROOT / 'licenses/TABLER.txt').write_bytes(license_bytes)
    data['sources']['tabler'] = {'version': manifest['version'],
        'url': 'https://github.com/tabler/tabler-icons/tree/v3.55.0',
        'license': 'MIT', 'notice': 'licenses/TABLER.txt',
        'noticeSha256': manifest['noticeSha256'], 'integrity': manifest['integrity']}
    data['aliases']['chart'] = 'chart-column'
    data['icons'].sort(key=lambda icon: icon['name'])
    (ROOT / 'metadata/collection.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')
    print(f'Imported {len(pending)} distinct Tabler icons; {len(data["icons"])} total, plus {len(data["aliases"])} aliases.')


if __name__ == '__main__':
    main()
