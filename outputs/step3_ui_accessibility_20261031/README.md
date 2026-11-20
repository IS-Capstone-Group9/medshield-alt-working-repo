# Step 3 â€” scoped UI and accessibility checks, 31 October 2026

**Engineering checks pass. Spoken screen-reader and complete human visual
acceptance remain open.** QA Engineer accountable; Frontend Engineer repairs
performed sequentially by the same agent. Self-review, not independent or client
acceptance. User requested this scoped QA step after the earlier broader QA deferral.

## Plan and acceptance

Inspect existing evidence, roles/skills, working tree and running processes;
start local services on free 3000/5000 ports; exercise responsive navigation,
expanded research/Planning, focus, unavailable/recovery behavior; repair actual
defects; rerun affected checks and record limitations. Existing prior documentation
and untracked output work were preserved. No Next production build alongside dev.

Expected example: a named research scroll region can receive keyboard focus and
pan its table. Failure example: unavailable core analytics removes stale charts
and exports, shows an explicit alert, and recovers after a browser-only override
is removed. No fallback values or actual warehouse disruption.

## Delivered repairs

- ABC, PHP tournament and regional PHP research: seven existing named scroll
  wrappers now have region semantics, making their labels valid ARIA.
- Forecast validation and external-regression details: eight overflow wrappers
  now have named region semantics and explicit keyboard focusability.
- Product charts: three supporting canvases now have meaningful accessible names.
  Scrollable product-evidence definition lists are keyboard-focusable.
- Navigation: closing navigation only moves focus to its toggle when the hidden
  drawer actually requires it. Desktop Help Escape preserves the available Help
  opener; tablet/phone Escape returns to the toggle when the drawer closes.
- Corrected an outdated 800px desktop-collapse test to the implemented 1024px
  drawer boundary; added live accessibility/focus/recovery tests and desktop
  focus-preservation regression coverage.

No analytical formula, model, source identity, role, account, CORS setting,
publication state or procurement behavior changed.

## Actual verification

[Summary](verification.json), [source identity](identity.json),
[tracked frontend patch](frontend.patch) (new test separately retained at
`frontend/e2e/step3-accessibility-live.spec.ts`) and installer receipt bind scope.
HEAD is 7ee2fd6 plus these local frontend changes and prior documentation work.

| Criterion | Result / evidence |
|---|---|
| Nine pages at 1440, 824 and 390px | PASS, 27 keyboard route/current-page and document-width checks; zero WCAG 2 A/AA and 2.1 AA tagged axe violations. `final-default-recovery/**/audit.json`, screenshots. |
| Expanded Product/Forecast at those widths | PASS, six cases; real Enter expansion, seven repaired research region names/focus/arrow-pan checks, axe and Help Tab/Shift+Tab/Escape/focus return. `expanded-final-v2/**/expanded.json`. |
| Expanded blank Planning | PASS, three widths; 90 blank product inputs each, unchecked acknowledgment, disabled export, 60 actual Tab samples in active non-inert content; zero axe violations. `planning-final/**/planning.json` and viewport screenshots. No example values entered or purchase executed. |
| Browser-only core 503/network failure | PASS, two cases; actual financial dashboard request intercepted, explicit unavailable state, no stale canvases/exports, ready state/charts restored and unavailable message removed. `recovery-verified/**/recovery.json`. No cloud outage, source identity re-audit, hosted rollback or disaster restore claim. |
| Navigation regression | PASS, nine compiled widths, including desktop focus preservation and hidden-drawer focus return. |
| Help/lifecycle regressions | PASS, isolated help keyboard contract and 13 production-installer configurations with synthetic transport/DOM. `installer-lifetimes.json`. Not real-role or live outage evidence. |
| Types and lint | PASS, final `npx tsc --noEmit` and `npm run lint`, exits 0. |
| Visual inspection | Sampled actual screenshots: phone Overview, tablet Products, phone expanded Planning. Full-page headless screenshots are retained for all default states and research expansions. Deliberate table scrolling remains; this is not every pixel, physical device or human visual acceptance. |
| Human assistive technology | NOT VERIFIED: no actual spoken announcement evidence or active Narrator/NVDA process observed. Existing AT01â€“AT10 checklist remains applicable and open. |

Commands from `frontend/` (run independently as needed):

```powershell
npx playwright test e2e/step3-accessibility-live.spec.ts --workers=1 --output=../outputs/new-step3-run
npx playwright test e2e/qa-remediation-live.spec.ts e2e/remediation-layout.spec.ts --grep 'navigation stays named|narrow descriptive' --workers=1
npx tsc --noEmit
npm run lint
```

The five new live tests passed in scoped executions after their affected fixes,
not as a freshly rerun combined suite. Navigation and narrow-filter tests also
pass separately. Final default audit is retained in a run later interrupted
after an unrelated recovery-test expectation failed; that does not erase its
completed 27-case result or turn the interrupted whole run into a pass.

## Failed attempts and evidence limits

- Native CUA initialization failed with a kernel-assets path error. Used the
  repository's Playwright Chromium tooling; no native/physical-device claim.
- Initial and expanded axe failures are preserved in `audit-initial`,
  `audit-final`, `expanded-final`; fixes were verified in later scopes.
- `expanded-repaired` was interrupted while waiting on a resize-sensitive stale
  summary locator. Final test waits for the responsive state and rediscovers
  each unopened summary; no product requirement was removed.
- Initial source-failure injection targeted obsolete `/api/monthly`; the current
  required contract is `/api/financial/dashboard`. Later recovery initially
  assumed all alert nodes disappear, although an empty validation live region
  remains mounted. Final assertion checks disappearance of the actual source
  unavailable message plus restored source readiness/charts, retaining strict
  stale-chart/export removal under failure.
- No application build, full backend/Python run, new hosted CI, data/model
  publication or objective acceptance. Step 1 hosted CI belongs to the prior
  committed revision and does not certify these unpublished patches.

Applied repository testing, frontend/UI, security, analytics, coding/stack and
documentation guidance; host computer-use guidance consulted before the native
attempt. Architecture remains Next â†’ gateway â†’ Gold, with no analytical fallback.

## Remaining owner and next action

QA/Adrian: use the existing
[screen-reader checklist](../final_qa_focus_paths_20261031/SCREEN_READER_CHECKLIST.md)
on this actual revision and record spoken results; complete human visual review.
Engineering/reviewer: publish the focused frontend changes through the existing
review process and obtain CI for the resulting revision. Identity and release
owners retain Steps 4â€“5 real-role and approved recovery-target gates. Original
objective scores and business/academic acceptance remain unchanged.
