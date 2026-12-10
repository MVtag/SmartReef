import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('water', Path(__file__).parents[1] / 'custom_components/smartreef/water.py')
w = importlib.util.module_from_spec(spec)
spec.loader.exec_module(w)

class WaterTests(unittest.TestCase):
    def setUp(self):
        self.time = '2026-12-10T09:00:00+00:00'
        self.payload = {'measured_at':'2026-12-10T10:00:00+01:00','values':{'kh':8.2,'ammonia':0,'phosphate':0.04}}

    def test_zero_and_timezone(self):
        session = w.validate_session(self.payload,self.time)
        self.assertEqual(session['values']['ammonia'],0)
        self.assertEqual(session['measured_at'],self.time)

    def test_edit_keeps_id(self):
        a = w.validate_session(self.payload,self.time)
        b = w.validate_session({**self.payload,'values':{'kh':8.3}},self.time,a)
        self.assertEqual(a['id'],b['id'])
        self.assertNotIn('ammonia',b['values'])

    def test_latest_per_metric(self):
        a = w.validate_session(self.payload,self.time)
        b = w.validate_session({'measured_at':'2026-12-11T09:00:00+00:00','values':{'kh':8.4}},self.time)
        latest = w.latest_values([b,a])
        self.assertEqual(latest['kh']['value'],8.4)
        self.assertEqual(latest['ammonia']['value'],0)
        self.assertNotIn('calcium',latest)

    def test_bad_values(self):
        for values in [{},{'kh':float('nan')},{'nitrate':-1},{'ph':15},{'unknown':1},{'kh':True},{'kh':'8'}]:
            with self.assertRaises(ValueError):
                w.validate_session({**self.payload,'values':values},self.time)
        with self.assertRaises(ValueError):
            w.validate_session({**self.payload,'measured_at':'2026-12-10T09:00'},self.time)

    def test_targets(self):
        self.assertEqual(w.validate_targets({'ammonia':[0,0]}),{'ammonia':[0,0]})
        for targets in [{'kh':[10,8]},{'ph':[8,15]},{'kh':[8]},{'unknown':[0,1]}]:
            with self.assertRaises(ValueError):
                w.validate_targets(targets)

if __name__ == '__main__':
    unittest.main()
