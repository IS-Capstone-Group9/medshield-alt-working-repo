# Isolated QA release candidate — 1 November 2026

Candidate **2ff16698f7e78828d6dbbd60b2b0c778a1e6e2a6** is published on
`codex/qa-closure-20261101`, based on `medshield/update_02` at7ee2fd6.
[Draft PR3](https://github.com/IS-Capstone-Group9/medshield-dss-project/pull/3)
targets the existing update branch. No merge,main update or deployment.

Primary Code Reviewer,with sequential DevOps/QA execution;self-review only.
Applied coding,GitHub,testing,security,frontend and DevOps skills to make a bounded
release selection and preserve unrelated work. Acceptance:exact selected files,
no unrelated ingestion code,passing isolated checks,real published SHA and honest
hosted-CI status. Source/model/business/academic acceptance is out of scope.

## Hosted CI verified

Both real GitHub runs completed successfully for the candidate SHA:

- [Push CI41221043956](https://github.com/IS-Capstone-Group9/medshield-dss-project/actions/runs/41221043956).
- [PR CI41221091850](https://github.com/IS-Capstone-Group9/medshield-dss-project/actions/runs/41221091850).

Each passes backend,frontend,Python,Docker and CI required. `github.json` retains
verified status,head SHA and job conclusions. This certifies the selected18-file
candidate,not excluded ingestion work or every dirty local file. Draft review and
remaining human/role/recovery gates remain open.

## Selection and isolation

18 source/test files contain the previously checked accessibility region/chart
names,Weather/Planning headings,desktop Help focus,narrow financial selector and
ledger amount/contrast fixes;responsive regression tests and provider/local-session
expiry tests are included. `manifest.json` lists exact paths and candidate hashes;
`candidate.patch` is the exact committed difference from the base.

The unfinished controlled-ingestion feature stays in the shared checkout. Candidate
server.ts matches base bytes exactly;new ingestion modules/notebook/mount are
excluded. Candidate role-matrix keeps expiry checks but excludes the ingestion-only
configuration assertion and related fixture environment override. Both candidate
and full-working-tree suites separately pass456 tests;counts alone do not imply
identical coverage. All other selected file bytes match the source working tree.

The candidate was constructed from a tracked HEAD archive in an isolated temporary
folder,with installed-dependency junctions and exact retained test fixtures restored
for offline tests. No local .env,credentials,business outputs or canonical/evidence
docs were bundled. The temporary folder is retained for review;do not recursively
remove dependency junction targets. Shared branch,index and dirty source remain
unchanged by candidate commit/push.

## Actual checks

- All456 candidate gateway tests pass,zero failures/skips.
- Candidate frontend types/lint and backend source types pass.
- Selected18-file hashes match;gateway implementation matches base.
- Initial default whitespace check flagged CRLF at added Windows lines. Rechecking
  with Git `cr-at-eol` plus normal blank/space checks passed without changing files.
- Normal Git publication succeeded. GitHub connector returned404 on private repo
  API calls;configured Git authentication succeeded as fallback. Credentials used
  only in memory,never saved to receipts.
- PR3 is a draft;both hosted runs are now verified successful at the exact
  candidate SHA. Credentials were never retained.

## Remaining gates

Matching hosted CI passes;do not merge before applicable reviewer assessment. No fresh Next
production build ran alongside the existing development server. Actual live browser
checks are inherited for matching frontend bytes,not a deployed-candidate test.
Original spoken AT cases remain unverified under current silent-only direction;
real missing-role/session/RLS and approved operational rollback/restore remain
open. This candidate does not include changing canonical/evidence records or grant
business/source/model/publication approval.
