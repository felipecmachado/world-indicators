# World Indicators

A world map, drawn like a 19th-century engraved atlas, that paints every country by an economic, social, environmental, energy or agricultural indicator. Pick an indicator and the map answers at a glance: where unemployment is falling and where it is rising, which countries are richer, where prices climb fastest, where people live longest.

![The world painted by the change in unemployment since 2022: green where it fell, red where it rose](docs/screenshots/map.jpg)

## What you can do

**Paint the map by an indicator.** Press the button at the top (or `/`) and type a few letters. Thirty indicators are available today:

| Theme | Indicators |
| --- | --- |
| Labour | Unemployment · Unemployment, quarterly · Youth unemployment · Women in the labour force |
| Economy | GDP per capita · GDP per capita growth · GDP growth · Inflation |
| Health | Life expectancy · Infant mortality · Health spending |
| Society | Poverty · Inequality (Gini index) · Homicide rate · Women in parliament |
| Population | Population growth · Fertility · Median age · Population aged 65 and over |
| Environment | CO2 emissions per person |
| Energy | Oil production · Natural gas production · Coal production · Electricity generation per person |
| Agriculture | Wheat production · Rice production · Soybean production · Coffee production · Beef production |
| Technology | Internet users |

![Search list of indicators](docs/screenshots/search.jpg)

**Choose level or change.** *Level* paints the figure itself. *Change* paints how far it moved over 1, 3, 5 or 10 years, for every indicator. The app opens on the change in unemployment over three years, and your choice stays when you move to another indicator. The quarterly figures always compare with the same quarter a year earlier, women in parliament has no one-year change, because most parliaments hold no election in a given year, and neither has population growth, because it hardly moves from one year to the next.

**Turn on the tools you need.** The *Tools* button below the title opens a short menu with three switches: the timeline, the ledger and the comparison. The ledger and the comparison share the bottom of the window, so turning one on turns the other off.

![The Tools menu, with switches for the timeline, the ledger and the comparison](docs/screenshots/tools.jpg)

**Move through time.** Turn on *Timeline* in the Tools menu, then drag it, or press play and watch the map change year by year from the early 2000s. The legend, the country sheet and the chart follow the year. *Latest* brings you back to the newest figures, and so does turning the timeline off. The app remembers whether you keep it on, and a link to a past year always shows it.

![Life expectancy in 2008, with the timeline at the bottom](docs/screenshots/timeline.jpg)

**Read the legend.** On a change, green means the indicator is improving, red means it is getting worse, and ochre and blue mean it is rising or falling with no better or worse side. On a level, the colour runs from light to dark; growth rates keep two sides, shrinking and growing. Expand the legend to see how many countries fall in each band, where the world average sits, and where the figures come from. The arrow in its corner collapses it to a small *Legend* button, and the app remembers that too.

Oil, gas, coal, wheat, rice, soybeans, coffee and beef are painted by each country's share of world output. A country that produces none has its own pale colour, *None*, so it is never confused with a country without data. The country sheet, the ledger and the comparison show the real amounts, in barrels a day, cubic metres or tonnes. Coffee is counted as green beans, and beef includes buffalo meat.

Poverty, inequality and homicide figures do not come out every year in every country. On those maps each country shows its latest figure from the few years up to the one you picked: the legend states the span, and the country sheet states the year.

![Legend expanded, with the number of countries in each band](docs/screenshots/legend.jpg)

**Open a country.** Click any country for its figure in one sentence, its rank among the countries that can be compared, its history since 2000 against the world, its neighbours, and a short list of its main other indicators. Unemployment also has a quarterly chart for the countries that publish one. The other indicators follow the year on the timeline, each with the year of its figure.

![Brazil selected: headline figure, history, neighbours and other indicators](docs/screenshots/country.jpg)

**Rank the countries.** *Ledger*, in the Tools menu, opens a table of every country with a figure for what the map shows: its rank, region, value and history since 2000. Sort it by a column, keep one region, or type a name to find a country. Click a row and that country opens, just as it does on the map. The expand button gives the table the whole page, with the country sheet beside it, and *Back to map* returns.

![The ledger: countries ranked by the change in unemployment](docs/screenshots/ledger.jpg)

**Compare up to ten countries.** Hold Shift and click a country, turn on *Compare countries* in the Tools menu, or press the compare button in the country sheet, and click the others on the map or add them by name. The tray draws their histories in one chart and puts their figures side by side: the indicator and its change, GDP per capita, inflation, life expectancy, fertility, median age and population. On the map, each country is outlined in the colour of its line. The expand button opens the comparison as a full page: the chart on top, with every value of the year you point at, and below it a table with one row per country and the choice of how many years the change covers. Point at a country in the chart or the table to bring its line forward. *Back to map* returns.

![Brazil, Argentina and Mexico compared in the tray](docs/screenshots/compare.jpg)

**See what is measured and what is estimated.** A solid colour is a figure from a national survey. A hatched colour is an estimate from the International Labour Organization's model, and estimates are never ranked. Grey hatching means no data. In the charts, a dotted line joins two figures over the years without one, and the dots mark the years that have a figure.

**Share what you see.** *Copy link*, at the top right, copies the address of the view on screen: the indicator, level or change, the year, the open country, and the ledger or the comparison if one is open, as a full page if that is how you see it. Whoever opens it sees the same map. The country sheet has its own copy button.

**Use it in your language.** English, Brazilian Portuguese and Spanish, including the country names on the map. The app opens in your browser's language; the list at the top right changes it, and the app remembers your choice.

![GDP per capita, in Portuguese](docs/screenshots/gdp-per-capita-pt.jpg)

## Where the figures come from

| Data | Source |
| --- | --- |
| Unemployment, youth unemployment, women in the labour force, yearly from 2000 | [ILOSTAT](https://ilostat.ilo.org/), International Labour Organization, modelled estimates |
| Unemployment, quarterly from 2015 | ILOSTAT, national figures, not seasonally adjusted |
| GDP per capita, GDP growth, inflation, life expectancy, poverty, inequality, homicide rate, fertility, population | [World Bank, World Development Indicators](https://data.worldbank.org/), CC BY 4.0 |
| Infant mortality | UN Inter-agency Group for Child Mortality Estimation, via the [World Bank](https://data.worldbank.org/indicator/SP.DYN.IMRT.IN), CC BY 4.0 |
| Health spending | World Health Organization, Global Health Expenditure Database, via the [World Bank](https://data.worldbank.org/indicator/SH.XPD.CHEX.GD.ZS), CC BY 4.0 |
| Women in parliament | Inter-Parliamentary Union, via the [World Bank](https://data.worldbank.org/indicator/SG.GEN.PARL.ZS), CC BY 4.0 |
| Population growth | UN World Population Prospects, via the [World Bank](https://data.worldbank.org/indicator/SP.POP.GROW), CC BY 4.0 |
| Population aged 65 and over | UN World Population Prospects, via the [World Bank](https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS), CC BY 4.0 |
| CO2 emissions per person | EDGAR, European Commission Joint Research Centre, via the [World Bank](https://data.worldbank.org/indicator/EN.GHG.CO2.PC.CE.AR5), CC BY 4.0; land use is not included, and nine small islands and territories are shown without data because their published figures are far too low |
| Oil, natural gas and coal production | U.S. Energy Information Administration, [international data](https://www.eia.gov/international/data/world), December 2026, public domain |
| Electricity generation per person | U.S. Energy Information Administration, international data, December 2026, divided by the World Bank population |
| Wheat, rice, soybean, coffee and beef production | Food and Agriculture Organization of the United Nations (FAO), FAOSTAT, [Crops and livestock products](https://www.fao.org/faostat/en/#data/QCL), via Our World in Data ([wheat](https://ourworldindata.org/grapher/wheat-production), [rice](https://ourworldindata.org/grapher/rice-production), [soybeans](https://ourworldindata.org/grapher/soybean-production), [coffee](https://ourworldindata.org/grapher/coffee-bean-production), [beef and buffalo meat](https://ourworldindata.org/grapher/beef-and-buffalo-meat-production-tonnes)), CC BY 4.0, figures up to 2024; a country that FAO covers but that has no figure for a product since 2000 is shown as producing none |
| Internet users | International Telecommunication Union (ITU), via the [World Bank](https://data.worldbank.org/indicator/IT.NET.USER.ZS), CC BY 4.0 |
| Median age | UN World Population Prospects 2024, via [Our World in Data](https://ourworldindata.org/grapher/median-age), estimates up to 2023 |
| Country shapes and names | [Natural Earth](https://www.naturalearthdata.com/), public domain |

The figures are a snapshot stored with the app, last refreshed in December 2026. The app does not call any data provider while you use it.

Fonts: Cinzel and EB Garamond, both under the SIL Open Font License 1.1.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer.

```
npm install
npm run dev
```

How the app is built, how to refresh the data, and how to add an indicator or a language: [development notes](docs/development.md).

## Licence

[PolyForm Strict 1.0.0](LICENSE.md). In short: you may use and run this app for free for any noncommercial purpose. You may not sell it, use it commercially, redistribute it, or publish changed versions. The licence file is the text that counts.

The data, the map shapes and the fonts belong to their sources and keep their own terms, listed above.

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to report a problem, how to send a pull request, the exception to the licence that lets you change the code for that purpose, and the rights you give in what you send.
