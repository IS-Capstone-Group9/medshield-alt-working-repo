import {originalItemizedFactSql, readOriginalItemizedRelease} from './originalItemizedSource'

/** Shared source contract for routine-PHP comparisons: preserve calendar and net-sales eligibility. */
export function routineSalesMonthlySql(release: Awaited<ReturnType<typeof readOriginalItemizedRelease>>) {
  return `WITH d AS (SELECT month_start, dr_number, net_sales,
    SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net
    FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible)
    SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, CAST(COUNT(*) AS STRING) AS lines,
      CAST(SUM(CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 0 ELSE net_sales END) AS STRING) AS routine_php
    FROM d GROUP BY month_start ORDER BY month_start`
}
