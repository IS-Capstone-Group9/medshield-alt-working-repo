# Area standardization and classification — 18 November 2026 (decision 021)

SQL: [area_classification_20261118.sql](../../databricks_updated_2/medshield_project/area_classification_20261118.sql) (also uploaded to
`/Workspace/medshield/medshield_project/`, readback identical). Runner and checks: [run.ts](run.ts). Result: [receipt.json](receipt.json), all checks passed.

## What was checked
- **Standardization.** Every original Bronze raw line (2017–2026 files, layout-specific area column) was compared with its
  pinned Gold label. The only variation was capitalisation ("Government"/"GOVERNMENT", "cavite"/"Cavite"); all raw values map
  to 22 Gold labels. No misspelled area values exist among eligible itemized lines.
- **Classification.** Each label received a province, region, buyer type and the basis for it. GOVERNMENT and HOSPITAL are
  Quezon Province for all years (client confirmation, 18 Nov 2026; client list). Labels without a stated place stay unresolved.

## Objects (workspace.medshield_warehouse)
| Object | Content |
|---|---|
| `reference_area_classification_v1` | 22 rows: label, standard label, province, territory id, region, buyer type, geography status, basis, decision |
| `vw_itemized_area_classified_v1` | Pinned itemized Gold v0 rows joined to the classification (40,171 rows, ₱638,015,351.53) |

## Result
| Geography status | Buyer type | Share of eligible net |
|---|---|---|
| Client confirmed (Quezon) | Government | 42.4% |
| Client confirmed (Quezon) | Hospital | 33.0% |
| Label is the province | Private accounts | 18.1% |
| Unresolved | Business line (Admin, Equipment, Supplies, Pharma) | 6.2% |
| Region only / unresolved / internal | Mindoro, Bicol, East, Eastern, Losses, Personal | 0.3% |

Province known: **93.6%** of eligible itemized net (was 18.1%). Quezon share by year: 28.8% (2017), 67.4% (2019), 90.9% (2023),
93.3% (2025), 98.1% (2026). Contract summaries (₱118.3M, no area) are outside this view and stay unresolved.

Open questions for the client: what ADMIN, EQUIPMENT, SUPPLIES, PHARMA, EAST and EASTERN mean and where they deliver;
whether LOSSES and PERSONAL are sales; which Mindoro province.
