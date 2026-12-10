"""Backend acceptance tests need Home Assistant and a test config entry."""
import unittest
from types import SimpleNamespace
from unittest.mock import patch
from custom_components.smartreef.backup_ws import fingerprint, require_demo


class BackupGuards(unittest.TestCase):
    def test_hash_order_and_changes(self):
        self.assertEqual(fingerprint({"x": 1, "y": 2}), fingerprint({"y": 2, "x": 1}))
        self.assertNotEqual(fingerprint({"x": 1}), fingerprint({"x": 2}))

    def test_demo_requires_exact_true(self):
        for value in (False, None, "true", 1):
            with self.assertRaises(ValueError):
                require_demo(SimpleNamespace(data={"demo_mode": value}))
        require_demo(SimpleNamespace(data={"demo_mode": True}))
