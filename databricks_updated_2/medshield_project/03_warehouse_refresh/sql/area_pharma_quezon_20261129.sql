-- MedShield area classification: PHARMA is Quezon Province — 29 November 2026 (decision 047)
-- Adrian confirmed that the hospital pharmacy channel (PHARMA), like GOVERNMENT and HOSPITAL (decision 021), delivered in
-- Quezon Province. Buyer type and standard label are unchanged. Run with outputs/area_quality_20261129/apply_pharma_quezon.ts.
UPDATE workspace.medshield_warehouse.reference_area_classification_v2 SET
  province = 'Quezon', territory_id = 'PH-PROVINCE-QUEZON', region = 'Region IV-A (CALABARZON)', geography_status = 'user_confirmed',
  basis = 'Confirmed by Adrian 2026-11-29: hospital pharmacy channel (injectable ampoules), delivered in Quezon Province like GOVERNMENT and HOSPITAL (decision 021)',
  decided_on = DATE'2026-11-29', decision = '047'
WHERE area_label = 'PHARMA'
