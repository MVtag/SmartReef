import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('logbook', Path(__file__).parents[1] / 'custom_components/smartreef/logbook.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class LogbookTests(unittest.TestCase):
    def setUp(self):
        self.time = '2026-12-10T09:00:00+00:00'
        self.payload = {'title':'Water change','category':'water_change','occurred_at':'2026-12-10T10:00:00+01:00','litres':25}

    def test_manual_edit(self):
        first = m.manual_entry(self.payload, self.time)
        edit = m.manual_entry({**self.payload,'litres':30}, self.time, first)
        self.assertEqual(edit['id'], first['id'])
        self.assertEqual(edit['occurred_at'], self.time)
        self.assertEqual(edit['litres'], 30)

    def test_validation(self):
        for invalid in [{'title':' '},{'category':'unknown'},{'litres':-1},{'litres':float('nan')},{'category':'note'},{'occurred_at':'2026-12-10T09:00'}]:
            with self.assertRaises(ValueError):
                m.manual_entry({**self.payload,**invalid}, self.time)

    def test_projection(self):
        records = [{'id':'nemo','species':'Amphiprion ocellaris','name':'Nemo','quantity':1,'purchase_date':'2026-03-14','price_ore':24900}]
        events = [{'type':'purchase','record_id':'nemo','timestamp':self.time},{'type':'status','record_id':'nemo','timestamp':self.time,'from':'active','to':'quarantine'}]
        sessions = [{'id':'w','measured_at':self.time,'values':{'ammonia':0}}]
        observations = [{'id':'g','record_id':'nemo','date':'2026-12-10','has_photo':True,'photo':'must never appear'}]
        entries = m.timeline(records,events,sessions,observations,[m.manual_entry(self.payload,self.time)])
        self.assertEqual(len(entries),5)
        self.assertEqual(len([e for e in entries if e['kind']=='purchase']),1)
        self.assertEqual(m.page(entries,'water')['entries'][0]['values']['ammonia'],0)
        self.assertNotIn('photo',m.page(entries,'growth')['entries'][0])
        self.assertEqual(m.page(entries,'all',1,2)['total'],5)
        self.assertEqual(len(m.page(entries,'all',1,2)['entries']),2)

if __name__ == '__main__':
    unittest.main()
