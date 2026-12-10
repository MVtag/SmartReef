# SmartReef v1.0.0 RC5 — release candidate

Local Home Assistant integration for aquarium management. No hardware required. Danish and English. The v0.1.0 integration has been installed with working demo sensors. v0.2.0 collection display has been tested by the project owner. v0.3.0 adds a starter species library, individual edits, status changes and optional local image paths. This update still needs a live HA test. Manual Water Lab is now included. No equipment control or automatic dosing yet.

## Install or update via Marketplace (Markedsplads)

1. Back up Home Assistant.
2. Open Settings → Marketplace (Indstillinger → Markedsplads), find the installed SmartReef repository or add from link: https://github.com/MVtag/SmartReef.
3. Select the integration version/available main commit and install or update; restart Home Assistant. Keep your existing config entry.
4. Existing installation: retain the seven existing JavaScript module resources; change the query on each to `?v=1.0.0rc5`. Do not add duplicates or mix individual resources with the unified module.
5. Fresh installation: add only `/smartreef/frontend/smartreef-all.js?v=1.0.0rc5` as a JavaScript module in Settings → Dashboards → Resources. This imports all seven cards. Do not mix the unified module with separate modules. Resource addition is manual; the integration does not modify Lovelace resource storage.
6. Reload the browser/app. Add the desired custom cards. For multiple aquariums use the same aquarium_id in the data cards.

## Install manually (test installation)

1. Back up Home Assistant.
2. Copy `custom_components/smartreef` to `/config/custom_components/smartreef` (do not nest folders).
3. Restart Home Assistant. Settings → Devices & services → Add integration → SmartReef.
4. Name the aquarium, configure volumes and optionally enable Demo Mode. For real data create a separate entry without Demo Mode.
5. Developer tools → Actions: run `smartreef.get_collection` to inspect data. Use the aquarium_id returned here when more than one aquarium is configured (also shown on summary sensor attributes).

Home Assistant 2026.11 and newer use Settings → Marketplace (Danish: Indstillinger → Markedsplads). Keep the required `hacs.json` metadata filename. The project owner has verified Marketplace updates, Overview readout on desktop and iPhone, light/dark mode, demo reset, persistence of tested records across restart, maintenance completion, dose registration and export with a growth photo. RC5 requires a fresh export verification.

## My Reef Collection Card

One Marketplace integration repository contains both backend and frontend. After updating SmartReef and restarting Home Assistant, add a dashboard resource once (Settings → Dashboards → Resources; enable Advanced Mode if necessary):

- URL: `/smartreef/frontend/smartreef-collection-card.js?v=0.4.0`
- Type: JavaScript module

For YAML resource mode, add that URL as a module in the Lovelace resources configuration instead. Do not add a second dashboard repository. Reload the browser and search for My Reef Collection in the card picker, or use:

```yaml
type: custom:smartreef-collection-card
title: My Reef Collection
```

With multiple aquariums, set `aquarium_id` to the appropriate config entry ID (available on SmartReef sensor attributes or in the visual card editor). The card reads the existing service API, groups animals by species and displays separate purchases. It refreshes every 30 seconds when not editing, and after successful additions. The form registers one individual or group purchase, in DKK. Unknown prices are excluded from totals. Photos, editing, status changes and individual growth history are included. The frontend is served locally, not from a CDN. Demo entries remain separate from real entries; this update does not change the stored schema.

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

`python -m unittest discover -s tests -v` tests pure collection logic. A real HA installation test, Marketplace validation, permissions review and UI testing remain necessary before release.

## Release candidate validation

Validate all seven cards in a real Home Assistant installation, verify storage survives restart, and check demo isolation and permissions before calling this stable. Critical equipment remains autonomous.

## v0.3.0 Species Library

Six starter entries: Ocellaris clownfish, Royal gramma, Firefish, Cleaner shrimp, Torch coral and Regal blue tang. The search alias Dory remains available, and the species carries an explicit small-tank warning; inclusion is not a stocking recommendation. Search in Danish, English or Latin; choose an entry to prefill the purchase form, or enter any species manually. Expand a species group to see the photo and care summary. Individual purchase dates and IDs remain separate. Use Edit to replace details, or the status selector to change an entire record/group. Old records without photos remain compatible. Optional personal photo: place a jpg/jpeg/png/webp file in `/config/www/reef/` and enter `/local/reef/filename.jpg`. **Do not place sensitive pictures there: HA serves `/local/` files without authentication.** The older public local photo-path option remains available; private direct upload is now available in the separate growth history. Stock photos are not photos of your own animals. Stock photos are loaded by the browser from Wikimedia (no referrer; Wikimedia can see the client's IP); set `external_images: false` to disable these requests. Set `layout: compact` or `layout: large`. Care profiles are general guidance, not compatibility guarantees. Verify requirements before stocking.

### Photo attribution

- [Amphiprion ocellaris](https://commons.wikimedia.org/wiki/File:Amphiprion_ocellaris01.JPG) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-clown-fish/).
- [Gramma loreto](https://commons.wikimedia.org/wiki/File:Gramma_loreto_01.jpg) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-basslets-dottybacks/).
- [Nemateleotris magnifica](https://commons.wikimedia.org/wiki/File:Nemateleotris_magnifica.jpg) — Jenny (JennyHuang), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-jawfish-dartfish/).
- [Lysmata amboinensis](https://commons.wikimedia.org/wiki/File:Lysmata_amboinensis_Shrimp.jpg) — Lonnie Huffman, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-invertebrates/how-to-look-after-marine-crustaceans/).
- [Euphyllia glabrescens](https://commons.wikimedia.org/wiki/File:Euphyllia_glabrescens_(Hard_coral)_with_polyps_extended.jpg) — Nick Hobgood, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://ornamentalfish.org/what-we-do/advice-information/care-sheets/corals/how-to-look-after-large-polyp-stony-corals/).

- [Paracanthurus hepatus](https://commons.wikimedia.org/wiki/File:Paracanthurus_hepatus_-_Wilhelma_01.jpg) — H. Zell, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), Wikimedia Commons; resized by Wikimedia and may be cropped on display. [Care source](https://www.qualitymarine.com/quality-marine/fish/tangs/paracanthurus/blue-hippo-31506/).

Photographs retain their original licenses; the SmartReef code is MIT. Updating the resource query to `?v=0.4.0` avoids stale browser caches. No new repository required.

## v0.4.0 — Photo history & growth

Expand an animal group and select Photo history & growth on the individual record. Add a dated observation, size in cm, coral head count (corals only), a note and/or a photo from your phone or computer. Compare the first and latest uploaded photos side by side; individual photos can also be opened or deleted. Group records share one history. Existing profile photos and purchases are unchanged. Historical photos are not automatically copied from the old public `/local/` image path.

The browser decodes and re-encodes photos as JPEG (up to 1280 px on the longest side and 350 KB); HEIC decoding depends on browser support, so use JPG/PNG if needed. Photos and observations are stored in a separate private Home Assistant Store per aquarium, included in normal config backups, and accessed through administrator-only WebSocket commands. No public image URL or external upload is created. Image list responses omit image payloads. Alpha limits: 60 photos and 300 observations per aquarium, input file 30 MB. This bounds storage and backup size. Deletion is permanent; older backups may still retain images. Stock species images remain separately controlled by `external_images`. Use administrator access for photo history. A live mobile/browser and Home Assistant test is pending. The existing card resource is updated in place; no additional repository or card is required.


## v0.5.0 — Water Lab

Add a second JavaScript module resource: `/smartreef/frontend/smartreef-water-card.js?v=0.5.0`.
Keep your collection resource (v0.4.0 remains compatible). Add a manual dashboard card:

```yaml
type: custom:smartreef-water-card
title: SmartReef Water Lab
```

Set `aquarium_id` if multiple entries are loaded (visual editor or YAML). Admin access required. Enter any subset of ten measurements in one dated test session. Leave unmeasured values blank; actual zero is stored as zero. Choose the correct unit: dKH, ppm for Ca/Mg/NO3/PO4/total NH3/NH4+/NO2, pH, ppt salinity (not specific gravity), Celsius. Do not mix ion concentrations and N/P reporting. Optional test-kit name and notes are stored. Select a metric tile to see the 7/30/90-day or all-time chart, based on actual measurement timestamps. Latest values are selected per metric. Edit or delete complete test sessions. Set personal min/max targets in the card; all are unset initially, not a universal reef recipe. Green means within your configured target, not safe water or a dosing instruction. Red Sea's [Marine Care kit](https://g1.redseafish.com/reef-care-program/tank-maturation/marine-care-multi-test-kit-maturation/) covers pH, KH, ammonia, nitrate, nitrite; [nutrient management](https://g1.redseafish.com/reef-care-program/algae-management-program/) covers nitrate and phosphate. Use the actual kit instructions and aquarium-specific target plan.

Each aquarium has separate private storage, up to 2000 test sessions, including demo entries. Demo data is not seeded; add test readings yourself. Stored timestamps are UTC, shown in browser local time. No automatic testing, sensor entities, alerts or dosing. Existing collection and growth stores are untouched. Live HA testing pending.


## v0.6.0 — Logbook

Add a **third** JavaScript module resource, retaining the Collection and Water Lab resources:
`/smartreef/frontend/smartreef-logbook-card.js?v=0.6.0`.

```yaml
type: custom:smartreef-logbook-card
title: SmartReef Logbook
```

The administrator-only logbook projects existing purchases (one per record, including demo purchases), status changes, record edits, water tests and growth observations into a paginated timeline. It does not duplicate or migrate them. Dates without a recorded time are shown without a time; timestamped events are shown in browser local time. Source edits and deletions are reflected on refresh; historical purchase descriptions use the current saved record, not an immutable audit log. Actual image payloads are never returned by the timeline API. Manual entries support notes, observations, water changes (optional litres), maintenance, feeding and equipment. Edit/delete manual entries from the logbook; automatic entries belong to the source cards. Maximum 1000 manual entries per aquarium. Separate private local store, demo/real separation, bilingual UI and category filters. Refresh manually or every minute on the first page. No dosing control, reminders or automated maintenance scheduling yet. Live Home Assistant testing pending.


## v0.7.0 — Maintenance

Keep all three existing resources and add a fourth JavaScript module:
`/smartreef/frontend/smartreef-maintenance-card.js?v=0.7.0`.

```yaml
type: custom:smartreef-maintenance-card
title: SmartReef Maintenance
```

Administrator access required. Create tasks from editable templates (water change, skimmer cup, filter media, pumps, ATO, sensor calibration, water tests, custom). No tasks are seeded automatically. Set interval in calendar days and first due date; example intervals are placeholders, not equipment-specific recommendations. The card displays due/overdue/upcoming counts, days remaining, progress and recent completions. Completion stores the actual date, optional note and water change litres, and calculates the next due date from that date. A revision token rejects stale or duplicate requests. Archive/restore tasks without deleting completion history. Maximum 100 tasks including archived and 5000 completions per aquarium. Logbook automatically projects completion records from the same atomic store; no duplicate manual log entries. Completion history is not editable/deletable in this alpha.

Optional per-task reminders create one persistent Home Assistant notification per aquarium when tasks are due, checked on startup, hourly, and on task changes. Notifications are suppressed for demo aquariums; they are not mobile push notifications. Dismissing a reminder does not complete a task. No equipment control, automatic water changes, dosing or sensor-triggered tasks. Dates use Home Assistant's local calendar. Existing card resources and stored data remain unchanged. Live HA testing pending.


## v0.8.0 — Dosing Station

Keep the four existing dashboard resources and add a fifth JavaScript module:
`/smartreef/frontend/smartreef-dosing-card.js?v=0.8.0`.

```yaml
type: custom:smartreef-dosing-card
title: SmartReef Dosing Station
```

Four configurable channels suitable for a four-head doser such as ReefDose 4. No automatic hardware discovery or connection; no device commands, pump control, dosing recommendations or automatic corrections. The planned daily amount is informational only. Start by configuring a product and reservoir capacity, then record the actual current reservoir volume. Log completed doses and refills manually; inventory changes only when you record an event. Level corrections are explicit events. Remaining days = recorded remaining ml / manually entered planned ml/day; no automatic countdown or deduction. Verify the real level. Optional HA sensor entity IDs (sensor domain only) display read-only values separately when units are ml or ml/day (ml/d, ml/dag also accepted). They never affect manual inventory, estimates or reminders. Link a Water Lab metric to display its latest reading without calculating a dose. Optional persistent HA notifications use manual inventory and planned dose, suppressed in demo mode. No mobile push. Events are atomic with channel updates, revisions reject stale writes. All events are projected into Logbook under Care; latest 100 shown in the dosing card. Up to 10000 events per aquarium. History cannot be edited or deleted in this alpha. Local private storage; admin access required. No fabricated demo readings. Live HA and actual ReefDose testing pending.


## v0.9.0 — Live Aquarium & Sump

Keep the five existing dashboard resources and add a sixth JavaScript module:
`/smartreef/frontend/smartreef-aquarium-card.js?v=0.9.0`.

```yaml
type: custom:smartreef-aquarium-card
title: SmartReef Live Aquarium
model: Aqua Medic Armatus 250 White
demo_mode: true
animate: true
```

The optional card-level demo mode explicitly displays simulated values and ignores mapped entities; it is separate from the integration's own demo setting. Turn off demo mode in the visual editor to use live readings. Map existing Home Assistant entities individually under `entities` (or use the visual editor). Example (replace these fictional IDs with your own):

```yaml
type: custom:smartreef-aquarium-card
title: SmartReef Live Aquarium
model: Aqua Medic Armatus 250 White
demo_mode: false
entities:
  temperature: sensor.my_reef_temperature
  salinity: sensor.my_reef_salinity
  return_pump: switch.my_reef_return_pump
  circulation_1: switch.my_reef_circulation
  power: sensor.my_reef_total_power
```

Nineteen mapping slots: temperature, salinity, pH, display level, sump level, ATO reservoir level, return flow, total power, energy meter reading; return pump, two circulation pumps, skimmer, filter, two lights, heater, cooler, ATO signal. Numeric sensor units are displayed as reported, not converted. Equipment accepts on/off state from sensor, binary_sensor, switch, light or fan domains; other states show unsupported. Missing, unknown and unavailable states never imply running. ATO reservoir illustration fills only from a valid percent reading; display and sump waterlines are fixed schematic artwork, not level readings. Return, circulation and top-up animation is based on on-signals, not confirmation of physical water movement. Respects reduced-motion preference. The diagram is generic, not a dimensioned or verified Armatus plumbing plan. All mappings are Lovelace config; no new backend store, hardware integration, service calls, alarms or equipment control. Live data depends on your installed HA integrations. Energy is the selected entity's meter reading, not automatic total energy per day. Demo is off by default. Existing stored data and cards unchanged. Live HA/mobile testing pending.


## v1.0.0 RC1 — Overview

```yaml
type: custom:smartreef-overview-card
title: SmartReef Overview
```

Optional `links` mapping keys: collection, water, logbook, maintenance, dosing, aquarium. Supply the actual local paths of your dashboard views, e.g. `/smartreef/water`, or configure them in the visual editor. The administrator-only Overview reads the existing Water Lab, Collection, Maintenance, Dosing and Logbook APIs; it resolves the aquarium via Water Lab before fetching the other sections. No new storage or hardware commands. Empty values remain unknown; individual section errors are shown. Demo entries remain separate. Live Aquarium stays a separate read-only card. Refreshes every minute while connected. The six existing frontend files remain unchanged to reduce upgrade risk. Overview has a new coral/wave brand motif; full styling convergence is pending.

| Card | YAML type |
| --- | --- |
| collection | `custom:smartreef-collection-card` |
| water | `custom:smartreef-water-card` |
| logbook | `custom:smartreef-logbook-card` |
| maintenance | `custom:smartreef-maintenance-card` |
| dosing | `custom:smartreef-dosing-card` |
| aquarium | `custom:smartreef-aquarium-card` |
| overview | `custom:smartreef-overview-card` |

### Acceptance checklist before stable 1.0.0

- Marketplace update + restart; verify all existing resources and data survive.
- Open each of the seven cards on desktop and phone; confirm Danish/English.
- Add/edit livestock, upload a photo, add/edit water tests, add a log note, complete a maintenance task, record dosing inventory; restart and verify persistence.
- Check zero vs missing, unknown device states, demo separation, multiple aquarium selection and admin restrictions.
- Verify notifications, physical sensor mappings and reduced-motion behavior; no pump or dosing commands.
- Run `python -m unittest discover -s tests -v` and `node --test tests/*.cjs`.

This is a release candidate, not a stable release. Live Home Assistant and Marketplace tests are pending.


## v1.0.0 RC2 — Design & Polish

All seven cards use the existing coral/wave SmartReef logo and a consistent theme-aware accent, typography and responsive container styles. The Water Lab and Overview highlight configured target status; no target or no measurement stays neutral. Dosing Station and Overview display illustrative reservoirs using **manually recorded** levels. Unknown inventory is shown with a crossed placeholder, not a fabricated percentage. Logbook uses a more distinct timeline. Overview shortcuts are displayed near the top with icons when configured. Local dashboard paths must match your actual views. Example:

```yaml
type: custom:smartreef-overview-card
title: SmartReef Overview
links:
  water: /dashboard-smartreef/water
  collection: /dashboard-smartreef/collection
```

Replace the example paths with actual dashboard view paths. Existing card types, configuration, APIs and stores are unchanged. No new resource is required. After updating in Marketplace and restarting, edit the existing module resource URLs to end in `?v=1.0.0rc2`; if using the unified loader, update only its URL. Reload the browser/app. Do not mix loader and individual resources.

Validation: all seven JavaScript modules parsed and registered; mocked Overview, Dosing and Aquarium rendering tested with zero, unknown inventory, demo, target status, local shortcuts and return flow. Real browser/mobile rendering, dark/light visual review, write operations and persistence after restart remain pending. RC2 is not a stable release.


## v1.0.0 RC3 — Responsive Dashboard

Overview and Water Lab use a balanced five-column water grid when the card is at least 700 px wide and two columns below that threshold. Overview places Maintenance and Dosing side by side at a card width of at least 960 px; narrower cards stack. Dosing Station uses two channels per row from 750 px. Configured, known manual reservoir levels include a rounded percentage (including 0%); unknown levels remain unknown. Maintenance includes status icons and due-day countdowns. Logbook groups entries by date with category accents and bounded timeline connectors. These are container-width breakpoints, not device detection; the dashboard must allocate sufficient width.

Update through Home Assistant Marketplace, restart, and change existing resource query strings to `?v=1.0.0rc3`. For an installation using the single loader, update only that resource. Do not mix the loader and separate modules. No YAML or storage changes required. The Collection and Live Aquarium cards retain their RC2 code. No new equipment commands or backend changes.

Five modified modules parsed and registered; mocked Overview, Dosing, Maintenance and Logbook rendering checked. Real desktop/mobile visual layout, light/dark theme rendering and persistence of write operations after restart remain to be tested. Still a release candidate.


## v1.0.0 RC4 — data export and final testing

Overview has a Data & backup section for administrators. Export downloads one JSON containing the six aquarium stores, including private growth JPEGs, with schema version and SHA-256 of data. Do not share exports publicly. External /local/ photos, Lovelace configuration and config-entry settings are not included. Export is a portable data snapshot, not an importable Home Assistant backup. Use Home Assistant's built-in full backup for actual restore. JSON import is deliberately not available yet.

Demo reset: make a full HA backup first. Export the selected demo aquarium, verify the downloaded file, then choose Reset demo and type RESET DEMO. Backend independently checks demo_mode is true and the exported data fingerprint still matches. It writes a private recovery snapshot first and resets all six stores (Nemo/Marlin only, empty other stores). Rollback is attempted if a store write fails; this is not a crash-atomic multi-file transaction. Recovery snapshot is retained in .storage/smartreef.<entry_id>.demo_recovery, replaced on the next reset. No automated recovery/import UI. If a reset fails, do not repeat it blindly; preserve the HA backup and consult an administrator. Demo reset does not touch any real aquarium, hardware or dashboard settings.

The mobile Maintenance summary now forces three columns; shortcut editor example paths match the project dashboard. No automatic Lovelace resource registration: use existing resources or the unified module to avoid duplicate registrations. Update through Marketplace (Markedsplads), restart and refresh the resource query to `?v=1.0.0rc4`. No new resource. Only Overview frontend changed.

### RC4 acceptance checklist
- Verify export download and inspect JSON locally (including photo records). Do not upload private exports to GitHub.
- In demo only, verify reset guard, reset, restart and verify restored seed collection and empty remaining stores.
- Add a water measurement and log note; configure dosing inventory and complete maintenance; restart and verify persistence in source cards and Overview.
- Check dark/light mobile layout and actual dashboard shortcut paths.
- Run Python unit tests, backend permission tests, failure/rollback tests and real HA integration tests before stable release.

RC4 is not a stable release. Live backend, download and reset testing pending.


## v1.0.0 RC5 — Final Fixes

RC4 generated a fingerprint on the server but serialized the downloaded JSON in JavaScript. JSON.parse/JSON.stringify changes numeric representations (for example 20.0 to 20), so a valid export could fail checksum verification. RC5 requests the complete serialized file as a string and saves that string unchanged. The schema remains version 1 and the SHA-256 algorithm is unchanged; it covers the `data` object encoded with Python json.dumps(sort_keys=True, ensure_ascii=False, allow_nan=False, separators=(",", ":")) in UTF-8. It does not authenticate metadata or prove origin. The legacy object response remains available for API compatibility; update Overview to use the exact-file response. Export again rather than editing old files. Existing aquarium data and demo-reset guards are unchanged. Keep full Home Assistant backups for recovery; no import UI yet.

Update via Marketplace (Markedsplads), restart HA, edit only the existing Overview module query to `?v=1.0.0rc5` (or the unified loader query), and reload the dashboard. Do not mix the individual modules with the unified loader.

Regression tests (standard library; Node.js needed for actual JS transport checks):
`python -m unittest discover -s tests -p test_backup_format.py -v`

Remaining before stable: verify a fresh downloaded RC5 export with a whole-number float and photo; validate backend permissions and rollback/recovery in a HA test environment. Physical equipment and notifications outside demo remain unverified. This version does not claim hardware control or automatic restoration.

### Dansk — RC5

Opdatér i Markedsplads, genstart Home Assistant, og ret den eksisterende Overview-ressource til `/smartreef/frontend/smartreef-overview-card.js?v=1.0.0rc5`. Hvis du bruger den samlede ressource, ændres kun `/smartreef/frontend/smartreef-all.js?v=1.0.0rc5`. Eksportér igen uden at nulstille demo. Kontrollér kontrolsummen på den nye fil. Eksporten indeholder private noter og fotos; del ikke en rigtig akvarieeksport offentligt. Brug en fuld Home Assistant-backup til gendannelse.
