# WP9 purchase-capacity UI, drafts and CSV — 30 October 2026

The ordinary planning view now exposes optional shared purchase capacity and a
common unit label, with a separate user-entered unit field per product. Controls
start blank. Blank capacity omits both capacity properties from the solve request;
zero is sent explicitly. Units are never inferred from sales/forecast fields.
Matching units remain entered assumptions; existing stock is outside the purchase
cap and physical storage is not verified. No dated-capacity UI is implied.

The result panel shows the gateway's entered/used/remaining capacity and Assumed
status. Requested capacity must reconcile to returned units/label, whole purchased
units, used+remaining, Assumed evidence and false storage verification; a missing
or inconsistent response clears results/export. Legacy responses without capacity
metadata display unavailable rather than inventing a cap. Known null capacity
is separately labeled not applied. Text uses textContent; CSV formula prefixes
in unit labels are escaped.

Draft saving preserves incomplete controls, explicit zero and per-product labels.
Loading a legacy draft clears all new fields; every successful load clears
acknowledgment/calculated results. Existing source/scope/product/file-size checks
remain. Invalid/foreign-source drafts do not mutate the current inputs. Source
replacement/failure clears shared-capacity fields and all result state.

## Evidence and reproduce

From `backend/`, run into an evidence directory:

```powershell
node --import tsx ../frontend/e2e/planning-capacity-contracts.cjs ../outputs/new_capacity_ui_check
```

From the root:

```powershell
python -X utf8 outputs/wp9_capacity_ui_20261030/verify.py
```

The compiled production renderer/draft handlers call the actual gateway solver
on explicit synthetic fixtures in an isolated DOM model: **33 cases pass**.
Independent Fraction enumeration and Python RFC CSV parsing pass **47 checks**
against captured gateway fixtures and exports. This includes explicit zero,
bounded allocation, stale/missing response rejection, unit text/formula safety,
legacy/incomplete/foreign drafts and source/input invalidation. The first test
attempt failed because the fixture reused an acknowledgment after invalidation;
the harness now performs an explicit synthetic acknowledgment before each solve.
The production acknowledgment guard was unchanged.

Regression checks retain five baseline cases/four CSVs, eight valid/87 rejected
legacy draft cases, legacy weighted draft roundtrip, and a research-boundary
check with **90 blank product inputs** across five products (five new unit labels).
Four specifically named missing source/draft fixtures were copied byte-for-byte
from the preserved workspace; `fixture-restoration.json` binds their hashes.
No original file or existing fixture was overwritten.

Frontend types/lint and regional/Decision Board compiled checks pass in the final
integration receipts. Backend/Python/warehouse/pipeline checks remain prior dated
receipts for this frontend-only change; the gateway is also exercised locally by
the33 new compiled cases. Input/output source/code identities are retained.

Native browser discovery again returned **Local browser use is disabled in Work
settings**. No signed-in, desktop/mobile layout, click/download or client usability
claim is made. CSS uses existing wrapping controls and horizontally scrolling
tables; native responsive/accessibility review remains open. No server startup,
warehouse query/write, analytical fallback, model activation or acceptance change.

Next QA/Adrian completes native signed-in responsive and actual draft/download
review when browser access is available. Engineering continues joint dated-
capacity scenarios; source owners retain reviewed multi-product operating data
and the existing publication gates. Full WP9/project acceptance remains open.
