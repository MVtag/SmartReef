"""Pure maintenance scheduling and validation (calendar days)."""
from datetime import date, datetime, timedelta
from math import isfinite
from uuid import uuid4

KINDS = ("water_change","skimmer","filter","pump","ato","calibration","water_test","custom")
MAX_TASKS = 100
MAX_COMPLETIONS = 5000


def text(value, limit, required=False):
    if not isinstance(value, str) or len(value) > limit or (required and not value.strip()):
        raise ValueError("Invalid text")
    return value.strip()


def day(value):
    if not isinstance(value, str):
        raise ValueError("Invalid date")
    d = date.fromisoformat(value)
    if d.isoformat() != value or not 1900 <= d.year <= 9900:
        raise ValueError("Use YYYY-MM-DD")
    return d


def task_record(payload, timestamp, existing=None):
    kind = payload["kind"]
    interval = payload["interval_days"]
    if kind not in KINDS or isinstance(interval, bool) or not isinstance(interval, int) or not 1 <= interval <= 3650:
        raise ValueError("Invalid task type or interval")
    due = day(payload["due_date"]).isoformat()
    reminder = payload.get("reminder", False)
    if not isinstance(reminder, bool):
        raise ValueError("Invalid reminder setting")
    return {"id": existing["id"] if existing else uuid4().hex,
            "kind": kind, "title": text(payload["title"], 120, True),
            "interval_days": interval, "due_date": due,
            "note": text(payload.get("note", ""), 1000), "reminder": reminder,
            "active": existing["active"] if existing else True,
            "last_completed": existing.get("last_completed") if existing else None,
            "created_at": existing["created_at"] if existing else timestamp,
            "updated_at": timestamp, "revision": uuid4().hex}


def complete_task(task, payload, today, timestamp):
    if not task["active"] or payload["revision"] != task["revision"]:
        raise ValueError("Task changed; refresh before completing")
    completed = day(payload["completed_date"])
    if completed > today or (task.get("last_completed") and completed < day(task["last_completed"])):
        raise ValueError("Completion date must not be in the future or before the last completion")
    litres = payload.get("litres")
    if litres is not None and (task["kind"] != "water_change" or isinstance(litres, bool) or not isinstance(litres, (float, int)) or not isfinite(litres) or not 0 < litres <= 100000):
        raise ValueError("Invalid water change volume")
    completion = {"id": uuid4().hex, "task_id": task["id"], "kind": task["kind"],
                  "title": task["title"], "completed_date": completed.isoformat(),
                  "created_at": timestamp, "note": text(payload.get("note", ""), 1000), "litres": litres}
    updated = {**task, "last_completed": completed.isoformat(),
               "due_date": (completed + timedelta(days=task["interval_days"])).isoformat(),
               "updated_at": timestamp, "revision": uuid4().hex}
    return updated, completion


def task_view(task, today):
    remaining = (day(task["due_date"]) - today).days
    return {**task, "days_remaining": remaining,
            "status": "archived" if not task["active"] else "overdue" if remaining < 0 else "today" if remaining == 0 else "upcoming"}


def due_tasks(tasks, today):
    return [t for t in tasks if t["active"] and t["reminder"] and day(t["due_date"]) <= today]
