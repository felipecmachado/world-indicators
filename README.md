# World Indicators

A world map, drawn like a 19th-century engraved atlas, that paints every country by an economic or social indicator. Pick an indicator and the map answers at a glance: where unemployment is falling and where it is rising, which countries are richer, where prices climb fastest, where people live longest.

![The world painted by the change in unemployment since 2022: green where it fell, red where it rose](docs/screenshots/map.jpg)

## What you can do

**Paint the map by an indicator.** Press the button at the top (or `/`) and type a few letters. Ten views are available today:

| Theme | Views |
| --- | --- |
| Labour | Unemployment rate · Unemployment trend over three years · Latest quarter · Change on a year earlier |
| Economy | GDP per capita · GDP per capita growth · Inflation · Inflation trend |
| Health | Life expectancy · Life expectancy trend |

![Search list of indicators](docs/screenshots/search.jpg)

**Read the legend.** On a trend, green means the indicator is improving and red means it is getting worse. On a level, the colour runs from light to dark. Expand the legend to see how many countries fall in each band, where the world average sits, and where the figures come from.

![Legend expanded, with the number of countries in each band](docs/screenshots/legend.jpg)

**Open a country.** Click any country for its figure in one sentence, its rank among the countries that can be compared, its history since 2000 against the world, its neighbours, and its other indicators. Unemployment also has a quarterly chart for the countries that publish one.

![Brazil selected: headline figure, history, neighbours and other indicators](docs/screenshots/country.jpg)

**See what is measured and what is estimated.** A solid colour is a figure from a national survey. A hatched colour is an estimate from the International Labour Organization's model, and estimates are never ranked. Grey hatching means no data.

**Use it in your language.** English, Brazilian Portuguese and Spanish, including the country names on the map. The app opens in your browser's language and remembers your choice.

![GDP per capita, in Portuguese](docs/screenshots/gdp-per-capita-pt.jpg)

## Where the figures come from

| Data | Source |
| --- | --- |
| Unemployment, yearly from 2000 | [ILOSTAT](https://ilostat.ilo.org/), International Labour Organization, modelled estimates |
| Unemployment, quarterly from 2015 | ILOSTAT, national figures, not seasonally adjusted |
| GDP per capita, inflation, life expectancy, population | [World Bank, World Development Indicators](https://data.worldbank.org/), CC BY 4.0 |
| Country shapes and names | [Natural Earth](https://www.naturalearthdata.com/), public domain |

The figures are a snapshot stored with the app, last refreshed in November 2026. The app does not call any data provider while you use it.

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
