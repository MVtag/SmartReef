"""Authenticated, administrator-only aquarium logbook API."""
import asyncio
from copy import deepcopy

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .logbook import CATEGORIES, FILTERS, MAX_MANUAL, manual_entry, timeline, page
from .water_ws import get_reef, TARGET


class LogbookStore:
    def __init__(self, hass, entry):
        self._store = Store(hass, 1, f"smartreef.{entry.entry_id}.logbook", private=True)
        self._lock = asyncio.Lock()
        self._entries = None

    async def _load(self):
        if self._entries is None:
            data = await self._store.async_load()
            self._entries = data["entries"] if data is not None else []

    async def async_list(self):
        async with self._lock:
            await self._load()
            return deepcopy(self._entries)

    async def async_save(self, payload):
        async with self._lock:
            await self._load()
            key = payload.get("entry_id")
            existing = next((e for e in self._entries if e["id"] == key), None)
            if key and existing is None:
                raise ValueError("Log entry not found")
            if existing is None and len(self._entries) >= MAX_MANUAL:
                raise ValueError("Aquarium limit: 1000 manual log entries")
            item = manual_entry(payload, dt_util.utcnow().isoformat(), existing)
            updated = [e for e in self._entries if e["id"] != item["id"]] + [item]
            await self._store.async_save({"entries": updated})
            self._entries = updated
            return deepcopy(item)

    async def async_delete(self, key):
        async with self._lock:
            await self._load()
            updated = [e for e in self._entries if e["id"] != key]
            if len(updated) == len(self._entries):
                raise ValueError("Log entry not found")
            await self._store.async_save({"entries": updated})
            self._entries = updated
            return {"deleted": key}


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/logbook/list", **TARGET,
    vol.Optional("group", default="all"): vol.In(FILTERS),
    vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
    vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=100)),
})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        collection = reef.snapshot()
        water = await reef.water.async_list()
        growth = await reef.growth.async_list_all()
        manual = await reef.logbook.async_list()
        completions = await reef.maintenance.async_completions()
        dosing = await reef.dosing.async_events()
        result = page(timeline(collection["records"], collection["events"], water["sessions"], growth, manual, completions, dosing),
                      msg["group"], msg["offset"], msg["limit"])
        result.update(aquarium_id=reef.entry.entry_id, aquarium_name=reef.entry.title,
                      demo_mode=reef.entry.data.get("demo_mode", False))
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/logbook/save", **TARGET,
    vol.Optional("entry_id"): str,
    vol.Required("category"): vol.In(CATEGORIES),
    vol.Required("title"): vol.All(str, vol.Length(min=1, max=120)),
    vol.Required("occurred_at"): vol.All(str, vol.Length(max=40)),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=2000)),
    vol.Optional("litres"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=100000)),
})
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).logbook.async_save(msg)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/logbook/delete", **TARGET,
                                 vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).logbook.async_delete(msg["entry_id"])
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


def register_logbook_commands(hass):
    for command in (ws_list, ws_save, ws_delete):
        websocket_api.async_register_command(hass, command)
