"""Pure logbook validation and read-only timeline projection."""
from datetime import datetime, timezone
from math import isfinite
from uuid import uuid4

CATEGORIES = ("note", "water_change", "maintenance", "feeding", "equipment", "observation")
FILTERS = ("all", "livestock", "water", "growth", "care", "notes")
MAX_MANUAL = 1000


def manual_entry(payload, timestamp, existing=None):
    category = payload["category"]
    if category not in CATEGORIES:
        raise ValueError("Invalid logbook category")
    title = payload["title"].strip()
    note = payload.get("note", "").strip()
    if not title or len(title) > 120 or len(note) > 2000:
        raise ValueError("Enter a title of 1–120 characters and notes of up to 2000 characters")
    dt = datetime.fromisoformat(payload["occurred_at"])
    if dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("Timestamp must include time zone")
    litres = payload.get("litres")
    if litres is not None:
        if category != "water_change" or isinstance(litres, bool) or not isinstance(litres, (float, int)) or not isfinite(litres) or not 0 < litres <= 100000:
            raise ValueError("Invalid water change volume")
    return {"id": existing["id"] if existing else uuid4().hex,
            "category": category, "title": title, "note": note, "litres": litres,
            "occurred_at": dt.astimezone(timezone.utc).isoformat(),
            "created_at": existing["created_at"] if existing else timestamp,
            "updated_at": timestamp}


def timeline(records, events, sessions, observations, manual, completions=(), dosing=()):
    """Project current source records without duplicating purchases or exposing images."""
    out = []
    by_id = {r["id"]: r for r in records}
    for r in records:
        out.append({"id": "purchase:" + r["id"], "group": "livestock", "kind": "purchase",
                    "when": r["purchase_date"], "date_only": True, "name": r.get("name") or r.get("common_name") or r["species"],
                    "species": r["species"], "quantity": r["quantity"], "price_ore": r.get("price_ore"), "shop": r.get("shop", "")})
    for i, event in enumerate(events):
        r = by_id.get(event.get("record_id"))
        if not r or event.get("type") not in ("status", "edit"):
            continue
        out.append({"id": "event:" + str(i), "group": "livestock", "kind": event["type"],
                    "when": event["timestamp"], "name": r.get("name") or r.get("common_name") or r["species"],
                    "from_status": event.get("from"), "to_status": event.get("to")})
    for s in sessions:
        out.append({"id": "water:" + s["id"], "group": "water", "kind": "water",
                    "when": s["measured_at"], "values": s["values"], "method": s.get("method", ""), "note": s.get("note", "")})
    for o in observations:
        r = by_id.get(o["record_id"])
        if not r:
            continue
        out.append({"id": "growth:" + o["id"], "group": "growth", "kind": "growth",
                    "when": o["date"], "date_only": True, "name": r.get("name") or r.get("common_name") or r["species"],
                    "size_cm": o.get("size_cm"), "heads": o.get("heads"), "has_photo": bool(o.get("has_photo")), "note": o.get("note", "")})
    for m in manual:
        out.append({"id": "manual:" + m["id"], "group": "care" if m["category"] in ("water_change", "maintenance", "feeding", "equipment") else "notes",
                    "kind": m["category"], "when": m["occurred_at"], "title": m["title"], "note": m["note"], "litres": m.get("litres"),
                    "manual_id": m["id"]})
    for c in completions:
        out.append({"id": "maintenance:" + c["id"], "group": "care",
                    "kind": "water_change" if c["kind"] == "water_change" else "maintenance",
                    "when": c["completed_date"], "date_only": True, "title": c["title"],
                    "note": c.get("note", ""), "litres": c.get("litres")})
    for d in dosing:
        labels = {"dose": "Dose / Dosering", "refill": "Refill / Genopfyldning", "adjust": "Level / Niveau"}
        label = labels.get(d["kind"], d["kind"])
        detail = f'{d["amount_ml"]:g} ml | Remaining / Rest: {d["remaining_ml"]:g} ml'
        note = d.get("note", "")
        out.append({"id": "dosing:" + d["id"], "group": "care", "kind": "equipment",
                    "when": d["occurred_at"], "title": f'{label} · {d["label"]}',
                    "note": detail + ("\n" + note if note else "")})
    return sorted(out, key=lambda e: (e["when"], e["id"]), reverse=True)


def page(entries, group="all", offset=0, limit=50):
    if group not in FILTERS or offset < 0 or not 1 <= limit <= 100:
        raise ValueError("Invalid timeline filter or page")
    selected = entries if group == "all" else [e for e in entries if e["group"] == group]
    return {"entries": selected[offset:offset+limit], "total": len(selected)}
