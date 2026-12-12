# SmartReef v1.4.0

**Your Reef. Your Control.**

The Coral Guide now displays live context from your mapped SmartReef aquarium sensors.

## Highlights
- Read lamp on/off state and dimming percentage, plus mapped return flow and circulation pump signals from a Live Aquarium & Sump card on the same dashboard view.
- Optionally map a PAR sensor in Live Aquarium & Sump; the guide compares its reading with each coral's indicative PAR range when you open its care details.
- Update the live context as Home Assistant entity states change.
- Keep the existing coral search, Soft/LPS/SPS filters, care notes and placement zones.
- No new sensor mapping is needed if those entities are already configured in Live Aquarium & Sump.

Lamp state and return-flow readings do not measure PAR or the water current at each coral position. Use them as live equipment context, alongside the guide's general placement ranges. The guide identifies demo values as demo data.

## Install / update
Update SmartReef through Marketplace and restart Home Assistant. For the unified loader use `/smartreef/frontend/smartreef-all.js?v=1.4.0`. Add **SmartReef Coral Guide** from the card picker. Put it on the same dashboard view as **Live Aquarium & Sump** to show the already mapped lamp and flow sensors.

See [README](README.md) and the [Danish guide](docs/da.md).
