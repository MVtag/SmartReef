"""Authenticated, administrator-only growth history API."""
import asyncio
from copy import deepcopy

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .growth import (MAX_BASE64, check_capacity, list_observations,
                     new_observation, public_observation)


class GrowthStore:
    """One bounded private store per aquarium; lazy loaded under a lock."""

    def __init__(self, hass, entry):
        self._store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.growth", private=True)
        self._lock = asyncio.Lock()
        self._observations = None

    async def _load(self):
        if self._observations is None:
            data = await self._store.async_load()
            self._observations = data["observations"] if data is not None else []

    async def async_list(self, record_id):
        async with self._lock:
            await self._load()
            return list_observations(self._observations, record_id)

    async def async_list_all(self):
        async with self._lock:
            await self._load()
            return [public_observation(o) for o in self._observations]

    async def async_add(self, record, payload):
        new = new_observation(record, payload, dt_util.utcnow().isoformat())
        async with self._lock:
            await self._load()
            check_capacity(self._observations, new)
            updated = [*self._observations, new]
            await self._store.async_save({"observations": updated})
            self._observations = updated
        return public_observation(new)

    async def async_photo(self, record_id, observation_id):
        async with self._lock:
            await self._load()
            observation = next((o for o in self._observations
                                if o["record_id"] == record_id and o["id"] == observation_id), None)
            if observation is None or not observation.get("photo"):
                raise ValueError("Photo not found")
            return {"photo": observation["photo"]}

    async def async_delete(self, record_id, observation_id):
        async with self._lock:
            await self._load()
            updated = [o for o in self._observations
                       if not (o["record_id"] == record_id and o["id"] == observation_id)]
            if len(updated) == len(self._observations):
                raise ValueError("Observation not found")
            await self._store.async_save({"observations": updated})
            self._observations = updated
        return {"deleted": observation_id}


TARGET = {vol.Required("aquarium_id"): str, vol.Required("record_id"): str}
OBS = {**TARGET, vol.Required("observation_id"): str}


def get_record(hass, msg):
    reef = hass.data.get(DOMAIN, {}).get(msg["aquarium_id"])
    if reef is None:
        raise ValueError("Aquarium not loaded")
    record = next((r for r in reef.data["records"] if r["id"] == msg["record_id"]), None)
    if record is None:
        raise ValueError("Livestock record not found")
    return reef.growth, deepcopy(record)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/growth/list", **TARGET})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        store, record = get_record(hass, msg)
        result = await store.async_list(record["id"])
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], {"observations": result})


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/growth/add", **TARGET,
    vol.Required("date"): vol.All(str, vol.Length(min=10, max=10)),
    vol.Optional("size_cm"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=1000)),
    vol.Optional("heads"): vol.All(int, vol.Range(min=0, max=100000)),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=2000)),
    vol.Optional("photo", default=""): vol.All(str, vol.Length(max=MAX_BASE64)),
})
@websocket_api.async_response
async def ws_add(hass, connection, msg):
    try:
        store, record = get_record(hass, msg)
        result = await store.async_add(record, msg)
    except (ValueError, ArithmeticError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/growth/photo", **OBS})
@websocket_api.async_response
async def ws_photo(hass, connection, msg):
    try:
        store, record = get_record(hass, msg)
        result = await store.async_photo(record["id"], msg["observation_id"])
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/growth/delete", **OBS})
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    try:
        store, record = get_record(hass, msg)
        result = await store.async_delete(record["id"], msg["observation_id"])
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


def register_growth_commands(hass):
    for command in (ws_list, ws_add, ws_photo, ws_delete):
        websocket_api.async_register_command(hass, command)
