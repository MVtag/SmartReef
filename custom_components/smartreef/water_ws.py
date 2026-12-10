"""Authenticated, administrator-only Water Lab API."""
import asyncio
from copy import deepcopy

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .water import MAX_SESSIONS, latest_values, sorted_sessions, validate_session, validate_targets


class WaterStore:
    def __init__(self, hass, entry):
        self._store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.water", private=True)
        self._lock = asyncio.Lock()
        self._data = None

    async def _load(self):
        if self._data is None:
            data = await self._store.async_load()
            self._data = data if data is not None else {"sessions": [], "targets": {}}

    async def async_list(self):
        async with self._lock:
            await self._load()
            sessions = sorted_sessions(self._data["sessions"])
            return deepcopy({"sessions": sessions, "targets": self._data["targets"],
                             "latest": latest_values(sessions)})

    async def async_save_session(self, msg):
        async with self._lock:
            await self._load()
            updated = deepcopy(self._data)
            session_id = msg.get("session_id")
            existing = next((s for s in updated["sessions"] if s["id"] == session_id), None)
            if session_id and existing is None:
                raise ValueError("Measurement not found")
            if existing is None and len(updated["sessions"]) >= MAX_SESSIONS:
                raise ValueError("Aquarium limit: 2000 test sessions")
            session = validate_session(msg, dt_util.utcnow().isoformat(), existing)
            if existing:
                updated["sessions"] = [session if s["id"] == session_id else s for s in updated["sessions"]]
            else:
                updated["sessions"].append(session)
            await self._store.async_save(updated)
            self._data = updated
            return deepcopy(session)

    async def async_delete(self, session_id):
        async with self._lock:
            await self._load()
            updated = deepcopy(self._data)
            updated["sessions"] = [s for s in updated["sessions"] if s["id"] != session_id]
            if len(updated["sessions"]) == len(self._data["sessions"]):
                raise ValueError("Measurement not found")
            await self._store.async_save(updated)
            self._data = updated
            return {"deleted": session_id}

    async def async_targets(self, targets):
        checked = validate_targets(targets)
        async with self._lock:
            await self._load()
            updated = {**self._data, "targets": checked}
            await self._store.async_save(updated)
            self._data = updated
            return deepcopy(checked)


TARGET = {vol.Optional("aquarium_id"): str}


def get_reef(hass, msg):
    stores = hass.data.get(DOMAIN, {})
    key = msg.get("aquarium_id")
    if key is None and len(stores) == 1:
        return next(iter(stores.values()))
    if key in stores:
        return stores[key]
    raise ValueError("Select a loaded aquarium_id")


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/water/list", **TARGET})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        result = await reef.water.async_list()
        result.update(aquarium_id=reef.entry.entry_id, aquarium_name=reef.entry.title,
                      demo_mode=reef.entry.data.get("demo_mode", False))
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/water/save", **TARGET,
    vol.Optional("session_id"): str,
    vol.Required("measured_at"): vol.All(str, vol.Length(max=40)),
    vol.Required("values"): dict,
    vol.Optional("method", default=""): vol.All(str, vol.Length(max=100)),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=1000)),
})
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).water.async_save_session(msg)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/water/delete", **TARGET, vol.Required("session_id"): str})
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).water.async_delete(msg["session_id"])
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/water/targets", **TARGET, vol.Required("targets"): dict})
@websocket_api.async_response
async def ws_targets(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).water.async_targets(msg["targets"])
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


def register_water_commands(hass):
    for command in (ws_list, ws_save, ws_delete, ws_targets):
        websocket_api.async_register_command(hass, command)
