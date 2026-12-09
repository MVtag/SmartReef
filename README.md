# SmartReef v0.1.0 — alpha

Local Home Assistant integration for aquarium management. No hardware required. Danish and English. This is a prototype, not tested inside a running Home Assistant installation. No equipment control, dashboard card, photo upload, water tests or species library yet.

## Install manually (test installation)

1. Back up Home Assistant.
2. Copy `custom_components/smartreef` to `/config/custom_components/smartreef` (do not nest folders).
3. Restart Home Assistant. Settings → Devices & services → Add integration → SmartReef.
4. Name the aquarium, configure volumes and optionally enable Demo Mode. For real data create a separate entry without Demo Mode.
5. Developer tools → Actions: run `smartreef.get_collection` to inspect data. Use the aquarium_id returned here when more than one aquarium is configured (also shown on summary sensor attributes).

The repository follows the HACS custom integration structure. HACS/custom repository installation is not tested and depends on your Home Assistant version. The `hacs.json` minimum is a proposed API baseline, not verified compatibility. Manual install is the primary alpha test path.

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

Build `smartreef-collection-card` with individual profiles and species grouping, then editing, photo history, water tests and maintenance. Integrate with existing equipment entities rather than duplicating critical device control.
