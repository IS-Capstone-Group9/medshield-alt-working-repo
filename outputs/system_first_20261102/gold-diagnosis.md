# Live Gold failure diagnosis — 2 November 2026

Accountable role: Backend Engineer. Read-only diagnosis; no application, configuration, source, model or publication change.

The [fresh sanitized provider receipt](gold-diagnosis.json) identifies the error omitted by the initial generic probe:

`DELTA_UNSUPPORTED_TIME_TRAVEL_BEYOND_DELETED_FILE_RETENTION_DURATION`

Databricks returned HTTP 200 for all recorded statement requests. Four statements succeeded; a subsequent statement failed with SQL `BAD_REQUEST`: the requested time travel is beyond `delta.deletedFileRetentionDuration`, reported as **168 HOURS (7 days)**. Thus the observed failure is a SQL snapshot-retention constraint, not an HTTP authentication or connectivity failure. This evidence does not establish whether underlying historical data files were actually deleted or whether a current unversioned read would succeed.

The configured original-itemized adapter fixes its source version at zero in `backend/src/descriptiveSource.ts`; `originalItemizedFactSql` in `backend/src/originalItemizedSource.ts` explicitly emits `VERSION AS OF 0`. The original source is bound to the 26 October candidate. The fresh diagnostic did not record SQL text/table identity per request, so it identifies the provider retention error precisely without asserting which individual statement/table triggered it.

Next owner: data operator/backend engineer inspects the affected table history, snapshot availability and retention configuration, then prepares a governed preservation/restoration or successor-release plan with source controls revalidated. Do not silently remove version pins, switch to latest data, change retention, rewrite sources or infer approval from this diagnosis. Current authenticated source-to-browser/export acceptance remains open.

Verification: one read-only diagnostic execution using existing gateway source reader, sanitized HTTP/SQL status capture and a 45-second cap. No service start/stop, remote write, model fit or application test. Applied backend/database/security standards to bounded reads, credential redaction and source-version provenance; reused current operating/execution and architecture guidance. Earlier evidence remains dated and unchanged; this follow-up diagnoses its previously generic failure.
