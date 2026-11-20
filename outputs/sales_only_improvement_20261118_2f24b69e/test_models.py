"""Meaningful origin/scale/missingness/selection and run-once boundary tests."""
from pathlib import Path
import tempfile
import unittest

from models import CONFIGS, REFERENCE, choose, forecast_at, predict
from run import claim_run, score


class AdaptationTests(unittest.TestCase):
    def test_constant_and_signed_scale(self):
        for config in CONFIGS:
            for value in [10., -10.]:
                self.assertAlmostEqual(predict([value] * 30, config)[0], value)
            y = [100. + i * 4 + (i % 3) for i in range(40)]
            self.assertAlmostEqual(predict([v * 100 for v in y], config)[0] / 100, predict(y, config)[0], places=7)

    def test_genuine_zero_not_missing(self):
        for config in CONFIGS:
            result = forecast_at([0.] * 25, 24, config)
            if config['kind'] == 'ridge':
                self.assertIsNone(result['prediction'])
                self.assertIn('Positive origin-local scale', result['reason'])
            else:
                self.assertEqual(result['prediction'], 0)
        self.assertEqual(forecast_at([0.] * 25, 24, REFERENCE)['prediction'], 0)

    def test_target_and_future_mutation(self):
        original = [100. + (i % 7) * 13 + i for i in range(50)]
        changed = original[:35] + [1e12] * 15
        for config in CONFIGS:
            self.assertEqual(forecast_at(original, 35, config), forecast_at(changed, 35, config))

    def test_missing_calendar_resets_instead_of_compressing(self):
        y = [100.] * 24 + [None] + [110.] * 11
        for config in CONFIGS:
            self.assertIsNone(forecast_at(y, 35, config)['prediction'])
        self.assertEqual(forecast_at(y, 35, REFERENCE)['prediction'], 110.)

    def test_weighted_mean_hand_example(self):
        values = [0.] * 24 + [1., 2., 3., 4., 5., 6.]
        self.assertAlmostEqual(predict(values, CONFIGS[0])[0], 91 / 21)

    def test_bias_correction_is_capped_and_past_only(self):
        values = [1.] * 23 + [1e6]
        config = next(c for c in CONFIGS if c['kind'] == 'bias')
        prediction, info = predict(values, config)
        self.assertGreater(info['raw_correction'], info['cap'])
        self.assertEqual(info['applied_correction'], info['cap'])
        self.assertAlmostEqual(prediction, sum(values[-6:]) / 6 + info['cap'])

    def test_ridge_training_is_origin_local_and_bounded(self):
        values = [100. + i * 2 + i % 5 for i in range(60)]
        config = next(c for c in CONFIGS if c['kind'] == 'ridge')
        result = forecast_at(values, 55, config)
        self.assertEqual(len(result['trace']['training']), 36)
        self.assertEqual(result['trace']['history_end_index'], 54)
        self.assertTrue(all(r['index'] < 55 for r in result['trace']['training']))
        self.assertTrue(all(len(r['features']) == 3 for r in result['trace']['training']))

    def test_selection_uses_only_supplied_development_scores(self):
        metrics = {c['id']: dict(complete=True, wape_pct=30. + i) for i, c in enumerate(CONFIGS)}
        self.assertEqual(choose(metrics, CONFIGS), CONFIGS[0]['id'])
        metrics[CONFIGS[0]['id']]['complete'] = False
        self.assertEqual(choose(metrics, CONFIGS), CONFIGS[1]['id'])

    def test_failed_fit_not_replaced_and_zero_denominator_exposed(self):
        failed = score([dict(actual=100., prediction=None)])
        self.assertFalse(failed['complete'])
        self.assertIsNone(failed['wape_pct'])
        zero = score([dict(actual=0., prediction=1.)])
        self.assertIsNone(zero['wape_pct'])
        self.assertEqual(zero['mae_php'], 1.)

    def test_run_once_guard(self):
        with tempfile.TemporaryDirectory() as temp:
            target = Path(temp) / 'attempt.txt'
            claim_run(target)
            original = target.read_bytes()
            with self.assertRaises(FileExistsError):
                claim_run(target)
            self.assertEqual(target.read_bytes(), original)


if __name__ == '__main__':
    unittest.main()
