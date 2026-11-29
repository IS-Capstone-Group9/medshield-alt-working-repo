import importlib.util
import json
import shutil
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("sff", ROOT / "scripts" / "score_frozen_forecasts.py")
sff = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sff)


class ScoreFrozenForecastsTest(unittest.TestCase):
    def setUp(self):
        self.frozen = json.loads((sff.PACKET / "forecasts.json").read_text(encoding="utf-8"))

    def test_registered_hash_matches(self):
        self.assertTrue(sff.verify_hash(sff.PACKET).startswith("a4d0d39d"))

    def test_tampered_packet_refused(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            shutil.copy(sff.PACKET / "forecasts.sha256", p)
            (p / "forecasts.json").write_text("{}", encoding="utf-8")
            with self.assertRaises(SystemExit):
                sff.verify_hash(p)

    def test_no_actuals_all_pending(self):
        rows = sff.score(self.frozen, {})
        s = sff.summarize(rows)
        self.assertEqual(s["scored"], 0)
        self.assertEqual(s["targets"], 4 + 3 + 1 + 21)

    def test_inside_and_outside(self):
        rows = {r["forecast"]: r for r in sff.score(self.frozen, {
            "routine_receipts_month": 109.5, "routine_receipts_quarter": 500})}
        m = rows["routine_receipts_month"]
        self.assertEqual((m["status"], m["abs_error"]), ("INSIDE", 0))
        self.assertEqual(rows["routine_receipts_quarter"]["status"], "ABOVE")
        self.assertEqual(rows["total_php_quarter"]["status"], "PENDING")


if __name__ == "__main__":
    unittest.main()
