import unittest
from unittest.mock import patch
from services.analytics_service.predictive import theta_challenger as t

class ThetaTests(unittest.TestCase):
    def test_missing_month_resets_calendar_history(self):
        self.assertEqual(t.consecutive_tail([1,2,None,3,4]),[3.,4.])
        self.assertIsNone(t.fit_one([1]*30+[None]+[2]*23)['prediction'])
    def test_constant_and_signed_values_are_not_clipped(self):
        self.assertEqual(t.fit_one([-4]*24)['prediction'],-4)
        self.assertEqual(t.fit_one([0]*24)['prediction'],0)
        self.assertTrue(t.fit_one([3]*24)['analytic_constant'])
    def test_minimum_history_and_invalid_observations(self):
        self.assertIsNone(t.fit_one([1]*23)['prediction'])
        for value in [float('nan'),float('inf'),True,'1']:
            with self.assertRaises(ValueError):t.fit_one([1]*24+[value])
    def test_real_fit_has_finite_parameters_and_reconstructible_forecast(self):
        y=[10+.25*i+(i%3) for i in range(30)];r=t.fit_one(y)
        self.assertIsNotNone(r['prediction'])
        n=len(y);a=r['alpha'];b=r['b0_scaled']
        expected=(r['ses_scaled']+.5*b*(1-(1-a)**n)/a)*r['scale']
        self.assertAlmostEqual(r['prediction'],expected,places=8)
    def test_failed_fit_is_unavailable_not_reference(self):
        with patch('statsmodels.tsa.forecasting.theta.ThetaModel.fit',side_effect=ValueError('fixture')):
            self.assertIsNone(t.fit_one(list(range(24)))['prediction'])
    def test_metrics_handle_zero_and_unavailable(self):
        points=[dict(actual=10,theta=8),dict(actual=0,theta=2),dict(actual=10,theta=None)]
        s=t.score(points,'theta');self.assertEqual(s['cases'],2);self.assertEqual(s['expected'],3)
        self.assertEqual(s['wape_pct'],40);self.assertEqual(s['bias_pct'],0)
        self.assertIsNone(t.score([dict(actual=0,theta=1)],'theta')['wape_pct'])

if __name__=='__main__':unittest.main()
