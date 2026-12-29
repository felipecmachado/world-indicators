import { isOutputStyle, isProductId } from '../../indicators/lens';
import type {
  BalanceId,
  IndicatorId,
  OutputId,
  OutputStyle,
  TotalId,
  ValueStyle,
} from '../../indicators/types';
import { EXPLANATIONS_ES } from '../explanations/es';
import { BAR_ES } from '../bar/es';
import { createHeadlineEs } from '../headlines/es';
import {
  findScale,
  type AmountScale,
  type BetterSide,
  type ChangeEndPhrase,
  type Direction,
  type HeadlineGrammar,
  type OutputTurn,
  type PlaceBefore,
  type RankEnd,
  type PeerRankPhrase,
  type RankPhrase,
  type SharePhrase,
} from '../phrases';
import { countYearsEs, PLACES_ES } from '../places/es';
import { PEERS_ES } from '../peers/es';
import { REPORT_ES } from '../report/es';
import { POSITIVE_PERCENT, withArticle } from '../spanishArticle';
import { STATUSES_ES } from '../statuses/es';
import type { Messages } from './en';

type Article = 'el' | 'la';

interface NounWords {
  noun: string;
  article: Article;
}

interface MoveWords extends NounWords {
  verb: string;
}

interface BalanceSide extends MoveWords {
  measure: string;
}

interface BalanceWords {
  subject: string;
  evenly: string;
  sides: Record<Direction, BalanceSide>;
}

interface Grammar {
  article: Article;
  subject: string;
  moves: Record<Direction, MoveWords>;
}

const RISE_AND_FALL: Record<Direction, MoveWords> = {
  rise: { verb: 'subió', noun: 'aumento', article: 'el' },
  fall: { verb: 'bajó', noun: 'caída', article: 'la' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: { verb: 'creció', noun: 'crecimiento', article: 'el' },
  fall: { verb: 'se contrajo', noun: 'contracción', article: 'la' },
};
const POPULATION_MOVES: Record<Direction, MoveWords> = {
  rise: GROWTH.rise,
  fall: { verb: 'disminuyó', noun: 'disminución', article: 'la' },
};
const UNEMPLOYMENT: Grammar = { article: 'el', subject: 'desempleo', moves: RISE_AND_FALL };
const GDP_PER_CAPITA: Grammar = { article: 'el', subject: 'PIB per cápita', moves: GROWTH };
const INFLATION: Grammar = { article: 'la', subject: 'inflación', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = {
  article: 'la',
  subject: 'esperanza de vida',
  moves: RISE_AND_FALL,
};
const GDP: Grammar = { article: 'el', subject: 'PIB', moves: GROWTH };
const POVERTY: Grammar = { article: 'la', subject: 'tasa de pobreza', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { article: 'el', subject: 'índice de Gini', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = {
  article: 'la',
  subject: 'tasa de homicidios',
  moves: RISE_AND_FALL,
};
const OLDER_PEOPLE_WITH_PENSION: Grammar = {
  article: 'la',
  subject: 'proporción de personas mayores con pensión',
  moves: RISE_AND_FALL,
};
const POPULATION: Grammar = { article: 'la', subject: 'población', moves: POPULATION_MOVES };
const FERTILITY: Grammar = { article: 'la', subject: 'tasa de fecundidad', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { article: 'la', subject: 'edad mediana', moves: RISE_AND_FALL };
const YOUTH_UNEMPLOYMENT: Grammar = {
  article: 'el',
  subject: 'desempleo juvenil',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_LABOUR_FORCE: Grammar = {
  article: 'la',
  subject: 'participación de las mujeres en la fuerza de trabajo',
  moves: RISE_AND_FALL,
};
const INFANT_MORTALITY: Grammar = {
  article: 'la',
  subject: 'tasa de mortalidad infantil',
  moves: RISE_AND_FALL,
};
const HEALTH_SPENDING: Grammar = {
  article: 'el',
  subject: 'gasto en salud como proporción del PIB',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_PARLIAMENT: Grammar = {
  article: 'la',
  subject: 'proporción de mujeres en el parlamento',
  moves: RISE_AND_FALL,
};
const AGED_65: Grammar = {
  article: 'la',
  subject: 'proporción de personas de 65 años o más',
  moves: RISE_AND_FALL,
};
const CO2: Grammar = { article: 'la', subject: 'emisión de CO2 por persona', moves: RISE_AND_FALL };
const OIL: Grammar = { article: 'la', subject: 'producción de petróleo', moves: RISE_AND_FALL };
const GAS: Grammar = { article: 'la', subject: 'producción de gas natural', moves: RISE_AND_FALL };
const COAL: Grammar = { article: 'la', subject: 'producción de carbón', moves: RISE_AND_FALL };
const ELECTRICITY: Grammar = {
  article: 'la',
  subject: 'generación de electricidad por persona',
  moves: RISE_AND_FALL,
};
const WHEAT: Grammar = { article: 'la', subject: 'producción de trigo', moves: RISE_AND_FALL };
const RICE: Grammar = { article: 'la', subject: 'producción de arroz', moves: RISE_AND_FALL };
const SOYBEAN: Grammar = { article: 'la', subject: 'producción de soja', moves: RISE_AND_FALL };
const COFFEE: Grammar = { article: 'la', subject: 'producción de café verde', moves: RISE_AND_FALL };
const BEEF: Grammar = {
  article: 'la',
  subject: 'producción de carne de vacuno y de búfalo',
  moves: RISE_AND_FALL,
};
const INTERNET_USERS: Grammar = {
  article: 'la',
  subject: 'proporción de usuarios de internet',
  moves: RISE_AND_FALL,
};
const PUBLIC_EMPLOYEES: Grammar = {
  article: 'la',
  subject: 'proporción de empleados del sector público',
  moves: RISE_AND_FALL,
};
const JOBS_EXPOSED_TO_AI: Grammar = {
  article: 'la',
  subject: 'proporción de empleos expuestos a la IA generativa',
  moves: RISE_AND_FALL,
};
const GDP_TOTAL: Grammar = { article: 'el', subject: 'PIB', moves: RISE_AND_FALL };
const GDP_PER_CAPITA_PPP: Grammar = {
  article: 'el',
  subject: 'PIB per cápita en paridad del poder adquisitivo',
  moves: RISE_AND_FALL,
};
const BIG_MAC_PRICE: Grammar = {
  article: 'el',
  subject: 'precio del Big Mac',
  moves: RISE_AND_FALL,
};
const BIG_MACS_PER_GDP: Grammar = {
  article: 'el',
  subject: 'PIB per cápita medido en Big Macs',
  moves: RISE_AND_FALL,
};
const REAL_HOUSE_PRICES: Grammar = {
  article: 'el',
  subject: 'precio real de la vivienda',
  moves: RISE_AND_FALL,
};
const HOUSE_PRICES_TO_INCOME: Grammar = {
  article: 'el',
  subject: 'precio de la vivienda frente a los ingresos',
  moves: RISE_AND_FALL,
};
const HOUSEHOLD_CONSUMPTION: Grammar = {
  article: 'el',
  subject: 'consumo de los hogares por persona',
  moves: RISE_AND_FALL,
};
const INVESTMENT: Grammar = {
  article: 'la',
  subject: 'inversión como proporción del PIB',
  moves: RISE_AND_FALL,
};
const SAVINGS: Grammar = {
  article: 'el',
  subject: 'ahorro como proporción del PIB',
  moves: RISE_AND_FALL,
};
const GOVERNMENT_CONSUMPTION: Grammar = {
  article: 'el',
  subject: 'consumo público como proporción del PIB',
  moves: RISE_AND_FALL,
};
const PENSION_SPENDING: Grammar = {
  article: 'el',
  subject: 'gasto público en pensiones de vejez como proporción del PIB',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT: Grammar = {
  article: 'la',
  subject: 'deuda del gobierno central en dólares',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT_TO_GDP: Grammar = {
  article: 'la',
  subject: 'deuda del gobierno central como proporción del PIB',
  moves: RISE_AND_FALL,
};
const AGRICULTURE_SHARE: Grammar = {
  article: 'la',
  subject: 'participación de la agricultura en el PIB',
  moves: RISE_AND_FALL,
};
const MANUFACTURING_SHARE: Grammar = {
  article: 'la',
  subject: 'participación de la industria manufacturera en el PIB',
  moves: RISE_AND_FALL,
};
const SERVICES_SHARE: Grammar = {
  article: 'la',
  subject: 'participación de los servicios en el PIB',
  moves: RISE_AND_FALL,
};
const AIR_PASSENGERS: Grammar = {
  article: 'el',
  subject: 'tráfico de las aerolíneas del país',
  moves: RISE_AND_FALL,
};
const TRADE: Grammar = {
  article: 'el',
  subject: 'comercio exterior como proporción del PIB',
  moves: RISE_AND_FALL,
};
const EXPORTS: Grammar = {
  article: 'la',
  subject: 'exportación de bienes y servicios como proporción del PIB',
  moves: RISE_AND_FALL,
};
const FOREIGN_INVESTMENT: Grammar = {
  article: 'la',
  subject: 'inversión extranjera directa neta como proporción del PIB',
  moves: RISE_AND_FALL,
};
const CURRENT_ACCOUNT: Grammar = {
  article: 'el',
  subject: 'saldo por cuenta corriente como proporción del PIB',
  moves: RISE_AND_FALL,
};
const REMITTANCES: Grammar = {
  article: 'la',
  subject: 'entrada de remesas como proporción del PIB',
  moves: RISE_AND_FALL,
};
const HIGH_TECH_EXPORTS: Grammar = {
  article: 'la',
  subject: 'participación de la alta tecnología en las exportaciones de manufacturas',
  moves: RISE_AND_FALL,
};
const ICT_SERVICE_EXPORTS: Grammar = {
  article: 'la',
  subject: 'participación de las TIC en las exportaciones de servicios',
  moves: RISE_AND_FALL,
};
const PRIVATE_CREDIT: Grammar = {
  article: 'el',
  subject: 'crédito al sector privado como proporción del PIB',
  moves: RISE_AND_FALL,
};
const MARKET_CAPITALISATION: Grammar = {
  article: 'el',
  subject: 'valor bursátil de las empresas cotizadas como proporción del PIB',
  moves: RISE_AND_FALL,
};
const BANK_BRANCHES: Grammar = {
  article: 'el',
  subject: 'número de sucursales bancarias',
  moves: RISE_AND_FALL,
};
const ATMS: Grammar = {
  article: 'el',
  subject: 'número de cajeros automáticos',
  moves: RISE_AND_FALL,
};
const CHILD_MORTALITY: Grammar = {
  article: 'la',
  subject: 'tasa de mortalidad de menores de 5 años',
  moves: RISE_AND_FALL,
};
const MATERNAL_MORTALITY: Grammar = {
  article: 'la',
  subject: 'razón de mortalidad materna',
  moves: RISE_AND_FALL,
};
const MEASLES_IMMUNISATION: Grammar = {
  article: 'la',
  subject: 'cobertura de vacunación contra el sarampión',
  moves: RISE_AND_FALL,
};
const TUBERCULOSIS: Grammar = {
  article: 'la',
  subject: 'incidencia de la tuberculosis',
  moves: RISE_AND_FALL,
};
const UNDERNOURISHMENT: Grammar = {
  article: 'la',
  subject: 'subalimentación',
  moves: RISE_AND_FALL,
};
const OVERWEIGHT: Grammar = {
  article: 'la',
  subject: 'proporción de adultos con sobrepeso',
  moves: RISE_AND_FALL,
};
const GOVERNMENT_HEALTH_SPENDING: Grammar = {
  article: 'el',
  subject: 'gasto público como proporción del gasto en salud',
  moves: RISE_AND_FALL,
};
const OUT_OF_POCKET_HEALTH_SPENDING: Grammar = {
  article: 'el',
  subject: 'gasto de bolsillo como proporción del gasto en salud',
  moves: RISE_AND_FALL,
};
const HEALTH_COVERAGE: Grammar = {
  article: 'la',
  subject: 'proporción de personas con cobertura de salud pública u obligatoria',
  moves: RISE_AND_FALL,
};
const DRINKING_WATER: Grammar = {
  article: 'la',
  subject: 'proporción de personas con agua potable básica',
  moves: RISE_AND_FALL,
};
const SANITATION: Grammar = {
  article: 'la',
  subject: 'proporción de personas con saneamiento básico',
  moves: RISE_AND_FALL,
};
const CANCER_DEATH_RATE: Grammar = {
  article: 'la',
  subject: 'tasa de mortalidad por cáncer',
  moves: RISE_AND_FALL,
};
const SUICIDE_RATE: Grammar = { article: 'la', subject: 'tasa de suicidio', moves: RISE_AND_FALL };
const ALCOHOL_CONSUMPTION: Grammar = {
  article: 'el',
  subject: 'consumo de alcohol por persona',
  moves: RISE_AND_FALL,
};
const POPULATION_DENSITY: Grammar = {
  article: 'la',
  subject: 'densidad de población',
  moves: RISE_AND_FALL,
};
const URBAN_POPULATION: Grammar = {
  article: 'la',
  subject: 'proporción de personas en zonas urbanas',
  moves: RISE_AND_FALL,
};
const ADOLESCENT_FERTILITY: Grammar = {
  article: 'la',
  subject: 'tasa de fecundidad adolescente',
  moves: RISE_AND_FALL,
};
const BIRTH_RATE: Grammar = { article: 'la', subject: 'tasa de natalidad', moves: RISE_AND_FALL };
const DEATH_RATE: Grammar = { article: 'la', subject: 'tasa de mortalidad', moves: RISE_AND_FALL };
const NET_MIGRATION: Grammar = {
  article: 'el',
  subject: 'saldo migratorio',
  moves: RISE_AND_FALL,
};
const IMMIGRANTS: Grammar = {
  article: 'la',
  subject: 'proporción de inmigrantes en la población',
  moves: RISE_AND_FALL,
};
const AGED_0_TO_14: Grammar = {
  article: 'la',
  subject: 'proporción de personas de 0 a 14 años',
  moves: RISE_AND_FALL,
};
const ELECTRICITY_ACCESS: Grammar = {
  article: 'la',
  subject: 'proporción de personas con acceso a la electricidad',
  moves: RISE_AND_FALL,
};
const CO2_EMISSIONS: Grammar = { article: 'la', subject: 'emisión de CO2', moves: RISE_AND_FALL };
const GREENHOUSE_GASES: Grammar = {
  article: 'la',
  subject: 'emisión de gases de efecto invernadero por persona, en CO2 equivalente,',
  moves: RISE_AND_FALL,
};
const TEMPERATURE: Grammar = {
  article: 'la',
  subject: 'temperatura media',
  moves: RISE_AND_FALL,
};
const TEMPERATURE_AGAINST_AVERAGE: Grammar = {
  article: 'la',
  subject: 'diferencia respecto a la temperatura media de 1991–2020',
  moves: RISE_AND_FALL,
};
const AIR_POLLUTION: Grammar = {
  article: 'la',
  subject: 'exposición a la contaminación del aire por PM2,5',
  moves: RISE_AND_FALL,
};
const ELECTRIC_CAR_SALES: Grammar = {
  article: 'la',
  subject: 'proporción de eléctricos e híbridos enchufables en las ventas de automóviles nuevos',
  moves: RISE_AND_FALL,
};
const FRESHWATER_WITHDRAWALS: Grammar = {
  article: 'la',
  subject: 'extracción de agua dulce como proporción del agua renovable del propio país',
  moves: RISE_AND_FALL,
};
const FOREST_AREA: Grammar = {
  article: 'la',
  subject: 'proporción de tierra cubierta por bosques',
  moves: RISE_AND_FALL,
};
const PROTECTED_AREAS: Grammar = {
  article: 'la',
  subject: 'proporción de tierra y mar bajo protección',
  moves: RISE_AND_FALL,
};
const AGRICULTURAL_LAND: Grammar = {
  article: 'la',
  subject: 'proporción de tierra dedicada a la agricultura y la ganadería',
  moves: RISE_AND_FALL,
};
const ARABLE_LAND: Grammar = {
  article: 'la',
  subject: 'proporción de tierra cultivable',
  moves: RISE_AND_FALL,
};
const CEREAL_YIELD: Grammar = {
  article: 'el',
  subject: 'rendimiento de los cereales',
  moves: RISE_AND_FALL,
};
const MOBILE_SUBSCRIPTIONS: Grammar = {
  article: 'el',
  subject: 'número de líneas de telefonía móvil',
  moves: RISE_AND_FALL,
};
const BROADBAND_SUBSCRIPTIONS: Grammar = {
  article: 'el',
  subject: 'número de suscripciones a banda ancha fija',
  moves: RISE_AND_FALL,
};
const SECURE_SERVERS: Grammar = {
  article: 'el',
  subject: 'número de servidores seguros de internet',
  moves: RISE_AND_FALL,
};
const SAME_SEX_MARRIAGE: Grammar = {
  article: 'la',
  subject: 'parte de las personas que viven donde el matrimonio entre personas del mismo sexo es legal',
  moves: RISE_AND_FALL,
};
const CANNABIS: Grammar = {
  article: 'la',
  subject: 'parte de las personas que viven donde el cannabis para uso adulto es legal',
  moves: RISE_AND_FALL,
};
const MEDICAL_CANNABIS: Grammar = {
  article: 'la',
  subject: 'parte de las personas que viven donde el cannabis es legal con receta médica',
  moves: RISE_AND_FALL,
};
const SCIENTIFIC_ARTICLES: Grammar = {
  article: 'la',
  subject: 'producción de artículos científicos',
  moves: RISE_AND_FALL,
};
const WORKING_AGE_POPULATION: Grammar = {
  article: 'la',
  subject: 'proporción de personas de 15 a 64 años',
  moves: RISE_AND_FALL,
};
const OLD_AGE_DEPENDENCY: Grammar = {
  article: 'la',
  subject: 'tasa de dependencia de personas mayores',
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
  'gdp-per-capita': { article: 'el', subject: 'PIB per cápita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': {
    article: 'el',
    subject: 'crecimiento del PIB per cápita',
    moves: RISE_AND_FALL,
  },
  'gdp-growth': { article: 'el', subject: 'crecimiento del PIB', moves: RISE_AND_FALL },
  'population-growth': {
    article: 'el',
    subject: 'crecimiento de la población',
    moves: RISE_AND_FALL,
  },
};

const PLACE_GRAMMAR: Partial<Record<IndicatorId, Grammar>> = {
  'air-passengers': { article: 'el', subject: 'tráfico aéreo de pasajeros', moves: RISE_AND_FALL },
  'freshwater-withdrawals': {
    article: 'la',
    subject: 'extracción de agua dulce como proporción del agua renovable de cada país',
    moves: RISE_AND_FALL,
  },
};

const OUTPUT_UNITS: Record<OutputStyle, string> = {
  'barrels-a-day': 'barriles al día',
  'cubic-metres': 'm³',
  'coal-tonnes': 'toneladas',
  'farm-tonnes': 'toneladas',
  'us-dollars': '',
  passengers: 'pasajeros',
  people: 'personas',
  'co2-tonnes': 'toneladas',
  articles: 'artículos',
};
const PEOPLE_SCALES: readonly AmountScale[] = [
  { from: 1e9, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
  { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
  { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
];
const OUTPUT_SCALES: Record<OutputStyle, readonly AmountScale[]> = {
  'barrels-a-day': [
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  'cubic-metres': [
    { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' mil millones' },
    { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' mil millones' },
    { from: 0.0015, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 0.0009995, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' millón' },
    { from: 1e-6, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
  ],
  'coal-tonnes': [
    { from: 99950, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  'farm-tonnes': [
    { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
    { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 1, unit: '' },
  ],
  'us-dollars': [
    { from: 9.995e12, divisor: 1e12, minDecimals: 1, maxDecimals: 1, unit: ' billones' },
    { from: 0.9995e12, divisor: 1e12, minDecimals: 2, maxDecimals: 2, unit: ' billones' },
    { from: 99.95e9, divisor: 1e9, minDecimals: 0, maxDecimals: 0, unit: ' mil millones' },
    { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' mil millones' },
    { from: 1.5e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 0, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millón' },
  ],
  passengers: [
    { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' mil millones' },
    { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  people: PEOPLE_SCALES,
  'co2-tonnes': [
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' mil millones' },
    { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 0.01, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  articles: [
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
    { from: 0, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: '' },
  ],
};
const TAKES_DE = /mill(ón|ones)$/;
const BALANCE_WORDS: Record<BalanceId, BalanceWords> = {
  'current-account': {
    subject: 'La cuenta corriente',
    evenly: 'La cuenta corriente estuvo equilibrada',
    sides: {
      rise: {
        verb: 'tuvo un superávit del',
        measure: 'del PIB',
        noun: 'superávit',
        article: 'el',
      },
      fall: { verb: 'tuvo un déficit del', measure: 'del PIB', noun: 'déficit', article: 'el' },
    },
  },
  'net-migration': {
    subject: 'La migración',
    evenly: 'Las llegadas y las salidas quedaron prácticamente igualadas',
    sides: {
      rise: {
        verb: 'sumó',
        measure: 'personas por cada 1000 habitantes',
        noun: 'ganancia',
        article: 'la',
      },
      fall: {
        verb: 'restó',
        measure: 'personas por cada 1000 habitantes',
        noun: 'pérdida',
        article: 'la',
      },
    },
  },
  'temperature-against-average': {
    subject: 'La temperatura',
    evenly: 'La temperatura fue prácticamente igual a la media de 1991–2020',
    sides: {
      rise: {
        verb: 'estuvo',
        measure: 'por encima de la media de 1991–2020',
        noun: 'desviación hacia arriba',
        article: 'la',
      },
      fall: {
        verb: 'estuvo',
        measure: 'por debajo de la media de 1991–2020',
        noun: 'desviación hacia abajo',
        article: 'la',
      },
    },
  },
};
const WORLD_TOTALS: Record<TotalId, string> = {
  gdp: 'del PIB mundial',
  'air-passengers': 'del total mundial',
  population: 'de la población mundial',
  'co2-emissions': 'de las emisiones mundiales',
  'scientific-articles': 'del total mundial',
};
const TURN_WORDS: Record<OutputTurn, string> = {
  started: 'a producir',
  stopped: 'de producir',
};
const LEVEL_WORDS: Record<RankEnd, Record<Article, string>> = {
  highest: { el: 'más alto', la: 'más alta' },
  lowest: { el: 'más bajo', la: 'más baja' },
};
const OPENING_ARTICLES: Record<Article, string> = { el: 'El', la: 'La' };
const INDEFINITE_ARTICLES: Record<Article, string> = { el: 'un', la: 'una' };
const ORDINAL_SIGNS: Record<Article, string> = { el: '.º', la: '.ª' };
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
  'per-100k': 'por cada 100.000 habitantes',
  'per-100k-adults': 'por cada 100.000 adultos',
  'per-1000-births': 'por cada 1000 nacidos vivos',
  'per-100k-births': 'por cada 100.000 nacidos vivos',
  'per-1000': 'por cada 1000 habitantes',
  'per-1000-women': 'por cada 1000 mujeres',
  'per-100': 'por cada 100 habitantes',
  'per-100-working-age': 'por cada 100 personas de 15 a 64 años',
  'per-million': 'por cada millón de habitantes',
  'per-km2': 'personas por km²',
  litres: 'litros',
  births: 'hijos por mujer',
  tonnes: 'toneladas',
  micrograms: 'µg/m³',
  'kg-per-hectare': 'kg por hectárea',
  kwh: 'kWh',
  burgers: 'hamburguesas',
  'dollar-amount': '',
  ...OUTPUT_UNITS,
};
const CHANGE_UNITS: Record<ValueStyle, string> = {
  ...VALUE_UNITS,
  percent: 'puntos',
  years: 'años',
  degrees: '°C',
  index: 'puntos',
  'index-2010': 'puntos',
  'index-2015': 'puntos',
};
const ONE_UNIT: Partial<Record<ValueStyle, string>> = {
  percent: 'punto',
  years: 'año',
  index: 'punto',
  'index-2010': 'punto',
  'index-2015': 'punto',
  litres: 'litro',
  tonnes: 'tonelada',
};
const LIST = new Intl.ListFormat('es');

function nameOutputUnit(style: OutputStyle, value: number): string {
  const unit = OUTPUT_UNITS[style];
  const word = findScale(OUTPUT_SCALES[style], value)?.unit ?? '';
  return unit !== '' && TAKES_DE.test(word) ? `de ${unit}` : unit;
}

function describeShare({ value, isBelow }: SharePhrase, id: OutputId): string {
  const world = isProductId(id) ? 'de la producción mundial' : WORLD_TOTALS[id];
  return `${isBelow ? 'menos del' : 'el'} ${value} ${world}`;
}

function openSentence({ article, subject }: Grammar): string {
  return `${OPENING_ARTICLES[article]} ${subject}`;
}

function getPlaceSubject(indicatorId: IndicatorId): string {
  const { article, subject } = PLACE_GRAMMAR[indicatorId] ?? CHANGE_GRAMMAR[indicatorId];
  return `${article} ${subject}`;
}

function describeSize(size: string): string {
  return POSITIVE_PERCENT.test(size) ? `un ${size}` : size;
}

const HEADLINE_GRAMMAR: HeadlineGrammar = {
  openChange: (indicatorId) =>
    openSentence(PLACE_GRAMMAR[indicatorId] ?? CHANGE_GRAMMAR[indicatorId]),
  openLevel: (indicatorId) => openSentence(PLACE_GRAMMAR[indicatorId] ?? GRAMMAR[indicatorId]),
  getMoveVerb: (indicatorId, direction) => CHANGE_GRAMMAR[indicatorId].moves[direction].verb,
  getGrowthVerb: (indicatorId, direction) => GRAMMAR[indicatorId].moves[direction].verb,
};

function describeBefore(indicatorId: IndicatorId, before: PlaceBefore): string {
  const { kind, direction, size, years } = before;
  const span = years === 1 ? 'el año anterior' : `los ${countYearsEs(years)} anteriores`;
  const { noun, article } = CHANGE_GRAMMAR[indicatorId].moves[direction];
  switch (kind) {
    case 'steady':
      return `después de mantenerse estable en ${span}`;
    case 'turned':
      return `después de ${article === 'la' ? 'una' : 'un'} ${noun} ${withArticle('de', size)} en ${span}`;
    case 'similar':
      return `casi al mismo ritmo que en ${span} (${size})`;
    default:
      return `más ${kind === 'slower' ? 'lento' : 'rápido'} que en ${span} (${size})`;
  }
}

function describePlace(position: number, article: Article): string {
  return position === 1 ? article : `${article} ${position}${ORDINAL_SIGNS[article]}`;
}

function describeRivals(rank: RankPhrase): string {
  const { isSurveyOnly, isWithoutEstimates, isProducersOnly, isEuroAreaOnce } = rank;
  if (isProducersOnly) return 'países productores';
  if (isEuroAreaOnce) return 'países, contando la zona del euro como uno solo';
  if (isWithoutEstimates) return 'países, sin contar las estimaciones';
  return isSurveyOnly ? 'países con datos de encuestas' : 'países';
}

function describeTie(tiedWith: number): string {
  if (tiedWith === 0) return '';
  return tiedWith === 1 ? ', en empate con otro país' : `, en empate con otros ${tiedWith}`;
}

function describeRank(rank: RankPhrase, article: Article, superlative: string): string {
  const place = `${describePlace(rank.position, article)} ${superlative}`;
  return `${place} entre ${rank.total} ${describeRivals(rank)}${describeTie(rank.tiedWith)}`;
}

function describePeerSuperlative(phrase: PeerRankPhrase): string {
  const { indicatorId, kind, end, direction, position } = phrase;
  if (kind === 'change' || kind === 'growth') {
    const { noun, article } = (kind === 'change' ? CHANGE_GRAMMAR : GRAMMAR)[indicatorId].moves[direction];
    return `${describePlace(position, article)} mayor ${noun}`;
  }
  const { article } = GRAMMAR[indicatorId];
  const superlative = kind === 'amount' ? 'mayor' : LEVEL_WORDS[end][article];
  return `${describePlace(position, article)} ${superlative}`;
}

function describePeerPlace(phrase: PeerRankPhrase): string {
  const { indicatorId, direction, tiedWith, total, compared, isOnly } = phrase;
  const scope =
    total === compared
      ? `entre los ${total} países comparados abajo`
      : `entre ${total} de los ${compared} países comparados abajo`;
  if (isOnly) return `El único con ${CHANGE_GRAMMAR[indicatorId].moves[direction].noun} ${scope}.`;
  const place = describePeerSuperlative(phrase);
  return `${place.charAt(0).toUpperCase()}${place.slice(1)} ${scope}${describeTie(tiedWith)}.`;
}

function describeMoveRank(rank: RankPhrase, { noun, article }: NounWords): string {
  if (!rank.isBehindMost) return describeRank(rank, article, `mayor ${noun}`);
  const smaller = `${INDEFINITE_ARTICLES[article]} ${noun} menor que ${article}`;
  return `${smaller} de ${rank.position - 1} de los ${rank.total} ${describeRivals(rank)}`;
}

function describeEnd(preposition: string, { value, period }: ChangeEndPhrase): string {
  const end = withArticle(preposition, value);
  return period === null ? end : `${end} en ${period}`;
}

function describeEnds(from: ChangeEndPhrase | null, to: ChangeEndPhrase): string {
  if (from === null) return `hasta ${to.value}${to.period === null ? '' : ` en ${to.period}`}`;
  return `${describeEnd('de', from)} ${describeEnd('a', to)}`;
}

function describeMarkedYears(estimatedPeriods: readonly string[]): string {
  return estimatedPeriods.length > 1
    ? 'La fuente marca los dos datos como estimados o provisionales.'
    : `La fuente marca el dato de ${estimatedPeriods[0]} como estimado o provisional.`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  const periods = estimatedPeriods.length > 1 ? 'esos años' : estimatedPeriods[0];
  return `No hay datos de encuestas nacionales para ${periods}.`;
}

const CHANGE_COLORS: Record<BetterSide, string> = {
  up: 'el verde es una subida y el rojo es una bajada',
  down: 'el verde es una bajada y el rojo es una subida',
  neither: 'el ocre es una subida y el azul es una bajada',
};
const SIDE_COLORS: Record<BetterSide, [low: string, high: string]> = {
  up: ['rojo', 'verde'],
  down: ['verde', 'rojo'],
  neither: ['azul', 'ocre'],
};

export const es: Messages = {
  language: 'es',
  locale: 'es',
  brand: 'Indicadores Mundiales',
  quarterLetter: 'T',
  units: {
    currency: 'US$\u00a0',
    internationalCurrency: 'Int$\u00a0',
    percent: '\u00a0%', thousand: '\u00a0mil',
    years: ' años',
    degrees: '\u00a0°C',
  },
  getValueUnit: (style, value) =>
    isOutputStyle(style) ? nameOutputUnit(style, value) : VALUE_UNITS[style],
  getChangeUnit: (style) => CHANGE_UNITS[style],
  getSizeUnit: (style, size) => (size === 1 && ONE_UNIT[style]) || CHANGE_UNITS[style],
  outputScales: OUTPUT_SCALES,
  dollarThresholdScales: [
    { from: 2e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: ' billones' },
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: ' billón' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: ' mil millones' },
  ],
  dollarTickScales: [
    { from: 2e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: '\u00a0billones' },
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: '\u00a0billón' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: '\u00a0mM' },
  ],
  populationScales: PEOPLE_SCALES,

  indicators: {
    unemployment: {
      name: 'Desempleo',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa paro desocupación',
    },
    'unemployment-quarterly': {
      name: 'Desempleo trimestral',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa último trimestre paro desocupación trimestral',
    },
    'youth-unemployment': {
      name: 'Desempleo juvenil',
      unit: '% de la fuerza de trabajo de 15 a 24 años',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa paro jóvenes desocupación juventud',
    },
    'women-in-labour-force': {
      name: 'Mujeres en la fuerza de trabajo',
      unit: '% de las mujeres de 15 años o más',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'participación femenina laboral empleo género',
    },
    'public-employees': {
      name: 'Empleados del sector público',
      unit: '% de todas las personas ocupadas',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'funcionarios trabajadores gobierno estado',
    },
    'jobs-exposed-to-ai': {
      name: 'Empleos expuestos a la IA generativa',
      unit: '% de todas las personas ocupadas',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'inteligencia artificial GenAI ChatGPT automatización trabajo ocupaciones profesiones',
    },
    gdp: {
      name: 'PIB',
      unit: 'cuota del PIB mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'producto interno interior bruto tamaño de la economía total',
    },
    'gdp-per-capita': {
      name: 'PIB per cápita',
      unit: 'US$ corrientes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'producto interno interior bruto renta ingreso',
    },
    'gdp-per-capita-ppp': {
      name: 'PIB per cápita, PPA',
      unit: 'dólares internacionales corrientes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'paridad del poder adquisitivo producto interno interior bruto renta ingreso',
    },
    'gdp-per-capita-growth': {
      name: 'Crecimiento del PIB per cápita',
      unit: 'variación anual en %',
      low: 'En contracción',
      high: 'En crecimiento',
      keywords: 'producto interno interior bruto',
    },
    'gdp-growth': {
      name: 'Crecimiento del PIB',
      unit: 'variación anual en %',
      low: 'En contracción',
      high: 'En crecimiento',
      keywords: 'producto interno interior bruto',
    },
    inflation: {
      name: 'Inflación',
      unit: 'precios al consumidor, % anual',
      low: 'Menor',
      high: 'Mayor',
      keywords: '',
    },
    'big-mac-price': {
      name: 'Precio del Big Mac',
      unit: 'índice de The Economist, US$ al tipo de cambio de mercado, que influye tanto como el precio de la hamburguesa',
      low: 'Más bajo',
      high: 'Más alto',
      keywords: "McDonald's hamburguesa tipo de cambio moneda divisa coste de vida",
    },
    'big-macs-per-gdp-per-person': {
      name: 'PIB per cápita en Big Macs',
      unit: 'Big Macs al año que compraría el PIB per cápita (la economía dividida entre los habitantes, no un salario)',
      low: 'Menos',
      high: 'Más',
      keywords: "McDonald's hamburguesa poder adquisitivo de compra",
    },
    'real-house-prices': {
      name: 'Precio real de la vivienda',
      unit: 'índice del precio de la vivienda, sin la inflación, 2010 = 100',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'casa casas inmuebles piso departamento inmobiliario residencial costo de vida',
    },
    'house-prices-to-income': {
      name: 'Precio de la vivienda frente a los ingresos',
      unit: 'índice del precio de la vivienda dividido entre los ingresos por persona, 2015 = 100',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'casa casas inmuebles piso departamento asequible renta salario costo de vida',
    },
    'household-consumption': {
      name: 'Consumo de los hogares por persona',
      unit: 'US$ constantes de 2015',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'gasto familias privado per cápita',
    },
    investment: {
      name: 'Inversión',
      unit: 'formación bruta de capital, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa maquinaria obras infraestructura',
    },
    savings: {
      name: 'Ahorro',
      unit: 'ahorro bruto, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa nacional',
    },
    'government-consumption': {
      name: 'Consumo público',
      unit: 'gasto de consumo final del gobierno, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'estado administración',
    },
    'pension-spending': {
      name: 'Gasto público en pensiones de vejez',
      unit: 'prestaciones en dinero para la vejez, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'jubilaciones jubilados mayores gobierno estado seguridad social',
    },
    'central-government-debt': {
      name: 'Deuda del gobierno central',
      unit: 'deuda bruta a fin de año, US$ corrientes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'pública federal nacional soberana gubernamental endeudamiento dólares tesoro bonos',
    },
    'central-government-debt-to-gdp': {
      name: 'Deuda del gobierno central, % del PIB',
      unit: 'deuda bruta a fin de año, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'pública federal nacional soberana gubernamental endeudamiento relación tesoro bonos',
    },
    'agriculture-share': {
      name: 'Agricultura en el PIB',
      unit: 'valor añadido, incluye ganadería, silvicultura y pesca, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'agropecuario ganadería sector primario participación',
    },
    'manufacturing-share': {
      name: 'Industria manufacturera en el PIB',
      unit: 'valor añadido, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'manufacturas fábricas sector secundario participación',
    },
    'services-share': {
      name: 'Servicios en el PIB',
      unit: 'valor añadido, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'sector terciario participación',
    },
    'air-passengers': {
      name: 'Pasajeros aéreos',
      unit: 'cuota de los pasajeros del mundo, según el país de registro de la aerolínea',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'aviación avión vuelos transporte',
    },
    trade: {
      name: 'Comercio exterior',
      unit: 'exportaciones más importaciones, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'apertura bienes servicios',
    },
    exports: {
      name: 'Exportaciones',
      unit: 'bienes y servicios, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'ventas externas',
    },
    'foreign-investment': {
      name: 'Inversión extranjera directa',
      unit: 'entradas netas, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'IED capital externo',
    },
    'current-account': {
      name: 'Saldo por cuenta corriente',
      unit: '% del PIB',
      low: 'Déficit',
      high: 'Superávit',
      keywords: 'superávit déficit balanza de pagos',
    },
    remittances: {
      name: 'Remesas recibidas',
      unit: '% del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'transferencias personales emigrantes migrantes dinero',
    },
    'high-tech-exports': {
      name: 'Exportaciones de alta tecnología',
      unit: '% de las exportaciones de manufacturas',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'electrónica',
    },
    'ict-service-exports': {
      name: 'Exportaciones de servicios de TIC',
      unit: '% de las exportaciones de servicios',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tecnología de la información comunicación software informática telecomunicaciones',
    },
    'private-credit': {
      name: 'Crédito al sector privado',
      unit: 'crédito interno, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'préstamos financiación bancos deuda',
    },
    'market-capitalisation': {
      name: 'Capitalización bursátil',
      unit: 'empresas nacionales cotizadas en bolsa, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'bolsa de valores acciones mercado',
    },
    'bank-branches': {
      name: 'Sucursales bancarias',
      unit: 'sucursales de bancos comerciales por cada 100.000 adultos',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'oficinas agencias acceso a la banca',
    },
    atms: {
      name: 'Cajeros automáticos',
      unit: 'cajeros por cada 100.000 adultos',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'ATM efectivo banco retiro',
    },
    'life-expectancy': {
      name: 'Esperanza de vida',
      unit: 'años al nacer',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'expectativa',
    },
    'infant-mortality': {
      name: 'Mortalidad infantil',
      unit: 'muertes antes del primer año por cada 1000 nacidos vivos, estimaciones de la ONU',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa bebés niños fallecimientos',
    },
    'child-mortality': {
      name: 'Mortalidad de menores de 5 años',
      unit: 'muertes antes de los 5 años por cada 1000 nacidos vivos, estimaciones de la ONU',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa infantil en la niñez niños fallecimientos',
    },
    'maternal-mortality': {
      name: 'Mortalidad materna',
      unit: 'muertes por cada 100.000 nacidos vivos, estimaciones de la ONU',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'razón madres mujeres embarazo parto fallecimientos',
    },
    'measles-immunisation': {
      name: 'Vacunación contra el sarampión',
      unit: '% de los niños de 12 a 23 meses que recibieron una dosis',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'inmunización vacuna cobertura',
    },
    tuberculosis: {
      name: 'Tuberculosis',
      unit: 'casos nuevos y recaídas al año por cada 100.000 habitantes, estimaciones de la OMS',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'TB incidencia enfermedad infección',
    },
    undernourishment: {
      name: 'Subalimentación',
      unit: '% de la población, estimaciones de la FAO',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'hambre desnutrición alimentos comida prevalencia',
    },
    overweight: {
      name: 'Adultos con sobrepeso',
      unit: '% de los adultos con un índice de masa corporal superior a 25, estimaciones de la OMS',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'obesidad exceso de peso IMC prevalencia',
    },
    'health-spending': {
      name: 'Gasto en salud',
      unit: 'gasto corriente, sin edificios ni equipos, % del PIB',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'sanidad sanitario médicos hospitales',
    },
    'government-health-spending': {
      name: 'Gasto público en salud',
      unit: 'pagado con impuestos y seguridad social, % del gasto corriente en salud',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'sanidad sanitario gobierno estado sistema público médicos hospitales',
    },
    'out-of-pocket-health-spending': {
      name: 'Gasto de bolsillo en salud',
      unit: 'pagado directamente por los hogares, % del gasto corriente en salud',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'sanidad sanitario familias desembolso directo médicos',
    },
    'health-coverage': {
      name: 'Cobertura de salud pública u obligatoria',
      unit: '% de las personas cubiertas',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'seguro universal sanidad sistema público gobierno estado',
    },
    'drinking-water': {
      name: 'Agua potable',
      unit: '% de la población que usa al menos servicios básicos',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'acceso abastecimiento suministro',
    },
    sanitation: {
      name: 'Saneamiento',
      unit: '% de la población que usa al menos servicios básicos',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'acceso alcantarillado baño higiene',
    },
    'cancer-death-rate': {
      name: 'Tasa de mortalidad por cáncer',
      unit: 'muertes por cáncer por cada 100.000 habitantes, con ajuste por edad, estimaciones de la OMS',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tumor neoplasia oncología fallecimientos muertes',
    },
    'suicide-rate': {
      name: 'Tasa de suicidio',
      unit: 'suicidios por cada 100.000 habitantes, sin ajuste por edad, estimaciones de la OMS',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'salud mental muertes mortalidad',
    },
    'alcohol-consumption': {
      name: 'Consumo de alcohol',
      unit: 'litros de alcohol puro al año por persona de 15 años o más, estimaciones de la OMS',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'bebidas alcohólicas per cápita',
    },
    poverty: {
      name: 'Pobreza',
      unit: '% de personas con menos de US$\u00a03,00 al día (PPA de 2021)',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'pobres extrema',
    },
    inequality: {
      name: 'Desigualdad (índice de Gini)',
      unit: 'de 0, todos iguales, a 100',
      low: 'Más igualdad',
      high: 'Menos igualdad',
      keywords: 'ingreso renta',
    },
    'homicide-rate': {
      name: 'Tasa de homicidios',
      unit: 'homicidios intencionales por cada 100.000 habitantes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'asesinatos crimen violencia',
    },
    'women-in-parliament': {
      name: 'Mujeres en el parlamento',
      unit: '% de los escaños de la cámara única o baja',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'política género congreso diputadas',
    },
    'older-people-with-pension': {
      name: 'Personas mayores con pensión',
      unit: '% de las personas que superan la edad de jubilación',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'jubilados jubilación vejez tercera edad seguridad social protección',
    },
    population: {
      name: 'Población',
      unit: 'cuota de la población mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'habitantes personas total tamaño demografía',
    },
    'population-growth': {
      name: 'Crecimiento de la población',
      unit: 'variación anual en %',
      low: 'En descenso',
      high: 'En crecimiento',
      keywords: 'demográfico poblacional tasa aumento disminución',
    },
    'population-density': {
      name: 'Densidad de población',
      unit: 'personas por km² de tierra',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'habitantes kilómetro cuadrado superficie',
    },
    'urban-population': {
      name: 'Población urbana',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'ciudades urbanización rural',
    },
    fertility: {
      name: 'Fecundidad',
      unit: 'hijos por mujer',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa fertilidad natalidad nacimientos',
    },
    'adolescent-fertility': {
      name: 'Fecundidad adolescente',
      unit: 'nacimientos por cada 1000 mujeres de 15 a 19 años',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa embarazo adolescencia niñas madres jóvenes',
    },
    'birth-rate': {
      name: 'Tasa de natalidad',
      unit: 'nacimientos por cada 1000 habitantes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'bruta bebés',
    },
    'death-rate': {
      name: 'Tasa de mortalidad',
      unit: 'muertes por cada 1000 habitantes, sin ajuste por edad',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'bruta fallecimientos defunciones',
    },
    'net-migration': {
      name: 'Saldo migratorio',
      unit: 'llegadas menos salidas, por cada 1000 habitantes, estimaciones y proyecciones de la ONU',
      low: 'Más salidas',
      high: 'Más llegadas',
      keywords: 'migración inmigración emigración migrantes tasa neta',
    },
    immigrants: {
      name: 'Inmigrantes',
      unit: '% de la población, estimaciones de la ONU',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'migrantes extranjeros nacidos en el extranjero inmigración migración',
    },
    'median-age': {
      name: 'Edad mediana',
      unit: 'años',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'media envejecimiento jóvenes',
    },
    'aged-0-to-14': {
      name: 'Población de 0 a 14 años',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'jóvenes niños',
    },
    'working-age-population': {
      name: 'Población de 15 a 64 años',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'edad de trabajar activa adultos envejecimiento',
    },
    'aged-65-and-over': {
      name: 'Población de 65 años o más',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'mayores ancianos envejecimiento tercera edad',
    },
    'old-age-dependency': {
      name: 'Dependencia de mayores',
      unit: 'personas de 65 años o más por cada 100 personas de 15 a 64 años',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa envejecimiento ancianos tercera edad pensiones',
    },
    'co2-emissions': {
      name: 'Emisiones de CO2',
      unit: 'cuota de las emisiones mundiales, sin el uso de la tierra',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'dióxido de carbono clima total',
    },
    'co2-per-person': {
      name: 'Emisiones de CO2 por persona',
      unit: 'toneladas al año, sin el uso de la tierra',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'dióxido de carbono clima per cápita',
    },
    'greenhouse-gases-per-person': {
      name: 'Emisiones de gases de efecto invernadero por persona',
      unit: 'toneladas de CO2 equivalente al año, sin el uso de la tierra',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'dióxido de carbono metano óxido nitroso clima GEI per cápita',
    },
    temperature: {
      name: 'Temperatura',
      unit: 'media del año en °C, estimaciones de un modelo',
      low: 'Más frío',
      high: 'Más cálido',
      keywords: 'clima tiempo calor frío calentamiento grados Celsius',
    },
    'temperature-against-average': {
      name: 'Temperatura respecto a 1991–2020',
      unit: '°C por encima o por debajo de la media de 1991–2020, estimaciones de un modelo',
      low: 'Más frío',
      high: 'Más cálido',
      keywords: 'anomalía cambio climático calentamiento global clima calor normal grados Celsius',
    },
    'air-pollution': {
      name: 'Contaminación del aire (PM2,5)',
      unit: 'microgramos por metro cúbico, media anual, estimaciones del IHME',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'partículas finas material particulado exposición calidad polución PM2.5',
    },
    'electric-car-sales': {
      name: 'Ventas de automóviles eléctricos e híbridos enchufables',
      unit: '% de los automóviles nuevos vendidos',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'coches autos carros vehículos eléctricos batería matriculaciones transporte',
    },
    'freshwater-withdrawals': {
      name: 'Extracción de agua dulce',
      unit: '% del agua renovable del propio país (por encima del 100 %, extrae más que eso)',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'uso consumo estrés hídrico escasez recursos riego',
    },
    'forest-area': {
      name: 'Superficie forestal',
      unit: '% de la superficie terrestre',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'bosques árboles deforestación cobertura',
    },
    'protected-areas': {
      name: 'Áreas protegidas',
      unit: '% de la tierra y las aguas territoriales',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'reservas naturales parques nacionales marinas conservación biodiversidad',
    },
    'oil-production': {
      name: 'Producción de petróleo',
      unit: 'cuota de la producción mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'crudo barriles combustible',
    },
    'gas-production': {
      name: 'Producción de gas natural',
      unit: 'cuota de la producción mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'combustible fósil',
    },
    'coal-production': {
      name: 'Producción de carbón',
      unit: 'cuota de la producción mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'combustible fósil minería',
    },
    'electricity-per-person': {
      name: 'Generación de electricidad por persona',
      unit: 'kWh por persona al año',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'energía eléctrica per cápita luz',
    },
    'electricity-access': {
      name: 'Acceso a la electricidad',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'energía eléctrica luz red electrificación',
    },
    'wheat-production': {
      name: 'Producción de trigo',
      unit: 'cuota de la producción mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'cultivo cereal grano alimento',
    },
    'rice-production': {
      name: 'Producción de arroz',
      unit: 'cuota de la producción mundial, pesado con la cáscara (paddy)',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'cultivo cereal grano alimento',
    },
    'soybean-production': {
      name: 'Producción de soja',
      unit: 'cuota de la producción mundial',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'cultivo soya grano oleaginosa',
    },
    'coffee-production': {
      name: 'Producción de café',
      unit: 'cuota de la producción mundial, café verde en grano',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'cultivo cafeto',
    },
    'beef-production': {
      name: 'Producción de carne de vacuno',
      unit: 'cuota de la producción mundial, incluye carne de búfalo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'res bovina vaca ternera búfalo ganado',
    },
    'agricultural-land': {
      name: 'Tierra agrícola',
      unit: 'cultivos y pastos, % de la superficie terrestre',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'ganadería campos cultivo pastizales',
    },
    'arable-land': {
      name: 'Tierra cultivable',
      unit: 'cultivos temporales, prados de siega y barbecho, % de la superficie terrestre',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tierras arables agricultura campos',
    },
    'cereal-yield': {
      name: 'Rendimiento de los cereales',
      unit: 'kg por hectárea cosechada',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'agricultura productividad granos cosecha trigo arroz maíz',
    },
    'internet-users': {
      name: 'Usuarios de internet',
      unit: '% de la población',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'acceso en línea red digital',
    },
    'mobile-subscriptions': {
      name: 'Líneas de telefonía móvil',
      unit: 'por cada 100 habitantes, más de 100 cuando hay más de una por persona',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'celular teléfono suscripciones abonos SIM',
    },
    'broadband-subscriptions': {
      name: 'Suscripciones a banda ancha fija',
      unit: 'por cada 100 habitantes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'internet fibra cable DSL conexión abonos',
    },
    'secure-servers': {
      name: 'Servidores seguros de internet',
      unit: 'certificados TLS/SSL válidos por millón de habitantes, según el país que los aloja',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'web alojamiento TLS SSL certificados cifrado',
    },
    'scientific-articles': {
      name: 'Artículos científicos',
      unit: 'cuota de los artículos de ciencia e ingeniería del mundo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'revistas publicaciones investigación técnicos',
    },
    'same-sex-marriage': {
      name: 'Matrimonio entre personas del mismo sexo',
      unit: '% de las personas que viven donde es legal',
      low: 'Menos permisivo',
      high: 'Más permisivo',
      keywords: 'gay homosexual lesbianas LGBT casarse unión civil ley derechos igualitario',
    },
    cannabis: {
      name: 'Cannabis para uso adulto',
      unit: '% de las personas que viven donde es legal',
      low: 'Menos permisivo',
      high: 'Más permisivo',
      keywords: 'marihuana drogas recreativo legalización legalizado ley',
    },
    'medical-cannabis': {
      name: 'Cannabis medicinal',
      unit: '% de las personas que viven donde es legal con receta médica',
      low: 'Menos permisivo',
      high: 'Más permisivo',
      keywords: 'marihuana medicinal receta pacientes medicamento thc cbd cannabidiol ley',
    },
  },
  categories: {
    labour: 'Trabajo',
    economy: 'Economía',
    trade: 'Comercio exterior',
    finance: 'Finanzas',
    health: 'Salud',
    society: 'Sociedad',
    population: 'Población',
    environment: 'Medio ambiente',
    energy: 'Energía',
    agriculture: 'Agricultura y ganadería',
    technology: 'Tecnología',
    laws: 'Leyes',
  },
  changeUnits: {
    percent: 'puntos porcentuales',
    'percent-change': 'variación en %',
    money: 'US$ corrientes',
    'international-dollars': 'dólares internacionales corrientes',
    price: 'US$ corrientes',
    years: 'años',
    degrees: '°C',
    index: 'puntos',
    'index-2010': 'puntos',
    'index-2015': 'puntos',
    'per-100k': 'por cada 100.000 habitantes',
    'per-100k-adults': 'por cada 100.000 adultos',
    'per-1000-births': 'muertes por cada 1000 nacidos vivos',
    'per-100k-births': 'muertes por cada 100.000 nacidos vivos',
    'per-1000': 'por cada 1000 habitantes',
    'per-1000-women': 'nacimientos por cada 1000 mujeres de 15 a 19 años',
    'per-100': 'por cada 100 habitantes',
    'per-100-working-age': 'por cada 100 personas de 15 a 64 años',
    'per-million': 'por cada millón de habitantes',
    'per-km2': 'personas por km²',
    litres: 'litros por persona',
    births: 'hijos por mujer',
    tonnes: 'toneladas por persona',
    micrograms: 'microgramos por metro cúbico',
    'kg-per-hectare': 'kg por hectárea',
    kwh: 'kWh por persona',
    burgers: 'hamburguesas al año',
    'dollar-amount': 'US$ corrientes',
    ...OUTPUT_UNITS,
    'us-dollars': 'US$ corrientes',
  },
  axisUnits: {
    'index-2010': 'índice, 2010 = 100',
    'index-2015': 'índice, 2015 = 100',
  },
  population: 'Población',
  continents: {
    Africa: 'África',
    Asia: 'Asia',
    Europe: 'Europa',
    'North America': 'América del Norte',
    'South America': 'América del Sur',
    Oceania: 'Oceanía',
    'Seven seas (open ocean)': 'Siete mares',
  },

  noData: 'Sin datos',
  outputStates: {
    production: { none: 'Sin producción', started: 'Empezó', stopped: 'Dejó' },
    total: { none: 'Cero', started: 'Salió de cero', stopped: 'Bajó a cero' },
  },
  world: 'Mundo',
  estimate: 'Estimación',
  markEstimate: (value) => `${value} est.`,

  describeRange: (from, to) => {
    if (from !== null && to !== null) return `de ${from} a ${to}`;
    if (to !== null) return `por debajo de ${to}`;
    return from === null ? 'cualquier valor' : `${from} o más`;
  },
  describeChangeUnit: (from, to, unit) =>
    `Variación ${to === null ? `desde ${from}` : `de ${from} a ${to}`}, ${unit}`,
  describeSparseChangeUnit: (years, unit) =>
    `Variación en cerca de ${years} ${years === 1 ? 'año' : 'años'}, ${unit}`,
  describeBandMove: ({ direction, from, to }) => {
    if (direction === null) return `menos de ${to} hacia arriba o hacia abajo`;
    const noun = direction === 'rise' ? 'un aumento' : 'una caída';
    return to === null ? `${noun} de ${from} o más` : `${noun} de ${from} a ${to}`;
  },
  describeQuarterUnit: (from, to, unit) => `Último trimestre, de ${from} a ${to}, ${unit}`,
  describeLatestFigure: (periods) => `dato más reciente, ${periods}`,

  inPeriod: (period) => `en ${period}`,
  sincePeriod: (period) => `desde ${period}`,
  betweenPeriods: (from, to) => `de ${from} a ${to}`,
  againstYearsEarlier: (years) => `frente a ${years} ${years === 1 ? 'año' : 'años'} antes`,
  inNeitherPeriod: (_kind, from, to) => `en ${from} y en ${to}`,
  turnedBetween: (kind, turn, from, to) =>
    `${kind === 'production' ? `${TURN_WORDS[turn]} ` : ''}entre ${from} y ${to}`,
  estimatedCaption: (caption, isMarked) =>
    isMarked ? `${caption}, estimación` : `${caption}, estimación de la OIT`,

  describeLevel: ({ indicatorId, value, period, end, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, LEVEL_WORDS[end][grammar.article]);
    return `${openSentence(grammar)} fue ${withArticle('de', value)} en ${period}, ${ranking}.`;
  },
  describeChange: ({ indicatorId, direction, amount, from, to, rank }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    const verb = amount === null ? move.verb : `${move.verb} un ${amount},`;
    return `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}, ${ranking}.`;
  },
  describePeerRank: (phrase) => {
    const { opposite } = phrase;
    const place = describePeerPlace(phrase);
    return opposite === null ? place : `${place} Solo uno fue en la dirección contraria: ${opposite}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }) => {
    const subject = openSentence(CHANGE_GRAMMAR[indicatorId]);
    return `${subject} se mantuvo estable ${withArticle('en', value)} entre ${from} y ${to}.`;
  },
  describeOutputLevel: ({ indicatorId, value, period, share, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, 'mayor');
    return `${openSentence(grammar)} fue de ${value} en ${period}, ${describeShare(share, indicatorId)}, ${ranking}.`;
  },
  describeNoOutput: ({ indicatorId, from, to }) => {
    if (!isProductId(indicatorId)) {
      const zeroPeriods = from === null ? to : `${from} y en ${to}`;
      return `${openSentence(GRAMMAR[indicatorId])} fue cero en ${zeroPeriods}.`;
    }
    const when = from === null ? to : `${from} ni en ${to}`;
    return `No hubo ${GRAMMAR[indicatorId].subject} en ${when}.`;
  },
  describeStartedOutput: ({ indicatorId, value, from, to }) =>
    isProductId(indicatorId)
      ? `No hubo ${GRAMMAR[indicatorId].subject} en ${from}; en ${to}, fue de ${value}.`
      : `${openSentence(GRAMMAR[indicatorId])} fue cero en ${from}; en ${to}, fue de ${value}.`,
  describeStoppedOutput: ({ indicatorId, value, from, to }) => {
    const end = isProductId(indicatorId) ? 'no hubo producción' : 'fue cero';
    return `${openSentence(GRAMMAR[indicatorId])} fue de ${value} en ${from}; en ${to}, ${end}.`;
  },
  describeGrowth: ({ indicatorId, direction, value, period, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} un ${value} en ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId, period) =>
    `${openSentence(GRAMMAR[indicatorId])} se mantuvo prácticamente estable en ${period}.`,
  describeBalance: ({ indicatorId, direction, value, period, rank }) => {
    const { subject, sides } = BALANCE_WORDS[indicatorId];
    const side = sides[direction];
    const balance = `${subject} ${side.verb} ${value} ${side.measure} en ${period}`;
    return `${balance}, ${describeMoveRank(rank, side)}.`;
  },
  describeEvenBalance: (indicatorId, period) =>
    `${BALANCE_WORDS[indicatorId].evenly} en ${period}.`,
  describeBelow: (value) => `menos ${withArticle('de', value)}`,
  describeFlooredLevel: ({ indicatorId, floor, period, countryCount, total }) => {
    const subject = openSentence(GRAMMAR[indicatorId]);
    const level = `${subject} estuvo por debajo ${withArticle('de', floor)} en ${period}`;
    return `${level}. La fuente no da la cifra exacta por debajo de ese nivel, donde están ${countryCount} de ${total} países.`;
  },
  describeFlooredChange: ({ indicatorId, direction, floor, from, to }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const change = `${openSentence(grammar)} ${grammar.moves[direction].verb} ${describeEnds(from, to)}`;
    return `${change}. La fuente no da la cifra exacta por debajo ${withArticle('de', floor)}, por lo que no se conoce el tamaño total de la variación.`;
  },
  describeHiddenChange: ({ indicatorId, floor, from, to }) => {
    const subject = openSentence(CHANGE_GRAMMAR[indicatorId]);
    const level = `${subject} estuvo por debajo ${withArticle('de', floor)} en ${from} y en ${to}`;
    return `${level}. La fuente no da la cifra exacta por debajo de ese nivel, por lo que una variación no se vería.`;
  },
  describeEstimatedLevel: ({ indicatorId, value, period, isMarked, estimatedPeriods }) => {
    const subject = openSentence(GRAMMAR[indicatorId]);
    const level = `${subject} fue ${withArticle('de', value)} en ${period}`;
    if (isMarked) return `${level}. La fuente marca este dato como estimado o provisional.`;
    return `${level}, según una estimación de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: ({ indicatorId, direction, from, to, isMarked, estimatedPeriods }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const { verb } = grammar.moves[direction];
    const change = `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}`;
    if (isMarked) return `${change}. ${describeMarkedYears(estimatedPeriods)}`;
    return `${change}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: ({ indicatorId, value, from, to, isMarked, estimatedPeriods }) => {
    const subject = openSentence(CHANGE_GRAMMAR[indicatorId]);
    const steady = `${subject} se mantuvo estable ${withArticle('en', value)} entre ${from} y ${to}`;
    if (isMarked) return `${steady}. ${describeMarkedYears(estimatedPeriods)}`;
    return `${steady}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describePlaceMove: ({ indicatorId, direction, isSteady, size, turn, years, before }) => {
    const { verb } = CHANGE_GRAMMAR[indicatorId].moves[direction];
    const span = `en ${countYearsEs(years)}`;
    const subject = getPlaceSubject(indicatorId);
    if (turn !== null) return `${subject} ${turn === 'started' ? 'partió de' : 'bajó a'} cero ${span}.`;
    const move = size === null ? 'apenas cambió' : `${verb} ${isSteady ? 'solo ' : ''}${describeSize(size)}`;
    const tail = before === null ? '' : `, ${describeBefore(indicatorId, before)}`;
    return `${subject} ${move} ${span}${tail}.`;
  },
  indicatorNotes: {
    'big-macs-per-gdp-per-person':
      'El PIB per cápita es la economía dividida entre el número de habitantes, no un salario: esto muestra, de forma aproximada, hasta dónde llega una parte media de la economía, no lo que gana un trabajador.',
  },
  euroArea: 'zona del euro',
  euroAreaPriceNote:
    'El precio del Big Mac usado es el que The Economist publica para toda la zona del euro, no el del propio país.',
  euroAreaShare:
    'Zona del euro: The Economist publica un solo precio para todos los miembros, así que comparten posición y cuentan como un país.',
  describeBreaks: (periods) => {
    const breaks = periods.length > 1 ? 'rupturas' : 'una ruptura';
    return `ILOSTAT señala ${breaks} en esta serie en ${LIST.format(periods)}, por lo que la variación podría no ser comparable.`;
  },

  timeline: 'Línea de tiempo',
  yearShown: 'Año mostrado en el mapa',
  playYears: 'Reproducir los años',
  pauseYears: 'Pausar',
  latestIn: (year) => `Más reciente, ${year}`,

  legend: 'Leyenda',
  collapseLegend: 'Contraer leyenda',
  showLegend: 'Mostrar leyenda',
  change: 'Variación',
  chooseStartYear: 'Variación desde qué año',
  startYearBefore: 'Desde',
  chooseWindow: 'Variación en cuántos años',
  windowBefore: 'En',
  windowAfter: 'años',
  showDetails: 'Cuántos países en cada color',
  hideDetails: 'Ocultar detalles',
  loading: 'Cargando…',
  loadingData: 'Cargando los datos del indicador…',
  dataFailed: 'No se pudieron cargar los datos del indicador.',
  mapFailed: 'No se pudo cargar el mapa. Recarga la página para volver a intentarlo.',
  tryAgain: 'Reintentar',
  highlightOnMap: 'Resaltar países en el mapa',
  countHighlighted: (count) => `${count} ${count === 1 ? 'país resaltado' : 'países resaltados'}`,
  clearHighlight: 'Quitar el resaltado',
  onlyHighlighted: 'Solo los resaltados',
  describeBand: (countryCount, range) =>
    `${countryCount} ${countryCount === 1 ? 'país' : 'países'}: ${range}`,
  describeCoverage: (withData) => `${withData} países con datos. Elige una barra para ver cuáles son.`,
  describeProducers: (producerCount) =>
    `${producerCount} países productores. Elige una barra para ver cuáles son.`,
  countNoOutput: (kind, noOutputCount) =>
    kind === 'production'
      ? `Sin producción: ${noOutputCount} países`
      : `Cero: ${noOutputCount} ${noOutputCount === 1 ? 'país' : 'países'}`,
  belowFloor: (floor) => `Menos ${withArticle('de', floor)} en ambos años`,
  countBelowFloor: (floor, countryCount) =>
    `Menos ${withArticle('de', floor)} en ambos años: ${countryCount} ${countryCount === 1 ? 'país' : 'países'}`,
  describeWorldOutput: (value, period) => `Total mundial: ${value} en ${period}`,
  countEstimates: (estimateCount, withData) =>
    `Estimación: ${estimateCount} de los ${withData} países`,
  countEuroArea: (countryCount) =>
    `Zona del euro: un solo precio para ${countryCount} países, contado una vez`,
  countNoData: (withoutData) => `Sin datos: ${withoutData} países y territorios`,
  describeSource: (source) => `Fuente: ${source}`,
  sourceNotices: {
    bis: 'La traducción de estos textos no es una traducción oficial del BIS.',
    copernicus:
      'Contiene información modificada del Copernicus Climate Change Service 2026. Ni la Comisión Europea ni el ECMWF son responsables del uso que se haga de ella.',
    'who-health-estimates':
      'El ajuste por edad es una adaptación de una obra de la Organización Mundial de la Salud (OMS), que no lo hizo ni lo respalda.',
  },
  sources: {
    'world-bank': 'Banco Mundial',
    'ilo-modelled': 'estimaciones modeladas de la OIT',
    'ilostat-quarterly': 'ILOSTAT (OIT), datos trimestrales nacionales',
    'ilostat-social-protection': 'ILOSTAT (OIT), cobertura de la protección social (ODS 1.3.1)',
    'ilostat-public-sector': 'ILOSTAT (OIT), empleo por sector público o privado',
    'ilostat-ai-exposure': 'ILOSTAT (OIT), empleo por exposición a la IA generativa',
    'oecd-social-spending':
      'OCDE (2026), Social Expenditure Database (SOCX), data-explorer.oecd.org',
    'oecd-health': 'OCDE (2026), Healthcare coverage, data-explorer.oecd.org',
    'oecd-house-prices':
      'OCDE (2026), Analytical house prices indicators, data-explorer.oecd.org',
    ember: 'Ember (2026), Monthly EV sales, ember-energy.org',
    'who-health-estimates':
      'OMS, Global Health Estimates 2023, CC BY-NC-SA 3.0 IGO, con ajuste por edad hecho para esta app',
    bis: 'BIS (2026), Selected residential property prices, data.bis.org',
    'un-population': 'World Population Prospects 2024 de la ONU, vía Our World in Data',
    'world-bank-child-mortality':
      'Grupo Interinstitucional de la ONU para la Estimación de la Mortalidad en la Niñez, vía Banco Mundial',
    'world-bank-who': 'Global Health Expenditure Database de la OMS, vía Banco Mundial',
    'world-bank-itu': 'UIT, vía Banco Mundial',
    'world-bank-edgar': 'EDGAR, JRC de la Comisión Europea, vía Banco Mundial',
    'world-bank-ipu': 'Unión Interparlamentaria, vía Banco Mundial',
    'world-bank-un-population': 'World Population Prospects de la ONU, vía Banco Mundial',
    'world-bank-un-migrant-stock': 'International Migrant Stock de la ONU (DESA), vía Banco Mundial',
    'world-bank-oecd': 'Banco Mundial y OCDE, cuentas nacionales',
    'world-bank-ppp':
      'Programa de Comparación Internacional, Eurostat, OCDE y FMI, vía Banco Mundial',
    'world-bank-icao': 'OACI, Civil Aviation Statistics of the World, vía Banco Mundial',
    'world-bank-imf-oecd': 'FMI (balanza de pagos), OCDE y Banco Mundial',
    'world-bank-comtrade': 'UN Comtrade y WITS, vía Banco Mundial',
    'world-bank-imf-payments': 'Balance of Payments Statistics del FMI, vía Banco Mundial',
    'world-bank-imf-credit': 'FMI (International Financial Statistics), OCDE y Banco Mundial',
    'world-bank-imf-public-debt': 'Banco Mundial y FMI, Quarterly Public Sector Debt',
    'world-bank-wfe': 'World Federation of Exchanges, vía Banco Mundial',
    'world-bank-imf-access': 'Financial Access Survey del FMI, vía Banco Mundial',
    'world-bank-maternal-mortality':
      'OMS, UNICEF, UNFPA y Banco Mundial, Trends in Maternal Mortality',
    'world-bank-who-unicef': 'OMS y UNICEF, vía Banco Mundial',
    'world-bank-who-tuberculosis': 'Global Tuberculosis Report de la OMS, vía Banco Mundial',
    'world-bank-fao': 'FAO, FAOSTAT, vía Banco Mundial',
    'world-bank-who-observatory': 'Global Health Observatory de la OMS, vía Banco Mundial',
    'world-bank-jmp': 'Joint Monitoring Programme de la OMS y UNICEF, vía Banco Mundial',
    'world-bank-fao-population': 'FAO y Banco Mundial',
    'world-bank-un-urbanisation': 'World Urbanization Prospects de la ONU, vía Banco Mundial',
    'world-bank-ihme': 'Global Burden of Disease Study 2023 del IHME, vía Banco Mundial',
    'world-bank-aquastat': 'FAO, AQUASTAT, vía Banco Mundial',
    'world-bank-protected-planet': 'UNEP-WCMC y UICN, Protected Planet, vía Banco Mundial',
    'world-bank-netcraft': 'Netcraft, Secure Server Survey, vía Banco Mundial',
    'world-bank-nsf':
      'National Science Foundation de EE. UU., Science and Engineering Indicators, vía Banco Mundial',
    'world-bank-unodc':
      'Oficina de la ONU contra la Droga y el Delito (UNODC), vía Banco Mundial',
    copernicus: 'Copernicus Climate Change Service (ERA5), adaptado por Our World in Data',
    eia: 'U.S. Energy Information Administration',
    'eia-per-person': 'Banco Mundial (población); U.S. Energy Information Administration',
    fao: 'FAO, FAOSTAT (Crops and livestock products), vía Our World in Data',
    economist: 'The Economist, índice Big Mac, CC BY 4.0',
    'economist-per-gdp': 'Banco Mundial (PIB per cápita); The Economist, índice Big Mac, CC BY 4.0',
    velasco:
      'Kristopher Velasco, LGBTI National Policy Dataset, Version 3.0 (2026), CC BY 4.0, con algunos años cambiados y territorios añadidos a mano para esta app',
    'compiled-laws': 'Compilado para esta app a partir de las leyes y los fallos judiciales de cada país',
    'compiled-medical-rules':
      'Compilado para esta app a partir de las leyes y las páginas de organismos oficiales de cada país',
  },

  bar: BAR_ES,
  headline: createHeadlineEs(HEADLINE_GRAMMAR),
  places: PLACES_ES,
  report: REPORT_ES,
  statuses: STATUSES_ES,
  peers: PEERS_ES,
  explanations: EXPLANATIONS_ES,
  explanationParts: {
    measures: 'Qué mide',
    reading: 'Cómo leerlo',
    origin: 'De dónde viene',
    keepInMind: 'Ten en cuenta',
  },
  aboutIndicator: (name) => `Sobre este indicador: ${name}`,
  closeExplanation: 'Cerrar la explicación',
  kinds: {
    'higher-better': 'Mayor es mejor',
    'lower-better': 'Menor es mejor',
    'world-share': 'Cuota del mundo',
    'some-estimates': 'Algunas estimaciones',
    'marked-estimates': 'Algunas estimaciones',
    estimates: 'Estimaciones',
    sparse: 'No todos los años',
    quarterly: 'Trimestral',
  },
  kindDetails: {
    'higher-better': 'Mayor es mejor',
    'lower-better': 'Menor es mejor',
    'world-share': 'Pintado según la cuota del mundo',
    'some-estimates': 'Estimado por un modelo donde un país no tiene encuesta',
    'marked-estimates': 'Marcado por la fuente como estimado o provisional en algunos países',
    estimates: 'Estimado por la fuente para todos los países',
    sparse: 'No se mide todos los años en todos los países',
    quarterly: 'Una cifra por trimestre',
  },
  betterSides: {
    up: 'Mayor es mejor.',
    down: 'Menor es mejor.',
    neither: 'Ninguno de los lados es mejor.',
  },
  describeChangeColors: (side, isPercent) =>
    `En una variación, ${CHANGE_COLORS[side]}${isPercent ? ', en %' : ''}.`,
  describeOnlyChangeColors: (side, isPercent) =>
    `${CHANGE_COLORS[side]}${isPercent ? ', en %' : ''}.`,
  readingNotes: {
    'house-prices-to-income':
      'Una bajada quiere decir que la vivienda se abarató frente a los ingresos. Llamar a eso mejor es una lectura de esta app, no de la OCDE.',
  },
  noLevelMap:
    'No hay mapa de la cifra en sí: todos los países están en 100 en el mismo año, y el índice no dice cuál es mayor.',
  onlyDarkerIsHigher: 'Un color más oscuro es una cifra mayor.',
  darkerIsHigher: 'En la cifra de un año, un color más oscuro es una cifra mayor.',
  shareColors: {
    production:
      'En la cifra de un año, el color es la cuota de la producción mundial: cuanto más oscuro, mayor la cuota.',
    total: 'En la cifra de un año, el color es la cuota del total mundial: cuanto más oscuro, mayor la cuota.',
  },
  describeTwoSides: ({ side, low, high }) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `En la cifra de un año, los colores tienen dos lados: ${lowColor} (${low}) y ${highColor} (${high}).`;
  },
  describeOnlySides: ({ side, low, high }) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `Los colores tienen dos lados: ${lowColor} (${low}) y ${highColor} (${high}).`;
  },
  describeFloorReading: (floor) =>
    `Los países por debajo ${withArticle('de', floor)} aparecen como <${floor}, porque la fuente no da la cifra exacta. En una variación, los que están por debajo en ambos años tienen un color claro propio.`,
  describeSparsePace: (first) =>
    `Cifras desde ${first}, pero no todos los años en todos los países.`,
  describeYearlyPace: (first, last) => `Una cifra al año, de ${first} a ${last}.`,
  describeQuarterlyPace: (first) => `Una cifra por trimestre, desde ${first}.`,
  describeLatestMap: ({ countryCount, from, to, isEuroAreaOnce }) => {
    const span = from === to ? `, en ${to}` : `, de ${from} a ${to}`;
    const period = from === null ? '' : span;
    const euroArea = isEuroAreaOnce ? ', con la zona del euro contada una vez' : '';
    return `El mapa más reciente tiene cifras de ${countryCount} países${period}${euroArea}.`;
  },
  describeUpdate: (month) => `La fuente las actualizó por última vez en ${month}.`,

  findIndicator: 'Buscar un indicador',
  searchPlaceholder: 'Buscar un indicador…',
  searchEmpty: 'Ningún indicador coincide con esas palabras.',
  searchEnterHint: 'Enter abre el indicador resaltado',
  searchEscapeHint: 'Esc borra la búsqueda y luego cierra',
  allIndicators: 'Todos',
  recentIndicators: 'Recientes',
  collectionsTitle: 'Colecciones',
  themesTitle: 'Temas',
  indicatorGroups: 'Grupos de indicadores',
  collections: {
    ageing: 'Envejecimiento',
    'cost-of-living': 'Coste de vida',
    'climate-and-energy': 'Clima y energía',
    'digital-life': 'Vida digital',
    work: 'Empleo',
    'ai-and-society': '¿La IA mejora la sociedad?',
  },
  sections: {
    'size-and-growth': 'Tamaño y crecimiento',
    'prices-and-spending': 'Precios y consumo de los hogares',
    'saving-and-investment': 'Ahorro, inversión y gobierno',
    sectors: 'Campo, industria y servicios',
    'life-and-deaths': 'Duración de la vida y muertes',
    illness: 'Enfermedades y prevención',
    'food-and-alcohol': 'Alimentación, peso y alcohol',
    care: 'Atención y servicios básicos',
    'people-and-places': 'Cuántas personas, y dónde',
    'births-and-migration': 'Nacimientos, muertes y migración',
    ages: 'Edad de la población',
  },
  describeGroup: (name, count) => `${name}, ${count} ${count === 1 ? 'indicador' : 'indicadores'}`,
  describeHits: (count, themeCount) => {
    const indicators = count === 1 ? '1 indicador' : `${count} indicadores`;
    return `${indicators} en ${themeCount === 1 ? '1 tema' : `${themeCount} temas`}.`;
  },
  keepGroupHint: 'Elige un tema para quedarte solo con sus resultados.',
  mainIndicators: 'Principales',
  mainIndicator: 'Indicador principal',
  onTheMap: 'ahora en el mapa',
  clearSearch: 'Borrar la búsqueda',
  closeFinder: 'Cerrar',
  chooseHint: '↑↓ elige',
  groupHint: '←→ tema',
  openHint: 'Enter abre',
  swipeHint: 'Desliza la fila de arriba para ver más temas',
  chooseLanguage: 'Idioma',
  copyLink: 'Copiar enlace',
  copyLinkTo: (names) => `Copiar enlace: ${names}`,
  linkCopied: (names) => `Enlace copiado: ${names}`,
  copyByHand: 'Copia este enlace',
  closeLink: 'Cerrar el enlace',


  backToMap: 'Volver al mapa',
  closePage: 'Cerrar y volver al mapa',

  ledger: 'Ranking',
  findCountry: 'Buscar un país',
  noCountryFound: 'Ningún país de esta tabla tiene ese nombre.',
  rankFrom: { lowest: 'Posición, desde el menor', highest: 'Posición, desde el mayor' },
  country: 'País',
  region: 'Región',
  year: 'Año',
  quarter: 'Trimestre',
  from: 'De',
  to: 'A',
  changeIn: (unit) => (unit === '' ? 'Variación' : `Variación, ${unit}`),
  sinceYear: (year) => `Desde ${year}`,
  figure: 'Cifra',
  figures: 'Datos',
  survey: 'Encuesta',
  unrankedEstimates: (isMarked) =>
    isMarked ? 'Estimaciones, sin posición' : 'Estimaciones de la OIT, sin posición',
  unrankedFloored: (floor) =>
    `Menos ${withArticle('de', floor)} en uno o en ambos años, sin posición`,
  unrankedStarted: {
    production: 'Empezaron a producir, sin posición',
    total: 'Salieron de cero, sin posición',
  },
  unrankedNoOutput: { production: 'Sin producción, sin posición', total: 'Cero, sin posición' },
  worldShare: '% del mundo',

  compare: 'Comparar',
  compareCountry: (country) => `Comparar con otros países: ${country}`,
  pickToCompare: 'Elige otro país en el mapa para comparar',
  cancelPicking: 'Cancelar',
  closeComparison: 'Cerrar la comparación',
  openSummary: (country) => `Abrir el resumen: ${country}`,
  addCountry: 'Añadir país',
  removeCountry: (country) => `Quitar: ${country}`,
  countryLimit: 'Hasta diez países',
  comparedFigures: 'Datos lado a lado',
  changeBetween: (periods, unit) =>
    unit === '' ? `Variación, ${periods}` : `Variación, ${periods}, ${unit}`,
  changeOverYears: (years, unit) =>
    `Variación en ${years} ${years === 1 ? 'año' : 'años'}${unit === '' ? '' : `, ${unit}`}`,
  changeOnYearEarlier: (unit) => `Variación en un año${unit === '' ? '' : `, ${unit}`}`,

  describeMap: (indicatorName) => `Mapa del mundo coloreado por indicador: ${indicatorName}`,
  mapZoom: 'Zoom del mapa',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  showWorld: 'Mostrar el mundo entero',

  resizeSheet: 'Arrastra para cambiar el ancho de la ficha',
  closeSheet: (country) => `Cerrar la ficha: ${country}`,
  noIndicatorData: 'Sin datos para este indicador',
  noPeriodData: 'Sin datos para este periodo',
  noChangeData: 'Datos insuficientes para mostrar la variación',
  neighbours: 'Vecinos',
  otherIndicators: 'Otros indicadores',
  latestQuarter: 'último trimestre',
  onYearEarlier: (unit) => `${unit} en un año`.trim(),

  chartFrequency: 'Frecuencia del gráfico',
  annual: 'Anual',
  quarterly: 'Trimestral',
  quarterlyNote:
    'Datos trimestrales nacionales, sin ajuste estacional. Compara cada trimestre con el mismo trimestre del año anterior.',
  yearShownFor: (title) => `Año mostrado en el gráfico: ${title}`,
  quarterShownFor: (title) => `Trimestre mostrado en el gráfico: ${title}`,
  valueInPeriod: (value, period) => `${value} en ${period}`,
  peakInPeriod: (value, period) => `un máximo de ${value} en ${period}`,
  noDataFor: (name) => `${name}: sin datos`,
  noDataIn: (name, period) => `${name}: sin datos en ${period}`,
  noFigure: 'sin dato',
  noFigureThisYear: (name) => `${name}: sin dato este año`,
  bridgedYears: 'Punteado: sin dato en esos años',
  bridgedQuarters: 'Punteado: sin dato en esos trimestres',
  withYearEarlier: (current, value) =>
    value === null
      ? `${current}, sin dato de un año antes`
      : `${current}, ${value} un año antes`,
  describeCountryChart: ({ title, country, from, to }) => `${title}, ${country}, de ${from} a ${to}.`,
  describeWorldChart: ({ title, country, from, to }) =>
    `${title}, ${country} y el mundo, de ${from} a ${to}.`,
};
