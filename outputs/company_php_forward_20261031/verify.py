"""Independent formula and preservation checks; not real forecast performance."""
import hashlib
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'services'))
from analytics_service import company_php_forward as forward

directory = Path(__file__).parent
startup = json.loads((directory / 'startup.json').read_bytes())
checks = 0
for name, expected in startup['hashes'].items():
    assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected, name
    checks += 1
design = json.loads((directory / 'protocol.json').read_bytes())
forward.validate_design(design)
checks += 1
series = {forward.month('2023-11') + i: float(i + 1) for i in range(36)}
rows = forward.predictions(series, '2026-11')
for row in rows:
    # Direct hand formulas for the strictly linear fixture, independent of helpers.
    lead = row['calendar_lead'] + 1
    expected = {'last_value': 36, 'seasonal_naive': 24 + lead,
                'mean_3': (34 + 35 + 36) / 3,
                'mean_6': sum(range(31, 37)) / 6,
                'bias_w12': 36 + lead, 'bias_w24': 36 + lead}[row['method']]
    assert math.isclose(row['prediction'], expected, abs_tol=1e-12)
    checks += 1
pairs = [(-10., -5.), (10., 5.), (0., 3.)]
actual = forward.metrics(pairs)
errors = [5., -5., 3.]
expected = dict(n=3, mae=13 / 3, rmse=math.sqrt(59 / 3), bias=1.,
                wape=65., normalized_bias=15.)
for name, value in expected.items():
    assert math.isclose(actual[name], value, abs_tol=1e-12)
    checks += 1
for name in ['services/analytics_service/company_php_forward.py',
             'services/tests/test_company_php_forward.py']:
    assert all(line == line.rstrip() for line in (ROOT / name).read_text().splitlines())
    checks += 1
result = dict(checks=checks, preserved_files=len(startup['hashes']),
              real_issue_created=False, real_accuracy_measured=False, status='PASS')
(directory / 'verification.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(json.dumps(result))
