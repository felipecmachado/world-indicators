# Development notes

How the app is put together, for anyone changing it. The [README](../README.md) introduces the app, [Features](features.md) describes each part of it, and [Indicators and sources](indicators.md) lists the indicators and where their figures come from.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the app locally
- `npm run build`: type-check and build into `dist/`
- `npm test`: run the unit tests
- `npm run build:map`: draw the borders again into `public/data/world.topo.json` (needed only after changing the source data)
- `npm run build:relief`: draw the relief again into `public/data/relief.png` and `relief-small.png` (needed only after changing the projection or the borders, so also after `build:map`). It downloads an 11 MB file the first time and keeps it in `.cache/relief/`
- `npm run build:coast`: draw the gradient of the water along the coasts again into `public/data/coast.png` (needed only after changing the projection or the borders, so also after `build:map`)
- `npm run build:data`: download the indicator data again into `public/data/indicators/` (needs `curl`, which comes with Windows, macOS and most Linux systems), and then work out the peers and the latest periods
- `npm run build:peers`: work out the peers of every country again from the files already in `public/data/` (no download)
- `npm run build:latest`: work out the latest period of every indicator again, for the rows of the finder, into `src/indicators/latestPeriods.json` (no download)

## Loading the data

Each indicator has its own file, and the app loads a file only when something on screen needs it:

- **The view.** The map waits for one series only: the one of the indicator in the link. `getNeededCodes` (`src/app/loadOrder.ts`) lists it, plus the population when a view shows the figures of a place, and the other of the yearly and quarterly unemployment files when a country, *Ranking* or *Over time* is open.
- **The fixed parts.** Once the map is drawn, `getRestCodes` loads `FIGURE_CODES` in the background: the indicators the sheet and the comparison always list (`LISTED_LEVELS` and `COMPARED_LEVELS`), the population and the two unemployment files.
- **The finder.** The highlighted indicator loads after a short pause, for its explanation, and a picked one at once. The rows need no file: the period of each one comes from `latestPeriods.json`, below.

No other file loads, so a part that reads the series of another indicator has to ask for it: in `getNeededCodes`, in `FIGURE_CODES` or with `hurry`.


- `createSeriesLoader` (`src/indicators/seriesLoader.ts`) requests the wanted files at once and the background ones four at a time. While a wanted file is on its way, no other one starts. Background files reach the app in groups, at most every half second.
- A background file that fails is tried again later, with a longer wait each time, and nothing is shown. The failure message is only for the file of the indicator on the map.
- `createDataBuilder` (`src/app/atlasData.ts`) builds the data of an indicator once, when its series arrives. `figures` changes only when a series in `FIGURE_CODES` arrives, so the others do not rebuild the sheet or the table of picked countries. An indicator that a fixed part lists belongs in that list, or its figure stays pending.
- `WorldMap` is memoised: a new function in its props repaints or renders the map again on every arrival.
- `hurry` puts one file ahead of the queue without making it a wanted one. The finder calls it for the highlighted indicator, after a short pause, so its explanation can fill in.
- An indicator picked before its file is in keeps the previous map, legend and panels, and the last part of the sentence says *Loading…*.
- A figure still to come has `isPending`, and `src/ui/pending/` holds its place.
- `src/indicators/latestPeriods.json` is part of the app's code, not a download. `scripts/latest-periods.mjs` runs `createDataBuilder` over every file and keeps the last period of each span, so the rule is the one of the map. `npm run build:data` runs it at the end, and `atlasData.test.ts` fails while the list does not match the files. After changing that rule, the map or the indicators, run `npm run build:latest`.

## Drawing the map

`<WorldMap getFill={(country) => ({ color, pattern })}>` decides how every country is drawn: a colour, and whether it is `solid` (measured), `estimate` or `no-data` (both hatched). Keep `getFill` the same function until the colours change: a new function repaints the map.

**The relief** under the colours is light and shadow only (`src/map/relief.ts`, drawn in `hatchedPolygonLayer.ts`). `scripts/build-relief.mjs` makes it from the Natural Earth shaded relief: it moves the picture to the map's projection, evens out its contrast and takes the average of each country away, so a country keeps the lightness of its legend colour. `scripts/relief.test.mjs` checks that, on average, no country looks closer to another band. `src/theme/reliefShade.ts` holds the strengths and the same sum as the shader, for that test. The picture loads after the first draw, a phone gets the small one, and the relief fades out where zooming in would blur it. Without the file the map stays flat.

**The sea** is one blue, `--ocean`, that turns into a lighter blue-green towards the coasts (`SHALLOW_WATER` in `mapLayers.ts`), with a grid over both. `scripts/build-coast.mjs` draws that gradient: it falls quickly next to the land and slowly further out, and a small island far from other land has only the first part. It is decoration: it does not show the real depth of the sea. `src/map/oceanGrid.ts` places the grid. The lines follow the parallels and meridians, go on past the edges of the world so that they reach the edges of any screen, and finer ones appear as the map comes closer.

**Between two years** the map holds two sets of colours and mixes them (`src/map/fillBlend.ts`). The same mix changes the colours when the person picks another view.

## Indicators, modes and windows

`INDICATORS` in `src/indicators/catalogue.ts` has one entry per indicator, and so does the search. An entry holds the series code, its `timing` (`yearly`, `quarterly`, or `sparse` with a `spanYears`), the unit and scale of the level, and a `change`: its unit, the direction that is good (or none), and one row of thresholds per window. A window of 1, 3, 5 or 10 years without a row is not offered. The quarterly entry only has 1. Women in parliament has 3, 5 and 10: seats change at elections, so over one year more than 40% of the countries do not move at all. Population growth has the same three: over one year most countries move by less than the 0.1 points the app can show. Access to electricity, freshwater withdrawals and arable land only have 10, for the same reason. `FEWER_WINDOWS` in `snapshot.test.ts` lists every indicator that has fewer than the four.

An indicator seen as a level or as a change is an `IndicatorLens` (`src/indicators/lens.ts`). The map, legend, sheet and chart take the lens and never ask which indicator it is. `getCoverage` works out which years and windows a series can show.

`src/app/viewChoice.ts` keeps what the person chose (indicator, mode, window, year, view, place, countries) and turns it into what the app can show. A window or a year the indicator does not have falls back to the nearest one, and the choice itself is kept for the next indicator.

**Totals.** Oil, gas, coal, wheat, rice, soybeans, coffee, beef, GDP, population, air passengers, CO2 emissions and scientific articles are amounts, not rates. The first eight are productions (`ProductId`) and the others plain totals (`TotalId`): `getOutputKind` tells them apart, because a country without a production is *None* and one without passengers is *Zero*, and the sentences follow. An indicator is a total when its `valueStyle` is an `OutputStyle` (`isOutput` in `lens.ts`), and these rules follow:

- The level thresholds are percentages of the world total: the country divided by `WLD` in the same year (`worldShare` in `measurements.ts`). The value itself stays the amount, and the sheet, *Ranking* and *Over time* show it in real units, scaled by `outputScales` in each language file.
- A country with a zero is not in any band. It gets `NO_OUTPUT_FILL` and its own legend entry, which shows only when a country has a zero, and it is not ranked. The rule that no band takes more than 40% counts the producers only. Soybeans are the exception: three countries grow almost 80% of the world's, so nearly half of the producers fall in the lowest band of the level.
- The sentences take their words from the indicator (`OutputId`), because several products share the unit `farm-tonnes`.
- The change is in percent. A country at zero in both years is *None*. One that started has no percentage: it goes in the highest band without a rank. One that stopped is at −100%, in the lowest band. The sheet says both in words.
- There is no world marker in the legend and no world line in the chart. The expanded legend gives the world total instead.

**Amounts without a world total.** Central government debt in US$ is an amount too, but its source has no world figure to take a share of. Its `valueStyle` is `dollar-amount`, which is an `AmountStyle` and not an `OutputStyle`: the level thresholds are in dollars, `dollarTickScales` and `dollarThresholdScales` in each language file shorten them, and the values use the scales of `us-dollars`. `isAmount` in `lens.ts` is true for these and for the totals above, and the figure of a group is then a sum. *Over time* draws the sums in dollars, not from 2000 = 100, because the places start in different years.

**Change.** Money, amounts, electricity per person, cereal yield and secure servers change in percent; everything else in its own unit, so percentages change in percentage points. The thresholds are fixed, so a colour means the same in every year. They were set from the spread of the changes in the latest year, and `snapshot.test.ts` checks that no band takes more than 40% of the countries in the latest year, for every indicator and window. `MAX_LEVEL_BAND_SHARES` and `MAX_CHANGE_BAND_SHARES` in that file hold the exceptions: more than half of the countries have electricity for everyone, and FAO repeats the last freshwater figure of many countries for years. A year with a crisis can go over it. When you change them, look at the distribution in the expanded legend.

**Years.** The strip with the years shows after *Play* in *when*, or with a link that has a year. `src/app/yearStrip.ts` has the two rules: when it stays open, and what closing it does, which is to go back to the latest year. Nothing about it is remembered. It covers the years that at least 60% of the map's countries have data for; in Change it starts one window later. A sparse indicator starts when its first full span ends. `YearSlider` is the same slider in the strip and in *when*, and `getSpanStart` in `yearTicks.ts` places the dark part for the years of a change.

**Moving through the years.** `src/app/yearMotion.ts` moves the slider week by week, both in playback and under the finger, and `usePlayback` turns the position into the nearest year. Only the colours and the slider are in between: every number, sentence and count belongs to the year shown, and the slider always comes to rest on a year. No figure is worked out for the weeks. With reduced motion turned on in the system, playback goes from year to year. `createYearReader` in `atlasData.ts` keeps the view of each year it built.

**What *when* offers.** `getWhenOptions` in `src/indicators/whenOptions.ts` turns the view of the map and its windows into the choices: whether there is a figure, whether there is a change or the reason there is none (`status`, `surveys` or `same-map`), the spans with the ones that cannot be pressed, and the pair of annual and quarterly indicators. It asks the helpers of `lens.ts`, never the id, so a new indicator needs no work here. The reasons are in `noChangeReasons` and `indexReason` in `src/i18n/bar/`. There is one sentence for a missing span, *in so short a time many countries hardly move*, and a test fails when a window is missing for another reason. `describeWhen` in `whenLabel.ts` writes the last part of the sentence, long and short, and `describeFigureOption` the name and the period of the first choice for each kind of figure. Pressing that choice always sets the year back to the latest.

**Colours as a scope.** `useBandSelection` holds the pressed bands of the scale on the map, and drops them when `getScaleId` changes: another indicator, view or span of years. `createIsHighlighted` in `bandSelection.ts` joins them with the members of the group, and `getFill` dims the rest. `readColourScope` in `colourScope.ts` turns them into the countries that the other views show, and into the ten lines of *Over time*. Colours and picked countries exclude each other, and `useAtlas` has the rule in both directions. They are not in the link.

**The headline.** `describeLegendHeadline` in `headline.ts` gives the sentence at the top of the legend and its second line. It counts the measurements of the map's own view, so the two never disagree, and takes the figure of a group from its report. It follows the kind of the indicator, never the id:

- A change counts the countries on the larger side, then the verdicts. A change that the source's floor hides is on neither side.
- The figure of a year is the one of the World or the group, or the range of the countries when there is none. Growth rates and balances count one side instead, and a status counts its first one.
- A pressed colour is a sentence of its own on a change of the whole map, and a count with the name of the colour elsewhere.

An estimate is never the highest or the lowest, and the second line says how many there are. Countries that share the euro area's figure count once, except inside a group. The sentences are in `src/i18n/headlines/`, one file per language, whole and never joined in a component. The verbs come from the `HEADLINE_GRAMMAR` of the language file, which reads the same words as the sheets, so a new indicator needs no sentence.

**The start of a change.** `getLastYear` in `countryView.ts` gives the year that *when* counts back from, *2024, 2022, 2020, 2015*. It is null for sparse and quarterly indicators, and a sparse one then offers a number of years. `needsBothPeriods` says when a text names both ends: a series that ended or a year of the timeline reads *from 2019 to 2022*, never *since 2019*.

**No change map.** `isLevelOnly` in the catalogue takes the Change view off the map, as for temperature against 1991–2020, whose change is the same as that of temperature. `hasChangeMap` in `lens.ts` is false for these and for the statuses: *when* says why, and a link that asks for a change opens the level. The thresholds in `change` stay, because the sheets of the places use them.

**No level map.** `isChangeOnly` is the mirror of `isLevelOnly`, for an index such as real house prices or house prices against incomes: it is 100 in one year in every country, so two countries cannot be compared by it. Ask these helpers, never the id:

- `hasLevelMap` in `lens.ts` is false for them. `pickLens` then always gives the change, also for a link that asks for the level or for a year. *Ranking*, the place's table and *Summary* show the change alone, the table of picked countries leaves out the row of the level, and *How to read it* says that there is no level map.
- `hasModeSwitch` in `lens.ts` says whether an indicator has both maps. *How to read it* explains the colours of one or of both.
- `hasChangeEnds` in `ledger.ts` says whether the ledger lists the figures of the two years of a change.

The charts draw the index. Its axis reads *index, 2010 = 100*, from `axisUnits` in each language file, and so does the figure in a sheet. The level scale of the entry is `INDEX_SCALE`, which no view paints, and the tests on the spread of the levels skip this kind.

A better side that is the app's own reading and not the source's is said in *How to read it*: `readingNotes` in each language file has one optional sentence per indicator.

**No change at all.** An entry whose `change.thresholds` is empty has no window, so `hasChange` in `lens.ts` is false: older people with a pension, public employees, jobs exposed to generative AI, and government or compulsory health cover. Their figures come from rounds or surveys that cannot be compared, or hardly move. The country sheet, *Ranking* and *Over time* follow by themselves, because `getCoverage` finds no window. The other places ask `hasChange`:

- `describeGap` says that the indicator shows the latest figures only, and `countMembers` counts who has a figure instead of who has a change.
- Where others count improving, steady and worsening countries, `listLevelBands` counts them by the bands of the map. The tables of a place and of *Summary* have no change and no verdict column.
- *Summary* has one square per country in the colour of its band, and the highest and lowest figures (`listLevelEnds`, without the estimates; countries tied at one figure count as one line when they do not fit).
- A group has no line, because the countries behind it differ from year to year. The World keeps its line when the source gives the figure.

**Statuses.** Same-sex marriage, cannabis for adult use and medical cannabis give each country a named status, not a figure. An entry with `statuses`, an ordered list from the most to the least permissive, is of this kind (`hasStatuses` in `lens.ts`). The series holds the position in that list, 0 for the first, so the file, the loader, the timeline and the map work as they do for numbers. These rules follow:

- `pickLens` in `viewChoice.ts` always gives the level, so a link that asks for a change opens the statuses. The scale has one band per status, and `getStatusColor` gives their colours. The `ramp` of the scale chooses them from `STATUS_COLORS` in `colors.ts`: `brown` has the colours of the levels, for four or five statuses, and `green` also has four or five, the last one a neutral for the status where nothing is allowed. Another number of statuses needs a row there, with even steps of lightness.
- `statuses.ts` has what the parts of the app ask: the status of a year, the runs of equal years, the counts and the latest changes. `statusWording.ts` has its sentences and `src/i18n/statuses/` the words. A run that starts in the first year of the file reads *2000 or earlier*. A start marked in `unconfirmedStarts` reads *start year not confirmed*, and `listStatusChanges` leaves it out. *No programme found* never has a start year.
- The figure of a place is the share of its people who live where the first status holds (`status-share` in `placeFigures.ts`), with the usual 85% of the population. `valueStyle` and `change` in the catalogue describe that share, never a country.
- Counts by status include the countries of the map without a population figure, such as Taiwan. The share cannot.
- `src/ui/status/` has the strip, the counts and the table that replace the chart, the bar of verdicts and the list of members.
- The checks on the spread of the bands do not apply. `statuses.test.ts` checks that every value is a known status, the counts of the latest year and the share of the World.

## The indicator finder

`src/ui/search/` draws the finder and `src/indicators/finder.ts` decides what it holds: `listGroups` gives the groups with the indicators of each one, with or without a search, and `listSections` splits a long theme.

- **Sub-headings** are `SECTIONS` in `src/indicators/collections.ts`, for the themes with more than `MAX_WITHOUT_SECTIONS` indicators. Each indicator of the theme is in one section; the names are `sections` in each language file.
- **Main indicators** are `MAIN_INDICATOR_IDS` in the same file. They have a star, and `listSections` puts them first in each theme, before the sub-headings. A search keeps its own ranking.
- **Recent** is `src/app/recentIndicators.ts`. Only what is opened from the finder counts.
- **Highlight.** `useFinder` keeps the highlighted row and what highlighted it: the keys, the mouse or a search, which highlights the first hit. The mouse's ends when it leaves the row, and a search then highlights its first hit again. With none, the preview shows the indicator on the map.
- **Marks** come from the catalogue through `listKinds` in `src/indicators/kinds.ts`: the good direction, `isOutput`, the timing and `estimates`. That last field is `all` when the source estimates the figure for every country and `some` when a model fills in for the countries without a survey. It is not the `estimates` of the data files, which marks single figures.
- **Widths.** From 1240 px there are three panes, with the explanation of the highlighted indicator in the third. Below that each row has an *i* button instead, below 1001 px a row takes two lines, and below 785 px there is one column with the groups as a row to swipe.

## Explanations

The explanation of an indicator has four parts. Two are written by hand and two are built from the catalogue and the series, so they cannot go out of step with the map.

- **Written:** `src/i18n/explanations/`, one file per language, with three texts per indicator. `line` is the one line in the finder, up to 70 characters and without a final full stop. `measures` has up to 160 characters and `keepInMind` up to 240, both with a full stop. `explanations.test.ts` checks the limits; `LONGER_KEEP_IN_MIND` there holds the exception, inflation.
- **Built:** `explainIndicator` in `src/indicators/explanation.ts` writes *How to read it* and *Where it comes from*, with sentences from each language file. The figures come from `getSeriesFacts`, so that part waits for the file of the indicator.

`src/ui/explanation/` shows them: `ExplanationText` in the finder and in `InfoPanel`, which the *i* button of the legend (`IndicatorInfo`) and those of the finder's rows open. The panel sits beside the legend or under the button of the row, or at the bottom of the window below 785 px. It never changes the address.

## Data

The app never calls a data provider: it reads one JSON file per series from `public/data/indicators/`, with the values as published, keyed by the same three-letter codes as the map (`country.iso3`).

| Data | Source |
| --- | --- |
| Unemployment, yearly from 2000 | [ILOSTAT](https://ilostat.ilo.org/), ILO modelled estimates (`UNE_2EAP_SEX_AGE_RT_A`) |
| Youth unemployment (15 to 24), yearly from 2000 | The same ILOSTAT dataset, another age band; stored as `youth-unemployment` |
| Women in the labour force (15 and over), yearly from 2000 | ILOSTAT, ILO modelled estimates (`EAP_2WAP_SEX_AGE_RT_A`); stored as `women-in-labour-force` |
| Unemployment, quarterly from 2015 | ILOSTAT, national figures, not seasonally adjusted (`UNE_DEAP_SEX_AGE_RT_Q`) |
| Older people with a pension, from 2009 | ILOSTAT (`SDG_0131_SEX_SOC_RT_A`, people above retirement age); stored as `older-people-with-pension` |
| Public employees, from 2000 | ILOSTAT (`EMP_TEMP_SEX_INS_NB_A`), the public sector divided by the total; stored as `public-employees` |
| Jobs exposed to generative AI, from 2000 | ILOSTAT (`EMP_TEMP_SEX_GAI_NB_A`), `GAI_GRADIENT_1` to `GAI_GRADIENT_4` divided by the total; stored as `jobs-exposed-to-ai` |
| Public spending on old-age pensions, from 2000 | OECD, SOCX (`DSD_SOCX_AGG@DF_SOCX_AGG`: public, old age, in cash, % of GDP); stored as `pension-spending` |
| Government or compulsory health cover, from 2000 | OECD (`DSD_HEALTH_PROT@DF_HEALTH_PROT`, `COVGCMED`); stored as `health-coverage` |
| Electric and plug-in hybrid car sales, from 2005 | Ember, [Monthly EV sales](https://ember-energy.org/data/monthly-ev-sales-data/) (`monthly_ev_sales.csv`), CC BY 4.0, summed over each year; stored as `electric-car-sales` |
| Real house prices, from 2000 | Bank for International Settlements, [selected residential property prices](https://data.bis.org/topics/RPP) (`WS_SPP_csv_col.zip`, rows with `VALUE` R and `UNIT_MEASURE` 628), the mean of the four quarters; stored as `real-house-prices` |
| House prices against incomes, from 2000 | OECD (`DSD_AN_HOUSE_PRICES@DF_HOUSE_PRICES`, `HPI_YDH`, index 2015 = 100); stored as `house-prices-to-income` |
| Median age, yearly from 2000 | UN World Population Prospects 2024, via [Our World in Data](https://ourworldindata.org/grapher/median-age); the estimates only, which end in 2023, never the projections |
| Infant and child mortality, yearly from 2000 | UN Inter-agency Group for Child Mortality Estimation, via the World Bank (`SP.DYN.IMRT.IN`, `SH.DYN.MORT`) |
| Maternal mortality, yearly from 2000 | WHO, UNICEF, UNFPA and World Bank, via the World Bank (`SH.STA.MMRT`), up to 2023 |
| Measles immunisation, yearly from 2000 | WHO and UNICEF, via the World Bank (`SH.IMM.MEAS`) |
| Tuberculosis, yearly from 2000 | WHO Global Tuberculosis Report, via the World Bank (`SH.TBS.INCD`) |
| Undernourishment, yearly from 2001 | FAO, FAOSTAT, via the World Bank (`SN.ITK.DEFC.ZS`) |
| Cancer death rate, yearly from 2000 | WHO, Global Health Estimates 2023 (`GHE_FULL` and `GHE_REGIONS`, cause 610), up to 2023; stored as `cancer-death-rate` |
| Overweight adults, suicide rate and alcohol consumption, yearly from 2000 | WHO Global Health Observatory, via the World Bank (`SH.STA.OWAD.ZS`, `SH.STA.SUIC.P5`, `SH.ALC.PCAP.LI`), up to 2022, 2021 and 2020 |
| Health spending, government health spending and out-of-pocket health spending, yearly from 2000 | WHO Global Health Expenditure Database, via the World Bank (`SH.XPD.CHEX.GD.ZS`, `SH.XPD.GHED.CH.ZS`, `SH.XPD.OOPC.CH.ZS`) |
| Drinking water and sanitation, yearly from 2000 | WHO/UNICEF Joint Monitoring Programme, via the World Bank (`SH.H2O.BASW.ZS`, `SH.STA.BASS.ZS`) |
| Women in parliament, yearly from 2000 | Inter-Parliamentary Union, via the World Bank (`SG.GEN.PARL.ZS`) |
| Population aged 0 to 14, 15 to 64 and 65 and over, and old-age dependency, yearly from 2000 | UN World Population Prospects, via the World Bank (`SP.POP.0014.TO.ZS`, `SP.POP.1564.TO.ZS`, `SP.POP.65UP.TO.ZS`, `SP.POP.DPND.OL`) |
| CO2 emissions, in total and per person, and greenhouse gas emissions per person, yearly from 2000 | EDGAR, European Commission Joint Research Centre, via the World Bank (`EN.GHG.CO2.MT.CE.AR5`, `EN.GHG.CO2.PC.CE.AR5`, `EN.GHG.ALL.PC.CE.AR5`), without land use |
| Air pollution, yearly from 2000 | IHME, Global Burden of Disease Study 2023, via the World Bank (`EN.ATM.PM25.MC.M3`), up to 2023 |
| Temperature and temperature against 1991–2020, yearly from 2000 | Copernicus Climate Change Service, ERA5, via Our World in Data ([`average-annual-surface-temperature`](https://ourworldindata.org/grapher/average-annual-surface-temperature), [`annual-temperature-anomalies`](https://ourworldindata.org/grapher/annual-temperature-anomalies)); stored as `temperature` and `temperature-against-average` |
| Freshwater withdrawals, yearly from 2000 | FAO, AQUASTAT, via the World Bank (`ER.H2O.FWTL.ZS`), up to 2022 |
| Forest area, agricultural land, arable land and cereal yield, yearly from 2000 | FAO, FAOSTAT, via the World Bank (`AG.LND.FRST.ZS`, `AG.LND.AGRI.ZS`, `AG.LND.ARBL.ZS`, `AG.YLD.CREL.KG`) |
| Protected areas, yearly from 2013 | UNEP-WCMC and IUCN, Protected Planet, via the World Bank (`ER.PTD.TOTL.ZS`) |
| Internet users, mobile phone subscriptions and fixed broadband subscriptions, yearly from 2000 | International Telecommunication Union (ITU), via the World Bank (`IT.NET.USER.ZS`, `IT.CEL.SETS.P2`, `IT.NET.BBND.P2`) |
| Secure internet servers, yearly from 2010 | Netcraft, via the World Bank (`IT.NET.SECR.P6`) |
| Scientific articles, yearly from 2000 | U.S. National Science Foundation, via the World Bank (`IP.JRN.ARTC.SC`), up to 2023 |
| Population, population growth, birth rate, death rate and adolescent fertility, yearly from 2000 | UN World Population Prospects, via the World Bank (`SP.POP.TOTL`, `SP.POP.GROW`, `SP.DYN.CBRT.IN`, `SP.DYN.CDRT.IN`, `SP.ADO.TFRT`) |
| Net migration, yearly from 2000 | UN World Population Prospects, via the World Bank: `SM.POP.NETM` divided by `SP.POP.TOTL`, per 1,000 people; stored as `net-migration` |
| Immigrants, every five years from 2000 to 2020 and in 2024 | UN DESA, International Migrant Stock, via the World Bank (`SM.POP.TOTL.ZS`) |
| Population density, yearly from 2000 | FAO and World Bank, via the World Bank (`EN.POP.DNST`) |
| Urban population, yearly from 2000 | UN World Urbanization Prospects, via the World Bank (`SP.URB.TOTL.IN.ZS`) |
| Oil, natural gas and coal production, yearly from 2000 | [U.S. Energy Information Administration](https://www.eia.gov/international/data/world), international data, public domain (`INTL.57-1-TBPD.A`, `INTL.26-1-BCM.A`, `INTL.7-1-MT.A`); stored as `oil-production`, `gas-production` and `coal-production` |
| Electricity generation per person, yearly from 2000 | Net generation from the same EIA file (`INTL.2-12-BKWH.A`), divided by the World Bank population (`SP.POP.TOTL`); stored as `electricity-per-person` |
| Wheat, rice, soybean, coffee and beef production, yearly from 2000 | FAO, FAOSTAT, [Crops and livestock products](https://www.fao.org/faostat/en/#data/QCL), CC BY 4.0, via Our World in Data ([`wheat-production`](https://ourworldindata.org/grapher/wheat-production), [`rice-production`](https://ourworldindata.org/grapher/rice-production), [`soybean-production`](https://ourworldindata.org/grapher/soybean-production), [`coffee-bean-production`](https://ourworldindata.org/grapher/coffee-bean-production), [`beef-and-buffalo-meat-production-tonnes`](https://ourworldindata.org/grapher/beef-and-buffalo-meat-production-tonnes)), in tonnes, up to 2024; stored as `wheat-production`, `rice-production`, `soybean-production`, `coffee-production` and `beef-production` |
| GDP, investment, agriculture as a share of GDP and trade, yearly from 2000 | World Bank and OECD national accounts, via the World Bank (`NY.GDP.MKTP.CD`, `NE.GDI.TOTL.ZS`, `NV.AGR.TOTL.ZS`, `NE.TRD.GNFS.ZS`) |
| GDP per capita, PPP, yearly from 2000 | International Comparison Program, Eurostat, OECD and IMF, via the World Bank (`NY.GDP.PCAP.PP.CD`) |
| Big Mac price, yearly from 2000 | The Economist, [Big Mac index](https://github.com/TheEconomist/big-mac-data) (`dollar_price` in `big-mac-full-index.csv`), CC BY 4.0, the last edition of each year; stored as `big-mac-price` |
| GDP per person in Big Macs, yearly from 2000 | World Bank GDP per person (`NY.GDP.PCAP.CD`) divided by that price; stored as `big-macs-per-gdp-per-person` |
| Central government debt, yearly from 2000 | World Bank and IMF, [Quarterly Public Sector Debt](https://datacatalog.worldbank.org/search/dataset/0037906), database 20 of the World Bank's API (`DP.DOD.DECT.CR.CG.CD`, and `DP.DOD.DECT.CR.CG.Z1` for the % of GDP), CC BY 4.0, the fourth quarter of each year |
| Air passengers, yearly from 2000 | ICAO, via the World Bank (`IS.AIR.PSGR`), up to 2023 |
| Foreign direct investment, current account and remittances, yearly from 2000 | IMF, OECD and World Bank, via the World Bank (`BX.KLT.DINV.WD.GD.ZS`, `BN.CAB.XOKA.GD.ZS`, `BX.TRF.PWKR.DT.GD.ZS`) |
| ICT service exports, yearly from 2000 | IMF, via the World Bank (`BX.GSR.CCIS.ZS`) |
| High-technology exports, yearly from 2000 | UN Comtrade and WITS, via the World Bank (`TX.VAL.TECH.MF.ZS`) |
| Credit to the private sector, yearly from 2000 | IMF, OECD and World Bank, via the World Bank (`FS.AST.PRVT.GD.ZS`) |
| Stock market capitalisation, yearly from 2000 | World Federation of Exchanges, via the World Bank (`CM.MKT.LCAP.GD.ZS`) |
| Bank branches and ATMs, yearly from 2000 | IMF Financial Access Survey, via the World Bank (`FB.CBK.BRCH.P5`, `FB.ATM.TOTL.P5`) |
| Homicide rate, yearly from 2000 | UN Office on Drugs and Crime (UNODC), via the World Bank (`VC.IHR.PSRC.P5`) |
| Same-sex marriage, yearly from 2000 | Velasco, [LGBTI National Policy Dataset, Version 3.0](https://doi.org/10.17605/OSF.IO/WTA9P), CC BY 4.0, and a table of territories made by hand; stored as `same-sex-marriage` |
| Cannabis for adult use, yearly from 2000 | A table made by hand from the laws, `scripts/legal-status/cannabis.csv`; stored as `cannabis` |
| Medical cannabis, yearly from 2000 | A table made by hand from the laws and official agency pages, `scripts/legal-status/medical-cannabis.csv`; stored as `medical-cannabis` |
| Everything else, yearly from 2000 | [World Bank, World Development Indicators](https://data.worldbank.org/) |

**Periods.** A year is `2025` and a quarter is `2026-Q1`, in the files and in the code, so they sort as text. `src/indicators/periods.ts` reads, labels and shifts them.

**Real values and estimates.** ILOSTAT marks which yearly values come from a national survey and which the ILO model filled in. The file keeps that in `estimates`: one character per period and country, `1` for an estimate and `0` for a real or missing value. A series without `estimates` is all measured, and the world aggregate has no flag. A change is an estimate when either of its two years is one. The ILO says estimates should not be used for rankings, so they are hatched on the map, labelled in the sheet, and never ranked or counted in a rank. In the labour force dataset ILOSTAT sets the mark only on the `AGE_AGGREGATE_…` age bands: `AGE_YTHADULT_YGE15` has the same values with no marks, which would turn every country into an estimate.

**Quarterly figures.** A few countries have several sources: the one with the newest quarter wins and the others fill the quarters it lacks. `surveys` keeps, for those countries only, a letter per quarter for the source behind it. A quarter that has not ended yet is left out. On the quarterly maps each country shows its own latest quarter, if it falls in the four quarters that end at the newest quarter at least five countries have. Changes compare with the same quarter a year earlier, never with the previous quarter, because the figures swing with the season, and only between two quarters of the same source: the newest quarter that has one is used, and a country without any has no data.

**Sparse series.** Poverty, the Gini index, the homicide rate, the stock market capitalisation, immigrants, the two Big Mac figures, older people with a pension, public employees, jobs exposed to generative AI, pension spending, health cover, electric car sales, the two house price indexes and the two about central government debt do not come out every year in every country, so one year would leave countries out. Their timing is `sparse`: each country shows its own latest year from a span of years. The span is 6 years for poverty and the Gini index and 4 for homicides and the stock market, set in the catalogue so that 110 to 140 countries show; the stock market has only about 75. It is 2 for the Big Mac figures, enough for an economy that skips one edition, with 73 and 72 countries. It is 5 for immigrants, whose figures come out every five years for all countries at once, so every span holds one of them. That indicator only has the windows of 5 and 10 years: one year has no pair of figures, and three years would find one only from 2024, the same four-year change that the window of 5 shows. It is 5 for older people with a pension (208 countries), 8 for public employees (155) and for jobs exposed to generative AI (117) and 3 for health cover (43), and 1 for pension spending, whose 42 countries all have 2021 and some have a newer year. It is 2 for house prices against incomes, because Colombia ends in 2024 and the other 36 countries in 2025, and 1 for electric car sales and real house prices, whose 59 and 57 countries all have the latest year. It is 2 for central government debt, in US$ (85 countries) and in % of GDP (73), because a few report late. On the latest view the span is counted back from the newest year at least 25 countries have, and newer figures count too. A group is measured against that same year, so it is not called old because one country is ahead. For a past year it ends at that year. A change compares the country's figure with its own figure closest to the start of the window; `src/indicators/measurements.ts` has the tolerance, and an equal distance goes to the earlier year. The World Bank publishes no world figure for the Gini index, the current account and net migration, and the Big Mac figures and central government debt have none either, so they have no world marker or line. The one of household consumption, services, population density, forest area, agricultural land, arable land and cereal yield comes out a year after the countries, and the one of overweight adults stops in 2016: the latest view has no marker.

**World Bank zeros.** In the national accounts a few countries have an exact zero for years without data (Venezuela until 2011, Ethiopia's investment until 2010), and so do a few in fixed broadband (Chad since 2020). `CODES_WHERE_ZERO_IS_MISSING` in the build script turns those into no data. A zero in other series, such as air passengers, stays. `EXCLUDED_COUNTRIES` drops the figures that cannot be real: the emissions of a few small territories, the private credit of Syria and the share of immigrants in Saint Martin (French part).

**Inflation of the United States in 2025.** The World Bank has no figure, because the index for October 2025 was never published. `scripts/us-inflation.mjs` fills that one gap with the change between the yearly averages of the US Bureau of Labor Statistics for 2024 and 2025 (`CUUR0000SA0`), and only while the World Bank has none. It is a published average, so it is not marked as an estimate. When the World Bank publishes a figure, delete the script and its test, the sentence in the three explanations and in [`indicators.md`](indicators.md#sources-and-licences), and the test in `snapshot.test.ts`.

**Values the source censors.** FAO writes 2.5 for every country whose undernourishment is below 2.5%. `reportingFloor` in the catalogue holds that number, and `measurements.ts` treats a value at the floor as *below*, not as a figure: it falls in the first band and reads `<2.5%`. A change with both ends at the floor gets no band and no rank, and one with a single end at it is shown as *more than*, also without a rank.

**Values that round to 100%.** `fullFrom` in the catalogue, set for drinking water and sanitation, counts a level of 99.95 or more as 100, so the countries that read *100.0%* share a rank instead of being ordered by decimals nobody sees. A change still uses the published figures.

**Series that end early.** When the newest year of a series is more than `RECENT_YEARS` behind the end of the file, `needsBothPeriods` in `countryView.ts` makes the change sentences name both years. `snapshot.test.ts` expects every latest view to reach 2023; `EARLIER_LATEST_YEARS` lists the ones that do not, each with its year.

**EIA figures.** `scripts/eia.mjs` downloads one zip file with every international series and `scripts/zip.mjs` unpacks it. The EIA server refuses the requests of Node, so the script runs `curl`; without it the script stops and says so. The file marks missing figures in several ways (`--`, `NA`, `ie` and others): only a number counts, and everything else is no data. Amounts are rounded to six decimals, which turns the rounding noise of a few sums into zero. EIA files Kosovo under `XKS`, which the script turns into the `XKX` of the map. The credit shows the month of the file inside the zip. Oil starts in 2004 on the timeline, because before that too few countries have a figure or a zero. Electricity per person has no figure for Taiwan and a few territories, because the World Bank publishes no population for them. The EIA logo may not be used.

**FAO figures.** `FARM_CHARTS` in `scripts/our-world-in-data.mjs` has the chart and the column of each product. A country that does not grow a crop is mostly missing from its file instead of listed with a zero, so `fillNonProducers` writes the zeros: a country gets one for a year when at least one of the five files has a figure for it that year and the file of the crop has none for it in any year. A country with figures in some years only keeps its gaps as no data, and the zeros in the files stay. For 2024 the files have no figure for 48 countries and territories of the map, most of them small, but also Kosovo, Nicaragua and Palestine: those show no data. Every country with a figure for beef produces some, so the beef map has no country in *None*. Coffee is green beans and beef includes buffalo meat; the unit in each language file says so. Credit both FAO and Our World in Data. The FAO logo may not be used.

**OECD figures.** `scripts/oecd.mjs` asks the OECD's API for one series of each table, with the key in `TABLES`. Areas that are not on the map, such as the average of the OECD, are dropped. The status columns become the `estimates` (E, P and I) and the `breaks` (B). The files have no date, so `updated` is the date the table's content was last valid from. The API allows few requests an hour and answers *429* past that: wait and run the script again. The terms let anyone reuse the data with credit in the form *OECD (year), dataset, URL, accessed on (date)*, which `docs/indicators.md` has. The year is also in the credit of each language file: update both when the data is refreshed.

**Car sales.** `scripts/ember.mjs` adds up the monthly registrations of *Electric vehicle (BEV+PHEV)* and of *All drivetrains* and divides the two sums, never averaging the monthly shares. Canada and South Africa come by quarter: their *Registrations* column is empty and the count of the quarter is in *Rolling 3-month registrations*. A year needs all twelve months. The file has no estimate flag, so `FIRST_ESTIMATED_YEARS` holds what Ember's methodology calls estimated: the World, and Turkey from 2024. `updated` is the date of the file on Ember's server. The year in the credit of each language file is updated by hand.

**Cancer deaths.** `scripts/who.mjs` reads the deaths and the population of each age group from WHO's public tables: `GHE_FULL` for the countries and the `WRLD` rows of `GHE_REGIONS` for the World. `WHO_STANDARD_POPULATION_2026` has the weights, from Annex Table F of WHO's [methods for the 2000–2023 estimates](https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates/ghe2023_cod_methods.pdf). A country without one of the 19 age groups stops the script. WHO publishes the finished rate for 2000, 2010, 2015 and 2019 to 2023 only, in a [spreadsheet](https://www.who.int/data/gho/data/themes/mortality-and-global-health-estimates/ghe-leading-causes-of-death), so the app computes every year, and `snapshot.test.ts` compares seven countries with that spreadsheet. The figures change when WHO makes new estimates: update those seven, and the year in the credits, together.

**Public debt.** `scripts/public-debt.mjs` reads the World Bank's API with `source=20`, whose periods are quarters such as `2025Q4`. The fourth quarter is the figure of the year, and a year without it stays empty. The API gives no licence for this database: it is on the page of the dataset. `countriesThatCannotBeReal` and `yearsThatCannotBeReal` in `TABLES` leave out the figures in a wrong unit: North Macedonia's dollars are denars, South Korea's 2024 is a thousand times too low in both series, and the share of GDP of Honduras in 2000 and 2001 does not fit its own dollars. Look at them again when the data is refreshed. Differences in what countries count, such as the pensions owed to public employees, stay as published. Do not take a figure from another IMF dataset: the terms of the IMF do not allow it here.

**House prices.** `scripts/bis.mjs` reads the zip file of the BIS and keeps the real series with 2010 = 100. A year needs its four quarters. The BIS has its own two-letter areas: `AREAS` turns them into the codes of the map, `XW` into the World, and an area the script does not know stops it. `OTHER_AGGREGATES` (advanced economies, emerging economies and the euro area) are left out. `updated` is the date of the file on the BIS's server. The terms allow any use that cites the BIS, and ask a translation to say that the BIS did not make it: `sourceNotices` has that sentence in Portuguese and Spanish. The year in the credit is updated by hand.

**Snapshots from ILOSTAT.** `scripts/ilostat-snapshots.mjs` has the rules of the three series that show the latest figure only. For pensions, the notes that say *estimate* become the `estimates`, and the years before 2009, the first with an ILO world figure, are dropped. For public employees, the public sector is divided by the total of the same survey, and a country keeps only the figures from its last flagged break on. `PUBLIC_SHARES_THAT_CANNOT_BE_REAL` in `scripts/ilostat.mjs` lists the years left out by hand. For jobs exposed to generative AI, `readAiExposure` adds up gradients 1 to 4 and skips a year with none of them, and `keepAfterLastRecount` drops the figures before the share of class `X` last moved by `MAX_UNCLASSIFIED_STEP` points or more, a change of method that ILOSTAT does not always flag. `AI_SHARES_THAT_CANNOT_BE_REAL` has the year of Luxembourg left out by hand.

**Temperature figures.** `TEMPERATURE_CHARTS` in `scripts/our-world-in-data.mjs` has the chart and the column of each one. `allowsNegative` lets a chart have figures below zero; in every other chart one stops the script. The licence asks for the notice *Contains modified Copernicus Climate Change Service information* with the year, and for a sentence that says the European Commission and ECMWF are not responsible for its use: both are in [`indicators.md`](indicators.md#sources-and-licences) and, in the app, at the end of *Where it comes from*. The second is `sourceNotices` in each language file, one optional notice per source. Raise the year in all of them when the data is refreshed.

**Big Mac figures.** `scripts/big-mac.mjs` downloads the file of The Economist and reads only `date`, `iso_a3` and `dollar_price`. Do not use `GDP_bigmac`, `GDP_dollar` or the adjusted columns: they come from the IMF and the licence of The Economist does not cover them. The last edition of a year counts, for every economy: one that is only in the January edition has no figure for that year.

**The euro-area price.** The file has one row for the euro area (`EUZ`). `EURO_AREA_MEMBERS` has the year each member joined, and the price is repeated in each one from that year on, unless the file has a row of its own for it. Add new members there. The snapshot marks the repeated figures in `euroArea`, one character per period and country, as `estimates` does. These rules follow:

- `dropEuroAreaRepeats` in `measurements.ts` keeps one of the marked countries that show the same value. The ranks, the bands of the legend and their shares in `snapshot.test.ts` count that one only. `repeatedCount` in the view says how many were left out, and the texts say that the euro area counts as one when it is above zero.
- A member has no tolerance for the base year of a change: the year must be one in which it was a member, so all the members always show the same change.
- In GDP per person in Big Macs the members have the mark but different values, so each one counts and the sheet still says whose price it is.

`indicatorNotes` in each language file adds a sentence to the country sheet of an indicator.

**CO2 figures left out.** The World Bank series per person gives American Samoa, Guam, Micronesia, the Marshall Islands, Nauru, the Northern Mariana Islands, Tuvalu and the U.S. Virgin Islands less than 0.003 tonnes per person in every year, and the Faroe Islands 0.04. The real figures are far higher, so `CO2_FIGURES_TOO_LOW_TO_BE_REAL` in `scripts/build-indicator-data.mjs` leaves these nine out of the three emission series and the map shows no data. `snapshot.test.ts` fails when any other country is below 0.02 tonnes in any year: check the figure, then add the country to the list if it is not real.

**Legal statuses.** `scripts/legal-statuses.mjs` builds the three files from the five tables in `scripts/legal-status/`, each row with its source, and downloads nothing. A row of the cannabis or territory table covers its first to its last year, and an empty last year means it still holds. A country without a cannabis row is *not legal*. In `medical-cannabis.csv`, `first_year_confirmed` is `no` when the start year is not certain, and the file then marks that year in `unconfirmedStarts`, one character per period as in `estimates`. A place in `medical-cannabis-unsettled.csv` has no data, and one in neither table has *no programme found*. To change a status, edit the table, and for cannabis the tables in [`indicators.md`](indicators.md#cannabis-for-adult-use-country-by-country) too. For a new version of the marriage dataset, download `LGBTI_Policy_Data_Long.csv` (176 MB) from [OSF](https://osf.io/wta9p/) and run `node scripts/extract-marriage-laws.mjs <that file> scripts/legal-status/same-sex-marriage.csv`. That script holds the years the app sets itself, for Canada, Mexico, the United Kingdom and the United States, and leaves out rules for couples who only live together.

**Breaks.** ILOSTAT flags the period where a series changes its method. The file keeps that in `breaks`, for the countries that have one, and the country sheet says so when a change spans it.

To refresh the data, run `npm run build:data`, then `npm test`. When a new year is out, raise `LAST_YEAR` in `scripts/build-indicator-data.mjs` first; new quarters and new ILO editions come in on their own. The other yearly indicators show the latest year that at least 60% of the map's countries have data for.

To add an indicator:

1. Add an entry to `INDICATORS` in `src/indicators/catalogue.ts`: its series code, timing, unit and level thresholds, and the unit, good direction and thresholds of its change for each window. Add its id to `IndicatorId`, and its name and words to each table in `src/i18n/messages/`; the type check lists what is missing. Set `estimates` when the source estimates the figures.
2. Write its explanation in the three files of `src/i18n/explanations/`, in the order of the catalogue. In a theme with sub-headings, add its id to a section in `src/indicators/collections.ts`, and to a collection of the World report if it belongs in one.
3. If the series is new, run `npm run build:data`; if its file is already there, run `npm run build:latest`. A code the script does not know is downloaded from the World Bank; ILOSTAT series are built in `scripts/ilostat.mjs`, where `ANNUAL_SLICES` has the dataset, sex and age band of each yearly one, the median age, the FAO series and temperature in `scripts/our-world-in-data.mjs`, the EIA series in `scripts/eia.mjs`, the OECD series in `scripts/oecd.mjs`, car sales in `scripts/ember.mjs`, house prices in `scripts/bis.mjs`, central government debt in `scripts/public-debt.mjs`, cancer deaths in `scripts/who.mjs`, and the Big Mac figures in `scripts/big-mac.mjs`. A World Bank series that comes from another organisation gets a `SeriesSource` in `ORIGINAL_SOURCES`, in the build script, and its credit in each language file. A figure made from two World Bank series is built like `buildNetMigration`, with its code in `DERIVED_CODES`. A series without a world figure goes in `CODES_WITHOUT_WORLD`, in the build script and in `snapshot.test.ts`.
4. A unit that is not a percentage, money or years needs a `ValueStyle`, with its decimals in `format.ts` and its words in each language file. A total needs its id in `OutputId` and, for a new unit, an `OutputStyle` instead: list both in `lens.ts`, give its base unit in `format.ts`, and its scales and words in each language file.
5. Add the indicator to its theme in [`indicators.md`](indicators.md), and its source and licence to the table there. Check the terms of a new source first: the snapshots are republished with the app. Terms for non-commercial use are accepted, and the row then starts with **Non-commercial source.**

A sequential scale needs 5 thresholds, a diverging one (every change, and the growth levels) 4 or 6; other counts need a palette in `src/indicators/colors.ts`. The search, legend, map and country sheet pick the new entry up on their own. "Other indicators" in the sheet and the table of the comparison keep fixed lists, `LISTED_LEVELS` in `countryView.ts` and `COMPARED_LEVELS` in `comparison.ts`, so a new indicator does not make them longer. They show levels at the timeline's year, each with the year of its figure (`src/indicators/figures.ts`).

Keep the ids stable: they are part of the links people share.

## Line charts

`src/ui/chart/` has what every line chart shares: `chartScale.ts` places the values, the years and the change window, `linePath.ts` draws the lines, also those of the ledger (`sparkline.ts`), `ChartAxes` draws the grid, the ticks and the band, and `ChartLine` one line with its dots. `LineChart` puts them together for the two sheets, and `LinesFrame` in `src/ui/compare/` for *Over time* and *Summary*.

- **Curve.** `traceCurve` is a monotone cubic curve through the figures: between two years it never leaves the range of their two values.
- **Gaps.** The solid line stops where a figure is missing, and `buildBridgePath` joins the two sides with a dotted line, never before the first figure or after the last. A series with a gap gets a dot at every figure. The bridge is only drawn: pointing at a year inside it says there is no figure, and `describeHistory.ts` reads out the real figures alone. No other line is dashed or dotted. `BridgeKey` explains the dots below a chart that has any.
- **Axis.** `getAxisUnit` in `src/indicators/format.ts` picks the scale the texts use (billions of m³, millions of barrels) from the highest value in the chart. The heading names it, and the axis has plain numbers. `pickValueAxis` chooses three or four round steps and lets the axis end half a step away from a label. `listYearTicks` puts a tick every five years, or fewer on a narrow chart, and adds the last year when its label has room.
- **Window.** A chart whose view has a change shows its years as a band. `ChartLine` cuts a line at both ends of its own window and paints the part inside with the colour of its verdict, with a dark edge for the two pale colours. `getJudgedSpan` gives the window and the verdict of a place, and `judged` in `CountryView` those of a country. A line without a verdict keeps its ink. `VerdictKey` lists the colours on the chart with their marks and words. Picked countries have the band but no verdict colours.

## Places

The World, four blocs, three lists of powers and five regions are places (`src/indicators/places.ts`). A bloc and a list of powers are lists of country codes, and a region comes from the continents of the map. A country can be in several of them. Only countries with a population figure are members, and only members count in the figure of a place and its coverage.

**Counting countries.** The map paints the territories without a population figure, such as Taiwan, so every count includes them. `listPlaceCountries` in `statuses.ts` lists the countries of a place: its members, and those territories. A region adds only the ones that have a figure in the series. The headline and *Summary* count that list with the measurements of the map's own view (`readMembers` in `placeReport.ts`), and `worldReport.test.ts` checks that the two give the same number for every indicator and window. The table of members in the panel has its own rule for the year, below.

- **Figures** (`placeFigures.ts`): the source's own world figure when the series has one, else an average weighted by population, a sum for totals and amounts of dollars, or people divided by land for density. The ids in `NOT_AVERAGED_IDS` (`lens.ts`), the Gini index, the two temperature indicators, electric car sales and the two house price indexes, have no computed figure: the World still shows the source's own when there is one, and `notAveraged` in `src/i18n/places/` has the reason for each. `MIN_POPULATION_SHARE` is the share of the population the members with data must hold. A change compares the same members at both ends. A member brings its latest figure and the base that figure has on the country's own path (`getFigureSpan` and `findChangeBase` in `measurements.ts`), so in a sparse series it counts only when its own span is within the tolerance of the window. The span of the group is the average of those spans, weighted by population and rounded to whole years, and the sentence and the head of the column both name it.
- **Estimates**: the figure of a group for a year is an estimate when the members with an estimated value hold more than half of the population it covers. Each end of a change follows the same rule. The World's own figure keeps the flag of the source.
- **Members** (`placeMembers.ts`): the year of the group's figure is the upper limit of the list. The list uses the last year up to it that 60% of the members have, or the limit itself when that year is too far behind the map. In a sparse series it always uses the year of the figure. Without a figure there is no limit, and the year of the map takes its place. `estimates` counts the judged members whose change has an estimate at either end, and `belowFloor` those at the reporting floor in both years.
- **Verdict** (`verdict.ts`): `judgeChange` reads the bands of the change, so the middle band is `steady`, *About the same* on screen. `slowing`, *Better, but slower*, compares the pace of a year with the span before. A change with both ends at the reporting floor gets no verdict, and one that touches it, in this span or in the one before, is never `slowing`. An end of a group is at the floor when every member is, and with both ends there the report has the gap `below-floor`.
- **Report** (`placeReport.ts`): `createPlaceReader` gives everything about one indicator in one place, and keeps what it has built until a series changes. `tallyVerdicts` counts the verdicts of a list of reports. `getVerdict` gives the verdict alone, without the history and the members, by the same code; nothing is kept.
- **Old figures**: a place has no figure when its latest one is more than `RECENT_YEARS` (`periods.ts`) behind the year the map shows, or behind the chosen year. The report then has the gap `no-recent-figure` and keeps the old figure in `outdated`, for the sentence that names its year.
- **Words**: `placeWording.ts` picks the phrase, and `src/i18n/places/` has one file per language.
- **Powers**: no official list exists, so the three lists are the app's own, and they overlap. Great powers are the five permanent members of the UN Security Council, Germany and Japan. Middle powers are the G20 members that are not great powers, and Spain. Emerging powers are the G20 members that the IMF classes as emerging economies. `powerOrigins` in `src/i18n/places/` says so in the sheet and the report: change a rule and its text together. The words for these lists say "countries" where those of a bloc say "members".

The rest of the map fades through `dimFill` in `src/theme/fill.ts`. Opening a place loads the population series with the one of the indicator (`getNeededCodes`).

## Peers

The peers of a country are the ones that make sense to compare it with. The app picks them by a rule of its own, and `public/data/peers.json` has the result for every country, so no page has to load GDP and population to know them. A country that is not in the file has no peers.

- **Rule** (`src/indicators/peerRule.ts`): up to two neighbours, the largest economies first, and then the most similar economies, six in all. A neighbour shares a land border, is on the same continent and has a GDP figure. Similarity is the distance in GDP per capita and in population, both on a logarithmic scale and with the latest figure of each country, and income counts twice as much as population. A country without these figures gets its neighbours alone.
- **Lists**: the file also has the other lists of each country, up to six each: its neighbours, the similar economies, the most similar countries of its continent and those of each group it belongs to. A list that is empty or has the same countries as the peers is left out.
- **Build**: `scripts/peers.mjs` reads the map, the three series and the members of the groups (`groupMembers.ts`). `npm run build:data` runs it at the end. After changing the map, the rule or a group, run `npm run build:peers`: `peers.test.ts` fails while the file does not match the data.
- **Reading** (`peers.ts`): `listPeers` gives a list, with the reason of each peer in the app's own choice, and `pickPeerList` goes back to that choice when a country does not have the chosen list. `peerWording.ts` writes *How these were chosen*, with the words of `src/i18n/peers/`. Change the rule and its text together.
- **Loading** (`usePeers` in `src/app/`): the file loads when a country opens in the panel or is picked, or in the background once the map is drawn. If it fails, the country has no peers, and the next country that opens tries again.
- **In the sheet** (`PeerSection` in `src/ui/country/`): `PeerLists` draws the chips, and the rows are `PeerTable`, or `StatusRows` for a law. `SidePanel` holds the chosen list, so it stays when another country or indicator opens. It is not in the link, and it always holds a list of the app.
- **In Summary** (`PeersPart` in `src/ui/views/`): `readPeersScope` in `src/app/peersPage.ts` gives the country the first of the compared colours and each peer the next one, and `useAtlas` adds the rows of `buildComparison`. The chart is `CompareHistory` and the table `CountryRows`, both from *Over time*: one series file has every country, so the peers need no file of their own. `pageList` in the view choice has the chosen list with its country, and the expand button hands over the one of the panel. An edited list is in its `edited`, ten slots with the country in the first, so the colours stay. A country that is not in the list it started from has the reason `added`. `flagLayout.ts` places the flags of the strip, or gives up when they do not fit in one row, and then they are a list above it. `describePeerPlace` in `peerPlace.ts` writes the second sentence. It ranks only the countries that the ranking ranks, and says nothing for a law, a balance, a figure shared by the euro area, or fewer than three ranked countries.
- **In the other views**: `openOverTime` in `scope.ts` turns the countries of the page into picked ones. `readPeerPicks` in `src/app/peerPicks.ts` compares the picked countries with the peers of the first one. When they are the same, `nameCountries` in `src/ui/bar/` writes *Brazil and 6 peers*. When some are missing and all fit in the ten, `CountryPicks` offers them.

## The sentence and the keys

`src/ui/bar/` has the bar. `BarSentence` puts the three parts and *Copy link* together, `BarChip` is the button of *where* and *when*, and `BarChooser` the frame of *where* and *when*: the focus, the click outside and, on a phone, the sheet. On the map, *where* has the name of the open country when nothing is compared (`openCountry`), with the right preposition from `inCountry` in `src/i18n/bar/`. *What* is `BarSearch`, which looks like a search field and opens the finder of `src/ui/search/`. The finder is a modal dialog, and `placeFinder` puts its own field exactly over the one in the bar, so the person types where they clicked. Below 785 px the finder fills the window and has the field at its top. `App` holds which chooser is open, so there is never more than one.

- **Words** are in `src/i18n/bar/`, one file per language. `inPlace` gives the preposition and the name of each place, because Portuguese and Spanish join it with the article: *no Mundo*, *na União Europeia*, *en el Mundo*. Read the whole sentence aloud when you change a part.
- **Where** (`WhereChooser`) has three parts, in columns or, when the chooser is narrow, in tabs: the places, `CountryPicks` and `ColourPicks`. `PlaceFigures` writes the figure and the verdict of a row from the same reports as the panel. A figure of another year than the map's has its year beside it.
- **Picked countries** and a group exclude each other: `src/app/scope.ts` has the rules, and `src/app/comparison.ts` the ten slots. A country keeps its slot, and so its colour, when another one leaves.
- **Keys.** `src/app/shortcuts.ts` has all of them and the order of Escape: chooser, panel, colours, picked countries. `useShortcuts` is the only listener on the window. It leaves the key to an open dialog, to a field someone is typing in, and to a component that has already handled it. Space plays only when no button has the focus. Add a key there, not in a component.

## The four views

`view` in the view choice is `map`, `ranking`, `time` or `summary`. `ViewMenu` is the list in the bar, `ViewTabs` the strip that takes its place at the bottom of a narrow window, `ViewFrame` (`src/ui/views/`) is the shell of the three that cover the map, with the × that goes back to it (`closePage` in `src/app/scope.ts`), and `useViewFocus` moves the focus into the new view when the element that had it is gone. The map stays mounted but hidden under them. All four take the same `IndicatorView`, so none has an indicator, a scope or years of its own.

What each one shows depends on the scope, which is the World, a group, the picked countries or the countries of a colour. `pickCountry` in `useScope` is the only way to press a country: a plain press opens its sheet, and one with Shift picks it. The one exception is the map after *Compare*: `useMapPicking` sends the next press to `addCountry`. Pass the Shift key along in any new list of countries.

- **Ranking** (`src/ui/ledger/`): `buildLedger` in `src/indicators/ledger.ts` turns the current view into ranked entries, estimates last and without a rank. Rank 1 is the lowest figure when falling is good and the highest otherwise, the same as in the sheet. Filters and sorting never change a rank. `ledgerRows.ts` keeps the rows of the scope.
- **Over time** (`TimeView`): the World and the groups use `PlaceLinesChart`, the picked countries and those of a colour `CompareHistory` and `CompareTable` (`src/ui/compare/`), with the figures of `buildComparison` in `src/indicators/comparison.ts`. `compareScale.ts` places the lines and spreads the labels at their ends, `endLabels.ts` writes them, and `emphasis.ts` holds the line under the pointer or the focus, which the chart, the chips and the table share. Only picked countries have quarters. `describeNoLine` in `noLine.ts` says why there is no chart.
- **Summary** (`SummaryView`, with the parts in `src/ui/report/`): `src/indicators/worldReport.ts` has its rules, as functions of the reports of `createPlaceReader`: the sets of places, the clusters of countries, the countries that moved most and the lines of the chart. `getShownReport` gives the report for what *when* shows. Its `windowYears` is null for the figure of a year, and then the countries count by band. `readMembers` gives the same clusters for any list of countries: the picked ones or those of a colour. Quarterly unemployment uses the view of its yearly twin. A single picked country has `CountrySummary` instead, with `RankStrip`, which `rankTicks.ts` builds from the entries of the ranking, and its [peers](#peers).

**The panel.** `SidePanel` in `src/ui/sheet/` shows a country or a place in one frame, `SheetFrame`, which has the heading, the way back, the buttons and the focus. The contents are `CountryDetails` and `PlaceDetails`. `SheetHandle` is the edge that the person drags. While it moves it only writes `--chosen-sheet-width` on `main`, so React draws nothing. When it stops, `useSheetWidth` saves the width and the map moves the open country to the middle again. `--sheet-width` in `theme.css` is that width with a limit: `--map-side` is the part of the window that always stays for the map. Up to 700 px the sheet fills the window and has no handle.

**The squares.** `VerdictSquares` draws one per country, and `NamedClusters` lists the names beside them for a group or picked countries up to thirty. A country below the reporting floor in both years has a pale square, and one that produces nothing or has no data has none. Each cluster has its verdict or its status under it. The range of a band is there for screen readers only (`isLabelHidden`). The sentence at the top counts the same countries as the squares. The line under them has the only count of estimates on the page, so `describeReportBasis` and the bars of the table leave theirs out.

**The lines of the places.** `PlaceLinesChart` uses the frame of the chart of the picked countries, with the World as the main line and the verdict of each place as its colour. Totals are divided by their figure in 2000, so a place with nothing in 2000 has no line. The caption names the places without a line.

**The ten colours** are in `src/theme/comparedColors.ts`, in slot order. They were checked against the parchment for contrast and for colour-blind readers. The first eight can be told apart together with the names; the last two are close to earlier ones. A colour never stands alone: each line has its name at its end, and each chip and row has the name beside the colour. When you change one, check all the pairs again.

**The map around a panel.** The CSS variables on `main` (`theme.css`) say how much of the map the sheet, the timeline and the legend cover. The map reads the free area from the `.visible-area` element, moves an open country to the middle of it and comes closer (`center`, with the zoom of `getCountryZoom`), keeps the last country added to a comparison inside it (`reveal`), and lets the person pan the edges out from under the panels. A group wider than that area shrinks the map until it fits (`revealGroup`), never below `MIN_GROUP_ZOOM` and only when the person has not zoomed in. Closing the sheet goes back to the view from before the country was opened, unless the person has moved or zoomed the map since. A drag can go further, `SEA_ROOM` map units into the open sea on every side, at any zoom. The camera remembers that part (`roam`), so the map stays where the person left it, and a view that nobody dragged still returns to the centre.

**The bubbles.** `MapBubbles` (`src/ui/compare/`) sits above the open country, or above the last one picked. The map writes the point at the top of that country in `--anchor-x` and `--anchor-y` each time the camera moves (`moveBubbles`), and `map-bubbles.css` places the bubbles there and keeps them clear of the bar, the sheet and the timeline. An open country is alone in colour on the map, with the picked ones if there are any (`focusOnCountry` in `src/app/mapFocus.ts`). `useAtlas` remembers the last choice without picked countries, and `leaveComparison` in `scope.ts` goes back to it.

**Small windows.** Below 900 px the strip of views goes to the bottom, and an open sheet covers the view but leaves the strip in reach. On the map the timeline stays beside the sheet while both fit. When there is little room the legend gets shorter: the second line of the headline goes first, then the headline. Ranking drops columns as it narrows: region and figures, then the history, then the two values behind a change.

**The top bar.** The sentence is a panel in the middle of the free part of the map, and the views and the language are another at the right. When there is no room for both around the middle, the sentence moves to the left. On a phone, in rows of its own, the two become one panel. The name of the app is an `<h1>` that only screen readers get. `useFitLevel` measures the bar and steps down until it fits. Above 600 px the bar is always one row: the short words of *when* first (`short`), then a search field that shrinks (`narrow`), then *where* cut to its shortest, without the arrows, and without *Copy link* when a sheet is open, because the sheet has it (`squeezed`), then only the magnifier of the search (`icon`). The levels that end in `-cut` come right after the one they are named after: *where* takes the room that is left and ends in an ellipsis. Up to 600 px the sentence goes to rows of its own, then has tighter parts, then *when* in a third row. `--top-bar-space` in `theme.css` is the room that the legend and the views leave for the bar.

**Language and *Copy link*.** Both are in the bar in every view: *Copy link* at the end of the sentence, and the language after the views. Up to 600 px both are in the ≡ menu (`PhoneMenu`). The lists of the views and of the languages are the same component, `ChoiceMenu` (`src/ui/menu/`).

**What is remembered.** The collapsed legend and the end of the first visit (`useFirstVisit`) are kept in the browser's local storage (`src/app/savedSwitch.ts`), not in the address. A link with a view in it never shows the first visit, and does not end it. The last five indicators opened from the finder are there too, under `world-indicators.recent`, and the width of the sheet under `world-indicators.sheet-width` (`src/app/sheetWidth.ts`).

## The report of every indicator

`ReportPage` in `src/ui/report/` has two more pages, one place with every indicator (`PlaceReportTable`) and all the groups side by side (`GroupMatrix`). Nothing in the app opens them now: the modules, with `useReport.ts`, `useReportRows` and `useYearTallies`, compile but have no entry point.

- **State.** The page has its own state (`src/app/useReport.ts`), apart from the view of the map. `openCell`, `openCountry` and `openAllCountries` in `reportChoice.ts` turn a click into a view of the map.
- **Rows.** `useReportRows` builds them in slices of a few milliseconds and keeps the ones whose series did not change. They come from the same `createPlaceReader` as the sheet, so the two always agree. The tallies wait for every indicator on the page.
- **Summary.** `VerdictSquares` draws one square per indicator with a verdict, in the order of `listVerdictClusters`; those with no good direction use the mark of the table. `ShareChart` draws the share getting better, improving and slowing together, because slowing cannot exist in the early years.
- **Years of the line.** `createYearCounter` in `src/indicators/yearTallies.ts` counts each year as the report of that year, through `getVerdict`, and ends with the current report. The line starts at the first year that judges at least half as many indicators as now. A later year below that has no share, so the line stops there and dots join the two sides. `useYearTallies` counts in slices after the first paint and keeps the result until a report on the page changes.
- **Loading.** `loadAhead` in the series loader takes the series of the report before the rest, more at a time and with a normal priority, and publishes them in groups. The indicators of the filter come first (`getReportCodes`).
- **Place.** The button that picks the place is `PlaceMenu` (`src/ui/place/`), which only the report uses. It shows the names alone, because it has no single indicator. The panel moves left when it would pass the edge of the page. *All groups* is one more choice in the first row of the panel (`allGroups`), and it shows the matrix.
- **Filter.** `reportFilter.ts` lists the collections and the themes, without the quarterly indicator. The collections are `COLLECTIONS` in `src/indicators/collections.ts`, lists of ids, with their names under `collections` in each language file. The finder does not show them.
- **Cells.** `matrixCell.ts` picks the colour from the bands of the change map. Arrow keys, Home and End move between the cells, and Tab enters and leaves the table.
- **Words** are whole sentences for each language, in `src/i18n/report/`.

## Links to a view

The part of the address after `#` holds the view (`src/app/viewLink.ts`):

```
<indicator>[-change][-<1|3|5|10>y][-<year>][-<place>][-<country code>][-<view>][-<lines>][-picked-<country code>…][-peers[-<list>][-<country code>…]]
```

| Link | Opens |
| --- | --- |
| `#unemployment-change-3y` | Unemployment, change over three years, latest year |
| `#unemployment-change-3y-2019-bra` | The same in 2019, with Brazil open |
| `#life-expectancy-change-10y-g20` | Life expectancy, change over ten years, with the sheet of the G20 open |
| `#life-expectancy-greatpowers` | Life expectancy, with the sheet of the great powers open |
| `#life-expectancy-change-10y-g20-bra` | The same with Brazil open and a way back to the G20 |
| `#poverty-2012` | Poverty level in 2012, with the years on the map |
| `#unemployment-change-3y-g20-ranking` | The ranking of the G20 |
| `#unemployment-change-3y-time-blocs` | The World over time, with the lines of the blocs |
| `#unemployment-change-3y-2015-summary` | The summary of the change from 2012 to 2015 |
| `#unemployment-change-3y-picked-bra-arg` | The map with Brazil and Argentina picked |
| `#unemployment-change-3y-time-picked-bra-arg-mex` | Three countries over time |
| `#unemployment-change-3y-summary-picked-bra` | The page of Brazil, with the peers the app chose |
| `#unemployment-change-3y-summary-picked-bra-peers-similar` | The same with the similar economies |
| `#unemployment-change-3y-summary-picked-bra-peers-arg-col-mex-rus-tur-zaf` | The same with a list edited by hand |
| `#unemployment-quarterly-change-aus` | Quarterly unemployment on a year earlier, with Australia open |

What is left out has a default: level, the latest year, the World with its sheet closed, no country, the map, the lines of the regions. The views are `ranking`, `time` and `summary`, and the lines `blocs`, `powers` and `none`, which only the World has, in *Over time* and *Summary*. The places are `world`, `g7`, `g20`, `eu`, `brics`, `greatpowers`, `middlepowers`, `emergingpowers`, `americas`, `africa`, `asia`, `europe` and `oceania`; `world` means that its sheet is open. A link to a group opens its sheet on the map only. A level carries the years of the change only in *Over time* and *Summary* or with a place in the link, and when they are not the usual three. An unknown word is ignored, a year out of range moves to the nearest one, and an unknown indicator opens the default view. Only ASCII letters, digits and hyphens are used. After `picked` come the first ten countries it knows, in order, and the first gets the first colour; a group in the same link is ignored. The word `panel` is reserved for a later section: the reader stops at it.

`peers` is only for *Summary* with one picked country. After it come the name of a list, the codes of an edited list, or both when the edited list started from another one than the peers, so that the reasons come back too. The lists are `neighbours`, `similar`, `continent`, and `ing20`, `ing7`, `ineu`, `inbrics`, `ingreatpowers`, `inmiddlepowers` and `inemergingpowers` for the groups, because `g20` alone is the place in *where*. `empty` is an edited list with nothing left. Without a word it knows, or with a list the country does not have, the page opens with the peers of the app. A code that is not a country is dropped. The colours follow the order of the codes, so a gap left by a country taken out closes when the link opens.

**Links from earlier versions** open the view that took the place of the old page. The app never writes them, and `viewLink.test.ts` has each one:

| Old link | Opens |
| --- | --- |
| `<view>-ledger`, `<view>-ledger-full` | *Ranking* |
| `<view>-vs-bra-arg`, `<view>-vs-bra-arg-full` | *Over time* with those countries |
| `<view>-g7-vs` | *Over time* of the G7 |
| `everywhere-<indicator>-5y[-powers]` | *Summary* of that indicator, the change over five years |
| `report-<place>-5y[-<collection or theme>]` | *Summary* of unemployment for that place |
| `groups-5y[-<collection or theme>]-full` | *Summary* of unemployment for the World |

The address follows the view with `location.replace`, so moving around adds nothing to the browser's history, and it stays still during playback. Editing it by hand or changing it from outside moves the view.

**Copy link** uses the page's own address. When the page runs inside a frame, that address is not the one people open, so the copy buttons are hidden unless the build knows the public one:

```
VITE_SHARE_BASE_URL=https://example.com/atlas/ npm run build
```

Set it to the address people open; the app adds the `#` part. When the browser refuses the clipboard, the link appears in a field, selected and ready to copy.

## Languages

The app opens in the language chosen last, then in the first browser language it has, then in English. The choice is kept in the browser's local storage.

All texts live in `src/i18n/messages/`, one file per language, and the explanations of the indicators in `src/i18n/explanations/`. `en.ts` defines the shape and the others must match it. Sentences are whole functions per language, not pieces joined in the components, so each language keeps its own word order, gender and plural. Numbers go through `Intl`. Country names come from `Intl.DisplayNames` and are written into `public/data/world.topo.json` when the map data is built. Search ignores accents and also finds the English names in every language.

To add a language:

1. Add it to `Language` and `LANGUAGE_OPTIONS` in `src/i18n/languages.ts`.
2. Copy `src/i18n/messages/en.ts`, translate it, do the same with `src/i18n/explanations/en.ts`, and add it to `MESSAGES` in `src/i18n/messages/index.ts`.
3. In `scripts/build-map-data.mjs`, add it to `NATURAL_EARTH_NAMES`, `PREFERRED_NAMES` and `SHORT_NAMES`, then run `npm run build:map`.
4. The fonts cover the Latin alphabet of Western Europe. Another script needs its own font files.

