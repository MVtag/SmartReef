# SmartReef v1.3.0

**Your Reef. Your Control.**

SmartReef v1.3.0 adds a Coral Guide card for browsing common reef corals and their care needs.

## Highlights
- New bilingual Coral Guide with search and Soft, LPS and SPS filters.
- Each entry shows a suggested placement, difficulty, indicative light and flow, practical notes and a further-reading link.
- The guide provides general starting points; actual placement depends on the aquarium's lamp, water movement and aquascape.
- All existing cards and aquarium records remain compatible. No data migration is needed.

## Install / update
Back up Home Assistant, update SmartReef through Marketplace and restart Home Assistant. For the unified loader use `/smartreef/frontend/smartreef-all.js?v=1.3.0`. Existing installations with individual resources may retain their paths and update cache queries to `?v=1.3.0`. Add **SmartReef Coral Guide** from the card picker or use:

```yaml
type: custom:smartreef-coral-guide-card
title: Koralguiden
language: da
```

See [README](README.md) and the [Danish guide](docs/da.md).

## Limitations
Light values are approximate care-guide ranges, not measured PAR at a user's coral location. The guide does not know the user's aquarium equipment or stored collection. Check the coral's actual identity and supplier guidance before purchase or placement.
