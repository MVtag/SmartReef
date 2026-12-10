"""Pure helpers for private photo and growth history."""
import base64
import binascii
from datetime import date
from math import isfinite
from uuid import uuid4

MAX_PHOTO_BYTES = 350_000
MAX_BASE64 = ((MAX_PHOTO_BYTES + 2) // 3) * 4
MAX_PHOTOS = 60
MAX_OBSERVATIONS = 300


def validate_photo(value):
    """Accept only bounded JPEG data, never URLs, paths or SVG."""
    if not value:
        return ""
    if not isinstance(value, str) or len(value) > MAX_BASE64:
        raise ValueError("Photo exceeds 350 KB")
    try:
        raw = base64.b64decode(value, validate=True)
    except (ValueError, binascii.Error) as err:
        raise ValueError("Invalid photo encoding") from err
    if len(raw) > MAX_PHOTO_BYTES or not raw.startswith(b"\xff\xd8\xff") or not raw.endswith(b"\xff\xd9"):
        raise ValueError("A JPEG photo of at most 350 KB is required")
    return value


def new_observation(record, payload, timestamp):
    day = date.fromisoformat(payload["date"]).isoformat()
    size = payload.get("size_cm")
    heads = payload.get("heads")
    note = payload.get("note", "").strip()
    photo = validate_photo(payload.get("photo", ""))
    if size is not None:
        size = float(size)
        if not isfinite(size) or not 0 < size <= 1000:
            raise ValueError("Invalid size in cm")
    if heads is not None:
        if record["category"] != "coral" or isinstance(heads, bool) or not isinstance(heads, int) or not 0 <= heads <= 100000:
            raise ValueError("Head count is only supported for corals")
    if len(note) > 2000:
        raise ValueError("Note exceeds 2000 characters")
    if not (photo or note or size is not None or heads is not None):
        raise ValueError("Enter a photo, note or measurement")
    return {"id": uuid4().hex, "record_id": record["id"], "date": day,
            "created_at": timestamp, "size_cm": size, "heads": heads,
            "note": note, "photo": photo}


def public_observation(observation):
    """Metadata only: never return the large image in list responses."""
    return {**{k: v for k, v in observation.items() if k != "photo"},
            "has_photo": bool(observation.get("photo"))}


def list_observations(observations, record_id):
    return [public_observation(o) for o in sorted(
        (o for o in observations if o["record_id"] == record_id),
        key=lambda o: (o["date"], o["created_at"], o["id"]))]


def check_capacity(observations, new):
    if len(observations) >= MAX_OBSERVATIONS:
        raise ValueError("Aquarium limit: 300 observations")
    if new.get("photo") and sum(bool(o.get("photo")) for o in observations) >= MAX_PHOTOS:
        raise ValueError("Aquarium limit: 60 photos")
