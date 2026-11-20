import importlib.util
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch
import numpy as np

path = Path(__file__).resolve().parents[2] / 'outputs/sarima_comparison_20261118/run.py'
spec = importlib.util.spec_from_file_location('sarima_comparison_run', path)
study = importlib.util.module_from_spec(spec)
spec.loader.exec_module(study)


class SarimaReliabilityTests(unittest.TestCase):
    def result(self, converged=True, prediction=2.0, parameters=None):
        return SimpleNamespace(mle_retvals={'converged': converged}, params=np.array([0.1, 0.2, 1.0] if parameters is None else parameters),
                               llf=-10.0, forecast=lambda steps: [prediction])

    def test_nonconvergence_is_unavailable_without_reference_fallback(self):
        with patch.object(study, 'SARIMAX') as adapter:
            adapter.return_value.fit.return_value = self.result(converged=False)
            r = study.fit_one(np.arange(40.0), True)
        self.assertIsNone(r['prediction'])
        self.assertIn('converge', r['reason'])

    def test_nonfinite_prediction_or_parameters_are_unavailable(self):
        for fitted in [self.result(prediction=float('inf')), self.result(parameters=[float('nan')])]:
            with patch.object(study, 'SARIMAX') as adapter:
                adapter.return_value.fit.return_value = fitted
                r = study.fit_one(np.arange(40.0), True)
            self.assertIsNone(r['prediction'])
            self.assertIn('Nonfinite', r['reason'])

    def test_missing_calendar_is_preserved_and_only_history_is_scaled(self):
        history = np.array([1.0, np.nan, 3.0] * 14)
        with patch.object(study, 'SARIMAX') as adapter:
            adapter.return_value.fit.return_value = self.result(prediction=2.0)
            r = study.fit_one(history, True)
        seen = adapter.call_args.args[0]
        self.assertTrue(np.array_equal(np.isnan(seen), np.isnan(history)))
        self.assertEqual(r['scale'], 1.0)
        self.assertEqual(r['prediction'], 2.0)
        self.assertTrue(adapter.call_args.kwargs['enforce_invertibility'])

    def test_unavailable_case_blocks_pass_even_with_favorable_remaining_cases(self):
        helper = SimpleNamespace(block_bootstrap=lambda _: (-10, -1))
        rows = [{'period': str(i), 'actual': 10.0, 'sarima': 10.0 if i else None, 'mean_6': 20.0} for i in range(6)]
        result = study.summarize(rows, helper)
        self.assertFalse(result['checks']['complete_coverage'])
        self.assertFalse(result['passed'])
        self.assertEqual(result['mean_6_all']['n'], 6)
        self.assertEqual(result['mean_6_common']['n'], 5)

    def test_zero_actual_denominator_is_unavailable_not_zero_error(self):
        s = study.score([{'actual': 0.0, 'sarima': 1.0}], 'sarima')
        self.assertIsNone(s['wape_pct'])
        self.assertIsNone(s['bias_pct'])
        self.assertEqual(s['mae_php'], 1)
