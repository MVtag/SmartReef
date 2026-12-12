# SmartReef v1.2.0

**Your Reef. Your Control.**

SmartReef v1.2.0 adds an optional wave-program selector to the Overview card.

## Highlights
- Overview: livestock, costs, manual water tests, maintenance, dosing inventory, recent events and optional view shortcuts.
- Optional light toggle and light-program status from mapped Home Assistant entities.
- Select Red Sea ReefWave 25 or Aqua Medic SmartDrift 3.1 as the wave-pump model and map feed actions to Home Assistant scripts or button entities.
- Optional wave-program selector reads the current option and available choices from a mapped Home Assistant `select.*` entity.
- The other six SmartReef cards remain available as before. Existing dashboards and aquarium records need no migration.

## Configure wave programs
Edit the SmartReef Overview card and map **Wave program entity (select)** to the pump's `select.*` entity in Home Assistant. The selector displays the entity's available options and writes your selection through Home Assistant's `select.select_option` service. If the pump integration does not expose a `select` entity for wave programs, this control cannot operate that pump's programs.

SmartReef does not communicate directly with ReefBeat or Aqua Medic. Feed actions and pump controls depend on the entities exposed by your Home Assistant integrations and scripts. Verify each mapped action before using it with aquarium livestock.

## Install / update
Back up Home Assistant, update SmartReef through Marketplace and restart Home Assistant. For the unified loader use `/smartreef/frontend/smartreef-all.js?v=1.2.0`. Existing installations with individual resources may retain their paths and update cache queries to `?v=1.2.0`. See [README](README.md) and the [Danish guide](docs/da.md).

## Validation and limitations
The v1.0.0 administrator/non-administrator Collection access test was confirmed by the project owner. The new Overview controls and wave-program selector have not been tested with physical aquarium equipment or every third-party integration. Multi-aquarium isolation, non-demo reminders and recovery after write failures are not fully acceptance-tested. SmartReef does not calculate corrective doses or import JSON backups. Full Home Assistant backups remain the supported recovery method. The demo reset is not crash-atomic across stores. No official common Marketplace catalog listing is claimed.
