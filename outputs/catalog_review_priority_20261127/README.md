# Catalog review priority

27 November 2026 · for the catalog owner · descriptive ordering only

71.2% of A-class product value (raw labels, whole history, dashboard ABC rule) sits in labels with an open identity question in the [alias review queue](../whole_catalog_alias_review_20261122/README.md) (902 review sets). This list orders those sets by the value of their labels, so a short review resolves the most ranking uncertainty first.

| Review the top… | Share of A-class value reviewed |
|---|---|
| 10 sets | 31.3% |
| 20 sets | 38.7% |
| 50 sets | 48.1% |
| 100 sets | 59.4% |

The top sets include rabies vaccine and SPEEDA, the cefuroxime brands, the ceftriaxone brands, the cefoxitin brands, the omeprazole brands, carboprost, BUPIRIGHT presentations, and albumin.

[review-priority.csv](review-priority.csv) gives each set's rank, category, reason, label count, value, A-class labels and the running share. A set flags a *possible* shared identity, such as a shared catalog presentation or similar names; the reviewer decides whether labels are the same sellable product, a different strength or form, or a different brand. Nothing here merges labels. To reproduce, run `python -B -X utf8 outputs/catalog_review_priority_20261127/run.py`; input hashes are in `summary.json`.
