# Same-window gateway comparison — 5 November 2026

The frozen and current gateways completed all 42 authenticated reads. All 21
pairs matched numerically and each successful fingerprint matched its prior
baseline fingerprint. The current median was higher on each route. The observed
gap for ABC was much smaller than in the earlier cross-day profile, which
included failed responses.

| Route | Pairs | Baseline median | Current median | SQL submissions per response, both variants |
|---|---:|---:|---:|---:|
| Summary | 6 | 332 ms | 429 ms | 0 |
| Dashboard status | 6 | 259 ms | 292 ms | 0 |
| ABC research | 3 | 11.60 s | 11.97 s | 8 |
| Monthly sales research | 3 | 8.91 s | 9.30 s | 7 |
| Unit research | 3 | 7.25 s | 8.94 s | 7 |

The prior ABC 503 stopped during the initial table-history checks. That follows
from the recorded two SQL submissions and the reader's order of operations. The
earlier capture lacks the provider events needed to distinguish a transport error
from a failed history check. All six ABC responses in this run succeeded. The
probe captured no transport errors during the run. Current cumulative queue
time was at most 3.74 ms for the sampled research reads. The status readiness
request recorded 3.38 s of cumulative queue time, which is separate from the
paired samples. The warm summary and status samples made identity requests and
zero warehouse submissions. Unit samples had substantial variation in the
first two history-query durations. These observations support retaining the
queue bounds while tracking live latency and provider variability.

## Method and evidence

QA owned the check. The test used two temporary gateways on free loopback test
ports, the same Node runtime, the existing backend configuration and one
authenticated session. It warmed each gateway once and alternated which
variant went first for each serial pair. Both gateways reported the same
identity mode and analytical adapter. The baseline was built from `67fd558`
with five source hashes reconciled to the earlier baseline. The current build
was verified against 82 source and configuration files. The paired numerical
projection includes numbers, booleans and nulls. Strings are outside that
comparison. Existing source validation still ran on the research routes.

- [Source manifest](source-manifest.json) identifies both builds and the earlier baseline hashes.
- [Paired measurements](paired-run.json) retain every sample, outcome, timing header and sanitized provider event.
- [Verification](paired-run-verification.json) independently checks the file hashes, pairs, prior numerical fingerprints, per-route medians and SQL counts.
- [Earlier comparison](../optimization_steps_20261102/live-comparison.json) retains the cross-day failures and timings.

The baseline used `npm ci --offline --ignore-scripts` and `npm run build` in its
isolated directory. The experiment ran with `node paired-gateway.cjs paired-run.json`
and the verifier with `python -X utf8 verify-pairs.py`. The scripts use exclusive
receipt creation. The instrumentation retained provider category, operation,
status, timing and recognized error codes. SQL text, identifiers, credentials
and response payloads stayed out of the evidence. Both test processes were stopped.

The same-window test confirms availability and numerical parity for this sample.
The small serial sample has insufficient coverage for a production latency or
concurrency claim. QA and operations own broader workload measurement and any
future ABC incident diagnosis. Client comprehension and business tolerances
remain deferred.
