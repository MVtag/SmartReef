# Changelog

## 1.8.0 — coral thumbnails and sea anemone
- Add a small species illustration to each Coral Guide list entry and an anemone filter.
- Add bubble-tip sea anemone (*Entacmaea quadricolor*) guidance, including a rock crevice, its mobility and pump-intake precautions.
- Do not assign a fixed PAR range to the anemone; compare sensor readings only as measurements at the sensor's current location.


## 1.7.0 — lifelike reef planner
- Refresh the Coral Guide tank artwork with shaded live-rock, sand texture, water light rays and a gently swimming fish.
- Draw each coral species with a distinct colony shape in front and top views.
- Respect the reduced-motion system preference for ambient animation.


## 1.6.0 — coral placement recommendations
- Show species-specific suggested bottom/rock ledge placement in the visual Coral Guide planner.
- Place selected corals at a suggested point and show habitat, care, PAR-range and mapped sensor context.
- Explain that PAR readings apply only where the sensor is located; no tank-wide PAR/flow interpolation.


## 1.5.0 — coral aquascape planner
- Add a Coral Guide tank-planning view with front and top views, editable dimensions and draggable coral, rock and decoration markers.
- Save each browser's visual layout locally; no backend data migration or PAR/flow simulation.


## 1.4.0 — coral guide live context
- Coral Guide reads mapped light and flow signals from Live Aquarium & Sump cards on the same dashboard.
- Show current lamp state/dimming and return/circulation sensor values; update on Home Assistant state changes.
- Optional PAR sensor mapping adds per-coral range comparisons at the sensor's current location.
- Clarify that return flow and lamp state do not measure coral-level flow or PAR. No backend storage or aquarium data migration.

## 1.3.0 — coral guide
- Add a bilingual Coral Guide card with search and soft/LPS/SPS filters.
- Show beginner difficulty, indicative light and flow, suggested reef zone, placement advice and species references.
- Register the card as a separate resource and in the unified loader. No backend or aquarium data changes.

## 1.2.0 — wave program selector
- Overview can optionally display a mapped Home Assistant `select` entity's current wave program and its available options.
- Selecting a program calls Home Assistant `select.select_option`; pump-specific choices are provided by the installed integration.
- Existing dashboards and records remain compatible; no data migration.
- Not live-tested with physical aquarium equipment.

## 1.1.0 — aquarium controls
- Overview adds optional light toggle and light-program status display using mapped Home Assistant entities.
- Select ReefWave 25 or SmartDrift 3.1 as the configured wave pump and map feeding actions to Home Assistant scripts or button entities.
- All controls are optional; existing dashboards and aquarium data need no migration.
- Hardware control depends on the installed Home Assistant integration and user-created actions; not live-tested against physical equipment.

## 1.0.0 — stable release
- First public release of all seven SmartReef cards and local aquarium record management.
- Overview shows active livestock count and a reduced-motion-aware swimming fish animation.
- Administrator JSON export with SHA-256 integrity check and demo-only reset.
- Danish and English interface, responsive layouts, and light/dark themes.

## 1.0.0 RC5 (not stable)
- Preserve server-serialized JSON text through the browser download to prevent numeric representation checksum drift.
- Preserve schema 1, checksum algorithm, reset guard and legacy API; add standalone regression tests including Node.js Blob transport.
- Document verified RC4 demo tests and remaining live export/recovery tests. No changes to aquarium stores or hardware control.

## 1.0.0 RC4 (not stable)
- Administrator JSON export of all six stores, including private growth photos.
- Demo-only reset with export fingerprint check, private recovery copy and attempted rollback; no arbitrary import.
- Fix Overview mobile maintenance grid; update Marketplace instructions.
- Live backend and restart tests pending.

## 1.0.0 RC3 (not stable)
- Balanced 5/2-column water grids and responsive two-column Overview sections.
- Larger reservoir graphics with explicit known-level percentages, maintenance countdowns and improved daily logbook grouping.
- No backend or configuration changes. Desktop/mobile visual acceptance testing pending.

## 1.0.0 RC2 (not stable)
- Consistent coral/wave logo, theme-aware accents and responsive styles across all seven cards.
- Graphical dosing reservoirs, configured water target indicators, refined timeline, compact Overview with icon shortcuts.
- Existing card types, backend APIs and storage unchanged; update resource cache queries only.
- JavaScript registration and mocked rendering checked; live HA/mobile acceptance testing pending.

## 1.0.0 RC1 (not stable)
- Overview card: livestock, manual water values, tasks, dosing inventory, recent events and optional dashboard links.
- Optional unified module for fresh installs; coral/wave branding in Overview.
- Marketplace instructions, required metadata retained; isolated static route error handling.
- Existing six frontend cards and data stores unchanged. Live acceptance testing pending.

## 0.9.0 alpha
- Read-only Live Aquarium & Sump card with generic schematic, signal-based animations and 19 configurable Home Assistant mappings.
- Explicit isolated demo mode, unknown/unavailable states, numeric units, reduced-motion support and visual editor.
- No equipment commands or backend data changes. Existing cards unchanged. Live testing pending.

## 0.8.0 alpha
- Four-channel Dosing Station with manual inventory, dose/refill/level events, planned daily amounts and estimated remaining days.
- Optional read-only sensor display and latest Water Lab readings; HA low-inventory reminders, Logbook projection.
- No hardware commands or automatic dosing. Live testing pending.

## 0.7.0 alpha
- Recurring maintenance tasks, templates, calendar due dates, completion history and optional HA reminders.
- Atomic completion and rescheduling with stale revision protection; automatic Logbook projection.
- Archive/restore, private per-aquarium storage; demo notifications suppressed. Live testing pending.

## 0.6.0 alpha
- Standalone Logbook: automatic source timeline, category filters, manual care/notes, water change volume, edit/delete, pagination.
- Separate private local store and admin-only API; no duplicate source records or image payloads.
- Existing cards and data preserved. Live Home Assistant testing pending.

## 0.5.0 alpha
- Standalone Water Lab card with ten manual parameters, dated multi-test sessions, latest per metric, selectable history charts and custom targets.
- Edit/delete sessions; admin-only authenticated API and separate local storage.
- Existing collection and growth data unchanged; live HA testing pending.

## 0.4.0 alpha
- Individual photo and growth history, direct mobile image selection, dated measurements and coral head counts.
- First/latest photo comparison and individual photo viewing/deletion.
- Bounded private local storage; administrator-only authenticated WebSocket API.
- Existing collection and profile photos unchanged. Live HA and mobile testing pending.

## 0.3.2 alpha
- Display Paletkirurg / Regal blue tang without the Dory nickname. Dory and Dorry remain search aliases.
- Existing saved records and tank-size warning unchanged.
- Frontend search smoke checks passed.

## 0.3.1 alpha
- Add Dory (Paracanthurus hepatus) with common-name search aliases, verified photo attribution and bilingual small-tank warning.
- Existing records, demo data and backend unchanged.
- Frontend search and profile smoke checks passed; live HA testing pending.

## 0.3.0 alpha
- Searchable five-species starter library (DA/EN/Latin).
- Licensed reference photos, source links, care notes and opt-out.
- Edit existing purchases, change lifecycle status and optional local photo path.
- Existing storage schema version and IDs preserved.
- Live Home Assistant testing pending.
