# Turn record — 26 November 2026

- Summary status: recorded.
- Time: 20:55 Asia/Manila (UTC+08:00), 26 November 2026.
- Request/workstream: fix yearly Sales Analysis and the monthly measure control remaining highlighted as Net sales; Graphs/dashboard. Attached screenshots were used as evidence only.
- Outcome: work changed and verification performed. Yearly uses the shared full-width performance card; Sales measure selection updates its own button state. Monthly/yearly share the recorded-data adapter and retain independent Overview state, exact values, coverage labels and daily detail.
- Changed sources: `frontend/services/api/{performance-chart,sales-monthly-layout,sales-diagnostics-runtime,overview-analytics-runtime}.ts`, one CSS comment, focused trend/readability tests, `docs/CURRENT_STATE.md` and `docs/TESTING.md`. Existing unrelated changes were preserved. Exact delta and hashes are in this packet.
- Evidence/checks: base HEAD `987d953c5cdb927ed3cdcc33b0def539e39c091c`; two pre-fix browser failures retained; all 23 final focused Chromium cases passed. Frontend types, focused lint, generated-script binding and production build passed. Initial build EPERM was environmental and resolved by the reviewed outside-sandbox retry. Desktop/phone performance previews were self-reviewed.
- Limits: synthetic fixtures, no fresh signed-in/Gold reconciliation, full accessibility audit, deployment, remote push or new approval. `manage_task` unavailable; process/port fallback used after CIM denial. `.codex/obsidian-memory.local.json` is missing, so shared-vault notes could not be read or updated.
- Next action/owner: user reviews the updated local Sales Analysis; any signed-in acceptance/publication is separate. No implementation blocker remains for the requested fix.
