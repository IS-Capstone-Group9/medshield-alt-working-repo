// Auto-generated from outputs/prescriptive_unit_cost_reference_20261117/family_unit_cost_reference.json
// SHA-256: 49a71278ee5ec04af6d6fb7eccd1aa6edf0361880da048700f9690309fb160fd

export type UnitReferenceTier =
  | 'confirmed_scope'
  | 'catalog_single_container'
  | 'catalog_multi_container'
  | 'historical_modal_cp'
  | 'unresolved'

export type FamilyUnitCostEntry = {
  cost_share: number
  cost_basis: 'recorded_family_tp' | 'company_average_0.4097'
  monthly_demand_recorded_qty: number | null
  tier: UnitReferenceTier
  badge: string
  presentation: string
  reference_price_php: number | null
  units_per_pack: number | null
}

export type ProductScenarioReferenceEntry = {
  monthly_recorded_qty: number | null
  observed_months_12m: number
  median_tp_php: number | null
  median_cp_php: number | null
  assumed_units_per_pack: number
  assumed_pack_cost_php: number
  assumed_unit_label: string
  reference_basis: string
}

export const PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256 = '49a71278ee5ec04af6d6fb7eccd1aa6edf0361880da048700f9690309fb160fd' as const
export const DEFAULT_COMPANY_COST_SHARE = 0.4097 as const

export const FAMILY_UNIT_COST_REFERENCE: Record<string, FamilyUnitCostEntry> = {
  "ABHAY TOX": {
    "cost_share": 0.5694,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1753.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱103.64 per vial (billing unit unverified)",
    "reference_price_php": 103.64,
    "units_per_pack": 1
  },
  "AFENAX": {
    "cost_share": 0.3256,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 20.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,980.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1980.0,
    "units_per_pack": 1
  },
  "AMINOSTERIL": {
    "cost_share": 0.692,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 16.67,
    "tier": "unresolved",
    "badge": "Peso value only",
    "presentation": "No repeated unit price or catalog pack match",
    "reference_price_php": null,
    "units_per_pack": null
  },
  "ANTIZOAL": {
    "cost_share": 0.2684,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 3066.67,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Vials (IV) (₱120.00/pack)",
    "reference_price_php": 120.0,
    "units_per_pack": 1
  },
  "AZCORE": {
    "cost_share": 0.2495,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 831.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱3,825.00 per tablet (billing unit unverified)",
    "reference_price_php": 3825.0,
    "units_per_pack": 1
  },
  "BENERVA PLUS": {
    "cost_share": 0.4123,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 316.17,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,200.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1200.0,
    "units_per_pack": 1
  },
  "BETZINE": {
    "cost_share": 0.2335,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 417.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,577.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1577.0,
    "units_per_pack": 1
  },
  "BLESOFOXITIN": {
    "cost_share": 0.4652,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 185.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱500.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 500.0,
    "units_per_pack": 1
  },
  "BUPIRIGHT": {
    "cost_share": 0.3577,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 438.33,
    "tier": "confirmed_scope",
    "badge": "Confirmed scope (HOSPITAL)",
    "presentation": "1 ampoule/box (confirmed HOSPITAL scope, ₱620 modal CP)",
    "reference_price_php": 620.0,
    "units_per_pack": 1
  },
  "CARVIDA": {
    "cost_share": 0.2522,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 5.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱528.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 528.0,
    "units_per_pack": 1
  },
  "CELEKOP": {
    "cost_share": 0.2447,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 8385.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱3.67 per recorded unit (billing unit unverified)",
    "reference_price_php": 3.67,
    "units_per_pack": 1
  },
  "CENDALEX": {
    "cost_share": 0.2788,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 16.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,100.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1100.0,
    "units_per_pack": 1
  },
  "CIPROGYL": {
    "cost_share": 0.6809,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 50.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱36.62 per recorded unit (billing unit unverified)",
    "reference_price_php": 36.62,
    "units_per_pack": 1
  },
  "CIUMADE": {
    "cost_share": 0.5828,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 28.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱678.57 per recorded unit (billing unit unverified)",
    "reference_price_php": 678.57,
    "units_per_pack": 1
  },
  "CLINDATEC": {
    "cost_share": 0.6299,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 780.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱87.32 per recorded unit (billing unit unverified)",
    "reference_price_php": 87.32,
    "units_per_pack": 1
  },
  "CLOVAS": {
    "cost_share": 0.2789,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 9.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,350.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1350.0,
    "units_per_pack": 1
  },
  "CLOXANE": {
    "cost_share": 0.4334,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 3667.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱800.00 per capsule (billing unit unverified)",
    "reference_price_php": 800.0,
    "units_per_pack": 1
  },
  "CORPILYN": {
    "cost_share": 0.5279,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1771.67,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Vials (IM/IV) (₱960.00/pack, ₱96.00/each)",
    "reference_price_php": 960.0,
    "units_per_pack": 10
  },
  "CORSIN": {
    "cost_share": 0.4828,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1666.67,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Ampules (₱185.50/pack)",
    "reference_price_php": 185.5,
    "units_per_pack": 1
  },
  "DIUFED": {
    "cost_share": 0.5787,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1.17,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱81.70 per recorded unit (billing unit unverified)",
    "reference_price_php": 81.7,
    "units_per_pack": 1
  },
  "DOLOGESIC": {
    "cost_share": 0.2599,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 15.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,080.00 per tablet (billing unit unverified)",
    "reference_price_php": 1080.0,
    "units_per_pack": 1
  },
  "ECG MACHINE": {
    "cost_share": 0.5987,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 0.17,
    "tier": "unresolved",
    "badge": "Peso value only",
    "presentation": "No repeated unit price or catalog pack match",
    "reference_price_php": null,
    "units_per_pack": null
  },
  "ELECTAB": {
    "cost_share": 0.2818,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 166.67,
    "tier": "unresolved",
    "badge": "Peso value only",
    "presentation": "No repeated unit price or catalog pack match",
    "reference_price_php": null,
    "units_per_pack": null
  },
  "EMZART": {
    "cost_share": 0.3115,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 58.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱548.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 548.0,
    "units_per_pack": 1
  },
  "ENDOPROST": {
    "cost_share": 0.502,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 48.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,980.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1980.0,
    "units_per_pack": 1
  },
  "ENHAMOX": {
    "cost_share": 0.3586,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 513.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱3,600.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 3600.0,
    "units_per_pack": 1
  },
  "EPIX": {
    "cost_share": 0.2462,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1691.17,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Ampules (IM/SC) (₱1,200.00/pack, ₱120.00/each)",
    "reference_price_php": 1200.0,
    "units_per_pack": 10
  },
  "EPOGEN": {
    "cost_share": 0.6065,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 8.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱591.55 per recorded unit (billing unit unverified)",
    "reference_price_php": 591.55,
    "units_per_pack": 1
  },
  "EVAPROST": {
    "cost_share": 0.5065,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 40.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱9,600.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 9600.0,
    "units_per_pack": 1
  },
  "EXECORE": {
    "cost_share": 0.416,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 85.17,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱3,400.00 per tablet (billing unit unverified)",
    "reference_price_php": 3400.0,
    "units_per_pack": 1
  },
  "FLUCYSTEINE": {
    "cost_share": 0.4934,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 871.17,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱190.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 190.0,
    "units_per_pack": 1
  },
  "GLOVEDOL": {
    "cost_share": 0.2044,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 5100.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱497.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 497.0,
    "units_per_pack": 1
  },
  "GLOVES": {
    "cost_share": 0.8041,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 15.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱390.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 390.0,
    "units_per_pack": 1
  },
  "HAIXONE": {
    "cost_share": 0.5101,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1783.33,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Vials (₱120.00/pack)",
    "reference_price_php": 120.0,
    "units_per_pack": 1
  },
  "HYCLENS WOUND CARE": {
    "cost_share": 0.4366,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 136.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱280.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 280.0,
    "units_per_pack": 1
  },
  "HYDROCORTIBAS": {
    "cost_share": 0.6868,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 233.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱352.10 per vial (billing unit unverified)",
    "reference_price_php": 352.1,
    "units_per_pack": 1
  },
  "HYOSAPH": {
    "cost_share": 0.4794,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 361.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱590.00 per tablet (billing unit unverified)",
    "reference_price_php": 590.0,
    "units_per_pack": 1
  },
  "HYTRIX": {
    "cost_share": 0.613,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1416.67,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Vials (IM/IV) (₱2,116.00/pack, ₱211.60/each)",
    "reference_price_php": 2116.0,
    "units_per_pack": 10
  },
  "IV CANNULA": {
    "cost_share": 0.2757,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 4345.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱6,100.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 6100.0,
    "units_per_pack": 1
  },
  "K LYTE": {
    "cost_share": 0.8283,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 111.17,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,500.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1500.0,
    "units_per_pack": 1
  },
  "KOVENT SF": {
    "cost_share": 0.6285,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 25.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱496.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 496.0,
    "units_per_pack": 1
  },
  "KZIDINE": {
    "cost_share": 0.5495,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 36.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,350.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1350.0,
    "units_per_pack": 1
  },
  "LAZICARE": {
    "cost_share": 0.5083,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 5318.33,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Ampules (IM/IV) (₱1,200.00/pack, ₱120.00/each)",
    "reference_price_php": 1200.0,
    "units_per_pack": 10
  },
  "LOMOH": {
    "cost_share": 0.4653,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 284.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱619.72 per recorded unit (billing unit unverified)",
    "reference_price_php": 619.72,
    "units_per_pack": 1
  },
  "MATERNITY PADS": {
    "cost_share": 0.6668,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 100.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱90.16 per recorded unit (billing unit unverified)",
    "reference_price_php": 90.16,
    "units_per_pack": 1
  },
  "MORNEM": {
    "cost_share": 0.5061,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 592.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱345.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 345.0,
    "units_per_pack": 1
  },
  "MUCOLIFAR": {
    "cost_share": 0.2897,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 84.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱3,500.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 3500.0,
    "units_per_pack": 1
  },
  "OLXARIN": {
    "cost_share": 0.3804,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 25.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,239.44 per recorded unit (billing unit unverified)",
    "reference_price_php": 1239.44,
    "units_per_pack": 1
  },
  "OMCARE": {
    "cost_share": 0.4694,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 935.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱2,550.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 2550.0,
    "units_per_pack": 1
  },
  "OPREX": {
    "cost_share": 0.4732,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1407.83,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Vials (₱120.00/pack)",
    "reference_price_php": 120.0,
    "units_per_pack": 1
  },
  "PHYTOBAS": {
    "cost_share": 0.1762,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 401.83,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Ampules (₱760.00/pack, ₱76.00/each)",
    "reference_price_php": 760.0,
    "units_per_pack": 10
  },
  "RAXIDINE": {
    "cost_share": 0.1569,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 150.83,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Ampules (IM/IV) (₱740.00/pack, ₱74.00/each)",
    "reference_price_php": 740.0,
    "units_per_pack": 10
  },
  "RECORMON": {
    "cost_share": 0.7115,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 17.0,
    "tier": "unresolved",
    "badge": "Peso value only",
    "presentation": "No repeated unit price or catalog pack match",
    "reference_price_php": null,
    "units_per_pack": null
  },
  "RELAXSAPH": {
    "cost_share": 0.3057,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 11418.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱28.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 28.0,
    "units_per_pack": 1
  },
  "ROSVA": {
    "cost_share": 0.2759,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 0.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,090.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1090.0,
    "units_per_pack": 1
  },
  "SANOMAX FA": {
    "cost_share": 0.6037,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 20.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱857.14 per recorded unit (billing unit unverified)",
    "reference_price_php": 857.14,
    "units_per_pack": 1
  },
  "SOLVAPRINE": {
    "cost_share": 0.2125,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 5.83,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱671.43 per recorded unit (billing unit unverified)",
    "reference_price_php": 671.43,
    "units_per_pack": 1
  },
  "SPEEDA": {
    "cost_share": 0.5738,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 1991.67,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱1,600.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 1600.0,
    "units_per_pack": 1
  },
  "SPINAL NEEDLE": {
    "cost_share": 0.3666,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 233.33,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱9,859.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 9859.0,
    "units_per_pack": 1
  },
  "TAZACIN": {
    "cost_share": 0.2087,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 71.67,
    "tier": "catalog_multi_container",
    "badge": "2026 Price List (10/pack)",
    "presentation": "Box of 10's · Vials (₱4,550.00/pack, ₱455.00/each)",
    "reference_price_php": 4550.0,
    "units_per_pack": 10
  },
  "TRIDEN": {
    "cost_share": 0.304,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 4.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱2,560.00 per tablet (billing unit unverified)",
    "reference_price_php": 2560.0,
    "units_per_pack": 1
  },
  "TRIZEF": {
    "cost_share": 0.2248,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 0.5,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱5,400.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 5400.0,
    "units_per_pack": 1
  },
  "ZEFTACARE": {
    "cost_share": 0.6019,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 138.33,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Vials (IM/IV) (₱165.00/pack)",
    "reference_price_php": 165.0,
    "units_per_pack": 1
  },
  "ZELEX": {
    "cost_share": 0.3402,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 6.0,
    "tier": "historical_modal_cp",
    "badge": "Historical modal CP",
    "presentation": "Modal CP ₱2,250.00 per recorded unit (billing unit unverified)",
    "reference_price_php": 2250.0,
    "units_per_pack": 1
  },
  "ZINACARE": {
    "cost_share": 0.4129,
    "cost_basis": "recorded_family_tp",
    "monthly_demand_recorded_qty": 6066.67,
    "tier": "catalog_single_container",
    "badge": "2026 Price List (1/pack)",
    "presentation": "Box of 1's · Vials (IM/IV) (₱120.00/pack)",
    "reference_price_php": 120.0,
    "units_per_pack": 1
  }
}

export const PRODUCT_SCENARIO_REFERENCE: Record<string, ProductScenarioReferenceEntry> = {
  "SPEEDA": {
    "monthly_recorded_qty": 1750.0,
    "observed_months_12m": 7,
    "median_tp_php": 920.0,
    "median_cp_php": 1600.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 920.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SHARJVAX": {
    "monthly_recorded_qty": 5218.71,
    "observed_months_12m": 7,
    "median_tp_php": 115.0,
    "median_cp_php": 275.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 115.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SEROALBUMIN": {
    "monthly_recorded_qty": 424.0,
    "observed_months_12m": 4,
    "median_tp_php": 2750.0,
    "median_cp_php": 5090.91,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 2750.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SHARJVAX 1500IU/0.7ML": {
    "monthly_recorded_qty": 8195.0,
    "observed_months_12m": 2,
    "median_tp_php": 115.0,
    "median_cp_php": 275.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 115.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "MONOWEL 1G IV": {
    "monthly_recorded_qty": 3000.0,
    "observed_months_12m": 2,
    "median_tp_php": null,
    "median_cp_php": 644.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 644.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "CEFOXITIN": {
    "monthly_recorded_qty": 2500.0,
    "observed_months_12m": 2,
    "median_tp_php": 458.77,
    "median_cp_php": 619.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 458.77,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "RABIES VACCINE": {
    "monthly_recorded_qty": 500.0,
    "observed_months_12m": 3,
    "median_tp_php": 896.0,
    "median_cp_php": 1600.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 896.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "RELAXSAPH": {
    "monthly_recorded_qty": 13702.0,
    "observed_months_12m": 5,
    "median_tp_php": 8.83,
    "median_cp_php": 28.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 8.83,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ZINACARE": {
    "monthly_recorded_qty": 9100.0,
    "observed_months_12m": 4,
    "median_tp_php": 26.0,
    "median_cp_php": 49.3,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 26.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "DALAMYCIN": {
    "monthly_recorded_qty": 2906.0,
    "observed_months_12m": 5,
    "median_tp_php": 47.0,
    "median_cp_php": 119.72,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 47.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "MORNEM": {
    "monthly_recorded_qty": 1163.75,
    "observed_months_12m": 4,
    "median_tp_php": 160.0,
    "median_cp_php": 345.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 160.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "RICE": {
    "monthly_recorded_qty": 745.0,
    "observed_months_12m": 1,
    "median_tp_php": 2080.0,
    "median_cp_php": 1999.75,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 2080.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ZINACARE 750MG W/ DILUENT": {
    "monthly_recorded_qty": 10033.33,
    "observed_months_12m": 3,
    "median_tp_php": 26.0,
    "median_cp_php": 49.3,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 26.0,
    "assumed_unit_label": "vials",
    "reference_basis": "2026 Price List (Box of 1's) + recorded TP"
  },
  "LEVETROY": {
    "monthly_recorded_qty": 591.0,
    "observed_months_12m": 2,
    "median_tp_php": 210.0,
    "median_cp_php": 1126.76,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 210.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "TAMPARIN": {
    "monthly_recorded_qty": 1049.0,
    "observed_months_12m": 2,
    "median_tp_php": 315.0,
    "median_cp_php": 619.72,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 315.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "HAIXONE": {
    "monthly_recorded_qty": 4216.67,
    "observed_months_12m": 6,
    "median_tp_php": 26.0,
    "median_cp_php": 50.7,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 26.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CARDIMICA": {
    "monthly_recorded_qty": 1180.0,
    "observed_months_12m": 7,
    "median_tp_php": 72.0,
    "median_cp_php": 154.93,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 72.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "XED": {
    "monthly_recorded_qty": 5215.0,
    "observed_months_12m": 4,
    "median_tp_php": 18.0,
    "median_cp_php": 58.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 18.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "OMCARE 40MG WITH DILUENT": {
    "monthly_recorded_qty": 6670.0,
    "observed_months_12m": 3,
    "median_tp_php": 24.0,
    "median_cp_php": 60.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 24.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ECG THERMAL PAPER": {
    "monthly_recorded_qty": 600.0,
    "observed_months_12m": 1,
    "median_tp_php": 1000.0,
    "median_cp_php": 1998.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 1000.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SPEEDA 2.5IU/0.5ML": {
    "monthly_recorded_qty": 80.0,
    "observed_months_12m": 2,
    "median_tp_php": 4750.0,
    "median_cp_php": 8167.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 4750.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "EPOGEN 4000IU/0.4ML": {
    "monthly_recorded_qty": 1905.0,
    "observed_months_12m": 1,
    "median_tp_php": 360.0,
    "median_cp_php": 591.55,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 360.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ID IM": {
    "monthly_recorded_qty": 700.0,
    "observed_months_12m": 1,
    "median_tp_php": 800.0,
    "median_cp_php": 1600.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 800.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "LOMOH-60 60MG/0.6ML": {
    "monthly_recorded_qty": 1070.0,
    "observed_months_12m": 1,
    "median_tp_php": 395.0,
    "median_cp_php": 1042.25,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 395.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ABHAY-TOX": {
    "monthly_recorded_qty": 2104.0,
    "observed_months_12m": 5,
    "median_tp_php": 56.0,
    "median_cp_php": 103.64,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 56.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "DROXISUR": {
    "monthly_recorded_qty": 2235.0,
    "observed_months_12m": 6,
    "median_tp_php": 55.0,
    "median_cp_php": 120.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 55.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "FERGLOBIN 250MG": {
    "monthly_recorded_qty": 300.0,
    "observed_months_12m": 1,
    "median_tp_php": 325.0,
    "median_cp_php": 3245.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 325.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "BUPIRIGHT": {
    "monthly_recorded_qty": 438.33,
    "observed_months_12m": 6,
    "median_tp_php": 185.0,
    "median_cp_php": 336.36,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 185.0,
    "assumed_unit_label": "ampoules",
    "reference_basis": "Confirmed HOSPITAL scope (1 ampoule/box) + recorded median TP"
  },
  "ABHAY-TOX 40IU/0.5ML VIAL": {
    "monthly_recorded_qty": 2864.0,
    "observed_months_12m": 3,
    "median_tp_php": 56.0,
    "median_cp_php": 103.64,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 56.0,
    "assumed_unit_label": "vial",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "MATERNITY PADS 8S (MAXIFREE)": {
    "monthly_recorded_qty": 5000.0,
    "observed_months_12m": 2,
    "median_tp_php": 60.0,
    "median_cp_php": 90.16,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 60.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CLINTOP": {
    "monthly_recorded_qty": 4300.0,
    "observed_months_12m": 3,
    "median_tp_php": 3.2,
    "median_cp_php": 4.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 3.2,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CORSIN": {
    "monthly_recorded_qty": 10000.0,
    "observed_months_12m": 1,
    "median_tp_php": 52.0,
    "median_cp_php": 87.32,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 52.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "HYTRIX": {
    "monthly_recorded_qty": 6070.0,
    "observed_months_12m": 4,
    "median_tp_php": 24.0,
    "median_cp_php": 35.21,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 24.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ACTIVE SPEAKER 15\"\" JBL EON 1300 WATTS": {
    "monthly_recorded_qty": 1.0,
    "observed_months_12m": 1,
    "median_tp_php": 439680.0,
    "median_cp_php": 847000.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 439680.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "WALL FAN HEAVY DUTY": {
    "monthly_recorded_qty": 177.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 4730.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 4730.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "GOPERISONE": {
    "monthly_recorded_qty": 2322.5,
    "observed_months_12m": 8,
    "median_tp_php": 11.8,
    "median_cp_php": 44.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 11.8,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "NEVUZAL": {
    "monthly_recorded_qty": 4851.67,
    "observed_months_12m": 6,
    "median_tp_php": 4.5,
    "median_cp_php": 28.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 4.5,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "GENVAC-PEPIA": {
    "monthly_recorded_qty": 970.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 809.75,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 809.75,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "OMERECID": {
    "monthly_recorded_qty": 13018.0,
    "observed_months_12m": 1,
    "median_tp_php": 30.0,
    "median_cp_php": 60.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 30.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "MORNEM 500MG": {
    "monthly_recorded_qty": 2600.0,
    "observed_months_12m": 1,
    "median_tp_php": 160.0,
    "median_cp_php": 345.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 160.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SHOES": {
    "monthly_recorded_qty": 735.0,
    "observed_months_12m": 1,
    "median_tp_php": 1805.4,
    "median_cp_php": 898.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 1805.4,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ANTIZOAL": {
    "monthly_recorded_qty": 3233.33,
    "observed_months_12m": 6,
    "median_tp_php": 15.0,
    "median_cp_php": 29.09,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 15.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "LOMOH 40": {
    "monthly_recorded_qty": 499.0,
    "observed_months_12m": 2,
    "median_tp_php": 395.0,
    "median_cp_php": 619.72,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 395.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ISOXULIDE": {
    "monthly_recorded_qty": 328.8,
    "observed_months_12m": 5,
    "median_tp_php": 100.0,
    "median_cp_php": 375.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 100.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "BLESOFOXITIN": {
    "monthly_recorded_qty": 850.0,
    "observed_months_12m": 3,
    "median_tp_php": 100.0,
    "median_cp_php": 234.55,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 100.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "FLAT LATEX WHITE GAL": {
    "monthly_recorded_qty": 600.0,
    "observed_months_12m": 1,
    "median_tp_php": 335.0,
    "median_cp_php": 983.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 335.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "HITHRO": {
    "monthly_recorded_qty": 287.5,
    "observed_months_12m": 4,
    "median_tp_php": 130.0,
    "median_cp_php": 496.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 130.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "OSCIVIT": {
    "monthly_recorded_qty": 886.0,
    "observed_months_12m": 1,
    "median_tp_php": 183.0,
    "median_cp_php": 640.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 183.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ANTI-TETANUS 1500IU": {
    "monthly_recorded_qty": 2000.0,
    "observed_months_12m": 1,
    "median_tp_php": 115.0,
    "median_cp_php": 275.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 115.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "JACKETS": {
    "monthly_recorded_qty": 735.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 748.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 748.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "XANEM": {
    "monthly_recorded_qty": 1000.0,
    "observed_months_12m": 1,
    "median_tp_php": 110.0,
    "median_cp_php": 540.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 110.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SALBUSAPH": {
    "monthly_recorded_qty": 18840.0,
    "observed_months_12m": 1,
    "median_tp_php": 8.27,
    "median_cp_php": 28.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 8.27,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ENHAMOX 500MG/125MG": {
    "monthly_recorded_qty": 226.52,
    "observed_months_12m": 9,
    "median_tp_php": 1115.0,
    "median_cp_php": 3420.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 1115.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "LOMOH-60": {
    "monthly_recorded_qty": 500.0,
    "observed_months_12m": 1,
    "median_tp_php": 395.0,
    "median_cp_php": 1042.25,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 395.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "EFXONE": {
    "monthly_recorded_qty": 10000.0,
    "observed_months_12m": 1,
    "median_tp_php": 26.0,
    "median_cp_php": 50.7,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 26.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "NORFINE": {
    "monthly_recorded_qty": 430.0,
    "observed_months_12m": 3,
    "median_tp_php": 90.0,
    "median_cp_php": 380.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 90.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "FLEXIMA APDL BOX SET": {
    "monthly_recorded_qty": 20.0,
    "observed_months_12m": 1,
    "median_tp_php": 11718.0,
    "median_cp_php": 23400.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 11718.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "BIFENTHRIN": {
    "monthly_recorded_qty": 500.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 935.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 935.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "AMBIDOL": {
    "monthly_recorded_qty": 1960.0,
    "observed_months_12m": 6,
    "median_tp_php": 5.3,
    "median_cp_php": 36.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 5.3,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "DUOMED": {
    "monthly_recorded_qty": 16300.0,
    "observed_months_12m": 1,
    "median_tp_php": 9.0,
    "median_cp_php": 28.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 9.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "TSHIRTS": {
    "monthly_recorded_qty": 785.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 573.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 573.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "EVAPORATIVE AIR COOLER": {
    "monthly_recorded_qty": 10.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 44900.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 44900.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "BAG": {
    "monthly_recorded_qty": 735.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 598.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 598.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "LOMOH-40 40MG/0.4ML": {
    "monthly_recorded_qty": 700.0,
    "observed_months_12m": 1,
    "median_tp_php": 320.0,
    "median_cp_php": 619.72,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 320.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CEREAL": {
    "monthly_recorded_qty": 25200.0,
    "observed_months_12m": 1,
    "median_tp_php": 8.2,
    "median_cp_php": 16.96,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 8.2,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CLINDATEC": {
    "monthly_recorded_qty": 1621.0,
    "observed_months_12m": 3,
    "median_tp_php": 55.0,
    "median_cp_php": 87.32,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 55.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "QUICK DRY ENAMEL WHITE": {
    "monthly_recorded_qty": 372.0,
    "observed_months_12m": 1,
    "median_tp_php": 869.0,
    "median_cp_php": 1120.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 869.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ANTITET 1500IU/0.7ML": {
    "monthly_recorded_qty": 177.5,
    "observed_months_12m": 1,
    "median_tp_php": 1195.0,
    "median_cp_php": 1800.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 1195.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "CLING WRAP": {
    "monthly_recorded_qty": 57.0,
    "observed_months_12m": 1,
    "median_tp_php": 3900.0,
    "median_cp_php": 7248.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 3900.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "EPIX": {
    "monthly_recorded_qty": 1657.83,
    "observed_months_12m": 6,
    "median_tp_php": 12.0,
    "median_cp_php": 32.75,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 12.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "GENVAC-B 10MCG/0.5ML MONODOSE, PEDIATRIC": {
    "monthly_recorded_qty": 235.3,
    "observed_months_12m": 2,
    "median_tp_php": 8236.5,
    "median_cp_php": 20529.0,
    "assumed_units_per_pack": 50,
    "assumed_pack_cost_php": 411825.0,
    "assumed_unit_label": "vial",
    "reference_basis": "2026 Price List (Box of 50's) + recorded TP"
  },
  "CLINDACARE 150MG/ML (300MG/2ML) 2ML": {
    "monthly_recorded_qty": 4500.0,
    "observed_months_12m": 1,
    "median_tp_php": 53.0,
    "median_cp_php": 87.32,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 53.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "METOFLUTHRIN 0.1% CYPHENOTHRIN 6% PIPERONY I BUTOXIDE 10% 1 LITER": {
    "monthly_recorded_qty": 27.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 14370.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 14370.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "SAPHCLOPO": {
    "monthly_recorded_qty": 4775.0,
    "observed_months_12m": 4,
    "median_tp_php": 8.75,
    "median_cp_php": 20.16,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 8.75,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "BCG VACCINE 500MG/ML+1ML DILUENT IN AMPULE": {
    "monthly_recorded_qty": 6.68,
    "observed_months_12m": 1,
    "median_tp_php": 29500.0,
    "median_cp_php": 50650.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 29500.0,
    "assumed_unit_label": "ampoule",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "AMTRIX": {
    "monthly_recorded_qty": 1830.25,
    "observed_months_12m": 4,
    "median_tp_php": 26.0,
    "median_cp_php": 50.7,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 26.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ANTIZOAL 5MG/ML (500MG/100ML) 100ML": {
    "monthly_recorded_qty": 1981.67,
    "observed_months_12m": 6,
    "median_tp_php": 15.0,
    "median_cp_php": 90.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 15.0,
    "assumed_unit_label": "vials",
    "reference_basis": "2026 Price List (Box of 1's) + recorded TP"
  },
  "K-LYTE 600MG TABLET": {
    "monthly_recorded_qty": 290.0,
    "observed_months_12m": 1,
    "median_tp_php": 1120.0,
    "median_cp_php": 1275.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 1120.0,
    "assumed_unit_label": "tablet",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "3 IN 1": {
    "monthly_recorded_qty": 33600.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 10.96,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 10.96,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "J CHEMIE": {
    "monthly_recorded_qty": 1464.67,
    "observed_months_12m": 3,
    "median_tp_php": 39.42,
    "median_cp_php": 94.17,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 39.42,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ISOREY": {
    "monthly_recorded_qty": 150.0,
    "observed_months_12m": 2,
    "median_tp_php": 197.0,
    "median_cp_php": 1218.18,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 197.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "LOMOH": {
    "monthly_recorded_qty": 294.0,
    "observed_months_12m": 2,
    "median_tp_php": 395.0,
    "median_cp_php": 619.72,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 395.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "KZIDINE 35MG": {
    "monthly_recorded_qty": 44.12,
    "observed_months_12m": 8,
    "median_tp_php": 600.0,
    "median_cp_php": 877.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 600.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "LAZICARE": {
    "monthly_recorded_qty": 5318.33,
    "observed_months_12m": 6,
    "median_tp_php": 5.5,
    "median_cp_php": 13.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 5.5,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SCILIN M30": {
    "monthly_recorded_qty": 175.5,
    "observed_months_12m": 2,
    "median_tp_php": 360.0,
    "median_cp_php": 1027.27,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 360.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "HAIZURE": {
    "monthly_recorded_qty": 247.5,
    "observed_months_12m": 4,
    "median_tp_php": 135.8,
    "median_cp_php": 354.25,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 135.8,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "AMBIDOL 50MG/ML (100MG/2ML) 2ML": {
    "monthly_recorded_qty": 1670.4,
    "observed_months_12m": 5,
    "median_tp_php": 6.2,
    "median_cp_php": 120.0,
    "assumed_units_per_pack": 10,
    "assumed_pack_cost_php": 62.0,
    "assumed_unit_label": "ampules",
    "reference_basis": "2026 Price List (Box of 10's) + recorded TP"
  },
  "FERROLITAB": {
    "monthly_recorded_qty": 600.0,
    "observed_months_12m": 1,
    "median_tp_php": 52.0,
    "median_cp_php": 579.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 52.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "VAXPRO": {
    "monthly_recorded_qty": 390.0,
    "observed_months_12m": 1,
    "median_tp_php": null,
    "median_cp_php": 879.8,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 879.8,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median CP (unit unverified)"
  },
  "DINOSED": {
    "monthly_recorded_qty": 1695.0,
    "observed_months_12m": 4,
    "median_tp_php": 13.0,
    "median_cp_php": 50.5,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 13.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "OMCARE": {
    "monthly_recorded_qty": 1403.0,
    "observed_months_12m": 4,
    "median_tp_php": 24.0,
    "median_cp_php": 60.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 24.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "OPREX": {
    "monthly_recorded_qty": 2111.75,
    "observed_months_12m": 4,
    "median_tp_php": 18.0,
    "median_cp_php": 36.62,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 18.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "SCILIN R": {
    "monthly_recorded_qty": 73.25,
    "observed_months_12m": 4,
    "median_tp_php": 360.0,
    "median_cp_php": 1134.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 360.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "MINOR SURGERY SET 37'S (OLTEN)": {
    "monthly_recorded_qty": 10.0,
    "observed_months_12m": 1,
    "median_tp_php": 15507.0,
    "median_cp_php": 31000.0,
    "assumed_units_per_pack": 37,
    "assumed_pack_cost_php": 15507.0,
    "assumed_unit_label": "set",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "IV CANNULA 22-CAREPLUS": {
    "monthly_recorded_qty": 7050.0,
    "observed_months_12m": 1,
    "median_tp_php": 10.5,
    "median_cp_php": 43.64,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 10.5,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "STERIFEED BOTTLE 100ML": {
    "monthly_recorded_qty": 10.0,
    "observed_months_12m": 1,
    "median_tp_php": 15895.0,
    "median_cp_php": 30150.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 15895.0,
    "assumed_unit_label": "bottle",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "ECG MACHINE 12 CHANNEL MEDX BRAND": {
    "monthly_recorded_qty": 1.0,
    "observed_months_12m": 1,
    "median_tp_php": 180000.0,
    "median_cp_php": 295000.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 180000.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "KETHRAM": {
    "monthly_recorded_qty": 1677.4,
    "observed_months_12m": 5,
    "median_tp_php": 13.0,
    "median_cp_php": 34.55,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 13.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "BENERVA PLUS 500MG/50MG/100MG/100MCG": {
    "monthly_recorded_qty": 634.0,
    "observed_months_12m": 7,
    "median_tp_php": 615.0,
    "median_cp_php": 1400.0,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 615.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  },
  "NOREPORS": {
    "monthly_recorded_qty": 236.67,
    "observed_months_12m": 6,
    "median_tp_php": 116.0,
    "median_cp_php": 197.18,
    "assumed_units_per_pack": 1,
    "assumed_pack_cost_php": 116.0,
    "assumed_unit_label": "recorded_units",
    "reference_basis": "Historical recorded median TP/UNIT (unit unverified)"
  }
}
