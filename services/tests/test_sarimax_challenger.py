import unittest
from types import SimpleNamespace
from unittest.mock import patch
import numpy as np
from services.analytics_service.predictive import sarimax_challenger as m

def periods(n=48):return [f'{2020+i//12:04d}-{i%12+1:02d}' for i in range(n)]
def result(converged=True,prediction=2.0,params=None):
    return SimpleNamespace(mle_retvals={'converged':converged},params=np.asarray([.2,.1,1.] if params is None else params),
      param_names=['x1','ma.L1','sigma2'],llf=-1.,forecast=lambda steps,exog=None:[prediction])

class SarimaxTests(unittest.TestCase):
    def test_known_calendar_counts_and_fixed_transform(self):
        self.assertEqual(m.weekday_count('2020-02'),20);self.assertEqual(m.weekday_count('2024-02'),21)
        self.assertEqual(m.features(['2020-02','2024-02']),[[-1.],[-.5]])
    def test_target_must_be_next_month_and_calendar_not_compressed(self):
        with self.assertRaises(ValueError):m.fit_one([1]*48,periods(),'2024-02')
        with self.assertRaises(ValueError):m.fit_one([1]*47,periods()[:20]+periods()[21:],'2024-01')
        with self.assertRaises(ValueError):m.weekday_count('2024-13')
    def test_missing_values_preserved_and_future_calendar_separate(self):
        values=[10,None,30]*16
        with patch.object(m,'SARIMAX') as ctor:
            ctor.return_value.fit.return_value=result()
            r=m.fit_one(values,periods(),'2024-01')
        seen=ctor.call_args.args[0];self.assertEqual(np.isnan(seen).sum(),16)
        self.assertEqual(ctor.call_args.kwargs['exog'].shape,(48,1));self.assertEqual(r['target_weekdays'],23)
        self.assertEqual(r['training_recorded_months'],32);self.assertEqual(r['scale'],10)
    def test_nonconvergence_and_nonfinite_are_unavailable(self):
        for fitted in [result(converged=False),result(prediction=float('inf')),result(params=[float('nan')])]:
            with patch.object(m,'SARIMAX') as ctor:
                ctor.return_value.fit.return_value=fitted
                self.assertIsNone(m.fit_one(list(range(48)),periods(),'2024-01')['prediction'])
    def test_signed_prediction_is_not_clipped_or_substituted(self):
        with patch.object(m,'SARIMAX') as ctor:
            ctor.return_value.fit.return_value=result(prediction=-2)
            r=m.fit_one(list(range(48)),periods(),'2024-01')
        self.assertLess(r['prediction'],0)
    def test_plain_sarima_control_has_no_external_regressor(self):
        with patch.object(m,'SARIMAX') as ctor:
            ctor.return_value.fit.return_value=result()
            r=m.fit_one(list(range(48)),periods(),'2024-01',False)
        self.assertIsNone(ctor.call_args.kwargs['exog']);self.assertIsNone(r['target_weekdays'])
    def test_insufficient_or_invalid_history(self):
        self.assertIsNone(m.fit_one([1]*23,periods(23),'2021-12')['prediction'])
        for value in [True,'1',float('nan')]:
            with self.assertRaises(ValueError):m.fit_one([1]*47+[value],periods(),'2024-01')
    def test_real_synthetic_fit_exposes_parameter_and_origin_trace(self):
        r=m.fit_one([100+.3*i+(i%7)*2+(i%5)*.7 for i in range(48)],periods(),'2024-01')
        self.assertIsNotNone(r['prediction']);self.assertTrue(r['converged']);self.assertEqual(len(r['parameters']),4)

if __name__=='__main__':unittest.main()
