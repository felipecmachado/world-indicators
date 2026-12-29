import type { Continent } from '../../data/types';
import { isProductId } from '../../indicators/lens';
import type {
  BalanceId,
  CollectionId,
  IndicatorCategory,
  IndicatorId,
  KindMark,
  SectionId,
  SeriesSource,
  OutputId,
  OutputKind,
  OutputStyle,
  ProductId,
  TotalId,
  ValueStyle,
} from '../../indicators/types';
import { EXPLANATIONS_EN } from '../explanations/en';
import { BAR_EN } from '../bar/en';
import { createHeadlineEn } from '../headlines/en';
import type { Language } from '../languages';
import { lowerFirst } from '../lowerFirst';
import { countYearsEn, PLACES_EN } from '../places/en';
import { PEERS_EN } from '../peers/en';
import { REPORT_EN } from '../report/en';
import { STATUSES_EN } from '../statuses/en';
import type {
  AmountScale,
  BalancePhrase,
  BandMovePhrase,
  BetterSide,
  ChangeEndPhrase,
  ChangePhrase,
  ChartPhrase,
  Direction,
  EstimatedChangePhrase,
  EstimatedLevelPhrase,
  EstimatedSteadyPhrase,
  ExplanationPartWords,
  FlooredChangePhrase,
  FlooredLevelPhrase,
  GrowthPhrase,
  HeadlineGrammar,
  HiddenChangePhrase,
  IndicatorWords,
  LatestMapPhrase,
  LevelPhrase,
  NoOutputPhrase,
  OutputLevelPhrase,
  OutputStateWord,
  OutputTurn,
  OutputTurnPhrase,
  PlaceBefore,
  PlaceMovePhrase,
  RankEnd,
  PeerRankPhrase,
  RankPhrase,
  SharePhrase,
  SteadyPhrase,
  TwoSidesPhrase,
  UnitWords,
} from '../phrases';

interface RankedWords {
  superlative: string;
  lesser: string;
}

interface MoveWords extends RankedWords {
  verb: string;
  participle: string;
}

interface BalanceSide extends RankedWords {
  verb: string;
  measure: string;
}

interface BalanceWords {
  subject: string;
  evenly: string;
  sides: Record<Direction, BalanceSide>;
}

interface Grammar {
  subject: string;
  moves: Record<Direction, MoveWords>;
}

interface OutputWords {
  product: string;
  measure: string;
}

const RISE_AND_FALL: Record<Direction, MoveWords> = {
  rise: { verb: 'rose', participle: 'risen', superlative: 'largest rise', lesser: 'a smaller rise' },
  fall: { verb: 'fell', participle: 'fallen', superlative: 'largest fall', lesser: 'a smaller fall' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: {
    verb: 'grew',
    participle: 'grown',
    superlative: 'fastest growth',
    lesser: 'slower growth',
  },
  fall: {
    verb: 'shrank',
    participle: 'shrunk',
    superlative: 'sharpest contraction',
    lesser: 'a milder contraction',
  },
};
const POPULATION_MOVES: Record<Direction, MoveWords> = {
  rise: GROWTH.rise,
  fall: { ...GROWTH.fall, superlative: 'fastest decline', lesser: 'a slower decline' },
};
const UNEMPLOYMENT: Grammar = { subject: 'Unemployment', moves: RISE_AND_FALL };
const GDP_PER_CAPITA: Grammar = { subject: 'GDP per capita', moves: GROWTH };
const INFLATION: Grammar = { subject: 'Inflation', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = { subject: 'Life expectancy', moves: RISE_AND_FALL };
const GDP: Grammar = { subject: 'GDP', moves: GROWTH };
const POVERTY: Grammar = { subject: 'The poverty rate', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { subject: 'The Gini index', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = { subject: 'The homicide rate', moves: RISE_AND_FALL };
const OLDER_PEOPLE_WITH_PENSION: Grammar = {
  subject: 'The share of older people with a pension',
  moves: RISE_AND_FALL,
};
const POPULATION: Grammar = { subject: 'The population', moves: POPULATION_MOVES };
const FERTILITY: Grammar = { subject: 'The fertility rate', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { subject: 'The median age', moves: RISE_AND_FALL };
const YOUTH_UNEMPLOYMENT: Grammar = { subject: 'Youth unemployment', moves: RISE_AND_FALL };
const WOMEN_IN_LABOUR_FORCE: Grammar = {
  subject: "Women's participation in the labour force",
  moves: RISE_AND_FALL,
};
const INFANT_MORTALITY: Grammar = { subject: 'The infant mortality rate', moves: RISE_AND_FALL };
const HEALTH_SPENDING: Grammar = {
  subject: 'Health spending as a share of GDP',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_PARLIAMENT: Grammar = {
  subject: "Women's share of seats in parliament",
  moves: RISE_AND_FALL,
};
const AGED_65: Grammar = { subject: 'The share of people aged 65 and over', moves: RISE_AND_FALL };
const CO2: Grammar = { subject: 'The amount of CO2 emitted per person', moves: RISE_AND_FALL };
const OIL: Grammar = { subject: 'Oil production', moves: RISE_AND_FALL };
const GAS: Grammar = { subject: 'Natural gas production', moves: RISE_AND_FALL };
const COAL: Grammar = { subject: 'Coal production', moves: RISE_AND_FALL };
const ELECTRICITY: Grammar = {
  subject: 'Electricity generation per person',
  moves: RISE_AND_FALL,
};
const WHEAT: Grammar = { subject: 'Wheat production', moves: RISE_AND_FALL };
const RICE: Grammar = { subject: 'Rice production', moves: RISE_AND_FALL };
const SOYBEAN: Grammar = { subject: 'Soybean production', moves: RISE_AND_FALL };
const COFFEE: Grammar = { subject: 'Green coffee bean production', moves: RISE_AND_FALL };
const BEEF: Grammar = { subject: 'Beef and buffalo meat production', moves: RISE_AND_FALL };
const INTERNET_USERS: Grammar = { subject: 'The share of internet users', moves: RISE_AND_FALL };
const PUBLIC_EMPLOYEES: Grammar = {
  subject: 'The share of public employees',
  moves: RISE_AND_FALL,
};
const JOBS_EXPOSED_TO_AI: Grammar = {
  subject: 'The share of jobs exposed to generative AI',
  moves: RISE_AND_FALL,
};
const GDP_TOTAL: Grammar = { subject: 'GDP', moves: RISE_AND_FALL };
const GDP_PER_CAPITA_PPP: Grammar = {
  subject: 'GDP per capita at purchasing power parity',
  moves: RISE_AND_FALL,
};
const BIG_MAC_PRICE: Grammar = { subject: 'The price of a Big Mac', moves: RISE_AND_FALL };
const BIG_MACS_PER_GDP: Grammar = {
  subject: 'GDP per person, measured in Big Macs,',
  moves: RISE_AND_FALL,
};
const REAL_HOUSE_PRICES: Grammar = { subject: 'The real price of homes', moves: RISE_AND_FALL };
const HOUSE_PRICES_TO_INCOME: Grammar = {
  subject: 'The price of homes against incomes',
  moves: RISE_AND_FALL,
};
const HOUSEHOLD_CONSUMPTION: Grammar = {
  subject: 'Household consumption per person',
  moves: RISE_AND_FALL,
};
const INVESTMENT: Grammar = { subject: 'Investment as a share of GDP', moves: RISE_AND_FALL };
const SAVINGS: Grammar = { subject: 'Gross saving as a share of GDP', moves: RISE_AND_FALL };
const GOVERNMENT_CONSUMPTION: Grammar = {
  subject: 'Government consumption as a share of GDP',
  moves: RISE_AND_FALL,
};
const PENSION_SPENDING: Grammar = {
  subject: 'Public spending on old-age pensions as a share of GDP',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT: Grammar = {
  subject: 'Central government debt in US dollars',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT_TO_GDP: Grammar = {
  subject: 'Central government debt as a share of GDP',
  moves: RISE_AND_FALL,
};
const AGRICULTURE_SHARE: Grammar = {
  subject: 'The share of agriculture in GDP',
  moves: RISE_AND_FALL,
};
const MANUFACTURING_SHARE: Grammar = {
  subject: 'The share of manufacturing in GDP',
  moves: RISE_AND_FALL,
};
const SERVICES_SHARE: Grammar = { subject: 'The share of services in GDP', moves: RISE_AND_FALL };
const AIR_PASSENGERS: Grammar = {
  subject: "Traffic on the country's airlines",
  moves: RISE_AND_FALL,
};
const TRADE: Grammar = { subject: 'Trade as a share of GDP', moves: RISE_AND_FALL };
const EXPORTS: Grammar = {
  subject: 'The value of exports as a share of GDP',
  moves: RISE_AND_FALL,
};
const FOREIGN_INVESTMENT: Grammar = {
  subject: 'Net foreign direct investment as a share of GDP',
  moves: RISE_AND_FALL,
};
const CURRENT_ACCOUNT: Grammar = {
  subject: 'The current account balance as a share of GDP',
  moves: RISE_AND_FALL,
};
const REMITTANCES: Grammar = {
  subject: 'The value of remittances received as a share of GDP',
  moves: RISE_AND_FALL,
};
const HIGH_TECH_EXPORTS: Grammar = {
  subject: 'The share of high technology in manufactured exports',
  moves: RISE_AND_FALL,
};
const ICT_SERVICE_EXPORTS: Grammar = {
  subject: 'The share of ICT in service exports',
  moves: RISE_AND_FALL,
};
const PRIVATE_CREDIT: Grammar = {
  subject: 'Domestic credit to the private sector as a share of GDP',
  moves: RISE_AND_FALL,
};
const MARKET_CAPITALISATION: Grammar = {
  subject: 'The market value of listed companies as a share of GDP',
  moves: RISE_AND_FALL,
};
const BANK_BRANCHES: Grammar = { subject: 'The number of bank branches', moves: RISE_AND_FALL };
const ATMS: Grammar = { subject: 'The number of ATMs', moves: RISE_AND_FALL };
const CHILD_MORTALITY: Grammar = {
  subject: 'The under-five mortality rate',
  moves: RISE_AND_FALL,
};
const MATERNAL_MORTALITY: Grammar = {
  subject: 'The maternal mortality ratio',
  moves: RISE_AND_FALL,
};
const MEASLES_IMMUNISATION: Grammar = {
  subject: 'Measles immunisation coverage',
  moves: RISE_AND_FALL,
};
const TUBERCULOSIS: Grammar = { subject: 'The incidence of tuberculosis', moves: RISE_AND_FALL };
const UNDERNOURISHMENT: Grammar = { subject: 'Undernourishment', moves: RISE_AND_FALL };
const OVERWEIGHT: Grammar = { subject: 'The share of overweight adults', moves: RISE_AND_FALL };
const GOVERNMENT_HEALTH_SPENDING: Grammar = {
  subject: 'Government spending as a share of health spending',
  moves: RISE_AND_FALL,
};
const OUT_OF_POCKET_HEALTH_SPENDING: Grammar = {
  subject: 'Out-of-pocket spending as a share of health spending',
  moves: RISE_AND_FALL,
};
const HEALTH_COVERAGE: Grammar = {
  subject: 'The share of people with government or compulsory health cover',
  moves: RISE_AND_FALL,
};
const DRINKING_WATER: Grammar = {
  subject: 'The share of people with basic drinking water',
  moves: RISE_AND_FALL,
};
const SANITATION: Grammar = {
  subject: 'The share of people with basic sanitation',
  moves: RISE_AND_FALL,
};
const CANCER_DEATH_RATE: Grammar = { subject: 'The cancer death rate', moves: RISE_AND_FALL };
const SUICIDE_RATE: Grammar = { subject: 'The suicide rate', moves: RISE_AND_FALL };
const ALCOHOL_CONSUMPTION: Grammar = {
  subject: 'Alcohol consumption per person',
  moves: RISE_AND_FALL,
};
const POPULATION_DENSITY: Grammar = { subject: 'Population density', moves: RISE_AND_FALL };
const URBAN_POPULATION: Grammar = {
  subject: 'The share of people in urban areas',
  moves: RISE_AND_FALL,
};
const ADOLESCENT_FERTILITY: Grammar = {
  subject: 'The adolescent fertility rate',
  moves: RISE_AND_FALL,
};
const BIRTH_RATE: Grammar = { subject: 'The birth rate', moves: RISE_AND_FALL };
const DEATH_RATE: Grammar = { subject: 'The death rate', moves: RISE_AND_FALL };
const NET_MIGRATION: Grammar = { subject: 'Net migration', moves: RISE_AND_FALL };
const IMMIGRANTS: Grammar = {
  subject: 'The share of immigrants in the population',
  moves: RISE_AND_FALL,
};
const AGED_0_TO_14: Grammar = {
  subject: 'The share of people aged 0 to 14',
  moves: RISE_AND_FALL,
};
const ELECTRICITY_ACCESS: Grammar = {
  subject: 'The share of people with access to electricity',
  moves: RISE_AND_FALL,
};
const CO2_EMISSIONS: Grammar = { subject: 'The amount of CO2 emitted', moves: RISE_AND_FALL };
const GREENHOUSE_GASES: Grammar = {
  subject: 'The amount of greenhouse gases emitted per person, in CO2 equivalent,',
  moves: RISE_AND_FALL,
};
const TEMPERATURE: Grammar = { subject: 'The average temperature', moves: RISE_AND_FALL };
const TEMPERATURE_AGAINST_AVERAGE: Grammar = {
  subject: 'The gap to the 1991–2020 average temperature',
  moves: RISE_AND_FALL,
};
const AIR_POLLUTION: Grammar = {
  subject: 'Exposure to PM2.5 air pollution',
  moves: RISE_AND_FALL,
};
const ELECTRIC_CAR_SALES: Grammar = {
  subject: 'The share of electric and plug-in hybrid cars in new car sales',
  moves: RISE_AND_FALL,
};
const FRESHWATER_WITHDRAWALS: Grammar = {
  subject: "Freshwater withdrawal as a share of the country's own renewable water",
  moves: RISE_AND_FALL,
};
const FOREST_AREA: Grammar = {
  subject: 'The share of land covered by forest',
  moves: RISE_AND_FALL,
};
const PROTECTED_AREAS: Grammar = {
  subject: 'The share of land and sea under protection',
  moves: RISE_AND_FALL,
};
const AGRICULTURAL_LAND: Grammar = {
  subject: 'The share of land used for farming',
  moves: RISE_AND_FALL,
};
const ARABLE_LAND: Grammar = { subject: 'The share of arable land', moves: RISE_AND_FALL };
const CEREAL_YIELD: Grammar = { subject: 'Cereal yield', moves: RISE_AND_FALL };
const MOBILE_SUBSCRIPTIONS: Grammar = {
  subject: 'The number of mobile phone subscriptions',
  moves: RISE_AND_FALL,
};
const BROADBAND_SUBSCRIPTIONS: Grammar = {
  subject: 'The number of fixed broadband subscriptions',
  moves: RISE_AND_FALL,
};
const SECURE_SERVERS: Grammar = {
  subject: 'The number of secure internet servers',
  moves: RISE_AND_FALL,
};
const SAME_SEX_MARRIAGE: Grammar = {
  subject: 'The share of people who live where same-sex marriage is legal',
  moves: RISE_AND_FALL,
};
const CANNABIS: Grammar = {
  subject: 'The share of people who live where cannabis for adult use is legal',
  moves: RISE_AND_FALL,
};
const MEDICAL_CANNABIS: Grammar = {
  subject: 'The share of people who live where cannabis is legal by prescription',
  moves: RISE_AND_FALL,
};
const SCIENTIFIC_ARTICLES: Grammar = {
  subject: 'The output of scientific articles',
  moves: RISE_AND_FALL,
};
const WORKING_AGE_POPULATION: Grammar = {
  subject: 'The share of people aged 15 to 64',
  moves: RISE_AND_FALL,
};
const OLD_AGE_DEPENDENCY: Grammar = {
  subject: 'The old-age dependency ratio',
  moves: RISE_AND_FALL,
};

const GRAMMAR: Record<IndicatorId, Grammar> = {
  unemployment: UNEMPLOYMENT,
  'unemployment-quarterly': UNEMPLOYMENT,
  'youth-unemployment': YOUTH_UNEMPLOYMENT,
  'women-in-labour-force': WOMEN_IN_LABOUR_FORCE,
  'public-employees': PUBLIC_EMPLOYEES,
  'jobs-exposed-to-ai': JOBS_EXPOSED_TO_AI,
  gdp: GDP_TOTAL,
  'gdp-per-capita': GDP_PER_CAPITA,
  'gdp-per-capita-ppp': GDP_PER_CAPITA_PPP,
  'gdp-per-capita-growth': GDP_PER_CAPITA,
  'gdp-growth': GDP,
  inflation: INFLATION,
  'big-mac-price': BIG_MAC_PRICE,
  'big-macs-per-gdp-per-person': BIG_MACS_PER_GDP,
  'real-house-prices': REAL_HOUSE_PRICES,
  'house-prices-to-income': HOUSE_PRICES_TO_INCOME,
  'household-consumption': HOUSEHOLD_CONSUMPTION,
  investment: INVESTMENT,
  savings: SAVINGS,
  'government-consumption': GOVERNMENT_CONSUMPTION,
  'pension-spending': PENSION_SPENDING,
  'central-government-debt': CENTRAL_GOVERNMENT_DEBT,
  'central-government-debt-to-gdp': CENTRAL_GOVERNMENT_DEBT_TO_GDP,
  'agriculture-share': AGRICULTURE_SHARE,
  'manufacturing-share': MANUFACTURING_SHARE,
  'services-share': SERVICES_SHARE,
  'air-passengers': AIR_PASSENGERS,
  trade: TRADE,
  exports: EXPORTS,
  'foreign-investment': FOREIGN_INVESTMENT,
  'current-account': CURRENT_ACCOUNT,
  remittances: REMITTANCES,
  'high-tech-exports': HIGH_TECH_EXPORTS,
  'ict-service-exports': ICT_SERVICE_EXPORTS,
  'private-credit': PRIVATE_CREDIT,
  'market-capitalisation': MARKET_CAPITALISATION,
  'bank-branches': BANK_BRANCHES,
  atms: ATMS,
  'life-expectancy': LIFE_EXPECTANCY,
  'infant-mortality': INFANT_MORTALITY,
  'child-mortality': CHILD_MORTALITY,
  'maternal-mortality': MATERNAL_MORTALITY,
  'measles-immunisation': MEASLES_IMMUNISATION,
  tuberculosis: TUBERCULOSIS,
  undernourishment: UNDERNOURISHMENT,
  overweight: OVERWEIGHT,
  'health-spending': HEALTH_SPENDING,
  'government-health-spending': GOVERNMENT_HEALTH_SPENDING,
  'out-of-pocket-health-spending': OUT_OF_POCKET_HEALTH_SPENDING,
  'health-coverage': HEALTH_COVERAGE,
  'drinking-water': DRINKING_WATER,
  sanitation: SANITATION,
  'cancer-death-rate': CANCER_DEATH_RATE,
  'suicide-rate': SUICIDE_RATE,
  'alcohol-consumption': ALCOHOL_CONSUMPTION,
  poverty: POVERTY,
  inequality: INEQUALITY,
  'homicide-rate': HOMICIDE_RATE,
  'women-in-parliament': WOMEN_IN_PARLIAMENT,
  'older-people-with-pension': OLDER_PEOPLE_WITH_PENSION,
  population: POPULATION,
  'population-growth': POPULATION,
  'population-density': POPULATION_DENSITY,
  'urban-population': URBAN_POPULATION,
  fertility: FERTILITY,
  'adolescent-fertility': ADOLESCENT_FERTILITY,
  'birth-rate': BIRTH_RATE,
  'death-rate': DEATH_RATE,
  'net-migration': NET_MIGRATION,
  immigrants: IMMIGRANTS,
  'median-age': MEDIAN_AGE,
  'aged-0-to-14': AGED_0_TO_14,
  'working-age-population': WORKING_AGE_POPULATION,
  'aged-65-and-over': AGED_65,
  'old-age-dependency': OLD_AGE_DEPENDENCY,
  'co2-emissions': CO2_EMISSIONS,
  'co2-per-person': CO2,
  'greenhouse-gases-per-person': GREENHOUSE_GASES,
  temperature: TEMPERATURE,
  'temperature-against-average': TEMPERATURE_AGAINST_AVERAGE,
  'air-pollution': AIR_POLLUTION,
  'electric-car-sales': ELECTRIC_CAR_SALES,
  'freshwater-withdrawals': FRESHWATER_WITHDRAWALS,
  'forest-area': FOREST_AREA,
  'protected-areas': PROTECTED_AREAS,
  'oil-production': OIL,
  'gas-production': GAS,
  'coal-production': COAL,
  'electricity-per-person': ELECTRICITY,
  'electricity-access': ELECTRICITY_ACCESS,
  'wheat-production': WHEAT,
  'rice-production': RICE,
  'soybean-production': SOYBEAN,
  'coffee-production': COFFEE,
  'beef-production': BEEF,
  'agricultural-land': AGRICULTURAL_LAND,
  'arable-land': ARABLE_LAND,
  'cereal-yield': CEREAL_YIELD,
  'internet-users': INTERNET_USERS,
  'mobile-subscriptions': MOBILE_SUBSCRIPTIONS,
  'broadband-subscriptions': BROADBAND_SUBSCRIPTIONS,
  'secure-servers': SECURE_SERVERS,
  'scientific-articles': SCIENTIFIC_ARTICLES,
  'same-sex-marriage': SAME_SEX_MARRIAGE,
  cannabis: CANNABIS,
  'medical-cannabis': MEDICAL_CANNABIS,
};
const CHANGE_GRAMMAR: Record<IndicatorId, Grammar> = {
  ...GRAMMAR,
  'gdp-per-capita': { subject: 'GDP per capita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': { subject: 'GDP per capita growth', moves: RISE_AND_FALL },
  'gdp-growth': { subject: 'GDP growth', moves: RISE_AND_FALL },
  'population-growth': { subject: 'Population growth', moves: RISE_AND_FALL },
};

const PLACE_SUBJECTS: Partial<Record<IndicatorId, string>> = {
  'air-passengers': 'air passenger traffic',
  'freshwater-withdrawals': "freshwater withdrawal as a share of each country's renewable water",
};

const OUTPUT_WORDS: Record<ProductId, OutputWords> = {
  'oil-production': { product: 'oil', measure: 'barrels of oil a day' },
  'gas-production': { product: 'natural gas', measure: 'm³ of natural gas' },
  'coal-production': { product: 'coal', measure: 'tonnes of coal' },
  'wheat-production': { product: 'wheat', measure: 'tonnes of wheat' },
  'rice-production': { product: 'rice', measure: 'tonnes of rice' },
  'soybean-production': { product: 'soybeans', measure: 'tonnes of soybeans' },
  'coffee-production': { product: 'coffee', measure: 'tonnes of green coffee beans' },
  'beef-production': {
    product: 'beef or buffalo meat',
    measure: 'tonnes of beef and buffalo meat',
  },
};
const BALANCE_WORDS: Record<BalanceId, BalanceWords> = {
  'current-account': {
    subject: 'The current account',
    evenly: 'The current account was in balance',
    sides: {
      rise: {
        verb: 'had a surplus of',
        measure: 'of GDP',
        superlative: 'largest surplus',
        lesser: 'a smaller surplus',
      },
      fall: {
        verb: 'had a deficit of',
        measure: 'of GDP',
        superlative: 'largest deficit',
        lesser: 'a smaller deficit',
      },
    },
  },
  'net-migration': {
    subject: 'Migration',
    evenly: 'Arrivals and departures were about even',
    sides: {
      rise: {
        verb: 'added',
        measure: 'people per 1,000',
        superlative: 'largest net gain',
        lesser: 'a smaller net gain',
      },
      fall: {
        verb: 'took away',
        measure: 'people per 1,000',
        superlative: 'largest net loss',
        lesser: 'a smaller net loss',
      },
    },
  },
  'temperature-against-average': {
    subject: 'The temperature',
    evenly: 'The temperature was about the same as the 1991–2020 average',
    sides: {
      rise: {
        verb: 'was',
        measure: 'above the 1991–2020 average',
        superlative: 'largest gap above the average',
        lesser: 'a smaller gap',
      },
      fall: {
        verb: 'was',
        measure: 'below the 1991–2020 average',
        superlative: 'largest gap below the average',
        lesser: 'a smaller gap',
      },
    },
  },
};
const WORLD_TOTALS: Record<TotalId, string> = {
  gdp: 'world GDP',
  'air-passengers': 'the world total',
  population: 'the world population',
  'co2-emissions': 'world emissions',
  'scientific-articles': 'the world total',
};
const TAKES_ARTICLE =
  /^(United|Isle|Dominican|Central African|Democratic|Republic|French Southern|Netherlands|Philippines|Bahamas|Gambia|Maldives|Comoros)\b| (Islands|Territory|States)$/;

const ORDINAL_RULES = new Intl.PluralRules('en-US', { type: 'ordinal' });
const ORDINAL_SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'st',
  two: 'nd',
  few: 'rd',
};
const PEOPLE_SCALES: readonly AmountScale[] = [
  { from: 1e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' billion' },
  { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
  { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
];
const VALUE_UNITS: Record<ValueStyle, string> = {
  percent: '',
  'percent-change': '',
  years: '',
  degrees: '',
  money: '',
  'international-dollars': '',
  price: '',
  index: '',
  'index-2010': '(2010 = 100)',
  'index-2015': '(2015 = 100)',
  'per-100k': 'per 100,000 people',
  'per-100k-adults': 'per 100,000 adults',
  'per-1000-births': 'per 1,000 live births',
  'per-100k-births': 'per 100,000 live births',
  'per-1000': 'per 1,000 people',
  'per-1000-women': 'per 1,000 women',
  'per-100': 'per 100 people',
  'per-100-working-age': 'per 100 people aged 15 to 64',
  'per-million': 'per million people',
  'per-km2': 'people per km²',
  litres: 'litres',
  births: 'births per woman',
  tonnes: 'tonnes',
  micrograms: 'µg/m³',
  'kg-per-hectare': 'kg per hectare',
  kwh: 'kWh',
  burgers: 'burgers',
  'dollar-amount': '',
  'barrels-a-day': 'barrels a day',
  'cubic-metres': 'm³',
  'coal-tonnes': 'tonnes',
  'farm-tonnes': 'tonnes',
  'us-dollars': '',
  passengers: 'passengers',
  people: 'people',
  'co2-tonnes': 'tonnes',
  articles: 'articles',
};
const CHANGE_UNITS: Record<ValueStyle, string> = {
  ...VALUE_UNITS,
  percent: 'points',
  years: 'years',
  degrees: '°C',
  index: 'points',
  'index-2010': 'points',
  'index-2015': 'points',
};
const ONE_UNIT: Partial<Record<ValueStyle, string>> = {
  percent: 'point',
  years: 'year',
  index: 'point',
  'index-2010': 'point',
  'index-2015': 'point',
  litres: 'litre',
  tonnes: 'tonne',
};
const LIST = new Intl.ListFormat('en-US');

function formatOrdinal(value: number): string {
  return `${value}${ORDINAL_SUFFIXES[ORDINAL_RULES.select(value)] ?? 'th'}`;
}

function describeRivals(rank: RankPhrase): string {
  const { total, isSurveyOnly, isWithoutEstimates, isProducersOnly, isEuroAreaOnce } = rank;
  if (isProducersOnly) return `${total} producing countries`;
  if (isEuroAreaOnce) return `${total} countries, counting the euro area as one`;
  if (isWithoutEstimates) return `${total} countries, leaving out estimates`;
  return isSurveyOnly ? `${total} countries with survey figures` : `${total} countries`;
}

function placeRank({ position, tiedWith }: RankPhrase, superlative: string): string {
  const joint = tiedWith > 0 ? 'joint ' : '';
  const ordinal = position === 1 ? '' : `${formatOrdinal(position)} `;
  return `the ${joint}${ordinal}${superlative}`;
}

function describeRank(rank: RankPhrase, superlative: string): string {
  return `${placeRank(rank, superlative)} among ${describeRivals(rank)}`;
}

function describeMoveRank(rank: RankPhrase, { superlative, lesser }: RankedWords): string {
  return rank.isBehindMost
    ? `${lesser} than in ${rank.position - 1} of ${describeRivals(rank)}`
    : describeRank(rank, superlative);
}

function describePeerSuperlative({ indicatorId, kind, end, direction }: PeerRankPhrase): string {
  if (kind === 'level') return end;
  if (kind === 'amount') return 'largest';
  const { moves } = (kind === 'change' ? CHANGE_GRAMMAR : GRAMMAR)[indicatorId];
  return moves[direction].superlative;
}

function describePeerPlace(phrase: PeerRankPhrase): string {
  const { indicatorId, direction, position, tiedWith, total, compared, isOnly } = phrase;
  const scope =
    total === compared
      ? `the ${total} countries compared below`
      : `${total} of the ${compared} countries compared below`;
  if (isOnly) {
    return `The only one where it ${CHANGE_GRAMMAR[indicatorId].moves[direction].verb} among ${scope}.`;
  }
  const joint = tiedWith > 0 ? 'joint ' : '';
  const ordinal = position === 1 ? '' : `${formatOrdinal(position)} `;
  return `The ${joint}${ordinal}${describePeerSuperlative(phrase)} among ${scope}.`;
}

function describeShare({ value, isBelow }: SharePhrase, id: OutputId): string {
  const world = isProductId(id) ? 'world output' : WORLD_TOTALS[id];
  return `${isBelow ? 'less than ' : ''}${value} of ${world}`;
}

function openWithCountry(country: string): string {
  return TAKES_ARTICLE.test(country) ? `The ${country}` : country;
}

function describeEnd({ value, period }: ChangeEndPhrase): string {
  return period === null ? value : `${value} in ${period}`;
}

function describeMarkedYears(estimatedPeriods: readonly string[]): string {
  return estimatedPeriods.length > 1
    ? 'The source marks both figures as estimates or provisional.'
    : `The source marks the figure for ${estimatedPeriods[0]} as an estimate or provisional.`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  return estimatedPeriods.length > 1
    ? 'ILO estimate: there is no national survey figure for these years.'
    : `ILO estimate: there is no national survey figure for ${estimatedPeriods[0]}.`;
}

function getPlaceSubject(indicatorId: IndicatorId): string {
  return PLACE_SUBJECTS[indicatorId] ?? lowerFirst(CHANGE_GRAMMAR[indicatorId].subject);
}

function openSentence(indicatorId: IndicatorId, { subject }: Grammar): string {
  const placeSubject = PLACE_SUBJECTS[indicatorId];
  return placeSubject === undefined
    ? subject
    : `${placeSubject.charAt(0).toUpperCase()}${placeSubject.slice(1)}`;
}

const HEADLINE_GRAMMAR: HeadlineGrammar = {
  openChange: (indicatorId) => openSentence(indicatorId, CHANGE_GRAMMAR[indicatorId]),
  openLevel: (indicatorId) => openSentence(indicatorId, GRAMMAR[indicatorId]),
  getMoveVerb: (indicatorId, direction) => CHANGE_GRAMMAR[indicatorId].moves[direction].verb,
  getGrowthVerb: (indicatorId, direction) => GRAMMAR[indicatorId].moves[direction].verb,
};

function describeBefore({ kind, direction, size, years }: PlaceBefore): string {
  const span = `in the ${years === 1 ? 'year' : countYearsEn(years)} before`;
  switch (kind) {
    case 'steady':
      return `after holding steady ${span}`;
    case 'turned':
      return `after a ${direction} of ${size} ${span}`;
    case 'similar':
      return `about as fast as ${span} (${size})`;
    default:
      return `${kind} than ${span} (${size})`;
  }
}

const CHANGE_COLORS: Record<BetterSide, string> = {
  up: 'green is a rise and red is a fall',
  down: 'green is a fall and red is a rise',
  neither: 'ochre is a rise and blue is a fall',
};
const SIDE_COLORS: Record<BetterSide, [low: string, high: string]> = {
  up: ['red', 'green'],
  down: ['green', 'red'],
  neither: ['blue', 'ochre'],
};

export const en = {
  language: 'en' as Language,
  locale: 'en-US',
  brand: 'World Indicators',
  quarterLetter: 'Q',
  units: {
    currency: 'US$',
    internationalCurrency: 'Int$',
    percent: '%',
    thousand: 'k',
    years: ' years',
    degrees: '\u00a0°C',
  } as UnitWords,
  getValueUnit: (style: ValueStyle, _value: number) => VALUE_UNITS[style],
  getChangeUnit: (style: ValueStyle, _value: number | null) => CHANGE_UNITS[style],
  getSizeUnit: (style: ValueStyle, size: number) =>
    (size === 1 && ONE_UNIT[style]) || CHANGE_UNITS[style],
  populationScales: PEOPLE_SCALES,
  outputScales: {
    'barrels-a-day': [
      { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    'cubic-metres': [
      { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' billion' },
      { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' billion' },
      { from: 0.0009995, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 1e-6, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
    ],
    'coal-tonnes': [
      { from: 99950, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    'farm-tonnes': [
      { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
      { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 1, unit: '' },
    ],
    'us-dollars': [
      { from: 9.995e12, divisor: 1e12, minDecimals: 1, maxDecimals: 1, unit: ' trillion' },
      { from: 0.9995e12, divisor: 1e12, minDecimals: 2, maxDecimals: 2, unit: ' trillion' },
      { from: 99.95e9, divisor: 1e9, minDecimals: 0, maxDecimals: 0, unit: ' billion' },
      { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' billion' },
      { from: 0, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' million' },
    ],
    passengers: [
      { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' billion' },
      { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    people: PEOPLE_SCALES,
    'co2-tonnes': [
      { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' billion' },
      { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' million' },
      { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 0.01, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 0, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: '' },
    ],
    articles: [
      { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' million' },
      { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' thousand' },
      { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
      { from: 0, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: '' },
    ],
  } as Record<OutputStyle, readonly AmountScale[]>,
  dollarThresholdScales: [
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: ' trillion' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: ' billion' },
  ] as readonly AmountScale[],
  dollarTickScales: [
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: 'T' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: 'B' },
  ] as readonly AmountScale[],

  indicators: {
    unemployment: {
      name: 'Unemployment',
      unit: '% of labour force',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate',
    },
    'unemployment-quarterly': {
      name: 'Unemployment, quarterly',
      unit: '% of labour force',
      low: 'Lower',
      high: 'Higher',
      keywords: 'latest quarter rate quarterly',
    },
    'youth-unemployment': {
      name: 'Youth unemployment',
      unit: '% of labour force aged 15 to 24',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate young people jobless',
    },
    'women-in-labour-force': {
      name: 'Women in the labour force',
      unit: '% of women aged 15 and over',
      low: 'Lower',
      high: 'Higher',
      keywords: 'female participation work jobs gender',
    },
    'public-employees': {
      name: 'Public employees',
      unit: '% of all people employed',
      low: 'Lower',
      high: 'Higher',
      keywords: 'public sector government state workers civil servants jobs',
    },
    'jobs-exposed-to-ai': {
      name: 'Jobs exposed to generative AI',
      unit: '% of all people employed',
      low: 'Lower',
      high: 'Higher',
      keywords: 'artificial intelligence GenAI ChatGPT automation work employment occupations',
    },
    gdp: {
      name: 'GDP',
      unit: 'share of world GDP',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'gross domestic product economy size total',
    },
    'gdp-per-capita': {
      name: 'GDP per capita',
      unit: 'current US$',
      low: 'Lower',
      high: 'Higher',
      keywords: '',
    },
    'gdp-per-capita-ppp': {
      name: 'GDP per capita, PPP',
      unit: 'current international $',
      low: 'Lower',
      high: 'Higher',
      keywords: 'purchasing power parity gross domestic product income',
    },
    'gdp-per-capita-growth': {
      name: 'GDP per capita growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: '',
    },
    'gdp-growth': {
      name: 'GDP growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: 'gross domestic product',
    },
    inflation: {
      name: 'Inflation',
      unit: 'consumer prices, annual %',
      low: 'Lower',
      high: 'Higher',
      keywords: '',
    },
    'big-mac-price': {
      name: 'Big Mac price',
      unit: "The Economist's index, US$ at market exchange rates, which move it as much as the burger does",
      low: 'Lower',
      high: 'Higher',
      keywords: "McDonald's hamburger burger currency exchange rate cost of living",
    },
    'big-macs-per-gdp-per-person': {
      name: 'GDP per person in Big Macs',
      unit: 'Big Macs a year that GDP per person would buy (the economy divided by its people, not a salary)',
      low: 'Fewer',
      high: 'More',
      keywords: "McDonald's hamburger burger purchasing power capita",
    },
    'real-house-prices': {
      name: 'Real house prices',
      unit: 'index of home prices after inflation, 2010 = 100',
      low: 'Lower',
      high: 'Higher',
      keywords: 'housing home property real estate dwellings residential flat apartment cost of living',
    },
    'house-prices-to-income': {
      name: 'House prices against incomes',
      unit: 'index of home prices divided by income per person, 2015 = 100',
      low: 'Lower',
      high: 'Higher',
      keywords: 'housing home property affordability affordable real estate price-to-income ratio cost of living',
    },
    'household-consumption': {
      name: 'Household consumption per person',
      unit: 'constant 2015 US$',
      low: 'Lower',
      high: 'Higher',
      keywords: 'private spending expenditure consumer families capita',
    },
    investment: {
      name: 'Investment',
      unit: 'gross capital formation, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate machinery buildings infrastructure',
    },
    savings: {
      name: 'Savings',
      unit: 'gross savings, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'saving rate national',
    },
    'government-consumption': {
      name: 'Government consumption',
      unit: 'final consumption spending, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'public expenditure state',
    },
    'pension-spending': {
      name: 'Public spending on old-age pensions',
      unit: 'cash benefits for old age, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'retirement elderly expenditure social security government state',
    },
    'central-government-debt': {
      name: 'Central government debt',
      unit: 'gross debt at the end of the year, current US$',
      low: 'Lower',
      high: 'Higher',
      keywords: 'federal public national sovereign owed borrowing dollars USD treasury bonds',
    },
    'central-government-debt-to-gdp': {
      name: 'Central government debt, % of GDP',
      unit: 'gross debt at the end of the year, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'federal public national sovereign owed borrowing ratio treasury bonds',
    },
    'agriculture-share': {
      name: 'Agriculture, share of GDP',
      unit: 'value added, forestry and fishing included, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'farming sector primary',
    },
    'manufacturing-share': {
      name: 'Manufacturing, share of GDP',
      unit: 'value added, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'industry factories sector',
    },
    'services-share': {
      name: 'Services, share of GDP',
      unit: 'value added, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'sector tertiary',
    },
    'air-passengers': {
      name: 'Air passengers',
      unit: 'share of world passengers, by country of airline registration',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'aviation airlines flights planes transport carried',
    },
    trade: {
      name: 'Trade',
      unit: 'exports plus imports, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'openness goods services foreign',
    },
    exports: {
      name: 'Exports',
      unit: 'goods and services, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'sales abroad',
    },
    'foreign-investment': {
      name: 'Foreign direct investment',
      unit: 'net inflows, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'FDI capital',
    },
    'current-account': {
      name: 'Current account balance',
      unit: '% of GDP',
      low: 'Deficit',
      high: 'Surplus',
      keywords: 'surplus deficit balance of payments',
    },
    remittances: {
      name: 'Remittances received',
      unit: '% of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'personal transfers migrants money sent home',
    },
    'high-tech-exports': {
      name: 'High-technology exports',
      unit: '% of manufactured exports',
      low: 'Lower',
      high: 'Higher',
      keywords: 'high-tech electronics',
    },
    'ict-service-exports': {
      name: 'ICT service exports',
      unit: '% of service exports',
      low: 'Lower',
      high: 'Higher',
      keywords: 'information communication technology computer software telecommunications',
    },
    'private-credit': {
      name: 'Credit to the private sector',
      unit: 'domestic credit, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'loans lending banks debt',
    },
    'market-capitalisation': {
      name: 'Stock market capitalisation',
      unit: 'listed domestic companies, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'capitalization shares stocks equity exchange',
    },
    'bank-branches': {
      name: 'Bank branches',
      unit: 'commercial bank branches per 100,000 adults',
      low: 'Lower',
      high: 'Higher',
      keywords: 'banking access',
    },
    atms: {
      name: 'ATMs',
      unit: 'machines per 100,000 adults',
      low: 'Lower',
      high: 'Higher',
      keywords: 'automated teller cash bank',
    },
    'life-expectancy': {
      name: 'Life expectancy',
      unit: 'years at birth',
      low: 'Shorter',
      high: 'Longer',
      keywords: '',
    },
    'infant-mortality': {
      name: 'Infant mortality',
      unit: 'deaths before age one per 1,000 live births, UN estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate babies children child death',
    },
    'child-mortality': {
      name: 'Child mortality',
      unit: 'deaths before age five per 1,000 live births, UN estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate under-five under 5 children child death',
    },
    'maternal-mortality': {
      name: 'Maternal mortality',
      unit: 'deaths per 100,000 live births, UN estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'ratio mothers women pregnancy childbirth death',
    },
    'measles-immunisation': {
      name: 'Measles immunisation',
      unit: '% of children aged 12 to 23 months who received one dose',
      low: 'Lower',
      high: 'Higher',
      keywords: 'immunization vaccination vaccine coverage',
    },
    tuberculosis: {
      name: 'Tuberculosis',
      unit: 'new and relapse cases a year per 100,000 people, WHO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'TB incidence disease infection',
    },
    undernourishment: {
      name: 'Undernourishment',
      unit: '% of population, FAO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'hunger food malnutrition undernutrition prevalence',
    },
    overweight: {
      name: 'Overweight adults',
      unit: '% of adults with a body mass index above 25, WHO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'obesity weight BMI prevalence',
    },
    'health-spending': {
      name: 'Health spending',
      unit: 'current spending, buildings and equipment left out, % of GDP',
      low: 'Lower',
      high: 'Higher',
      keywords: 'expenditure healthcare medical',
    },
    'government-health-spending': {
      name: 'Government health spending',
      unit: 'paid from taxes and social insurance, % of current health spending',
      low: 'Lower',
      high: 'Higher',
      keywords: 'public expenditure healthcare medical state system',
    },
    'out-of-pocket-health-spending': {
      name: 'Out-of-pocket health spending',
      unit: 'paid directly by households, % of current health spending',
      low: 'Lower',
      high: 'Higher',
      keywords: 'expenditure healthcare medical private',
    },
    'health-coverage': {
      name: 'Government or compulsory health cover',
      unit: '% of people covered',
      low: 'Lower',
      high: 'Higher',
      keywords: 'public insurance universal healthcare medical state system coverage',
    },
    'drinking-water': {
      name: 'Drinking water',
      unit: '% of population using at least basic services',
      low: 'Lower',
      high: 'Higher',
      keywords: 'access safe clean supply',
    },
    sanitation: {
      name: 'Sanitation',
      unit: '% of population using at least basic services',
      low: 'Lower',
      high: 'Higher',
      keywords: 'access toilets sewage hygiene',
    },
    'cancer-death-rate': {
      name: 'Cancer death rate',
      unit: 'cancer deaths per 100,000 people, adjusted for age, WHO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'tumour tumor neoplasms oncology mortality deaths',
    },
    'suicide-rate': {
      name: 'Suicide rate',
      unit: 'suicides per 100,000 people, not adjusted for age, WHO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'mental health deaths mortality',
    },
    'alcohol-consumption': {
      name: 'Alcohol consumption',
      unit: 'litres of pure alcohol a year per person aged 15 and over, WHO estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'drinking liters capita',
    },
    poverty: {
      name: 'Poverty',
      unit: '% of people below $3.00 a day (2021 PPP)',
      low: 'Lower',
      high: 'Higher',
      keywords: 'poor extreme',
    },
    inequality: {
      name: 'Inequality (Gini index)',
      unit: 'from 0, everyone equal, to 100',
      low: 'More equal',
      high: 'Less equal',
      keywords: 'income',
    },
    'homicide-rate': {
      name: 'Homicide rate',
      unit: 'intentional homicides per 100,000 people',
      low: 'Lower',
      high: 'Higher',
      keywords: 'murder crime violence',
    },
    'women-in-parliament': {
      name: 'Women in parliament',
      unit: '% of seats in the single or lower chamber',
      low: 'Lower',
      high: 'Higher',
      keywords: 'female politics gender congress',
    },
    'older-people-with-pension': {
      name: 'Older people with a pension',
      unit: '% of people above retirement age',
      low: 'Lower',
      high: 'Higher',
      keywords: 'retirement elderly old age retired social security protection',
    },
    population: {
      name: 'Population',
      unit: 'share of the world population',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'people inhabitants total size demography',
    },
    'population-growth': {
      name: 'Population growth',
      unit: 'annual % change',
      low: 'Shrinking',
      high: 'Growing',
      keywords: 'rate increase decline demography',
    },
    'population-density': {
      name: 'Population density',
      unit: 'people per km² of land',
      low: 'Lower',
      high: 'Higher',
      keywords: 'crowded inhabitants square kilometre area',
    },
    'urban-population': {
      name: 'Urban population',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'cities towns urbanisation urbanization rural',
    },
    fertility: {
      name: 'Fertility',
      unit: 'births per woman',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate children',
    },
    'adolescent-fertility': {
      name: 'Adolescent fertility',
      unit: 'births per 1,000 women aged 15 to 19',
      low: 'Lower',
      high: 'Higher',
      keywords: 'rate teenage pregnancy girls mothers',
    },
    'birth-rate': {
      name: 'Birth rate',
      unit: 'births per 1,000 people',
      low: 'Lower',
      high: 'Higher',
      keywords: 'crude natality babies',
    },
    'death-rate': {
      name: 'Death rate',
      unit: 'deaths per 1,000 people, not adjusted for age',
      low: 'Lower',
      high: 'Higher',
      keywords: 'crude mortality',
    },
    'net-migration': {
      name: 'Net migration',
      unit: 'arrivals minus departures, per 1,000 people, UN estimates and projections',
      low: 'More leaving',
      high: 'More arriving',
      keywords: 'migrants immigration emigration balance rate',
    },
    immigrants: {
      name: 'Immigrants',
      unit: '% of population, UN estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'migrants foreign born foreigners immigration migration stock',
    },
    'median-age': {
      name: 'Median age',
      unit: 'years',
      low: 'Younger',
      high: 'Older',
      keywords: 'old young ageing aging',
    },
    'aged-0-to-14': {
      name: 'Population aged 0 to 14',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'young children youth',
    },
    'working-age-population': {
      name: 'Population aged 15 to 64',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'working age adults ageing aging',
    },
    'aged-65-and-over': {
      name: 'Population aged 65 and over',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'old elderly seniors ageing aging',
    },
    'old-age-dependency': {
      name: 'Old-age dependency',
      unit: 'people aged 65 and over per 100 people aged 15 to 64',
      low: 'Lower',
      high: 'Higher',
      keywords: 'ratio elderly seniors ageing aging pensions',
    },
    'co2-emissions': {
      name: 'CO2 emissions',
      unit: 'share of world emissions, excluding land use',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'carbon dioxide climate greenhouse total',
    },
    'co2-per-person': {
      name: 'CO2 emissions per person',
      unit: 'tonnes a year, excluding land use',
      low: 'Lower',
      high: 'Higher',
      keywords: 'carbon dioxide climate greenhouse capita',
    },
    'greenhouse-gases-per-person': {
      name: 'Greenhouse gas emissions per person',
      unit: 'tonnes of CO2 equivalent a year, excluding land use',
      low: 'Lower',
      high: 'Higher',
      keywords: 'carbon dioxide methane nitrous oxide climate GHG capita',
    },
    temperature: {
      name: 'Temperature',
      unit: 'yearly average in °C, model estimates',
      low: 'Colder',
      high: 'Warmer',
      keywords: 'climate weather heat hot cold warming degrees Celsius',
    },
    'temperature-against-average': {
      name: 'Temperature against 1991–2020',
      unit: '°C above or below the average of 1991–2020, model estimates',
      low: 'Colder',
      high: 'Warmer',
      keywords: 'anomaly climate change global warming weather heat normal degrees Celsius',
    },
    'air-pollution': {
      name: 'Air pollution (PM2.5)',
      unit: 'micrograms per cubic metre, yearly average, IHME estimates',
      low: 'Lower',
      high: 'Higher',
      keywords: 'fine particles particulate matter smog exposure quality',
    },
    'electric-car-sales': {
      name: 'Electric and plug-in hybrid car sales',
      unit: '% of new cars sold',
      low: 'Lower',
      high: 'Higher',
      keywords: 'ev bev phev electric vehicles automobiles battery registrations market transport',
    },
    'freshwater-withdrawals': {
      name: 'Freshwater withdrawals',
      unit: "% of the country's own renewable water (above 100%, it takes more than that)",
      low: 'Lower',
      high: 'Higher',
      keywords: 'use consumption stress scarcity resources irrigation',
    },
    'forest-area': {
      name: 'Forest area',
      unit: '% of land area',
      low: 'Lower',
      high: 'Higher',
      keywords: 'forests woods trees deforestation cover',
    },
    'protected-areas': {
      name: 'Protected areas',
      unit: '% of land and territorial waters',
      low: 'Lower',
      high: 'Higher',
      keywords: 'nature reserves national parks marine conservation biodiversity',
    },
    'oil-production': {
      name: 'Oil production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'petroleum crude barrels energy fuel',
    },
    'gas-production': {
      name: 'Natural gas production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'energy fuel fossil',
    },
    'coal-production': {
      name: 'Coal production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'energy fuel fossil mining',
    },
    'electricity-per-person': {
      name: 'Electricity generation per person',
      unit: 'kWh per person a year',
      low: 'Lower',
      high: 'Higher',
      keywords: 'power energy capita',
    },
    'electricity-access': {
      name: 'Access to electricity',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'power energy grid electrification supply',
    },
    'wheat-production': {
      name: 'Wheat production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop cereal grain food',
    },
    'rice-production': {
      name: 'Rice production',
      unit: 'share of world output, weighed with the husk (paddy)',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop cereal grain food',
    },
    'soybean-production': {
      name: 'Soybean production',
      unit: 'share of world output',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop soya soy oilseed food',
    },
    'coffee-production': {
      name: 'Coffee production',
      unit: 'share of world output, green coffee beans',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming crop',
    },
    'beef-production': {
      name: 'Beef production',
      unit: 'share of world output, buffalo meat included',
      low: 'Smaller',
      high: 'Larger',
      keywords: 'farming livestock cattle buffalo meat food',
    },
    'agricultural-land': {
      name: 'Agricultural land',
      unit: 'crops and pasture, % of land area',
      low: 'Lower',
      high: 'Higher',
      keywords: 'farming farmland fields grazing',
    },
    'arable-land': {
      name: 'Arable land',
      unit: 'temporary crops, mown meadows and fallow, % of land area',
      low: 'Lower',
      high: 'Higher',
      keywords: 'farming farmland fields cropland',
    },
    'cereal-yield': {
      name: 'Cereal yield',
      unit: 'kg per hectare harvested',
      low: 'Lower',
      high: 'Higher',
      keywords: 'farming productivity grain crops wheat rice maize corn food',
    },
    'internet-users': {
      name: 'Internet users',
      unit: '% of population',
      low: 'Lower',
      high: 'Higher',
      keywords: 'online web access digital',
    },
    'mobile-subscriptions': {
      name: 'Mobile phone subscriptions',
      unit: 'per 100 people, above 100 when people have more than one',
      low: 'Lower',
      high: 'Higher',
      keywords: 'cellular cell phones lines SIM telephone',
    },
    'broadband-subscriptions': {
      name: 'Fixed broadband subscriptions',
      unit: 'per 100 people',
      low: 'Lower',
      high: 'Higher',
      keywords: 'internet fibre fiber cable DSL connection',
    },
    'secure-servers': {
      name: 'Secure internet servers',
      unit: 'valid TLS/SSL certificates per million people, by the country that hosts them',
      low: 'Lower',
      high: 'Higher',
      keywords: 'web hosting TLS SSL certificates encryption',
    },
    'scientific-articles': {
      name: 'Scientific articles',
      unit: "share of the world's science and engineering articles",
      low: 'Smaller',
      high: 'Larger',
      keywords: 'journal papers publications research technical',
    },
    'same-sex-marriage': {
      name: 'Same-sex marriage',
      unit: '% of people who live where it is legal',
      low: 'Less permissive',
      high: 'More permissive',
      keywords: 'gay lesbian LGBT wedding civil union law rights equal marriage',
    },
    cannabis: {
      name: 'Cannabis for adult use',
      unit: '% of people who live where it is legal',
      low: 'Less permissive',
      high: 'More permissive',
      keywords: 'marijuana weed pot drugs recreational legalisation legalization law',
    },
    'medical-cannabis': {
      name: 'Medical cannabis',
      unit: '% of people who live where it is legal by prescription',
      low: 'Less permissive',
      high: 'More permissive',
      keywords: 'medicinal marijuana weed prescription patients medicine thc cbd dronabinol law',
    },
  } as Record<IndicatorId, IndicatorWords>,
  categories: {
    labour: 'Labour',
    economy: 'Economy',
    trade: 'Trade',
    finance: 'Finance',
    health: 'Health',
    society: 'Society',
    population: 'Population',
    environment: 'Environment',
    energy: 'Energy',
    agriculture: 'Agriculture',
    technology: 'Technology',
    laws: 'Laws',
  } as Record<IndicatorCategory, string>,
  changeUnits: {
    percent: 'percentage points',
    'percent-change': '% change',
    money: 'current US$',
    'international-dollars': 'current international $',
    price: 'current US$',
    years: 'years',
    degrees: '°C',
    index: 'points',
    'index-2010': 'points',
    'index-2015': 'points',
    'per-100k': 'per 100,000 people',
    'per-100k-adults': 'per 100,000 adults',
    'per-1000-births': 'deaths per 1,000 live births',
    'per-100k-births': 'deaths per 100,000 live births',
    'per-1000': 'per 1,000 people',
    'per-1000-women': 'births per 1,000 women aged 15 to 19',
    'per-100': 'per 100 people',
    'per-100-working-age': 'per 100 people aged 15 to 64',
    'per-million': 'per million people',
    'per-km2': 'people per km²',
    litres: 'litres per person',
    births: 'births per woman',
    tonnes: 'tonnes per person',
    micrograms: 'micrograms per cubic metre',
    'kg-per-hectare': 'kg per hectare',
    kwh: 'kWh per person',
    burgers: 'burgers a year',
    'dollar-amount': 'current US$',
    'barrels-a-day': 'barrels a day',
    'cubic-metres': 'm³',
    'coal-tonnes': 'tonnes',
    'farm-tonnes': 'tonnes',
    'us-dollars': 'current US$',
    passengers: 'passengers',
    people: 'people',
    'co2-tonnes': 'tonnes',
    articles: 'articles',
  } as Record<ValueStyle, string>,
  axisUnits: {
    'index-2010': 'index, 2010 = 100',
    'index-2015': 'index, 2015 = 100',
  } as Partial<Record<ValueStyle, string>>,
  population: 'Population',
  continents: {
    Africa: 'Africa',
    Asia: 'Asia',
    Europe: 'Europe',
    'North America': 'North America',
    'South America': 'South America',
    Oceania: 'Oceania',
    'Seven seas (open ocean)': 'Seven seas',
  } as Record<Continent, string>,

  noData: 'No data',
  outputStates: {
    production: { none: 'None', started: 'Started', stopped: 'Stopped' },
    total: { none: 'Zero', started: 'From zero', stopped: 'To zero' },
  } as Record<OutputKind, Record<OutputStateWord, string>>,
  world: 'World',
  estimate: 'Estimate',
  markEstimate: (value: string) => `${value} est.`,

  describeRange: (from: string | null, to: string | null) => {
    if (from !== null && to !== null) return `${from} to ${to}`;
    if (to !== null) return `below ${to}`;
    return from === null ? 'any value' : `${from} or more`;
  },
  describeChangeUnit: (from: string, to: string | null, unit: string) =>
    `Change ${to === null ? `since ${from}` : `from ${from} to ${to}`}, ${unit}`,
  describeSparseChangeUnit: (years: number, unit: string) =>
    `Change over about ${years} ${years === 1 ? 'year' : 'years'}, ${unit}`,
  describeBandMove: ({ direction, from, to }: BandMovePhrase) => {
    if (direction === null) return `less than ${to} either way`;
    return to === null ? `a ${direction} of ${from} or more` : `a ${direction} of ${from} to ${to}`;
  },
  describeQuarterUnit: (from: string, to: string, unit: string) =>
    `Latest quarter, ${from} to ${to}, ${unit}`,
  describeLatestFigure: (periods: string) => `latest figure, ${periods}`,

  inPeriod: (period: string) => `in ${period}`,
  sincePeriod: (period: string) => `since ${period}`,
  betweenPeriods: (from: string, to: string) => `from ${from} to ${to}`,
  againstYearsEarlier: (years: number) =>
    `against ${years} ${years === 1 ? 'year' : 'years'} earlier`,
  inNeitherPeriod: (kind: OutputKind, from: string, to: string) =>
    kind === 'production' ? `in ${from} or ${to}` : `in ${from} and ${to}`,
  turnedBetween: (kind: OutputKind, _turn: OutputTurn, from: string, to: string) =>
    `${kind === 'production' ? 'producing ' : ''}between ${from} and ${to}`,
  estimatedCaption: (caption: string, isMarked: boolean) =>
    isMarked ? `${caption}, estimate` : `${caption}, ILO estimate`,

  describeLevel: ({ indicatorId, value, period, end, rank }: LevelPhrase) =>
    `${GRAMMAR[indicatorId].subject} was ${value} in ${period}, ${describeRank(rank, end)}.`,
  describeChange: ({ indicatorId, direction, amount, from, to, rank }: ChangePhrase) => {
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const { verb } = moves[direction];
    const move = amount === null ? verb : `${verb} ${amount},`;
    const start = from === null ? '' : `from ${describeEnd(from)} `;
    return `${subject} ${move} ${start}to ${describeEnd(to)}, ${describeMoveRank(rank, moves[direction])}.`;
  },
  describePeerRank: (phrase: PeerRankPhrase) => {
    const { opposite } = phrase;
    const place = describePeerPlace(phrase);
    return opposite === null ? place : `${place} Only one went the other way: ${opposite}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }: SteadyPhrase) =>
    `${CHANGE_GRAMMAR[indicatorId].subject} held steady at ${value} between ${from} and ${to}.`,
  describeOutputLevel: (phrase: OutputLevelPhrase) => {
    const { indicatorId, country, amount, value, period, share, rank } = phrase;
    const part = describeShare(share, indicatorId);
    if (!isProductId(indicatorId)) {
      const { subject } = GRAMMAR[indicatorId];
      return `${subject} was ${value} in ${period}, ${part}, ${describeRank(rank, 'largest')}.`;
    }
    const { measure } = OUTPUT_WORDS[indicatorId];
    const output = `${openWithCountry(country)} produced ${amount} ${measure} in ${period}`;
    return `${output}, ${part}, ${placeRank(rank, 'largest producer')}.`;
  },
  describeNoOutput: ({ indicatorId, country, from, to }: NoOutputPhrase) => {
    if (!isProductId(indicatorId)) {
      const zeroPeriods = from === null ? to : `${from} and ${to}`;
      return `${GRAMMAR[indicatorId].subject} was zero in ${zeroPeriods}.`;
    }
    const { product } = OUTPUT_WORDS[indicatorId];
    const when = from === null ? to : `${from} or ${to}`;
    return `${openWithCountry(country)} produced no ${product} in ${when}.`;
  },
  describeStartedOutput: ({ indicatorId, country, value, from, to }: OutputTurnPhrase) =>
    isProductId(indicatorId)
      ? `${openWithCountry(country)} produced no ${OUTPUT_WORDS[indicatorId].product} in ${from} and ${value} in ${to}.`
      : `${GRAMMAR[indicatorId].subject} was zero in ${from} and ${value} in ${to}.`,
  describeStoppedOutput: ({ indicatorId, country, amount, value, from, to }: OutputTurnPhrase) =>
    isProductId(indicatorId)
      ? `${openWithCountry(country)} produced ${amount} ${OUTPUT_WORDS[indicatorId].measure} in ${from} and none in ${to}.`
      : `${GRAMMAR[indicatorId].subject} was ${value} in ${from} and zero in ${to}.`,
  describeGrowth: ({ indicatorId, direction, value, period, rank }: GrowthPhrase) => {
    const { subject, moves } = GRAMMAR[indicatorId];
    const ranking = describeMoveRank(rank, moves[direction]);
    return `${subject} ${moves[direction].verb} ${value} in ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId: IndicatorId, period: string) =>
    `${GRAMMAR[indicatorId].subject} barely changed in ${period}.`,
  describeBalance: ({ indicatorId, direction, value, period, rank }: BalancePhrase) => {
    const { subject, sides } = BALANCE_WORDS[indicatorId];
    const side = sides[direction];
    const balance = `${subject} ${side.verb} ${value} ${side.measure} in ${period}`;
    return `${balance}, ${describeMoveRank(rank, side)}.`;
  },
  describeEvenBalance: (indicatorId: BalanceId, period: string) =>
    `${BALANCE_WORDS[indicatorId].evenly} in ${period}.`,
  describeBelow: (value: string) => `below ${value}`,
  describeFlooredLevel: (phrase: FlooredLevelPhrase) => {
    const { indicatorId, floor, period, countryCount, total } = phrase;
    const level = `${GRAMMAR[indicatorId].subject} was below ${floor} in ${period}`;
    return `${level}. The source gives no exact figure under that level, where ${countryCount} of ${total} countries are.`;
  },
  describeFlooredChange: ({ indicatorId, direction, floor, from, to }: FlooredChangePhrase) => {
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const change = `${subject} ${moves[direction].verb} from ${describeEnd(from)} to ${describeEnd(to)}`;
    return `${change}. The source gives no exact figure under ${floor}, so the full size of the change is not known.`;
  },
  describeHiddenChange: ({ indicatorId, floor, from, to }: HiddenChangePhrase) => {
    const level = `${CHANGE_GRAMMAR[indicatorId].subject} was below ${floor} in ${from} and ${to}`;
    return `${level}. The source gives no exact figure under that level, so a change would not show.`;
  },
  describeEstimatedLevel: (phrase: EstimatedLevelPhrase) => {
    const { indicatorId, value, period, isMarked, estimatedPeriods } = phrase;
    const { subject } = GRAMMAR[indicatorId];
    if (isMarked) {
      return `${subject} was ${value} in ${period}. The source marks this figure as an estimate or provisional.`;
    }
    return `${subject} is estimated at ${value} in ${period}. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: (phrase: EstimatedChangePhrase) => {
    const { indicatorId, direction, from, to, isMarked, estimatedPeriods } = phrase;
    const { subject, moves } = CHANGE_GRAMMAR[indicatorId];
    const ends = `from ${describeEnd(from)} to ${describeEnd(to)}`;
    if (isMarked) return `${subject} ${moves[direction].verb} ${ends}. ${describeMarkedYears(estimatedPeriods)}`;
    const change = `${subject} is estimated to have ${moves[direction].participle} ${ends}.`;
    return `${change} ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: (phrase: EstimatedSteadyPhrase) => {
    const { indicatorId, value, from, to, isMarked, estimatedPeriods } = phrase;
    const { subject } = CHANGE_GRAMMAR[indicatorId];
    if (isMarked) {
      return `${subject} held steady at ${value} between ${from} and ${to}. ${describeMarkedYears(estimatedPeriods)}`;
    }
    const steady = `${subject} is estimated to have held steady at ${value} between ${from} and ${to}.`;
    return `${steady} ${describeGap(estimatedPeriods)}`;
  },
  describePlaceMove: (phrase: PlaceMovePhrase) => {
    const { indicatorId, direction, isSteady, size, turn, years, before } = phrase;
    const { verb } = CHANGE_GRAMMAR[indicatorId].moves[direction];
    const span = `in ${countYearsEn(years)}`;
    const subject = getPlaceSubject(indicatorId);
    if (turn !== null) return `${subject} ${turn === 'started' ? 'rose from' : 'fell to'} zero ${span}.`;
    const move = size === null ? 'barely changed' : `${verb} ${isSteady ? 'by only ' : ''}${size}`;
    const tail = before === null ? '' : `, ${describeBefore(before)}`;
    return `${subject} ${move} ${span}${tail}.`;
  },
  indicatorNotes: {
    'big-macs-per-gdp-per-person':
      'GDP per person is the economy divided by the number of people, not a salary: this shows roughly how far an average share of the economy goes, not what a worker earns.',
  } as Partial<Record<IndicatorId, string>>,
  euroArea: 'euro area',
  euroAreaPriceNote:
    "The Big Mac price used is the one The Economist gives for the whole euro area, not the country's own.",
  euroAreaShare:
    'Euro area: The Economist gives one price for all its members, so they share one rank and count as one country.',
  describeBreaks: (periods: readonly string[]) => {
    const breaks = periods.length > 1 ? 'breaks' : 'a break';
    return `ILOSTAT marks ${breaks} in this series in ${LIST.format(periods)}, so the change may not be comparable.`;
  },

  timeline: 'Timeline',
  yearShown: 'Year shown on the map',
  playYears: 'Play the years',
  pauseYears: 'Pause',
  latestIn: (year: string) => `Latest, ${year}`,

  legend: 'Legend',
  collapseLegend: 'Collapse legend',
  showLegend: 'Show legend',
  change: 'Change',
  chooseStartYear: 'Change since which year',
  startYearBefore: 'Since',
  chooseWindow: 'Change over how many years',
  windowBefore: 'Over',
  windowAfter: 'years',
  showDetails: 'How many countries in each colour',
  hideDetails: 'Hide details',
  loading: 'Loading…',
  loadingData: 'Loading the indicator data…',
  dataFailed: 'The indicator data could not be loaded.',
  mapFailed: 'The map could not be loaded. Reload the page to try again.',
  tryAgain: 'Try again',
  highlightOnMap: 'Highlight countries on the map',
  countHighlighted: (count: number) => `${count} ${count === 1 ? 'country' : 'countries'} highlighted`,
  clearHighlight: 'Clear the highlight',
  onlyHighlighted: 'Only the highlighted',
  describeBand: (countryCount: number, range: string) =>
    `${countryCount} ${countryCount === 1 ? 'country' : 'countries'}: ${range}`,
  describeCoverage: (withData: number) =>
    `${withData} countries with data. Press a bar to see which they are.`,
  describeProducers: (producerCount: number) =>
    `${producerCount} producing countries. Press a bar to see which they are.`,
  countNoOutput: (kind: OutputKind, noOutputCount: number) =>
    kind === 'production'
      ? `None: ${noOutputCount} countries produce none`
      : `Zero: ${noOutputCount} ${noOutputCount === 1 ? 'country' : 'countries'}`,
  belowFloor: (floor: string) => `Below ${floor} in both years`,
  countBelowFloor: (floor: string, countryCount: number) =>
    `Below ${floor} in both years: ${countryCount} ${countryCount === 1 ? 'country' : 'countries'}`,
  describeWorldOutput: (value: string, period: string) => `World total: ${value} in ${period}`,
  countEstimates: (estimateCount: number, withData: number) =>
    `Estimate: ${estimateCount} of the ${withData} countries`,
  countEuroArea: (countryCount: number) =>
    `Euro area: one price for ${countryCount} countries, counted once`,
  countNoData: (withoutData: number) => `No data: ${withoutData} countries and territories`,
  describeSource: (source: string) => `Source: ${source}`,
  sourceNotices: {
    copernicus:
      'Contains modified Copernicus Climate Change Service information 2026. Neither the European Commission nor ECMWF is responsible for any use made of it.',
    'who-health-estimates':
      'The adjustment for age is an adaptation of a work by the World Health Organization (WHO), which did not make it and does not endorse it.',
  } as Partial<Record<SeriesSource, string>>,
  sources: {
    'world-bank': 'World Bank',
    'ilo-modelled': 'ILO modelled estimates',
    'ilostat-quarterly': 'ILOSTAT, national quarterly figures',
    'ilostat-social-protection': 'ILOSTAT, social protection coverage (SDG 1.3.1)',
    'ilostat-public-sector': 'ILOSTAT, employment by public or private sector',
    'ilostat-ai-exposure': 'ILOSTAT, employment by exposure to generative AI',
    'oecd-social-spending':
      'OECD (2026), Social Expenditure Database (SOCX), data-explorer.oecd.org',
    'oecd-health': 'OECD (2026), Healthcare coverage, data-explorer.oecd.org',
    'oecd-house-prices':
      'OECD (2026), Analytical house prices indicators, data-explorer.oecd.org',
    ember: 'Ember (2026), Monthly EV sales, ember-energy.org',
    'who-health-estimates':
      'WHO, Global Health Estimates 2023, CC BY-NC-SA 3.0 IGO, adjusted for age for this app',
    bis: 'BIS (2026), Selected residential property prices, data.bis.org',
    'un-population': 'UN World Population Prospects 2024, via Our World in Data',
    'world-bank-child-mortality':
      'UN Inter-agency Group for Child Mortality Estimation, via World Bank',
    'world-bank-who': 'WHO Global Health Expenditure Database, via World Bank',
    'world-bank-itu': 'ITU, via World Bank',
    'world-bank-edgar': 'EDGAR, European Commission JRC, via World Bank',
    'world-bank-ipu': 'Inter-Parliamentary Union, via World Bank',
    'world-bank-un-population': 'UN World Population Prospects, via World Bank',
    'world-bank-un-migrant-stock': 'UN DESA, International Migrant Stock, via World Bank',
    'world-bank-oecd': 'World Bank and OECD, national accounts',
    'world-bank-ppp': 'International Comparison Program, Eurostat, OECD and IMF, via World Bank',
    'world-bank-icao': 'ICAO, Civil Aviation Statistics of the World, via World Bank',
    'world-bank-imf-oecd': 'IMF (balance of payments), OECD and World Bank',
    'world-bank-comtrade': 'UN Comtrade and WITS, via World Bank',
    'world-bank-imf-payments': 'IMF Balance of Payments Statistics, via World Bank',
    'world-bank-imf-credit': 'IMF (International Financial Statistics), OECD and World Bank',
    'world-bank-imf-public-debt': 'World Bank and IMF, Quarterly Public Sector Debt',
    'world-bank-wfe': 'World Federation of Exchanges, via World Bank',
    'world-bank-imf-access': 'IMF Financial Access Survey, via World Bank',
    'world-bank-maternal-mortality':
      'WHO, UNICEF, UNFPA and World Bank, Trends in Maternal Mortality',
    'world-bank-who-unicef': 'WHO and UNICEF, via World Bank',
    'world-bank-who-tuberculosis': 'WHO Global Tuberculosis Report, via World Bank',
    'world-bank-fao': 'FAO, FAOSTAT, via World Bank',
    'world-bank-who-observatory': 'WHO Global Health Observatory, via World Bank',
    'world-bank-jmp': 'WHO/UNICEF Joint Monitoring Programme, via World Bank',
    'world-bank-fao-population': 'FAO and World Bank',
    'world-bank-un-urbanisation': 'UN World Urbanization Prospects, via World Bank',
    'world-bank-ihme': 'Global Burden of Disease Study 2023, IHME, via World Bank',
    'world-bank-aquastat': 'FAO, AQUASTAT, via World Bank',
    'world-bank-protected-planet': 'UNEP-WCMC and IUCN, Protected Planet, via World Bank',
    'world-bank-netcraft': 'Netcraft, Secure Server Survey, via World Bank',
    'world-bank-nsf':
      'U.S. National Science Foundation, Science and Engineering Indicators, via World Bank',
    'world-bank-unodc': 'UN Office on Drugs and Crime (UNODC), via World Bank',
    copernicus: 'Copernicus Climate Change Service (ERA5), adapted by Our World in Data',
    eia: 'U.S. Energy Information Administration',
    'eia-per-person':
      'World Bank (population); U.S. Energy Information Administration',
    fao: 'FAO, FAOSTAT (Crops and livestock products), via Our World in Data',
    economist: 'The Economist, Big Mac index, CC BY 4.0',
    'economist-per-gdp': 'World Bank (GDP per person); The Economist, Big Mac index, CC BY 4.0',
    velasco:
      'Kristopher Velasco, LGBTI National Policy Dataset, Version 3.0 (2026), CC BY 4.0, with some years changed and territories added by hand for this app',
    'compiled-laws': 'Compiled for this app from the laws and court rulings of each country',
    'compiled-medical-rules':
      'Compiled for this app from the laws and official agency pages of each country',
  } as Record<SeriesSource, string>,

  bar: BAR_EN,
  headline: createHeadlineEn(HEADLINE_GRAMMAR),
  places: PLACES_EN,
  report: REPORT_EN,
  statuses: STATUSES_EN,
  peers: PEERS_EN,
  explanations: EXPLANATIONS_EN,
  explanationParts: {
    measures: 'What it measures',
    reading: 'How to read it',
    origin: 'Where it comes from',
    keepInMind: 'Keep in mind',
  } as ExplanationPartWords,
  aboutIndicator: (name: string) => `About this indicator: ${name}`,
  closeExplanation: 'Close the explanation',
  kinds: {
    'higher-better': 'Higher is better',
    'lower-better': 'Lower is better',
    'world-share': 'Share of the world',
    'some-estimates': 'Some estimates',
    'marked-estimates': 'Some estimates',
    estimates: 'Estimates',
    sparse: 'Not every year',
    quarterly: 'Quarterly',
  } as Record<KindMark, string>,
  kindDetails: {
    'higher-better': 'Higher is better',
    'lower-better': 'Lower is better',
    'world-share': 'Painted by share of the world',
    'some-estimates': 'Estimated by a model where a country has no survey',
    'marked-estimates': 'Marked by the source as an estimate or provisional in some countries',
    estimates: 'Estimated by the source for every country',
    sparse: 'Not measured every year in every country',
    quarterly: 'One figure a quarter',
  } as Record<KindMark, string>,
  betterSides: {
    up: 'Higher is better.',
    down: 'Lower is better.',
    neither: 'Neither side is better.',
  } as Record<BetterSide, string>,
  describeChangeColors: (side: BetterSide, isPercent: boolean) =>
    `On a change, ${CHANGE_COLORS[side]}${isPercent ? ', in %' : ''}.`,
  describeOnlyChangeColors: (side: BetterSide, isPercent: boolean) =>
    `${CHANGE_COLORS[side]}${isPercent ? ', in %' : ''}.`,
  readingNotes: {
    'house-prices-to-income':
      "A fall means that homes got cheaper against incomes. Calling that better is this app's reading, not the OECD's.",
  } as Partial<Record<IndicatorId, string>>,
  noLevelMap:
    'There is no map of the figure itself: every country is at 100 in the same year, so the index cannot say which one is higher.',
  onlyDarkerIsHigher: 'A darker colour is a higher figure.',
  darkerIsHigher: 'On the figure of a year, a darker colour is a higher figure.',
  shareColors: {
    production: 'On the figure of a year, the colour is the share of world output: the darker, the larger the share.',
    total: 'On the figure of a year, the colour is the share of the world total: the darker, the larger the share.',
  } as Record<OutputKind, string>,
  describeTwoSides: ({ side, low, high }: TwoSidesPhrase) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `On the figure of a year, the colours have two sides: ${lowColor} (${low}) and ${highColor} (${high}).`;
  },
  describeOnlySides: ({ side, low, high }: TwoSidesPhrase) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `The colours have two sides: ${lowColor} (${low}) and ${highColor} (${high}).`;
  },
  describeFloorReading: (floor: string) =>
    `Countries below ${floor} show <${floor}, because the source gives no exact figure there. On a change, those below it in both years have a pale colour of their own.`,
  describeSparsePace: (first: string) =>
    `Figures since ${first}, but not every year in every country.`,
  describeYearlyPace: (first: string, last: string) => `One figure a year, ${first} to ${last}.`,
  describeQuarterlyPace: (first: string) => `One figure a quarter, from ${first}.`,
  describeLatestMap: ({ countryCount, from, to, isEuroAreaOnce }: LatestMapPhrase) => {
    const span = from === to ? `, in ${to}` : `, from ${from} to ${to}`;
    const period = from === null ? '' : span;
    const euroArea = isEuroAreaOnce ? ', with the euro area counted once' : '';
    return `The latest map has figures for ${countryCount} countries${period}${euroArea}.`;
  },
  describeUpdate: (month: string) => `The source last updated them in ${month}.`,

  findIndicator: 'Find an indicator',
  searchPlaceholder: 'Find an indicator…',
  searchEmpty: 'No indicator matches those words.',
  searchEnterHint: 'Enter opens the highlighted indicator',
  searchEscapeHint: 'Esc clears the search, then closes',
  allIndicators: 'All',
  recentIndicators: 'Recent',
  collectionsTitle: 'Collections',
  themesTitle: 'Themes',
  indicatorGroups: 'Indicator groups',
  collections: {
    ageing: 'Ageing',
    'cost-of-living': 'Cost of living',
    'climate-and-energy': 'Climate and energy',
    'digital-life': 'Digital life',
    work: 'Work',
    'ai-and-society': 'Is AI improving society?',
  } as Record<CollectionId, string>,
  sections: {
    'size-and-growth': 'Size and growth',
    'prices-and-spending': 'Prices and household spending',
    'saving-and-investment': 'Saving, investment and government',
    sectors: 'Farms, factories and services',
    'life-and-deaths': 'Length of life and deaths',
    illness: 'Illness and prevention',
    'food-and-alcohol': 'Food, weight and alcohol',
    care: 'Care and basic services',
    'people-and-places': 'How many people, and where',
    'births-and-migration': 'Births, deaths and migration',
    ages: 'Age of the population',
  } as Record<SectionId, string>,
  describeGroup: (name: string, count: number) =>
    `${name}, ${count} ${count === 1 ? 'indicator' : 'indicators'}`,
  describeHits: (count: number, themeCount: number) => {
    const indicators = count === 1 ? '1 indicator' : `${count} indicators`;
    return `${indicators} in ${themeCount === 1 ? '1 theme' : `${themeCount} themes`}.`;
  },
  keepGroupHint: 'Press a theme to keep only its hits.',
  mainIndicators: 'Main',
  mainIndicator: 'Main indicator',
  onTheMap: 'on the map now',
  clearSearch: 'Clear the search',
  closeFinder: 'Close',
  chooseHint: '↑↓ choose',
  groupHint: '←→ theme',
  openHint: 'Enter opens',
  swipeHint: 'Swipe the row above for more themes',
  chooseLanguage: 'Language',
  copyLink: 'Copy link',
  copyLinkTo: (names: string) => `Copy link: ${names}`,
  linkCopied: (names: string) => `Link copied: ${names}`,
  copyByHand: 'Copy this link',
  closeLink: 'Close the link',


  backToMap: 'Back to map',
  closePage: 'Close and go back to the map',

  ledger: 'Ranking',
  findCountry: 'Find a country',
  noCountryFound: 'No country here has that name.',
  rankFrom: {
    lowest: 'Rank, from the lowest',
    highest: 'Rank, from the highest',
  } as Record<RankEnd, string>,
  country: 'Country',
  region: 'Region',
  year: 'Year',
  quarter: 'Quarter',
  from: 'From',
  to: 'To',
  changeIn: (unit: string) => (unit === '' ? 'Change' : `Change, ${unit}`),
  sinceYear: (year: string) => `Since ${year}`,
  figure: 'Figure',
  figures: 'Figures',
  survey: 'Survey',
  unrankedEstimates: (isMarked: boolean): string =>
    isMarked ? 'Estimates, not ranked' : 'ILO estimates, not ranked',
  unrankedFloored: (floor: string) => `Below ${floor} in one or both years, not ranked`,
  unrankedStarted: {
    production: 'Started producing, not ranked',
    total: 'Up from zero, not ranked',
  } as Record<OutputKind, string>,
  unrankedNoOutput: {
    production: 'No production, not ranked',
    total: 'Zero, not ranked',
  } as Record<OutputKind, string>,
  worldShare: 'World share',

  compare: 'Compare',
  compareCountry: (country: string) => `Compare ${country} with other countries`,
  pickToCompare: 'Pick another country on the map to compare',
  cancelPicking: 'Cancel',
  closeComparison: 'Close the comparison',
  openSummary: (country: string) => `Open the summary of ${country}`,
  addCountry: 'Add country',
  removeCountry: (country: string) => `Remove ${country}`,
  countryLimit: 'Up to ten countries',
  comparedFigures: 'Figures side by side',
  changeBetween: (periods: string, unit: string) =>
    unit === '' ? `Change, ${periods}` : `Change, ${periods}, ${unit}`,
  changeOverYears: (years: number, unit: string) =>
    `Change over ${years} ${years === 1 ? 'year' : 'years'}${unit === '' ? '' : `, ${unit}`}`,
  changeOnYearEarlier: (unit: string) =>
    `Change on a year earlier${unit === '' ? '' : `, ${unit}`}`,

  describeMap: (indicatorName: string) => `World map coloured by ${indicatorName}`,
  mapZoom: 'Map zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  showWorld: 'Show the whole world',

  resizeSheet: 'Drag to change the width of the panel',
  closeSheet: (country: string) => `Close the ${country} sheet`,
  noIndicatorData: 'No data for this indicator',
  noPeriodData: 'No data for this period',
  noChangeData: 'Not enough data to show the change',
  neighbours: 'Neighbours',
  otherIndicators: 'Other indicators',
  latestQuarter: 'latest quarter',
  onYearEarlier: (unit: string) => `${unit} on a year earlier`.trim(),

  chartFrequency: 'Chart frequency',
  annual: 'Annual',
  quarterly: 'Quarterly',
  quarterlyNote:
    'National quarterly figures, not seasonally adjusted. Compare a quarter with the same quarter a year earlier.',
  yearShownFor: (title: string) => `Year shown for ${title}`,
  quarterShownFor: (title: string) => `Quarter shown for ${title}`,
  valueInPeriod: (value: string, period: string) => `${value} in ${period}`,
  peakInPeriod: (value: string, period: string) => `a peak of ${value} in ${period}`,
  noDataFor: (name: string) => `${name}: no data`,
  noDataIn: (name: string, period: string) => `${name}: no data in ${period}`,
  noFigure: 'no figure',
  noFigureThisYear: (name: string) => `${name}: no figure for this year`,
  bridgedYears: 'Dotted: no figure for those years',
  bridgedQuarters: 'Dotted: no figure for those quarters',
  withYearEarlier: (current: string, value: string | null) =>
    value === null ? `${current}, no figure a year earlier` : `${current}, ${value} a year earlier`,
  describeCountryChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country}, ${from} to ${to}.`,
  describeWorldChart: ({ title, country, from, to }: ChartPhrase) =>
    `${title}, ${country} and the world, ${from} to ${to}.`,
};

export type Messages = typeof en;
