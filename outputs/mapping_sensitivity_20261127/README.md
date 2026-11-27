# Mapping sensitivity of product rankings and ABC classes (G07)

27 November 2026 · Gold v0, January 2017–September 2026 · whole-history signed net sales · ₱638,015,351.53 total

This compares product rankings and ABC classes under two views of product identity. The **raw** view counts each of the 5,623 source labels separately. The **candidate** view groups labels by the unreviewed alias keys from [the whole-catalog alias review](../whole_catalog_alias_review_20261122/README.md), giving 5,592 keys. Rules were fixed in the [run.py](run.py) docstring before the run. ABC uses the dashboard rule: an item is A if the cumulative share before it is under 80%, B if under 95%, otherwise C. Totals reconcile to the centavo.

## Findings

| Scope | A items raw → candidate | Labels changing class | Their net sales |
|---|---|---|---|
| Company | 627 → 608 | 27 | ₱2.61M |
| Medicine | 296 → 280 | 30 | ₱3.68M |
| Medical supply, equipment, non-medical, unclassified | unchanged | 0 | ₱0 |

- **Alias links matter only for medicines**, because that is the only category with candidate links (55 labels in 24 groups).
- **Ranks shift a lot where labels merge.** In the company top 50, the 24 linked labels move a median of 26 places. For example, `SPEEDA 2.5IU/0.5ML` goes from rank 27 to 1, `MAXIFER` from 319 to 8, and `GYNE-TOCIN` from 3,347 to 19. The 39 unlinked labels move a median of 2 places and at most 3.
- **Most top-value identity is still unresolved.** Of the value in raw class A, 71.2% company-wide and 83.8% for medicines belongs to labels in open review sets. The class of many high-value medicines therefore depends on review decisions not yet made.

## Interpretation

The candidate view is not shown to be more accurate. A class change shows that a conclusion depends on product identity; it does not show which view is correct. The links are unreviewed, and a shared catalog presentation can contain different brands. Strength and form are not verified, and final SKU verification needs the catalog owner. The dashboard is unchanged.

**Practical use:** review the labels in [class-changes.csv](class-changes.csv) and the linked rows of [top50-ranks.csv](top50-ranks.csv) first, because they decide the most A-class membership per review.

## Files

- [results.json](results.json): counts by scope, top-50 rank movement, and input hashes for the crosswalk, review queue and source dataset.
- [class-changes.csv](class-changes.csv): every label whose class differs between the views, by scope.
- [top50-ranks.csv](top50-ranks.csv): raw and candidate rank for every label in either top 50.

To reproduce, run `python -B -X utf8 outputs/mapping_sensitivity_20261127/run.py` from the repo root. It is offline and does not query Databricks.
