"""Local, versioned storage with serialized writes."""
import asyncio
from copy import deepcopy
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_send
from .collection import demo_records, new_record, edit_record
from .const import DOMAIN, SIGNAL
from .growth_ws import GrowthStore
from .water_ws import WaterStore
from .logbook_ws import LogbookStore
from .maintenance_ws import MaintenanceStore
from .dosing_ws import DosingStore

class ReefStorage:
    def __init__(self, hass, entry):
        self.hass = hass
        self.entry = entry
        self.store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}")
        self.lock = asyncio.Lock()
        self.growth = GrowthStore(hass, entry)
        self.water = WaterStore(hass, entry)
        self.logbook = LogbookStore(hass, entry)
        self.maintenance = MaintenanceStore(hass, entry)
        self.dosing = DosingStore(hass, entry)
        self.data = {"records": [], "events": []}

    async def async_load(self):
        loaded = await self.store.async_load()
        if loaded is not None:
            self.data = loaded
        else:
            if self.entry.data.get("demo_mode"):
                self.data["records"] = demo_records()
            await self.store.async_save(self.data)

    async def async_add(self, payload, timestamp):
        record = new_record(payload)
        async with self.lock:
            updated = deepcopy(self.data)
            updated["records"].append(record)
            updated["events"].append({"type": "purchase", "record_id": record["id"], "timestamp": timestamp})
            await self.store.async_save(updated)
            self.data = updated
        async_dispatcher_send(self.hass, SIGNAL.format(self.entry.entry_id))
        return deepcopy(record)

    async def async_edit(self, record_id, payload, timestamp):
        async with self.lock:
            updated = deepcopy(self.data)
            index = next((i for i, r in enumerate(updated["records"]) if r["id"] == record_id), None)
            if index is None:
                raise ValueError("Unknown record ID")
            record = edit_record(updated["records"][index], payload)
            updated["records"][index] = record
            updated["events"].append({"type": "edit", "record_id": record_id, "timestamp": timestamp})
            await self.store.async_save(updated)
            self.data = updated
        async_dispatcher_send(self.hass, SIGNAL.format(self.entry.entry_id))
        return deepcopy(record)

    async def async_status(self, record_id, status, timestamp):
        async with self.lock:
            updated = deepcopy(self.data)
            record = next((r for r in updated["records"] if r["id"] == record_id), None)
            if record is None:
                raise ValueError("Unknown record ID")
            old = record["status"]
            if old == status:
                return deepcopy(record)
            record["status"] = status
            updated["events"].append({"type": "status", "record_id": record_id, "from": old, "to": status, "timestamp": timestamp})
            await self.store.async_save(updated)
            self.data = updated
        async_dispatcher_send(self.hass, SIGNAL.format(self.entry.entry_id))
        return deepcopy(record)

    def snapshot(self):
        return deepcopy(self.data)
