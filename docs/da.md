# SmartReef 1.8.0 — dansk guide

SmartReef samler dit saltvandsakvariums registreringer i Home Assistant. Overview kan vise og starte brugerdefinerede Home Assistant-handlinger for lys og fodring; direkte hardwarestyring kræver, at en anden integration stiller enhederne til rådighed.

## Installation via Markedsplads

1. Tag en fuld Home Assistant-backup.
2. Åbn Indstillinger → Markedsplads. Tilføj SmartReef som en integration fra https://github.com/MVtag/SmartReef, eller opdatér din eksisterende installation.
3. Installér og genstart Home Assistant.
4. Ved ny installation: Indstillinger → Enheder og tjenester → Tilføj integration → SmartReef. Angiv navn og volumen; vælg demotilstand, hvis du vil afprøve funktionerne uden et akvarium.
5. Under Indstillinger → Dashboards → Ressourcer tilføjes ét JavaScript-modul: `/smartreef/frontend/smartreef-all.js?v=1.8.0`. Aktivér avanceret tilstand, hvis Ressourcer ikke vises.
6. Genindlæs browseren/appen, og tilføj kort via kortvælgeren eller YAML.

Ved eksisterende installation kan du beholde dine syv nuværende separate ressourcer og kort. Tilføj `/smartreef/frontend/smartreef-coral-guide-card.js?v=1.8.0` som et JavaScript-modul for at bruge Koralguiden. Skift eventuelt de øvrige korts cacheparameter til `?v=1.8.0`. Brug ikke det samlede modul samtidig med separate ressourcer. Ingen nulstilling eller ændring i dine registreringer er nødvendig.

## Visuel planlægning af koralrevet

Tankvisningen har nu mere naturtro stenformer, sandbund, lysstråler i vandet og koraller med forskellige former. En lille fisk svømmer roligt gennem billedet; bevægelsen slås fra, hvis enheden er indstillet til reduceret bevægelse.

I Koralguiden kan du åbne **Planlæg tank** og placere koraller, sten, en bue, et skibsvrag, et slot og en quidditch-dekoration i et front- eller topview. Vælg en koral for at få vist et forslag til sandbund, lav sten, mellemste eller øvre stenafsats samt korallens lys-, flow- og PAR-interval. Kortet markerer forslaget i tanken, og **Placer koral** sætter korallen dér; du kan stadig trække den bagefter. En tilknyttet PAR-sensor sammenlignes med korallens interval, men målingen gælder kun dér, hvor sensoren står. Ret også tankens bredde, dybde og højde; startmålet er 75 × 50 × 55 cm til Aqua Medic Armatus 250. Den gemmes lokalt i den aktuelle browser og synkroniseres ikke til andre enheder. Forslaget er en startplacering ud fra korallens vejledende pasning. Lampe- og flowsignaler viser udstyrets status, ikke præcis PAR eller strøm ved hver koral. Kortet beregner ikke PAR/flow mellem målepunkter, vækst eller 3D-plads.

Søanemonen vises i filteret **Søanemoner** med sin egen lille illustration. Profilen er for bobletips-søanemonen (*Entacmaea quadricolor*): Den foreslår en stabil stenrevne til foden og gør opmærksom på, at dyret kan flytte sig, brænde nabokoraller og komme ind i pumpeindtag. Guiden angiver ikke et fast PAR-mål for arten; en sensorværdi gælder kun dér, hvor sensoren måler. Kilde til pasning og mobilitet: [Tidal Gardens](https://tidalgardens.com/stock-hawaiian-punch-bubble-tip-anemone.html) og [akvakulturstudie af arten](https://onlinelibrary.wiley.com/doi/full/10.1111/are.15786).

## Live-data i Koralguiden

Koralguiden læser tilknyttede lys- og flowsignaler fra et SmartReef Live Aquarium & Sump-kort på samme dashboardvisning. Hvis du har en PAR-sensor, kan du også tilknytte den dér; guiden sammenligner målingen med hver korals vejledende lysinterval. Status opdateres sammen med Home Assistants sensorer. En tændt lampe eller en returflowmåling fortæller ikke PAR-værdien eller strømmen ved den enkelte koral. En PAR-sammenligning gælder kun dér, hvor sensoren måler; brug placeringszonerne som startpunkter.

## Kortene

| Kort | Brug |
| --- | --- |
| SmartReef Overview | Samlet overblik, genveje, eksport og valgfrie styringsknapper |
| My Reef Collection | Fisk, koraller, hvirvelløse, køb, billeder og vækst |
| Koralguiden | Koralarter, live lys-/flowsignaler, sværhedsgrad og placering |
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

### Valgfri styring i Overview
I kortets visuelle editor kan du vælge bølgepumpemodel, knytte en `light.*`-entitet til lysknappen og angive en entitet/attribut til lysprogrammets status. Fodringshandlinger knyttes til `script.*`, `button.*` eller `input_button.*`-entiteter. For bølgeprogrammer knyttes `Bølgeprogram-entitet (select)` til pumpens `select.*`-entitet. Kortet viser de muligheder, integrationen leverer, og vælger via Home Assistants `select.select_option`. Hvis integrationen ikke eksponerer en `select` for programmer, kan kortet ikke vælge dem. SmartReef antager ikke, at ReefBeat-Quick Actions automatisk er tilgængelige.

## Før du bruger rigtige data

Opret et særskilt akvarie uden demotilstand. Vandmålingernes målområder skal konfigureres efter dit eget akvarium. Doseringsbeholderens niveau er manuelt, ikke en fysisk måling. Registrér kun udført dosering. Live Aquarium viser signaler fra eksisterende HA-entiteter, ikke bekræftet vandflow. Kritisk udstyr skal fungere selvstændigt.

## Backup

Eksportér JSON nederst i Overview. Filen indeholder seks datalagre og uploadede vækstbilleder. Opbevar den privat. Eksporten er ikke en komplet HA-backup og kan endnu ikke importeres via SmartReef. Brug Home Assistants fulde backup til gendannelse.

Nulstil demo er kun for administratorer og demoakvarier. Tag fuld backup, eksportér og gem filen, og bekræft med RESET DEMO. SmartReef gemmer en separat gendannelseskopi før nulstilling. Hvis nulstilling fejler, gentag den ikke blindt.

## Teststatus

Ejeren bekræftede i v1.0.0, at administratoradgang og afvisning af almindelige brugere virker for Collection. Styringsknapperne og bølgeprogramvælgeren i v1.1/v1.2 er ikke live-testet med fysisk udstyr. Kontrollér entiteter og handlinger i Home Assistant, før du bruger dem på akvariet. Flere akvarier, påmindelser uden for demo og fejl under gendannelse er ikke fuldt verificeret. SmartReef er ikke et sikkerhedssystem.

Se [udgivelsesnoter](../RELEASE_NOTES.md).
