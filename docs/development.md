# Development notes

How the app is put together, for anyone changing it. The [README](../README.md) describes the app itself.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the app locally
- `npm run build`: type-check and build into `dist/`
- `npm test`: run the unit tests
- `npm run build:map`: regenerate `public/data/` (needed only after changing the source data or `src/map/projection.ts`, because the coastal water lines are stored in projected map units)
- `npm run build:data`: download the indicator data again into `public/data/indicators/`

## Drawing the map

`<WorldMap getFill={(country) => ({ color, pattern })}>` decides how every country is drawn: a colour, and whether it is `solid` (measured), `estimate` or `no-data` (both hatched). Keep `getFill` the same function until the colours change: a new function repaints the map.

## Indicators

The app never calls a data provider: it reads one JSON file per series from `public/data/indicators/`, with the values as published, keyed by the same three-letter codes as the map (`country.iso3`).

| Data | Source |
| --- | --- |
| Unemployment, yearly from 2000 | [ILOSTAT](https://ilostat.ilo.org/), ILO modelled estimates (`UNE_2EAP_SEX_AGE_RT_A`) |
| Unemployment, quarterly from 2015 | ILOSTAT, national figures, not seasonally adjusted (`UNE_DEAP_SEX_AGE_RT_Q`) |
| Everything else, yearly from 2000 | [World Bank, World Development Indicators](https://data.worldbank.org/) |

**Periods.** A year is `2025` and a quarter is `2026-Q1`, in the files and in the code, so they sort as text. `src/indicators/periods.ts` reads, labels and shifts them.

**Real values and estimates.** ILOSTAT marks which yearly values come from a national survey and which the ILO model filled in. The file keeps that in `estimates`: one character per period and country, `1` for an estimate and `0` for a real or missing value. A series without `estimates` is all measured, and the world aggregate has no flag. A trend is an estimate when either of its two years is one. The ILO says estimates should not be used for rankings, so they are hatched on the map, labelled in the sheet, and never ranked or counted in a rank.

**Quarterly figures.** A few countries have several sources: the one with the newest quarter wins and the others fill the quarters it lacks. `surveys` keeps, for those countries only, a letter per quarter for the source behind it. A quarter that has not ended yet is left out. On the quarterly maps each country shows its own latest quarter, if it falls in the four quarters that end at the newest quarter at least five countries have. Changes compare with the same quarter a year earlier, never with the previous quarter, because the figures swing with the season, and only between two quarters of the same source: the newest quarter that has one is used, and a country without any has no data.

**Breaks.** ILOSTAT flags the period where a series changes its method. The file keeps that in `breaks`, for the countries that have one, and the country sheet says so when a change spans it.

To refresh the data, run `npm run build:data`, then `npm test`. When a new year is out, raise `LAST_YEAR` in `scripts/build-indicator-data.mjs` first; new quarters and new ILO editions come in on their own. Yearly indicators show the latest year that at least 60% of the map's countries have data for.

To add an indicator:

1. Add an entry to `INDICATORS` in `src/indicators/catalogue.ts`: its series code, unit and colour thresholds. Add its id to `IndicatorId`, and its name and words to each table in `src/i18n/messages/`; the type check lists what is missing.
2. If the series is new, run `npm run build:data`. A code the script does not know is downloaded from the World Bank; ILOSTAT series are built in `scripts/ilostat.mjs`.

A sequential scale needs 5 thresholds, a diverging one 4 or 6; other counts need a palette in `src/indicators/colors.ts`. The search, legend, map and country sheet pick the new entry up on their own.

## Languages

The app opens in the language chosen last, then in the first browser language it has, then in English. The choice is kept in the browser's local storage.

All texts live in `src/i18n/messages/`, one file per language. `en.ts` defines the shape and the others must match it. Sentences are whole functions per language, not pieces joined in the components, so each language keeps its own word order, gender and plural. Numbers go through `Intl`. Country names come from `Intl.DisplayNames` and are written into `public/data/world.topo.json` when the map data is built. Search ignores accents and also finds the English names in every language.

To add a language:

1. Add it to `Language` and `LANGUAGE_OPTIONS` in `src/i18n/languages.ts`.
2. Copy `src/i18n/messages/en.ts`, translate it, and add it to `MESSAGES` in `src/i18n/messages/index.ts`.
3. In `scripts/build-map-data.mjs`, add it to `NATURAL_EARTH_NAMES`, `PREFERRED_NAMES` and `SHORT_NAMES`, then run `npm run build:map`.
4. The fonts cover the Latin alphabet of Western Europe. Another script needs its own font files.

