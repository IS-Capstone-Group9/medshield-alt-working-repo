"""Applies the .env.example, setup and fixture README text changes, preserving each file's line endings."""
from pathlib import Path

ROOT = Path.cwd()


def patch(path, reps):
    raw = (ROOT / path).read_bytes().decode('utf-8')
    nl = '\r\n' if '\r\n' in raw else '\n'
    for old, new in reps:
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        assert raw.count(old) == 1, (path, old[:50])
        raw = raw.replace(old, new)
    (ROOT / path).write_bytes(raw.encode('utf-8'))
    print('patched', path)


patch('.env.example', [
    ('DATABRICKS_DESCRIPTIVE_FACT_VERSION=20\n',
     'DATABRICKS_DESCRIPTIVE_FACT_VERSION=0\n# Stored research keeps its own original fact pin, independent of the descriptive source.\nDATABRICKS_RESEARCH_FACT_VERSION=20\n'),
    ('# Optional validated source selector; blank retains the existing legacy pins.\n# The verified original-source profile uses original_itemized_v1 (see docs/SETUP.md).\nDATABRICKS_DESCRIPTIVE_ADAPTER=\n',
     '# Selects the current original itemized Gold source (see docs/SETUP.md).\n# Blank falls back to the superseded legacy pins, so keep this set unless restoring them.\nDATABRICKS_DESCRIPTIVE_ADAPTER=original_itemized_v1\n'),
])
patch('docs/SETUP.md', [
    ('The ignored local gateway profile now selects\n`DATABRICKS_DESCRIPTIVE_ADAPTER=original_itemized_v1`.',
     'The ignored local gateway profile and `.env.example` select\n`DATABRICKS_DESCRIPTIVE_ADAPTER=original_itemized_v1`.'),
])
patch('tests/fixtures/retained/README.md', [
    ('`manifest.json` lists all 67 required files', '`manifest.json` lists all 73 required files'),
    ('(4.8 MB compressed)', '(5.0 MB compressed)'),
    ('These retain their recorded scope and do not establish new model acceptance.\n',
     'These retain their recorded scope and do not establish new model acceptance.\n\nThe 6 November update adds six exact inputs required by `databricks_updated_2` tests,\nnow run in CI: three pre-regeneration notebook layouts, two retained user-output\nrecords and the adjusted 2025 archive CSV. That CSV is byte-identical to the\n`outputs/2025_databricks_final` copy already in this package, so no new records\nare added. See the [change record](../../../outputs/outdated_files_fix_20261106/README.md).\n'),
])
