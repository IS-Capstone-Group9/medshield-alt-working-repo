# WP6 retained ABC evaluation report — 30 October 2026

This packet freshly reports and independently reconciles inherited 27 October predictions. It does not refit models.

Run `python -X utf8 outputs/wp6_abc_classifier_evaluation_20261030/verify.py` from the repository root. The verifier uses separate Fraction arithmetic, checks frozen protocol/case membership and retained score consistency, checks CSV tables and reliability bins, and verifies input/code/output SHA-256 bindings.

T6.1 contains per-class metrics; T6.2 contains all four history cohorts plus all-population rows. Empty support stays unavailable. F6.1 has explicit unevaluated XGBoost held-out panels: the frozen protocol only assessed the selected baseline and majority comparator there. T6.3/F6.2 are development-validation uncalibrated reliability diagnostics; selected-baseline held-out calibration is unavailable. `inherited/` contains exact required source artifacts.

Review mode: report author self-review plus separate verification implementation. No current model reload, fitting, live warehouse query, API/UI integration, class mapping approval, or original-objective closure is claimed. Inherited limitations and baseline selection remain in results.json. Full WP6 acceptance still needs the applicable source/identity review and downstream integration; this packet alone does not satisfy every strict plan gate.

## Migration fixture recovery and unit checks

The ordinary unchanged ABC test command initially produced ten passes and seven missing-fixture errors. After explicit read-only path-rebound recovery passed, two preserved files were restored at their expected checkout paths without overwriting existing files: `outputs/original_so2_20261027/source.json` and `outputs/original_abc_protocol_20261027/protocol.json`. Exact hashes/bytes are in `fixtures-restoration.json`. The normal unchanged command then passed all 17 tests (14.631 seconds). `unit-test-verification.json` records both the initial limitation and final recovery. No model fitting occurred.
