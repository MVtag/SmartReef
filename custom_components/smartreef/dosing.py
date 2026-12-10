"""Pure dosing inventory bookkeeping. Never controls a dosing pump."""
from datetime import datetime, timezone
from math import isfinite
from uuid import uuid4
import re

MAX_EVENTS = 10000
METRICS = ("", "kh", "calcium", "magnesium", "nitrate", "phosphate", "ph", "salinity", "temperature")
KINDS = ("dose", "refill", "adjust")
MAX_ML = 1000000


def number(value, lower=0, upper=MAX_ML):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not isfinite(value) or not lower <= value <= upper:
        raise ValueError("Invalid numeric value")
    return round(value, 3)


def text(value, limit, required=False):
    if not isinstance(value, str) or len(value) > limit or (required and not value.strip()):
        raise ValueError("Invalid text")
    return value.strip()


def sensor_id(value):
    value = text(value, 255)
    if value and not re.fullmatch(r"sensor\.[a-z0-9_]+", value):
        raise ValueError("Select a read-only sensor entity")
    return value


def new_channels():
    return [{"channel": i, "label": "", "capacity_ml": None, "remaining_ml": None,
             "daily_ml": None, "metric": "", "level_sensor": "", "daily_sensor": "",
             "reminder": False, "threshold_days": 3, "revision": uuid4().hex,
             "level_updated_at": None} for i in range(1, 5)]


def configure(channel, data):
    if data["revision"] != channel["revision"]:
        raise ValueError("Channel changed; refresh")
    capacity = number(data["capacity_ml"], 0.001)
    if channel["remaining_ml"] is not None and channel["remaining_ml"] > capacity:
        raise ValueError("Adjust inventory before reducing capacity")
    daily = data.get("daily_ml")
    if daily is not None:
        daily = number(daily)
    metric = data.get("metric", "")
    if metric not in METRICS or not isinstance(data.get("reminder", False), bool):
        raise ValueError("Invalid channel configuration")
    return {**channel, "label": text(data["label"], 100, True),
            "capacity_ml": capacity, "daily_ml": daily, "metric": metric,
            "level_sensor": sensor_id(data.get("level_sensor", "")),
            "daily_sensor": sensor_id(data.get("daily_sensor", "")),
            "reminder": data.get("reminder", False),
            "threshold_days": number(data.get("threshold_days", 3), 0.1, 365),
            "revision": uuid4().hex}


def apply_event(channel, data, now):
    if data["revision"] != channel["revision"]:
        raise ValueError("Channel changed; refresh")
    if channel["capacity_ml"] is None:
        raise ValueError("Configure channel first")
    kind = data["kind"]
    if kind not in KINDS:
        raise ValueError("Invalid event")
    amount = number(data["amount_ml"], 0 if kind == "adjust" else 0.001)
    previous = channel["remaining_ml"]
    if kind == "adjust":
        remaining = amount
    elif previous is None:
        raise ValueError("Set the actual reservoir level first")
    else:
        remaining = round(previous + (amount if kind == "refill" else -amount), 3)
    if not 0 <= remaining <= channel["capacity_ml"]:
        raise ValueError("Resulting reservoir level outside capacity")
    event = {"id": uuid4().hex, "channel": channel["channel"], "label": channel["label"],
             "kind": kind, "amount_ml": amount, "remaining_ml": remaining,
             "previous_ml": previous, "occurred_at": now,
             "note": text(data.get("note", ""), 1000)}
    return {**channel, "remaining_ml": remaining, "level_updated_at": now,
            "revision": uuid4().hex}, event


def view(channel):
    remaining, daily = channel["remaining_ml"], channel["daily_ml"]
    days = remaining / daily if remaining is not None and daily is not None and daily > 0 else None
    return {**channel, "estimated_days": days,
            "low": bool(remaining is not None and (remaining == 0 or (days is not None and days <= channel["threshold_days"])))}
