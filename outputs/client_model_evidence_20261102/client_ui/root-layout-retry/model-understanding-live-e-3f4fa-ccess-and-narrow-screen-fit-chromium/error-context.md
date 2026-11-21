# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: model-understanding.spec.ts >> live existing gateway evidence readouts retain scope, keyboard access and narrow-screen fit
- Location: e2e\model-understanding.spec.ts:85:1

# Error details

```
Test timeout of 300000ms exceeded.
```

```
Error: locator.click: Test timeout of 300000ms exceeded.
Call log:
  - waiting for locator('[data-dashboard-page="products"]')
    - locator resolved to <div tabindex="0" role="button" class="nav-item" data-dashboard-page="products" title="Product Prioritization" aria-label="Product Prioritization">…</div>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - element is outside of the viewport
  - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - element is outside of the viewport
    - retrying click action
      - waiting 100ms
    501 × waiting for element to be visible, enabled and stable
        - element is visible, enabled and stable
        - scrolling into view if needed
        - done scrolling
        - element is outside of the viewport
      - retrying click action
        - waiting 500ms
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]
  - alert [ref=e11]
  - generic [ref=e12]:
    - complementary [ref=e13]:
      - generic [ref=e15]:
        - img "MedShield logo" [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: MedShield
          - generic [ref=e20]: Pharma Corp.
      - navigation [ref=e21]:
        - generic [ref=e22]: Analytics
        - button "Overview" [ref=e23] [cursor=pointer]
        - button "Sales Diagnostics" [ref=e30] [cursor=pointer]
        - button "Product Prioritization" [ref=e34] [cursor=pointer]
        - button "Area Prioritization" [ref=e38] [cursor=pointer]
        - generic [ref=e43]: DSS
        - button "Forecast Modeling" [ref=e44] [cursor=pointer]
        - button "Prescriptive Planning" [ref=e47] [cursor=pointer]
        - button "Data Source" [ref=e51] [cursor=pointer]
        - button "View Sales Data" [ref=e56] [cursor=pointer]
        - button "Weather API Validation" [ref=e61] [cursor=pointer]
        - link "Itemized sales preview" [ref=e65] [cursor=pointer]:
          - /url: /itemized-preview
      - generic [ref=e70]:
        - group "Signed-in MedShield account" [ref=e72]:
          - generic [ref=e73]: MS
          - generic [ref=e74]:
            - generic [ref=e75]: Workspace access
            - generic [ref=e76]: Admin
            - generic [ref=e77]: admin@medshield.com
        - generic [ref=e80]:
          - button "Open help" [ref=e81] [cursor=pointer]
          - button "Log Out" [ref=e85] [cursor=pointer]
        - generic [ref=e89]: v2.5 Enterprise Decision Support
    - main [ref=e90]:
      - generic [ref=e92]:
        - button "Open navigation" [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Forecast Modeling
          - generic [ref=e97]: Actual sales, baseline forecasts and historical validation
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e103]:
        - region [ref=e104]:
          - paragraph [ref=e105]: Historical model-performance evaluation
          - heading "How well did the supported models predict?" [level=2] [ref=e106]
          - paragraph [ref=e107]: Check target, unit, evaluation window and actual lead. Fixed company, regional and unit research use their own controls.
          - generic [ref=e108]:
            - generic [ref=e109]:
              - term [ref=e110]: Model evaluation
              - definition [ref=e111]: "Last observed value: 32.85% historical WAPE across 3 scored observations. 3/3 displayed future months have prediction values."
            - generic [ref=e112]:
              - term [ref=e113]: Evaluation scope
              - definition [ref=e114]: "Protocol: fixed_origin_multi_step · training cutoff 2026-06 · evaluation 2026-07 to 2026-09 · 3 scored observations. Missing actuals stay unavailable."
          - group "Forecast Modeling outputs" [ref=e115]:
            - button "Download displayed summary" [ref=e116] [cursor=pointer]
            - button "Forecast evaluation CSV" [ref=e117] [cursor=pointer]
            - button "Tournament CSV" [ref=e118] [cursor=pointer]
            - button "Regional research CSV" [ref=e119] [cursor=pointer]
            - button "Unit pilot CSV" [ref=e120] [cursor=pointer]
            - button "Read forecast errors" [ref=e121] [cursor=pointer]
            - button "Inspect target dates" [ref=e122] [cursor=pointer]
          - paragraph [ref=e123]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
          - group [ref=e124]:
            - generic "How to interpret these outputs" [ref=e125] [cursor=pointer]
        - region "Current-source financial research" [ref=e126]:
          - heading "Itemized sales forecast research · Unpublished" [level=2] [ref=e127]
          - paragraph [ref=e128]: Recorded net sales in pesos · All buyers · Source through September 2026. These controls are independent of the dashboard filters. Itemized-product evidence does not establish complete company sales.
          - status [ref=e129]: Jan–Sep 2026 retrospective extension · Evaluated research; publication is not approved.
          - paragraph [ref=e130]: Contracts excluded · All buyers · Independent of Analysis filters. Errors are substantial; this reference is not approved for operational forecasting. No future projections were generated.
          - paragraph [ref=e131]: "Development-selected reference: last_value. No challenger qualifies; retain best complete benchmark candidate. The 2026 extension does not change this selection."
          - generic [ref=e132]:
            - generic [ref=e133]:
              - text: Evaluation window
              - combobox "Evaluation window" [ref=e134]:
                - option "Jan–Sep 2026 retrospective extension" [selected]
                - option "2025 retrospective audit"
            - generic [ref=e135]:
              - text: Model
              - combobox "Model" [ref=e136]:
                - option "last_value" [selected]
                - option "seasonal_naive"
                - option "mean_3"
                - option "mean_6"
                - option "ets_none"
                - option "ets_damped"
                - option "prophet_cp0.01_sp0.1"
                - option "prophet_cp0.01_sp1.0"
                - option "prophet_cp0.01_sp10.0"
                - option "prophet_cp0.05_sp0.1"
                - option "prophet_cp0.05_sp1.0"
                - option "prophet_cp0.05_sp10.0"
                - option "prophet_cp0.1_sp0.1"
                - option "prophet_cp0.1_sp1.0"
                - option "prophet_cp0.1_sp10.0"
                - option "sarima_ar_seasonal"
                - option "sarima_airline"
                - option "ridge_direct_a1"
                - option "ridge_direct_a10"
                - option "ridge_recursive_a1"
                - option "ridge_recursive_a10"
            - button "Reload research" [ref=e137] [cursor=pointer]
            - button "Export current research CSV" [ref=e138] [cursor=pointer]
          - paragraph [ref=e139]: 9/9 matched months · MAE ₱7,454,287.70 · WAPE 47.85% · Signed bias ₱-5,203,838.66. Positive bias means overprediction.
          - img "Current-source actual and candidate net sales in pesos" [ref=e141]
          - group [ref=e142]:
            - generic "Exact monthly values" [ref=e143]
          - group [ref=e144]:
            - generic "Compare all frozen models" [ref=e145]
          - group [ref=e146]:
            - generic "Source and limitations" [ref=e147]
        - region "Monthly-refresh itemized financial research" [ref=e148]:
          - heading "Monthly-refresh forecast research · Unpublished" [level=2] [ref=e149]
          - paragraph [ref=e150]: Recorded net sales in pesos · All buyers · Source through September 2026. These controls are independent of the dashboard filters. Itemized-product evidence does not establish complete company sales.
          - status [ref=e151]: Jan–Sep 2026 retrospective extension · Evaluated research; publication is not approved.
          - paragraph [ref=e152]: Monthly refits · 1 month(s) ahead · Contracts excluded · All buyers. Independent of Analysis filters. Substantial errors and underprediction remain; no operational activation.
          - paragraph [ref=e153]: "Development-selected reference: mean_6. No challenger qualifies; retain research benchmark. The 2026 extension does not change this selection. Selection used the 1-month lead; the 3-month lead is a separate guardrail."
          - generic [ref=e154]:
            - generic [ref=e155]:
              - text: Forecast lead
              - combobox "Forecast lead" [ref=e156]:
                - option "1 month ahead" [selected]
                - option "3 months ahead"
            - generic [ref=e157]:
              - text: Evaluation window
              - combobox "Evaluation window" [ref=e158]:
                - option "Jan–Sep 2026 retrospective extension" [selected]
                - option "2025 retrospective audit"
            - generic [ref=e159]:
              - text: Model
              - combobox "Model" [ref=e160]:
                - option "last_value"
                - option "seasonal_naive"
                - option "mean_3"
                - option "mean_6" [selected]
                - option "ets_none"
                - option "ets_damped"
                - option "prophet_cp0.01_sp0.1"
                - option "prophet_cp0.01_sp1.0"
                - option "prophet_cp0.01_sp10.0"
                - option "prophet_cp0.05_sp0.1"
                - option "prophet_cp0.05_sp1.0"
                - option "prophet_cp0.05_sp10.0"
                - option "prophet_cp0.1_sp0.1"
                - option "prophet_cp0.1_sp1.0"
                - option "prophet_cp0.1_sp10.0"
                - option "sarima_ar_seasonal"
                - option "sarima_airline"
                - option "ridge_direct_a1"
                - option "ridge_direct_a10"
                - option "ridge_recursive_a1"
                - option "ridge_recursive_a10"
            - button "Reload research" [ref=e161] [cursor=pointer]
            - button "Export current research CSV" [ref=e162] [cursor=pointer]
          - paragraph [ref=e163]: 9/9 matched months · MAE ₱6,150,956.93 · WAPE 39.49% · Signed bias ₱-4,316,069.24. Positive bias means overprediction.
          - img "Current-source actual and candidate net sales in pesos" [ref=e165]
          - group [ref=e166]:
            - generic "Exact monthly values" [ref=e167]
          - group [ref=e168]:
            - generic "Compare all frozen models" [ref=e169]
          - group [ref=e170]:
            - generic "Source and limitations" [ref=e171]
        - region "Lead 1, 3 and 6 PHP tournament research" [ref=e172]:
          - heading "Lead 1, 3 and 6 · PHP forecast research" [level=2] [ref=e173]
          - paragraph [ref=e174]: Recorded itemized net sales · All buyers · Contracts excluded · PHP. Independent of Analysis filters. Model execution used retained history; current Gold is checked before display. This is retrospective research, with no operational activation.
          - generic [ref=e175]:
            - generic [ref=e176]:
              - text: Research window
              - combobox "Research window" [ref=e177]:
                - 'option "Development origins: Dec 2022–Jun 2024"'
                - 'option "Retrospective audit origins: Dec 2024–Jun 2025"'
                - 'option "Inspected extension origins: Dec 2025–Mar 2026" [selected]'
            - generic [ref=e178]:
              - text: Months ahead
              - combobox "Months ahead" [ref=e179]:
                - option "1" [selected]
                - option "3"
                - option "6"
            - generic [ref=e180]:
              - text: Model
              - combobox "Model" [ref=e181]:
                - option "last_value"
                - option "seasonal_naive"
                - option "mean_3"
                - option "mean_6" [selected]
                - option "ets_none"
                - option "ets_damped"
                - option "prophet_cp0.01_sp0.1"
                - option "prophet_cp0.01_sp1.0"
                - option "prophet_cp0.01_sp10.0"
                - option "prophet_cp0.05_sp0.1"
                - option "prophet_cp0.05_sp1.0"
                - option "prophet_cp0.05_sp10.0"
                - option "prophet_cp0.1_sp0.1"
                - option "prophet_cp0.1_sp1.0"
                - option "prophet_cp0.1_sp10.0"
                - option "sarima_ar_seasonal"
                - option "sarima_airline"
                - option "ridge_direct_a1"
                - option "ridge_direct_a10"
                - option "ridge_recursive_a1"
                - option "ridge_recursive_a10"
                - option "hist_gbdt_direct"
            - button "Reload tournament research" [ref=e182] [cursor=pointer]
            - button "Export tournament review" [ref=e183] [cursor=pointer]
          - status [ref=e184]: "4/4 predictions available · 1 month(s) ahead · Inspected extension origins: Dec 2025–Mar 2026. Publication and operational approval are pending."
          - note "How to use the sales forecast evidence" [ref=e185]:
            - paragraph [ref=e186]: "Predicts monthly recorded itemized sales in pesos, not medicine units. mean 6 at 1 month(s) ahead: average absolute miss ₱6,813,187.96 across 4/4 historical predictions. Research only; future reliability is not established."
            - group [ref=e187]:
              - generic "What does this result mean for planning?" [ref=e188]
              - paragraph [ref=e189]: "Scored target months: 2026-01–2026-04; source history ends 2026-09. At this same window and lead, Last value MAE is ₱10,729,817.19 and Seasonal naive MAE is ₱7,616,794.18. Compare complete matching cases; unavailable predictions are not zero error. Development reference: mean 6 (research-rule selection only). Later audit and extension results do not select a new winner. WAPE measures total absolute error relative to actual sales; it is not a percent-correct score. This excludes contracts and does not establish complete company sales. Model owner reviews prospective errors and source coverage before any operating forecast is approved."
          - paragraph [ref=e190]: "Development-only reference for lead 1: mean_6 · RESEARCH_RULE_CHALLENGER_SELECTED. Frozen rule: MASE < 1, MAE below last-value and seasonal-naive baselines, absolute normalized bias ≤ 5%. Audit/extension results do not select a winner. Existing model selections remain unchanged."
          - paragraph [ref=e191]: MAE PHP 6,813,187.96 · WAPE 56.53% · Signed bias PHP -3,176,066.33 · MASE 1.68. Positive bias means overprediction. Origin-local seasonal-naive training scale; MASE < 1 alone does not establish holdout superiority.
          - generic "Recorded PHP sales and retrospective predictions; exact values in table" [ref=e193]
          - region "Tournament prediction table" [ref=e194]:
            - table [ref=e195]:
              - rowgroup [ref=e196]:
                - row [ref=e197]:
                  - columnheader "Origin" [ref=e198]
                  - columnheader "Target" [ref=e199]
                  - columnheader "Lead" [ref=e200]
                  - columnheader "Recorded PHP" [ref=e201]
                  - columnheader "Predicted PHP" [ref=e202]
                  - columnheader "Prediction − actual PHP" [ref=e203]
                  - columnheader "Availability" [ref=e204]
              - rowgroup [ref=e205]:
                - row [ref=e206]:
                  - cell "2025-12" [ref=e207]
                  - cell "2026-01" [ref=e208]
                  - cell "1" [ref=e209]
                  - cell "2,580,952.71" [ref=e210]
                  - cell "8,335,409.08" [ref=e211]
                  - cell "5,754,456.37" [ref=e212]
                  - cell "Retrospective prediction" [ref=e213]
                - row [ref=e214]:
                  - cell "2026-01" [ref=e215]
                  - cell "2026-02" [ref=e216]
                  - cell "1" [ref=e217]
                  - cell "17,872,095.25" [ref=e218]
                  - cell "8,198,836.73" [ref=e219]
                  - cell "-9,673,258.52" [ref=e220]
                  - cell "Retrospective prediction" [ref=e221]
                - row [ref=e222]:
                  - cell "2026-02" [ref=e223]
                  - cell "2026-03" [ref=e224]
                  - cell "1" [ref=e225]
                  - cell "8,597,855.26" [ref=e226]
                  - cell "10,117,642.14" [ref=e227]
                  - cell "1,519,786.88" [ref=e228]
                  - cell "Retrospective prediction" [ref=e229]
                - row [ref=e230]:
                  - cell "2026-03" [ref=e231]
                  - cell "2026-04" [ref=e232]
                  - cell "1" [ref=e233]
                  - cell "19,158,821.44" [ref=e234]
                  - cell "8,853,571.39" [ref=e235]
                  - cell "-10,305,250.05" [ref=e236]
                  - cell "Retrospective prediction" [ref=e237]
          - group [ref=e238]:
            - generic "All models at this window and lead" [ref=e239]
          - paragraph [ref=e240]: Gold tournament_6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Fact Delta 0 · Artifact SHA-256 6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Registration SHA-256 de9493b198e85768cbdbd42ea05ebb52618c51fd93cae020cc086d2eecc03c65 · Execution 2026-10-30T19:52:07.191736+08:00
          - paragraph [ref=e241]: New registration is not an untouched future holdout. Revised retained source has no verified historical availability vintages. No operational publication or clinical/unit/geographic approval. Retrospective target sets differ by lead; compare models within the same stage and lead. Missing Prophet dependencies remain unavailable; incomplete models cannot enter selection. Prediction minus actual is the error sign; positive bias means overprediction. PHP sales forecasts do not establish unit demand, regional coverage, procurement quantities or TP consequences. Existing operational and frozen model selections are unchanged. No future forecast or calibrated interval is supplied.
        - region "Regional PHP forecast research" [ref=e242]:
          - heading "Regional PHP · Lead 1, 3 and 6 research" [level=2] [ref=e243]
          - paragraph [ref=e244]: Confirmed delivery regions · Recorded itemized net sales · All buyers · Contracts excluded · PHP. Independent of Analysis filters. Model execution used retained history; current Gold is checked before display. This is retrospective research, with no operational activation.
          - generic [ref=e245]:
            - generic [ref=e246]:
              - text: Confirmed delivery region
              - combobox "Confirmed delivery region" [ref=e247]:
                - option "CALABARZON" [selected]
                - option "MIMAROPA"
                - option "BICOL"
            - generic [ref=e248]:
              - text: Research window
              - combobox "Research window" [ref=e249]:
                - 'option "Development origins: Dec 2022–Jun 2024"'
                - 'option "Retrospective audit origins: Dec 2024–Jun 2025"'
                - 'option "Inspected extension origins: Dec 2025–Mar 2026" [selected]'
            - generic [ref=e250]:
              - text: Months ahead
              - combobox "Months ahead" [ref=e251]:
                - option "1" [selected]
                - option "3"
                - option "6"
            - generic [ref=e252]:
              - text: Model
              - combobox "Model" [ref=e253]:
                - option "last_value"
                - option "seasonal_naive"
                - option "mean_3"
                - option "mean_6" [selected]
                - option "ets_none"
                - option "ets_damped"
                - option "prophet_cp0.01_sp0.1"
                - option "prophet_cp0.01_sp1.0"
                - option "prophet_cp0.01_sp10.0"
                - option "prophet_cp0.05_sp0.1"
                - option "prophet_cp0.05_sp1.0"
                - option "prophet_cp0.05_sp10.0"
                - option "prophet_cp0.1_sp0.1"
                - option "prophet_cp0.1_sp1.0"
                - option "prophet_cp0.1_sp10.0"
                - option "sarima_ar_seasonal"
                - option "sarima_airline"
                - option "ridge_direct_a1"
                - option "ridge_direct_a10"
                - option "ridge_recursive_a1"
                - option "ridge_recursive_a10"
                - option "hist_gbdt_direct"
            - button "Reload regional PHP research" [ref=e254] [cursor=pointer]
            - button "Export regional PHP review" [ref=e255] [cursor=pointer]
          - status [ref=e256]: "CALABARZON · 81/81 eligible months · 842 unreviewed source records in registered window · 4/4 predictions available · 1 month(s) ahead · Inspected extension origins: Dec 2025–Mar 2026. Publication and operational approval are pending."
          - paragraph [ref=e257]: "Development-only reference for lead 1: mean_6 · RESEARCH_RULE_CHALLENGER_SELECTED. Frozen rule: MASE < 1, MAE below last-value and seasonal-naive baselines, absolute normalized bias ≤ 5%. Audit/extension results do not select a winner. Existing model selections remain unchanged."
          - paragraph [ref=e258]: MAE PHP 133,903.79 · WAPE 26.14% · Signed bias PHP 47,220.69 · MASE 0.64. Positive bias means overprediction. Origin-local seasonal-naive training scale; MASE < 1 alone does not establish holdout superiority.
          - generic "Recorded PHP sales and retrospective predictions; exact values in table" [ref=e260]
          - region "Regional PHP prediction table" [ref=e261]:
            - table [ref=e262]:
              - rowgroup [ref=e263]:
                - row [ref=e264]:
                  - columnheader "Origin" [ref=e265]
                  - columnheader "Target" [ref=e266]
                  - columnheader "Lead" [ref=e267]
                  - columnheader "Recorded PHP" [ref=e268]
                  - columnheader "Predicted PHP" [ref=e269]
                  - columnheader "Prediction − actual PHP" [ref=e270]
                  - columnheader "Target source records" [ref=e271]
                  - columnheader "Target unreviewed records" [ref=e272]
                  - columnheader "Training unreviewed records" [ref=e273]
                  - columnheader "Availability" [ref=e274]
              - rowgroup [ref=e275]:
                - row [ref=e276]:
                  - cell "2025-12" [ref=e277]
                  - cell "2026-01" [ref=e278]
                  - cell "1" [ref=e279]
                  - cell "742,391.75" [ref=e280]
                  - cell "569,025.53" [ref=e281]
                  - cell "-173,366.22" [ref=e282]
                  - cell "100" [ref=e283]
                  - cell "100" [ref=e284]
                  - cell "0" [ref=e285]
                  - cell "Retrospective prediction" [ref=e286]
                - row [ref=e287]:
                  - cell "2026-01" [ref=e288]
                  - cell "2026-02" [ref=e289]
                  - cell "1" [ref=e290]
                  - cell "503,901.4" [ref=e291]
                  - cell "576,733.39" [ref=e292]
                  - cell "72,831.99" [ref=e293]
                  - cell "75" [ref=e294]
                  - cell "75" [ref=e295]
                  - cell "100" [ref=e296]
                  - cell "Retrospective prediction" [ref=e297]
                - row [ref=e298]:
                  - cell "2026-02" [ref=e299]
                  - cell "2026-03" [ref=e300]
                  - cell "1" [ref=e301]
                  - cell "455,165.3" [ref=e302]
                  - cell "558,472.46" [ref=e303]
                  - cell "103,307.16" [ref=e304]
                  - cell "78" [ref=e305]
                  - cell "78" [ref=e306]
                  - cell "175" [ref=e307]
                  - cell "Retrospective prediction" [ref=e308]
                - row [ref=e309]:
                  - cell "2026-03" [ref=e310]
                  - cell "2026-04" [ref=e311]
                  - cell "1" [ref=e312]
                  - cell "347,759.2" [ref=e313]
                  - cell "533,869.01" [ref=e314]
                  - cell "186,109.81" [ref=e315]
                  - cell "58" [ref=e316]
                  - cell "58" [ref=e317]
                  - cell "253" [ref=e318]
                  - cell "Retrospective prediction" [ref=e319]
          - group [ref=e320]:
            - generic "All models at this window and lead" [ref=e321]
          - paragraph [ref=e322]: Gold regional_php_dbb21eef89a5a90ba68460650b4490fb5c2cd5694ff95351734abaab13e92ce1 · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Fact Delta 0 · Artifact SHA-256 dbb21eef89a5a90ba68460650b4490fb5c2cd5694ff95351734abaab13e92ce1 · Mapping SHA-256 4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4 · Current monthly SHA-256 3c3732944ea115a3e12465bd48ee1d0322a503beb7c44e60a64e85b54cff586c · Registration SHA-256 f1d38b475de2190519bc104b6ce80c575d3310594816b1ed01b7f8d9363da7ae · Execution 2026-10-31T00:36:24.031533+08:00
          - paragraph [ref=e323]: Retrospective revised source; historical issue-time availability is not established. This is recorded financial activity, not unit demand, regional market completeness or procurement guidance. Registered now before these fits, after historical source inspection; no untouched prospective claim. Nominal DM p-values are exploratory, unadjusted across recipes; short cohorts remain explicit. No model activation, source mutation, calibrated intervals or future forecast issuance. Retrospective PHP research only. No territorial unit forecast, future issuance or operational activation. 842 source records in the registered CALABARZON window remain unreviewed; targets use net-eligible records only. Current revised Gold is checked; historical publication vintages are unavailable. Compare models within a lead and window. Audit and inspected extension do not select a model. Four extension origins do not establish operational superiority.
        - region "BUPIRIGHT HOSPITAL channel research review" [ref=e324]:
          - heading "BUPIRIGHT unit research · HOSPITAL channel" [level=2] [ref=e325]
          - paragraph [ref=e326]: Recorded fulfilled ampoules · Contracts excluded · Independent of Analysis filters. HOSPITAL is a recorded channel, not a verified delivery territory.
          - paragraph [ref=e327]:
            - strong [ref=e328]: Research display authorized. Operational forecasting is not approved.
            - text: No operational model is selected and no future forecast or reorder instruction is supplied.
          - status [ref=e329]: Conditional retrospective review · 6 observed target months per method · Small evaluation; no operational approval.
          - note "How to use the medicine-unit evidence" [ref=e330]:
            - paragraph [ref=e331]: "Predicts recorded fulfilled ampoules for BUPIRIGHT 4 mL in the HOSPITAL channel. Three-month mean at 1 month(s) ahead: average absolute miss 16.67 ampoules across 6 historical target months. One product/channel pilot; operational forecasting is not approved."
            - group [ref=e332]:
              - generic "What does this result mean for medicine units?" [active] [ref=e333]
              - paragraph [ref=e334]: "Scored target months: 2026-04–2026-09; source history ends 2026-09. Current chart baseline: Three-month mean; changing it only changes the historical comparison. WAPE 40.00% is aggregate absolute error relative to recorded ampoules, not percent correct. A short retrospective comparison does not establish reliability for other medicines or future months. No operational method is selected. Model owner reviews prospective errors; source owner verifies product/unit coverage and inventory, supplier, lead-time and expiry inputs before operating use."
          - generic [ref=e335]:
            - generic [ref=e336]:
              - text: Forecast lead
              - combobox "Forecast lead" [ref=e337]:
                - option "1 month ahead" [selected]
                - option "3 months ahead"
            - button "Reload comparison" [ref=e338] [cursor=pointer]
            - button "Export comparison CSV" [ref=e339] [cursor=pointer]
          - paragraph [ref=e340]: 18 contiguous months, 2025-04–2026-09. 50 source records in the full 35-observed-month scope; 13 retain unreviewed-export status. User confirmed the two labels and one-ampoule / box-of-one billing basis.
          - paragraph [ref=e341]: MAE, RMSE and bias are in ampoules. WAPE is aggregate absolute error relative to actual recorded ampoules. Positive bias means overprediction. The comparison CSV includes all four baselines at the selected lead.
          - paragraph [ref=e342]: "At 1 month ahead, Seasonal naive (12 months) had the lowest observed MAE: 13.17 ampoules across 6 scored months. This is a small conditional historical comparison, not a selected or approved forecasting method."
          - paragraph [ref=e343]: "Evaluated origins: 2026-03–2026-08; scored targets: 2026-04–2026-09. Source observations end 2026-09. December 2026 is 3 calendar months after that source endpoint, but this artifact supplies no December prediction. Lead coverage and source availability do not establish operational validity."
          - region "Unit research baseline errors" [ref=e344]:
            - table "Baseline errors by method" [ref=e345]:
              - rowgroup [ref=e346]:
                - row [ref=e347]:
                  - columnheader "Baseline" [ref=e348]
                  - columnheader "Scored months" [ref=e349]
                  - columnheader "MAE (ampoules)" [ref=e350]
                  - columnheader "RMSE (ampoules)" [ref=e351]
                  - columnheader "WAPE" [ref=e352]
                  - columnheader "Bias (ampoules)" [ref=e353]
              - rowgroup [ref=e354]:
                - row [ref=e355]:
                  - cell "Last value" [ref=e356]
                  - cell "6" [ref=e357]
                  - cell "21.67" [ref=e358]
                  - cell "24.15" [ref=e359]
                  - cell "52.00%" [ref=e360]
                  - cell "1.67" [ref=e361]
                - row [ref=e362]:
                  - cell "Three-month mean" [ref=e363]
                  - cell "6" [ref=e364]
                  - cell "16.67" [ref=e365]
                  - cell "22.93" [ref=e366]
                  - cell "40.00%" [ref=e367]
                  - cell "-1.11" [ref=e368]
                - row [ref=e369]:
                  - cell "Six-month mean" [ref=e370]
                  - cell "6" [ref=e371]
                  - cell "15.56" [ref=e372]
                  - cell "17.19" [ref=e373]
                  - cell "37.33%" [ref=e374]
                  - cell "-1.11" [ref=e375]
                - row [ref=e376]:
                  - cell "Seasonal naive (12 months)" [ref=e377]
                  - cell "6" [ref=e378]
                  - cell "13.17" [ref=e379]
                  - cell "15.39" [ref=e380]
                  - cell "31.60%" [ref=e381]
                  - cell "-4.83" [ref=e382]
          - group [ref=e383]:
            - generic "How consistent was the comparison?" [ref=e384]
          - group [ref=e385]:
            - generic "Compare recorded ampoules with a historical baseline" [ref=e386]
            - generic [ref=e387]:
              - text: Chart baseline
              - combobox "Chart baseline" [ref=e388]:
                - option "Last value"
                - option "Three-month mean" [selected]
                - option "Six-month mean"
                - option "Seasonal naive (12 months)"
            - paragraph [ref=e389]: Retrospective scored targets only. Choosing a chart baseline does not select an operational model. The exact values and errors follow below.
            - img "Recorded ampoules and Three-month mean historical predictions at lead 1; retrospective scored targets only" [ref=e391]
          - group [ref=e392]:
            - generic "Exact predictions and errors" [ref=e393]
          - group [ref=e394]:
            - generic "Source, unit evidence and limitations" [ref=e395]
        - generic [ref=e396]:
          - generic [ref=e397]:
            - generic [ref=e398]:
              - generic [ref=e399]: Monthly forecast evidence
              - generic [ref=e400]: Observed sales, historical evaluation and publication status
            - button "Export displayed evidence CSV" [ref=e401] [cursor=pointer]
          - generic [ref=e402]:
            - group "Buyer scope" [ref=e403]:
              - generic [ref=e405]:
                - generic [ref=e406] [cursor=pointer]:
                  - checkbox "All" [checked] [ref=e407]
                  - text: All
                - generic [ref=e408] [cursor=pointer]:
                  - checkbox "Government" [ref=e409]
                  - text: Government
                - generic [ref=e410] [cursor=pointer]:
                  - checkbox "Private" [ref=e411]
                  - text: Private
                - generic [ref=e412] [cursor=pointer]:
                  - checkbox "Internal" [ref=e413]
                  - text: Internal
                - generic [ref=e414] [cursor=pointer]:
                  - checkbox "Unknown" [ref=e415]
                  - text: Unknown
            - generic [ref=e416]:
              - text: Product scope
              - combobox "Product scope" [ref=e417]:
                - option "All products — revenue only" [selected]
            - generic [ref=e418]:
              - text: Target measure
              - combobox "Target measure" [ref=e419]:
                - option "Recorded net sales (₱)" [selected]
                - option "Delivered source units — eligibility required"
            - generic [ref=e420]:
              - text: Model
              - combobox "Model" [ref=e421]:
                - option "Seasonal naive"
                - option "Last observed value" [selected]
                - option "Recent mean (3 months)"
                - option "Recent mean (6 months)"
            - generic [ref=e422]:
              - text: Display window
              - combobox "Display window" [ref=e423]:
                - option "3 months from current month" [selected]
                - option "6 months from current month"
                - option "12 months from current month"
          - region "Forecast finding and evidence quality" [ref=e424]:
            - paragraph [ref=e425]: "Last observed value: 32.85% historical WAPE across 3 scored observations. 3/3 displayed future months have prediction values."
            - status [ref=e426]: Retrospective benchmark evidence · unpublished · All · All products · ₱ net sales
            - paragraph [ref=e427]: Exploratory revenue estimates · Sales outlook and revenue-budget discussion only; operational reliability is not established.
            - paragraph [ref=e428]: "Historical error: 2026-07 to 2026-09 · backtest origins: 2026-06 · actual leads: 1–3. Displayed future months have no measured error."
            - paragraph [ref=e429]: "Requested: 2026-11 – 2027-01 · Last actual: 2026-09"
          - region "Unpublished revenue baseline estimates" [ref=e430]:
            - heading "Revenue baseline estimates · Unpublished" [level=3] [ref=e431]
            - status [ref=e432]: 2026-11 – 2027-01 · Last observed value · Uses recorded sales through 2026-09. Each estimate repeats the latest recorded month’s net sales. Actuals remain unavailable; these baseline scenarios are not an approved model forecast.
            - region "Missing-month revenue estimates" [ref=e433]:
              - table "Missing-month revenue estimates" [ref=e434]:
                - rowgroup [ref=e435]:
                  - row [ref=e436]:
                    - columnheader "Month" [ref=e437]
                    - columnheader "Estimate (₱ net sales)" [ref=e438]
                    - columnheader "Evidence" [ref=e439]
                - rowgroup [ref=e440]:
                  - row [ref=e441]:
                    - rowheader "2026-11" [ref=e442]
                    - cell "26,054,378.81" [ref=e443]
                    - cell "Unpublished" [ref=e444]
                  - row [ref=e445]:
                    - rowheader "2026-12" [ref=e446]
                    - cell "26,054,378.81" [ref=e447]
                    - cell "Unpublished" [ref=e448]
                  - row [ref=e449]:
                    - rowheader "2027-01" [ref=e450]
                    - cell "26,054,378.81" [ref=e451]
                    - cell "Unpublished" [ref=e452]
          - generic [ref=e453]:
            - generic [ref=e454]:
              - generic [ref=e455]: Historical MAE
              - generic [ref=e456]: ₱7,353,357.60
              - generic [ref=e457]: Mean absolute error in target units
            - generic [ref=e458]:
              - generic [ref=e459]: Historical WAPE
              - generic [ref=e460]: 32.85%
              - generic [ref=e461]: Absolute error / absolute actuals
            - generic [ref=e462]:
              - generic [ref=e463]: Historical RMSE
              - generic [ref=e464]: ₱8,499,797.93
              - generic [ref=e465]: Root mean squared error in target units
            - generic [ref=e466]:
              - generic [ref=e467]: Historical signed bias
              - generic [ref=e468]: ₱-7,353,357.60
              - generic [ref=e469]: Mean prediction minus actual in target units
          - img "Last observed value · monthly ₱ net sales · All · All products · ₱ net sales · observed values, historical backtest and available future evidence" [ref=e471]
          - status [ref=e472]: "Chart: available actuals and predictions through 2027-01. Missing months stay blank; full requested months remain in the evidence table and CSV."
          - group [ref=e473]:
            - generic "Compare historical models" [ref=e474]
          - group [ref=e475]:
            - generic "Backtest error and bias by forecast lead" [ref=e476]
          - group [ref=e477]:
            - generic "Monthly actuals, predictions and historical errors" [ref=e478]
          - group [ref=e479]:
            - generic "Validation methods, coverage and source" [ref=e480] [cursor=pointer]
        - group [ref=e481]:
          - generic "Stored predictive research · Unpublished" [ref=e482] [cursor=pointer]
          - option "Unavailable" [selected]
          - option "Development evaluation" [selected]
          - option "Retrospective audit · Previously inspected"
          - option "Stored candidate projections"
          - option "1–3 months"
          - option "1–6 months"
          - option "1–12 months" [selected]
          - option "Unavailable" [selected]
        - group [ref=e483]:
          - generic "Disease and weather analysis · Mapping review required" [ref=e484] [cursor=pointer]
          - option "Unknown"
          - option "Government"
          - option "Private" [selected]
          - option "Internal"
          - option "Quezon" [selected]
          - option "Net sales (₱)" [selected]
          - option "Delivered quantity"
          - option "All products — revenue only" [selected]
          - option "Disease only" [selected]
          - option "Rainfall only"
          - option "Disease + rainfall"
          - option "Dengue" [selected]
          - option "Leptospirosis"
          - option "Cholera"
          - option "Typhoid Fever"
          - option "1" [selected]
          - option "2"
          - option "3"
          - option "6"
          - option "8"
          - option "12"
          - option "PAGASA via Databricks" [selected]
          - option "1" [selected]
          - option "2"
          - option "3"
          - option "6"
          - option "8"
          - option "12"
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import { tournamentUnderstanding, type TournamentResearch } from '../services/api/tournament-research'
  4   | import { abcUnderstanding } from '../services/api/abc-research-panel'
  5   | import { abcReviewView, type AbcResearch } from '../services/api/abc-research-model'
  6   | import { unitUnderstanding, type UnitResearch } from '../services/api/unit-research-panel'
  7   | import { signInToReadyDashboard } from './helpers/dashboard'
  8   | 
  9   | test('sales explanation keeps money, zero error and unavailable predictions distinct', () => {
  10  |   // Hand-solvable presentation fixture: a zero miss is available; an unfitted model is not.
  11  |   const data = {
  12  |     scope: { source_end: '2026-09' },
  13  |     groups: [
  14  |       { stage: 'development', lead_months: 1, model_id: 'last_value', mae: 0, n: 2, expected_cases: 2 },
  15  |       { stage: 'development', lead_months: 1, model_id: 'seasonal_naive', mae: 25, n: 2, expected_cases: 2 },
  16  |       { stage: 'development', lead_months: 1, model_id: 'unavailable', mae: null, n: 0, expected_cases: 2 },
  17  |     ],
  18  |     points: [
  19  |       { stage: 'development', lead_months: 1, model_id: 'last_value', target_period: '2024-02' },
  20  |       { stage: 'development', lead_months: 1, model_id: 'last_value', target_period: '2024-01' },
  21  |     ],
  22  |     selections: [{ lead_months: 1, model_id: 'seasonal_naive', status: 'NO_PROMOTION_RETAIN_BASELINE' }],
  23  |   } as TournamentResearch
  24  |   const zero = tournamentUnderstanding(data, 'development', 1, 'last_value')
  25  |   expect(zero.summary).toContain('average absolute miss ₱0.00 across 2/2')
  26  |   expect(zero.summary).toContain('pesos, not medicine units')
  27  |   expect(zero.detail).toContain('2024-01–2024-02')
  28  |   expect(zero.detail).toContain('Seasonal naive MAE is ₱25.00')
  29  |   expect(zero.detail).toContain('baseline retained; no challenger qualified')
  30  |   expect(zero.detail).toContain('not a percent-correct score')
  31  |   const missing = tournamentUnderstanding(data, 'development', 1, 'unavailable')
  32  |   expect(missing.summary).toContain('miss Unavailable across 0/2')
  33  |   expect(missing.summary).not.toContain('miss ₱0')
  34  |   expect(missing.detail).toContain('unavailable predictions are not zero error')
  35  | })
  36  | 
  37  | test('ABC explanation distinguishes class support, zero recall and an unevaluated challenger', () => {
  38  |   const group: AbcResearch['groups'][number] = { stage: 'retrospective_test_2025', model_id: 'prior_abc', cohort: 'all', samples: 4,
  39  |     coverage_of_stage: 1, class_order: ['A', 'B', 'C'], confusion_matrix: [[0, 2, 0], [0, 1, 0], [0, 0, 1]],
  40  |     macro_f1: 0.5, balanced_accuracy: 2 / 3, accuracy: 0.5, per_class: {
  41  |       A: { support: 2, predicted: 0, precision: null, recall: 0, f1: 0 },
  42  |       B: { support: 1, predicted: 3, precision: 1 / 3, recall: 1, f1: 0.5 },
  43  |       C: { support: 1, predicted: 1, precision: 1, recall: 1, f1: 1 },
  44  |     } }
  45  |   const data = { selection: { model_id: 'prior_abc', best_baseline: 'prior_abc' }, groups: [group] } as Pick<AbcResearch, 'selection' | 'groups'>
  46  |   const view = { group, status: 'evaluated', cases: [{ target_window_end: '2025-12-31' }] } as ReturnType<typeof abcReviewView>
  47  |   const evaluated = abcUnderstanding(data, 'retrospective_test_2025', 'prior_abc', 'all', view)
  48  |   expect(evaluated.summary).toContain('Carry forward prior ABC: macro-F1 0.500; A recall 0.00% across 4')
  49  |   expect(evaluated.summary).toContain('not medicine quantities or clinical priority')
  50  |   expect(evaluated.detail).toContain('2025-12-31')
  51  |   expect(evaluated.detail).toContain('do not provide calibrated confidence')
  52  |   const absent = abcUnderstanding(data, 'retrospective_test_2025', 'xgb_depth_2', 'all', { group: null, status: 'model_not_evaluated', cases: [] })
  53  |   expect(absent.summary).toContain('macro-F1 Unavailable; A recall Unavailable')
  54  |   expect(absent.summary).toContain('no result for the selected period')
  55  |   expect(absent.summary).not.toContain('0.000')
  56  |   const noA = { ...group, per_class: { ...group.per_class, A: { ...group.per_class.A, support: 0, recall: null } } }
  57  |   expect(abcUnderstanding(data, 'retrospective_test_2025', 'prior_abc', 'all', { ...view, group: noA }).summary).toContain('A recall Unavailable')
  58  | })
  59  | 
  60  | test('unit explanation uses the selected baseline and does not turn WAPE into accuracy', () => {
  61  |   const data = {
  62  |     scope: { product: 'Synthetic pilot', recorded_channel: 'HOSPITAL' }, evidence: { research_window_end: '2026-09' },
  63  |     metrics: [{ method: 'last_value', lead: 1, mae: 0, wape: null, n: 2 }, { method: 'mean_3', lead: 1, mae: 12.5, wape: 125, n: 2 }],
  64  |     points: [{ method: 'last_value', lead: 1, target_month: '2026-08' }, { method: 'mean_3', lead: 1, target_month: '2026-09' }],
  65  |   } as UnitResearch
  66  |   const zero = unitUnderstanding(data, 1, 'last_value')
  67  |   expect(zero.summary).toContain('miss 0.00 ampoules across 2')
  68  |   expect(zero.detail).toContain('WAPE Unavailable')
  69  |   const selected = unitUnderstanding(data, 1, 'mean_3')
  70  |   expect(selected.summary).toContain('Three-month mean')
  71  |   expect(selected.summary).toContain('miss 12.50 ampoules')
  72  |   expect(selected.detail).toContain('WAPE 125.00%')
  73  |   expect(selected.detail).toContain('not percent correct')
  74  |   expect(selected.detail).not.toContain('-25')
  75  |   expect(selected.summary).toContain('One product/channel pilot; operational forecasting is not approved')
  76  |   expect(selected.detail).toContain('No operational method is selected')
  77  | })
  78  | 
  79  | async function openPage(page: Page, name: string) {
  80  |   if (await page.locator('body').getAttribute('data-nav-state') === 'hidden'
  81  |     && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
> 82  |   await page.locator(`[data-dashboard-page="${name}"]`).click()
      |                                                         ^ Error: locator.click: Test timeout of 300000ms exceeded.
  83  | }
  84  | 
  85  | test('live existing gateway evidence readouts retain scope, keyboard access and narrow-screen fit', async ({ page }, info) => {
  86  |   test.skip(process.env.MEDSHIELD_MODEL_EVIDENCE_LIVE !== '1', 'Explicit local live evidence run; fixtures above require no server')
  87  |   test.setTimeout(300000)
  88  |   await signInToReadyDashboard(page)
  89  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  90  |   const abcResponse = page.waitForResponse(response => response.url().includes('/api/sales/abc-research') && response.ok())
  91  |   await openPage(page, 'products')
  92  |   const abc = await (await abcResponse).json() as AbcResearch
  93  |   await expect(page.locator('[data-abc-understandingbox]')).toBeVisible({ timeout: 90000 })
  94  |   const abcGroup = abc.groups.find(group => group.stage === 'retrospective_test_2025' && group.model_id === abc.selection.model_id && group.cohort === 'all')!
  95  |   await expect(page.locator('[data-abc-understanding]')).toContainText(`macro-F1 ${abcGroup.macro_f1!.toFixed(3)}`)
  96  |   await page.selectOption('[data-abc-model]', 'xgb_depth_2')
  97  |   await expect(page.locator('[data-abc-understanding]')).toContainText('no result for the selected period')
  98  |   await expect(page.locator('[data-abc-understanding]')).toContainText('macro-F1 Unavailable')
  99  |   await page.selectOption('[data-abc-model]', abc.selection.model_id)
  100 | 
  101 |   const tournamentResponse = page.waitForResponse(response => response.url().includes('/api/sales/tournament-research') && response.ok())
  102 |   const unitResponse = page.waitForResponse(response => response.url().includes('/api/sales/unit-baseline-research') && response.ok())
  103 |   await openPage(page, 'forecast')
  104 |   const [tournament, unit] = await Promise.all([tournamentResponse.then(r => r.json() as Promise<TournamentResearch>), unitResponse.then(r => r.json() as Promise<UnitResearch>)])
  105 |   await expect(page.locator('[data-tournament-understandingbox]')).toBeVisible({ timeout: 90000 })
  106 |   await expect(page.locator('#unitResearchUnderstandingBox')).toBeVisible({ timeout: 90000 })
  107 |   const selected = tournament.selections.find(selection => selection.lead_months === 1)!.model_id
  108 |   const group = tournament.groups.find(row => row.stage === 'inspected_extension' && row.lead_months === 1 && row.model_id === selected)!
  109 |   await expect(page.locator('[data-tournament-understanding]')).toContainText(`₱${group.mae!.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
  110 |   await page.locator('#unitResearchChartDetails > summary').click()
  111 |   await expect(page.locator('#unitResearchMethod')).toBeVisible()
  112 |   await page.selectOption('#unitResearchMethod', 'mean_3')
  113 |   const metric = unit.metrics.find(row => row.lead === 1 && row.method === 'mean_3')!
  114 |   await expect(page.locator('#unitResearchUnderstanding')).toContainText(`miss ${metric.mae.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ampoules`)
  115 | 
  116 |   const records: unknown[] = []
  117 |   for (const width of [1440, 824, 390, 320, 720]) {
  118 |     await page.setViewportSize({ width, height: 1000 })
  119 |     // A 720 CSS-pixel viewport represents reflow of a 1440px desktop at 200% browser zoom.
  120 |     for (const tab of ['products', 'forecast']) {
  121 |       await openPage(page, tab)
  122 |       const selectors = tab === 'products' ? ['[data-abc-understandingbox]'] : ['[data-tournament-understandingbox]', '#unitResearchUnderstandingBox']
  123 |       for (const selector of selectors) {
  124 |         const note = page.locator(selector)
  125 |         const summary = note.locator('summary')
  126 |         await summary.focus()
  127 |         await expect(summary).toBeFocused()
  128 |         if (!await note.locator('details').evaluate(element => (element as HTMLDetailsElement).open)) await summary.press('Enter')
  129 |         await expect(note.locator('details')).toHaveAttribute('open', '')
  130 |         const geometry = await note.evaluate(element => ({ client: element.clientWidth, content: element.scrollWidth,
  131 |           doc: document.documentElement.scrollWidth, viewport: innerWidth }))
  132 |         expect(geometry.content).toBeLessThanOrEqual(geometry.client + 1)
  133 |         expect(geometry.doc).toBeLessThanOrEqual(width + 1)
  134 |         await expect(note).toContainText('Model owner')
  135 |         records.push({ tab, selector, width, ...geometry, keyboard_open: true, zoom_scope: width === 720 ? '200% equivalent CSS viewport reflow; native browser zoom not asserted' : 'normal CSS viewport' })
  136 |       }
  137 |     }
  138 |   }
  139 |   await writeFile(info.outputPath('layout-keyboard.json'), JSON.stringify({ source: 'existing authenticated gateway/Gold', records,
  140 |     metric_assertions: ['current ABC macro-F1 and unevaluated challenger', 'current tournament selected group MAE', 'selected unit baseline MAE'], actual_client_comprehension_measured: false }, null, 2))
  141 |   await page.locator('#unitResearchUnderstandingBox').screenshot({ path: info.outputPath('unit-understanding.png') })
  142 | })
  143 | 
  144 | test('live panel failures and source changes clear all model understanding readouts', async ({ page }, info) => {
  145 |   test.skip(process.env.MEDSHIELD_MODEL_EVIDENCE_LIVE !== '1', 'Explicit local live evidence run')
  146 |   test.setTimeout(240000)
  147 |   await signInToReadyDashboard(page)
  148 |   const panels = [
  149 |     { tab: 'products', box: '[data-abc-understandingbox]', text: '[data-abc-understanding]', reload: '[data-abc-reload]', endpoint: '**/api/sales/abc-research*' },
  150 |     { tab: 'forecast', box: '[data-tournament-understandingbox]', text: '[data-tournament-understanding]', reload: '[data-tournament-reload]', endpoint: '**/api/sales/tournament-research*' },
  151 |     { tab: 'forecast', box: '#unitResearchUnderstandingBox', text: '#unitResearchUnderstanding', reload: '#unitResearchReload', endpoint: '**/api/sales/unit-baseline-research*' },
  152 |   ]
  153 |   for (const panel of panels) {
  154 |     await openPage(page, panel.tab)
  155 |     await expect(page.locator(panel.box)).toBeVisible({ timeout: 90000 })
  156 |     await page.route(panel.endpoint, route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Browser-only source failure probe"}' }))
  157 |     await page.locator(panel.reload).click()
  158 |     await expect(page.locator(panel.box)).toBeHidden()
  159 |     await expect(page.locator(panel.text)).toBeEmpty()
  160 |     await page.unroute(panel.endpoint)
  161 |     await page.locator(panel.reload).click()
  162 |     await expect(page.locator(panel.box)).toBeVisible({ timeout: 90000 })
  163 |   }
  164 |   await page.locator('.medshield-root').evaluate(root => root.dispatchEvent(new Event('medshield:source-reloaded')))
  165 |   for (const panel of panels) {
  166 |     await expect(page.locator(panel.box)).toBeHidden()
  167 |     await expect(page.locator(panel.text)).toBeEmpty()
  168 |   }
  169 |   await writeFile(info.outputPath('failure-clearing.json'), JSON.stringify({ panels_checked: 3, browser_only_503: true,
  170 |     recovered_from_real_gateway: true, source_event_clears_all: true, warehouse_disrupted: false, actual_client_comprehension_measured: false }, null, 2))
  171 | })
  172 | 
```