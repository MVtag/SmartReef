# SmartReef v1.1.0

**Your Reef. Your Control.**

SmartReef v1.1.0 adds optional aquarium controls to the Overview card while preserving the seven-card record-keeping integration.

## Highlights
- Overview: livestock summary, water readings, maintenance, dosing inventory, recent events and optional view shortcuts.
- Optional light toggle and light-program status from mapped Home Assistant entities.
- Choose ReefWave 25 or SmartDrift 3.1 in the card editor and map one or more feed actions to Home Assistant scripts, buttons, or input_buttons.
- My Reef Collection, Water Lab, Logbook, Maintenance, Dosing Station and Live Aquarium & Sump remain available as before.
- Existing dashboards and records need no migration; the controls remain hidden until configured.

## Configure the controls
Edit the SmartReef Overview card and fill in the optional control entity fields. The light toggle expects a `light.*` entity. The light-program status can use an entity state or one of its attributes. Feed actions expect Home Assistant `script.*`, `button.*` or `input_button.*` entities. The configured script or button must implement the desired pump/feed behavior.

SmartReef does not directly control ReefBeat or Aqua Medic devices. Whether a ReefBeat Feed Mode can be started from Home Assistant depends on the integration and entities available in that installation. SmartDrift's native Feed Mode has its own 10-minute behavior. Confirm each mapped action in Home Assistant before using it with livestock.

## Install / update
Back up Home Assistant, update the existing SmartReef custom repository through Marketplace and restart Home Assistant. Existing installations may keep individual resources; update the cache query to `?v=1.1.0`. For the unified loader use `/smartreef/frontend/smartreef-all.js?v=1.1.0`. See [README](README.md) and the [Danish guide](docs/da.md).

## Validation and limitations
The v1.0.0 administrator/non-administrator Collection access test was confirmed by the project owner. The new Overview controls have not been tested with physical aquarium equipment or every third-party integration. Verify mapped entities and actions before relying on them. Multi-aquarium isolation, non-demo reminders and recovery after write failures are not fully acceptance-tested. SmartReef does not calculate corrective doses or import JSON backups. Full Home Assistant backups remain the supported recovery method. The demo reset is not crash-atomic across stores. Species images may be loaded from Wikimedia and are separately licensed.

No official common Marketplace catalog listing is claimed; custom repository installation is the tested path.
