# Concurrent research read optimization — 5 November 2026

Three overlapping research requests now share the same active validation of the
pinned itemized Gold source. The measured research bursts used **12 SQL
submissions instead of 22**, a **45.5% reduction**. Each reader still validates
its own research artifact and supporting data. The shared validation releases its
entry after either outcome, so a later read checks the source again.

## Measurements

The initial concurrent comparison ran the frozen baseline and the bounded
gateway against the same live configuration. All 42 reads succeeded and all
21 pairs matched their numerical fingerprints. The mixed research workload
submitted 22 statements per burst on both builds. Peak overlapping warehouse
submission exchanges fell from six to three with the gateway cap. This count
describes client HTTP submissions awaiting headers. [Initial comparison](load-run-verification.json)

The follow-up compared the bounded gateway with the coalesced build. Both used
three statement slots, one authenticated session, and three alternating bursts
containing ABC, monthly sales and unit research. All 18 reads returned 200. All
nine pairs matched each other and the prior numerical fingerprints. Each revised
burst recorded two readers joining the shared validation.

| Round | Bounded control wall time | Coalesced wall time | Research SQL submissions |
|---|---:|---:|---:|
| 1 | 19.51 s | 11.41 s | 22 → 12 |
| 2 | 16.72 s | 10.52 s | 22 → 12 |
| 3 | 13.30 s | 14.21 s | 22 → 12 |

The first control burst overlapped startup validation. Provider instrumentation
counted 25 total submissions in that window, while the response timing headers
attributed 22 to the three research requests. The following bursts reconciled
directly. The statement savings repeated in every round. The small and variable
wall-time sample leaves broader latency acceptance open. [Request and provider reconciliation](verification.json)

## Verification and ownership

- QA owned the comparison and backend implementation. One runtime module changed,
  `backend/src/originalItemizedSource.ts`, with a focused test in
  `backend/tests/originalItemizedSource.test.ts`.
- The isolated candidate build passed. The staged source and compiled artifact
  comparison identified one changed module. The live test used the same local
  environment and existing identity and analytical source connections.
  [Candidate plan and hashes](coalesced-run-plan.json)
- The 55 focused gateway tests passed. The new fixture checks shared validation
  across a caller disconnect, denial for an already disconnected caller, fresh
  failure after success, and a fresh retry after failure.
  [Gateway tests](coalescing-tests-final.tap)
- The raw receipts retain all outcomes and sanitized provider timing. The
  verifiers compare numerics, provider submissions, headers and artifact hashes.
  [Initial live samples](load-run.json) · [Coalesced live samples](coalesced-run.json)
- The temporary gateways exited after their runs. QA and operations own broader
  workload timing on the intended release target. Client review and prospective
  model evidence stay with their existing owners.

Repository QA/testing, backend/security, architecture, analytics, coding, DevOps
and documentation guidance informed scope, failure handling and evidence checks.
The user-facing contracts are documented in [API](../../docs/API.md).
