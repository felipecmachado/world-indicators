---
name: add-indicator
description: Add an indicator, or a batch of them, to the World Indicators map, from a World Bank code or any other source. It checks the licence and the coverage before any code, proposes yearly or sparse, then adds the catalogue entry, the data file, the bands, the texts and the explanation in three languages, the tests and the docs. Use it whenever someone asks to add, implement, evaluate or suggest an indicator or a data series for the map ("add house prices", "can we show pension coverage?", "which World Bank indicators could we add?", "implement the next batch"), even when the request names a topic and no code.
---

# Add an indicator

The app republishes the figures it shows, and a wrong colour misleads. So the licence and the timing are settled before any code, and the bands are set from the real spread of the figures, not by eye. An indicator that only some countries have is fine: the map marks the rest as "No data", and the text says how many countries report.

`docs/development.md` explains every mechanism named here. Read its *Indicators, modes and windows* and *Data* sections before the first indicator of a session.

## 1. Before any code

For a World Bank code, run from the repo root:

```
node .claude/skills/add-indicator/scripts/world-bank-coverage.mjs <code> [more codes]
```

It prints the licence and the original source, the countries with a figure in each year, the years that reach 60% of the map, the world figure, how many countries a sparse span would show, and which big economies are missing or stale. For any other source, read its terms page and make the same counts from its file.

Settle these six points for each indicator:

| Point | Rule |
| --- | --- |
| Licence | It must allow republishing with credit: CC BY 4.0, public domain or similar. Terms that allow it for non-commercial use only are accepted too, because the app is non-commercial: start the row of the source in *Sources and licences* of `docs/indicators.md` with **Non-commercial source.**, always in those words, so that one search finds every indicator that would have to come out if the app ever earned money (ads, sponsorship). With a share-alike licence, such as CC BY-NC-SA, the data file of the indicator is shared under the licence of the source and not that of the repo, and the row says so. "Ask for permission" and "no redistribution" mean the indicator is left out. A World Bank series can carry another organisation's terms, so read `License_Type` for each code. |
| Timing | `yearly` when at least 60% of the map's countries have a figure in a recent year. `sparse` with a `spanYears` when they do not: each country shows its latest figure within the span, counted back from the newest year at least 25 countries report. Pick the shortest span that keeps most of the countries the series has. The counts decide only this and go in the report: thin coverage is no reason to leave a series out. |
| World figure | Note whether the source has one, and whether it comes out later than the countries. |
| Estimates | Does the source model the figure for every country (`estimates: 'all'`), only for countries without a survey (`'some'`), or does it mark single figures as estimated (`'marked'`)? An estimate is never shown as a measured figure. |
| Direction | `goodDirection` is `'up'` or `'down'` only when one side is plainly better. Use `null` when it is arguable (fertility, trade as a share of GDP): green and red are a claim. When the source does not say which side is better and the app does, say so in `readingNotes`. |
| Kind | A rate or level; a total, painted as a share of the world; a level with two sides, such as the current account; or an index, which has the change only (see below). |

Known outcomes, so they are not checked twice:

- Fine: World Bank series marked CC BY-4.0, EIA and USGS (US public domain), FAO and FAOSTAT (CC BY 4.0), The Economist's Big Mac index (CC BY 4.0, its own columns only), ILOSTAT (CC BY 4.0), OECD data (its own terms: any use with credit, unless the table's metadata says otherwise), Ember (CC BY 4.0), WHO's Global Health Estimates (CC BY-NC-SA 3.0 IGO, non-commercial and share-alike), BIS statistics (its own terms: any use that cites the BIS, and a translation must say that the BIS did not make it).
- Left out so far, before non-commercial terms were accepted: military spending `MS.MIL.XPND.GD.ZS` (SIPRI terms), clean cooking `EG.CFT.ACCS.ZS` (IEA, non-commercial), the British Geological Survey's mineral statistics (permission needed). Read their terms again, against the rule above, before adding any of them.
- A relay such as Our World in Data is credited together with the original source, and the original's licence is the one that counts.

Show the result as a table (indicator, code, licence, countries in the latest year, yearly or sparse, world figure, direction) and wait for a go-ahead. When the request already says to implement, go on, but report an indicator whose licence fails instead of adding it. Coverage is not such a check: add the series and say how many countries it has and which big ones are missing.

## 2. Add it

Work on one indicator at a time, so a failing test points at one cause. The surest way to find every place is to search `src`, `scripts` and `docs` for the id of a similar indicator added recently and mirror each hit.

1. **Id.** Add it to `IndicatorId` in `src/indicators/types.ts`. Ids are part of the links people share: choose it once and never rename it.
2. **Catalogue.** Add a `<NAME>_SERIES_CODE` constant and the entry in `INDICATORS` (`src/indicators/catalogue.ts`), beside the others of its theme.
3. **Data.** `npm run build:data` downloads a World Bank code it does not know. Another source needs an importer in `scripts/`, like `eia.mjs`, `oecd.mjs` or `big-mac.mjs`, that reads only the columns the licence covers. In `scripts/build-indicator-data.mjs`: `ORIGINAL_SOURCES` when the World Bank relays another organisation, `CODES_WITHOUT_WORLD` for a series with no world figure, `CODES_WHERE_ZERO_IS_MISSING` and `EXCLUDED_COUNTRIES` for figures that cannot be real. The command downloads every series again, so run `git diff --stat public/data` afterwards and report any other file that changed. It ends by writing `src/indicators/latestPeriods.json`, the periods in the finder; when the indicator uses a file that is already there, `npm run build:latest` writes it alone.
4. **Bands.** Once the data file exists, run:

   ```
   node .claude/skills/add-indicator/scripts/spread.mjs <series code> [--span <years>]
   ```

   It prints where the levels and the changes of the latest year fall. A sequential level needs 5 thresholds; a level with two sides and every change need 4 or 6, written with `mirror(a, b, c)`. Money and amounts change in percent, everything else in its own unit. Round to numbers a person can read. No band may hold more than 40% of the countries. When most countries do not move in a window, or the figures cannot be compared across years, drop that window (`FEWER_WINDOWS` in `snapshot.test.ts`) instead of bending the thresholds. An indicator with no window left has no change at all: leave `thresholds` empty and read *No change at all* in `docs/development.md`. An exception to the 40% needs a reason and a line in `MAX_LEVEL_BAND_SHARES` or `MAX_CHANGE_BAND_SHARES`.
5. **Words.** In `src/i18n/messages/en.ts`, `ptBR.ts` and `es.ts`: name, unit, the words for the two ends of the scale, and search keywords. A new unit needs a `ValueStyle`, its decimals in `src/indicators/format.ts` and its words in each language. A new source needs its credit. The type check lists what is missing. When the source marks single figures as estimated or provisional, use `estimates: 'marked'`: `'some'` says that the ILO's model made them.
6. **Explanation.** In the three files of `src/i18n/explanations/`, in catalogue order: `line` (up to 70 characters, no full stop), `measures` (up to 160) and `keepInMind` (up to 240). Say what the source says the figure is, and what it does not tell. Plain words, no jargon. Portuguese says "PIB per capita"; Spanish says "PIB per cápita" and "zona del euro", and addresses the reader as "tú".
7. **Finder and report.** In `src/indicators/collections.ts`, add the id to a section when its theme has sub-headings, which the finder shows. Add it to a collection when it answers that collection's question: collections belong to the report of every indicator, which no button opens now, not to the finder.
8. **Tests.** `src/indicators/snapshot.test.ts` checks the spread of the level and of every change for each indicator by itself, and keeps lists by id: the latest well-covered year with its minimum of countries, and the special cases. Add the new id wherever a similar one appears, and in `FEWER_COUNTRIES` when fewer countries report than the tests ask for. A series that ends before 2023 goes in `EARLIER_LATEST_YEARS` with its year. Add the id to the list in `src/indicators/catalogue.test.ts` too.
9. **Docs.** A row in its theme and a row for its source and licence in `docs/indicators.md`; the data table of `docs/development.md` when the source or the series is of a new kind. The count of indicators is written in words in `README.md`, `docs/features.md` and `docs/indicators.md`: update all three.

### When the figure is an index

An index is 100 in a base year in every country, so a level map would compare numbers that share no size. Give the entry `isChangeOnly: true` and read *No level map* in `docs/development.md` first. What differs from the steps above:

- **Before any code.** If the source also has the figure in a unit countries share, prefer that one. Note the base year.
- **Bands.** The level takes `INDEX_SCALE`, which nothing paints. The change is `percent-change`: run `spread.mjs` and set only its thresholds.
- **Words.** The `ValueStyle` names the base year (`index-2010`), and its words in each language say *2010 = 100*: `VALUE_UNITS`, `CHANGE_UNITS`, and `axisUnits` for the chart.
- **Groups.** Decide whether an average by population means anything. When it does not, add the id to `NOT_AVERAGED_IDS` with its reason in `src/i18n/places/`.
- **Explanation.** `keepInMind` starts with what the index cannot tell: where the figure is higher.
- **Look at.** *When* offers the change alone and says why, a link that ends in a year still opens the change, and *Ranking*, *Over time* and *Summary* never rank by the index.

### When the indicator is a status, not a number

A law that is legal, partly legal or not legal has no level and no change. Give the entry an ordered list of `statuses`, from the most to the least permissive, and read *Statuses* and *Legal statuses* in `docs/development.md` first. What differs from the steps above:

- **Before any code.** Write down the rule for each status in one sentence, and check every row against it. The date is when the law took effect, and the status is the one on 31 December. Report the rows that rest on a weak source.
- **Data.** A table in `scripts/legal-status/` with a source in every row, read by `scripts/legal-statuses.mjs`. Decide what a country without a row means: no data, or the last status when the search covered every country.
- **Bands.** Skip `spread.mjs`. `valueStyle` and `change` describe the share of a group's people who live under the first status. `goodDirection` is `null`.
- **Words.** The names of the statuses and their rules go in `src/i18n/statuses/`, and the subject of the share in `src/i18n/messages/`. The explanation says what the first status takes.
- **Tests.** The counts of the latest year, the share of the World and a few known countries, in `statuses.test.ts` and `scripts/legal-statuses.test.mjs`. The spread tests skip this kind.
- **Look at.** The strip of a country that changed twice, a group, and the four views.

## 3. Check

- Run `npm test` and `npm run build`.
- Look at the app: the level and the change, the sentence at the top of the legend for each, the expanded legend with its distribution, one country sheet, and one of the other two languages.
- Look for figures that stand out: a jump in the world figure, a country far from all the others, a run of identical values. Check each against the source's own page. A real one stays as published. One that cannot be real goes in `EXCLUDED_COUNTRIES`, with a sentence in `docs/development.md`.
- Add nothing to `docs/screenshots/` unless asked.

## 4. Report

For each indicator: its code, source and licence; yearly or sparse, with the countries shown in the latest year; the world figure; the direction; any window dropped and why; odd figures kept as published; and anything left out, with the reason. Leave the work uncommitted unless asked to commit.
