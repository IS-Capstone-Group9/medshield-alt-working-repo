# Chapter 5. Conclusions and Recommendations

## 5.1 Summary of findings

- **SO1.** Sales from 2017 to September 2026 (₱638.0M eligible net) were summarized, compared on matched periods and
  decomposed with STL where history allowed. Seasonality is weak: no product category is seasonal after correction.
  The margin fall from 2019 to 2025 is explained mainly by product mix (−17.1 of −21.3 points).
- **SO2.** Pareto, descriptive ABC and family ABC–XYZ identify products for review; the family classes passed their
  test (82% vs 60%). The XGBoost and logistic ABC classifiers did not beat the prior-year class.
- **SO3.** A simple six-month average beat more than 15 statistical and machine-learning models (lead-1 WAPE 49.7%),
  because large institutional orders dominate monthly sales. Two decision-relevant targets passed: the day-20 month-end
  estimate (28.8% vs 41.8% WAPE) and the government large-order readiness range (78–79% coverage). Disease and weather
  were tested as drivers of demand, forecast uncertainty and delivery disruption and were not supported; they now
  inform seasonal preparedness through an observed risk calendar.
- **SO4.** The data-driven stock policy reached 94.4% cycle service against a 91.1% target and held 15–52% less stock
  than a uniform months-of-cover rule across all tested lead times and service targets (simulated). Expiry reduction
  and turnover improvement could not be measured.
- **SO5.** The dashboard integrates the analyses with provenance, explicit unavailable states and exports, and adds
  decision-support panels for seasonal preparedness, readiness, model transparency, a management summary and a client
  survey.

## 5.2 Conclusions

The study delivers an evidence-bounded decision-support system and shows what MedShield's recorded sales can and
cannot support. Monthly demand is not reliably predictable from this history, and disease and weather do not move it,
because tender-driven institutional orders dominate. Within the current month and for government tenders, however,
useful predictions are possible, and the stock policy built on tested forecasts and the company's own forecast errors
needs substantially less stock than a uniform rule at the same service level. The general objective is met as a bounded
analytical and evaluation contribution. Its main findings include honest negative results, reported under rules fixed
before each test.

## 5.3 Limitations

1. **Retrospective evidence.** Every evaluated month had been inspected by earlier work. Pre-registration limits but
   cannot remove this bias. No sales after September 2026 were available, so prospective accuracy is unmeasured.
2. **Accuracy depends on the target.** Monthly company sales in pesos missed the original 10–15% error target.
   Quarterly private-account routine receipts met the registered 15% WAPE ceiling at 9.7%. The two area
   series qualified for planning under the later decision 035 threshold.
3. **Pesos, not units.** Recorded quantities do not use a consistent unit (4,504 of 5,717 labels unresolved; one label
   sold at ₱1,600 to ₱9,365 per recorded quantity within a year). Results are not purchase quantities.
4. **Operating inputs unavailable.** The company does not record supplier lead times, holding or ordering costs, or batch
   and expiry data (decision 019). Lead time and costs are cited assumption ranges; expiry exposure is not measured.
5. **Incomplete coverage.** Contract sales (₱118.3M) lack product detail and are excluded, and only 18.1% of net sales
   carry a confirmed delivery territory, which limits regional and disease-signal analysis. Province labels largely
   disappear after 2023, possibly a recording change.
6. **Candidate mappings.** The product family and therapeutic category mappings passed statistical checks but are not
   confirmed by the client's catalog owner; only about a third of labels have a generic name.
7. **Proxies.** The surge calendar uses two Metro Manila rainfall stations; the rain–disease tests use NASA POWER grid
   estimates per territory and four approved PAGASA stations, so three territories rely on modelled rainfall. Cyclone data
   cover entry into PAR, not landfall in the territory.
8. **Client and release acceptance pending.** The adviser approved the revised objectives under decision 034.
   The client usability survey, hosted deployment and an assistive-technology check are pending.

None of the results authorizes procurement or replaces business judgment.

## 5.4 Recommendations

### 5.4.1 To MedShield: records that would make the DSS operational

1. **Unit-of-measure master.** Record one billed unit and pack size per product code and use it on every invoice.
2. **Product master with generic names.** Keep the active ingredient, strength, form and PH FDA registration number for
   each product.
3. **Purchase and receiving records.** Record order date, supplier, delivery date and quantity received, so actual lead
   times replace the 7–30 day assumption.
4. **Batch and expiry tracking.** Record batch numbers and expiry dates at receiving, so expiry exposure can be measured.
5. **Order (request) dates on sales.** Recording when a customer orders, not only the delivery date, enables lead-time
   and disruption analysis.
6. **Cost parameters.** Estimate the yearly holding cost and the cost per purchase order once, so order quantities and
   frequencies use company values.
7. **Timely sales entry.** The day-20 estimate needs sales entered within days of delivery, not in monthly batches.

With these records, the existing system can recommend packs to order, measure expiry and re-run its sensitivity
analysis on real inputs without redesign.

### 5.4.2 To users of the system

| User | Recommendation |
|---|---|
| Management | Use the management summary monthly; treat the government readiness range as a minimum to be ready for, not a cap |
| Purchasing and inventory | Use recommended stock levels as a review starting point; prepare buffers for exposed categories before July to November |
| Sales | Use the late-reorder list to follow up with areas that are unusually overdue |
| Data owner | Resolve unreviewed and withheld source records; keep missing months as missing |

## 5.5 Future work

- Re-test the registered candidates (ETS, prediction ranges, TSB, the four-method blend, the growth-adjusted mean and the
  order-up-to policy) on 12 new months of sales.
- Prospective capture of forecasts to measure real-time accuracy.
- Convert stock levels into packs once unit and cost masters exist.
- Re-test weather as a driver using territory landfall tracks, order dates, buyer type and PAGASA seasonal outlooks
  known at forecast time.
- Hosted deployment, a client usability study and an assistive-technology review.
