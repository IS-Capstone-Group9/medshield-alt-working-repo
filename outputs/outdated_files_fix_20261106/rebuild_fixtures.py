"""Adds named test inputs to the retained fixture package, using its documented format.

Refuses to write unless it first reproduces the current archive byte for byte from
the current 67 members, which proves this builder matches the existing format.
Run from the repository root:
    python -X utf8 outputs/outdated_files_fix_20261106/rebuild_fixtures.py
"""
import gzip
import hashlib
import io
import json
import tarfile
from pathlib import Path

ROOT = Path.cwd()
PACKAGE = ROOT / 'tests/fixtures/retained'
ADD = [
    'outputs/databricks_assessment_20261026/original-serving-reconciliation-user-output.json',
    'outputs/original_layers_20261026/cell_layout_before/01_original_sales_bronze_20261026.py',
    'outputs/original_layers_20261026/cell_layout_before/02_original_sales_silver_20261026.py',
    'outputs/original_layers_20261026/cell_layout_before/03_original_sales_gold_20261026.py',
    'outputs/original_layers_20261026/gold-user-output.json',
    'outputs/truth_correction_20261025/adjusted_archive/medshield_data_2025.csv',
]


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def build(files, fmt, level):
    tar_buffer = io.BytesIO()
    with tarfile.open(fileobj=tar_buffer, mode='w', format=fmt) as bundle:
        for name in sorted(files):
            info = tarfile.TarInfo(name)
            info.size = len(files[name])
            info.mode = 0o644
            info.mtime = 0
            info.uid = info.gid = 0
            info.uname = info.gname = ''
            info.type = tarfile.REGTYPE
            bundle.addfile(info, io.BytesIO(files[name]))
    out = io.BytesIO()
    with gzip.GzipFile(filename='', mode='wb', fileobj=out, compresslevel=level, mtime=0) as stream:
        stream.write(tar_buffer.getvalue())
    return out.getvalue()


manifest = json.loads((PACKAGE / 'manifest.json').read_bytes())
archive = (PACKAGE / 'fixtures.tar.gz').read_bytes()
assert sha(archive) == manifest['archive_sha256'], 'current archive does not match its manifest'
files = {}
with tarfile.open(fileobj=io.BytesIO(gzip.decompress(archive)), mode='r:') as bundle:
    for member in bundle.getmembers():
        files[member.name] = bundle.extractfile(member).read()
assert len(files) == len(manifest['files']) == 67

match = None
for fmt in (tarfile.USTAR_FORMAT, tarfile.GNU_FORMAT, tarfile.PAX_FORMAT):
    for level in range(9, 0, -1):
        if build(files, fmt, level) == archive:
            match = (fmt, level)
            break
    if match:
        break
assert match, 'builder could not reproduce the current archive; refusing to write'
print('reproduced current archive exactly with format', match[0], 'level', match[1])

for name in ADD:
    assert name not in files, name
    raw = (ROOT / name).read_bytes()
    files[name] = raw
new_archive = build(files, *match)
entries = sorted(manifest['files'] + [dict(path=n, bytes=len(files[n]), sha256=sha(files[n])) for n in ADD], key=lambda e: e['path'])
new_manifest = dict(manifest, archive_sha256=sha(new_archive), uncompressed_bytes=sum(e['bytes'] for e in entries), files=entries)
old_text = (PACKAGE / 'manifest.json').read_text(encoding='utf-8')
indent = 2 if '\n  "' in old_text.replace('\r\n', '\n') else 1
(PACKAGE / 'fixtures.tar.gz').write_bytes(new_archive)
(PACKAGE / 'manifest.json').write_text(json.dumps(new_manifest, indent=indent, ensure_ascii=False) + ('\n' if old_text.endswith('\n') else ''), encoding='utf-8', newline='\n')
print('members', len(entries), 'archive bytes', len(new_archive), 'sha', sha(new_archive), 'uncompressed', new_manifest['uncompressed_bytes'])
