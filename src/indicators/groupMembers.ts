import type { ListedId } from './places';

export const LISTED_MEMBERS: Readonly<Record<ListedId, readonly string[]>> = {
  g7: ['CAN', 'FRA', 'DEU', 'ITA', 'JPN', 'GBR', 'USA'],
  g20: [
    'ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'FRA', 'DEU', 'IND', 'IDN', 'ITA',
    'JPN', 'MEX', 'RUS', 'SAU', 'ZAF', 'KOR', 'TUR', 'GBR', 'USA',
  ],
  eu: [
    'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN',
    'FRA', 'DEU', 'GRC', 'HUN', 'IRL', 'ITA', 'LVA', 'LTU', 'LUX',
    'MLT', 'NLD', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE',
  ],
  brics: ['BRA', 'RUS', 'IND', 'CHN', 'ZAF', 'EGY', 'ETH', 'IRN', 'ARE', 'IDN'],
  greatpowers: ['USA', 'CHN', 'RUS', 'GBR', 'FRA', 'DEU', 'JPN'],
  middlepowers: [
    'ARG', 'AUS', 'BRA', 'CAN', 'IND', 'IDN', 'ITA',
    'KOR', 'MEX', 'SAU', 'ZAF', 'TUR', 'ESP',
  ],
  emergingpowers: ['ARG', 'BRA', 'CHN', 'IND', 'IDN', 'MEX', 'RUS', 'SAU', 'ZAF', 'TUR'],
};
