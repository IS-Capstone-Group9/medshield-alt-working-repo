/** Shared interpretation contract. Reference documents never define the sales population. */
export const PRODUCT_EVIDENCE_POLICY = Object.freeze({
  version: 'sales_led_product_reference_v1',
  product_population: 'eligible_gold_sales_including_products_absent_from_pricelist',
  pricelist_role: 'dated_reference_not_exhaustive_product_master',
  identity: 'retain_source_labels_until_reviewed_identity_mapping',
  descriptive: 'retain_sales_only_products_and_recorded_transaction_prices',
  diagnostic: 'compare_recorded_prices_and_mix_only_on_compatible_product_units_and_periods',
  predictive: 'mean_6_reference_unchanged_no_pricelist_features_or_historical_price_backfill',
  new_products: 'limited_history_requires_separate_review_not_synthetic_prelaunch_zeros',
  prescriptive: 'unmapped_sales_reported_separately_family_references_do_not_verify_billed_units',
  forecast_approved: false,
  procurement_approved: false,
} as const)

/** Brand/family references can cover multiple strengths, presentations and billing units. */
export const FAMILY_REFERENCE_LIMITATION =
  'Reference only: family matching does not verify the exact product, historical price or billed unit. No physical order quantity is inferred.'
