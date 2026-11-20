# Fixed robust unit baseline experiment — 2 November 2026

Accountable Orchestrator, sequential Data Analyst/QA self-review. This is a new
offline comparison on previously inspected outcomes, not an operational model.

The pre-execution [protocol](study/protocol.json) fixes a single method: the
median of the four existing baseline predictions (midpoint of the middle two).
It uses only the origin's recorded history, no learned weights or tuning. All
four original methods and every eligible case remain. Registration is local,
not independent timestamp custody. No original protocol or runtime binding changes.

The source is the exact hash-bound preserved candidate in the WP11 inherited
packet, confirmed BUPIRIGHT 4 mL/two labels in the HOSPITAL channel. Its 18-month
April 2025–September 2026 window allows only six lead-one/four lead-three targets.
HOSPITAL is not a verified geographic territory. Signed recorded ampoules are
not stockout-adjusted demand; source revisions at historical origins remain unknown.

| Lead | Cases | Six-month mean MAE | Robust median MAE | Lowest original baseline MAE |
|---|---:|---:|---:|---:|
| 1 month | 6 | 15.56 ampoules | 14.72 ampoules | Seasonal naive: 13.17 ampoules |
| 3 months | 4 | 10.42 ampoules | 10.00 ampoules | Seasonal naive: 9.75 ampoules |

The candidate improves MAE relative to the six-month mean by 5.36%/4.00%, but
does not outperform the strongest observed baseline at either lead. Its WAPE is
35.33%/30.77% versus seasonal naive 31.60%/30.00%; lead-three normalized bias is
+29.49%. These are conditional historical comparisons, not a successful overall
accuracy solution. No winner is selected or published. Small/overlapping cases
do not provide strong temporal-generalization evidence or an automatic business
error limit. The separate prospective protocol and its frozen methods remain intact.

Reproduce from repository root with new absent output destinations:

```powershell
python -X utf8 -m unittest services.tests.test_unit_accuracy_evidence -v
python -X utf8 -m services.analytics_service.jobs.run_unit_accuracy_evidence register --output <new-study-directory>
python -X utf8 -m services.analytics_service.jobs.run_unit_accuracy_evidence execute --output <same-study-directory>
```

The retained execution has 50 predictions/10 groups and eight paired comparisons,
zero omitted cases. Nine focused tests pass, including hand-solvable forecasts,
future mutation invariance, signed/zero inputs, missing months, drift denial and
create-only registration/results and isolated source/module drift rejection.
The initial seven-test run passed; two review-suggested tests were added and the
final nine-test run passed. Separate read-only analytical review found no blocking
defect. [Independent verifier](verify.py) reconstructs all
predictions/metrics/paired results separately and reconciles the 40 original
predictions. Its [receipt](verification.json) is written create-only.

Next model/data owner: obtain eligible additional controlled unit history under
the existing forward design, preserve missing months and independent issue-time
custody, and measure future errors before method acceptance. Client/decision owner
defines acceptable ampoule error for a named use separately. Do not substitute
invented quantities, current prices or regional mappings for absent evidence.
