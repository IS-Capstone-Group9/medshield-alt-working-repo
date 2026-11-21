# Overview prechange comparison — 2 November 2026

QA read-only comparison replaces only the current Overview script and style with the HEAD module (`7ee2fd66cc68a1543d3b08720c86a624791cb06a`) in the current dirty-tree dashboard. This is not a full clean-HEAD test. Existing services were unchanged. Isolated synthetic fixtures ran in Chromium; no live source or approval claim.

All seven reported regression failures reproduce with prechange Overview code:

| Case | Prechange observation |
| --- | --- |
| Open-month matched growth | +500.0% received vs +100.0% expected |
| Study default / margin | Buyer select disabled; timeout |
| Missing buyer scope | ₱40 received vs No observations expected |
| Exact-date overlay | Buyer select disabled; timeout |
| Comparison inspection/retry | Buyer select disabled; timeout |
| One graph buyer selection | All received vs Government expected |
| Single graph overlay | All-sector numerical series received vs Government expected |

`run.txt` retains the first three cases; `remaining-run.txt` retains the other four. `identity.json` records commands, checked revision and file hashes. `temporary-spec.txt` retains the wrapper/copy procedure. The temporary executable spec has been removed from frontend/e2e. Screenshot/error contexts are under artifacts/ and remaining-artifacts/.

Limits: this comparison establishes that the new Overview implementation is not necessary to reproduce these seven failures. It does not establish whether old fixtures or other existing application changes own each discrepancy. Date-sensitive open-month assertions used current 2 November rather than an explicitly frozen October clock. Source-backed buyer filtering is restricted by the existing financial/source scope, while these sector fixtures omit current financial metadata and retain older Government-default expectations. Frontend/QA owner should modernize fixtures against current contracts separately; no application behavior was weakened to pass.

Skills applied: repository testing standards (targeted unchanged assertions and failure classification), analytics frameworks (missing/zero/scope boundaries), frontend standards (presentation behavior); QA Engineer is the supporting role. Parent remains responsible for integrated verification and the single turn-memory record.
