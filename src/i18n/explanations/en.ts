import type { Explanations } from '../phrases';

export const EXPLANATIONS_EN: Explanations = {
  unemployment: {
    line: 'People without work who are looking for it, % of the labour force',
    measures:
      'Out of every 100 people in the labour force, meaning those who work or are looking for work, how many have no job and are looking for one.',
    keepInMind:
      'People who want a job but are not looking for one are not counted. Many countries lack a survey every year, and a model fills those years: these estimates are hatched on the map and never ranked.',
  },
  'unemployment-quarterly': {
    line: 'Jobless people quarter by quarter, % of the labour force',
    measures:
      'Out of every 100 people who work or are looking for work, how many had no job in the quarter, as measured by each country.',
    keepInMind:
      'Countries differ in who they count as looking for work. The figures keep their seasonal ups and downs, so compare a quarter with the same quarter a year earlier. The latest quarter is not the same for every country.',
  },
  'youth-unemployment': {
    line: 'Unemployed people aged 15 to 24, % of the labour force of that age',
    measures:
      'Out of every 100 people aged 15 to 24 who work or are looking for work, how many have no job and are looking for one.',
    keepInMind:
      'It is not a share of all young people: students who are not looking for work are left out. Years without a national survey are filled by a model; those estimates are hatched on the map and never ranked.',
  },
  'women-in-labour-force': {
    line: 'Women who work or are looking for work, % of those aged 15 and over',
    measures:
      'Out of every 100 women aged 15 and over, how many have a job or are looking for one.',
    keepInMind:
      'Unpaid work, such as care and housework, is often left out. Women who study or are retired lower the figure. Years without a national survey are filled by a model; those estimates are hatched and never ranked.',
  },
  'public-employees': {
    line: 'How many of the people with a job work in the public sector',
    measures:
      'People who work in the public sector, as a share of everyone with a job, the self-employed included. Most figures come from labour force surveys.',
    keepInMind:
      'Who counts as public differs by country, such as the staff of state-owned companies. China, Germany, Italy, Russia and India have no recent figure. The figures from before the last change of method are left out.',
  },
  'jobs-exposed-to-ai': {
    line: 'How many people work in jobs with tasks that AI could do or help with',
    measures:
      'People in occupations that the ILO puts in one of its four levels of exposure, from low to highest, as a share of everyone with a job.',
    keepInMind:
      'Exposed does not mean lost: AI can change a job or help with it. Occupations with minimal exposure are not counted, nor those the source leaves unclassified, so a share can be too low. The US, China and Japan have no figure.',
  },
  gdp: {
    line: 'Size of the economy: all goods and services produced in a year, in US$',
    measures:
      'Gross domestic product: the value of all the goods and services produced in the country in a year, in US dollars of that year.',
    keepInMind:
      'The total depends on how many people a country has, so it does not show how well off they are. Over time, it also moves with inflation and with the exchange rate against the dollar.',
  },
  'gdp-per-capita': {
    line: 'The economy divided by the number of people, in US$',
    measures:
      'Gross domestic product, the value of everything the country produces in a year, divided by its population. In US dollars of that year.',
    keepInMind:
      'It is an average of the economy, not a salary, and does not show how income is shared. It ignores price differences between countries, and moves with inflation and the exchange rate.',
  },
  'gdp-per-capita-ppp': {
    line: 'GDP per person, adjusted for the price level of each country',
    measures:
      'The economy divided by the population, in international dollars: a unit that buys about the same amount of goods and services in every country.',
    keepInMind:
      'International dollars are not real money, so do not compare them with US$. For countries that took no part in the price surveys, the price level is estimated by a model. Changes over time include inflation.',
  },
  'gdp-per-capita-growth': {
    line: 'How much GDP per person changed in a year, in %, without inflation',
    measures:
      'How much the economy per person grew or shrank compared with the year before, once the effect of rising prices is removed.',
    keepInMind:
      'A strong year can simply follow a very weak one. The economy can grow while this figure falls, if the population grows faster. It does not show who gained from the growth.',
  },
  'gdp-growth': {
    line: 'How much the whole economy changed in a year, in %, without inflation',
    measures:
      "How much the country's production of goods and services grew or shrank compared with the year before, once the effect of rising prices is removed.",
    keepInMind:
      'Part of the growth can come from having more people, so compare it with growth per person. A strong year can simply follow a very weak one. The output of services is hard to measure.',
  },
  inflation: {
    line: 'How much consumer prices rose in a year, in %',
    measures:
      "How much the cost of a typical household's basket of goods and services changed compared with the year before.",
    keepInMind:
      'Lower inflation means prices rise more slowly, not that they fall. Each country has its own basket, and the average can differ a lot from what one family pays. It does not say whether a country is cheap or expensive. The 2025 figure of the United States comes from the US Bureau of Labor Statistics and uses the average of eleven months, because the index for October 2025 was never published.',
  },
  'big-mac-price': {
    line: 'What one Big Mac costs in each country, in US$',
    measures:
      'The price of a Big Mac, a burger sold in many countries, converted to US dollars at the market exchange rate.',
    keepInMind:
      'A higher price can mean dearer living or just a strong currency. There is one price a year, and countries without a surveyed price are missing. Euro countries all show the same euro-area price, not their own.',
  },
  'big-macs-per-gdp-per-person': {
    line: "How many Big Macs a year's GDP per person would buy",
    measures:
      'GDP per person, the economy divided by the number of people, divided by the local price of a Big Mac. The result is a number of burgers a year.',
    keepInMind:
      'GDP per person is not a salary, so this is not what a worker can buy, and it does not show how income is shared. Euro countries all use the same euro-area price, not their own.',
  },
  'real-house-prices': {
    line: 'How much home prices moved, once inflation is taken out',
    measures:
      'The price of homes in each country, divided by consumer prices. The index is 100 in 2010, and each year is the mean of its four quarters.',
    keepInMind:
      'It does not say where homes cost more, only how far prices moved in each country. Most series cover new and existing homes in the whole country, but not all do. The World is an average made by the BIS.',
  },
  'house-prices-to-income': {
    line: 'Whether home prices grew faster or slower than incomes',
    measures:
      'The price of homes divided by the income people have after taxes, per person. The index is 100 in 2015 in every country.',
    keepInMind:
      'It does not say how many years of income a home costs, nor where homes are more affordable. Interest rates and rents are not in it, and an average hides large gaps between cities and between people.',
  },
  'household-consumption': {
    line: 'What households spend in a year per person, in US$ at 2015 prices',
    measures:
      'What households spend on goods and services in a year, divided by the population. In US dollars at 2015 prices, so inflation is removed.',
    keepInMind:
      'It is an average and hides differences between rich and poor. It also counts spending by non-profit bodies that serve households. In many countries it is what remains after other spending is taken from GDP, so errors can be large.',
  },
  investment: {
    line: 'Spending on buildings, machinery and stocks of goods, % of GDP',
    measures:
      'What companies, government and households add in a year to buildings, machinery, roads and stocks of goods, compared with the size of the economy.',
    keepInMind:
      'It does not count buying shares or putting money in the bank. It includes goods that were made and not yet sold, so it can move quickly from one year to the next. It does not show how useful the investment was.',
  },
  savings: {
    line: 'Income the country does not spend on consumption, % of GDP',
    measures:
      'The part of the income of the whole country, meaning families, companies and government, that is not spent on consumption in the year.',
    keepInMind:
      'It is not what families alone put aside. Money received from abroad, such as remittances, counts as income. The figure can be below zero when a country consumes more than its income.',
  },
  'government-consumption': {
    line: 'What government spends on services and staff, % of GDP',
    measures:
      'What government spends in a year on day-to-day goods, services and the pay of its staff, for example in schools and defence, compared with the economy.',
    keepInMind:
      'It is not the whole public budget: building roads or hospitals counts as investment, and pensions and other cash benefits are left out. It does not show the quality of public services.',
  },
  'pension-spending': {
    line: 'What the state pays in old-age pensions, as a share of GDP',
    measures:
      'Cash that public schemes pay for old age, such as old-age and early retirement pensions, as a share of GDP. Care at home or in a residence is not included.',
    keepInMind:
      "It shows spending, not how generous pensions are: countries with more older people spend more, and the share falls when GDP jumps. Survivors' pensions are counted apart. Only OECD members and a few others report.",
  },
  'central-government-debt': {
    line: 'What the central government owes, in US dollars',
    measures:
      'What the central (federal) government owes at the year-end exchange rate, so a currency swing moves it. State, provincial and local debts are left out.',
    keepInMind:
      'Countries count different debts: the UK and Australia add the pensions they owe to public employees, over a fifth of the total, and most do not. The whole public debt of China and federal countries is larger. India and others are missing.',
  },
  'central-government-debt-to-gdp': {
    line: 'What the central government owes, compared with the economy',
    measures:
      'All that the central (federal) government owes at the end of the year, as a share of GDP. Debts of states, provinces and local governments are left out.',
    keepInMind:
      'Countries count different debts: the UK and Australia add the pensions they owe to public employees, over a fifth of the total, and most do not. The whole public debt of China and federal countries is larger. India and others are missing.',
  },
  'agriculture-share': {
    line: 'What farming, forestry and fishing add to the economy, % of GDP',
    measures:
      'The part of the economy that comes from crops, livestock, forestry and fishing, after subtracting what these activities buy from others.',
    keepInMind:
      'A falling share can mean that other sectors grew, not that farms produce less. Food processing is counted as manufacturing. Where families eat what they grow, the value is estimated and less precise.',
  },
  'manufacturing-share': {
    line: 'What factories add to the economy, % of GDP',
    measures:
      'The part of the economy that comes from turning materials into new products, after subtracting the materials and services that were bought.',
    keepInMind:
      'Mining, construction and energy are not included. A falling share can mean that services grew, not that factories make less. Small and informal workshops are often missed by the surveys.',
  },
  'services-share': {
    line: 'What services add to the economy, from shops to schools, % of GDP',
    measures:
      'The part of the economy that comes from services: trade, transport, hotels, banks, health, education, public administration and others.',
    keepInMind:
      'It includes government services as well as private ones. Unpaid and informal work often goes unrecorded. The figure does not separate banks from small street trade.',
  },
  'air-passengers': {
    line: 'Passengers a year on airlines registered in the country',
    measures:
      'How many passengers a year fly with the airlines registered in the country, on domestic and international flights, wherever they fly.',
    keepInMind:
      "It does not count the country's visitors or its airports. A country that is home to a large airline has a high figure even if few of the passengers are its own. A passenger counts once per flight, so one person can count many times.",
  },
  trade: {
    line: 'Everything the country sells and buys abroad, % of GDP',
    measures:
      'The value of the goods and services sold to other countries plus those bought from them, compared with the size of the economy.',
    keepInMind:
      'It can pass 100%, because it counts the full value of goods, and GDP counts only the value added in the country. It does not say whether a country sells more than it buys.',
  },
  exports: {
    line: 'Goods and services sold to other countries, % of GDP',
    measures:
      'The value of the goods and services that the country sells to the rest of the world in a year, compared with the size of its economy.',
    keepInMind:
      'It counts the full value of what is sold, imported parts included, so it can be high where goods are only assembled. It does not show how much the country buys from abroad.',
  },
  'foreign-investment': {
    line: 'Money foreign investors put into companies in the country, % of GDP',
    measures:
      'What foreign investors put in a year into companies of the country where they hold a lasting stake, 10% or more of the votes, minus what they take out.',
    keepInMind:
      'It can be below zero when investors take out more than they bring in. One large deal can change a year. It leaves out money that these companies raise inside the country.',
  },
  'current-account': {
    line: 'What comes in from other countries minus what goes out, % of GDP',
    measures:
      'What the country receives from abroad for exports, income such as interest and wages, and transfers such as remittances, minus what it pays.',
    keepInMind:
      "A deficit means the country pays out more than it receives and covers the gap with foreign money. Loans and investments themselves are not counted. It is not the same as the government's deficit.",
  },
  remittances: {
    line: 'Money received from people abroad, % of GDP',
    measures:
      'Money and goods that households receive from people living abroad, plus the pay of residents who work for employers in other countries for a short time.',
    keepInMind:
      'It includes the pay of cross-border workers, not only what migrants send. Missing years can repeat the nearest known figure. It does not show how many families receive the money.',
  },
  'high-tech-exports': {
    line: 'Aircraft, computers, medicines and others, % of manufactured exports',
    measures:
      'Out of every US$100 of manufactured goods sold abroad, how much comes from products that need a lot of research, such as aircraft, computers and medicines.',
    keepInMind:
      'It is a share of manufactured exports, not of all exports: a country that sells few manufactured goods can still be high. Goods imported and sold on should be left out, but not every country reports them.',
  },
  'ict-service-exports': {
    line: 'Computer, telecom and information services, % of service exports',
    measures:
      'Out of every US$100 of services sold abroad, how much comes from computer, telecommunications and information services.',
    keepInMind:
      'It is a share of services, not of all exports, so it says little about the size of the sector. Postal and courier services are counted too. Phones and computers are goods and are not included.',
  },
  'private-credit': {
    line: 'Loans and other credit to companies and people, % of GDP',
    measures:
      'What companies and people owe to banks and other financial institutions of the country, compared with the size of the economy.',
    keepInMind:
      'It is the total owed, not the new loans of the year. A high figure can mean easy access to credit or too much debt. In some countries, loans to state-owned companies are included. Loans from abroad are not.',
  },
  'market-capitalisation': {
    line: "Value of the country's companies listed on the stock market, % of GDP",
    measures:
      "What all the shares of the country's listed companies were worth at the end of the year, compared with the size of the economy.",
    keepInMind:
      'It moves with share prices, so it can change a lot without the companies changing. Only about 75 countries have a recent figure, and some large markets are missing. Each country shows its latest figure, which may be a few years old.',
  },
  'bank-branches': {
    line: 'Commercial bank branches per 100,000 adults',
    measures:
      'How many branches the commercial banks have in the country for every 100,000 adults. Main offices are not counted.',
    keepInMind:
      'Branches are usually concentrated in cities, so a national average can hide areas with none. Fewer branches can also mean that people bank by phone or online.',
  },
  atms: {
    line: 'Cash machines per 100,000 adults',
    measures:
      'How many cash machines there are in the country for every 100,000 adults.',
    keepInMind:
      'Machines are usually concentrated in cities, so a national average can hide areas with none. A fall can mean that people pay less in cash, not that they lost access to banks.',
  },
  'life-expectancy': {
    line: 'Years a newborn would live, on average',
    measures:
      'How many years a baby born that year would live, on average, if death rates stayed as they were that year.',
    keepInMind:
      'It is not a forecast for one person. Many deaths in childhood pull it down, so adults often live well beyond it. It is one figure for a whole country and hides the differences inside it.',
  },
  'infant-mortality': {
    line: 'Deaths before age one per 1,000 live births',
    measures:
      'Out of every 1,000 babies born alive in a year, how many die before their first birthday.',
    keepInMind:
      'These are estimates made with a statistical model. Many countries do not register every birth and death, so their figures rest on surveys. Read small differences between countries with care.',
  },
  'child-mortality': {
    line: 'Deaths before age five per 1,000 live births',
    measures:
      'Out of every 1,000 babies born alive, how many would die before their fifth birthday if the death rates of that year stayed the same.',
    keepInMind:
      'It includes the deaths before age one, shown apart as infant mortality. The figures are estimates made with a model, because many countries do not register every birth and death. Read small differences with care.',
  },
  'maternal-mortality': {
    line: 'Women who die from pregnancy or childbirth per 100,000 live births',
    measures:
      'How many women die from causes linked to pregnancy, during it or within 42 days of its end, for every 100,000 babies born alive.',
    keepInMind:
      'Many countries have no complete record of these deaths, so a model estimates them, and even good records can miss cases. Read small differences between countries with care.',
  },
  'measles-immunisation': {
    line: 'Children aged 12 to 23 months vaccinated against measles, in %',
    measures:
      'Out of every 100 children aged 12 to 23 months, how many received at least one dose of the measles vaccine.',
    keepInMind:
      'One dose is enough to count here; a second dose is not measured. The figures are estimates that combine health service records and surveys, and the number of children is not known exactly in many countries.',
  },
  tuberculosis: {
    line: 'New and relapse cases a year per 100,000 people',
    measures:
      'How many people fall ill with tuberculosis in a year, for the first time or again, for every 100,000 people. Cases never diagnosed are estimated too.',
    keepInMind:
      'The number of cases cannot be measured directly, so it is estimated from reported cases, surveys and death records. All years are recalculated when the method improves, so older publications may show other figures.',
  },
  undernourishment: {
    line: 'People whose food does not give them enough energy, in %',
    measures:
      'Out of every 100 people, how many regularly eat too little to get the energy needed for a normal, active and healthy life.',
    keepInMind:
      'It is an estimate, averaged over three years, and counts only energy, not the quality of food. Countries below 2.5% have no exact figure: the app shows <2.5%, and changes below that level cannot be seen.',
  },
  overweight: {
    line: 'Adults whose weight is high for their height, in %',
    measures:
      'Out of every 100 people aged 18 and over, how many have a body mass index, a measure of weight for height, above 25. People with obesity are included.',
    keepInMind:
      "The index does not tell fat from muscle, so it says little about one person's health. The figures are estimates, so read small differences between countries with care.",
  },
  'health-spending': {
    line: 'Spending on health care, public and private, % of GDP',
    measures:
      'What the whole country spends on health care in a year, paid by government, insurance or families, compared with the size of the economy.',
    keepInMind:
      'Building hospitals and buying equipment are not included. The share can rise only because the economy shrank. It does not show how much is spent per person or how good the care is.',
  },
  'government-health-spending': {
    line: 'What government pays for, % of all health spending',
    measures:
      'Out of every US$100 spent on health in the country, how much is paid from taxes and from social insurance contributions.',
    keepInMind:
      'It says who pays, not who is covered or how good the care is. Compulsory insurance bought from private insurers, as in Switzerland, does not count as government. In poorer countries, foreign aid can pay for much of the rest.',
  },
  'out-of-pocket-health-spending': {
    line: 'What families pay themselves for care, % of health spending',
    measures:
      'Out of every US$100 spent on health in the country, how much families pay directly, for example for medicines and appointments.',
    keepInMind:
      'Families also pay through taxes and insurance, and that is not counted here. A low figure can mean good coverage, or that people go without care they cannot afford.',
  },
  'health-coverage': {
    line: 'How many people have health cover from the state or by law',
    measures:
      'People covered for a core set of care, such as doctors, tests and hospital, by a government scheme or compulsory insurance, as a share of the population.',
    keepInMind:
      'Being covered is not the same as getting care: it says nothing about queues, quality or what people pay themselves. Voluntary private insurance does not count. Only OECD members and a few others report.',
  },
  'drinking-water': {
    line: 'People with a protected water source within 30 minutes, in %',
    measures:
      'Out of every 100 people, how many get water from a protected source, such as a pipe or a covered well, with a trip of at most 30 minutes there and back.',
    keepInMind:
      'This is a basic level: it does not mean that water runs in every home or is always safe to drink. The figures are estimates that join surveys and national records, and fill the years between them.',
  },
  sanitation: {
    line: 'People with a proper toilet not shared with other homes, in %',
    measures:
      'Out of every 100 people, how many use a toilet with a sewer, septic tank or covered pit that they do not share with other homes.',
    keepInMind:
      'This is a basic level: it does not say whether the sewage is treated. A good toilet shared by several homes does not count. The figures are estimates from surveys and national records.',
  },
  'cancer-death-rate': {
    line: 'Cancer deaths a year per 100,000 people, adjusted for age',
    measures:
      'How many people would die of cancer in a year for every 100,000 people, if every country had the same mix of ages.',
    keepInMind:
      "WHO estimates, modelled where deaths are not fully registered. The rate is age-standardised, to compare older and younger countries. It uses WHO's 2026 standard population: it is higher than, and not comparable with, rates on the older one.",
  },
  'suicide-rate': {
    line: 'Suicides a year per 100,000 people',
    measures:
      'How many people die by suicide in a year for every 100,000 people of all ages.',
    keepInMind:
      'Countries record these deaths in different ways and some go unreported, so the figures are estimates that try to correct for this. The rate is not adjusted for age, so part of a difference can come from the age of the population.',
  },
  'alcohol-consumption': {
    line: 'Litres of pure alcohol a year per person aged 15 and over',
    measures:
      'How many litres of pure alcohol are drunk in a year for each person aged 15 and over, in beer, wine, spirits and other drinks.',
    keepInMind:
      'It is an average that includes people who do not drink, so those who do drink more than this. It adds an estimate of alcohol made or sold outside official records, and adjusts for tourists.',
  },
  poverty: {
    line: 'People living on less than $3.00 a day, in %',
    measures:
      'Out of every 100 people, how many live on less than $3.00 a day, adjusted so that a dollar buys about the same in every country (2021 prices).',
    keepInMind:
      '$3.00 is the line typical of the poorest countries, so a richer country can show almost none and still have poor people. Some surveys ask about spending, others about income. Each country shows its latest survey.',
  },
  inequality: {
    line: 'How unequally income is shared, from 0, everyone equal, to 100',
    measures:
      'How unequally income, or in some countries spending, is shared among people. At 0 everyone has the same; at 100 one person has everything.',
    keepInMind:
      'It says nothing about how rich or poor people are. Surveys of income and surveys of spending are not fully comparable. They do not come out every year, so each country shows its latest one, up to a few years old.',
  },
  'homicide-rate': {
    line: 'Intentional homicides in a year per 100,000 people',
    measures:
      'How many people are unlawfully killed by someone who meant to kill or seriously injure them, for every 100,000 people in a year.',
    keepInMind:
      'Countries differ in what they record as an intentional killing and in how complete their records are. In a small country, a few cases can move the rate a lot. Each country shows its latest figure, which may be a few years old.',
  },
  'women-in-parliament': {
    line: 'Seats held by women in the single or lower chamber, in %',
    measures:
      'Out of every 100 seats in the national parliament, how many are held by women. Where there are two chambers, only the lower one counts.',
    keepInMind:
      'Senates and other upper chambers are left out. The figure moves mostly at elections, so it can stay still for years and then jump. It does not show how much power the parliament or its members have.',
  },
  'older-people-with-pension': {
    line: 'How many people past retirement age receive an old-age pension',
    measures:
      'People above the legal retirement age who receive an old-age pension, as a share of all people above that age. Pensions paid without past contributions count.',
    keepInMind:
      'Any pension counts, however small: the amount is not part of it. The retirement age and the way of counting differ by country. For the world figure, the ILO fills the countries without data with estimates.',
  },
  population: {
    line: 'Number of people living in the country',
    measures:
      'How many people live in the country in the middle of the year, whatever their citizenship or legal status.',
    keepInMind:
      'A census is taken only every few years, and the years around it are estimated from births, deaths and migration. Where the last census is old or incomplete, the error can be large.',
  },
  'population-growth': {
    line: 'How much the number of people changed in a year, in %',
    measures:
      'How much the number of people living in the country rose or fell compared with the year before, counting births, deaths and migration.',
    keepInMind:
      'A rise can come from births or from people arriving, and the figure does not tell which. In small countries, or after a war, migration can move it sharply. The figures rest on estimates of the population.',
  },
  'population-density': {
    line: 'People per square kilometre of land',
    measures:
      'The number of people in the country divided by its land area. Lakes and large rivers are not counted as land.',
    keepInMind:
      'It is an average: in a country with large deserts, mountains or forests, most people can live in crowded areas and the figure can still be low. Tiny countries that are mostly one city come out very high.',
  },
  'urban-population': {
    line: 'People who live in towns and cities, % of the population',
    measures:
      'Out of every 100 people, how many live in places that their own country classes as urban.',
    keepInMind:
      'Each country sets its own rule for what is urban, such as the size of the place or the services it has. The same town could be urban in one country and rural in another, so compare countries with care.',
  },
  fertility: {
    line: 'Births per woman over a lifetime, at the rates of that year',
    measures:
      'How many children a woman would have in her life, on average, if at each age she had as many as women of that age had in that year.',
    keepInMind:
      'It is not the number of children women have already had. When people put off having children, it can fall for some years and recover later. Where births are not all registered, it is estimated from surveys.',
  },
  'adolescent-fertility': {
    line: 'Births per 1,000 women aged 15 to 19',
    measures:
      'Out of every 1,000 women aged 15 to 19, how many give birth in a year.',
    keepInMind:
      'It counts births, not pregnancies, and leaves out girls under 15. Where births are not all registered, the figures come from surveys or a model. Women aged 18 and 19 are included, not only minors.',
  },
  'birth-rate': {
    line: 'Births in a year per 1,000 people',
    measures:
      'How many babies are born alive in a year for every 1,000 people of any age in the country.',
    keepInMind:
      'It depends on the age of the population: a country with many young adults has more births even if each woman has few children. To compare how many children women have, see fertility.',
  },
  'death-rate': {
    line: 'Deaths in a year per 1,000 people, not adjusted for age',
    measures:
      'How many people die in a year, from any cause, for every 1,000 people in the country.',
    keepInMind:
      'It depends on the age of the population: a country with many older people has a high rate even when people live long. To compare how long people live, see life expectancy.',
  },
  'net-migration': {
    line: 'People who arrive minus people who leave, per 1,000 people',
    measures:
      'People who came to live in the country in a year minus those who left, for every 1,000 people. It includes citizens as well as foreigners.',
    keepInMind:
      'Migration is the hardest part of population change to measure. These are estimates, and the latest years are projections, so a big swing after a war can be an assumption about people returning. A figure near zero can hide many moves.',
  },
  immigrants: {
    line: 'People born abroad, refugees included, % of the population',
    measures:
      'Out of every 100 people living in the country, how many were born in another one, refugees included. Every figure is a UN estimate.',
    keepInMind:
      'Some countries, such as China, India, Japan and the Gulf states, count foreign citizens instead: foreigners born there are in, naturalised immigrants are not. There are figures only every five years.',
  },
  'median-age': {
    line: 'The age that splits the population in two equal halves, in years',
    measures:
      'The age in the middle of the population: half the people are younger and half are older.',
    keepInMind:
      'It rises when people live longer and also when fewer children are born, so an older country is not always one where people live longest. The figures are estimates of the population by age.',
  },
  'aged-0-to-14': {
    line: 'Children up to 14, % of the population',
    measures:
      'Out of every 100 people, how many are aged 0 to 14.',
    keepInMind:
      'The share can fall because fewer children are born or because more adults arrive or live longer, even if the number of children does not change. The figures are estimates that fill the years between censuses.',
  },
  'working-age-population': {
    line: 'People aged 15 to 64, often called working age, % of the population',
    measures:
      'Out of every 100 people, how many are aged 15 to 64, the ages usually counted as working age.',
    keepInMind:
      'It counts age, not work: many people of these ages study or have no job, and many older people work. Workers arriving from abroad raise the share. The figures are estimates.',
  },
  'aged-65-and-over': {
    line: 'People aged 65 and over, % of the population',
    measures:
      'Out of every 100 people, how many are aged 65 or over.',
    keepInMind:
      'The share rises when people live longer, but also when fewer children are born or when young adults leave the country. It is a share, so a large country can have many older people and a low figure. The figures are estimates.',
  },
  'old-age-dependency': {
    line: 'People aged 65 and over per 100 people aged 15 to 64',
    measures:
      'How many people aged 65 or over there are for every 100 people aged 15 to 64, the ages usually counted as working age.',
    keepInMind:
      'It compares ages, not who supports whom: many people over 65 work and many under 65 do not. Children are left out. The retirement age of each country is not taken into account.',
  },
  'co2-emissions': {
    line: 'CO2 released in a year by energy, industry, farming and waste',
    measures:
      'The tonnes of carbon dioxide, a gas that warms the climate, released in the country in a year by energy, industry, farming and waste.',
    keepInMind:
      'It is a total, so it depends on the size of the country: see the figure per person too. Clearing forests and other land use are not included. The figures are calculated from data such as fuel use, not measured.',
  },
  'co2-per-person': {
    line: 'Tonnes of CO2 a year per person, land use not included',
    measures:
      'The carbon dioxide released in the country in a year by energy, industry, farming and waste, divided by the number of people.',
    keepInMind:
      'It is an average for the country, not what one person causes: factories and power plants are included. Clearing forests and other land use are not. The figures are calculated from data such as fuel use, not measured.',
  },
  'greenhouse-gases-per-person': {
    line: 'Tonnes of CO2 and other warming gases a year per person',
    measures:
      'CO2, methane and other gases that warm the climate, released in the country in a year, divided by the number of people and shown as if all were CO2.',
    keepInMind:
      'It includes methane from cattle, which the CO2 figure leaves out. Clearing forests and other land use are not included. The figures are calculated, and those for farming are less certain than those for fuels.',
  },
  temperature: {
    line: 'Average air temperature over the year, in °C',
    measures:
      'The average temperature of the air near the ground, over the whole year and all the land of the country, day and night, summer and winter.',
    keepInMind:
      'No country measures every place: a computer model fills the map from the readings that exist. Empty deserts and ice count as much as cities. The world figure includes the oceans. It is least reliable for very small islands.',
  },
  'temperature-against-average': {
    line: 'How much warmer or colder than the 1991–2020 average, in °C',
    measures:
      "How far the year's average temperature was above or below the country's own average for 1991 to 2020. At zero, the year was like that average.",
    keepInMind:
      'One year is partly weather. The 1991–2020 average already contains earlier warming, so this shows less than the warming since the nineteenth century. A computer model makes the figures, least reliable for very small islands.',
  },
  'air-pollution': {
    line: 'Fine particles in the air people breathe, micrograms per cubic metre',
    measures:
      'The average amount over a year of PM2.5, particles so small that they reach deep into the lungs, in the air where people live.',
    keepInMind:
      'Most places have no ground monitors, so a model combines satellite images with the measurements that exist. Areas with more people weigh more in the average, and one country can hide very clean and very dirty cities.',
  },
  'electric-car-sales': {
    line: 'Electric and plug-in hybrid cars, % of new cars sold',
    measures:
      'Out of every 100 new cars sold in the year, how many run on a battery alone or are hybrids that also charge from a plug. Other hybrids do not count.',
    keepInMind:
      'These are new sales, not the cars on the road. 59 countries report. Some count vans or imported used cars too. Nine, such as Malaysia and Ukraine, do not list plug-in hybrids apart, so only battery cars count there.',
  },
  'freshwater-withdrawals': {
    line: 'Water taken for farms, industry and homes, % of renewable water',
    measures:
      'The water taken in a year for farms, industry and homes, compared with the water that rain renews each year inside the country.',
    keepInMind:
      'It can pass 100% with water from rivers that start abroad, deep wells, the sea or reuse. For many countries the last known figure is repeated, so a flat line can mean no new data. It hides dry regions and dry seasons.',
  },
  'forest-area': {
    line: 'Land covered by natural or planted forest, % of land area',
    measures:
      'Out of every 100 hectares of land, how many are forest, natural or planted, with trees that reach at least 5 metres.',
    keepInMind:
      'Forests planted for timber count the same as natural ones, so the figure can hold steady while natural forest is lost. Orchards and city parks do not count. Full surveys come every 5 to 10 years, not every year.',
  },
  'protected-areas': {
    line: 'Land and coastal waters under legal protection, % of the total',
    measures:
      "Out of all the country's land and coastal (territorial) waters, how much is a nature reserve, national park or other nationally protected area.",
    keepInMind:
      'It does not show how well the areas are protected or whether the rules are enforced. Land and sea count together, so one large marine reserve can make the figure jump. Areas protected only by local law are left out.',
  },
  'oil-production': {
    line: 'Barrels of crude oil produced a day',
    measures:
      'How many barrels of crude oil the country produces on an average day, including the light liquid that comes out with natural gas at the well.',
    keepInMind:
      'It counts oil taken from the ground, not oil refined, used or exported. Biofuels and liquids separated later in gas plants are left out. A country that produces no oil is shown as None, not as missing data.',
  },
  'gas-production': {
    line: 'Cubic metres of natural gas produced a year',
    measures:
      'How many cubic metres of natural gas the country produces in a year, ready for use, after removing water, other gases and liquids.',
    keepInMind:
      'Gas that is burned off at the well or pumped back underground is not counted. It shows production, not use: a country can produce little and use a lot of imported gas. A country that produces none is shown as None.',
  },
  'coal-production': {
    line: 'Tonnes of coal mined a year',
    measures:
      'How many tonnes of coal the country produces in a year.',
    keepInMind:
      'It counts weight, not energy: some coal gives much less heat per tonne, so equal tonnes are not equal energy. It shows production, not use, and part of it may be exported. A country that produces none is shown as None.',
  },
  'electricity-per-person': {
    line: 'Electricity produced in a year per person, in kWh',
    measures:
      "The electricity that the country's power plants deliver in a year, from all sources, divided by the number of people.",
    keepInMind:
      'It is what is produced, not what each person uses: factories and offices are included, and some countries sell power abroad or buy it. It does not show whether everyone has electricity at home.',
  },
  'electricity-access': {
    line: 'People who have electricity, % of the population',
    measures:
      'Out of every 100 people, how many have access to electricity.',
    keepInMind:
      'It does not say how many hours a day the power works, how much it costs or how much people use. The figures join surveys, industry data and other sources. More than half of the countries are at 100%.',
  },
  'wheat-production': {
    line: 'Tonnes of wheat harvested a year',
    measures:
      'How many tonnes of wheat the country harvests in a year, as dry grain.',
    keepInMind:
      'The total depends on the size of the country, and one good or bad harvest can move it a lot, so look at several years. Wheat cut green for animal feed is not counted. It shows what is grown, not what is eaten.',
  },
  'rice-production': {
    line: 'Tonnes of rice harvested a year, husk included',
    measures:
      'How many tonnes of rice the country harvests in a year, weighed as it leaves the field, with the husk still on.',
    keepInMind:
      'Without the husk and bran, the rice that reaches the table weighs clearly less, so do not compare these figures with white rice. The total depends on the size of the country and on the harvest of the year.',
  },
  'soybean-production': {
    line: 'Tonnes of soybeans harvested a year',
    measures:
      'How many tonnes of soybeans the country harvests in a year.',
    keepInMind:
      'It shows what is grown, not what is used in the country: part of the crop may be exported. The total depends on the size of the country and on the harvest. A country with no figure since 2000 is shown as None.',
  },
  'coffee-production': {
    line: 'Tonnes of green coffee beans produced a year',
    measures:
      'How many tonnes of green coffee, the beans before roasting, the country produces in a year.',
    keepInMind:
      'It counts where coffee is grown, not where it is roasted or drunk, so countries known for their coffee may show none. The total depends on the size of the country and on the harvest of the year.',
  },
  'beef-production': {
    line: 'Tonnes of beef and buffalo meat produced a year',
    measures:
      'How many tonnes of beef and buffalo meat the country produces in a year, from slaughterhouses and from farms.',
    keepInMind:
      'The weight is that of the whole carcass, bones included and organs left out, so it is more than the meat sold in shops. Beef and buffalo are not shown apart. It shows production, not how much meat people eat.',
  },
  'agricultural-land': {
    line: 'Land used for crops or pasture, % of land area',
    measures:
      'Out of every 100 hectares of land, how many are used for crops or as permanent pasture for animals.',
    keepInMind:
      'Pasture counts even where it is dry and feeds few animals, so a country with little cropland can be high. Definitions are not fully the same in every country. A jump can be a revision of the data.',
  },
  'arable-land': {
    line: 'Land sown with short-lived crops, mown or resting, % of land area',
    measures:
      'Out of every 100 hectares of land, how many are sown with crops replanted after each harvest, mown for hay, or left to rest for less than five years.',
    keepInMind:
      'It is not the land that could be farmed, only the land in use. Coffee, cocoa, fruit trees and permanent pasture are left out. A change from one year to the next can be a revision of the data.',
  },
  'cereal-yield': {
    line: 'Cereals harvested per hectare, in kg',
    measures:
      'How many kilograms of dry grain, such as wheat, rice, maize and barley, are harvested from each hectare in a year.',
    keepInMind:
      'It mixes different cereals, so countries that grow mostly maize or rice are not easy to compare with those that grow millet. One dry or good year can move it a lot. It does not show how much land or money was needed.',
  },
  'internet-users': {
    line: 'People who used the internet in the last three months, in %',
    measures:
      'Out of every 100 people, how many used the internet in the last three months, from any place and on any device, phones included.',
    keepInMind:
      'Someone who went online once counts the same as someone always connected, so it says nothing about speed, cost or quality of access. How good the data are varies from country to country.',
  },
  'mobile-subscriptions': {
    line: 'Mobile phone lines in use per 100 people',
    measures:
      'How many mobile phone lines there are for every 100 people. Prepaid lines count if they were used in the last three months.',
    keepInMind:
      'It counts lines, not people: someone with two lines counts twice, so above 100 does not mean that everyone has a phone. Lines used only for data, such as those in modems, are left out.',
  },
  'broadband-subscriptions': {
    line: 'Fixed internet connections, not mobile, per 100 people',
    measures:
      'How many fixed high-speed internet connections, such as fibre, cable or DSL, there are for every 100 people, in homes and in companies.',
    keepInMind:
      'One connection serves a whole home or office, so 40 per 100 people is already very high. The minimum speed to count is only 256 kbit/s, very slow for today. Internet on mobile phones is left out.',
  },
  'secure-servers': {
    line: 'Security certificates of public websites, per million people',
    measures:
      'How many security certificates, which let a website encrypt its connection, are in use on public sites hosted in the country, per million people.',
    keepInMind:
      'It counts certificates, not computers, and by the country that hosts the site, not the one that owns it. Small places that host sites for others come out very high. It does not measure how safe people are online.',
  },
  'scientific-articles': {
    line: 'Science and engineering articles published in a year',
    measures:
      'How many science and engineering articles researchers in the country publish in a year. An article by several countries is split between them.',
    keepInMind:
      'Only work with a title and abstract in English counts, so research in other languages is missed. The total depends on the size of the country, and it says nothing about the quality of the articles.',
  },
  'same-sex-marriage': {
    line: 'Where two people of the same sex can marry, by year',
    measures:
      'Whether two people of the same sex can marry under the law in effect on 31 December of each year. “Legal” means in the whole country.',
    keepInMind:
      'Each year is the one a law took effect, not the one it was passed. The app changes some years of the dataset for that, and its territories were added by hand. A law on paper says little about daily life.',
  },
  cannabis: {
    line: 'Where an adult can lawfully have cannabis, and get it, by year',
    measures:
      'Whether the law in force on 31 December of each year lets adults have cannabis for their own use. Medical use does not count.',
    keepInMind:
      "Compiled by hand. Three rows rest on weaker sources: Australia's Capital Territory, Thailand in 2022–2024 and the start year of the Northern Mariana Islands. Czechia's law took effect in January 2026, after the last year shown.",
  },
  'medical-cannabis': {
    line: 'Where patients can get cannabis with a prescription, by year',
    measures:
      'Whether patients can get cannabis medicines with a prescription, under the rules in force on 31 December of each year.',
    keepInMind:
      'The year is when the rules for patients took effect, not the first sale. The places with “no programme found” were not each confirmed. Ten places have no data, and the start years of Austria and Costa Rica are not confirmed.',
  },
};
