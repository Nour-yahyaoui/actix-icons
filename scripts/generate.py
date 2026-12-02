#!/usr/bin/env python3
"""Validate canonical SVGs and deterministically generate every distribution.

No network, third-party Python modules, timestamps, or Rust toolchain required.
--check compares every managed output without modifying any file.
"""
import argparse
import hashlib
import json
import math
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAME = re.compile(r'^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$')
NUMBER = r'[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?'
TOKEN = re.compile(rf'[a-zA-Z]|{NUMBER}')
ROOT_ATTRS = {'width': '24', 'height': '24', 'viewBox': '0 0 24 24',
              'stroke': 'currentColor', 'stroke-width': '2',
              'stroke-linecap': 'round', 'stroke-linejoin': 'round'}
SHAPE_ATTRS = {
    'path': {'d'}, 'circle': {'cx', 'cy', 'r'}, 'ellipse': {'cx', 'cy', 'rx', 'ry'},
    'rect': {'x', 'y', 'width', 'height', 'rx', 'ry'},
    'line': {'x1', 'y1', 'x2', 'y2'}, 'polyline': {'points'}, 'polygon': {'points'},
}
KEYWORDS = set('as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while abstract become box do final macro override priv typeof unsized virtual yield try gen'.split())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def rust_name(name):
    value = name.replace('-', '_')
    return value + '_icon' if value in KEYWORDS else value


def validate_path(data):
    # Arc flags are single characters: valid SVG can compact `0 0 -2` to `00-2`.
    # Ordinary number tokenizers misparse this, so scan arguments by command grammar.
    data = data.strip()
    require(data and data[0] in ('M', 'm'), 'path must start with moveto')
    arities = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'S': 4, 'Q': 4, 'T': 2, 'A': 7, 'Z': 0}
    i = 0
    def skip(index):
        while index < len(data) and data[index] in ' ,\t\r\n':
            index += 1
        return index
    while i < len(data):
        command = data[i].upper()
        require(command in arities, f'unknown path command {data[i]}')
        i = skip(i + 1)
        arity = arities[command]
        if arity == 0:
            require(i == len(data) or data[i].isalpha(), 'numbers after closepath')
            continue
        groups = 0
        while i < len(data) and not data[i].isalpha():
            for argument in range(arity):
                i = skip(i)
                if command == 'A' and argument in (3, 4):
                    require(i < len(data) and data[i] in '01', 'invalid arc flag')
                    value = data[i]
                    i += 1
                else:
                    number = re.match(NUMBER, data[i:])
                    require(number is not None, f'wrong number of {command} arguments')
                    value = number[0]
                    i += len(value)
                require(math.isfinite(float(value)), 'non-finite path number')
                if command == 'A' and argument in (0, 1):
                    require(float(value) >= 0, 'negative arc radii')
            groups += 1
            i = skip(i)
        require(groups > 0, f'missing {command} arguments')


def validate_svg(text, style='outline'):
    require('<!' not in text and '<?' not in text and '&' not in text, 'XML declarations, entities and comments are forbidden')
    node = ET.fromstring(text)
    ns = '{http://www.w3.org/2000/svg}'
    require(node.tag == ns + 'svg', 'root must be an SVG in the SVG namespace')
    require(set(node.attrib) == set(ROOT_ATTRS) | {'fill'}, 'unsupported/missing root attributes')
    for key, value in ROOT_ATTRS.items():
        require(node.get(key) == value, f'expected {key}="{value}"')
    require(node.get('fill') == ('currentColor' if style == 'filled' else 'none'), 'invalid fill for style')
    require(len(node) > 0 and not (node.text or '').strip(), 'empty SVG or unexpected text')
    for child in node:
        tag = child.tag.removeprefix(ns)
        require(child.tag == ns + tag and tag in SHAPE_ATTRS, 'unsupported SVG element')
        allowed = SHAPE_ATTRS[tag] | {'fill', 'fill-rule', 'clip-rule', 'opacity'}
        require(set(child.attrib) <= allowed and len(child) == 0, 'unsupported shape attributes or children')
        require(not (child.text or '').strip() and not (child.tail or '').strip(), 'unexpected SVG text')
        required = {'path': {'d'}, 'circle': {'r'}, 'ellipse': {'rx', 'ry'}, 'rect': {'width', 'height'},
                    'line': {'x1', 'y1', 'x2', 'y2'}, 'polyline': {'points'}, 'polygon': {'points'}}[tag]
        require(required <= set(child.attrib), f'missing {tag} geometry')
        for key, value in child.attrib.items():
            if key == 'd':
                validate_path(value)
            elif key == 'points':
                parts = re.split(r'[\s,]+', value.strip())
                require(len(parts) >= 4 and len(parts) % 2 == 0, 'invalid point pairs')
                require(all(re.fullmatch(NUMBER, v) and math.isfinite(float(v)) for v in parts), 'invalid points')
            elif key in ('fill',):
                require(value in ('none', 'currentColor'), 'unsupported paint')
            elif key in ('fill-rule', 'clip-rule'):
                require(value in ('nonzero', 'evenodd'), 'unsupported fill rule')
            else:
                require(re.fullmatch(NUMBER, value) and math.isfinite(float(value)), 'invalid geometry number')
                if key in ('r', 'rx', 'ry', 'width', 'height'):
                    require(float(value) >= 0, 'negative geometry size')
                if key == 'opacity':
                    require(0 <= float(value) <= 1, 'invalid opacity')
    return node


def load_collection(root=ROOT):
    data = json.loads((root / 'metadata/collection.json').read_text())
    require(data['schemaVersion'] == 1, 'unsupported metadata schema')
    require(data['sources'] and data['categories'], 'missing license/category metadata')
    for source in data['sources'].values():
        require(all(source.get(k) for k in ['url', 'version', 'license', 'notice', 'noticeSha256']), 'missing source license metadata')
        notice = root / source['notice']
        require(notice.resolve().is_relative_to(root.resolve()) and notice.is_file(), 'missing/unsafe license notice')
        require(hashlib.sha256(notice.read_bytes()).hexdigest() == source['noticeSha256'], 'license notice checksum changed')
    seen, functions, files, assets, geometry = set(), set(), set(), {}, {}
    for icon in data['icons']:
        name = icon['name']
        require(NAME.fullmatch(name) and name not in seen, f'duplicate or invalid name: {name}')
        require(rust_name(name) not in functions, f'Rust identifier collision: {name}')
        seen.add(name)
        functions.add(rust_name(name))
        require(icon.get('source') in data['sources'] and icon.get('upstreamName') and re.fullmatch('[a-f0-9]{64}', icon.get('upstreamSha256', '')), f'{name}: missing source/license provenance')
        require(icon.get('categories') and all(c in data['categories'] for c in icon['categories']), f'{name}: invalid categories')
        require(isinstance(icon.get('tags'), list) and all(isinstance(t, str) and t for t in icon['tags']), f'{name}: invalid tags')
        require(icon.get('style') in ('outline', 'filled'), f'{name}: invalid style')
        expected = f"icons/{icon['categories'][0]}/{name}.svg"
        require(icon['file'] == expected and icon['file'] not in files, f'{name}: unexpected file path')
        files.add(icon['file'])
        text = (root / icon['file']).read_text()
        try:
            validate_svg(text, icon['style'])
        except (ValueError, ET.ParseError) as error:
            raise ValueError(f'{name}: {error}') from error
        svg = text.strip()
        require(svg not in geometry, f'{name}: duplicate SVG artwork of {geometry.get(svg)}; use an alias instead')
        geometry[svg] = name
        assets[name] = svg
    actual = {p.relative_to(root).as_posix() for p in (root / 'icons').rglob('*.svg')}
    require(files == actual, f'SVG/metadata mismatch: {sorted(files ^ actual)[:12]}')
    for alias, target in data['aliases'].items():
        require(NAME.fullmatch(alias) and alias not in seen and target in seen, f'invalid alias: {alias}')
        require(rust_name(alias) not in functions, f'alias Rust collision: {alias}')
        functions.add(rust_name(alias))
    require(len(assets) >= 1000, 'collection unexpectedly below 1000 distinct icons')
    data['icons'].sort(key=lambda x: x['name'])
    return data, assets


def outputs(data, assets):
    out = {}
    def emit(path, content):
        out[path] = content if isinstance(content, bytes) else content.encode()
    def js(value):
        return json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    notice = '# Third-party notices\n\nActix Icons packages Lucide, Feather and Tabler artwork, with normalized SVG markup.\nLucide includes Feather-derived artwork under MIT; other Lucide artwork is ISC.\nFilled variants are Actix modifications of the credited upstream shapes.\nBrand marks are trademarks of their owners; licenses do not grant trademark rights.\n\n'
    for name, source in data['sources'].items():
        notice += f"## {name.title()} {source['version']}\n\n{source['url']}\n\n" + (ROOT / source['notice']).read_text() + '\n'
    notice = notice.rstrip() + '\n'
    emit('THIRD_PARTY_NOTICES.md', notice)
    for base in ['packages/javascript', 'crates/actix-icons']:
        emit(f'{base}/LICENSE', (ROOT / 'LICENSE').read_bytes())
        emit(f'{base}/THIRD_PARTY_NOTICES.md', notice)
        emit(f'{base}/README.md', (ROOT / f'docs/{"JAVASCRIPT" if "packages" in base else "RUST"}.md').read_bytes())
        for source in data['sources'].values():
            emit(f'{base}/{source["notice"]}', (ROOT / source['notice']).read_bytes())
    catalog = {'version': json.loads((ROOT / 'package.json').read_text())['version'], 'count': len(assets), 'categories': data['categories'],
               'aliases': data['aliases'], 'sources': data['sources'],
               'icons': [{**i, 'sourceFile': i['file'], 'file': f'icons/{i["name"]}.svg', 'rustName': rust_name(i['name'])} for i in data['icons']]}
    catalog_text = js(catalog) + '\n'
    emit('metadata/index.json', catalog_text)
    emit('packages/javascript/catalog.json', catalog_text)
    emit('website/assets/catalog.json', catalog_text)
    all_assets = {**assets, **{alias: assets[name] for alias, name in data['aliases'].items()}}
    emit('packages/javascript/src/registry.js', '// Generated. Edit canonical icons, not this file.\nexport const registry = ' + js(all_assets) + ';\n')
    names = ' | '.join(js(n) for n in sorted(all_assets))
    emit('packages/javascript/dist/names.d.ts', f'/** Canonical names and supported aliases. Generated from SVG sources. */\nexport type IconName = {names};\n')
    for name, svg in all_assets.items():
        emit(f'packages/javascript/icons/{name}.svg', svg + '\n')
        # One SVG string per module: tree-shakable, no registry dependency.
        emit(f'packages/javascript/dist/icons/{name}.js', f'// Generated; artwork licenses: ../../THIRD_PARTY_NOTICES.md\nexport default {js(svg)};\n')
    for name, svg in assets.items():
        emit(f'crates/actix-icons/icons/{name}.svg', svg + '\n')
    rust = ['// @generated by scripts/generate.py. Do not edit.', 'use crate::Icon;', '',
            '/// All distinct icons, sorted by canonical name. Aliases are not counted.', 'pub const ALL: &[Icon] = &[']
    for icon in data['icons']:
        name = icon['name']
        cats = ', '.join(js(c) for c in icon['categories'])
        rust += [f'    Icon {{ name: "{name}", svg: include_str!("../icons/{name}.svg"), categories: &[{cats}], style: "{icon["style"]}" }},']
    rust += ['];', '', '/// Sorted canonical icon names.', 'pub const NAMES: &[&str] = &[']
    rust += [f'    "{i["name"]}",' for i in data['icons']]
    rust += ['];', '', '/// Individual, compile-time icon accessors. Kebab-case becomes snake_case.', '/// Rust keywords get an `_icon` suffix (for example `box_icon`).', '#[rustfmt::skip]', 'pub mod icons {']
    indices = {i['name']: n for n, i in enumerate(data['icons'])}
    for name, n in {**indices, **{alias: indices[target] for alias, target in data['aliases'].items()}}.items():
        rust += [f'    /// The `{name}` icon.', '    #[inline]', f'    pub const fn {rust_name(name)}() -> crate::Icon {{ super::ALL[{n}] }}']
    rust += ['}', '', 'pub(crate) fn resolve_alias(name: &str) -> &str {', '    match name {']
    rust += [f'        "{alias}" => "{target}",' for alias, target in data['aliases'].items()]
    rust += ['        _ => name,', '    }', '}', '']
    # Skip only the generated module; handwritten Rust remains formatted normally.
    emit('crates/actix-icons/src/generated.rs', '\n'.join(rust))
    accessors = ['// @generated. Exercise every exported accessor.', '#[test]', '#[rustfmt::skip]', 'fn all_accessors_resolve_to_the_registry() {', "    type Accessor = (&'static str, fn() -> actix_icons::Icon);", '    let accessors: &[Accessor] = &[']
    for name in all_assets:
        accessors.append(f'        ("{name}", actix_icons::icons::{rust_name(name)}),')
    accessors += ['    ];', '    for (name, accessor) in accessors {', '        assert_eq!(actix_icons::get(name), Some(accessor()));', '    }', '}', '']
    emit('crates/actix-icons/tests/accessors.rs', '\n'.join(accessors))
    return out


def synchronize(out, check=False):
    stale = []
    managed = ['packages/javascript/icons', 'packages/javascript/dist/icons', 'crates/actix-icons/icons']
    for directory in managed:
        for path in (ROOT / directory).glob('*'):
            if path.is_file() and path.relative_to(ROOT).as_posix() not in out:
                stale.append(path)
    changed = [name for name, content in out.items() if not (ROOT / name).exists() or (ROOT / name).read_bytes() != content]
    if check:
        require(not changed and not stale, f'Generated outputs differ; run npm run generate. First files: {(changed + [str(p) for p in stale])[:10]}')
        return
    for path in stale:
        path.unlink()
    for name in changed:
        target = ROOT / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(out[name])
    print(f'Generated {len(out)} outputs ({len(changed)} changed; {len(stale)} stale removed).')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data, assets = load_collection()
    synchronize(outputs(data, assets), args.check)
    print(f'Validated {len(assets)} distinct SVGs, {len(data["aliases"])} alias, {len(data["categories"])} categories and all license notices.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError, ET.ParseError) as error:
        print(f'Validation failed: {error}', file=sys.stderr)
        sys.exit(1)
