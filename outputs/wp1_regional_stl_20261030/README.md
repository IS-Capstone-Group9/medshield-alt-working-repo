# WP1 regional summary — offline evidence, partial work package

30 October 2026. The source is the retained 28 October Gold Delta-0 regional
capture, restored byte-for-byte from the preserved original workspace. This is
not a new warehouse extraction or an approval. Dataset/policy and source hashes
are retained in `results.json`; `verify.py` pins the source and published component
artifact independently.

`T1.1` retains signed annual net sales, paired gross margin, exact matched-month
YoY and unallocated channels. `T1.2` preserves the 351 regional calendar slots
and missing observations. `T1.3` adds retrospective trend/seasonal strengths and
peak/trough months. F1.1–F1.3 show observed gaps, decomposition and monthly
seasonal amounts. No unit demand or clinical explanation is inferred.

Run from the repository root:

```powershell
python -X utf8 outputs/wp1_regional_stl_20261030/verify.py
```

Regenerate into a **new empty directory**:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_regional_summary --input outputs/so1_regional_stl_20261028/source.json --output outputs/wp1_regional_stl_new
```

The existing frozen 36-month minimum is preserved; the plan's proposed 24-month
threshold does not silently change that candidate. MIMAROPA/Bicol strength remains
unavailable under the retained rule. CAGR stays unavailable without comparable
complete-year evidence. The gateway now derives the same strengths from validated
Gold components; the regional table displays their full fitting window and
exports the identical values with dataset/policy/provenance. The backend
`regionalStrength.test.ts` checks them against independent Python variance.
`compiled/` records 55 regional views, 33 STL views and 165 exports, including
strength table/export and missing/stale states. Fresh signed-in visual QA,
full source completeness, geographic extension and adviser granularity acceptance
remain open. WP1 is **partial**, not done under §12 of the plan.

Review: implementation self-review plus independent arithmetic in `verify.py`.
Next owner: QA performs signed-in responsive review; analytics/source owners
retain the broader geographic and protocol acceptance gates.
