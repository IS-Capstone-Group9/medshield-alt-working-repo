# Whole-catalog alias review

22 November 2026 · January 2017–September 2026 · Eligible itemized sales

The review covers all **5,623 normalized sales labels** across the five reporting categories. The conservative crosswalk assigns **5,592 provisional analysis keys**. It links 55 labels into 24 candidate groups and preserves the other labels as separate keys. Of the 24 groups, 21 use the prior same-brand medicine screen and three use narrow formatting normalization. SPEEDA and SPEEDA 2.5IU/0.5ML share a key. All proposed links in this pass were medicine labels. The other categories are included in the scan and review file.

The **902 review sets** involve **2,254 distinct labels**. Review sets can overlap. They flag shared catalog presentations or similar descriptions with the same number sequence. A shared catalog presentation can contain different brands. Similar names can retain different packs, models, or ordering details. The review queue does not alter the provisional keys and ranks sets by historical signed peso sales. The catalog has no standard presentation for **3,341** of the sold labels. The historical local identity master has zero populated canonical SKUs. The provisional count is an analysis result and the exact number of sellable SKUs remains undetermined.

## Files

- [Product crosswalk](product-crosswalk.csv) preserves every original normalized label, category, proposed analysis key, match basis, catalog evidence and observed sales scope.
- [Review queue](review-queue.csv) lists unresolved matches across all categories, including medical supplies and equipment.
- [Monthly peso sales](monthly-peso-sales.csv) aggregates sales by proposed key, month, and the original large-document flag. Signed net sales and original line counts reconcile to the source. Absent months remain absent.
- [Summary and input hashes](results.json) bind the counts to the retained fact and catalog.

The screen reuses the same-brand pilot for supported medicine links. Its formatting rule adjusts spacing around slashes, parentheses and recognized units, and normalizes equivalent quote and dash glyphs. It preserves the order of words, all numbers, and package details. Case and ordinary spacing already reflect the source normalization. It applies no other links automatically. Packaging and sellable identity require the separate approvals in the [product catalog contract](../../docs/PRODUCT_CATALOG.md#resolution-and-validation).

Run `python -B -X utf8 outputs/whole_catalog_alias_review_20261122/run.py` and `python -B -X utf8 outputs/whole_catalog_alias_review_20261122/verify.py` from the repo root. The verifier reconstructs 21,662 grouped month/order cells from source, including all 39,286 eligible source lines and ₱638,015,351.53 signed net. It also checks that numeric size, decimal strength and pack distinctions survive formatting. The crosswalk and monthly series are offline deliverables. Operational SKU identity, billing-unit conversions, forecast promotion and dashboard publication are unchanged.
