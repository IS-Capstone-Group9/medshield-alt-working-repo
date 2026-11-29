# Ingredient-level demand segments — 20 November 2026

Offline, read-only, retrospective ([run.py](run.py)). Rules were fixed in the docstring before the first run
(SHA-256 `769d5506aff8…`, [PREREGISTRATION.md](PREREGISTRATION.md)); one execution. Input: pinned Gold v0 extract
(`../forecast_second_chance_20261118/cells.csv`) joined to catalog v2 (`../catalog_standardization_20261119/catalog_standardized_v2.csv`).
Candidate evidence: nothing here changes mean_6 (decision 017), activates a stock rule or authorizes procurement.

**Question.** Earlier classes were built on recorded labels or 13 therapeutic groups and were unstable because labels
change names. Does the active-ingredient grain from catalog v2 give classes that hold up?

**Scope.** Medicines with a resolved generic: 71.7% of Oct 2022–Sep 2026 value, 227 ingredients (1,334 labels on the
same rows). Classes set on W1 = Oct 2022–Sep 2024, judged on W2 = Oct 2024–Sep 2026. ABC = value class (80/95%);
pattern = Syntetos–Boylan on routine (non-large-order) monthly sales (ADI 1.32, CV² 0.49).

## Results

| Check | Ingredient | Label (same rows) | Rule | Outcome |
|---|---|---|---|---|
| C1 W2 A-class value already A in W1 | 55.7% | 13.0% | ≥ 70% and above label | **Fail** |
| C2 Demand pattern kept, value-weighted | 79.1% | 58.6% | ≥ 60% and above label | **Pass** |
| C3 Forecast error rises smooth → erratic/intermittent → lumpy | 50.4% → 88.5% / 119.0% → 114.2% | — | strictly ordered | **Fail** (intermittent > lumpy) |

C2 by count: 61.7% ingredient vs 63.3% label (128 units each with ≥ 2 routine months in both windows). C3 units per W1
pattern: smooth 17, erratic 17, intermittent 49, lumpy 66. Lead-1 mean_6, routine PHP, pooled WAPE over W2.

Independent pandas recomputation reproduces C1, C2 and all four C3 WAPEs to two decimals.

## Readings

- **Ingredient patterns are stable; label patterns are not.** High-value ingredients keep their smooth/erratic/
  intermittent/lumpy pattern (79% of value vs 59% for labels and 54% for the 13 groups in `demand_profile_20261115`).
  The pattern is usable as a planning attribute.
- **Which ingredients are "A" is not stable.** Only 56% of the 2024–26 A-class value came from ingredients that were A
  in 2022–24. This is the same structural shift seen elsewhere (large orders and growth from 2025). It is still four
  times better than labels (13%), so ABC should be ingredient-based, but refreshed every period rather than trusted as fixed.
- **Forecast trust has two tiers, not four.** Smooth ingredients: ~50% WAPE. Everything else: 88–119%, worse than or
  close to no forecast. The strict four-step order failed only because intermittent was slightly worse than lumpy.
  Treat this as description: smooth means a point forecast is worth showing; the rest need ranges or readiness.
- **Most value sits where point forecasts don't work.** In W2, A-class ingredients led by large orders (lumpy,
  intermittent or only large orders) hold ~54% of medicine value; A-class smooth ingredients hold 1.4%.

| W2 segment (ABC · pattern · orders) | Ingredients | Share of value |
|---|---|---|
| A · lumpy · large-order led | 9 | 31.5% |
| A · intermittent · large-order led | 4 | 17.8% |
| A · erratic · mostly routine | 8 | 13.8% |
| A · lumpy · mostly routine | 5 | 9.1% |
| A · large orders only | 1 | 5.0% |
| B · erratic · mostly routine | 10 | 4.1% |
| B · smooth · mostly routine | 10 | 3.8% |
| B · lumpy · mostly routine | 13 | 3.7% |
| other segments | 167 | 11.4% |

Full table: [results.json](results.json); per ingredient: [ingredient_segments.csv](ingredient_segments.csv)
(generic names only; no customer data).

## Limits

Recorded financial sales, not verified unit demand or stock-outs. Generic names are catalog v2 candidates (verified by
Adrian 2026-11-20, not client-confirmed). 28.3% of value (non-medicines and unresolved generics) is outside scope.
Both windows were already inspected in earlier studies; this is retrospective. The large-order flag is the existing
₱500,000-document rule.


## Rerun after catalog reclassification — 29 November 2026

Same rules SHA (`769d5506aff8…`), same windows and cells; only the catalog changed (decisions 043–044 promoted
unclassified medicines and vitamins). Scope: 76.0% of value, 255 ingredients
(1,533 labels). C1 58.0% vs labels 13.0% — **Fail**; C2 75.9% vs labels
59.4% — **Pass**; C3 mean_6 WAPE {'erratic': 87.4, 'intermittent': 114.8, 'lumpy': 114.5, 'smooth': 49.9} — **Fail**. Outcomes are unchanged. This was the previous warehouse snapshot.

## Rerun after brand identifications — 30 November 2026

The Decision 060 catalog update increased W2 eligible sales with a resolved ingredient from ₱183,558,979.32 to ₱185,282,839.82. The prior segment table failed the gateway reconciliation. The documented runner used the same frozen cells and rules SHA (`769d5506aff8…`) with catalog CSV SHA-256 `dd892534fa978c50492ee024d6cd731a01c9f54225d6d30b5d2c85c7ef33ecac`.

The refreshed tables contain 256 candidate ingredient rows and seven check rows. The warehouse receipt and live reader both reconcile W2 to ₱185,282,839.82. C1 failed (57.3% versus labels at 13.1%), C2 passed (74.0% versus 59.5%), and C3 failed. The existing publication limits still apply. [Warehouse receipt](warehouse_receipt.json)
