"""Independent verification script for Phase 3 pre-registered sales-link test.

Checks:
1. registration.json SHA-256 matches results.json and EXPECTED_REG_SHA256 in run.py.
2. run.py SHA-256 matches results.json.
3. Input file SHA-256 hashes (catalog v2, DOH cases) match results.json.
4. Gold control total equals PHP 638,015,351.53.
5. Holm step-down adjustment, minimum-sample gate, both-halves gate, overall verdict,
   and prewritten result paragraph selection all reconcile exactly.

Run from repo root:
  python -X utf8 outputs/disease_weather_program_20261201/sales_link_test/verify.py
"""
from __future__ import annotations

from pathlib import Path
import hashlib
import json
import re
import sys

ROOT = Path.cwd()
OUT = ROOT / 'outputs/disease_weather_program_20261201/sales_link_test'


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def holm_independent(pvals: list[float | None], m: int) -> list[float | None]:
    valid = [(i, p) for i, p in enumerate(pvals) if p is not None]
    valid.sort(key=lambda pair: pair[1])
    out: list[float | None] = [None] * len(pvals)
    prev = 0.0
    for rank, (idx, p) in enumerate(valid):
        val = min(1.0, max(prev, (m - rank) * p))
        prev = val
        out[idx] = round(val, 4)
    return out


def main() -> None:
    reg_path = OUT / 'registration.json'
    run_path = OUT / 'run.py'
    res_path = OUT / 'results.json'

    reg = json.loads(reg_path.read_text(encoding='utf-8'))
    res = json.loads(res_path.read_text(encoding='utf-8'))
    run_src = run_path.read_text(encoding='utf-8')

    # 1. Hashes
    reg_sha = sha256_file(reg_path)
    run_sha = sha256_file(run_path)
    assert res['registration_sha256'] == reg_sha, 'registration_sha256 mismatch'
    assert res['run_py_sha256'] == run_sha, 'run_py_sha256 mismatch'
    m = re.search(r"EXPECTED_REG_SHA256\s*=\s*'([0-9a-f]{64})'", run_src)
    assert m and m.group(1) == reg_sha, 'run.py EXPECTED_REG_SHA256 mismatch'

    # 2. Input hashes & Gold total
    cat_sha = sha256_file(ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv')
    doh_sha = sha256_file(ROOT / reg['disease_series']['source_path'])
    assert res['inputs']['catalog_v2_sha256'] == cat_sha, 'catalog_v2_sha256 mismatch'
    assert res['inputs']['doh_cases_sha256'] == doh_sha, 'doh_cases_sha256 mismatch'
    assert float(res['inputs']['gold_control_total_php']) == 638015351.53, 'Gold total mismatch'

    # 3. Structural & statistical rule reconciliation
    tests = res['tests']
    assert len(tests) == reg['holm_family_size'] == 6, 'Expected 6 tests'
    min_pairs = reg['minimum_sample_rule']['min_paired_months']
    min_pos = reg['minimum_sample_rule']['min_positive_sales_months']
    expected_holm = holm_independent([t['perm_p_one_sided'] for t in tests], 6)

    recomputed_passes = 0
    for t, eh in zip(tests, expected_holm):
        expected_testable = (t['n_paired_months'] >= min_pairs) and (t['n_positive_sales_months'] >= min_pos)
        assert t['testable'] == expected_testable, f"testable flag mismatch on {t['pair_id']} lag {t['lag_months']}"
        assert t['holm_p'] == eh, f"holm_p mismatch on {t['pair_id']} lag {t['lag_months']}: {t['holm_p']} != {eh}"
        both_pos = (
            t['rho_first_half_2018_2021'] is not None
            and t['rho_second_half_2022_2026'] is not None
            and t['rho_first_half_2018_2021'] > 0
            and t['rho_second_half_2022_2026'] > 0
        )
        assert t['both_halves_positive'] == both_pos, 'both_halves_positive mismatch'
        if not expected_testable:
            assert t['status'] == 'INSUFFICIENT_SAMPLE'
        else:
            is_pass = (t['within_year_rho'] > 0) and (eh is not None and eh < 0.05) and both_pos
            assert t['status'] == ('PASS' if is_pass else 'FAIL')
            if is_pass:
                recomputed_passes += 1

    assert res['passed_count'] == recomputed_passes, 'passed_count mismatch'
    expected_verdict = 'PASS' if recomputed_passes > 0 else 'FAIL'
    assert res['overall_verdict'] == expected_verdict, 'overall_verdict mismatch'
    expected_para = reg['prewritten_result_paragraphs']['pass' if expected_verdict == 'PASS' else 'fail']
    assert res['selected_result_paragraph'] == expected_para, 'selected_result_paragraph mismatch'

    print(f'VERIFY OK: {len(tests)} tests, verdict={expected_verdict} ({recomputed_passes}/6), hashes & rules verified.')


if __name__ == '__main__':
    try:
        main()
    except AssertionError as exc:
        sys.exit(f'VERIFY FAILED: {exc}')
