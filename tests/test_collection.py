import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('collection', Path(__file__).parents[1] / 'custom_components/smartreef/collection.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class CollectionTests(unittest.TestCase):
    def test_separate_purchases_grouped(self):
        records = module.demo_records()
        self.assertNotEqual(records[0]['id'], records[1]['id'])
        self.assertNotEqual(records[0]['purchase_date'], records[1]['purchase_date'])
        result = module.summarize(records)
        self.assertEqual(len(result['groups']), 1)
        self.assertEqual(result['counts']['fish'], 2)
        self.assertEqual(result['spent_ore'], 54800)
    def test_status(self):
        records = module.demo_records()
        records[0]['status'] = 'sold'
        self.assertEqual(module.summarize(records)['active_total'], 1)
        self.assertEqual(module.summarize(records)['spent_ore'], 54800)
    def test_group_unknown_price(self):
        r = module.new_record(dict(species=' Trochus  sp. ',category='invertebrate', quantity=10,purchase_date='2026-12-09'))
        self.assertEqual(module.summarize([r])['active_total'], 10)
        self.assertEqual(module.summarize([r])['unknown_prices'], 1)
        self.assertEqual(r['species_key'],'trochus sp.')
    def test_invalid_date(self):
        with self.assertRaises(ValueError):
            module.new_record(dict(species='Test',category='fish',quantity=1,purchase_date='invalid'))

    def test_edit_preserves_identity_and_status(self):
        r = module.demo_records()[0]
        r['status'] = 'quarantine'
        changed = module.edit_record(r, dict(species=r['species'], category='fish', quantity=1, purchase_date='2026-03-15', photo_path='/local/reef/nemo.jpg'))
        self.assertEqual(changed['id'], r['id'])
        self.assertEqual(changed['status'], 'quarantine')
        self.assertIsNone(changed['price_ore'])
        self.assertEqual(changed['photo_path'], '/local/reef/nemo.jpg')
    def test_photo_rejects_nonlocal_paths(self):
        for path in ['https://example.com/a.jpg','/local/../a.jpg','/local/a.svg','/local/a.jpg?x=1']:
            with self.assertRaises(ValueError):
                module.valid_photo_path(path)

if __name__ == '__main__': unittest.main()
