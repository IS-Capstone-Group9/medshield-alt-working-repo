# WP3 partial retained residual review — 30 October 2026

T3.2 freshly computes robust residual z-scores over 81 retained CALABARZON monthly STL points (January 2020–September 2026), flagging 5 months at |z| > 3. T3.0 keeps missing regional fits unavailable. This packet references the existing source/analysis files without duplicating them. Residuals use the complete retrospective fitted segment and are not forecast-origin features. No cause or transaction drilldown is established.

T3.1 explicitly leaves PVM effects unavailable without a reviewed paired unit cohort. T3.3 leaves correlations unavailable without a reviewed therapeutic/provider cohort. The existing nine-label D4 mapping is preserved; no mapping acceptance or additional geography is inferred. F3.1 shows retained residuals and robust thresholds.

Run `python -X utf8 outputs/wp3_diagnostic_drivers_20261030/verify.py`. The verifier independently recomputes median/MAD/z, component reconstruction and source bindings without importing the diagnostic implementation. This is partial WP3 evidence; DR linkage, real PVM/CCF cohorts, API/UI/export parity and full acceptance remain open. Next analyst/source owner binds reviewed paired units/external joins; gateway engineering extracts version-bound DR evidence.
