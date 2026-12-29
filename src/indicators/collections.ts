import type { CollectionId, Indicator, IndicatorCategory, IndicatorId, SectionId } from './types';

export interface Collection {
  id: CollectionId;
  indicatorIds: readonly IndicatorId[];
}

export interface Section {
  id: SectionId;
  indicatorIds: readonly IndicatorId[];
}

export const COLLECTIONS: readonly Collection[] = [
  {
    id: 'ageing',
    indicatorIds: [
      'median-age',
      'aged-65-and-over',
      'old-age-dependency',
      'working-age-population',
      'fertility',
      'life-expectancy',
      'older-people-with-pension',
      'pension-spending',
    ],
  },
  {
    id: 'cost-of-living',
    indicatorIds: [
      'inflation',
      'big-mac-price',
      'gdp-per-capita-ppp',
      'real-house-prices',
      'house-prices-to-income',
      'household-consumption',
      'poverty',
      'out-of-pocket-health-spending',
    ],
  },
  {
    id: 'climate-and-energy',
    indicatorIds: [
      'co2-per-person',
      'co2-emissions',
      'greenhouse-gases-per-person',
      'temperature',
      'temperature-against-average',
      'electric-car-sales',
      'coal-production',
      'oil-production',
      'gas-production',
      'electricity-per-person',
      'forest-area',
    ],
  },
  {
    id: 'digital-life',
    indicatorIds: [
      'internet-users',
      'mobile-subscriptions',
      'broadband-subscriptions',
      'secure-servers',
      'ict-service-exports',
      'high-tech-exports',
    ],
  },
  {
    id: 'work',
    indicatorIds: [
      'unemployment',
      'unemployment-quarterly',
      'youth-unemployment',
      'women-in-labour-force',
      'working-age-population',
      'public-employees',
      'jobs-exposed-to-ai',
    ],
  },
  {
    id: 'ai-and-society',
    indicatorIds: [
      'jobs-exposed-to-ai',
      'youth-unemployment',
      'unemployment',
      'gdp-per-capita-growth',
      'internet-users',
      'electricity-per-person',
      'women-in-labour-force',
    ],
  },
];

export const MAIN_INDICATOR_IDS: readonly IndicatorId[] = [
  'unemployment',
  'gdp',
  'gdp-per-capita',
  'gdp-growth',
  'inflation',
  'life-expectancy',
  'child-mortality',
  'poverty',
  'inequality',
  'homicide-rate',
  'population',
  'fertility',
  'co2-per-person',
  'internet-users',
];

export function isMainIndicator({ id }: Indicator): boolean {
  return MAIN_INDICATOR_IDS.includes(id);
}

export const MAX_WITHOUT_SECTIONS = 10;

export const SECTIONS: Partial<Record<IndicatorCategory, readonly Section[]>> = {
  economy: [
    {
      id: 'size-and-growth',
      indicatorIds: [
        'gdp',
        'gdp-growth',
        'gdp-per-capita',
        'gdp-per-capita-ppp',
        'gdp-per-capita-growth',
      ],
    },
    {
      id: 'prices-and-spending',
      indicatorIds: [
        'inflation',
        'big-mac-price',
        'big-macs-per-gdp-per-person',
        'real-house-prices',
        'house-prices-to-income',
        'household-consumption',
      ],
    },
    {
      id: 'saving-and-investment',
      indicatorIds: [
        'investment',
        'savings',
        'government-consumption',
        'pension-spending',
        'central-government-debt',
        'central-government-debt-to-gdp',
      ],
    },
    {
      id: 'sectors',
      indicatorIds: ['agriculture-share', 'manufacturing-share', 'services-share', 'air-passengers'],
    },
  ],
  health: [
    {
      id: 'life-and-deaths',
      indicatorIds: [
        'life-expectancy',
        'infant-mortality',
        'child-mortality',
        'maternal-mortality',
        'cancer-death-rate',
        'suicide-rate',
      ],
    },
    { id: 'illness', indicatorIds: ['tuberculosis', 'measles-immunisation'] },
    {
      id: 'food-and-alcohol',
      indicatorIds: ['undernourishment', 'overweight', 'alcohol-consumption'],
    },
    {
      id: 'care',
      indicatorIds: [
        'health-spending',
        'government-health-spending',
        'out-of-pocket-health-spending',
        'health-coverage',
        'drinking-water',
        'sanitation',
      ],
    },
  ],
  population: [
    {
      id: 'people-and-places',
      indicatorIds: ['population', 'population-growth', 'population-density', 'urban-population'],
    },
    {
      id: 'births-and-migration',
      indicatorIds: [
        'fertility',
        'adolescent-fertility',
        'birth-rate',
        'death-rate',
        'net-migration',
        'immigrants',
      ],
    },
    {
      id: 'ages',
      indicatorIds: [
        'median-age',
        'aged-0-to-14',
        'working-age-population',
        'aged-65-and-over',
        'old-age-dependency',
      ],
    },
  ],
};
