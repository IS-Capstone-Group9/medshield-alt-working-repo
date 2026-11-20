# PAGASA/DOH warehouse verification and current-source pilot

25 October 2026, Asia/Manila. Accountable Data Analyst/root, self-review.

## User clarification: historical context is the current task

The user has no external reviewer and clarified that PAGASA/DOH are historical
inputs, not a live-alert request. Historical descriptive context does not require
approval of a live-alert system. The existing context views remain usable with
their explicit mapping/source limitations. No new reviewer is a prerequisite for
this bounded output. The proposed augmented-regression experiment below remains
a separate, unsigned future branch; this clarification does not certify source
representativeness or activate a model.

Completed a [108-month historical context table](historical-context.json) for the
2017–2025 study, keeping sources/units separate and missing values null. It has
94 observed Quezon sales months, 96 disease months and 96 months each for the two
named weather stations. Same-month sales/disease/Tayabas co-observation is **78**;
the distinct lagged proposal below uses prior-month signals and must not be
equated with that same-month count. Actual gateway context was freshly rerun
after the NASA repair and its checksum is unchanged.

### NASA's actual role and repaired query

[Fresh NASA warehouse/gateway readback](nasa-current-role.json) finds 540 monthly
rows, nine territory-point series, **January 2021–December 2025**. Quezon returns
60 monthly rows and 60 sales-matched months. The system fetches provider daily
observations on authorized refresh and stores completed-month aggregates; it is
not an instant/current-conditions feed. NASA's own meteorology archive is
near-real-time with approximately 2–3 days' latency, distinct from this system's
monthly refresh/storage contract ([NASA documentation](https://power.larc.nasa.gov/docs/faqs/data/)).
No NASA refresh or new provider data publication ran in this turn.

The first actual NASA gateway check failed because its direct SQL call bypassed
the descriptive source resolver and sent `__MEDSHIELD_DESCRIPTIVE_FACT__` to
Databricks. The small backend repair routes that query through the existing
shared approved-source resolver. The new live readback succeeds. Nineteen
focused NASA/provider/publication cases and backend script TypeScript pass.
The new tests cover source-resolution delegation, explicit source failures and
absent NASA observations; no fallback sales are fabricated. This repair does
not approve geographic joins or models.

The earlier frozen capture/preflight preserves its pre-repair code hash. The
historical-context record retains both old/new backend hashes and a freshly
unchanged context checksum; any future model registration must use its actual
reviewed current code rather than silently relabeling the older receipt.

## What is actually in Databricks

| Source and layer | Freshly observed contents | Meaning/limits |
|---|---|---|
| PAGASA Bronze | Original weather rows and station metadata candidates | Preserved source evidence; no new ingestion was needed for this check |
| PAGASA Silver | 161,742 daily candidate rows | Rainfall, temperature, humidity and wind observations; missing values remain missing |
| PAGASA Gold | 5,314 station-month rows across 57 stored station-name series, 2017–2024 | Stored labels are not a new verification of 57 physical-station identities; individual coverage varies |
| DOH Bronze | Original disease surveillance rows | DOH is a disease source, not a weather provider |
| DOH Silver | 138,673 monthly classification/geography rows across 19 disease names | Source candidates extend through September 2026; this is a partial-period source package, not proof of complete 2026 coverage. Some 2017 onset rows occur outside the declared 2018–2026 package and remain excluded from the pilot |
| Dashboard external view | Four disease signals, 2018–2025; mapped PAGASA rainfall, 2017–2024 | A narrower historical contract than the source warehouse; all external-join approval flags remain false |

DOH Gold-facing signals are Dengue (666 territory-month records), Leptospirosis
(473), Typhoid Fever (552) and Cholera (96). Cholera ends August 2025; the other
three reach December 2025. PAGASA's mapped rainfall view contains 384
territory-month observations. These are aggregate signal rows, not individual
patients or case totals. Silver population and disease-intensity values are
unpopulated; no DII/incidence or medicine-demand measure is inferred.

[Live warehouse inventory](warehouse-inventory.json), [schemas](schemas.json),
[version-pinned source capture and SQL](current-source.json) and
[pilot station/disease capture](pilot-source.json) preserve the actual evidence.
The five captured physical source versions stayed unchanged. The published
external audit is candidate-only and its saved Silver/Gold counts reconcile.
No cloud table, mapping, service or approval was changed.

## Next process actually completed: current-source pilot preparation

Rebuilt the Quezon province-label financial pilot against the approved sales
release `financial_0b178092136f93e0`, original fact Delta 0. The full study remains
2017–2025. Quezon has 103 observed financial months through the active 2026 source;
the historical dashboard context retains its distinct 94 observed study months.
The prepared experiment uses 84 calendar target rows in 2018–2024, retaining
unknown gaps rather than filling them with zero. There are **63 numerically
complete initial training cases and 12 inspected 2024 comparison cases**.

The live monthly PAGASA table stores names such as
`Tayabas%20Daily%20Data.csv`; the published view uses `Tayabas`. The first exact
short-name query returned no station rows. It was retained, then corrected using
the observed encoded labels. The resulting 192 Tayabas/Alabat station months
are kept separate. This resolves a query-label mismatch, not an approval of
station representativeness or a missing-source ingestion problem.

All 96 published Quezon Dengue months reconcile independently to the pinned
Silver counts for CONFIRMED, PROBABLE and SUSPECT_OR_COMPATIBLE classifications.
The primary weather values reconcile to the published rainfall signal, and
current financial inputs reconcile to the actual gateway context. Every
historical numeric input in the 2018–2024 pilot matches the earlier preparation,
while the new packet explicitly binds the current financial release and external
source versions. The initial preparation check passes **1,235 assertions**.

Inspect the [current source-bound proposal](policy.json),
[84-row candidate input](candidate-input.json), [preflight](preflight.json) and
[unsigned reviewer fields](external-decision.draft.json). The original 20 October
packet is preserved. Existing sales-only research scores are historical evidence;
this preparation does not claim a new fit, improved accuracy or model selection.

## Prepared regression policy: separate from the current historical-only task

1. Outcome: next-month recorded Quezon net sales in PHP, all buyer groups under
   the existing province label; no claim about private ownership or medicine units.
2. Weather: observed Tayabas rainfall as an explicit point-station proxy, with
   Alabat as a separate sensitivity. No station averaging or province-wide
   representativeness assertion.
3. Disease: Quezon Dengue onset-month totals retaining the three classifications
   above; not confirmed-only counts or incidence.
4. Time/use: one-month-lag **retrospective 2024 research only**. Reporting/revision
   timestamps are absent, so this cannot establish what was available at issue
   time or authorize live alerts/operational forecasts.

For any future augmented regression, a responsible source/methodology decision must accept, revise or defer the
policy with name, role, date, effective scope and evidence. Actual decisions
belong with the existing [source-review record](../analytics_external_audit_20261020/CLIENT_REVIEW.md)
and [mapping sheet](../analytics_external_audit_20261020/mapping-review.csv), linked
to this current-source proposal. The draft does not add a competing approval
register. No decision was supplied; the user has no external reviewer. Historical
context above proceeds without inventing one. Janice's accepted financial reporting scope does not itself approve
these external policies. The engine's existing source-join checks remain active.

After an actual supported decision: prepare and verify separate versioned
primary/sensitivity mapping/source contracts through the controlled external
pipeline; recheck their persisted identities and allowed research scope; only
then register and run the matched sales-only/augmented comparison. Retain every
result/error, missing case and limitation. Model release, live disease alerts,
canonical medicine quantities and procurement remain separate decisions.

## Execution, recovery and verification scope

The [plan](PLAN.md) preceded execution. Node scripts used the existing server-side
Databricks client; credentials and individual disease records were not exported.
Bundled Python CSV/Decimal analysis prepared the cohort. The first preparation
attempt had a Python assignment syntax error, corrected before any output or
fit; the succeeding preparation passed. Existing unrelated changes and running
services were preserved. No build or model evaluation ran.

Applied repository analytics/database/business-analysis guidance for compatible
grain, temporal alignment and review boundaries; coding/testing/technology-stack
and security guidance for bounded evidence scripts and credential handling;
documentation standards and reused read-only spreadsheet analysis guidance.
Source/SQL/version/code hashes are retained in the captures and preflight. The
separate readiness verifier checks saved-source reconciliation and the actual
engine's validation/blocker functions without calling model fitting. Passing
technical preparation does not close any missing owner decision.

The separate [readiness verification](readiness-verification.json) passes 695
checks and confirms the actual runner's four unaccepted-input blockers. Its first
attempt used a standalone import incompatible with the engine's relative imports;
loading the package correctly resolved the verifier error without changing model
code or fitting. These preparation checks preceded the isolated NASA repair;
the later live historical checksum and NASA tests own the repaired-code evidence.
