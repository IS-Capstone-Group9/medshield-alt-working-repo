# Area label data-quality check

29 November 2026 · Gold v0 itemized candidates (40,171 rows) and raw yearly exports 2017–2025 · read-only check

## Result

The warehouse is clean. Gold holds 22 area labels and every one maps to a standard name, province and region in
`reference_area_classification_v2` (decisions 021 and 022); zero rows are unmapped. Abbreviations are already resolved
there, e.g. `CAM SUR` → Camarines Sur (Region V), `CAM NORTE` → Camarines Norte, `LOWER CAVITE` → Cavite.

## Raw-file problems and where they went

| Problem in raw exports | Examples | Rows | Outcome |
|---|---|---|---|
| Capitalisation and trailing spaces | `Cam Sur`, `cam sur`, `GOVERNMENT `, `LAGUNA ` | many | Normalised in Gold |
| Typos | `BATNGAS`, `HOPITAL`, `LAGUMA`, `SUPPLLIES` | 5 | Every row has product `#REF!`; excluded as no-product lines (decision 029) |
| Labels outside the 22 | `LEGASPI`/`LAGASPI` (Legazpi City, Albay), `LUCENA` (Quezon), `EASTERN QUEZON` | 45 | All `#REF!` rows, 2017; excluded (decision 029) |
| Junk value | `RAKKK` | 1 | `#REF!` row; excluded |
| Blank area | 9,415 rows in 2017, 2,824 in 2024 | 12,240 | Empty spreadsheet rows; 8 have a DR and amount but product `#REF!`; excluded |

So no misspelled or non-standard area reaches analysis. The cost is that the 2017 Legazpi, Lucena and eastern Quezon
deliveries are lost with their products, not because of the area.

## Display names

The dashboard used the recorded codes as on-screen text (`CAM SUR`, `LOWER CAVITE`). On-screen names now come from
`frontend/services/api/area-names.ts` (e.g. Camarines Sur, Lower Cavite (Cavite), Government (buyer group), Office /
house accounts) in the delivery-area and catalog-area panels. Data keys, queries and CSV exports keep the recorded label.

## Open

- `MINDORO` (36 rows, ₱0.20M) and `BICOL` (332 rows, ₱1.18M) have no province; only the client can say which.
- Region names are written two ways in the warehouse: `Region IV-A (CALABARZON)` and `Region V (Bicol)`, but plain
  `MIMAROPA` (should be `Region IV-B (MIMAROPA)`). Backend code compares against these strings, so it is left as is.

Reproduce: from `backend/`, `npx tsx ../outputs/area_quality_20261129/dq_query.ts` (mapping and unmapped rows) and
`dq_query2.ts` (Gold area values).
