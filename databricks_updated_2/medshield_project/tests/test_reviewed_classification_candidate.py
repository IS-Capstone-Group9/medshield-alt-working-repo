import base64
import csv
import json
import runpy
import unittest
import zlib
from pathlib import Path


PROJECT = Path(__file__).resolve().parents[1]
NOTEBOOK = runpy.run_path(str(PROJECT / 'original_source_20261129/classify_itemized_20261129.py'))
NOTEBOOK_V2 = runpy.run_path(str(PROJECT / 'original_source_20261130/classify_itemized_20261130.py'))
HISTORICAL_MAPPING = Path(__file__).parent / 'fixtures/reviewed_categories_376bbbf1b147e4b2.csv'
ACTIVE_CATALOG = PROJECT.parents[1] / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'
SHA256 = NOTEBOOK['sha256']


class ReviewedClassificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with HISTORICAL_MAPPING.open(encoding='utf-8-sig', newline='') as catalog:
            cls.rows = list(csv.DictReader(catalog))

    def evidence(self):
        assessed = {
            'product': "  Example 30's\t",
            'dataset_id': NOTEBOOK['DATASET_ID'],
            'source_record_id': 'record',
            'is_analysis_candidate': True,
        }
        payload = json.dumps(assessed).encode()
        return {
            'record_id': 'record',
            'dataset_id': assessed['dataset_id'],
            'normalized_product': "EXAMPLE 30'S",
            'product_key': SHA256(b"EXAMPLE 30'S"),
            'payload_b64': base64.b64encode(zlib.compress(payload)).decode(),
            'payload_sha256': SHA256(payload),
        }

    def test_local_catalog_matches_candidate_identity(self):
        mapping = NOTEBOOK['reviewed_categories'](self.rows)
        self.assertEqual(len(mapping), 5717)
        self.assertEqual(set(mapping.values()), NOTEBOOK['KNOWN_CATEGORIES'])

    def test_active_catalog_matches_v2_identity(self):
        with ACTIVE_CATALOG.open(encoding='utf-8-sig', newline='') as catalog:
            rows = list(csv.DictReader(catalog))
        self.assertEqual(len(NOTEBOOK_V2['reviewed_categories'](rows)), 5717)
        with self.assertRaisesRegex(ValueError, 'identity changed'):
            NOTEBOOK['reviewed_categories'](rows)

    def test_catalog_rejects_duplicates_and_valid_category_drift(self):
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            NOTEBOOK['reviewed_categories']([*self.rows, self.rows[0]])
        changed = dict(self.rows[0], reporting_category='unclassified')
        if changed['reporting_category'] == self.rows[0]['reporting_category']:
            changed['reporting_category'] = 'medicine'
        with self.assertRaisesRegex(ValueError, 'identity changed'):
            NOTEBOOK['reviewed_categories']([changed, *self.rows[1:]])

    def test_classifies_normalized_apostrophe_label_and_retains_provenance(self):
        evidence = self.evidence()
        result = NOTEBOOK['classify_assessed'](evidence, {"EXAMPLE 30'S": 'medical_supply'})
        self.assertEqual(result, ('record', NOTEBOOK['DATASET_ID'], "EXAMPLE 30'S", 'medical_supply',
                                  evidence['payload_sha256'], NOTEBOOK['MAPPING_SHA256']))

    def test_refuses_missing_labels_corrupt_payloads_and_key_drift(self):
        evidence = self.evidence()
        with self.assertRaisesRegex(ValueError, 'no reviewed catalog category'):
            NOTEBOOK['classify_assessed'](evidence, {})
        with self.assertRaisesRegex(ValueError, 'checksum mismatch'):
            NOTEBOOK['classify_assessed'](dict(evidence, payload_sha256='bad'), {})
        with self.assertRaisesRegex(ValueError, 'product key'):
            NOTEBOOK['classify_assessed'](dict(evidence, product_key='bad'), {})


if __name__ == '__main__':
    unittest.main()
