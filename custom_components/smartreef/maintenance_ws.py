"""Local maintenance store and administrator-only API."""
import asyncio
import logging
from copy import deepcopy

import voluptuous as vol
from homeassistant.components import persistent_notification, websocket_api
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .maintenance import (KINDS, MAX_TASKS, MAX_COMPLETIONS, complete_task,
                          due_tasks, task_record, task_view)
from .water_ws import get_reef, TARGET

_LOGGER = logging.getLogger(__name__)


class MaintenanceStore:
    def __init__(self, hass, entry):
        self.hass = hass
        self.entry = entry
        self._store = Store(hass, 1, f"smartreef.{entry.entry_id}.maintenance", private=True)
        self._lock = asyncio.Lock()
        self._data = None
        self._fingerprint = None
        self._notification_id = f"smartreef_maintenance_{entry.entry_id}"

    async def _load(self):
        if self._data is None:
            data = await self._store.async_load()
            self._data = data if data is not None else {"tasks": [], "completions": []}

    async def _save(self, updated):
        await self._store.async_save(updated)
        self._data = updated

    def _find(self, key):
        task = next((t for t in self._data["tasks"] if t["id"] == key), None)
        if task is None:
            raise ValueError("Task not found")
        return task

    async def async_list(self):
        async with self._lock:
            await self._load()
            today = dt_util.now().date()
            tasks = [task_view(t, today) for t in self._data["tasks"]]
            tasks.sort(key=lambda t: (not t["active"], t["due_date"], t["title"]))
            completions = sorted(self._data["completions"], key=lambda c: (c["completed_date"], c["created_at"]), reverse=True)
            return deepcopy({"today": today.isoformat(), "tasks": tasks,
                             "completions": completions[:100], "completion_count": len(completions)})

    async def async_completions(self):
        async with self._lock:
            await self._load()
            return deepcopy(self._data["completions"])

    async def async_save_task(self, payload):
        async with self._lock:
            await self._load()
            key = payload.get("task_id")
            existing = self._find(key) if key else None
            if existing and payload.get("revision") != existing["revision"]:
                raise ValueError("Task changed; refresh")
            if existing is None and len(self._data["tasks"]) >= MAX_TASKS:
                raise ValueError("Aquarium limit: 100 tasks including archived")
            task = task_record(payload, dt_util.utcnow().isoformat(), existing)
            updated = {**self._data, "tasks": [t for t in self._data["tasks"] if t["id"] != task["id"]] + [task]}
            await self._save(updated)
        await self.async_refresh_reminder()
        return deepcopy(task)

    async def async_complete(self, payload):
        async with self._lock:
            await self._load()
            if len(self._data["completions"]) >= MAX_COMPLETIONS:
                raise ValueError("Aquarium limit: 5000 completions")
            old = self._find(payload["task_id"])
            task, completion = complete_task(old, payload, dt_util.now().date(), dt_util.utcnow().isoformat())
            updated = {"tasks": [task if t["id"] == old["id"] else t for t in self._data["tasks"]],
                       "completions": [*self._data["completions"], completion]}
            await self._save(updated)
        await self.async_refresh_reminder()
        return deepcopy({"task": task, "completion": completion})

    async def async_archive(self, payload):
        from uuid import uuid4
        async with self._lock:
            await self._load()
            old = self._find(payload["task_id"])
            if old["revision"] != payload["revision"]:
                raise ValueError("Task changed; refresh")
            task = {**old, "active": not payload["archived"],
                    "revision": uuid4().hex, "updated_at": dt_util.utcnow().isoformat()}
            await self._save({**self._data, "tasks": [task if t["id"] == old["id"] else t for t in self._data["tasks"]]})
        await self.async_refresh_reminder()
        return deepcopy(task)

    async def async_refresh_reminder(self, _now=None):
        """One persistent notification per aquarium; no demo reminders."""
        try:
            async with self._lock:
                await self._load()
                due = [] if self.entry.data.get("demo_mode", False) else due_tasks(self._data["tasks"], dt_util.now().date())
                fingerprint = tuple(sorted((t["id"], t["due_date"]) for t in due))
                if fingerprint == self._fingerprint:
                    return
                if due:
                    # Do not interpret user-supplied task titles as Markdown.
                    persistent_notification.async_create(
                        self.hass, f"{len(due)} SmartReef maintenance task(s) due. Open the SmartReef Maintenance dashboard.",
                        title="SmartReef Maintenance", notification_id=self._notification_id)
                else:
                    persistent_notification.async_dismiss(self.hass, self._notification_id)
                self._fingerprint = fingerprint
        except Exception:
            _LOGGER.exception("Unable to refresh SmartReef maintenance reminder")


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "smartreef/maintenance/list", **TARGET})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        reef = get_reef(hass, msg)
        result = await reef.maintenance.async_list()
        result.update(aquarium_id=reef.entry.entry_id, aquarium_name=reef.entry.title,
                      demo_mode=reef.entry.data.get("demo_mode", False))
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/maintenance/save", **TARGET,
    vol.Optional("task_id"): str, vol.Optional("revision"): str,
    vol.Required("kind"): vol.In(KINDS), vol.Required("title"): vol.All(str, vol.Length(min=1, max=120)),
    vol.Required("interval_days"): vol.All(int, vol.Range(min=1, max=3650)),
    vol.Required("due_date"): vol.All(str, vol.Length(min=10, max=10)),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=1000)),
    vol.Optional("reminder", default=False): bool,
})
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).maintenance.async_save_task(msg)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/maintenance/complete", **TARGET,
    vol.Required("task_id"): str, vol.Required("revision"): str,
    vol.Required("completed_date"): vol.All(str, vol.Length(min=10, max=10)),
    vol.Optional("note", default=""): vol.All(str, vol.Length(max=1000)),
    vol.Optional("litres"): vol.All(vol.Coerce(float), vol.Range(min=0.01, max=100000)),
})
@websocket_api.async_response
async def ws_complete(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).maintenance.async_complete(msg)
    except (ValueError, ArithmeticError, TypeError) as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "smartreef/maintenance/archive", **TARGET,
    vol.Required("task_id"): str, vol.Required("revision"): str,
    vol.Required("archived"): bool,
})
@websocket_api.async_response
async def ws_archive(hass, connection, msg):
    try:
        result = await get_reef(hass, msg).maintenance.async_archive(msg)
    except ValueError as err:
        connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        return
    connection.send_result(msg["id"], result)


def register_maintenance_commands(hass):
    for command in (ws_list, ws_save, ws_complete, ws_archive):
        websocket_api.async_register_command(hass, command)
