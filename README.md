<p align="center"><img src="docs/smartreef.svg" alt="SmartReef logo" width="100"></p>

# SmartReef

**Your Reef. Your Control.**

SmartReef is a local Home Assistant custom integration for saltwater aquarium records, water testing and equipment observation. Danish and English interface, responsive cards, light/dark themes, one repository. No aquarium hardware is required to try the demo.

**Version 1.8.0.** Adds live light and flow context and a visual tank planner to the Coral Guide. See [release notes](RELEASE_NOTES.md) for setup details and limitations.

[Dansk installationsvejledning](docs/da.md) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/MVtag/SmartReef/issues)

## Eight cards

| Card | Features | YAML type |
| --- | --- | --- |
| Overview | Summary, recent events, shortcuts, export | `custom:smartreef-overview-card` |
| My Reef Collection | Purchases, species library, individual photo history | `custom:smartreef-collection-card` |
| Coral Guide | Coral species, live mapped light/flow signals, difficulty, placement and care notes | `custom:smartreef-coral-guide-card` |
| Water Lab | Ten manual water parameters, charts, targets | `custom:smartreef-water-card` |
| Logbook | Notes and projected source events | `custom:smartreef-logbook-card` |
| Maintenance | Recurring tasks, completion history, reminders | `custom:smartreef-maintenance-card` |
| Dosing Station | Four-channel manual inventory and history | `custom:smartreef-dosing-card` |
| Live Aquarium | Read-only entity display and schematic | `custom:smartreef-aquarium-card` |

## Installation — Marketplace (Markedsplads)

1. Create a full Home Assistant backup.
2. Open Settings → Marketplace (Danish: Indstillinger → Markedsplads). Add the custom repository `https://github.com/MVtag/SmartReef` as an integration, or update your existing SmartReef installation.
3. Install SmartReef and restart Home Assistant. For a first installation, add SmartReef from Settings → Devices & services → Add integration. Set a name and volumes; choose demo mode for testing only.
4. For a fresh dashboard, go to Settings → Dashboards → Resources (enable advanced mode if necessary). Add a single **JavaScript module**:
   `/smartreef/frontend/smartreef-all.js?v=1.8.0`
5. Reload the browser/app, then add cards using the picker or YAML below. Do not combine the unified module with individual module resources.

The existing repository metadata declares HA 2025.1.0 as a minimum, but that is not a tested compatibility guarantee. The owner's Marketplace workflow was tested on their 2026 installation. Custom-repository installation does not imply official Marketplace listing.

### Live coral-guide sensor context

The Coral Guide reads mapped lamp state/dimming and return/circulation flow sensors from a SmartReef Live Aquarium & Sump card on the same dashboard view. If a PAR sensor is available, map it there too; the guide compares its reading with each coral's suggested range. Values update as Home Assistant entities change. Lamp state and return flow do not measure PAR or current at every coral location. A PAR comparison applies only where the sensor is measuring; use it alongside the guide's suggested starting zones.

### Coral aquascape planner

Open the **Plan tank** view in the Coral Guide to arrange rocks, a cave arch, shipwreck, castle, Quidditch decoration and catalogued corals. Switch between front and top views and adjust the tank dimensions; the initial plan is 75 × 50 × 55 cm, matching the Aqua Medic Armatus 250. Select a coral to see its recommended sandbed or rock ledge, suggested PAR range, care notes and an on-tank position marker. Each catalogue entry has its own small coral illustration. The bubble-tip anemone has a separate filter and no fixed PAR target; its profile emphasizes a rock crevice and its mobility. Use **Place coral** to add it at the suggested point, then drag if needed. If a PAR sensor is mapped, the guide compares its current reading with the selected coral's range and clearly marks that the reading applies only at the sensor. Lamp state and flow mappings remain equipment context, not a tank-wide coral-level map. Drag decorations to arrange them. The layout is saved in the current browser's local storage and does not sync to another device. The illustrated reef is a visual planning aid, not a PAR or flow simulation.

### Update an existing installation

Keep the existing config entry, dashboard cards and data. For the unified loader change its query to `?v=1.8.0`. For individual modules retain your existing paths and add `/smartreef/frontend/smartreef-coral-guide-card.js?v=1.8.0` as a JavaScript module to use the new card. If refreshing caches, change existing card queries to `?v=1.8.0`. No new backend data migration. Overview controls are optional and must be mapped to entities exposed by Home Assistant integrations. The wave-program selector uses a mapped `select.*` entity and only shows the options provided by that entity. SmartReef does not communicate directly with ReefBeat or Aqua Medic. Restart Home Assistant after updating. Existing dashboards work without adding control mappings.

Manual alternative: copy `custom_components/smartreef` to `/config/custom_components/smartreef`, restart, and follow steps 3–5.

## Dashboard YAML

```yaml
type: custom:smartreef-overview-card
title: SmartReef Overview
```

Add the remaining cards individually, using the types in the table. For multiple entries, set `aquarium_id` consistently in the six data cards (the ID is available in SmartReef summary sensor attributes or `smartreef.get_collection`). Live Aquarium maps entities independently.

Optional shortcuts in Overview: configure the actual dashboard view paths in the visual editor or YAML, for example:

```yaml
type: custom:smartreef-overview-card
title: SmartReef Overview
links:
  collection: /dashboard-smartreef/collection
  water: /dashboard-smartreef/water
  aquarium: /dashboard-smartreef/live-aquarium
```

These are example paths; create corresponding views or replace them with your actual paths. Supported keys: collection, water, logbook, maintenance, dosing, aquarium.

## Features and data handling

### Collection and photo history
Each purchase is a record with its own date, status, quantity, optional name, shop, notes and total price in DKK; groups use the normalized species name. Status applies to the whole purchase record. Active counts exclude sold, deceased and quarantined records. Cost is historical purchase cost, not animal value. Six starter species profiles are provided; enter other species manually. The Paletkirurg / Regal blue tang profile is not a stocking recommendation for a small tank.

Expand a record to edit or add a dated observation, size in cm, coral head count or photo. Photos are converted in the browser to JPEG (up to 1280 px and 350 KB); HEIC depends on browser decoding. Limits: 60 photos, 300 observations per aquarium, input file 30 MB. Uploaded growth photos are private, administrator-only, stored locally. The older optional `/local/` profile photo path is publicly served by HA; do not put private photos there. Stock images are loaded from Wikimedia by the browser (client IP may be visible); `external_images: false` disables those requests. Stock photos are not photos of your livestock. See credits below.

### Water Lab
Enter any subset of KH (dKH), Ca/Mg/NO3/PO4/total ammonia/nitrite (ppm), pH, salinity (ppt, not specific gravity), temperature (°C). Blank is unknown; zero is a measured value. Do not mix ion concentrations and N/P reporting. Graphs show 7/30/90 days or all data. Targets are optional and user-defined; green means within your configured target, not a safety guarantee or dosing instruction.

### Logbook
Manual notes and projected events from collection, water tests, growth, maintenance and dosing. Automatic entries are edited at the source, not duplicated. Source edits can change the displayed history, so it is not an immutable audit log. Up to 1000 manual entries.

### Maintenance
Set a first date and interval in calendar days; completion computes the next date from the actual completion date. Optional persistent HA notifications are suppressed in demo. Limits: 100 tasks, 5000 completions. No automatic water changes, equipment actions or mobile push notifications.

### Dosing Station
Configure capacity and product, then record actual remaining ml; record completed doses and refills manually. Remaining days = recorded ml / planned ml/day. Inventory does not decline automatically. Optional read-only sensor mappings are shown separately and do not adjust inventory or trigger dose calculations. Notifications use manual inventory and are suppressed in demo. Up to 10000 events. No hardware commands.

### Live Aquarium & Sump

```yaml
type: custom:smartreef-aquarium-card
title: SmartReef Live Aquarium
model: My reef aquarium
demo_mode: true
animate: true
```

Card demo mode is independent of integration demo mode. Disable it for real sensor mappings and use the visual editor or `entities` mapping. Nineteen slots cover water readings, levels, energy and equipment signals. Missing/unavailable states are not running states. Animation follows mapped on-signals and does not prove flow or safe operation. Display/sump waterlines are schematic; ATO graphic uses a valid percentage. No pump/relay control, alarm system or safety interlock. Keep critical equipment autonomous.

## Data & backup

The six local stores are isolated by config entry. Detailed records/actions are administrator features. Summary sensors are normal HA entities governed by HA entity permissions. The Overview exports JSON schema 1 with all six stores and uploaded growth photos; external /local/ images, dashboard settings and config-entry settings are not included. SHA-256 covers only the data object with Python sorted-key compact JSON encoded as UTF-8. It detects data changes, not authenticity. The browser saves server-generated JSON text unchanged to preserve numeric formatting.

Demo reset requires a matching fresh export hash and explicit RESET DEMO confirmation. It writes a private recovery copy before resetting to Nemo and Marlin and clearing other test records. It attempts rollback on failure but is not crash-atomic. **Take a full HA backup before resetting.** No JSON import or automatic recovery UI. Store exports privately; do not share real data in public issue reports. Never edit .storage manually. Removing an integration entry does not automatically delete the underlying stores.

## Verification

The owner verified v1.0.0 administrator and non-administrator Collection access. The Overview controls and wave-program selector were not live-tested with aquarium equipment; map and verify each Home Assistant action before relying on it. Non-demo reminders, multiple aquariums and recovery under failure remain unverified. No official Marketplace listing is claimed.

Standalone export regressions: `python -m unittest discover -s tests -p test_backup_format.py -v` (Node.js needed for JS transport). Other unit tests are in tests; full HA tests need an appropriate HA environment.

## License and credits

MIT for SmartReef code. Photographs retain their original licenses. See [LICENSE](LICENSE).

### Photo attribution

- [Amphiprion ocellaris](https://commons.wikimedia.org/wiki/File:Amphiprion_ocellaris01.JPG) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-clown-fish/).
- [Gramma loreto](https://commons.wikimedia.org/wiki/File:Gramma_loreto_01.jpg) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-basslets-dottybacks/).
- [Nemateleotris magnifica](https://commons.wikimedia.org/wiki/File:Nemateleotris_magnifica.jpg) — Jenny (JennyHuang), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-jawfish-dartfish/).
- [Lysmata amboinensis](https://commons.wikimedia.org/wiki/File:Lysmata_amboinensis_Shrimp.jpg) — Lonnie Huffman, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-invertebrates/how-to-look-after-marine-crustaceans/).
- [Euphyllia glabrescens](https://commons.wikimedia.org/wiki/File:Euphyllia_glabrescens_(Hard_coral)_with_polyps_extended.jpg) — Nick Hobgood, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/corals/how-to-look-after-large-polyp-stony-corals/).

- [Paracanthurus hepatus](https://commons.wikimedia.org/wiki/File:Paracanthurus_hepatus_-_Wilhelma_01.jpg) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://www.qualitymarine.com/quality-marine/fish/tangs/paracanthurus/blue-hippo-31506/).

Photographs retain their original licenses; the SmartReef code is MIT.
