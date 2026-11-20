"""Repoints Obsidian memory links from the old medshield1 checkout to this repository.

PROJECT_MEMORY.md directs updating local source links when the repository moves.
A link changes only when its target exists here. Links whose target exists only in
the old checkout are left alone, so they keep working. Markdown notes only: JSON
receipts stay as recorded. Takes a backup first, and proves the change is reversible.

Run from the repository root:
    python -X utf8 outputs/outdated_files_fix_20261106/migrate_memory_links.py
"""
import collections
import json
import os
import re
import zipfile
from pathlib import Path
from urllib.parse import unquote

ROOT = Path.cwd()
VAULT = Path(r'C:\Users\Adrian\Documents\Obsidian Vault\MedShield')
OLD_PREFIX = 'C:/Users/Adrian/projects/medshield1/medshield'
NEW_PREFIX = 'C:/Users/Adrian/projects/medshield-dss-migration-20261030'
OLD_ROOT = Path(r'C:\Users\Adrian\projects\medshield1\medshield')
BACKUP_DIR = VAULT / 'history' / 'link-migration-20261106'
TOKEN = re.compile(re.escape(OLD_PREFIX) + r'(?P<rest>(?:/[^\s\)\]"\'`<>]*)?)(?![\w-])')


def relative(rest):
    return unquote(re.sub(r'[#?].*$', '', rest)).strip('/').rstrip('.,;:')


def rewrite(text, stats, kept):
    def replace(match):
        rel = relative(match.group('rest'))
        if rel == '' or (ROOT / rel).exists():
            stats['rewritten'] += 1
            return NEW_PREFIX + match.group('rest')
        stats['kept_old_only' if (OLD_ROOT / rel).exists() else 'kept_missing_both'] += 1
        kept[rel] += 1
        return match.group(0)
    return TOKEN.sub(replace, text)


notes = [p for p in VAULT.rglob('*.md') if BACKUP_DIR not in p.parents]
plans = []
stats, kept = collections.Counter(), collections.Counter()
for path in notes:
    raw = path.read_bytes()
    text = raw.decode('utf-8')
    if OLD_PREFIX in text:
        new = rewrite(text, stats, kept)
        if new != text:
            plans.append((path, raw, new))
print('notes scanned', len(notes), 'to change', len(plans), dict(stats))

BACKUP_DIR.mkdir(parents=True, exist_ok=False)
with zipfile.ZipFile(BACKUP_DIR / 'notes-before-link-migration.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for path, raw, _ in plans:
        archive.writestr(path.relative_to(VAULT).as_posix(), raw)
with zipfile.ZipFile(BACKUP_DIR / 'notes-before-link-migration.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == len(plans)

changed = skipped = 0
for path, raw, new in plans:
    if path.read_bytes() != raw:  # a concurrent session edited this note since the scan
        skipped += 1
        print('SKIPPED, changed during run:', path.name)
        continue
    temp = path.with_suffix(path.suffix + '.linktmp')
    temp.write_bytes(new.encode('utf-8'))
    os.replace(temp, path)
    changed += 1

# Verification: every changed note reverses to its backup exactly, and every new link resolves.
reversed_ok = links_ok = links_bad = 0
with zipfile.ZipFile(BACKUP_DIR / 'notes-before-link-migration.zip') as archive:
    for path, raw, new in plans:
        current = path.read_bytes().decode('utf-8')
        if current != new:
            continue
        original = raw.decode('utf-8')
        assert archive.read(path.relative_to(VAULT).as_posix()) == raw
        rest = current
        for match in re.finditer(re.escape(NEW_PREFIX) + r'(?P<rest>(?:/[^\s\)\]"\'`<>]*)?)', original):
            rest = rest.replace(match.group(0), match.group(0).replace(NEW_PREFIX, '\0'))
        assert rest.replace(NEW_PREFIX, OLD_PREFIX).replace('\0', NEW_PREFIX) == original, path
        reversed_ok += 1
        for match in re.finditer(re.escape(NEW_PREFIX) + r'(?P<rest>(?:/[^\s\)\]"\'`<>]*)?)', current):
            rel = relative(match.group('rest'))
            if rel == '' or (ROOT / rel).exists():
                links_ok += 1
            else:
                links_bad += 1
remaining = collections.Counter()
for path in notes:
    remaining['notes_with_old_prefix'] += OLD_PREFIX in path.read_text(encoding='utf-8')
result = dict(notes_scanned=len(notes), notes_changed=changed, notes_skipped=skipped, links=dict(stats), reversible_notes=reversed_ok,
              new_links_resolving=links_ok, new_links_not_resolving=links_bad, notes_still_linking_old=remaining['notes_with_old_prefix'],
              distinct_old_only_targets=len(kept), sample_old_only=sorted(kept)[:12],
              backup=str(BACKUP_DIR / 'notes-before-link-migration.zip'))
(ROOT / 'outputs/outdated_files_fix_20261106/memory-link-migration.json').write_text(json.dumps(result, indent=1), encoding='utf-8')
print(json.dumps(result, indent=1))
