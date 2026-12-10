"""Run without Home Assistant: python -m unittest discover -s tests -p test_backup_format.py -v."""
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import unittest

spec = importlib.util.spec_from_file_location(
    "backup_format", Path(__file__).parents[1] / "custom_components/smartreef/backup_format.py"
)
fmt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fmt)


class BackupFormatTests(unittest.TestCase):
    def make_export(self):
        data = {
            "collection": {"records": [{"name": "Klovnefisk æøå 🪸"}], "events": []},
            "growth": {"observations": [{"photo": "/9j/2Q=="}]},
            "water": {"sessions": [{"values": {"kh": 8.3, "nitrate": 0.0, "phosphate": 0.000001}}]},
            "logbook": {"entries": [{"note": "Vandskifte\n20 liter"}]},
            "maintenance": {"completions": [{"litres": 20.0}]},
            "dosing": {"channels": [{"remaining_ml": 740, "daily_ml": 10}]},
            "number_edges": [0, -0.0, 1e-7, 1e20, 9007199254740993, None, True],
        }
        return {"format": "smartreef-export", "version": 1,
                "aquarium": {"entry_id": "test", "demo_mode": True},
                "data": data, "sha256": fmt.fingerprint(data)}

    def test_exact_file_fingerprint(self):
        original = self.make_export()
        response = fmt.export_response(original, True)
        downloaded = json.loads(response["file_json"])
        self.assertEqual(downloaded, original)
        self.assertEqual(fmt.fingerprint(downloaded["data"]), downloaded["sha256"])
        self.assertIsInstance(downloaded["data"]["maintenance"]["completions"][0]["litres"], float)
        self.assertIn('"litres": 20.0', response["file_json"])
        self.assertNotIn("data", response)

    def test_legacy_object_unchanged(self):
        original = self.make_export()
        self.assertIs(fmt.export_response(original), original)

    def test_schema_one_hash_unchanged(self):
        original = self.make_export()
        canonical = json.dumps(original["data"], sort_keys=True, ensure_ascii=False,
                               allow_nan=False, separators=(",", ":"))
        self.assertEqual(fmt.fingerprint(original["data"]), hashlib.sha256(canonical.encode()).hexdigest())

    def test_mutation_detected(self):
        original = self.make_export()
        downloaded = json.loads(fmt.export_response(original, True)["file_json"])
        downloaded["data"]["dosing"]["channels"][0]["remaining_ml"] = 739
        self.assertNotEqual(fmt.fingerprint(downloaded["data"]), downloaded["sha256"])

    @unittest.skipUnless(shutil.which("node"), "Node.js not installed")
    def test_real_javascript_transport_preserves_file(self):
        original = self.make_export()
        response = fmt.export_response(original, True)
        wire = json.dumps(response, ensure_ascii=False).encode("utf-8")
        script = """
const fs=require('node:fs');
const reply=JSON.parse(fs.readFileSync(0,'utf8'));
(async()=>{const blob=new Blob([reply.file_json],{type:'application/json'});
process.stdout.write(Buffer.from(await blob.arrayBuffer()));})().catch(e=>{console.error(e);process.exit(1);});
"""
        saved = subprocess.run(["node", "-e", script], input=wire, capture_output=True, check=True).stdout
        self.assertEqual(saved, response["file_json"].encode("utf-8"))
        downloaded = json.loads(saved)
        self.assertEqual(fmt.fingerprint(downloaded["data"]), downloaded["sha256"])

    @unittest.skipUnless(shutil.which("node"), "Node.js not installed")
    def test_reproduces_rc4_numeric_loss(self):
        original = self.make_export()
        saved = subprocess.run(
            ["node", "-e", "process.stdout.write(JSON.stringify(JSON.parse(require('node:fs').readFileSync(0,'utf8'))));"],
            input=json.dumps(original, ensure_ascii=False).encode("utf-8"),
            capture_output=True, check=True,
        ).stdout
        self.assertNotEqual(fmt.fingerprint(json.loads(saved)["data"]), original["sha256"])

    def test_rejects_nonfinite_numbers(self):
        with self.assertRaises(ValueError):
            fmt.fingerprint({"bad": float("nan")})
