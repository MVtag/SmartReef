"""Small summary sensors; detailed records available through get_collection."""
from homeassistant.components.sensor import SensorEntity
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.device_registry import DeviceEntryType
from homeassistant.core import callback
from .const import DOMAIN, SIGNAL
from .collection import summarize

SENSORS = [("active_total", "Livestock", "mdi:fish", None), ("fish", "Fish", "mdi:fish", None),
           ("coral", "Corals", "mdi:flower", None), ("invertebrate", "Invertebrates", "mdi:snail", None),
           ("spent_ore", "Purchase costs", "mdi:cash", "DKK")]

async def async_setup_entry(hass, entry, async_add_entities):
    storage = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([ReefSensor(storage, *spec) for spec in SENSORS])

class ReefSensor(SensorEntity):
    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(self, storage, key, name, icon, unit):
        self.storage = storage
        self.key = key
        entry = storage.entry
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_icon = icon
        self._attr_native_unit_of_measurement = unit
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)}, name=entry.title,
            manufacturer=entry.data["manufacturer"], model=entry.data["model"], entry_type=DeviceEntryType.SERVICE)

    @property
    def native_value(self):
        summary = summarize(self.storage.data["records"])
        if self.key == "spent_ore":
            return summary["spent_ore"] / 100
        if self.key == "active_total":
            return summary[self.key]
        return summary["counts"][self.key]

    @property
    def extra_state_attributes(self):
        attrs = {"aquarium_id": self.storage.entry.entry_id, "demo_mode": self.storage.entry.data.get("demo_mode", False)}
        if self.key == "spent_ore":
            attrs["unknown_prices"] = summarize(self.storage.data["records"])["unknown_prices"]
        return attrs

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL.format(self.storage.entry.entry_id), self._changed))

    @callback
    def _changed(self):
        self.async_write_ha_state()
