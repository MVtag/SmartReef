"""Pure Water Lab validation and summaries; input limits are not safety targets."""
from datetime import datetime
from math import isfinite
from uuid import uuid4

LIMITS = {"kh":[0,30],"calcium":[0,1500],"magnesium":[0,4000],"nitrate":[0,500],"phosphate":[0,50],"ammonia":[0,100],"nitrite":[0,100],"ph":[0,14],"salinity":[0,70],"temperature":[0,50]}
MAX_SESSIONS = 2000


def valid_number(key, value):
    if key not in LIMITS or isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError("Invalid measurement: " + key)
    low, high = LIMITS[key]
    if not isfinite(value) or not low <= value <= high:
        raise ValueError("Measurement outside input limits: " + key)
    return value


def validate_session(payload, timestamp, existing=None):
    raw = payload["measured_at"]
    dt = datetime.fromisoformat(raw)
    if dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("Measurement timestamp must include time zone")
    from datetime import timezone
    measured = dt.astimezone(timezone.utc).isoformat()
    values = payload["values"]
    if not isinstance(values, dict) or not values:
        raise ValueError("Enter at least one measurement")
    values = {k: valid_number(k, v) for k, v in values.items()}
    note, method = payload.get("note", ""), payload.get("method", "")
    if not isinstance(note, str) or not isinstance(method, str) or len(note) > 1000 or len(method) > 100:
        raise ValueError("Note or method too long")
    return {"id": existing["id"] if existing else uuid4().hex,
            "measured_at": measured, "created_at": existing["created_at"] if existing else timestamp,
            "updated_at": timestamp, "values": values, "note": note.strip(), "method": method.strip()}


def validate_targets(targets):
    if not isinstance(targets, dict):
        raise ValueError("Invalid target map")
    result = {}
    for key, bounds in targets.items():
        if not isinstance(bounds, list) or len(bounds) != 2:
            raise ValueError("Target must contain minimum and maximum")
        low, high = [valid_number(key, value) for value in bounds]
        if low > high:
            raise ValueError("Minimum exceeds maximum")
        result[key] = [low, high]
    return result


def sorted_sessions(sessions):
    return sorted(sessions, key=lambda s: (s["measured_at"], s["created_at"], s["id"]))


def latest_values(sessions):
    result = {}
    for session in sorted_sessions(sessions):
        for key, value in session["values"].items():
            result[key] = {"value": value, "measured_at": session["measured_at"]}
    return result
