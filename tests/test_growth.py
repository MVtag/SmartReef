import base64
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('growth', Path(__file__).parents[1] / 'custom_components/smartreef/growth.py')
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


class GrowthTests(unittest.TestCase):
    def setUp(self):
        self.record = {"id": "nemo", "category": "fish"}
        self.time = "2026-12-10T09:00:00+00:00"
        self.payload = {"date": "2026-12-10", "size_cm": 4.5, "note": "Growing"}

    def test_metadata_and_individual_history(self):
        photo = base64.b64encode(b"\xff\xd8\xfftest\xff\xd9").decode()
        one = g.new_observation(self.record, {**self.payload, "photo": photo}, self.time)
        other = g.new_observation({"id":"marlin","category":"fish"}, self.payload, self.time)
        result = g.list_observations([other, one], "nemo")
        self.assertEqual(len(result), 1)
        self.assertTrue(result[0]["has_photo"])
        self.assertNotIn("photo", result[0])
        self.assertEqual(result[0]["size_cm"], 4.5)

    def test_corals_and_zero_heads(self):
        r = g.new_observation({"id":"c","category":"coral"}, {"date":"2026-12-10","heads":0}, self.time)
        self.assertEqual(r["heads"], 0)
        with self.assertRaises(ValueError):
            g.new_observation(self.record, {**self.payload, "heads":2}, self.time)

    def test_invalid_inputs(self):
        for value in ["https://example.com/a.jpg", "bad!", base64.b64encode(b"GIF89a").decode(), "A"*(g.MAX_BASE64+1)]:
            with self.assertRaises(ValueError):
                g.validate_photo(value)
        for payload in [{"date":"bad","note":"x"}, {"date":"2026-12-10"}, {**self.payload,"size_cm":float("nan")}]:
            with self.assertRaises(ValueError):
                g.new_observation(self.record, payload, self.time)

    def test_order_and_capacity(self):
        a = g.new_observation(self.record, self.payload, self.time)
        b = g.new_observation(self.record, {**self.payload,"date":"2026-10-01"}, self.time)
        self.assertEqual(g.list_observations([a,b],"nemo")[0]["id"], b["id"])
        with self.assertRaises(ValueError):
            g.check_capacity([{}]*g.MAX_OBSERVATIONS, {})
        with self.assertRaises(ValueError):
            g.check_capacity([{"photo":"x"}]*g.MAX_PHOTOS, {"photo":"y"})
        g.check_capacity([{"photo":"x"}]*g.MAX_PHOTOS, {"note":"allowed"})


if __name__ == '__main__':
    unittest.main()
