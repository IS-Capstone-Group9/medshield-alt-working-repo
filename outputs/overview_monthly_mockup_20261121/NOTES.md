# Overview · Monthly · design mockup (for review; the app is unchanged)

Open [index.html](index.html) in a browser: the desktop (1440 px), phone (390 px) and full-history frames are live.
The measure switch (Net sales / Gross profit / Gross margin), the keyboard-focus exact values and "View monthly values" work.
Exports: [desktop-1440.png](desktop-1440.png), [mobile-390.png](mobile-390.png), [full-history.png](full-history.png), [state-gross-margin.png](state-gross-margin.png).

## Main decisions
- One finding, one place: the KPI strip holds sales, growth, latest margin and coverage once; the sector total appears once; the chart carries one annotation (September).
- "Monthly performance" is full width and shows one measure at a time. 2026 is columns; 2025 is a thin dashed line with a white halo and hollow markers so it stays readable where it crosses the columns.
- Filters sit beside the title on desktop (date range, interval, buyer sector) with Monthly visibly selected; on phones one Filters control keeps dates, interval and sector in its summary line.
- Status labels are short and appear once: "Candidate data · Approval pending" beside the scope, "Mapping under review" in the sector header.
- Sector bars share one peso scale and a zero line (increases right, decreases left, small negative bar kept proportional); each amount appears once. Percentages, mapping notes and CSV go behind "View sector details".
- Supporting views are three single-purpose rows; forecast evidence and disease/weather planning are labelled separately.
- Full history plots every month with year labels only, hatched gaps for months without records, a pale amber band for the partial year, and a range strip for narrowing.

## Values: verified and not verified
Verified today against the pinned Gold table: all 2025 and 2026 monthly net sales, gross profit and gross margin; Jan–Sep totals (₱140.2M and ₱64.5M, +117.4%); September 2026 net sales (₱26.05M) and gross margin (47.1%); the 117-month history with 10 months without records.
Not independently queried: the buyer-sector split (taken from your screenshot; it sums to the verified +₱75.7M, but it depends on the buyer mapping under review). "Estimates unavailable" and "November season watch" are illustrative source states. The range strip in the history frame is a static picture.

## Colour checks (dataviz validator)
- Blue columns vs the slate dashed 2025 line fail the colour-only floor (ΔE 9.5 vs 15); they are separated by form (solid vs dashed, hollow markers, white halo), direct legend labels and tooltips.
- Green vs red passes normal vision but warns for red-green colour blindness (ΔE 7.1); every value also carries a +/− sign, a bar direction and a label.

## Open questions
1. The current interval control offers Automatic, Monthly and Yearly; the mockup shows Yearly and Monthly. Keep Automatic?
2. Monthly gross profit for Jan–Sep 2026 is in the data, but gross margin is low in Aug 2026 (26.3%); the chart shows it as recorded without comment. Add a note?
