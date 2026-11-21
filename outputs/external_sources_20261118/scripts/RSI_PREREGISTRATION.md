# Pre-registration — MedShield RSI v1 validation (18 November 2026)

RSI v1 construction: docstring of [build.py](build.py), SHA-256 `f45ea7d80b6141fbd75e9939b43b3dff91b10dcdc07295fcbc22da8d88ce1776` (fixed before any disease comparison).
Validation rules: docstring of [validate_rsi.py](validate_rsi.py), SHA-256, committed **before the first execution**:

`cd5610b26d9163aad53ba9aa7c27df911b7de296a08618025c4cb4fccc96ca68`

Check 1: agreement with approved PAGASA station rainfall (rho >= 0.5, seasonal cycle removed). Check 2: RSI v1 → leptospirosis
and dengue one month later, within territory and year (both positive, Holm p < 0.05). Comparison with the old proxy reported.
