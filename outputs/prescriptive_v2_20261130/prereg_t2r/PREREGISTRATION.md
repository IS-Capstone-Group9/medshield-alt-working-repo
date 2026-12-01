# Pre-registration: SO4 test T2R (stock value vs months-of-cover), forward hold-out

Registered 30 November 2026, before any month after September 2026 exists in the warehouse. These rules are frozen;
the SHA-256 of this file is recorded in git at registration. Nothing here authorizes procurement.

**Why:** T2 in the [13 November](../../o4_prescriptive_policy_20261113/README.md) and [30 November](../README.md) runs
failed as written: the comparison rule's search was capped at 6 months, and in the first half the rule needed 6.7.
The widened search (post hoc) favoured the policy by 34–38%. Because those months were already inspected, that cannot
count as a pass. T2R retests the corrected rule on months nobody has seen.

**Data:** Gold v2 corrected categories (or the promoted warehouse head with the same classification), medical scope
(corrected_category ≠ non_medical), eligible signed net sales, family mapping v1, exactly as in
[run.py](../run.py).

**Hold-out:** origins October 2026 onward (the first scored lead-time demand starts November 2026). Scored once, when
at least 6 hold-out origins with complete lead-time demand exist (expected mid-2027). No earlier peeking at results.

**Policy (unchanged):** for each family, demand D = mean_6, target 95% (X/Y) or 90% (Z) by prior-year XYZ class, safety
stock = target quantile of the last 24 known errors, S = (1 + L/30)·D + SS, L = 14 days.

**Comparator:** the single rule S = k·D, with one k for all families searched from 0.5 to **24** months in steps of 0.01;
the smallest k whose pooled cycle service on the hold-out reaches the policy's hold-out cycle service.

**Pass rule:** the policy's total order-up-to stock (sum of S) is at least 10% below the comparator's on the hold-out.
If no k ≤ 24 reaches the policy's service, T2R passes, and this is reported as such. If fewer than 6 scorable origins
exist by the defense, T2R is reported as **pending**, not passed.

**T3:** not retested by design. It is replaced by computing order frequency from client-supplied ordering and holding
costs (request sent with the receipt letter); without them, frequency stays a range per family.
