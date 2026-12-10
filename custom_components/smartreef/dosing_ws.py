"""Administrator-only, read-only hardware monitoring and manual dosing log."""
import asyncio
import logging
from copy import deepcopy
import voluptuous as vol
from homeassistant.components import persistent_notification, websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .dosing import MAX_EVENTS, METRICS, KINDS, apply_event, configure, new_channels, view
from .water_ws import get_reef, TARGET

_LOGGER = logging.getLogger(__name__)


class DosingStore:
    def __init__(self, hass, entry):
        self.hass = hass
        self.entry = entry
        self._store = Store(hass, 1, f"smartreef.{entry.entry_id}.dosing", private=True)
        self._lock = asyncio.Lock()
        self._data = None
        self._fingerprint = None
        self._notification_id = f"smartreef_dosing_{entry.entry_id}"

    async def _load(self):
        if self._data is None:
            data = await self._store.async_load()
            if data is None:
                data = {"channels": new_channels(), "events": []}
                await self._store.async_save(data)
            self._data = data

    async def async_list(self):
        async with self._lock:
            await self._load()
            return deepcopy({"channels": [view(c) for c in self._data["channels"]],
                             "events": list(reversed(self._data["events"][-100:])),
                             "event_count": len(self._data["events"])})

    async def async_events(self):
        async with self._lock:
            await self._load()
            return deepcopy(self._data["events"])

    async def async_change(self, payload, event=False):
        async with self._lock:
            await self._load()
            updated = deepcopy(self._data)
            index = payload["channel"] - 1
            old = updated["channels"][index]
            if event:
                if len(updated["events"]) >= MAX_EVENTS:
                    raise ValueError("Aquarium limit: 10000 dosing entries")
                channel, item = apply_event(old, payload, dt_util.utcnow().isoformat())
                updated["events"].append(item)
            else:
                channel = configure(old, payload)
            updated["channels"][index] = channel
            await self._store.async_save(updated)
            self._data = updated
        await self.async_refresh_reminder()
        return deepcopy(view(channel))

    async def async_refresh_reminder(self, _now=None):
        try:
            async with self._lock:
                await self._load()
                low = [] if self.entry.data.get("demo_mode", False) else [
                    c for c in self._data["channels"] if c["reminder"] and view(c)["low"]]
                fingerprint = tuple(c["channel"] for c in low)
                if fingerprint == self._fingerprint:
                    return
                if low:
                    persistent_notification.async_create(
                        self.hass, f"{len(low)} SmartReef dosing reservoir(s) need checking based on manually recorded inventory. Verify actual levels.",
                        title="SmartReef Dosing Station", notification_id=self._notification_id)
                else:
                    persistent_notification.async_dismiss(self.hass, self._notification_id)
                self._fingerprint = fingerprint
        except Exception:
            _LOGGER.exception("Unable to refresh SmartReef dosing reminder")


CHANNEL = {**TARGET, vol.Required("channel"): vol.All(int, vol.Range(min=1, max=4)),
           vol.Required("revision"): str}


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/dosing/list", **TARGET})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        result = await reef.dosing.async_list()
        water = await reef.water.async_list()
        result.update(aquarium_id=reef.entry.entry_id, aquarium_name=reef.entry.title,
                      demo_mode=reef.entry.data.get("demo_mode", False), water=water["latest"])
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/dosing/configure", **CHANNEL,
    vol.Required("label"): vol.All(str, vol.Length(min=1, max=100)),
    vol.Required("capacity_ml"): vol.Any(int, float),
    vol.Optional("daily_ml"): vol.Any(None, int, float),
    vol.Optional("metric", default=""): vol.In(METRICS),
    vol.Optional("level_sensor", default=""): str,
    vol.Optional("daily_sensor", default=""): str,
    vol.Optional("reminder", default=False): bool,
    vol.Optional("threshold_days", default=3): vol.Any(int, float),
})
@websocket_api.async_response
async def ws_configure(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).dosing.async_change(msg)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/dosing/event", **CHANNEL,
    vol.Required("kind"): vol.In(KINDS),
    vol.Required("amount_ml"): vol.Any(int, float),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=1000)),
})
@websocket_api.async_response
async def ws_event(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).dosing.async_change(msg, event=True)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


def register_dosing_commands(hass):
    for command in (ws_list, ws_configure, ws_event):
        websocket_api.async_register_command(hass, command)
