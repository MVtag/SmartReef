"""Administrator-only portable data export. Does not expose files over HTTP."""
from contextlib import AsyncExitStack
from copy import deepcopy
from datetime import datetime, timezone
import logging

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .backup_format import fingerprint, export_response
from .const import SIGNAL
from .collection import demo_records
from .dosing import new_channels
from .water_ws import get_reef, TARGET

_LOGGER = logging.getLogger(__name__)
FORMAT = "smartreef-export"
VERSION = 1


def require_demo(entry):
    if entry.data.get("demo_mode") is not True:
        raise ValueError("Reset is allowed only for a demo aquarium")


def section_specs(reef):
    # Fixed order. Existing writers acquire only one of these locks.
    return [
        ("collection", reef, "lock", "store", "data", None),
        ("growth", reef.growth, "_lock", "_store", "_observations", "observations"),
        ("water", reef.water, "_lock", "_store", "_data", None),
        ("logbook", reef.logbook, "_lock", "_store", "_entries", "entries"),
        ("maintenance", reef.maintenance, "_lock", "_store", "_data", None),
        ("dosing", reef.dosing, "_lock", "_store", "_data", None),
    ]


async def lock_sections(stack, reef):
    specs = section_specs(reef)
    for _, owner, lock, _, _, _ in specs:
        await stack.enter_async_context(getattr(owner, lock))
    for _, owner, _, _, _, _ in specs[1:]:
        await owner._load()
    return specs


def snapshot(specs):
    result = {}
    for name, owner, _, _, attr, wrapper in specs:
        value = deepcopy(getattr(owner, attr))
        result[name] = {wrapper: value} if wrapper else value
    return result


def make_export(reef, data):
    return {"format": FORMAT, "version": VERSION,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "aquarium": {"entry_id": reef.entry.entry_id, "name": reef.entry.title,
                         "demo_mode": reef.entry.data.get("demo_mode") is True},
            "data": data, "sha256": fingerprint(data)}


async def export_reef(reef, file_json=False):
    async with AsyncExitStack() as stack:
        specs = await lock_sections(stack, reef)
        data = snapshot(specs)
    # Large photo payloads: hash/JSON encoding away from the event loop.
    def encode():
        return export_response(make_export(reef, data), file_json)

    return await reef.hass.async_add_executor_job(encode)


async def reset_demo(reef, expected):
    require_demo(reef.entry)
    async with AsyncExitStack() as stack:
        specs = await lock_sections(stack, reef)
        original = snapshot(specs)
        backup = await reef.hass.async_add_executor_job(make_export, reef, original)
        if backup["sha256"] != expected:
            raise ValueError("Data changed since export. Export again before resetting.")
        # Persist an independent recovery copy before any writes. No live entry is touched.
        recovery = Store(reef.hass, 1, f"smartreef.{reef.entry.entry_id}.demo_recovery", private=True)
        await recovery.async_save(backup)
        clean = {"collection": {"records": demo_records(), "events": []},
                 "growth": {"observations": []}, "water": {"sessions": [], "targets": {}},
                 "logbook": {"entries": []}, "maintenance": {"tasks": [], "completions": []},
                 "dosing": {"channels": new_channels(), "events": []}}
        written = []
        try:
            for name, owner, _, store, attr, wrapper in specs:
                written.append((name, owner, store, attr, wrapper))
                await getattr(owner, store).async_save(clean[name])
                setattr(owner, attr, clean[name][wrapper] if wrapper else clean[name])
        except Exception as err:
            failures = []
            for name, owner, store, attr, wrapper in reversed(written):
                try:
                    await getattr(owner, store).async_save(original[name])
                    setattr(owner, attr, original[name][wrapper] if wrapper else original[name])
                except Exception:
                    failures.append(name)
                    _LOGGER.exception("SmartReef rollback failed for %s", name)
            if failures:
                raise RuntimeError("Demo reset incomplete. Recovery backup retained; restore using administrator procedure.") from err
            raise RuntimeError("Demo reset failed; original data restored.") from err
    async_dispatcher_send(reef.hass, SIGNAL.format(reef.entry.entry_id))
    return {"reset": True, "recovery_key": f"smartreef.{reef.entry.entry_id}.demo_recovery"}


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/backup/export", **TARGET,
                                  vol.Optional("file_json", default=False): bool})
@websocket_api.async_response
async def ws_export(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        result = await export_reef(reef, msg.get("file_json", False))
    except Exception as err:
        _LOGGER.exception("SmartReef export failed")
        connection.send_error(msg["id"], "export_failed", str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/backup/reset_demo",
    vol.Required("aquarium_id"): str,
    vol.Required("sha256"): vol.All(str, vol.Match(r"^[0-9a-f]{64}$")),
    vol.Required("confirm"): "RESET DEMO",
})
@websocket_api.async_response
async def ws_reset(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        result = await reset_demo(reef, msg["sha256"])
    except Exception as err:
        _LOGGER.warning("SmartReef demo reset rejected or failed: %s", err)
        connection.send_error(msg["id"], "reset_failed", str(err))
        return
    connection.send_result(msg["id"], result)


def register_backup_commands(hass):
    for command in (ws_export, ws_reset):
        websocket_api.async_register_command(hass, command)
