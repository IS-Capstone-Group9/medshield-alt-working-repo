"""Unit tests for the outlook arithmetic. Run from repo root:
python -m unittest outputs/disease_outlook_20261123/test_build_outlook.py -v
"""
import importlib.util, unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('outlook', Path(__file__).with_name('build_outlook.py'))
ol = importlib.util.module_from_spec(spec); spec.loader.exec_module(ol)


class NeedRange(unittest.TestCase):
    ROW = {'share_treated_low': '0.2', 'share_treated_mid': '0.35', 'share_treated_high': '0.5',
           'units_per_case_low': '28', 'units_per_case_mid': '35', 'units_per_case_high': '42'}

    def test_multiplies_matching_bounds(self):
        lo, mid, hi = ol.need_range((10, 20, 30), self.ROW)
        self.assertAlmostEqual(lo, 10 * 0.2 * 28); self.assertAlmostEqual(mid, 20 * 0.35 * 35); self.assertAlmostEqual(hi, 30 * 0.5 * 42)

    def test_zero_cases_give_zero_need(self):
        self.assertEqual(ol.need_range((0, 0, 0), self.ROW), (0, 0, 0))

    def test_ordered_when_inputs_ordered(self):
        lo, mid, hi = ol.need_range((5, 8, 12), self.ROW); self.assertLessEqual(lo, mid); self.assertLessEqual(mid, hi)


class CalendarScenario(unittest.TestCase):
    def test_same_calendar_month_only_and_no_lookahead(self):
        start = ol.mi('2018-01'); target = ol.mi('2021-10')
        series = {i: 0.0 for i in range(start, target + 13)}
        for y, v in ((2018, 4), (2019, 10), (2020, 7)): series[ol.mi(f'{y}-10')] = v
        series[ol.mi('2021-10')] = 999; series[ol.mi('2022-10')] = 999  # target and future must be ignored
        self.assertEqual(ol.calendar_scenario(series, target, start), (4, 7, 10))


if __name__ == '__main__':
    unittest.main()
