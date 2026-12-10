"""Portable export encoding, independent of Home Assistant.

Schema 1 fingerprints the data object using Python JSON encoding with sorted
keys, UTF-8, no ASCII escaping, and compact separators. Keep the serialized
file as text across the browser boundary: re-encoding numbers in JavaScript
can change the fingerprint even when their numeric values are equal.
"""
import hashlib
import json


def fingerprint(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False,
                                     allow_nan=False, separators=(",", ":")).encode("utf-8")).hexdigest()


def export_response(export, file_json=False):
    """Return a legacy object or an exact server-serialized download."""
    if not file_json:
        return export
    return {
        "format": export["format"],
        "version": export["version"],
        "aquarium": export["aquarium"],
        "sha256": export["sha256"],
        "file_json": json.dumps(export, ensure_ascii=False, allow_nan=False, indent=2) + "\n",
    }
