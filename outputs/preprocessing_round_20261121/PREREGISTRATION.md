# Pre-registration: preprocessing and scale round (21 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`27cd0eea638081804142ebb06f434d5d0d1e707e728fc47289c260ca53f5801b`

Before freezing, only synthetic checks were run: each pipeline on a constant series (RAW, LOG and CAP return the level;
DEFL and WDAY scale by the index and weekday ratios), weekday counts (Jan 2024 23, Feb 2024 21), capping of a spike in a
noisy series to median + 3·1.4826·MAD, and Ridge on a near-constant series. One bug was fixed before freezing (the
LOG smearing window reached before 2020-01). No study result was viewed. Pipelines are selected on development months only;
one execution; failures are reported as failures.
