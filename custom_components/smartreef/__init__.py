"""SmartReef integration."""
import logging
from pathlib import Path
from datetime import timedelta
from homeassistant.helpers.event import async_track_time_interval

import voluptuous as vol
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
from .collection import summarize
from .const import DOMAIN, CATEGORIES, STATUSES
from .storage import ReefStorage
from .growth_ws import register_growth_commands
from .water_ws import register_water_commands
from .logbook_ws import register_logbook_commands
from .maintenance_ws import register_maintenance_commands
from .dosing_ws import register_dosing_commands

_LOGGER = logging.getLogger(__name__)
PLATFORMS = [Platform.SENSOR]
TARGET = {vol.Optional("aquarium_id"): cv.string}
ADD_SCHEMA = vol.Schema({**TARGET,
    vol.Required("species"): vol.All(cv.string, vol.Length(min=1, max=150)),
    vol.Optional("common_name", default=""): cv.string,
    vol.Optional("name", default=""): cv.string,
    vol.Required("category"): vol.In(CATEGORIES),
    vol.Required("quantity", default=1): vol.All(vol.Coerce(int), vol.Range(min=1, max=10000)),
    vol.Required("purchase_date"): cv.date,
    vol.Optional("price_dkk"): vol.All(vol.Coerce(float), vol.Range(min=0, max=10000000)),
    vol.Optional("shop", default=""): cv.string,
    vol.Optional("notes", default=""): cv.string,
    vol.Optional("photo_path", default=""): vol.All(cv.string, vol.Length(max=300)),
})

async def async_setup(hass, config):
    hass.data.setdefault(DOMAIN, {})
    register_growth_commands(hass)
    register_water_commands(hass)
    register_logbook_commands(hass)
    register_maintenance_commands(hass)
    register_dosing_commands(hass)
    # Serve only the packaged card, never local aquarium data.
    try:
        await hass.http.async_register_static_paths([
            StaticPathConfig('/smartreef/frontend/smartreef-collection-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-collection-card.js'), False),
            StaticPathConfig('/smartreef/frontend/smartreef-water-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-water-card.js'), False),
            StaticPathConfig('/smartreef/frontend/smartreef-logbook-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-logbook-card.js'), False),
            StaticPathConfig('/smartreef/frontend/smartreef-maintenance-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-maintenance-card.js'), False),
            StaticPathConfig('/smartreef/frontend/smartreef-dosing-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-dosing-card.js'), False),
            StaticPathConfig('/smartreef/frontend/smartreef-aquarium-card.js',
                             str(Path(__file__).parent / 'frontend' / 'smartreef-aquarium-card.js'), False)
        ])
    except Exception:
        _LOGGER.exception('Unable to register SmartReef card resource; integration remains available')

    def get_storage(call):
        stores = hass.data[DOMAIN]
        key = call.data.get("aquarium_id")
        if key is None and len(stores) == 1:
            return next(iter(stores.values()))
        if key in stores:
            return stores[key]
        raise HomeAssistantError("Choose a loaded aquarium_id (config entry ID).")

    async def add(call):
        try:
            result = await get_storage(call).async_add(dict(call.data), dt_util.utcnow().isoformat())
        except (ValueError, ArithmeticError) as err:
            raise HomeAssistantError(str(err)) from err
        return {"record": result}

    async def collection(call):
        storage = get_storage(call)
        snapshot = storage.snapshot()
        return {"aquarium_id": storage.entry.entry_id, "demo_mode": storage.entry.data.get("demo_mode", False),
                **snapshot, "summary": summarize(snapshot["records"])}

    async def edit(call):
        try:
            result = await get_storage(call).async_edit(call.data["record_id"], dict(call.data), dt_util.utcnow().isoformat())
        except (ValueError, ArithmeticError) as err:
            raise HomeAssistantError(str(err)) from err
        return {"record": result}

    async def status(call):
        try:
            result = await get_storage(call).async_status(call.data["record_id"], call.data["status"], dt_util.utcnow().isoformat())
        except ValueError as err:
            raise HomeAssistantError(str(err)) from err
        return {"record": result}

    hass.services.async_register(DOMAIN, "add_livestock", add, schema=ADD_SCHEMA, supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN, "edit_livestock", edit, schema=ADD_SCHEMA.extend({vol.Required("record_id"): cv.string}), supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN, "get_collection", collection, schema=vol.Schema(TARGET), supports_response=SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN, "set_status", status, schema=vol.Schema({**TARGET, vol.Required("record_id"): cv.string,
                                  vol.Required("status"): vol.In(STATUSES)}), supports_response=SupportsResponse.OPTIONAL)
    return True

async def async_setup_entry(hass, entry):
    storage = ReefStorage(hass, entry)
    await storage.async_load()
    hass.data[DOMAIN][entry.entry_id] = storage
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        hass.data[DOMAIN].pop(entry.entry_id, None)
        raise
    entry.async_on_unload(async_track_time_interval(hass, storage.maintenance.async_refresh_reminder, timedelta(hours=1)))
    await storage.maintenance.async_refresh_reminder()
    entry.async_on_unload(async_track_time_interval(hass, storage.dosing.async_refresh_reminder, timedelta(hours=1)))
    await storage.dosing.async_refresh_reminder()
    return True

async def async_unload_entry(hass, entry):
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    hass.data[DOMAIN].pop(entry.entry_id, None)
    return True
