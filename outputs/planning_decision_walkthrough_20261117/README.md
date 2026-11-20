# Planning decisions and live analytics walkthrough — 17 November 2026

The local Planning workflow can record an authorized review of a solved scenario as adopted, modified, rejected or deferred. A gateway-signed receipt binds the reviewer, scenario inputs and output, shortlist and source dataset/Delta version. The scenario CSV carries the matching checksum. The Supabase migration records the decision and its audit event in one transaction.

## Live walkthrough

Four authenticated browser checks passed using the live Databricks source and the dashboard's native exports. [September close evidence](../sales_close_202609_verified_20261117/README.md) supplies the reporting cutoff.

- **Descriptive:** Chart, table, native CSV and API agreed on all 117 calendar slots, including 107 observed months. Coverage ended September 2026 and the eligible itemized net control was ₱638,015,351.53.
- **Diagnostic:** Nine comparisons and the paired-margin arithmetic reconciled. The 2026 filtered ledger matched the API, displayed values and full export across 3,327 rows in that ledger scope.
- **Predictive:** Native product, area and historical Forecast exports matched their visible values and evidence scope. This was retrospective forecast evidence.
- **Prescriptive:** With explicitly synthetic assumptions for five source-ranked products, the live solve, fulfillment chart and native allocation CSV agreed on the allocation, including 20 entered units and ₱100 scenario spend. The signed receipt checksum matched the CSV. The live API rejected an anonymous decision (401) and an authenticated decision without a receipt (400). Editing the budget cleared the scenario result.

The initial Planning test stopped because the territory selector was hidden on the default Stock estimates tab. The focused retry opened **Build a scenario** and passed. Live browser checks used the existing frontend and gateway. Sensitive screenshots and raw downloads were kept outside repository evidence.

Aggregate receipts: [descriptive](overview-parity.json) · [diagnostic](diagnostic-ledger-parity.json) · [product, area and forecast](native-output-parity.json) · [planning](planning-parity.json).

## Decision behavior and persistence

Eight focused backend tests passed. Two isolated browser cases passed, including store failure, identical retry, successful confirmation and clearing the receipt after an input change. An isolated PostgreSQL-compatible test applied the actual audit and decision migrations and checked service-only access, identical retry, conflicting retry rejection, actor-scoped query, audit chaining, and rollback when the audit write failed. Backend/frontend type checks, focused frontend lint and the whitespace check passed.

The live walkthrough did not persist a real review. The target Supabase instance still needs the [migration](../../supabase/migrations/20261117020000_planning_decisions.sql) and a smoke test with an authorized reviewer to verify live persistence. [API contract](../../docs/API.md#planning-decision-log)
