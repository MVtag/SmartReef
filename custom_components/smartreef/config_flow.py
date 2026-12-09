"""Configure an aquarium without hardware."""
import voluptuous as vol
from homeassistant import config_entries
from .const import DOMAIN

class SmartReefConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title=user_input["name"], data=user_input)
        return self.async_show_form(step_id="user", data_schema=vol.Schema({
            vol.Required("name", default="My Reef"): vol.All(str, vol.Length(min=1, max=100)),
            vol.Required("manufacturer", default="Aqua Medic"): str,
            vol.Required("model", default="Armatus 250 White"): str,
            vol.Required("display_liters", default=190): vol.All(vol.Coerce(float), vol.Range(min=1, max=100000)),
            vol.Required("sump_liters", default=55): vol.All(vol.Coerce(float), vol.Range(min=0, max=100000)),
            vol.Required("reef_type", default="mixed"): vol.In(["mixed", "soft", "lps", "sps", "fish_only"]),
            vol.Required("demo_mode", default=False): bool,
        }))
