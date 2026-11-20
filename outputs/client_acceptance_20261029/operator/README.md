# Actual SO1–SO5 operator walkthrough — 29 October 2026

All six tasks in the [current guide](../../../docs/CLIENT_ACCEPTANCE_WALKTHROUGH.md)
pass in the named signed-in Admin scope. This is QA self-review, not a client
usability trial or client/academic/operational acceptance. The separate
[client form](../review-record.json) remains not_run and was not modified.

Accountable QA Engineer, applying repository testing standards to actual
workflow evidence and analytics guidance to same-population/source/CSV checks.
Current frontend/security guidance was reused for interaction, session and
file boundaries; documentation guidance informed this handoff. No delegation
or independent external reviewer participated.

| Task | Actual check | Result |
|---|---|---|
| A1 | Territory baseline CALABARZON2026, nine matched months, +2.21%; MIMAROPA/Bicol missing comparisons retain last-month explanations; findings CSV | Pass |
| A2 | Medical Jan–Sep2026 contributors, declines, negative supported profit and margin gaps; four complete CSVs; CLINTOP inspection preserves exact dates/category/reporting identity and candidate Delta0 source | Pass |
| A3 | All confirmed regions/2026, company/confirmed/share cards, matching-month details and full area export | Pass |
| A4 | Both BUPIRIGHT leads, small-sample MAE readouts, calendar/source limits and HOSPITAL channel in exported records | Pass |
| A5 | Explicit synthetic All/all example spends ₱24 of ₱25; baseline23.20%→33.07%; CSV; budget0/minimum100 returns no allocation, hidden results and disabled export | Pass |
| A6 | Actual incomplete draft download/import preserves blank/zero and clears acknowledgment/output; reviewed assumptions recalculate; Data Source retains controlled ingestion and original candidate provenance | Pass |

[Independent run verification](verification.json) compares **nine actual CSVs,
863 rows, every field** with the retained source-bound expected exports and checks
the captured summaries, dates, channel, review resets and infeasible state:
**30,348 assertions pass**. The verifier reads actual local exports/DOM captures;
it does not drive a browser, inject results or substitute source measures.
Run from repository root:

```powershell
.venv-predictive/Scripts/python.exe outputs/client_acceptance_20261029/operator/verify_run.py
```

All controls were exercised through the existing in-app browser. Intermittent
automation action timeouts required state inspection, a documented native-click
fallback for navigation and one normal page reload. Source loading was allowed
to complete before selecting controls. No permission/settings/credential change,
alternate browser, hidden state access or app-side workaround was used. The
initial verifier expected HOSPITAL in the source footer; it was corrected to
check the actual CSV `recorded_channel` field, then passed. No application defect
was established.

Evidence: `A1*.json/csv`, four `A2-*.csv` plus summary/inspection,
`A3*.json/csv`, two `A4-lead-*.csv`, `A5*.json/csv`, `A6*.json` and the
[inspection screenshot](inspection.png). All planning numbers are synthetic QA
assumptions. There was no warehouse/source/model/approval change, procurement,
new training or BSG rerun. No application code changed or build ran. The review
does not cover all roles, complete source histories, official warning behavior,
collaborative filtering or original-objective acceptance; existing scores stay
unchanged. Earlier evidence packets and the prepared client record remain intact.

Next client/reviewer evaluates understanding/use of the bounded results and
records task acceptance or defects. Engineering can address reproducible defects;
named source/model/operating/external-data owners retain original factual gaps,
and client/adviser retains scope decisions. Technical PASS does not supply those
decisions. No repeated upload or generic approval is needed for this run record.
