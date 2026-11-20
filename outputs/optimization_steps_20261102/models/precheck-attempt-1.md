# Initial evidence-check attempt

2 November 2026, Asia/Manila. Before registration/profiling, the new independent
ABC summary checker raised `ZeroDivisionError` on an empty retained cohort.
This was a new checker defect, not an ABC model/source defect. No old evidence
was edited and no profiling/accuracy result was produced by that failed attempt.

Recovery: preserve empty macro-F1/accuracy as unavailable and include every class
whose F1 denominator is defined, even when actual support is zero. Add a separate
empty/unsupported-class test, then rerun the affected checker/tests before
registration. Later receipts record actual results; this note preserves failure.
