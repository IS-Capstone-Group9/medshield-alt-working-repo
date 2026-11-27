# Client session: facilitator sheet (G03)

27 November 2026 · for the facilitator only · use with the existing [acceptance checklist](../objective5_frontend_20261124/ACCEPTANCE_CHECKLIST.md)

The checklist stays the record. Its five tasks, the blank response fields and the Data Sources survey (SUS ≥ 68) are unchanged. This sheet only helps the facilitator prepare, find each task after the 27 November changes, and check exports afterwards. **Do not read reference values to the client or answer for them.**

## Before the session

- [ ] Stop `next dev` builds in progress; confirm the gateway and dashboard run on the intended revision (record `git rev-parse HEAD` and the dirty-file list).
- [ ] Sign in with the client's own account and role, not the test account.
- [ ] Confirm the source status: Data Sources shows recorded sales through September 2026, dataset `e87cae21986d…` v0.
- [ ] Have a blank copy of the checklist record and a folder for the client's own CSV exports.

## Where each task lives now

| Task | Location after 27 November | Changed since 24 November |
|---|---|---|
| 1. Sales | Overview; Sales Analysis → Sales trend, Growth & margin | Growth & margin year table now separates "Sales with cost (value)" and "Lines with cost"; ⚠ marks coverage shifts |
| 2. Products | Product Sales → Sales summary, Find a product | Unchanged |
| 3. Areas | Sales by Area → Sales summary, Sales history, Seasonal context | Seasonal context shows each province's own rain season and "prepare by" month |
| 4. Forecast | Sales Forecasts → Outlook (Peso plan, Quarterly outlook, Order activity outlook); Past accuracy | New Peso plan card; Order activity outlook → "Past error by year" |
| 5. Planning | Inventory Planning → Seasonal plan → Build a scenario | After Calculate, "Does the plan hold if assumptions change?" appears with a CSV |

The Itemized Sales Preview page has been removed; Sales Records remains.

## Optional extra tasks (record separately; not part of the approved five)

| Task | What the client does and explains |
|---|---|
| 6. Peso plan | Read the Peso plan card. Explain why routine sales are a range and why large orders are shown as readiness, not sales. |
| 7. Seasonal preparedness | Open Seasonal plan → Medicine Outlook. Explain "How MedShield should prepare" for one medicine and what "not clinically reviewed" means. |

## Reference values for checking exports afterwards (live, 27 November 2026)

| Item | Value |
|---|---|
| Eligible net sales, Jan 2017–Sep 2026 | ₱638,015,351.53 |
| Q4 2026 routine receipts | 328.5 (278–378) |
| Q4 2026 routine sales range | ₱15.6M–₱36.8M (point ₱22.3M) |
| Large orders since Jan 2020 | 231 orders, ₱229.12M |
| Rain season (most provinces) | Oct–Dec, prepare by July (Cavite Jul–Sep, prepare by April) |

## After the session

- Record outcomes in the checklist only from what the client did and said.
- Retest any task-blocking defect and note owner and date.
- The SUS score is calculated only from the client's own survey answers.
