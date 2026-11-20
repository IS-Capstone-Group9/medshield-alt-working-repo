"""Bind completed production integration evidence to the current dirty source tree."""
from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
FINAL = OUT / 'final'
BOUND = set()
CHECKS = 0


def check(condition, message):
    global CHECKS
    if not condition:
        raise AssertionError(message)
    CHECKS += 1


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read(path):
    BOUND.add(path)
    return json.loads(path.read_bytes())


def text(path):
    BOUND.add(path)
    return path.read_text(encoding='utf-8-sig')


def artifact(name):
    paths = list((FINAL / 'core-browser').rglob(name))
    check(len(paths) == 1, 'Expected one ' + name)
    return read(paths[0])


def main():
    target = OUT / 'verification.json'
    check(not target.exists(), 'Use a fresh evidence folder for another execution')
    execution = read(FINAL / 'execution.json')
    check(execution['status'] == 'PASS_SCOPED_CURRENT_INTEGRATION', 'Final execution failed')
    check(all(r['exit_code'] == 0 for r in execution['runs']), 'Nonzero final command')
    before, after = (read(FINAL / f'source-{name}.json') for name in ('before', 'after'))
    check(before == after, 'Application/test source changed during final runtime checks')
    for name, checksum in after.items():
        check(digest(ROOT / name) == checksum, 'Source drift: ' + name)
    plan = read(FINAL / 'plan.json')
    build = OUT / 'repaired-build/frontend'
    frontend = {name: value for name, value in after.items() if name.startswith('frontend/')
                and not name.startswith('frontend/e2e/') and name != 'frontend/playwright.config.ts'}
    check(len(frontend) == plan['checked_frontend_sources'] == 150, 'Frontend snapshot scope differs')
    for name, checksum in frontend.items():
        check(digest(build / name.removeprefix('frontend/')) == checksum, 'Build source differs: ' + name)
    gateway_source = read(ROOT / 'outputs/gateway_concurrency_20261105/coalesced-source.json')
    check(len(gateway_source) == plan['checked_gateway_sources'] == 82, 'Gateway snapshot scope differs')
    for name, checksum in gateway_source.items():
        check(digest(ROOT / name) == checksum, 'Reused gateway source differs: ' + name)
    gateway_plan = read(ROOT / 'outputs/gateway_concurrency_20261105/coalesced-run-plan.json')
    gateway_build = ROOT / 'outputs/gateway_concurrency_20261105/coalesced-build/backend'
    for name, checksum in gateway_plan['builds']['current']['files'].items():
        check(digest(gateway_build / name) == checksum, 'Gateway executable differs: ' + name)
    check('Compiled successfully' in text(build / 'production-build.log'), 'No successful production compile')
    check((build / '.next/BUILD_ID').is_file(), 'Missing successful production build identity')
    check('added 363 packages' in text(build / 'dependency-install.log'), 'Clean offline install missing')
    for directory in (build / '.next/static', build / '.next/standalone/.next/server'):
        BOUND.update(p for p in directory.rglob('*') if p.is_file())
    BOUND.update((build / '.next/BUILD_ID', build / '.next/standalone/server.js'))
    for name, count in [('browser-core', 6), ('browser', 34)]:
        log = text(FINAL / (name + '.log'))
        check(re.search(r'\b' + str(count) + r' passed \(', log) is not None, name + ' incomplete')
        check(len(re.findall(r'^  ok +\d+ ', log, re.M)) == count, name + ' cases differ')
    audits = list((FINAL / 'browser').glob('step3-accessibility*/audit.json'))
    settled = list((FINAL / 'browser').glob('step3-visual*/settled.json'))
    check(len(audits) == len(settled) == 1, 'Missing current nine-page audits')
    audit = read(audits[0])
    check(len(audit['records']) == 27 and not audit['errors'], 'Accessibility navigation audit incomplete')
    check(all(not row['violations'] for row in audit['records']), 'Automated WCAG violations found')
    visual = read(settled[0])
    check(len(visual) == 27 and all(not row['violations'] for row in visual), 'Settled-page audit failed')
    initial = read(OUT / 'verified/execution.json')
    initial_runs = {r['name']: r for r in initial['runs']}
    check(initial_runs['gateway-tests']['exit_code'] == initial_runs['backend-types']['exit_code'] == 0,
          'Same-session gateway checks failed')
    log = text(OUT / 'verified/gateway-tests.log')
    check('# tests 146' in log and '# pass 146' in log and '# fail 0' in log, 'Gateway results differ')
    BOUND.add(OUT / 'verified/backend-types.log')
    initial_source = read(OUT / 'verified/source-after.json')
    check(all(after[name] == checksum for name, checksum in initial_source.items() if name.startswith('backend/')),
          'Gateway check reuse invalidated')
    check(set(after) - set(initial_source) == {'frontend/e2e/dashboard-script-bindings.cjs'}
          and not set(initial_source) - set(after), 'Unexpected source additions or removals during repair')
    check({name for name, checksum in initial_source.items() if after[name] != checksum}
          == {'frontend/services/api/dashboard-engine.ts'}, 'Unexpected application changes during repair')
    lifecycle = read(FINAL / 'lifecycle.json')
    check(lifecycle['status'] == 'PASS_ISOLATED_HOOK_LIFECYCLE' and len(lifecycle['results']) == 8,
          'Modeled lifecycle cases differ')
    reads = read(FINAL / 'source-reads.json')
    check(len(reads['reads']) == 4 and all(r['status'] == 200 for r in reads['reads']), 'Live source capture failed')
    check(reads['anonymous_research_status'] == 401, 'Anonymous research was allowed')
    health = read(FINAL / 'health.json')
    check(health['source'] == 'databricks', 'Wrong analytical system of record')
    independent = read(FINAL / 'independent-verification.json')
    check(independent['status'] == 'PASS_INDEPENDENT_FINAL_CAPTURE' and independent['checks'] == 11283,
          'Independent numerical verification failed')
    check(independent['historical_csv_downloads'] == 18, 'Not all area/viewport CSVs checked')
    source = read(FINAL / 'source-area.json')['regional']['source']
    check(source['dataset_id'] == independent['dataset_id'] and source['fact_version'] == 0, 'Source identity differs')
    for name in ('stl', 'abc', 'tournament'):
        read(FINAL / f'source-{name}.json')
    proof = read(OUT / 'regression-proof.json')
    check(proof == dict(before_repair_exit=1, before_repair_rejected_expected_binding=True,
                        after_repair_exit=0, production_source_mutated_by_probe=False), 'Regression proof differs')
    overview = artifact('overview-parity.json')
    check(overview['api_chart_table_csv'] and overview['calendar_slots'] == 117 and overview['observed'] == 107,
          'Overview parity differs')
    outputs = artifact('native-output-parity.json')
    check({r['name'] for r in outputs['receipts']} == {'product', 'abc_metrics', 'area', 'company_tournament',
                                                     'regional_forecast', 'unit_pilot'}, 'Native output scope differs')
    planning = artifact('planning-parity.json')
    check(all(planning[key] for key in ('synthetic_assumptions', 'api_chart_csv', 'input_change_clears_result',
                                       'no_procurement_execution')), 'Planning semantics differ')
    partial = artifact('partial-year-parity.json')
    check(partial['months'] == 9 and not partial['annualized'], 'Partial-year comparison differs')
    diagnostic = artifact('diagnostic-ledger-parity.json')
    check(diagnostic['api_ui_csv'] and diagnostic['complete_matching_rows'], 'Diagnostic/ledger parity differs')
    cleanup = read(OUT / 'cleanup.json')
    check(cleanup['owned_servers_stopped'] and cleanup['verification_ports_free'], 'Owned verification processes remain')
    review = read(OUT / 'visual-review.json')
    check(review['status'] == 'PASS_REVIEWED_CAPTURES' and len(review['captures']) >= 3, 'Visual self-review missing')
    for capture in review['captures']:
        BOUND.add(ROOT / capture['path'])
    matrix = read(OUT / 'matrix-verification.json')
    check(matrix['criteria'] == 25 and matrix['status'] == 'PASS_DOCUMENTATION_CROSSWALK', 'Matrix verification failed')
    for name, checksum in matrix['source_hashes'].items():
        check(digest(ROOT / name) == checksum, 'Matrix receipt drift: ' + name)
    BOUND.update((Path(__file__), OUT / 'run.cjs', OUT / 'verify_final_independent.py',
                  OUT / 'verify_matrix.py', OUT / 'README.md', ROOT / 'docs/TESTING.md',
                  ROOT / 'docs/CURRENT_STATE.md', ROOT / 'frontend/e2e/dashboard-script-bindings.cjs'))
    BOUND.update(FINAL.glob('*.log'))
    receipt = dict(status='PASS_SCOPED_CURRENT_INTEGRATION', checked_at=datetime.now().astimezone().isoformat(),
        accountable_role='QA Engineer', review_mode='self-review',
        commit=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        dirty_working_tree=True, application_test_configuration_files=len(after), checks=CHECKS,
        frontend_build='Fresh isolated production build from 150 matching source/config files',
        gateway_build='Inherited compiled artifact, 82 current source/config files and compiled hashes matched',
        browser_cases=40, authenticated_live_cases=20, isolated_or_pure_cases=20,
        accessibility_page_width_audits=27, settled_page_width_audits=27,
        gateway_tests=146, gateway_test_execution='Same-session pre-repair run, unchanged gateway source',
        isolated_hook_lifecycle_cases=8, independent_checks=11283, native_area_csvs=18,
        matrix_criteria=25, dataset_id=source['dataset_id'], fact_version=source['fact_version'],
        source_identity=source, new_model_fits=0, model_activation_approved=False,
        business_client_approval='PENDING_DEFERRED', hosted_deployment='NOT_PERFORMED',
        limits=['Local configured authentication role only, other roles covered by isolated gateway tests',
                'Chromium CSS viewport checks, no human screen reader or native zoom acceptance',
                'Source-failure probes intercept browser responses, no cloud outage was induced',
                'Historical model arithmetic and explicit-input scenarios do not establish future accuracy or operating benefits'],
        retained_attempts=['verified/execution.json', 'export-diagnosis.json', 'regression-before.log', 'interruption.json'],
        evidence_sha256={p.relative_to(ROOT).as_posix(): digest(p) for p in sorted(BOUND)})
    with target.open('x', encoding='utf-8') as stream:
        json.dump(receipt, stream, indent=2)
        stream.write('\n')
    print(json.dumps({k: receipt[k] for k in ('status', 'checks', 'browser_cases', 'gateway_tests', 'independent_checks')}))


if __name__ == '__main__':
    main()
