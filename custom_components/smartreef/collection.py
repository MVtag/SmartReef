"""Pure collection operations; prices stored as integer øre."""
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from uuid import uuid4
import re


def valid_photo_path(value):
    if not value:
        return ""
    if not re.fullmatch(r"/local/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp)", value, re.IGNORECASE):
        raise ValueError("Photo must be a /local/ image path (jpg, jpeg, png or webp)")
    if any(part in (".", "..") for part in value.split("/")):
        raise ValueError("Invalid photo path")
    return value


def new_record(data):
    quantity = int(data["quantity"])
    if quantity < 1:
        raise ValueError("Quantity must be positive")
    purchase_date = date.fromisoformat(str(data["purchase_date"])).isoformat()
    price = data.get("price_dkk")
    cents = None if price is None else int((Decimal(str(price)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))
    if cents is not None and cents < 0:
        raise ValueError("Price must not be negative")
    species = " ".join(data["species"].split())
    if not species:
        raise ValueError("Species cannot be empty")
    return {"id": uuid4().hex, "species": species, "species_key": species.casefold(),
            "common_name": data.get("common_name", ""), "name": data.get("name", ""),
            "category": data["category"], "quantity": quantity, "purchase_date": purchase_date,
            "price_ore": cents, "shop": data.get("shop", ""), "notes": data.get("notes", ""),
            "status": "active", "photo_path": valid_photo_path(data.get("photo_path", ""))}


def edit_record(original, data):
    replacement = new_record(data)
    replacement["id"] = original["id"]
    replacement["status"] = original["status"]
    return {**original, **replacement}


def summarize(records):
    groups = {}
    counts = dict.fromkeys(("fish", "coral", "invertebrate", "other"), 0)
    spent = 0
    unknown = 0
    for record in records:
        price = record["price_ore"]
        spent += price or 0
        unknown += int(price is None)
        key = record["species_key"]
        group = groups.setdefault(key, {"species": record["species"], "common_name": record["common_name"],
                                        "active_quantity": 0, "purchases": 0, "spent_ore": 0, "unknown_prices": 0})
        group["purchases"] += 1
        group["spent_ore"] += price or 0
        group["unknown_prices"] += int(price is None)
        if record["status"] == "active":
            group["active_quantity"] += record["quantity"]
            counts[record["category"]] += record["quantity"]
    return {"counts": counts, "active_total": sum(counts.values()), "spent_ore": spent,
            "unknown_prices": unknown, "groups": sorted(groups.values(), key=lambda g: g["species"].casefold())}


def demo_records():
    return [new_record(dict(species="Amphiprion ocellaris", common_name="Klovnefisk", name=name,
                            category="fish", quantity=1, purchase_date=day, price_dkk=price, shop="Demo"))
            for name, day, price in [("Nemo", "2026-03-14", 249), ("Marlin", "2026-04-08", 299)]]
