# Native accessibility continuation — 31 October 2026

**Seven named research scroll regions verified on current source; FINAL QA remains open.**

Accountable QA Engineer; frontend repair/documentation performed sequentially by the same agent, self-review. [Plan](PLAN.md), [startup](startup.json), [final identity](identity.json), [incremental patch](incremental-source.patch), [commands](commands.json) and [attempts](attempts.json) bind this continuation to the dirty migration checkout. Existing dev services remain running; manage_task was unavailable, so CIM was used. No build alongside Next dev, account/CORS/source/model change, deployment, commit, push or publication. Original checkout and16 protected chapter/test files are preserved.

## Supported improvement

Native narrow-screen review found the current-research table's scroll wrapper had no explicit accessible name, region role or tabindex. This Chromium browser already auto-focused it and Right Arrow worked: `research-scroll-before.json` records width278/scrollWidth680 and scrollLeft0→53.33. It was **not** a reproduced inability to scroll in this browser.

`frontend/services/api/current-research-panel.ts` now gives the two scroll wrappers distinct fixed-origin/monthly-refresh labels, explicit region semantics/tabindex0 and focus-visible styling. Since that installer renders both current and rolling panels, it creates four named regions. `unit-research-panel.ts` names and explicitly focuses its three existing table scroll wrappers with matching styling. No table values, calculations, requests, selectors, source identity, export arithmetic or approval labels changed.

## Actual verification

| Evidence | Expected / observed result |
|---|---|
| `named-scroll-final.json` | All7 final-source regions have distinct names, role region, tabindex0, a solid computed focus outline and loaded rows. Actual Tab from the preceding summary/export control enters each wrapper; actual Right Arrow retains focus and scrolls0→53.33px. Measured viewport352×760; wrapper width278, content width680–946. Fixed/rolling monthly tables each9 rows, model tables each21; unit baseline/sensitivity4 each and predictions24. |
| `desktop-focus.json` |55 actual Overview Tab observations: navigation, filters, actions, summaries and calendar controls; no focus in inactive pages or inert navigation. Every sampled app control has a non-none outline. Immediate geometry includes smooth-scroll transients; later calendar focus was observed inside viewport. This is a sample, not the whole117-month calendar traversal. |
| `planning-focus.json` |63 saved sequential steps from Territory Scope through ordinary fields, optional-section summaries, draft/acknowledgment/actions and exit back to navigation.60 app controls, including38 inputs; collapsed optional inputs are skipped. No inactive/inert focus. The seeded first Territory Scope geometry precedes scroll settling. Development portal/BODY transition samples are retained and excluded from app outline claims. |
| `optional-input-focus.json` |10 actual Tab steps after opening the first Optional model inputs summary: all8 EOQ/lead/expiry/reference inputs, weighted-score summary, then next product's unit field. Outline present and no inactive-page focus. |
| `phone-focus.json` |11 saved phone Planning samples: shared controls, scroll region and the first product's inputs. Input focus automatically pans the wide table into the narrow visible region. Initial seeded budget position is transient; the large scroll region cannot fit wholly inside the viewport. This is not every phone input/focus path. |
| `types.log`, `lint.log` |`npx tsc --noEmit` and `npm run lint` exit0 after the final two-file repair. No production build. |
| `installer-lifetimes.json` |All13 existing production-installer configurations pass ownership, failure/recovery, source/disposal/late-response checks with modeled DOM/Chart/transport. Existing test rerun because these installers' markup changed. No numerical/all-backend/full-Python/hosted suites were repeated. |
| `final-native-state.json` |Final ready source, one style owner, no duplicate IDs, no entered Planning inputs/acknowledgment and disabled scenario export. Actual active page remains Forecast after an ineffective Overview click during viewport reset; no successful return-to-Overview claim. Normal viewport reset; temporary QA tab closed. A later fresh final-source tab independently reaches Overview ready/unscrolled with cleared inputs/acknowledgment and disabled export; `final-overview-state.json` / `final-overview.jpg`, then closed. This does not turn the earlier ineffective click into a pass. |
| `native-console.json` |Captured warn/error array empty for this tab; bounded observation only. |

Final native scroll checks followed an actual page reload after the edits. Earlier focus walks and before screenshot belong to the pre-repair phase; their scope is not relabeled as final-source coverage. The new markup does not alter Planning or Overview focus behavior, but there is no whole-application accessibility certification.

## Capture limitations and remaining owners

Fresh unscrolled `fresh-overview.jpg` shows the actual Overview with extra capture padding/scaling. Scrolled screenshots and an explicit document-coordinate clip remain clipped/blank or unsuitable for complete visual inspection. Original files are retained without image editing; no pixel-perfect or full visual signoff is claimed. The long first focus batch timed out/reset before saving and is not counted; smaller saved batches supply the actual evidence. A source-load wait and initial wrong-cwd edit attempt are retained separately in attempts.json.

The [computer-use skill](C:/Users/Adrian/.codex/plugins/cache/openai-bundled/computer-use/26.1027.30824/skills/computer-use/SKILL.md) points to bundled Windows guidance, which says: “Do not automate the ChatGPT desktop app UI or Codex CLI or Codex extensions within Windows apps.” No app-wide native fallback was used. Browser DOM/AX/focus observations do not provide an actual spoken screen-reader announcement receipt; OS preferences were not changed.

- **QA/accessibility reviewer:** complete full visual/pointer/chart/table and remaining keyboard-focus paths using a reliable capture surface, plus actual screen-reader announcements. These7 named-region checks close only their assigned behavior.
- **Identity owner/QA:** existing authorized non-Admin sessions. Only one Admin exists per user; no accounts/roles/credentials were created or changed. Synthetic matrices are not real identity/RLS acceptance.
- **Release operator/QA:** approved isolated/staging origin and actual target, current/prior final artifacts, access and recovery procedure. Prior port3101 rejection/artifacts predate these repairs; no allowlist/host/deployment/source/model switch was made. Final-source frontend/hosted/source/model/publication parity remains unverified.
- **Engineering/QA:** absent historical current/rolling numerical fixtures and broader native transport/release parity remain separate from the passing installer/native results. They were not reattempted unchanged here.

Applied guidance: refreshed worker/execution/QA/testing and frontend/UI/coding; current technology/security/analytics/DevOps/documentation/project-memory guidance reused for local ownership, source/scenario boundaries, actual execution and bounded claims. Graphs/dashboard and Documentation changed; Pipeline and Paper have no project change. Technical QA grants no data/model/publication, human or procurement approval.
