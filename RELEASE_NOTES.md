# SmartReef v1.0.0

**Your Reef. Your Control.**

The first planned public release of SmartReef brings seven dashboard cards and local aquarium record management together in one Home Assistant integration.

## Highlights
- Overview: livestock, costs, manual water tests, maintenance, reservoir inventory, recent events and optional view shortcuts.
- My Reef Collection: separate purchases, species grouping, starter species library and individual photo/growth history.
- Water Lab: ten manual measurement parameters, history charts and custom targets.
- Logbook: manual notes and automatic records from the source cards.
- Maintenance: recurring tasks, completion history and optional persistent Home Assistant notifications.
- Dosing Station: four manual inventory channels, dose/refill history and remaining-day estimates.
- Live Aquarium & Sump: read-only schematic and optional Home Assistant entity mappings.
- Administrator JSON export (including uploaded growth photos), SHA-256 integrity check and demo-only reset.
- Responsive layout, Danish/English UI, light/dark themes, single optional JavaScript module.
- Collection actions now use Home Assistant's administrator service registration, consistent with the detailed WebSocket APIs.

## Install / update
Use the existing SmartReef repository in Marketplace (Markedsplads), back up HA, install the version and restart. Existing installations may retain their working individual resources; for the unified loader use `/smartreef/frontend/smartreef-all.js?v=1.0.0`. No new store or data migration. See [README](README.md) and [Danish guide](docs/da.md).

## Validation and limitations
The RC series was tested by the project owner on desktop and iPhone, including manual records, restart persistence, maintenance, dose recording, photo export, demo reset and RC5 checksum verification. The final administrator-registration change requires a live administrator/non-administrator smoke test before publication. Multi-aquarium isolation, non-demo reminders, recovery after injected write failures and physical equipment have not undergone full acceptance testing. SmartReef does not control hardware, calculate corrective doses or offer JSON import. Full HA backups remain the supported recovery method. The demo reset is not crash-atomic across stores. Species images may be loaded from Wikimedia and are separately licensed.

Publish the release only after the final permission smoke test. Do not claim official Marketplace listing: custom repository installation is the tested path.
