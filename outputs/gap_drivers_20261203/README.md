# Forecast gap drivers — 3 December 2026

Post-hoc explanatory analysis, **not pre-registered**. It makes no accuracy claim, changes no forecast and authorizes no procurement. Rules and formulas are in the docstring of [run.py](run.py). Results are in [results.json](results.json). Reproduce with `python -X utf8 outputs/gap_drivers_20261203/run.py`.

**Question:** when the 6-month-average peso forecast misses, does the gap come from (1) more or fewer routine orders, (2) a different value per routine order, or (3) large orders (receipts of ₱500,000 or more in the month)? The three parts sum exactly to each month's gap.

**Self-check:** view A reproduces the dashboard's Jul–Sep 2026 figure (45.6% WAPE, ₱30.6M total miss). View B reproduces the registered 33-month total-peso mean_6 figure (41.8%).

## A. Dashboard view: Jul–Sep 2026, forecast fixed at end of June

| Month | Gap | More/fewer orders | Value per order | Large orders |
|---|---|---|---|---|
| Jul | +₱12.51M | +₱1.02M (114 vs 92.5) | +₱4.11M (₱83.5k vs ₱47.4k) | +₱7.38M |
| Aug | +₱4.23M | +₱1.40M (122) | +₱2.84M (₱70.8k) | −₱0.01M |
| Sep | +₱13.88M | +₱3.01M (156) | +₱3.95M (₱72.7k) | +₱6.92M |
| **Share** | ₱30.62M | **18%** | **36%** | **47%** |

## B. Every month, rolling lead 1, 2024-01 to 2026-09 (33 months)

| Driver | Share of absolute movement | Months where it was the largest driver |
|---|---|---|
| Order count | **11.9%** | 1 of 33 |
| Value per order | **26.2%** | 7 of 33 |
| Large orders | **61.9%** | 25 of 33 |

Jul–Sep 2026 isn't unusual. Across the whole test window, the order count is the smallest source of error, and large orders are the largest. This supports decision 032: forecast activity (receipts) as a number, and plan pesos as ranges, with a separate readiness range for large orders.

## C. Why routine value rose: price, volume or mix (Jul–Sep vs Jan–Jun 2026, monthly averages)

| Driver | Effect per month |
|---|---|
| Routine sales | ₱4.39M → ₱9.83M (+₱5.44M) |
| Price (same products) | **−₱1.09M** (prices did not rise) |
| Volume (same products) | **+₱4.36M** |
| Products new to the period | +₱4.53M |
| Products that stopped | −₱2.36M |

The routine rise came from **quantity and product mix, not price**. The largest increases were SPEEDA, SHARJVAX (a vaccine), and several anti-infective and supplement lines that sold little or nothing in Jan–Jun. Product names are client data, so keep this table to internal and panel use.

## Conclusion

The Jul–Sep 2026 under-forecast came from **larger and more frequent large orders (47%)** and **higher routine quantities with new products (36%)**. More orders (18%) contributed least, and prices fell. A 6-month average can't anticipate products that hadn't started selling yet or large orders that hadn't happened. Over 33 months, large orders account for about 62% of peso forecast error.

## Limits

- Causes behind the volume and mix change are **unconfirmed**. They could include the rainy season, programme supply or account changes, but none of these can be verified within the data or under the NDA. Seasonal disease links failed registered testing (decision 017), so don't present the season as the cause.
- SPEEDA's box-vs-vial recording (decision 070) can shift value between price and volume. The totals are unaffected.
- Three months (view A) is a small sample. View B is the basis for any general statement.
