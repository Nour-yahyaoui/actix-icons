#!/usr/bin/env python3
"""One-time/reviewed upstream import. Normal builds never fetch upstream.

Usage: python3 scripts/import-upstream.py --lucide PATH --feather PATH
Paths are extracted lucide 1.82.0 repository and feather-icons 4.29.2 npm package.
See docs/ARCHITECTURE.md for pinned downloads and review requirements.
"""
import argparse
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = {
    'arrows': 'Arrows & navigation', 'actions': 'Actions & interactions',
    'interface': 'Interface & layout', 'files': 'Files & folders',
    'development': 'Development & programming', 'devices': 'Devices & hardware',
    'communication': 'Communication', 'social': 'Social media',
    'finance': 'Business & finance', 'shopping': 'E-commerce & shopping',
    'education': 'Education', 'science': 'Science & mathematics',
    'transportation': 'Transportation', 'buildings': 'Buildings & locations',
    'nature': 'Weather & nature', 'media': 'Media & entertainment',
    'security': 'Security & privacy', 'users': 'Users & profiles',
    'system': 'System & settings', 'notifications': 'Notifications',
    'gaming': 'Gaming', 'ai': 'AI & machine learning',
    'databases': 'Databases & infrastructure', 'networking': 'Networking & cloud',
    'shapes': 'Shapes & symbols',
}
CATEGORY_MAP = {
    'accessibility': 'users', 'account': 'users', 'ai': 'ai', 'animals': 'nature',
    'arrows': 'arrows', 'buildings': 'buildings', 'charts': 'finance',
    'communication': 'communication', 'connectivity': 'networking',
    'cursors': 'actions', 'design': 'interface', 'development': 'development',
    'devices': 'devices', 'education': 'education', 'emoji': 'users',
    'files': 'files', 'finance': 'finance', 'food-beverage': 'nature',
    'gaming': 'gaming', 'home': 'buildings', 'layout': 'interface',
    'letters-digits': 'shapes', 'logistics': 'transportation', 'mail': 'communication',
    'math': 'science', 'medical': 'science', 'multimedia': 'media', 'nature': 'nature',
    'navigation': 'arrows', 'notifications': 'notifications', 'people': 'users',
    'photography': 'media', 'science': 'science', 'security': 'security',
    'shapes': 'shapes', 'shopping': 'shopping', 'social': 'social', 'sports': 'gaming',
    'sustainability': 'nature', 'text': 'interface', 'time': 'system', 'tools': 'system',
    'transportation': 'transportation', 'travel': 'transportation', 'weather': 'nature',
}


def compact(raw, filled=False):
    root = ET.fromstring(raw)
    root.attrib.pop('class', None)
    if filled:
        root.set('fill', 'currentColor')
    def element(node):
        tag = node.tag.split('}')[-1]
        attrs = ''.join(f' {key}="{value}"' for key, value in node.attrib.items())
        children = ''.join(element(child) for child in node)
        return f'<{tag}{attrs}>{children}</{tag}>' if children else f'<{tag}{attrs}/>'
    root.set('xmlns', 'http://www.w3.org/2000/svg')
    return element(root) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lucide', required=True, type=Path)
    parser.add_argument('--feather', required=True, type=Path)
    args = parser.parse_args()
    # Verify the exact source license, not merely the npm SPDX field.
    for source, license_path in [('lucide', args.lucide / 'LICENSE'), ('feather', args.feather / 'LICENSE')]:
        if license_path.read_bytes() != (ROOT / 'licenses' / f'{source.upper()}.txt').read_bytes():
            raise ValueError(f'{source}: license differs from reviewed notice')
    icons = {}
    def metadata(name, stack=()):
        if name in stack:
            raise ValueError(f'Cyclic upstream metadata: {name}')
        data = json.loads((args.lucide / 'icons' / f'{name}.json').read_text())
        for field in ['tags', 'categories']:
            values = []
            for item in data.get(field, []):
                if item.startswith('$extends:'):
                    values.extend(metadata(item.split(':', 1)[1], (*stack, name))[field])
                else:
                    values.append(item)
            data[field] = list(dict.fromkeys(values))
        return data
    for path in sorted((args.lucide / 'icons').glob('*.svg')):
        data = metadata(path.stem)
        categories = list(dict.fromkeys(CATEGORY_MAP[c] for c in data['categories']))
        if not categories:
            categories = ['shapes']
        if path.stem.startswith(('database', 'server', 'container', 'hard-drive')):
            categories.insert(0, 'databases')
        elif path.stem.startswith(('settings', 'cog', 'wrench', 'sliders', 'power')):
            categories.insert(0, 'system')
        elif path.stem.startswith(('check', 'copy', 'clipboard', 'delete', 'trash', 'undo', 'redo', 'save', 'refresh', 'rotate', 'plus', 'minus', 'x', 'download', 'upload', 'scan', 'pencil', 'eraser')):
            categories.insert(0, 'actions')
        icons[path.stem] = (path, data['tags'], list(dict.fromkeys(categories)), 'lucide', False)
    for name in ['github', 'gitlab', 'twitter', 'facebook', 'instagram', 'linkedin', 'twitch', 'youtube', 'dribbble', 'slack', 'codepen', 'codesandbox', 'figma']:
        if name not in icons:
            icons[name] = (args.feather / 'dist' / 'icons' / f'{name}.svg', [name, 'brand', 'social', 'logo'], ['social'], 'feather', False)
    for name in ['heart', 'star', 'bookmark', 'circle', 'square', 'triangle', 'diamond', 'shield']:
        path, tags, cats, source, _ = icons[name]
        icons[f'{name}-filled'] = (path, [*tags, 'filled', 'solid'], cats, source, True)
    records = []
    aliases = {'home': 'house'}
    by_svg = {}
    for name, (path, tags, categories, source, filled) in sorted(icons.items()):
        svg = compact(path.read_text(), filled)
        if svg in by_svg:
            aliases[name] = by_svg[svg]
            continue
        by_svg[svg] = name
        target = Path('icons') / categories[0] / f'{name}.svg'
        (ROOT / target).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / target).write_text(svg)
        records.append({'name': name, 'file': target.as_posix(), 'categories': categories,
                        'tags': tags, 'style': 'filled' if filled else 'outline',
                        'source': source, 'upstreamName': path.stem,
                        'upstreamSha256': hashlib.sha256(path.read_bytes()).hexdigest()})
    sources = {
        'lucide': {'version': '1.82.0', 'revision': '9cb3934c3628dfe3fbb34bc4c12209b2cee3a49f',
                   'url': 'https://github.com/lucide-icons/lucide/tree/1.82.0',
                   'license': 'ISC AND MIT', 'notice': 'licenses/LUCIDE.txt'},
        'feather': {'version': '4.29.2', 'url': 'https://github.com/feathericons/feather/tree/v4.29.2',
                    'license': 'MIT', 'notice': 'licenses/FEATHER.txt'},
    }
    for source in sources.values():
        source['noticeSha256'] = hashlib.sha256((ROOT / source['notice']).read_bytes()).hexdigest()
    data = {'schemaVersion': 1, 'sources': sources, 'categories': CATEGORIES,
            'aliases': aliases, 'icons': records}
    (ROOT / 'metadata' / 'collection.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')
    print(f'Imported {len(records)} distinct icons and {len(aliases)} non-counted aliases.')


if __name__ == '__main__':
    main()
