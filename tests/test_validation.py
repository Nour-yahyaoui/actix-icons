"""Adversarial SVG and metadata regression tests; no third-party dependencies."""
import copy
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('generate', ROOT / 'scripts/generate.py')
generate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(generate)


class SvgValidationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.svg = next((ROOT / 'icons').rglob('house.svg')).read_text()

    def test_accepts_canonical_and_compact_arc_flags(self):
        generate.validate_svg(self.svg)
        generate.validate_path('M2 2a2 2 0 002 2h9')
        generate.validate_path('M.1-.3C1e-3 2 3 4 5 6z')

    def test_rejects_unsafe_and_nonstandard_svg(self):
        mutations = [
            self.svg.replace('0 0 24 24', '0 0 16 16'),
            self.svg.replace('stroke-width="2"', 'stroke-width="1"'),
            self.svg.replace('currentColor', '#000'),
            self.svg.replace('<path', '<script', 1),
            self.svg.replace('<path', '<image', 1),
            self.svg.replace('<path', '<use href="evil"', 1),
            self.svg.replace('<svg ', '<svg onload="evil()" ', 1),
            self.svg.replace('width="24"', 'width="32"'),
            self.svg.replace('<path ', '<path style="color:red" ', 1),
            self.svg.replace('</svg>', '<foreignObject/></svg>'),
            self.svg.replace('</svg>', '<circle r="-1"/></svg>'),
            self.svg.replace('</svg>', '<rect width="2"/></svg>'),
            self.svg.replace('</svg>', '<path d="M1 1L2"/></svg>'),
            '<?xml version="1.0"?>' + self.svg,
            '<!DOCTYPE svg>' + self.svg,
            self.svg.replace('</svg>', '&evil;</svg>'),
            self.svg.replace('xmlns="http://www.w3.org/2000/svg"', ''),
            self.svg.replace('</svg>', 'text</svg>'),
            '<svg>',
        ]
        for svg in mutations:
            with self.subTest(svg=svg[:120]), self.assertRaises((ValueError, generate.ET.ParseError)):
                generate.validate_svg(svg)

    def test_path_grammar_rejects_invalid_geometry(self):
        for path in ['', 'L1 1', 'M1', 'M1 2L', 'M1 2R3 4', 'M1 2Z3', 'M1 2A-1 2 0 0 0 2 3', 'M1 2A1 2 0 2 0 2 3', 'M1 2L1e999 2']:
            with self.subTest(path=path), self.assertRaises(ValueError):
                generate.validate_path(path)

    def test_rust_keyword_mapping(self):
        self.assertEqual(generate.rust_name('box'), 'box_icon')
        self.assertEqual(generate.rust_name('arrow-up'), 'arrow_up')


class MetadataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.root = Path(cls.temp.name)
        for folder in ['icons', 'metadata', 'licenses']:
            shutil.copytree(ROOT / folder, cls.root / folder)
        cls.data = json.loads((cls.root / 'metadata/collection.json').read_text())

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def write(self, data):
        (self.root / 'metadata/collection.json').write_text(json.dumps(data))

    def test_collection_and_generated_registry(self):
        self.write(self.data)
        data, assets = generate.load_collection(self.root)
        self.assertEqual(len(assets), 2144)
        self.assertEqual(len(data['categories']), 25)
        self.assertTrue(all(any(cat in icon['categories'] for icon in data['icons']) for cat in data['categories']))

    def test_rejects_duplicate_names_license_gaps_and_bad_paths(self):
        changes = [
            lambda d: d['icons'].append(copy.deepcopy(d['icons'][0])),
            lambda d: d['icons'][0].update(name='Bad_Name'),
            lambda d: d['icons'][0].update(source='unknown'),
            lambda d: d['icons'][0].pop('upstreamSha256'),
            lambda d: d['icons'][0].update(file='../evil.svg'),
            lambda d: d['icons'][0].update(categories=['unknown']),
            lambda d: d['aliases'].update(home='not-real'),
            lambda d: d['sources']['lucide'].update(noticeSha256='0' * 64),
            lambda d: d['sources']['lucide'].pop('license'),
        ]
        for change in changes:
            data = copy.deepcopy(self.data)
            change(data)
            self.write(data)
            with self.assertRaises((ValueError, KeyError)):
                generate.load_collection(self.root)
        self.write(self.data)

    def test_rejects_duplicate_artwork_instead_of_inflating_the_count(self):
        data = copy.deepcopy(self.data)
        icon = copy.deepcopy(data['icons'][0])
        source = self.root / icon['file']
        icon['name'] = 'exact-duplicate'
        icon['file'] = f"icons/{icon['categories'][0]}/exact-duplicate.svg"
        duplicate = self.root / icon['file']
        duplicate.write_bytes(source.read_bytes())
        data['icons'].append(icon)
        self.write(data)
        try:
            with self.assertRaisesRegex(ValueError, 'duplicate SVG artwork'):
                generate.load_collection(self.root)
        finally:
            duplicate.unlink()
            self.write(self.data)

    def test_rejects_unindexed_and_missing_assets(self):
        self.write(self.data)
        extra = self.root / 'icons/actions/extra.svg'
        extra.write_text(next((ROOT / 'icons').rglob('house.svg')).read_text())
        with self.assertRaisesRegex(ValueError, 'mismatch'):
            generate.load_collection(self.root)
        extra.unlink()
        original = self.root / self.data['icons'][0]['file']
        contents = original.read_bytes()
        original.unlink()
        try:
            with self.assertRaises(FileNotFoundError):
                generate.load_collection(self.root)
        finally:
            original.write_bytes(contents)
