"""Authenticated read-only route reconciliation. Credentials/tokens stay in memory."""
from pathlib import Path
import concurrent.futures
import hashlib
import json
import os
import sys
import time
import urllib.request
import urllib.error

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
BASE = 'http://localhost:5000'
OLD = json.loads((ROOT/'outputs/improvement_step3_20261106/route-measurements.json').read_text())
CONTROLS = {r['route']: r for r in OLD if r['phase'] == 'before_serial'}
IDENTITY = {'dataset_id', 'fact_table', 'fact_version', 'fact_delta_version', 'source_table',
            'policy_version', 'artifact_sha256', 'checksum'}
VOLATILE = {'loaded_at', 'generated_at', 'updated_at', 'created_at', 'timestamp', 'elapsed_ms',
            'duration_ms', 'cache_age_ms', 'cache_age_seconds', 'request_id', 'as_of'}


def request(route, token=None, body=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = urllib.request.Request(BASE+route, data=json.dumps(body).encode() if body else None, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        return error.code, None


def projection(value, path='', numbers=None, identities=None):
    if numbers is None:
        numbers, identities = {}, {}
    if isinstance(value, dict):
        for key in sorted(value):
            if key in VOLATILE:
                continue
            child = path+'.'+key if path else key
            if key in IDENTITY and isinstance(value[key], (str, int)):
                identities[child] = value[key]
            projection(value[key], child, numbers, identities)
    elif isinstance(value, list):
        for i, child in enumerate(value):
            projection(child, f'{path}.{i}', numbers, identities)
    elif value is None or isinstance(value, (int, float, bool)):
        numbers[path] = value
    return numbers, identities


def main():
    recovery = '--recover-identities' in sys.argv
    routes = list(CONTROLS)
    if recovery:
        original = json.loads((OUT/'route-checks.json').read_text())
        routes = [c['route'] for c in original['checks'] if not c['prior_source_identity_equal']]
        assert len(routes) == 2, 'Recovery restricted to the two omitted-field checks'
    username, password = os.environ.get('MEDSHIELD_E2E_USERNAME'), os.environ.get('MEDSHIELD_E2E_PASSWORD')
    if not username or not password:
        raise RuntimeError('Missing login environment variables')
    status, auth = request('/api/auth/login', body={'username': username, 'password': password})
    if status != 200:
        raise RuntimeError('Authentication failed; status '+str(status))
    token = auth.get('access_token') or auth.get('token')
    if not isinstance(token, str) or not token:
        raise RuntimeError('Authentication returned no supported token')
    auth = None
    denied, _ = request('/api/sales/current-source-research')
    assert denied == 401, 'Unauthenticated read must be denied'
    def read(route):
        started = time.monotonic()
        status, data = request(route, token=token)
        if status != 200:
            return {'route': route, 'status': status}
        numbers, identities = projection(data)
        expected = CONTROLS[route]['identities']
        return {'route': route, 'status': status, 'elapsed_ms': round((time.monotonic()-started)*1000),
                'numeric_fields': len(numbers),
                'numerical_fingerprint': hashlib.sha256(json.dumps(numbers, sort_keys=True, separators=(',', ':')).encode()).hexdigest(),
                'identities': identities,
                'previous_identity_fields_equal': all(identities.get(k) == v for k,v in expected.items()),
                'previous_identity_field_count': len(expected)}
    serial = [read(route) for route in routes]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        repeated = list(pool.map(read, routes))
    checks = []
    for first, second in zip(serial, repeated):
        checks.append({'route': first['route'], 'both_200': first['status'] == second['status'] == 200,
                       'numerical_repeat_equal': first.get('numerical_fingerprint') == second.get('numerical_fingerprint') and first['status'] == 200,
                       'identity_repeat_equal': first.get('identities') == second.get('identities') and first['status'] == 200,
                       'prior_source_identity_equal': first.get('previous_identity_fields_equal', False) and second.get('previous_identity_fields_equal', False)})
    report = {'scope': 'Fresh serial-versus-concurrent repeat equality; source identities compared with prior controls. Numerical hash format differs from the prior harness: no old numeric-hash equality claimed.',
              'read_only_analytics': True, 'unauthenticated_status': denied, 'serial': serial, 'repeated': repeated, 'checks': checks,
              'recovery_of_omitted_identity_fields': recovery,
              'pass': len(checks) == (2 if recovery else 8) and all(all(v for k,v in c.items() if k != 'route') for c in checks)}
    with (OUT/('route-identity-recovery.json' if recovery else 'route-checks.json')).open('x', encoding='utf-8') as handle:
        json.dump(report, handle, indent=2)
    print('Route reconciliation:', 'PASS' if report['pass'] else 'FAIL', len(checks), 'routes; no raw response records retained')
    if not report['pass']:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
