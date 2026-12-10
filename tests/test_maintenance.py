import importlib.util
from pathlib import Path
from datetime import date
import unittest

def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).parents[1] / 'custom_components/smartreef' / (name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m

m = load('maintenance')
log = load('logbook')

class MaintenanceTests(unittest.TestCase):
    def setUp(self):
        self.now = '2026-12-10T09:00:00+00:00'
        self.today = date(2026,12,10)
        self.task = m.task_record({'kind':'water_change','title':'Vandskifte','interval_days':7,'due_date':'2026-12-08','reminder':True}, self.now)

    def test_schedule_and_log(self):
        updated, completion = m.complete_task(self.task, {'revision':self.task['revision'],'completed_date':'2026-12-10','litres':25}, self.today, self.now)
        self.assertEqual(updated['due_date'],'2026-12-17')
        self.assertEqual(updated['last_completed'],'2026-12-10')
        self.assertNotEqual(updated['revision'],self.task['revision'])
        events = log.timeline([],[],[],[],[],[completion])
        self.assertEqual(len(events),1)
        self.assertEqual(events[0]['litres'],25)
        self.assertNotIn('manual_id',events[0])

    def test_status_and_reminders(self):
        self.assertEqual(m.task_view(self.task,self.today)['days_remaining'],-2)
        self.assertEqual(m.task_view(self.task,self.today)['status'],'overdue')
        self.assertEqual(m.due_tasks([self.task],self.today),[self.task])
        self.assertEqual(m.due_tasks([{**self.task,'active':False}],self.today),[])
        self.assertEqual(m.due_tasks([{**self.task,'reminder':False}],self.today),[])

    def test_stale_and_future(self):
        for extra in [{'revision':'wrong'},{'completed_date':'2026-12-11'},{'litres':-1}]:
            with self.assertRaises(ValueError):
                m.complete_task(self.task, {'revision':self.task['revision'],'completed_date':'2026-12-10',**extra}, self.today,self.now)

if __name__ == '__main__':
    unittest.main()
