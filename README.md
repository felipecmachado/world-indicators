# World Indicators

A world map, drawn like a 19th-century engraved atlas, that paints every country by an economic, social, environmental, energy or agricultural indicator. Pick an indicator and the map answers at a glance: where unemployment is falling and where it is rising, which countries are richer, who grows the world's coffee, where people live longest.

![The world painted by the change in unemployment since 2022: green where it fell, red where it rose](docs/screenshots/map.jpg)

## Main features

- **A hundred and three indicators on one map.** Labour, economy, trade, finance, health, society, population, environment, energy, agriculture, technology and laws. Press `/` to pick one by theme or by typing a few letters, with a short explanation of each.
- **Latest or change.** See the figure itself, or how far it moved since a year you pick, from the sentence at the top of the map. Green means getting better and red means getting worse, and a sentence above the legend says what the map shows.
- **A sheet for every country.** Click a country for its figure in one sentence, its rank, its history since 2000, its neighbours and its other main indicators.
- **The World and twelve groups.** G7, G20, EU, BRICS, the great, middle and emerging powers and the regions, each with its figure, a verdict in words and how its members are doing, plus a report of every indicator.
- **The years in motion.** Press play to watch the map change year by year.
- **A ranking.** Every country ranked in a table you can sort, filter by region and open as a full page.
- **A comparison.** Up to ten countries in one chart, with their figures side by side.
- **A link to any view.** *Copy link* gives the address of exactly what is on screen.
- **Three languages.** English, Brazilian Portuguese and Spanish.

![Brazil selected: headline figure, history, neighbours and other indicators](docs/screenshots/country.jpg)

![The G20 chosen: its members keep their colours, and its sheet has the group's figure, its history against the world and a table of the members](docs/screenshots/place.jpg)

![One view of the World report: every indicator in one table, with its figure, its change over ten years and a verdict](docs/screenshots/report.jpg)

![Eight countries compared as a full page](docs/screenshots/compare-full.jpg)

![Coffee production: each country painted by its share of world output](docs/screenshots/production.jpg)

## Read more

- [Features](docs/features.md): how each part of the app works, with screenshots.
- [Indicators and sources](docs/indicators.md): the hundred and three indicators, what each one measures, and where the figures come from. The data comes from the International Labour Organization, the World Bank, the U.S. Energy Information Administration, the World Health Organization, FAO, the OECD, the Bank for International Settlements, Ember, the United Nations and The Economist, among others.
- [Development notes](docs/development.md): how the app is built, how to refresh the data, and how to add an indicator or a language.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22 or newer.

```
npm install
npm run dev
```

## Licence

[PolyForm Strict 1.0.0](LICENSE.md). In short: you may use and run this app for free for any noncommercial purpose. You may not sell it, use it commercially, redistribute it, or publish changed versions. The licence file is the text that counts.

The data, the map shapes and the fonts belong to their sources and keep their own terms, listed in [Indicators and sources](docs/indicators.md#sources-and-licences).

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to report a problem, how to send a pull request, the exception to the licence that lets you change the code for that purpose, and the rights you give in what you send.
