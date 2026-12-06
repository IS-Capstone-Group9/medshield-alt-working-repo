-- MedShield contract totals by month and stated workbook totals — 5 December 2026 (decision 075)
-- The client approved showing contract sales as totals only (amount and date) next to itemized sales on the yearly
-- performance chart, the monthly sales trend and year-over-year comparisons. Contracts stay out of forecasts, inventory,
-- products, areas and buyer sectors: they have no product, quantity, area or buyer detail (NDA). This narrows decision 026 for totals only.
-- Source: the pinned Gold contract candidates (352 rows, ₱118,330,249.95 technically eligible net sales, VERSION AS OF 0).
-- Dates are the recorded delivery dates. 42 rows sit on 31 December (2024 and 2025) and may be year-end postings,
-- so monthly placement is "as recorded", never redistributed.
-- Statements are separated by lines of ';;'. Rerunning is safe: the view is replaced, the stated table is create-only.
CREATE OR REPLACE VIEW workspace.medshield_warehouse.vw_contract_totals_monthly_v1
  COMMENT 'Contract sales totals only, by recorded month (decision 075). No product, quantity, area or buyer detail. Dates may be year-end posting dates. Not for forecasts, inventory or product analysis.'
AS
SELECT
  DATE_FORMAT(date_delivered, 'yyyy-MM') AS period,
  YEAR(date_delivered) AS calendar_year,
  COUNT(*) AS contract_rows,
  CAST(SUM(net_sales) AS DECIMAL(24,6)) AS contract_net_sales,
  SUM(CASE WHEN MONTH(date_delivered) = 12 AND DAY(date_delivered) = 31 THEN 1 ELSE 0 END) AS rows_dated_dec_31,
  'contract_totals_only' AS evidence,
  'recorded_date_may_be_posting_date' AS date_basis,
  'unavailable' AS product_breakdown,
  FALSE AS forecast_eligible,
  '075' AS decision
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_contract_candidates VERSION AS OF 0
WHERE record_kind = 'contract_summary' AND is_net_sales_technically_eligible AND date_delivered IS NOT NULL
GROUP BY 1, 2
;;
-- Company-stated yearly totals from each workbook's footer row (6 November reconciliation,
-- outputs/analytical_improvement_plan_20261106/signal_profile_controls.json). Unverified statements, not observations.
-- 2017 has no footer. Workbook years can contain records dated in another year.
CREATE TABLE IF NOT EXISTS workspace.medshield_warehouse.ref_workbook_stated_totals_v1
  COMMENT 'Company-stated net sales per source workbook footer (decision 075). Stated, unverified; reference marker only.'
AS
SELECT workbook_year, CAST(stated_net_sales AS DECIMAL(24,6)) AS stated_net_sales,
  'workbook_footer_stated_unverified' AS evidence, 'outputs/analytical_improvement_plan_20261106/signal_profile_controls.json' AS source_artifact,
  '075' AS decision
FROM VALUES
  (2018, 36965969.86), (2019, 104602158.39), (2020, 63606401.43), (2021, 78185569.26), (2022, 63416924.68),
  (2023, 74877055.93), (2024, 58731059.63), (2025, 185396821.04), (2026, 142597413.20)
  AS t(workbook_year, stated_net_sales)
;;
-- Control: must return 352 rows and 118330249.950000, matching the pinned Gold receipt.
SELECT SUM(contract_rows) AS contract_rows, CAST(SUM(contract_net_sales) AS STRING) AS contract_net_sales,
  SUM(rows_dated_dec_31) AS rows_dated_dec_31
FROM workspace.medshield_warehouse.vw_contract_totals_monthly_v1
