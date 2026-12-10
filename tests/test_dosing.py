import importlib.util
from pathlib import Path
import unittest

def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).parents[1] / 'custom_components/smartreef' / (name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m

m = load('dosing')
log = load('logbook')

class DosingTests(unittest.TestCase):
    def setUp(self):
        self.now = '2026-12-10T09:00:00+00:00'
        raw = m.new_channels()[0]
        self.channel = m.configure(raw, {'revision':raw['revision'],'label':'KH','capacity_ml':1000,'daily_ml':10})
    def event(self, c, kind, amount):
        return m.apply_event(c, {'revision':c['revision'],'kind':kind,'amount_ml':amount}, self.now)
    def test_inventory(self):
        c, _ = self.event(self.channel,'adjust',500)
        c, e = self.event(c,'dose',10)
        self.assertEqual(c['remaining_ml'],490)
        self.assertEqual(m.view(c)['estimated_days'],49)
        c, _ = self.event(c,'refill',100)
        self.assertEqual(c['remaining_ml'],590)
        self.assertEqual(len(log.timeline([],[],[],[],[],[],[e])),1)
    def test_unknown_and_bounds(self):
        self.assertIsNone(m.view(self.channel)['estimated_days'])
        with self.assertRaises(ValueError):
            self.event(self.channel,'dose',1)
        c, _ = self.event(self.channel,'adjust',0)
        self.assertTrue(m.view(c)['low'])
        for kind, value in [('dose',1),('refill',1001),('adjust',-1),('adjust',float('nan'))]:
            with self.assertRaises(ValueError):
                self.event(c,kind,value)
    def test_stale_and_sensor(self):
        c, _ = self.event(self.channel,'adjust',20)
        with self.assertRaises(ValueError):
            m.apply_event(c, {'revision':self.channel['revision'],'kind':'dose','amount_ml':1}, self.now)
        with self.assertRaises(ValueError):
            m.configure(c, {'revision':c['revision'],'label':'KH','capacity_ml':1000,'level_sensor':'switch.pump'})
        self.assertEqual(m.sensor_id('sensor.reef_level'),'sensor.reef_level')
    def test_no_automatic_deduction(self):
        c, _ = self.event(self.channel,'adjust',25)
        self.assertEqual(m.view(c)['remaining_ml'],25)
        self.assertEqual(m.view(c)['estimated_days'],2.5)
        self.assertTrue(m.view(c)['low'])

if __name__ == '__main__':
    unittest.main()
