# SmartReef 1.0.0 — dansk guide

SmartReef samler dit saltvandsakvariums registreringer i Home Assistant. Det styrer ikke akvariets fysiske udstyr.

## Installation via Markedsplads

1. Tag en fuld Home Assistant-backup.
2. Åbn Indstillinger → Markedsplads. Tilføj SmartReef som en integration fra https://github.com/MVtag/SmartReef, eller opdatér din eksisterende installation.
3. Installér og genstart Home Assistant.
4. Ved ny installation: Indstillinger → Enheder og tjenester → Tilføj integration → SmartReef. Angiv navn og volumen; vælg demotilstand, hvis du vil afprøve funktionerne uden et akvarium.
5. Under Indstillinger → Dashboards → Ressourcer tilføjes ét JavaScript-modul: `/smartreef/frontend/smartreef-all.js?v=1.0.0`. Aktivér avanceret tilstand, hvis Ressourcer ikke vises.
6. Genindlæs browseren/appen, og tilføj kort via kortvælgeren eller YAML.

Ved eksisterende installation kan du beholde alle syv separate ressourcer og dine kort. Skift eventuelt deres cacheparameter til `?v=1.0.0`. Brug ikke det samlede modul samtidig med de separate ressourcer. Ingen nulstilling eller ændring i dine registreringer er nødvendig.

## Kortene

| Kort | Brug |
| --- | --- |
| SmartReef Overview | Samlet overblik, genveje, eksport |
| My Reef Collection | Fisk, koraller, hvirvelløse, køb, billeder og vækst |
| Water Lab | Manuelle vandmålinger, grafer, egne mål |
| Logbook | Notater og automatisk historik |
| Maintenance | Vedligeholdelse, næste dato, gennemførte opgaver |
| Dosing Station | Fire kanaler, restmængder, manuel doseringshistorik |
| Live Aquarium & Sump | Visning af sensorer og udstyrets signaler |

Eksempel:
```yaml
type: custom:smartreef-overview-card
title: SmartReef Overview
```
De øvrige YAML-typer fremgår af [README](../README.md). Brug samme aquarium_id i datakortene ved flere akvarier. Genveje skal pege på dine faktiske dashboardfaner.

## Før du bruger rigtige data

Opret et særskilt akvarie uden demotilstand. Vandmålingernes målområder skal konfigureres efter dit eget akvarium. Doseringsbeholderens niveau er manuelt, ikke en fysisk måling. Registrér kun udført dosering. Live Aquarium viser signaler fra eksisterende HA-entiteter, ikke bekræftet vandflow. Kritisk udstyr skal fungere selvstændigt.

## Backup

Eksportér JSON nederst i Overview. Filen indeholder seks datalagre og uploadede vækstbilleder. Opbevar den privat. Eksporten er ikke en komplet HA-backup og kan endnu ikke importeres via SmartReef. Brug Home Assistants fulde backup til gendannelse.

Nulstil demo er kun for administratorer og demoakvarier. Tag fuld backup, eksportér og gem filen, og bekræft med RESET DEMO. SmartReef gemmer en separat gendannelseskopi før nulstilling. Hvis nulstilling fejler, gentag den ikke blindt.

## Teststatus

RC-versionerne er afprøvet i demo på computer og iPhone, med genstart, registreringer, vedligeholdelse, dosering, fotoeksport, nulstilling og kontrolsum. Før offentlig udgivelse skal den sidste ændring i administratoradgang testes: en administrator kan stadig læse og registrere dyr; en almindelig bruger afvises ved direkte Collection-handlinger. Fysisk udstyr, flere akvarier, påmindelser uden for demo og fejl under gendannelse er ikke fuldt verificeret. SmartReef er ikke et sikkerhedssystem.

Se [udgivelsesnoter](../RELEASE_NOTES.md).
