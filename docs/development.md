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

## Indicators, modes and windows

`INDICATORS` in `src/indicators/catalogue.ts` has one entry per indicator, and so does the search. An entry holds the series code, its `timing` (`yearly`, `quarterly`, or `sparse` with a `spanYears`), the unit and scale of the level, and a `change`: its unit, the direction that is good (or none), and one row of thresholds per window. A window of 1, 3, 5 or 10 years without a row is not offered. The quarterly entry only has 1.

An indicator seen as a level or as a change is an `IndicatorLens` (`src/indicators/lens.ts`). The map, legend, sheet and chart take the lens and never ask which indicator it is. `getCoverage` works out which years and windows a series can show.

`src/app/viewChoice.ts` keeps what the person chose (indicator, mode, window, year, country) and turns it into what the app can show. A window or a year the indicator does not have falls back to the nearest one, and the choice itself is kept for the next indicator.

**Change.** Money changes in percent; everything else in its own unit, so percentages change in percentage points. The thresholds are fixed, so a colour means the same in every year. They were set from the spread of the changes in the latest year, and `snapshot.test.ts` checks that no band takes more than 40% of the countries in the latest year, for every indicator and window. A year with a crisis can go over it. When you change them, look at the distribution in the expanded legend.

**Years.** The timeline is off until the person turns it on in the Tools menu (`src/app/useTimelineSwitch.ts`). A link with a year turns it on for that visit without saving the choice, and turning it off goes back to the latest year. It covers the years that at least 60% of the map's countries have data for; in Change it starts one window later. A sparse indicator starts when its first full span ends.

## Data

The app never calls a data provider: it reads one JSON file per series from `public/data/indicators/`, with the values as published, keyed by the same three-letter codes as the map (`country.iso3`).

| Data | Source |
| --- | --- |
| Unemployment, yearly from 2000 | [ILOSTAT](https://ilostat.ilo.org/), ILO modelled estimates (`UNE_2EAP_SEX_AGE_RT_A`) |
| Unemployment, quarterly from 2015 | ILOSTAT, national figures, not seasonally adjusted (`UNE_DEAP_SEX_AGE_RT_Q`) |
| Median age, yearly from 2000 | UN World Population Prospects 2024, via [Our World in Data](https://ourworldindata.org/grapher/median-age); the estimates only, which end in 2023, never the projections |
| Everything else, yearly from 2000 | [World Bank, World Development Indicators](https://data.worldbank.org/) |

**Periods.** A year is `2025` and a quarter is `2026-Q1`, in the files and in the code, so they sort as text. `src/indicators/periods.ts` reads, labels and shifts them.

**Real values and estimates.** ILOSTAT marks which yearly values come from a national survey and which the ILO model filled in. The file keeps that in `estimates`: one character per period and country, `1` for an estimate and `0` for a real or missing value. A series without `estimates` is all measured, and the world aggregate has no flag. A change is an estimate when either of its two years is one. The ILO says estimates should not be used for rankings, so they are hatched on the map, labelled in the sheet, and never ranked or counted in a rank.

**Quarterly figures.** A few countries have several sources: the one with the newest quarter wins and the others fill the quarters it lacks. `surveys` keeps, for those countries only, a letter per quarter for the source behind it. A quarter that has not ended yet is left out. On the quarterly maps each country shows its own latest quarter, if it falls in the four quarters that end at the newest quarter at least five countries have. Changes compare with the same quarter a year earlier, never with the previous quarter, because the figures swing with the season, and only between two quarters of the same source: the newest quarter that has one is used, and a country without any has no data.

**Sparse series.** Poverty, the Gini index and the homicide rate do not come out every year in every country, so one year would leave most of the map empty. Their timing is `sparse`: each country shows its own latest year from a span of years. The span is 6 years for poverty and the Gini index and 4 for the homicide rate, set in the catalogue so that 110 to 140 countries show. On the latest view it is counted back from the newest year at least 25 countries have, and newer figures count too. For a past year it ends at that year. A change compares the country's figure with its own figure closest to the start of the window; `src/indicators/measurements.ts` has the tolerance, and an equal distance goes to the earlier year. The World Bank publishes no world figure for the Gini index, so it has no world marker or line.

**Breaks.** ILOSTAT flags the period where a series changes its method. The file keeps that in `breaks`, for the countries that have one, and the country sheet says so when a change spans it.

To refresh the data, run `npm run build:data`, then `npm test`. When a new year is out, raise `LAST_YEAR` in `scripts/build-indicator-data.mjs` first; new quarters and new ILO editions come in on their own. The other yearly indicators show the latest year that at least 60% of the map's countries have data for.

To add an indicator:

1. Add an entry to `INDICATORS` in `src/indicators/catalogue.ts`: its series code, timing, unit and level thresholds, and the unit, good direction and thresholds of its change for each window. Add its id to `IndicatorId`, and its name and words to each table in `src/i18n/messages/`; the type check lists what is missing.
2. If the series is new, run `npm run build:data`. A code the script does not know is downloaded from the World Bank; ILOSTAT series are built in `scripts/ilostat.mjs` and the median age in `scripts/our-world-in-data.mjs`. A series without a world figure goes in `CODES_WITHOUT_WORLD`, in the build script and in `snapshot.test.ts`.
3. A unit that is not a percentage, money or years needs a `ValueStyle`, with its decimals in `format.ts` and its words in each language file.

A sequential scale needs 5 thresholds, a diverging one (every change, and the growth levels) 4 or 6; other counts need a palette in `src/indicators/colors.ts`. The search, legend, map and country sheet pick the new entry up on their own. "Other indicators" in the sheet lists the levels of the yearly and sparse indicators at the timeline's year, each with the year of its figure (`src/indicators/figures.ts`); the quarterly one stays out.

Keep the ids stable: they are part of the links people share.

## Tools: timeline, ledger and comparison

The Tools menu (`src/ui/tools/`), below the title, has a switch for each; `toolList.ts` turns the state of the app into the state of the switches. The ledger and the comparison share one slot at the bottom, so opening one closes the other. When one closes, the focus goes back to the Tools button. `src/app/panelChoice.ts` has the rules for opening and closing them, `src/app/comparison.ts` the four slots of the comparison: a country keeps its slot, and so its colour, when another one leaves. The frame is `src/ui/bottom-panel/`; it handles Escape, the close button and the focus.

- **Ledger** (`src/ui/ledger/`): `buildLedger` in `src/indicators/ledger.ts` turns the current view into ranked entries, estimates last and without a rank. Rank 1 is the lowest figure when falling is good and the highest otherwise, the same as in the sheet. Filters and sorting never change a rank.
- **Comparison** (`src/ui/compare/`): `buildComparison` in `src/indicators/comparison.ts` gives the table rows. The colours are in `src/theme/comparedColors.ts`.

**The map around a panel.** The CSS variables on `main` (`theme.css`) say how much of the map the sheet, the panel, the timeline and the legend cover. The map reads the free area from the `.visible-area` element, keeps the open or last added country inside it, and lets the person pan the edges out from under the panels.

**Small windows.** Below 900 px the panel hides while the country sheet is open and returns when it closes. When there is little room above the panel the legend gets shorter, and on a phone it is hidden until the panel closes. The ledger drops columns as it narrows: region and figures, then the history, then the two values behind a change.

**The top bar.** The title and the indicator button are on the left, with Tools below the title; the language list and *Copy link* are on the right. `useFitLevel` measures the bar and steps down until it fits: *Copy link* as an icon, then the indicator button beside Tools, then the language list and *Copy link* in a third row. There, and on a phone, Tools is an icon.

**What is remembered.** The timeline switch and the collapsed legend are kept in the browser's local storage (`src/app/savedSwitch.ts`), not in the address.

## Links to a view

The part of the address after `#` holds the view (`src/app/viewLink.ts`):

```
<indicator>[-change[-<1|3|5|10>y]][-<year>][-<country code>][-ledger]
<indicator>[-change[-<1|3|5|10>y]][-<year>]-vs[-<country code>]…
```

| Link | Opens |
| --- | --- |
| `#unemployment-change-3y` | Unemployment, change over three years, latest year |
| `#unemployment-change-3y-2019-bra` | The same in 2019, with Brazil open |
| `#poverty-2012` | Poverty level in 2012, with the timeline on |
| `#unemployment-change-3y-ledger` | The same map with the ledger open |
| `#unemployment-change-3y-vs-bra-arg-mex` | The same map comparing Brazil, Argentina and Mexico |
| `#unemployment-quarterly-change-aus` | Quarterly unemployment on a year earlier, with Australia open |

What is left out has a default: level, the latest year, no country. An unknown word is ignored, a year out of range moves to the nearest one, and an unknown indicator opens the default view. Only ASCII letters, digits and hyphens are used. A comparison takes the first four countries it knows, in order, and the first gets the first colour. The word `panel` is reserved for a later section: the reader stops at it.

The address follows the view with `location.replace`, so moving around adds nothing to the browser's history, and it stays still during playback. Editing it by hand or changing it from outside moves the view.

**Copy link** uses the page's own address. When the page runs inside a frame, that address is not the one people open, so the copy buttons are hidden unless the build knows the public one:

```
VITE_SHARE_BASE_URL=https://example.com/atlas/ npm run build
```

Set it to the address people open; the app adds the `#` part. When the browser refuses the clipboard, the link appears in a field, selected and ready to copy.

## Languages

The app opens in the language chosen last, then in the first browser language it has, then in English. The choice is kept in the browser's local storage.

All texts live in `src/i18n/messages/`, one file per language. `en.ts` defines the shape and the others must match it. Sentences are whole functions per language, not pieces joined in the components, so each language keeps its own word order, gender and plural. Numbers go through `Intl`. Country names come from `Intl.DisplayNames` and are written into `public/data/world.topo.json` when the map data is built. Search ignores accents and also finds the English names in every language.

To add a language:

1. Add it to `Language` and `LANGUAGE_OPTIONS` in `src/i18n/languages.ts`.
2. Copy `src/i18n/messages/en.ts`, translate it, and add it to `MESSAGES` in `src/i18n/messages/index.ts`.
3. In `scripts/build-map-data.mjs`, add it to `NATURAL_EARTH_NAMES`, `PREFERRED_NAMES` and `SHORT_NAMES`, then run `npm run build:map`.
4. The fonts cover the Latin alphabet of Western Europe. Another script needs its own font files.

