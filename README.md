# SmartReef v0.2.0 — alpha

Local Home Assistant integration for aquarium management. No hardware required. Danish and English. The v0.1.0 integration has been installed with working demo sensors. v0.2.0 bundles the first Collection Card; its live UI still needs testing. No equipment control, photo upload, water tests or species library yet.

## Install manually (test installation)

1. Back up Home Assistant.
2. Copy `custom_components/smartreef` to `/config/custom_components/smartreef` (do not nest folders).
3. Restart Home Assistant. Settings → Devices & services → Add integration → SmartReef.
4. Name the aquarium, configure volumes and optionally enable Demo Mode. For real data create a separate entry without Demo Mode.
5. Developer tools → Actions: run `smartreef.get_collection` to inspect data. Use the aquarium_id returned here when more than one aquarium is configured (also shown on summary sensor attributes).

The repository follows the HACS custom integration structure. HACS/custom repository installation is not tested and depends on your Home Assistant version. The `hacs.json` minimum is a proposed API baseline, not verified compatibility. Manual install is the primary alpha test path.

## My Reef Collection Card

One HACS Integration repository contains both backend and frontend. After updating SmartReef and restarting Home Assistant, add a dashboard resource once (Settings → Dashboards → Resources; enable Advanced Mode if necessary):

- URL: `/smartreef/frontend/smartreef-collection-card.js?v=0.2.0`
- Type: JavaScript module

For YAML resource mode, add that URL as a module in the Lovelace resources configuration instead. Do not add a second HACS Dashboard repository. Reload the browser and search for My Reef Collection in the card picker, or use:

```yaml
type: custom:smartreef-collection-card
title: My Reef Collection
```

With multiple aquariums, set `aquarium_id` to the appropriate config entry ID (available on SmartReef sensor attributes or in the visual card editor). The card reads the existing service API, groups animals by species and displays separate purchases. It refreshes every 30 seconds when not editing, and after successful additions. The form registers one individual or group purchase, in DKK. Unknown prices are excluded from totals. Photos, editing and status-changing UI are planned. The frontend is served locally, not from a CDN. Demo entries remain separate from real entries; this update does not change the stored schema.

## Example: two separate purchases

Run each action separately, without aquarium_id if exactly one SmartReef aquarium is loaded. These are sample records, not real livestock.

```yaml
action: smartreef.add_livestock
data:
  species: Amphiprion ocellaris
  common_name: Klovnefisk
  name: Nemo
  category: fish
  quantity: 1
  purchase_date: '2026-03-14'
  price_dkk: 249
  shop: Tropeland
```

```yaml
action: smartreef.add_livestock
data:
  species: Amphiprion ocellaris
  common_name: Klovnefisk
  name: Marlin
  category: fish
  quantity: 1
  purchase_date: '2026-04-08'
  price_dkk: 299
  shop: Tropeland
```

```yaml
action: smartreef.get_collection
data: {}
```

Each purchase is a record with its own ID, date, optional total price and status. Records group by normalized scientific name. A group purchase (e.g. 10 snails) is one record, with quantity 10; status applies to the whole record in this alpha. Prices are DKK and stored in øre. Unknown prices are tracked separately and excluded from totals. Purchase cost is historical, not current animal value. Active counts exclude quarantined, sold and deceased records. Demo mode seeds two fictional purchases once and never controls hardware. Do not repeat sample add actions in a demo entry unless testing duplicate purchases.

`smartreef.set_status` accepts `record_id` and `status` (active, quarantine, sold, deceased). Summary sensors refresh after successful storage writes. Data is saved in Home Assistant's local `.storage` directory per config entry; removing the entry does not delete the underlying data in this alpha. Back up Home Assistant; do not edit `.storage` manually. No cloud requests.

## Tests

`python -m unittest discover -s tests -v` tests pure collection logic. A real HA installation test, HACS validation, permissions review and UI testing remain necessary before release.

## Next

Test the bundled collection card in Home Assistant, then add editing, photo history, water tests and maintenance. Integrate with existing equipment entities rather than duplicating critical device control.
