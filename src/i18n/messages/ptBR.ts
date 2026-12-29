import { isOutputStyle, isProductId } from '../../indicators/lens';
import type {
  BalanceId,
  IndicatorId,
  OutputId,
  OutputStyle,
  TotalId,
  ValueStyle,
} from '../../indicators/types';
import { EXPLANATIONS_PT_BR } from '../explanations/ptBR';
import { BAR_PT_BR } from '../bar/ptBR';
import { createHeadlinePtBR } from '../headlines/ptBR';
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
import { countYearsPtBR, PLACES_PT_BR } from '../places/ptBR';
import { PEERS_PT_BR } from '../peers/ptBR';
import { REPORT_PT_BR } from '../report/ptBR';
import { STATUSES_PT_BR } from '../statuses/ptBR';
import type { Messages } from './en';

type Article = 'o' | 'a';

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
  rise: { verb: 'subiu', noun: 'alta', article: 'a' },
  fall: { verb: 'caiu', noun: 'queda', article: 'a' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: { verb: 'cresceu', noun: 'crescimento', article: 'o' },
  fall: { verb: 'encolheu', noun: 'retração', article: 'a' },
};
const POPULATION_MOVES: Record<Direction, MoveWords> = {
  rise: GROWTH.rise,
  fall: { verb: 'diminuiu', noun: 'redução', article: 'a' },
};
const UNEMPLOYMENT: Grammar = { article: 'o', subject: 'desemprego', moves: RISE_AND_FALL };
const GDP_PER_CAPITA: Grammar = { article: 'o', subject: 'PIB per capita', moves: GROWTH };
const INFLATION: Grammar = { article: 'a', subject: 'inflação', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = {
  article: 'a',
  subject: 'expectativa de vida',
  moves: { ...RISE_AND_FALL, rise: { verb: 'aumentou', noun: 'aumento', article: 'o' } },
};
const GDP: Grammar = { article: 'o', subject: 'PIB', moves: GROWTH };
const POVERTY: Grammar = { article: 'a', subject: 'taxa de pobreza', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { article: 'o', subject: 'índice de Gini', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = {
  article: 'a',
  subject: 'taxa de homicídios',
  moves: RISE_AND_FALL,
};
const OLDER_PEOPLE_WITH_PENSION: Grammar = {
  article: 'a',
  subject: 'proporção de idosos com aposentadoria ou pensão',
  moves: RISE_AND_FALL,
};
const POPULATION: Grammar = { article: 'a', subject: 'população', moves: POPULATION_MOVES };
const FERTILITY: Grammar = { article: 'a', subject: 'taxa de fecundidade', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { article: 'a', subject: 'idade mediana', moves: RISE_AND_FALL };
const YOUTH_UNEMPLOYMENT: Grammar = {
  article: 'o',
  subject: 'desemprego entre jovens',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_LABOUR_FORCE: Grammar = {
  article: 'a',
  subject: 'participação das mulheres na força de trabalho',
  moves: RISE_AND_FALL,
};
const INFANT_MORTALITY: Grammar = {
  article: 'a',
  subject: 'taxa de mortalidade infantil',
  moves: RISE_AND_FALL,
};
const HEALTH_SPENDING: Grammar = {
  article: 'o',
  subject: 'gasto com saúde como proporção do PIB',
  moves: RISE_AND_FALL,
};
const WOMEN_IN_PARLIAMENT: Grammar = {
  article: 'a',
  subject: 'participação das mulheres no parlamento',
  moves: RISE_AND_FALL,
};
const AGED_65: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas com 65 anos ou mais',
  moves: RISE_AND_FALL,
};
const CO2: Grammar = { article: 'a', subject: 'emissão de CO2 por pessoa', moves: RISE_AND_FALL };
const OIL: Grammar = { article: 'a', subject: 'produção de petróleo', moves: RISE_AND_FALL };
const GAS: Grammar = { article: 'a', subject: 'produção de gás natural', moves: RISE_AND_FALL };
const COAL: Grammar = { article: 'a', subject: 'produção de carvão', moves: RISE_AND_FALL };
const ELECTRICITY: Grammar = {
  article: 'a',
  subject: 'geração de eletricidade por pessoa',
  moves: RISE_AND_FALL,
};
const WHEAT: Grammar = { article: 'a', subject: 'produção de trigo', moves: RISE_AND_FALL };
const RICE: Grammar = { article: 'a', subject: 'produção de arroz', moves: RISE_AND_FALL };
const SOYBEAN: Grammar = { article: 'a', subject: 'produção de soja', moves: RISE_AND_FALL };
const COFFEE: Grammar = { article: 'a', subject: 'produção de café verde', moves: RISE_AND_FALL };
const BEEF: Grammar = {
  article: 'a',
  subject: 'produção de carne bovina e de búfalo',
  moves: RISE_AND_FALL,
};
const INTERNET_USERS: Grammar = {
  article: 'a',
  subject: 'proporção de usuários de internet',
  moves: RISE_AND_FALL,
};
const PUBLIC_EMPLOYEES: Grammar = {
  article: 'a',
  subject: 'proporção de trabalhadores no setor público',
  moves: RISE_AND_FALL,
};
const JOBS_EXPOSED_TO_AI: Grammar = {
  article: 'a',
  subject: 'proporção de empregos expostos à IA generativa',
  moves: RISE_AND_FALL,
};
const GDP_TOTAL: Grammar = { article: 'o', subject: 'PIB', moves: RISE_AND_FALL };
const GDP_PER_CAPITA_PPP: Grammar = {
  article: 'o',
  subject: 'PIB per capita em paridade do poder de compra',
  moves: RISE_AND_FALL,
};
const BIG_MAC_PRICE: Grammar = {
  article: 'o',
  subject: 'preço do Big Mac',
  moves: RISE_AND_FALL,
};
const BIG_MACS_PER_GDP: Grammar = {
  article: 'o',
  subject: 'PIB per capita medido em Big Macs',
  moves: RISE_AND_FALL,
};
const REAL_HOUSE_PRICES: Grammar = {
  article: 'o',
  subject: 'preço real dos imóveis',
  moves: RISE_AND_FALL,
};
const HOUSE_PRICES_TO_INCOME: Grammar = {
  article: 'o',
  subject: 'preço dos imóveis frente à renda',
  moves: RISE_AND_FALL,
};
const HOUSEHOLD_CONSUMPTION: Grammar = {
  article: 'o',
  subject: 'consumo das famílias por pessoa',
  moves: RISE_AND_FALL,
};
const INVESTMENT: Grammar = {
  article: 'o',
  subject: 'investimento como proporção do PIB',
  moves: RISE_AND_FALL,
};
const SAVINGS: Grammar = {
  article: 'a',
  subject: 'poupança como proporção do PIB',
  moves: RISE_AND_FALL,
};
const GOVERNMENT_CONSUMPTION: Grammar = {
  article: 'o',
  subject: 'consumo do governo como proporção do PIB',
  moves: RISE_AND_FALL,
};
const PENSION_SPENDING: Grammar = {
  article: 'o',
  subject: 'gasto público com aposentadorias como proporção do PIB',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT: Grammar = {
  article: 'a',
  subject: 'dívida do governo central em dólares',
  moves: RISE_AND_FALL,
};
const CENTRAL_GOVERNMENT_DEBT_TO_GDP: Grammar = {
  article: 'a',
  subject: 'dívida do governo central como proporção do PIB',
  moves: RISE_AND_FALL,
};
const AGRICULTURE_SHARE: Grammar = {
  article: 'a',
  subject: 'participação da agropecuária no PIB',
  moves: RISE_AND_FALL,
};
const MANUFACTURING_SHARE: Grammar = {
  article: 'a',
  subject: 'participação da indústria de transformação no PIB',
  moves: RISE_AND_FALL,
};
const SERVICES_SHARE: Grammar = {
  article: 'a',
  subject: 'participação dos serviços no PIB',
  moves: RISE_AND_FALL,
};
const AIR_PASSENGERS: Grammar = {
  article: 'o',
  subject: 'tráfego das companhias aéreas do país',
  moves: RISE_AND_FALL,
};
const TRADE: Grammar = {
  article: 'o',
  subject: 'comércio exterior como proporção do PIB',
  moves: RISE_AND_FALL,
};
const EXPORTS: Grammar = {
  article: 'a',
  subject: 'exportação de bens e serviços como proporção do PIB',
  moves: RISE_AND_FALL,
};
const FOREIGN_INVESTMENT: Grammar = {
  article: 'o',
  subject: 'investimento estrangeiro direto líquido como proporção do PIB',
  moves: RISE_AND_FALL,
};
const CURRENT_ACCOUNT: Grammar = {
  article: 'o',
  subject: 'saldo em conta corrente como proporção do PIB',
  moves: RISE_AND_FALL,
};
const REMITTANCES: Grammar = {
  article: 'a',
  subject: 'entrada de remessas como proporção do PIB',
  moves: RISE_AND_FALL,
};
const HIGH_TECH_EXPORTS: Grammar = {
  article: 'a',
  subject: 'participação da alta tecnologia nas exportações de manufaturados',
  moves: RISE_AND_FALL,
};
const ICT_SERVICE_EXPORTS: Grammar = {
  article: 'a',
  subject: 'participação da TIC nas exportações de serviços',
  moves: RISE_AND_FALL,
};
const PRIVATE_CREDIT: Grammar = {
  article: 'o',
  subject: 'crédito ao setor privado como proporção do PIB',
  moves: RISE_AND_FALL,
};
const MARKET_CAPITALISATION: Grammar = {
  article: 'o',
  subject: 'valor de mercado das empresas listadas como proporção do PIB',
  moves: RISE_AND_FALL,
};
const BANK_BRANCHES: Grammar = {
  article: 'o',
  subject: 'número de agências bancárias',
  moves: RISE_AND_FALL,
};
const ATMS: Grammar = {
  article: 'o',
  subject: 'número de caixas eletrônicos',
  moves: RISE_AND_FALL,
};
const CHILD_MORTALITY: Grammar = {
  article: 'a',
  subject: 'taxa de mortalidade de menores de 5 anos',
  moves: RISE_AND_FALL,
};
const MATERNAL_MORTALITY: Grammar = {
  article: 'a',
  subject: 'razão de mortalidade materna',
  moves: RISE_AND_FALL,
};
const MEASLES_IMMUNISATION: Grammar = {
  article: 'a',
  subject: 'cobertura vacinal contra o sarampo',
  moves: RISE_AND_FALL,
};
const TUBERCULOSIS: Grammar = {
  article: 'a',
  subject: 'incidência de tuberculose',
  moves: RISE_AND_FALL,
};
const UNDERNOURISHMENT: Grammar = {
  article: 'a',
  subject: 'subalimentação',
  moves: RISE_AND_FALL,
};
const OVERWEIGHT: Grammar = {
  article: 'a',
  subject: 'proporção de adultos com excesso de peso',
  moves: RISE_AND_FALL,
};
const GOVERNMENT_HEALTH_SPENDING: Grammar = {
  article: 'o',
  subject: 'gasto público como proporção do gasto com saúde',
  moves: RISE_AND_FALL,
};
const OUT_OF_POCKET_HEALTH_SPENDING: Grammar = {
  article: 'o',
  subject: 'gasto direto das famílias como proporção do gasto com saúde',
  moves: RISE_AND_FALL,
};
const HEALTH_COVERAGE: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas com cobertura de saúde pública ou obrigatória',
  moves: RISE_AND_FALL,
};
const DRINKING_WATER: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas com água potável básica',
  moves: RISE_AND_FALL,
};
const SANITATION: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas com saneamento básico',
  moves: RISE_AND_FALL,
};
const CANCER_DEATH_RATE: Grammar = {
  article: 'a',
  subject: 'taxa de mortalidade por câncer',
  moves: RISE_AND_FALL,
};
const SUICIDE_RATE: Grammar = { article: 'a', subject: 'taxa de suicídio', moves: RISE_AND_FALL };
const ALCOHOL_CONSUMPTION: Grammar = {
  article: 'o',
  subject: 'consumo de álcool por pessoa',
  moves: RISE_AND_FALL,
};
const POPULATION_DENSITY: Grammar = {
  article: 'a',
  subject: 'densidade demográfica',
  moves: RISE_AND_FALL,
};
const URBAN_POPULATION: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas em áreas urbanas',
  moves: RISE_AND_FALL,
};
const ADOLESCENT_FERTILITY: Grammar = {
  article: 'a',
  subject: 'taxa de fecundidade na adolescência',
  moves: RISE_AND_FALL,
};
const BIRTH_RATE: Grammar = { article: 'a', subject: 'taxa de natalidade', moves: RISE_AND_FALL };
const DEATH_RATE: Grammar = { article: 'a', subject: 'taxa de mortalidade', moves: RISE_AND_FALL };
const NET_MIGRATION: Grammar = { article: 'o', subject: 'saldo migratório', moves: RISE_AND_FALL };
const IMMIGRANTS: Grammar = {
  article: 'a',
  subject: 'proporção de imigrantes na população',
  moves: RISE_AND_FALL,
};
const AGED_0_TO_14: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas de 0 a 14 anos',
  moves: RISE_AND_FALL,
};
const ELECTRICITY_ACCESS: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas com acesso à eletricidade',
  moves: RISE_AND_FALL,
};
const CO2_EMISSIONS: Grammar = { article: 'a', subject: 'emissão de CO2', moves: RISE_AND_FALL };
const GREENHOUSE_GASES: Grammar = {
  article: 'a',
  subject: 'emissão de gases de efeito estufa por pessoa, em CO2 equivalente,',
  moves: RISE_AND_FALL,
};
const TEMPERATURE: Grammar = {
  article: 'a',
  subject: 'temperatura média',
  moves: RISE_AND_FALL,
};
const TEMPERATURE_AGAINST_AVERAGE: Grammar = {
  article: 'a',
  subject: 'diferença em relação à temperatura média de 1991–2020',
  moves: RISE_AND_FALL,
};
const AIR_POLLUTION: Grammar = {
  article: 'a',
  subject: 'exposição à poluição do ar por PM2,5',
  moves: RISE_AND_FALL,
};
const ELECTRIC_CAR_SALES: Grammar = {
  article: 'a',
  subject: 'proporção de carros elétricos e híbridos plug-in nas vendas de carros novos',
  moves: RISE_AND_FALL,
};
const FRESHWATER_WITHDRAWALS: Grammar = {
  article: 'a',
  subject: 'retirada de água doce como proporção da água renovável do próprio país',
  moves: RISE_AND_FALL,
};
const FOREST_AREA: Grammar = {
  article: 'a',
  subject: 'proporção de terra coberta por florestas',
  moves: RISE_AND_FALL,
};
const PROTECTED_AREAS: Grammar = {
  article: 'a',
  subject: 'proporção de terra e mar sob proteção',
  moves: RISE_AND_FALL,
};
const AGRICULTURAL_LAND: Grammar = {
  article: 'a',
  subject: 'proporção de terra usada pela agropecuária',
  moves: RISE_AND_FALL,
};
const ARABLE_LAND: Grammar = {
  article: 'a',
  subject: 'proporção de terras aráveis',
  moves: RISE_AND_FALL,
};
const CEREAL_YIELD: Grammar = {
  article: 'o',
  subject: 'rendimento de cereais',
  moves: RISE_AND_FALL,
};
const MOBILE_SUBSCRIPTIONS: Grammar = {
  article: 'o',
  subject: 'número de linhas de celular',
  moves: RISE_AND_FALL,
};
const BROADBAND_SUBSCRIPTIONS: Grammar = {
  article: 'o',
  subject: 'número de assinaturas de banda larga fixa',
  moves: RISE_AND_FALL,
};
const SECURE_SERVERS: Grammar = {
  article: 'o',
  subject: 'número de servidores seguros de internet',
  moves: RISE_AND_FALL,
};
const SAME_SEX_MARRIAGE: Grammar = {
  article: 'a',
  subject: 'parcela das pessoas que vivem onde o casamento entre pessoas do mesmo sexo é legal',
  moves: RISE_AND_FALL,
};
const CANNABIS: Grammar = {
  article: 'a',
  subject: 'parcela das pessoas que vivem onde a cannabis para uso adulto é legal',
  moves: RISE_AND_FALL,
};
const MEDICAL_CANNABIS: Grammar = {
  article: 'a',
  subject: 'parcela das pessoas que vivem onde a cannabis é legal com receita médica',
  moves: RISE_AND_FALL,
};
const SCIENTIFIC_ARTICLES: Grammar = {
  article: 'a',
  subject: 'produção de artigos científicos',
  moves: RISE_AND_FALL,
};
const WORKING_AGE_POPULATION: Grammar = {
  article: 'a',
  subject: 'proporção de pessoas de 15 a 64 anos',
  moves: RISE_AND_FALL,
};
const OLD_AGE_DEPENDENCY: Grammar = {
  article: 'a',
  subject: 'razão de dependência de idosos',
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
  'gdp-per-capita': { article: 'o', subject: 'PIB per capita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': {
    article: 'o',
    subject: 'crescimento do PIB per capita',
    moves: RISE_AND_FALL,
  },
  'gdp-growth': { article: 'o', subject: 'crescimento do PIB', moves: RISE_AND_FALL },
  'population-growth': {
    article: 'o',
    subject: 'crescimento populacional',
    moves: RISE_AND_FALL,
  },
};

const PLACE_GRAMMAR: Partial<Record<IndicatorId, Grammar>> = {
  'air-passengers': { article: 'o', subject: 'tráfego aéreo de passageiros', moves: RISE_AND_FALL },
  'freshwater-withdrawals': {
    article: 'a',
    subject: 'retirada de água doce como proporção da água renovável de cada país',
    moves: RISE_AND_FALL,
  },
};

const OUTPUT_UNITS: Record<OutputStyle, string> = {
  'barrels-a-day': 'barris por dia',
  'cubic-metres': 'm³',
  'coal-tonnes': 'toneladas',
  'farm-tonnes': 'toneladas',
  'us-dollars': '',
  passengers: 'passageiros',
  people: 'pessoas',
  'co2-tonnes': 'toneladas',
  articles: 'artigos',
};
const PEOPLE_SCALES: readonly AmountScale[] = [
  { from: 1.995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' bilhões' },
  { from: 1e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' bilhão' },
  { from: 1.95e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
  { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
  { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
];
const OUTPUT_SCALES: Record<OutputStyle, readonly AmountScale[]> = {
  'barrels-a-day': [
    { from: 1950, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  'cubic-metres': [
    { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' bilhões' },
    { from: 1.95, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' bilhões' },
    { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' bilhão' },
    { from: 0.0015, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 0.0009995, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' milhão' },
    { from: 1e-6, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
  ],
  'coal-tonnes': [
    { from: 99950, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 1950, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 10, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  'farm-tonnes': [
    { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 1.95e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
    { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 1, unit: '' },
  ],
  'us-dollars': [
    { from: 9.995e12, divisor: 1e12, minDecimals: 1, maxDecimals: 1, unit: ' trilhões' },
    { from: 1.995e12, divisor: 1e12, minDecimals: 2, maxDecimals: 2, unit: ' trilhões' },
    { from: 0.9995e12, divisor: 1e12, minDecimals: 2, maxDecimals: 2, unit: ' trilhão' },
    { from: 99.95e9, divisor: 1e9, minDecimals: 0, maxDecimals: 0, unit: ' bilhões' },
    { from: 1.95e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' bilhões' },
    { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' bilhão' },
    { from: 1.5e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 0, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' milhão' },
  ],
  passengers: [
    { from: 1.95e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' bilhões' },
    { from: 0.9995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 1, unit: ' bilhão' },
    { from: 99.95e6, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 1.95e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  people: PEOPLE_SCALES,
  'co2-tonnes': [
    { from: 1950, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' bilhões' },
    { from: 999.5, divisor: 1e3, minDecimals: 1, maxDecimals: 1, unit: ' bilhão' },
    { from: 99.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: ' milhões' },
    { from: 1.95, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 0.9995, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 0.01, divisor: 1e-3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 0, divisor: 1e-6, minDecimals: 0, maxDecimals: 0, unit: '' },
  ],
  articles: [
    { from: 1.95e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 0.9995e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
    { from: 1e4, divisor: 1e3, minDecimals: 0, maxDecimals: 0, unit: ' mil' },
    { from: 9.95, divisor: 1, minDecimals: 0, maxDecimals: 0, unit: '' },
    { from: 0, divisor: 1, minDecimals: 1, maxDecimals: 1, unit: '' },
  ],
};
const TAKES_DE = /lh(ão|ões)$/;
const BALANCE_WORDS: Record<BalanceId, BalanceWords> = {
  'current-account': {
    subject: 'A conta corrente',
    evenly: 'A conta corrente ficou equilibrada',
    sides: {
      rise: { verb: 'teve superávit de', measure: 'do PIB', noun: 'superávit', article: 'o' },
      fall: { verb: 'teve déficit de', measure: 'do PIB', noun: 'déficit', article: 'o' },
    },
  },
  'net-migration': {
    subject: 'O saldo migratório',
    evenly: 'As chegadas e as saídas ficaram praticamente iguais',
    sides: {
      rise: { verb: 'foi positivo em', measure: 'por mil habitantes', noun: 'ganho', article: 'o' },
      fall: { verb: 'foi negativo em', measure: 'por mil habitantes', noun: 'perda', article: 'a' },
    },
  },
  'temperature-against-average': {
    subject: 'A temperatura',
    evenly: 'A temperatura ficou praticamente igual à média de 1991–2020',
    sides: {
      rise: {
        verb: 'ficou',
        measure: 'acima da média de 1991–2020',
        noun: 'desvio para cima',
        article: 'o',
      },
      fall: {
        verb: 'ficou',
        measure: 'abaixo da média de 1991–2020',
        noun: 'desvio para baixo',
        article: 'o',
      },
    },
  },
};
const WORLD_TOTALS: Record<TotalId, string> = {
  gdp: 'do PIB mundial',
  'air-passengers': 'do total mundial',
  population: 'da população mundial',
  'co2-emissions': 'das emissões mundiais',
  'scientific-articles': 'do total mundial',
};
const TURN_WORDS: Record<OutputTurn, string> = {
  started: 'a produzir',
  stopped: 'de produzir',
};
const LEVEL_WORDS: Record<RankEnd, Record<Article, string>> = {
  highest: { o: 'mais alto', a: 'mais alta' },
  lowest: { o: 'mais baixo', a: 'mais baixa' },
};
const ORDINAL_SIGNS: Record<Article, string> = { o: 'º', a: 'ª' };
const PER_100K = 'por 100 mil habitantes';
const PER_100K_ADULTS = 'por 100 mil adultos';
const PER_1000_BIRTHS = 'por mil nascidos vivos';
const PER_100K_BIRTHS = 'por 100 mil nascidos vivos';
const PER_1000 = 'por mil habitantes';
const PER_1000_WOMEN = 'por mil mulheres';
const PER_100 = 'por 100 habitantes';
const PER_100_WORKING_AGE = 'por 100 pessoas de 15 a 64 anos';
const PER_MILLION = 'por milhão de habitantes';
const KG_PER_HECTARE = 'kg por hectare';
const SINGULAR_UNITS: Record<ValueStyle, string> = {
  percent: 'ponto',
  'percent-change': '',
  years: 'ano',
  degrees: '°C',
  money: '',
  'international-dollars': '',
  price: '',
  index: 'ponto',
  'index-2010': '(2010 = 100)',
  'index-2015': '(2015 = 100)',
  'per-100k': PER_100K,
  'per-100k-adults': PER_100K_ADULTS,
  'per-1000-births': PER_1000_BIRTHS,
  'per-100k-births': PER_100K_BIRTHS,
  'per-1000': PER_1000,
  'per-1000-women': PER_1000_WOMEN,
  'per-100': PER_100,
  'per-100-working-age': PER_100_WORKING_AGE,
  'per-million': PER_MILLION,
  'per-km2': 'pessoa por km²',
  litres: 'litro',
  births: 'filho por mulher',
  tonnes: 'tonelada',
  micrograms: 'µg/m³',
  'kg-per-hectare': KG_PER_HECTARE,
  kwh: 'kWh',
  burgers: 'hambúrguer',
  'dollar-amount': '',
  ...OUTPUT_UNITS,
};
const PLURAL_UNITS: Record<ValueStyle, string> = {
  percent: 'pontos',
  'percent-change': '',
  years: 'anos',
  degrees: '°C',
  money: '',
  'international-dollars': '',
  price: '',
  index: 'pontos',
  'index-2010': '(2010 = 100)',
  'index-2015': '(2015 = 100)',
  'per-100k': PER_100K,
  'per-100k-adults': PER_100K_ADULTS,
  'per-1000-births': PER_1000_BIRTHS,
  'per-100k-births': PER_100K_BIRTHS,
  'per-1000': PER_1000,
  'per-1000-women': PER_1000_WOMEN,
  'per-100': PER_100,
  'per-100-working-age': PER_100_WORKING_AGE,
  'per-million': PER_MILLION,
  'per-km2': 'pessoas por km²',
  litres: 'litros',
  births: 'filhos por mulher',
  tonnes: 'toneladas',
  micrograms: 'µg/m³',
  'kg-per-hectare': KG_PER_HECTARE,
  kwh: 'kWh',
  burgers: 'hambúrgueres',
  'dollar-amount': '',
  ...OUTPUT_UNITS,
};
const STYLES_WITH_VALUE_UNIT: readonly ValueStyle[] = [
  'index-2010',
  'index-2015',
  'per-100k',
  'per-100k-adults',
  'per-1000-births',
  'per-100k-births',
  'per-1000',
  'per-1000-women',
  'per-100',
  'per-100-working-age',
  'per-million',
  'per-km2',
  'litres',
  'births',
  'tonnes',
  'micrograms',
  'kg-per-hectare',
  'kwh',
  'burgers',
];
const TWO_DECIMAL_STYLES: readonly ValueStyle[] = ['births', 'tonnes'];
const FIRST_PLURAL = 1.95;
const FIRST_TWO_DECIMAL_PLURAL = 1.995;
const LIST = new Intl.ListFormat('pt-BR');

function agreeUnit(style: ValueStyle, value: number | null): string {
  const firstPlural = TWO_DECIMAL_STYLES.includes(style)
    ? FIRST_TWO_DECIMAL_PLURAL
    : FIRST_PLURAL;
  const isSingular = value !== null && Math.abs(value) < firstPlural;
  return isSingular ? SINGULAR_UNITS[style] : PLURAL_UNITS[style];
}

function nameOutputUnit(style: OutputStyle, value: number): string {
  const unit = OUTPUT_UNITS[style];
  const word = findScale(OUTPUT_SCALES[style], value)?.unit ?? '';
  return unit !== '' && TAKES_DE.test(word) ? `de ${unit}` : unit;
}

function nameValueUnit(style: ValueStyle, value: number): string {
  if (isOutputStyle(style)) return nameOutputUnit(style, value);
  return STYLES_WITH_VALUE_UNIT.includes(style) ? agreeUnit(style, value) : '';
}

function describeShare({ value, isBelow }: SharePhrase, id: OutputId): string {
  const world = isProductId(id) ? 'da produção mundial' : WORLD_TOTALS[id];
  return `${isBelow ? 'menos de ' : ''}${value} ${world}`;
}

function openSentence({ article, subject }: Grammar): string {
  return `${article.toUpperCase()} ${subject}`;
}

function getPlaceSubject(indicatorId: IndicatorId): string {
  const { article, subject } = PLACE_GRAMMAR[indicatorId] ?? CHANGE_GRAMMAR[indicatorId];
  return `${article} ${subject}`;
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
  const span = years === 1 ? 'ano anterior' : `${countYearsPtBR(years)} anteriores`;
  const inSpan = `${years === 1 ? 'no' : 'nos'} ${span}`;
  const { noun, article } = CHANGE_GRAMMAR[indicatorId].moves[direction];
  switch (kind) {
    case 'steady':
      return `depois de se manter estável ${inSpan}`;
    case 'turned':
      return `depois de ${article === 'a' ? 'uma' : 'um'} ${noun} de ${size} ${inSpan}`;
    case 'similar':
      return `quase no mesmo ritmo ${years === 1 ? 'do' : 'dos'} ${span} (${size})`;
    default:
      return `mais ${kind === 'slower' ? 'devagar' : 'rápido'} do que ${inSpan} (${size})`;
  }
}

function describePlace(position: number, article: Article): string {
  return position === 1 ? article : `${article} ${position}${ORDINAL_SIGNS[article]}`;
}

function describeRivals(rank: RankPhrase): string {
  const { isSurveyOnly, isWithoutEstimates, isProducersOnly, isEuroAreaOnce } = rank;
  if (isProducersOnly) return 'países produtores';
  if (isEuroAreaOnce) return 'países, contando a zona do euro como um só';
  if (isWithoutEstimates) return 'países, sem contar as estimativas';
  return isSurveyOnly ? 'países com dados de pesquisas' : 'países';
}

function describeTie(tiedWith: number): string {
  if (tiedWith === 0) return '';
  return tiedWith === 1 ? ', em empate com outro país' : `, em empate com outros ${tiedWith}`;
}

function describeRank(rank: RankPhrase, article: Article, superlative: string): string {
  const place = `${describePlace(rank.position, article)} ${superlative}`;
  return `${place} entre ${rank.total} ${describeRivals(rank)}${describeTie(rank.tiedWith)}`;
}

function describePeerSuperlative(phrase: PeerRankPhrase): string {
  const { indicatorId, kind, end, direction, position } = phrase;
  if (kind === 'change' || kind === 'growth') {
    const { noun, article } = (kind === 'change' ? CHANGE_GRAMMAR : GRAMMAR)[indicatorId].moves[direction];
    return `${describePlace(position, article)} maior ${noun}`;
  }
  const { article } = GRAMMAR[indicatorId];
  const superlative = kind === 'amount' ? 'maior' : LEVEL_WORDS[end][article];
  return `${describePlace(position, article)} ${superlative}`;
}

function describePeerPlace(phrase: PeerRankPhrase): string {
  const { indicatorId, direction, tiedWith, total, compared, isOnly } = phrase;
  const scope =
    total === compared
      ? `entre os ${total} países comparados abaixo`
      : `entre ${total} dos ${compared} países comparados abaixo`;
  if (isOnly) return `O único com ${CHANGE_GRAMMAR[indicatorId].moves[direction].noun} ${scope}.`;
  const place = describePeerSuperlative(phrase);
  return `${place.charAt(0).toUpperCase()}${place.slice(1)} ${scope}${describeTie(tiedWith)}.`;
}

function describeMoveRank(rank: RankPhrase, { noun, article }: NounWords): string {
  return rank.isBehindMost
    ? `${noun} menor que ${article} de ${rank.position - 1} dos ${rank.total} ${describeRivals(rank)}`
    : describeRank(rank, article, `maior ${noun}`);
}

function describeEnd({ value, period }: ChangeEndPhrase): string {
  return period === null ? value : `${value} em ${period}`;
}

function describeEnds(from: ChangeEndPhrase | null, to: ChangeEndPhrase): string {
  const start = from === null ? '' : `de ${describeEnd(from)} `;
  return `${start}para ${describeEnd(to)}`;
}

function describeMarkedYears(estimatedPeriods: readonly string[]): string {
  return estimatedPeriods.length > 1
    ? 'A fonte marca os dois dados como estimados ou provisórios.'
    : `A fonte marca o dado de ${estimatedPeriods[0]} como estimado ou provisório.`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  const periods = estimatedPeriods.length > 1 ? 'esses anos' : estimatedPeriods[0];
  return `Não há dados de pesquisas nacionais para ${periods}.`;
}

const CHANGE_COLORS: Record<BetterSide, string> = {
  up: 'verde é alta e vermelho é queda',
  down: 'verde é queda e vermelho é alta',
  neither: 'ocre é alta e azul é queda',
};
const SIDE_COLORS: Record<BetterSide, [low: string, high: string]> = {
  up: ['vermelho', 'verde'],
  down: ['verde', 'vermelho'],
  neither: ['azul', 'ocre'],
};

export const ptBR: Messages = {
  language: 'pt-BR',
  locale: 'pt-BR',
  brand: 'Indicadores Mundiais',
  quarterLetter: 'T',
  units: {
    currency: 'US$\u00a0',
    internationalCurrency: 'Int$\u00a0',
    percent: '%', thousand: '\u00a0mil',
    years: ' anos',
    degrees: '\u00a0°C',
  },
  getValueUnit: nameValueUnit,
  getChangeUnit: agreeUnit,
  getSizeUnit: agreeUnit,
  outputScales: OUTPUT_SCALES,
  dollarThresholdScales: [
    { from: 2e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: ' trilhões' },
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: ' trilhão' },
    { from: 2e9, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: ' bilhões' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: ' bilhão' },
  ],
  dollarTickScales: [
    { from: 1e12, divisor: 1e12, minDecimals: 0, maxDecimals: 3, unit: '\u00a0tri' },
    { from: 0, divisor: 1e9, minDecimals: 0, maxDecimals: 3, unit: '\u00a0bi' },
  ],
  populationScales: PEOPLE_SCALES,

  indicators: {
    unemployment: {
      name: 'Desemprego',
      unit: '% da força de trabalho',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa desocupação',
    },
    'unemployment-quarterly': {
      name: 'Desemprego trimestral',
      unit: '% da força de trabalho',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa último trimestre desocupação trimestral',
    },
    'youth-unemployment': {
      name: 'Desemprego entre jovens',
      unit: '% da força de trabalho de 15 a 24 anos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa juvenil desocupação juventude',
    },
    'women-in-labour-force': {
      name: 'Mulheres na força de trabalho',
      unit: '% das mulheres com 15 anos ou mais',
      low: 'Menor',
      high: 'Maior',
      keywords: 'participação feminina emprego gênero',
    },
    'public-employees': {
      name: 'Trabalhadores do setor público',
      unit: '% de todas as pessoas ocupadas',
      low: 'Menor',
      high: 'Maior',
      keywords: 'funcionários servidores funcionalismo governo estado concursados',
    },
    'jobs-exposed-to-ai': {
      name: 'Empregos expostos à IA generativa',
      unit: '% de todas as pessoas ocupadas',
      low: 'Menor',
      high: 'Maior',
      keywords: 'inteligência artificial GenAI ChatGPT automação trabalho ocupações profissões',
    },
    gdp: {
      name: 'PIB',
      unit: 'parcela do PIB mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'produto interno bruto tamanho da economia total',
    },
    'gdp-per-capita': {
      name: 'PIB per capita',
      unit: 'US$ correntes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'produto interno bruto renda',
    },
    'gdp-per-capita-ppp': {
      name: 'PIB per capita, PPC',
      unit: 'dólares internacionais correntes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'paridade do poder de compra produto interno bruto renda',
    },
    'gdp-per-capita-growth': {
      name: 'Crescimento do PIB per capita',
      unit: 'variação anual em %',
      low: 'Em retração',
      high: 'Em crescimento',
      keywords: 'produto interno bruto',
    },
    'gdp-growth': {
      name: 'Crescimento do PIB',
      unit: 'variação anual em %',
      low: 'Em retração',
      high: 'Em crescimento',
      keywords: 'produto interno bruto',
    },
    inflation: {
      name: 'Inflação',
      unit: 'preços ao consumidor, % ao ano',
      low: 'Menor',
      high: 'Maior',
      keywords: '',
    },
    'big-mac-price': {
      name: 'Preço do Big Mac',
      unit: 'índice da The Economist, US$ à taxa de câmbio de mercado, que pesa tanto quanto o preço do lanche',
      low: 'Mais baixo',
      high: 'Mais alto',
      keywords: "McDonald's hambúrguer lanche câmbio moeda custo de vida",
    },
    'big-macs-per-gdp-per-person': {
      name: 'PIB per capita em Big Macs',
      unit: 'Big Macs por ano que o PIB per capita compraria (a economia dividida pelos habitantes, não um salário)',
      low: 'Menos',
      high: 'Mais',
      keywords: "McDonald's hambúrguer lanche poder de compra",
    },
    'real-house-prices': {
      name: 'Preço real dos imóveis',
      unit: 'índice do preço da moradia, descontada a inflação, 2010 = 100',
      low: 'Menor',
      high: 'Maior',
      keywords: 'casa casas moradia habitação apartamento imobiliário residencial custo de vida',
    },
    'house-prices-to-income': {
      name: 'Preço dos imóveis frente à renda',
      unit: 'índice do preço da moradia dividido pela renda por pessoa, 2015 = 100',
      low: 'Menor',
      high: 'Maior',
      keywords: 'casa casas moradia habitação apartamento acessível salário custo de vida',
    },
    'household-consumption': {
      name: 'Consumo das famílias por pessoa',
      unit: 'US$ constantes de 2015',
      low: 'Menor',
      high: 'Maior',
      keywords: 'gastos despesas domicílios per capita',
    },
    investment: {
      name: 'Investimento',
      unit: 'formação bruta de capital, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa máquinas obras infraestrutura',
    },
    savings: {
      name: 'Poupança',
      unit: 'poupança bruta, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa nacional',
    },
    'government-consumption': {
      name: 'Consumo do governo',
      unit: 'despesa de consumo final, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'gastos públicos estado',
    },
    'pension-spending': {
      name: 'Gasto público com aposentadorias',
      unit: 'benefícios em dinheiro para a velhice, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'pensões previdência idosos despesas governo estado',
    },
    'central-government-debt': {
      name: 'Dívida do governo central',
      unit: 'dívida bruta no fim do ano, US$ correntes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'pública federal nacional soberana governamental endividamento dólares tesouro títulos',
    },
    'central-government-debt-to-gdp': {
      name: 'Dívida do governo central, % do PIB',
      unit: 'dívida bruta no fim do ano, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'pública federal nacional soberana governamental endividamento relação tesouro títulos',
    },
    'agriculture-share': {
      name: 'Agropecuária no PIB',
      unit: 'valor adicionado, inclui silvicultura e pesca, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura pecuária setor primário participação',
    },
    'manufacturing-share': {
      name: 'Indústria de transformação no PIB',
      unit: 'valor adicionado, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'manufatura fábricas setor secundário participação',
    },
    'services-share': {
      name: 'Serviços no PIB',
      unit: 'valor adicionado, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'setor terciário participação',
    },
    'air-passengers': {
      name: 'Passageiros aéreos',
      unit: 'parcela dos passageiros do mundo, pelo país de registro da companhia aérea',
      low: 'Menor',
      high: 'Maior',
      keywords: 'aviação avião voos transporte',
    },
    trade: {
      name: 'Comércio exterior',
      unit: 'exportações mais importações, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'abertura bens serviços',
    },
    exports: {
      name: 'Exportações',
      unit: 'bens e serviços, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'vendas externas',
    },
    'foreign-investment': {
      name: 'Investimento estrangeiro direto',
      unit: 'entradas líquidas, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'IED capital externo',
    },
    'current-account': {
      name: 'Saldo em conta corrente',
      unit: '% do PIB',
      low: 'Déficit',
      high: 'Superávit',
      keywords: 'superávit déficit transações correntes balanço de pagamentos',
    },
    remittances: {
      name: 'Remessas recebidas',
      unit: '% do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'transferências pessoais emigrantes migrantes dinheiro',
    },
    'high-tech-exports': {
      name: 'Exportações de alta tecnologia',
      unit: '% das exportações de manufaturados',
      low: 'Menor',
      high: 'Maior',
      keywords: 'eletrônicos',
    },
    'ict-service-exports': {
      name: 'Exportações de serviços de TIC',
      unit: '% das exportações de serviços',
      low: 'Menor',
      high: 'Maior',
      keywords: 'tecnologia da informação comunicação software informática telecomunicações',
    },
    'private-credit': {
      name: 'Crédito ao setor privado',
      unit: 'crédito interno, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'empréstimos financiamento bancos dívida',
    },
    'market-capitalisation': {
      name: 'Capitalização de mercado',
      unit: 'empresas nacionais listadas em bolsa, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'bolsa de valores ações',
    },
    'bank-branches': {
      name: 'Agências bancárias',
      unit: 'agências de bancos comerciais por 100 mil adultos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'acesso a bancos',
    },
    atms: {
      name: 'Caixas eletrônicos',
      unit: 'caixas por 100 mil adultos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'ATM saque banco autoatendimento',
    },
    'life-expectancy': {
      name: 'Expectativa de vida',
      unit: 'anos ao nascer',
      low: 'Menor',
      high: 'Maior',
      keywords: 'esperança',
    },
    'infant-mortality': {
      name: 'Mortalidade infantil',
      unit: 'mortes antes de 1 ano por mil nascidos vivos, estimativas da ONU',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa bebês crianças óbitos',
    },
    'child-mortality': {
      name: 'Mortalidade de menores de 5 anos',
      unit: 'mortes antes dos 5 anos por mil nascidos vivos, estimativas da ONU',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa infantil na infância crianças óbitos',
    },
    'maternal-mortality': {
      name: 'Mortalidade materna',
      unit: 'mortes por 100 mil nascidos vivos, estimativas da ONU',
      low: 'Menor',
      high: 'Maior',
      keywords: 'razão mães mulheres gravidez parto óbitos',
    },
    'measles-immunisation': {
      name: 'Vacinação contra o sarampo',
      unit: '% das crianças de 12 a 23 meses que receberam uma dose',
      low: 'Menor',
      high: 'Maior',
      keywords: 'imunização vacina cobertura vacinal',
    },
    tuberculosis: {
      name: 'Tuberculose',
      unit: 'casos novos e recidivas por ano por 100 mil habitantes, estimativas da OMS',
      low: 'Menor',
      high: 'Maior',
      keywords: 'TB incidência doença infecção',
    },
    undernourishment: {
      name: 'Subalimentação',
      unit: '% da população, estimativas da FAO',
      low: 'Menor',
      high: 'Maior',
      keywords: 'fome desnutrição alimentos comida prevalência',
    },
    overweight: {
      name: 'Adultos com excesso de peso',
      unit: '% dos adultos com índice de massa corporal acima de 25, estimativas da OMS',
      low: 'Menor',
      high: 'Maior',
      keywords: 'sobrepeso obesidade IMC prevalência',
    },
    'health-spending': {
      name: 'Gastos com saúde',
      unit: 'gasto corrente, sem construções e equipamentos, % do PIB',
      low: 'Menor',
      high: 'Maior',
      keywords: 'despesas médicos hospitais',
    },
    'government-health-spending': {
      name: 'Gasto público com saúde',
      unit: 'pago com impostos e seguridade social, % do gasto corrente com saúde',
      low: 'Menor',
      high: 'Maior',
      keywords: 'despesas governo estado sistema público SUS médicos hospitais',
    },
    'out-of-pocket-health-spending': {
      name: 'Gastos das famílias com saúde',
      unit: 'pagos diretamente pelas famílias, % do gasto corrente com saúde',
      low: 'Menor',
      high: 'Maior',
      keywords: 'despesas do próprio bolso desembolso direto médicos',
    },
    'health-coverage': {
      name: 'Cobertura de saúde pública ou obrigatória',
      unit: '% das pessoas cobertas',
      low: 'Menor',
      high: 'Maior',
      keywords: 'seguro universal sistema público SUS governo estado',
    },
    'drinking-water': {
      name: 'Água potável',
      unit: '% da população que usa ao menos serviços básicos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'acesso abastecimento encanada',
    },
    sanitation: {
      name: 'Saneamento',
      unit: '% da população que usa ao menos serviços básicos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'acesso esgoto banheiro higiene',
    },
    'cancer-death-rate': {
      name: 'Taxa de mortalidade por câncer',
      unit: 'mortes por câncer por 100 mil habitantes, com ajuste por idade, estimativas da OMS',
      low: 'Menor',
      high: 'Maior',
      keywords: 'tumor neoplasia oncologia óbitos mortes',
    },
    'suicide-rate': {
      name: 'Taxa de suicídio',
      unit: 'suicídios por 100 mil habitantes, sem ajuste por idade, estimativas da OMS',
      low: 'Menor',
      high: 'Maior',
      keywords: 'saúde mental mortes mortalidade',
    },
    'alcohol-consumption': {
      name: 'Consumo de álcool',
      unit: 'litros de álcool puro por ano por pessoa com 15 anos ou mais, estimativas da OMS',
      low: 'Menor',
      high: 'Maior',
      keywords: 'bebidas alcoólicas per capita',
    },
    poverty: {
      name: 'Pobreza',
      unit: '% de pessoas com menos de US$\u00a03,00 por dia (PPC de 2021)',
      low: 'Menor',
      high: 'Maior',
      keywords: 'pobres extrema miséria',
    },
    inequality: {
      name: 'Desigualdade (índice de Gini)',
      unit: 'de 0, todos iguais, a 100',
      low: 'Mais igualdade',
      high: 'Menos igualdade',
      keywords: 'renda',
    },
    'homicide-rate': {
      name: 'Taxa de homicídios',
      unit: 'homicídios intencionais por 100 mil habitantes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'assassinatos crime violência',
    },
    'women-in-parliament': {
      name: 'Mulheres no parlamento',
      unit: '% das cadeiras da câmara única ou baixa',
      low: 'Menor',
      high: 'Maior',
      keywords: 'política gênero congresso deputadas',
    },
    'older-people-with-pension': {
      name: 'Idosos com aposentadoria ou pensão',
      unit: '% das pessoas acima da idade de aposentadoria',
      low: 'Menor',
      high: 'Maior',
      keywords: 'aposentados previdência INSS BPC velhice terceira idade proteção social',
    },
    population: {
      name: 'População',
      unit: 'parcela da população mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'habitantes pessoas total tamanho demografia',
    },
    'population-growth': {
      name: 'Crescimento populacional',
      unit: 'variação anual em %',
      low: 'Em queda',
      high: 'Em crescimento',
      keywords: 'população demográfico taxa aumento redução',
    },
    'population-density': {
      name: 'Densidade demográfica',
      unit: 'pessoas por km² de terra',
      low: 'Menor',
      high: 'Maior',
      keywords: 'população habitantes quilômetro quadrado área',
    },
    'urban-population': {
      name: 'População urbana',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'cidades urbanização rural',
    },
    fertility: {
      name: 'Fecundidade',
      unit: 'filhos por mulher',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa fertilidade natalidade nascimentos',
    },
    'adolescent-fertility': {
      name: 'Fecundidade na adolescência',
      unit: 'nascimentos por mil mulheres de 15 a 19 anos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'taxa gravidez adolescente meninas mães jovens',
    },
    'birth-rate': {
      name: 'Taxa de natalidade',
      unit: 'nascimentos por mil habitantes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'bruta bebês',
    },
    'death-rate': {
      name: 'Taxa de mortalidade',
      unit: 'mortes por mil habitantes, sem ajuste por idade',
      low: 'Menor',
      high: 'Maior',
      keywords: 'bruta óbitos',
    },
    'net-migration': {
      name: 'Saldo migratório',
      unit: 'chegadas menos saídas, por mil habitantes, estimativas e projeções da ONU',
      low: 'Mais saídas',
      high: 'Mais chegadas',
      keywords: 'migração imigração emigração migrantes taxa',
    },
    immigrants: {
      name: 'Imigrantes',
      unit: '% da população, estimativas da ONU',
      low: 'Menor',
      high: 'Maior',
      keywords: 'migrantes estrangeiros nascidos no exterior imigração migração',
    },
    'median-age': {
      name: 'Idade mediana',
      unit: 'anos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'média envelhecimento idosos jovens',
    },
    'aged-0-to-14': {
      name: 'População de 0 a 14 anos',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'jovens crianças',
    },
    'working-age-population': {
      name: 'População de 15 a 64 anos',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'idade ativa trabalhar adultos envelhecimento',
    },
    'aged-65-and-over': {
      name: 'População com 65 anos ou mais',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'idosos envelhecimento terceira idade',
    },
    'old-age-dependency': {
      name: 'Dependência de idosos',
      unit: 'pessoas com 65 anos ou mais por 100 pessoas de 15 a 64 anos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'razão envelhecimento terceira idade aposentadoria',
    },
    'co2-emissions': {
      name: 'Emissões de CO2',
      unit: 'parcela das emissões mundiais, sem o uso da terra',
      low: 'Menor',
      high: 'Maior',
      keywords: 'dióxido de carbono gás carbônico clima total',
    },
    'co2-per-person': {
      name: 'Emissões de CO2 por pessoa',
      unit: 'toneladas por ano, sem o uso da terra',
      low: 'Menor',
      high: 'Maior',
      keywords: 'dióxido de carbono gás carbônico clima per capita',
    },
    'greenhouse-gases-per-person': {
      name: 'Emissões de gases de efeito estufa por pessoa',
      unit: 'toneladas de CO2 equivalente por ano, sem o uso da terra',
      low: 'Menor',
      high: 'Maior',
      keywords: 'dióxido de carbono metano óxido nitroso clima GEE per capita',
    },
    temperature: {
      name: 'Temperatura',
      unit: 'média do ano em °C, estimativas de um modelo',
      low: 'Mais frio',
      high: 'Mais quente',
      keywords: 'clima tempo calor frio aquecimento graus Celsius',
    },
    'temperature-against-average': {
      name: 'Temperatura em relação a 1991–2020',
      unit: '°C acima ou abaixo da média de 1991–2020, estimativas de um modelo',
      low: 'Mais frio',
      high: 'Mais quente',
      keywords: 'anomalia mudança climática aquecimento global clima calor normal graus Celsius',
    },
    'air-pollution': {
      name: 'Poluição do ar (PM2,5)',
      unit: 'microgramas por metro cúbico, média anual, estimativas do IHME',
      low: 'Menor',
      high: 'Maior',
      keywords: 'partículas finas material particulado exposição qualidade PM2.5',
    },
    'electric-car-sales': {
      name: 'Vendas de carros elétricos e híbridos plug-in',
      unit: '% dos carros novos vendidos',
      low: 'Menor',
      high: 'Maior',
      keywords: 'veículos elétricos automóveis bateria emplacamentos frota transporte',
    },
    'freshwater-withdrawals': {
      name: 'Retirada de água doce',
      unit: '% da água renovável do próprio país (acima de 100%, retira mais do que isso)',
      low: 'Menor',
      high: 'Maior',
      keywords: 'uso consumo estresse hídrico escassez recursos irrigação captação',
    },
    'forest-area': {
      name: 'Área de floresta',
      unit: '% da área terrestre',
      low: 'Menor',
      high: 'Maior',
      keywords: 'florestas matas árvores desmatamento cobertura',
    },
    'protected-areas': {
      name: 'Áreas protegidas',
      unit: '% da terra e das águas territoriais',
      low: 'Menor',
      high: 'Maior',
      keywords: 'reservas naturais parques nacionais unidades de conservação marinhas biodiversidade',
    },
    'oil-production': {
      name: 'Produção de petróleo',
      unit: 'parcela da produção mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'óleo bruto barris combustível',
    },
    'gas-production': {
      name: 'Produção de gás natural',
      unit: 'parcela da produção mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'combustível fóssil',
    },
    'coal-production': {
      name: 'Produção de carvão',
      unit: 'parcela da produção mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'combustível fóssil mineração',
    },
    'electricity-per-person': {
      name: 'Geração de eletricidade por pessoa',
      unit: 'kWh por pessoa por ano',
      low: 'Menor',
      high: 'Maior',
      keywords: 'energia elétrica per capita',
    },
    'electricity-access': {
      name: 'Acesso à eletricidade',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'energia elétrica luz rede eletrificação',
    },
    'wheat-production': {
      name: 'Produção de trigo',
      unit: 'parcela da produção mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura lavoura cereal grão alimento',
    },
    'rice-production': {
      name: 'Produção de arroz',
      unit: 'parcela da produção mundial, pesado com a casca (paddy)',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura lavoura cereal grão alimento',
    },
    'soybean-production': {
      name: 'Produção de soja',
      unit: 'parcela da produção mundial',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura lavoura grão oleaginosa',
    },
    'coffee-production': {
      name: 'Produção de café',
      unit: 'parcela da produção mundial, café verde em grão',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura lavoura cafezinho',
    },
    'beef-production': {
      name: 'Produção de carne bovina',
      unit: 'parcela da produção mundial, inclui carne de búfalo',
      low: 'Menor',
      high: 'Maior',
      keywords: 'pecuária gado boi vaca búfalo abate',
    },
    'agricultural-land': {
      name: 'Terras agropecuárias',
      unit: 'lavouras e pastagens, % da área terrestre',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura pecuária campos cultivo',
    },
    'arable-land': {
      name: 'Terras aráveis',
      unit: 'lavouras temporárias, prados de corte e pousio, % da área terrestre',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura cultivo campos',
    },
    'cereal-yield': {
      name: 'Rendimento de cereais',
      unit: 'kg por hectare colhido',
      low: 'Menor',
      high: 'Maior',
      keywords: 'agricultura produtividade grãos lavoura trigo arroz milho',
    },
    'internet-users': {
      name: 'Usuários de internet',
      unit: '% da população',
      low: 'Menor',
      high: 'Maior',
      keywords: 'acesso online rede digital',
    },
    'mobile-subscriptions': {
      name: 'Linhas de celular',
      unit: 'por 100 habitantes, acima de 100 quando há mais de uma por pessoa',
      low: 'Menor',
      high: 'Maior',
      keywords: 'telefonia móvel telefone assinaturas chip',
    },
    'broadband-subscriptions': {
      name: 'Assinaturas de banda larga fixa',
      unit: 'por 100 habitantes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'internet fibra cabo DSL conexão',
    },
    'secure-servers': {
      name: 'Servidores seguros de internet',
      unit: 'certificados TLS/SSL válidos por milhão de habitantes, pelo país que os hospeda',
      low: 'Menor',
      high: 'Maior',
      keywords: 'web hospedagem TLS SSL certificados criptografia',
    },
    'scientific-articles': {
      name: 'Artigos científicos',
      unit: 'parcela dos artigos de ciência e engenharia do mundo',
      low: 'Menor',
      high: 'Maior',
      keywords: 'revistas publicações pesquisa técnicos',
    },
    'same-sex-marriage': {
      name: 'Casamento entre pessoas do mesmo sexo',
      unit: '% das pessoas que vivem onde é legal',
      low: 'Menos permissivo',
      high: 'Mais permissivo',
      keywords: 'gay homoafetivo lésbicas LGBT casar união civil lei direitos igualitário',
    },
    cannabis: {
      name: 'Cannabis para uso adulto',
      unit: '% das pessoas que vivem onde é legal',
      low: 'Menos permissivo',
      high: 'Mais permissivo',
      keywords: 'maconha marijuana drogas recreativo legalização legalizada lei',
    },
    'medical-cannabis': {
      name: 'Cannabis medicinal',
      unit: '% das pessoas que vivem onde é legal com receita médica',
      low: 'Menos permissivo',
      high: 'Mais permissivo',
      keywords: 'maconha marijuana medicinal receita pacientes remédio medicamento thc cbd canabidiol lei',
    },
  },
  categories: {
    labour: 'Trabalho',
    economy: 'Economia',
    trade: 'Comércio exterior',
    finance: 'Finanças',
    health: 'Saúde',
    society: 'Sociedade',
    population: 'População',
    environment: 'Meio ambiente',
    energy: 'Energia',
    agriculture: 'Agropecuária',
    technology: 'Tecnologia',
    laws: 'Leis',
  },
  changeUnits: {
    percent: 'pontos percentuais',
    'percent-change': 'variação em %',
    money: 'US$ correntes',
    'international-dollars': 'dólares internacionais correntes',
    price: 'US$ correntes',
    years: 'anos',
    degrees: '°C',
    index: 'pontos',
    'index-2010': 'pontos',
    'index-2015': 'pontos',
    'per-100k': PER_100K,
    'per-100k-adults': 'por 100 mil adultos',
    'per-1000-births': 'mortes por mil nascidos vivos',
    'per-100k-births': 'mortes por 100 mil nascidos vivos',
    'per-1000': PER_1000,
    'per-1000-women': 'nascimentos por mil mulheres de 15 a 19 anos',
    'per-100': PER_100,
    'per-100-working-age': PER_100_WORKING_AGE,
    'per-million': PER_MILLION,
    'per-km2': 'pessoas por km²',
    litres: 'litros por pessoa',
    births: 'filhos por mulher',
    tonnes: 'toneladas por pessoa',
    micrograms: 'microgramas por metro cúbico',
    'kg-per-hectare': KG_PER_HECTARE,
    kwh: 'kWh por pessoa',
    burgers: 'hambúrgueres por ano',
    'dollar-amount': 'US$ correntes',
    ...OUTPUT_UNITS,
    'us-dollars': 'US$ correntes',
  },
  axisUnits: {
    'index-2010': 'índice, 2010 = 100',
    'index-2015': 'índice, 2015 = 100',
  },
  population: 'População',
  continents: {
    Africa: 'África',
    Asia: 'Ásia',
    Europe: 'Europa',
    'North America': 'América do Norte',
    'South America': 'América do Sul',
    Oceania: 'Oceania',
    'Seven seas (open ocean)': 'Sete mares',
  },

  noData: 'Sem dados',
  outputStates: {
    production: { none: 'Sem produção', started: 'Começou', stopped: 'Parou' },
    total: { none: 'Zero', started: 'Saiu de zero', stopped: 'Caiu a zero' },
  },
  world: 'Mundo',
  estimate: 'Estimativa',
  markEstimate: (value) => `${value} est.`,

  describeRange: (from, to) => {
    if (from !== null && to !== null) return `${from} a ${to}`;
    if (to !== null) return `abaixo de ${to}`;
    return from === null ? 'qualquer valor' : `${from} ou mais`;
  },
  describeChangeUnit: (from, to, unit) =>
    `Variação ${to === null ? `desde ${from}` : `de ${from} a ${to}`}, ${unit}`,
  describeSparseChangeUnit: (years, unit) =>
    `Variação em cerca de ${years} ${years === 1 ? 'ano' : 'anos'}, ${unit}`,
  describeBandMove: ({ direction, from, to }) => {
    if (direction === null) return `menos de ${to} para cima ou para baixo`;
    const noun = direction === 'rise' ? 'alta' : 'queda';
    return to === null ? `uma ${noun} de ${from} ou mais` : `uma ${noun} de ${from} a ${to}`;
  },
  describeQuarterUnit: (from, to, unit) => `Último trimestre, de ${from} a ${to}, ${unit}`,
  describeLatestFigure: (periods) => `dado mais recente, ${periods}`,

  inPeriod: (period) => `em ${period}`,
  sincePeriod: (period) => `desde ${period}`,
  betweenPeriods: (from, to) => `de ${from} a ${to}`,
  againstYearsEarlier: (years) =>
    `em relação a ${years} ${years === 1 ? 'ano' : 'anos'} antes`,
  inNeitherPeriod: (_kind, from, to) => `em ${from} e em ${to}`,
  turnedBetween: (kind, turn, from, to) =>
    `${kind === 'production' ? `${TURN_WORDS[turn]} ` : ''}entre ${from} e ${to}`,
  estimatedCaption: (caption, isMarked) =>
    isMarked ? `${caption}, estimativa` : `${caption}, estimativa da OIT`,

  describeLevel: ({ indicatorId, value, period, end, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, LEVEL_WORDS[end][grammar.article]);
    return `${openSentence(grammar)} foi de ${value} em ${period}, ${ranking}.`;
  },
  describeChange: ({ indicatorId, direction, amount, from, to, rank }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    const verb = amount === null ? move.verb : `${move.verb} ${amount},`;
    return `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}, ${ranking}.`;
  },
  describePeerRank: (phrase) => {
    const { opposite } = phrase;
    const place = describePeerPlace(phrase);
    return opposite === null ? place : `${place} Só um foi na direção contrária: ${opposite}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }) =>
    `${openSentence(CHANGE_GRAMMAR[indicatorId])} ficou estável em ${value} entre ${from} e ${to}.`,
  describeOutputLevel: ({ indicatorId, value, period, share, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, 'maior');
    return `${openSentence(grammar)} foi de ${value} em ${period}, ${describeShare(share, indicatorId)}, ${ranking}.`;
  },
  describeNoOutput: ({ indicatorId, from, to }) => {
    if (!isProductId(indicatorId)) {
      const zeroPeriods = from === null ? to : `${from} e em ${to}`;
      return `${openSentence(GRAMMAR[indicatorId])} foi zero em ${zeroPeriods}.`;
    }
    const when = from === null ? to : `${from} nem em ${to}`;
    return `Não houve ${GRAMMAR[indicatorId].subject} em ${when}.`;
  },
  describeStartedOutput: ({ indicatorId, value, from, to }) =>
    isProductId(indicatorId)
      ? `Não houve ${GRAMMAR[indicatorId].subject} em ${from}; em ${to}, foi de ${value}.`
      : `${openSentence(GRAMMAR[indicatorId])} foi zero em ${from}; em ${to}, foi de ${value}.`,
  describeStoppedOutput: ({ indicatorId, value, from, to }) => {
    const end = isProductId(indicatorId) ? 'não houve produção' : 'foi zero';
    return `${openSentence(GRAMMAR[indicatorId])} foi de ${value} em ${from}; em ${to}, ${end}.`;
  },
  describeGrowth: ({ indicatorId, direction, value, period, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} ${value} em ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId, period) =>
    `${openSentence(GRAMMAR[indicatorId])} ficou praticamente estável em ${period}.`,
  describeBalance: ({ indicatorId, direction, value, period, rank }) => {
    const { subject, sides } = BALANCE_WORDS[indicatorId];
    const side = sides[direction];
    const balance = `${subject} ${side.verb} ${value} ${side.measure} em ${period}`;
    return `${balance}, ${describeMoveRank(rank, side)}.`;
  },
  describeEvenBalance: (indicatorId, period) =>
    `${BALANCE_WORDS[indicatorId].evenly} em ${period}.`,
  describeBelow: (value) => `menos de ${value}`,
  describeFlooredLevel: ({ indicatorId, floor, period, countryCount, total }) => {
    const level = `${openSentence(GRAMMAR[indicatorId])} ficou abaixo de ${floor} em ${period}`;
    return `${level}. A fonte não dá o número exato abaixo desse nível, onde estão ${countryCount} de ${total} países.`;
  },
  describeFlooredChange: ({ indicatorId, direction, floor, from, to }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const change = `${openSentence(grammar)} ${grammar.moves[direction].verb} ${describeEnds(from, to)}`;
    return `${change}. A fonte não dá o número exato abaixo de ${floor}; por isso, não se sabe o tamanho total da variação.`;
  },
  describeHiddenChange: ({ indicatorId, floor, from, to }) => {
    const level = `${openSentence(CHANGE_GRAMMAR[indicatorId])} ficou abaixo de ${floor} em ${from} e em ${to}`;
    return `${level}. A fonte não dá o número exato abaixo desse nível; por isso, uma variação não apareceria.`;
  },
  describeEstimatedLevel: ({ indicatorId, value, period, isMarked, estimatedPeriods }) => {
    const level = `${openSentence(GRAMMAR[indicatorId])} foi de ${value} em ${period}`;
    if (isMarked) return `${level}. A fonte marca este dado como estimado ou provisório.`;
    return `${level}, segundo estimativa da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: ({ indicatorId, direction, from, to, isMarked, estimatedPeriods }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const { verb } = grammar.moves[direction];
    const change = `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}`;
    if (isMarked) return `${change}. ${describeMarkedYears(estimatedPeriods)}`;
    return `${change}, segundo estimativas da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: ({ indicatorId, value, from, to, isMarked, estimatedPeriods }) => {
    const steady = `${openSentence(CHANGE_GRAMMAR[indicatorId])} ficou estável em ${value} entre ${from} e ${to}`;
    if (isMarked) return `${steady}. ${describeMarkedYears(estimatedPeriods)}`;
    return `${steady}, segundo estimativas da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describePlaceMove: ({ indicatorId, direction, isSteady, size, turn, years, before }) => {
    const { verb } = CHANGE_GRAMMAR[indicatorId].moves[direction];
    const span = `em ${countYearsPtBR(years)}`;
    const subject = getPlaceSubject(indicatorId);
    if (turn !== null) return `${subject} ${turn === 'started' ? 'saiu de' : 'caiu a'} zero ${span}.`;
    const move = size === null ? 'quase não mudou' : `${verb} ${isSteady ? 'apenas ' : ''}${size}`;
    const tail = before === null ? '' : `, ${describeBefore(indicatorId, before)}`;
    return `${subject} ${move} ${span}${tail}.`;
  },
  indicatorNotes: {
    'big-macs-per-gdp-per-person':
      'O PIB per capita é a economia dividida pelo número de habitantes, não um salário: isto mostra, de forma aproximada, até onde vai uma parcela média da economia, não o que um trabalhador ganha.',
  },
  euroArea: 'zona do euro',
  euroAreaPriceNote:
    'O preço do Big Mac usado é o que a The Economist publica para toda a zona do euro, não o do próprio país.',
  euroAreaShare:
    'Zona do euro: a The Economist publica um só preço para todos os membros; por isso, eles dividem uma posição e contam como um país.',
  describeBreaks: (periods) => {
    const breaks = periods.length > 1 ? 'quebras' : 'uma quebra';
    return `O ILOSTAT registra ${breaks} nesta série em ${LIST.format(periods)}; por isso, a variação pode não ser comparável.`;
  },

  timeline: 'Linha do tempo',
  yearShown: 'Ano exibido no mapa',
  playYears: 'Reproduzir os anos',
  pauseYears: 'Pausar',
  latestIn: (year) => `Mais recente, ${year}`,

  legend: 'Legenda',
  collapseLegend: 'Recolher legenda',
  showLegend: 'Mostrar legenda',
  change: 'Variação',
  chooseStartYear: 'Variação desde que ano',
  startYearBefore: 'Desde',
  chooseWindow: 'Variação em quantos anos',
  windowBefore: 'Em',
  windowAfter: 'anos',
  showDetails: 'Quantos países em cada cor',
  hideDetails: 'Ocultar detalhes',
  loading: 'Carregando…',
  loadingData: 'Carregando os dados do indicador…',
  dataFailed: 'Não foi possível carregar os dados do indicador.',
  mapFailed: 'Não foi possível carregar o mapa. Recarregue a página para tentar de novo.',
  tryAgain: 'Tentar de novo',
  highlightOnMap: 'Destacar países no mapa',
  countHighlighted: (count) => `${count} ${count === 1 ? 'país' : 'países'} em destaque`,
  clearHighlight: 'Limpar o destaque',
  onlyHighlighted: 'Só os destacados',
  describeBand: (countryCount, range) =>
    `${countryCount} ${countryCount === 1 ? 'país' : 'países'}: ${range}`,
  describeCoverage: (withData) => `${withData} países com dados. Escolha uma barra para ver quais são.`,
  describeProducers: (producerCount) =>
    `${producerCount} países produtores. Escolha uma barra para ver quais são.`,
  countNoOutput: (kind, noOutputCount) =>
    kind === 'production'
      ? `Sem produção: ${noOutputCount} países`
      : `Zero: ${noOutputCount} ${noOutputCount === 1 ? 'país' : 'países'}`,
  belowFloor: (floor) => `Abaixo de ${floor} nos dois anos`,
  countBelowFloor: (floor, countryCount) =>
    `Abaixo de ${floor} nos dois anos: ${countryCount} ${countryCount === 1 ? 'país' : 'países'}`,
  describeWorldOutput: (value, period) => `Total mundial: ${value} em ${period}`,
  countEstimates: (estimateCount, withData) => `Estimativa: ${estimateCount} dos ${withData} países`,
  countEuroArea: (countryCount) =>
    `Zona do euro: um só preço para ${countryCount} países, contado uma vez`,
  countNoData: (withoutData) => `Sem dados: ${withoutData} países e territórios`,
  describeSource: (source) => `Fonte: ${source}`,
  sourceNotices: {
    bis: 'A tradução destes textos não é uma tradução oficial do BIS.',
    copernicus:
      'Contém informações modificadas do Copernicus Climate Change Service 2026. Nem a Comissão Europeia nem o ECMWF são responsáveis pelo uso que se faça delas.',
    'who-health-estimates':
      'O ajuste por idade é uma adaptação de uma obra da Organização Mundial da Saúde (OMS), que não o fez nem o endossa.',
  },
  sources: {
    'world-bank': 'Banco Mundial',
    'ilo-modelled': 'estimativas modeladas da OIT',
    'ilostat-quarterly': 'ILOSTAT (OIT), dados trimestrais nacionais',
    'ilostat-social-protection': 'ILOSTAT (OIT), cobertura da proteção social (ODS 1.3.1)',
    'ilostat-public-sector': 'ILOSTAT (OIT), emprego por setor público ou privado',
    'ilostat-ai-exposure': 'ILOSTAT (OIT), emprego por exposição à IA generativa',
    'oecd-social-spending':
      'OCDE (2026), Social Expenditure Database (SOCX), data-explorer.oecd.org',
    'oecd-health': 'OCDE (2026), Healthcare coverage, data-explorer.oecd.org',
    'oecd-house-prices':
      'OCDE (2026), Analytical house prices indicators, data-explorer.oecd.org',
    ember: 'Ember (2026), Monthly EV sales, ember-energy.org',
    'who-health-estimates':
      'OMS, Global Health Estimates 2023, CC BY-NC-SA 3.0 IGO, com ajuste por idade feito para este app',
    bis: 'BIS (2026), Selected residential property prices, data.bis.org',
    'un-population': 'World Population Prospects 2024 da ONU, via Our World in Data',
    'world-bank-child-mortality':
      'Grupo Interagencial da ONU para Estimativas da Mortalidade Infantil, via Banco Mundial',
    'world-bank-who': 'Global Health Expenditure Database da OMS, via Banco Mundial',
    'world-bank-itu': 'UIT, via Banco Mundial',
    'world-bank-edgar': 'EDGAR, JRC da Comissão Europeia, via Banco Mundial',
    'world-bank-ipu': 'União Interparlamentar, via Banco Mundial',
    'world-bank-un-population': 'World Population Prospects da ONU, via Banco Mundial',
    'world-bank-un-migrant-stock': 'International Migrant Stock da ONU (DESA), via Banco Mundial',
    'world-bank-oecd': 'Banco Mundial e OCDE, contas nacionais',
    'world-bank-ppp':
      'Programa de Comparação Internacional, Eurostat, OCDE e FMI, via Banco Mundial',
    'world-bank-icao': 'OACI, Civil Aviation Statistics of the World, via Banco Mundial',
    'world-bank-imf-oecd': 'FMI (balanço de pagamentos), OCDE e Banco Mundial',
    'world-bank-comtrade': 'UN Comtrade e WITS, via Banco Mundial',
    'world-bank-imf-payments': 'Balance of Payments Statistics do FMI, via Banco Mundial',
    'world-bank-imf-credit': 'FMI (International Financial Statistics), OCDE e Banco Mundial',
    'world-bank-imf-public-debt': 'Banco Mundial e FMI, Quarterly Public Sector Debt',
    'world-bank-wfe': 'World Federation of Exchanges, via Banco Mundial',
    'world-bank-imf-access': 'Financial Access Survey do FMI, via Banco Mundial',
    'world-bank-maternal-mortality':
      'OMS, UNICEF, UNFPA e Banco Mundial, Trends in Maternal Mortality',
    'world-bank-who-unicef': 'OMS e UNICEF, via Banco Mundial',
    'world-bank-who-tuberculosis': 'Global Tuberculosis Report da OMS, via Banco Mundial',
    'world-bank-fao': 'FAO, FAOSTAT, via Banco Mundial',
    'world-bank-who-observatory': 'Global Health Observatory da OMS, via Banco Mundial',
    'world-bank-jmp': 'Joint Monitoring Programme da OMS e do UNICEF, via Banco Mundial',
    'world-bank-fao-population': 'FAO e Banco Mundial',
    'world-bank-un-urbanisation': 'World Urbanization Prospects da ONU, via Banco Mundial',
    'world-bank-ihme': 'Global Burden of Disease Study 2023 do IHME, via Banco Mundial',
    'world-bank-aquastat': 'FAO, AQUASTAT, via Banco Mundial',
    'world-bank-protected-planet': 'UNEP-WCMC e UICN, Protected Planet, via Banco Mundial',
    'world-bank-netcraft': 'Netcraft, Secure Server Survey, via Banco Mundial',
    'world-bank-nsf':
      'National Science Foundation dos EUA, Science and Engineering Indicators, via Banco Mundial',
    'world-bank-unodc':
      'Escritório da ONU sobre Drogas e Crime (UNODC), via Banco Mundial',
    copernicus: 'Copernicus Climate Change Service (ERA5), adaptado por Our World in Data',
    eia: 'U.S. Energy Information Administration',
    'eia-per-person': 'Banco Mundial (população); U.S. Energy Information Administration',
    fao: 'FAO, FAOSTAT (Crops and livestock products), via Our World in Data',
    economist: 'The Economist, índice Big Mac, CC BY 4.0',
    'economist-per-gdp': 'Banco Mundial (PIB per capita); The Economist, índice Big Mac, CC BY 4.0',
    velasco:
      'Kristopher Velasco, LGBTI National Policy Dataset, Version 3.0 (2026), CC BY 4.0, com alguns anos alterados e territórios acrescentados à mão para este app',
    'compiled-laws': 'Compilado para este app a partir das leis e decisões judiciais de cada país',
    'compiled-medical-rules':
      'Compilado para este app a partir das leis e das páginas de órgãos oficiais de cada país',
  },

  bar: BAR_PT_BR,
  headline: createHeadlinePtBR(HEADLINE_GRAMMAR),
  places: PLACES_PT_BR,
  report: REPORT_PT_BR,
  statuses: STATUSES_PT_BR,
  peers: PEERS_PT_BR,
  explanations: EXPLANATIONS_PT_BR,
  explanationParts: {
    measures: 'O que mede',
    reading: 'Como ler',
    origin: 'De onde vem',
    keepInMind: 'Tenha em mente',
  },
  aboutIndicator: (name) => `Sobre este indicador: ${name}`,
  closeExplanation: 'Fechar a explicação',
  kinds: {
    'higher-better': 'Maior é melhor',
    'lower-better': 'Menor é melhor',
    'world-share': 'Parcela do mundo',
    'some-estimates': 'Algumas estimativas',
    'marked-estimates': 'Algumas estimativas',
    estimates: 'Estimativas',
    sparse: 'Não todo ano',
    quarterly: 'Trimestral',
  },
  kindDetails: {
    'higher-better': 'Maior é melhor',
    'lower-better': 'Menor é melhor',
    'world-share': 'Pintado pela parcela do mundo',
    'some-estimates': 'Estimado por um modelo onde um país não tem pesquisa',
    'marked-estimates': 'Marcado pela fonte como estimado ou provisório em alguns países',
    estimates: 'Estimado pela fonte para todos os países',
    sparse: 'Não é medido todo ano em todos os países',
    quarterly: 'Um número por trimestre',
  },
  betterSides: {
    up: 'Maior é melhor.',
    down: 'Menor é melhor.',
    neither: 'Nenhum dos lados é melhor.',
  },
  describeChangeColors: (side, isPercent) =>
    `Em uma variação, ${CHANGE_COLORS[side]}${isPercent ? ', em %' : ''}.`,
  describeOnlyChangeColors: (side, isPercent) =>
    `${CHANGE_COLORS[side]}${isPercent ? ', em %' : ''}.`,
  readingNotes: {
    'house-prices-to-income':
      'Uma queda quer dizer que os imóveis ficaram mais baratos frente à renda. Chamar isso de melhor é uma leitura deste app, não da OCDE.',
  },
  noLevelMap:
    'Não há mapa do número em si: todos os países estão em 100 no mesmo ano, e o índice não diz qual deles é maior.',
  onlyDarkerIsHigher: 'Uma cor mais escura é um número maior.',
  darkerIsHigher: 'No número de um ano, uma cor mais escura é um número maior.',
  shareColors: {
    production:
      'No número de um ano, a cor é a parcela da produção mundial: quanto mais escura, maior a parcela.',
    total: 'No número de um ano, a cor é a parcela do total mundial: quanto mais escura, maior a parcela.',
  },
  describeTwoSides: ({ side, low, high }) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `No número de um ano, as cores têm dois lados: ${lowColor} (${low}) e ${highColor} (${high}).`;
  },
  describeOnlySides: ({ side, low, high }) => {
    const [lowColor, highColor] = SIDE_COLORS[side];
    return `As cores têm dois lados: ${lowColor} (${low}) e ${highColor} (${high}).`;
  },
  describeFloorReading: (floor) =>
    `Países abaixo de ${floor} aparecem como <${floor}, porque a fonte não dá o número exato. Em uma variação, os que estão abaixo nos dois anos têm uma cor clara própria.`,
  describeSparsePace: (first) =>
    `Números desde ${first}, mas não todo ano em todos os países.`,
  describeYearlyPace: (first, last) => `Um número por ano, de ${first} a ${last}.`,
  describeQuarterlyPace: (first) => `Um número por trimestre, desde ${first}.`,
  describeLatestMap: ({ countryCount, from, to, isEuroAreaOnce }) => {
    const span = from === to ? `, em ${to}` : `, de ${from} a ${to}`;
    const period = from === null ? '' : span;
    const euroArea = isEuroAreaOnce ? ', com a zona do euro contada uma vez' : '';
    return `O mapa mais recente tem números de ${countryCount} países${period}${euroArea}.`;
  },
  describeUpdate: (month) => `A fonte os atualizou pela última vez em ${month}.`,

  findIndicator: 'Buscar um indicador',
  searchPlaceholder: 'Buscar um indicador…',
  searchEmpty: 'Nenhum indicador corresponde a essas palavras.',
  searchEnterHint: 'Enter abre o indicador destacado',
  searchEscapeHint: 'Esc limpa a busca e depois fecha',
  allIndicators: 'Todos',
  recentIndicators: 'Recentes',
  collectionsTitle: 'Coleções',
  themesTitle: 'Temas',
  indicatorGroups: 'Grupos de indicadores',
  collections: {
    ageing: 'Envelhecimento',
    'cost-of-living': 'Custo de vida',
    'climate-and-energy': 'Clima e energia',
    'digital-life': 'Vida digital',
    work: 'Emprego',
    'ai-and-society': 'A IA melhora a sociedade?',
  },
  sections: {
    'size-and-growth': 'Tamanho e crescimento',
    'prices-and-spending': 'Preços e consumo das famílias',
    'saving-and-investment': 'Poupança, investimento e governo',
    sectors: 'Campo, indústria e serviços',
    'life-and-deaths': 'Duração da vida e mortes',
    illness: 'Doenças e prevenção',
    'food-and-alcohol': 'Alimentação, peso e álcool',
    care: 'Atendimento e serviços básicos',
    'people-and-places': 'Quantas pessoas, e onde',
    'births-and-migration': 'Nascimentos, mortes e migração',
    ages: 'Idade da população',
  },
  describeGroup: (name, count) => `${name}, ${count} ${count === 1 ? 'indicador' : 'indicadores'}`,
  describeHits: (count, themeCount) => {
    const indicators = count === 1 ? '1 indicador' : `${count} indicadores`;
    return `${indicators} em ${themeCount === 1 ? '1 tema' : `${themeCount} temas`}.`;
  },
  keepGroupHint: 'Escolha um tema para ficar só com seus resultados.',
  mainIndicators: 'Principais',
  mainIndicator: 'Indicador principal',
  onTheMap: 'agora no mapa',
  clearSearch: 'Limpar a busca',
  closeFinder: 'Fechar',
  chooseHint: '↑↓ escolhe',
  groupHint: '←→ tema',
  openHint: 'Enter abre',
  swipeHint: 'Deslize a linha acima para ver mais temas',
  chooseLanguage: 'Idioma',
  copyLink: 'Copiar link',
  copyLinkTo: (names) => `Copiar link: ${names}`,
  linkCopied: (names) => `Link copiado: ${names}`,
  copyByHand: 'Copie este link',
  closeLink: 'Fechar o link',


  backToMap: 'Voltar ao mapa',
  closePage: 'Fechar e voltar ao mapa',

  ledger: 'Ranking',
  findCountry: 'Buscar um país',
  noCountryFound: 'Nenhum país aqui tem esse nome.',
  rankFrom: { lowest: 'Posição, a partir do menor', highest: 'Posição, a partir do maior' },
  country: 'País',
  region: 'Região',
  year: 'Ano',
  quarter: 'Trimestre',
  from: 'De',
  to: 'Para',
  changeIn: (unit) => (unit === '' ? 'Variação' : `Variação, ${unit}`),
  sinceYear: (year) => `Desde ${year}`,
  figure: 'Número',
  figures: 'Dados',
  survey: 'Pesquisa',
  unrankedEstimates: (isMarked) =>
    isMarked ? 'Estimativas, sem posição' : 'Estimativas da OIT, sem posição',
  unrankedFloored: (floor) => `Abaixo de ${floor} em um ou nos dois anos, sem posição`,
  unrankedStarted: {
    production: 'Começaram a produzir, sem posição',
    total: 'Saíram de zero, sem posição',
  },
  unrankedNoOutput: { production: 'Sem produção, sem posição', total: 'Zero, sem posição' },
  worldShare: '% do mundo',

  compare: 'Comparar',
  compareCountry: (country) => `Comparar com outros países: ${country}`,
  pickToCompare: 'Escolha outro país no mapa para comparar',
  cancelPicking: 'Cancelar',
  closeComparison: 'Fechar a comparação',
  openSummary: (country) => `Abrir o resumo: ${country}`,
  addCountry: 'Adicionar país',
  removeCountry: (country) => `Remover: ${country}`,
  countryLimit: 'Até dez países',
  comparedFigures: 'Dados lado a lado',
  changeBetween: (periods, unit) =>
    unit === '' ? `Variação, ${periods}` : `Variação, ${periods}, ${unit}`,
  changeOverYears: (years, unit) =>
    `Variação em ${years} ${years === 1 ? 'ano' : 'anos'}${unit === '' ? '' : `, ${unit}`}`,
  changeOnYearEarlier: (unit) => `Variação em um ano${unit === '' ? '' : `, ${unit}`}`,

  describeMap: (indicatorName) => `Mapa-múndi colorido por indicador: ${indicatorName}`,
  mapZoom: 'Zoom do mapa',
  zoomIn: 'Aproximar',
  zoomOut: 'Afastar',
  showWorld: 'Mostrar o mundo inteiro',

  resizeSheet: 'Arraste para mudar a largura da ficha',
  closeSheet: (country) => `Fechar a ficha: ${country}`,
  noIndicatorData: 'Sem dados para este indicador',
  noPeriodData: 'Sem dados para este período',
  noChangeData: 'Dados insuficientes para mostrar a variação',
  neighbours: 'Vizinhos',
  otherIndicators: 'Outros indicadores',
  latestQuarter: 'último trimestre',
  onYearEarlier: (unit) => `${unit} em um ano`.trim(),

  chartFrequency: 'Frequência do gráfico',
  annual: 'Anual',
  quarterly: 'Trimestral',
  quarterlyNote:
    'Dados trimestrais nacionais, sem ajuste sazonal. Compare cada trimestre com o mesmo trimestre do ano anterior.',
  yearShownFor: (title) => `Ano exibido no gráfico: ${title}`,
  quarterShownFor: (title) => `Trimestre exibido no gráfico: ${title}`,
  valueInPeriod: (value, period) => `${value} em ${period}`,
  peakInPeriod: (value, period) => `pico de ${value} em ${period}`,
  noDataFor: (name) => `${name}: sem dados`,
  noDataIn: (name, period) => `${name}: sem dados em ${period}`,
  noFigure: 'sem dado',
  noFigureThisYear: (name) => `${name}: sem dado neste ano`,
  bridgedYears: 'Pontilhado: sem dado nesses anos',
  bridgedQuarters: 'Pontilhado: sem dado nesses trimestres',
  withYearEarlier: (current, value) =>
    value === null ? `${current}, sem dado de um ano antes` : `${current}, ${value} um ano antes`,
  describeCountryChart: ({ title, country, from, to }) => `${title}, ${country}, de ${from} a ${to}.`,
  describeWorldChart: ({ title, country, from, to }) =>
    `${title}, ${country} e mundo, de ${from} a ${to}.`,
};
