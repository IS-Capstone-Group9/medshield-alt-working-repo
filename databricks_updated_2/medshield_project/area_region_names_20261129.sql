-- MedShield area classification: consistent region names — 29 November 2026
-- Writes MIMAROPA in the same style as 'Region IV-A (CALABARZON)' and 'Region V (Bicol)'. No other field changes.
-- Run with outputs/area_quality_20261129/apply_region_names.ts.
UPDATE workspace.medshield_warehouse.reference_area_classification_v2
SET region = 'Region IV-B (MIMAROPA)'
WHERE region = 'MIMAROPA'
