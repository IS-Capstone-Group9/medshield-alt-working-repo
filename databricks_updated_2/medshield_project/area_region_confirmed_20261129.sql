-- MedShield area classification: MINDORO and BICOL are confirmed region-level areas — 29 November 2026 (decision 056)
-- Adrian confirmed MINDORO = MIMAROPA (Region IV-B) and BICOL = Region V. Province stays NULL: Mindoro spans Oriental and
-- Occidental Mindoro, and BICOL names the whole region. Run with outputs/area_quality_20261129/apply_region_confirmed.ts.
UPDATE workspace.medshield_warehouse.reference_area_classification_v2 SET
  region = CASE area_label WHEN 'MINDORO' THEN 'Region IV-B (MIMAROPA)' ELSE 'Region V (Bicol)' END,
  geography_status = 'region_confirmed',
  area_name = CASE area_label WHEN 'MINDORO' THEN 'Mindoro (MIMAROPA)' ELSE 'Bicol (Region V)' END,
  basis = CASE area_label
    WHEN 'MINDORO' THEN 'Confirmed by Adrian 2026-11-29: MIMAROPA (Region IV-B); province not distinguished (Oriental or Occidental Mindoro)'
    ELSE 'Confirmed by Adrian 2026-11-29: Region V (Bicol); province not distinguished' END,
  decided_on = DATE'2026-11-29', decision = '056'
WHERE area_label IN ('MINDORO', 'BICOL')
