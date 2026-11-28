// StatAtlas UK — the figures behind the site.
//
// Every series below is a published World Bank World Development Indicators (WDI)
// series for the United Kingdom (country code GBR), fetched from api.worldbank.org
// on 28 November 2026. Values are reproduced exactly as published; see SOURCES.md
// in the repository root for the indicator code, unit and access date of each series.
// Years run 2015-2024, the latest ten complete years in the WDI release.

const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

const SERIES = {
  population: {
    label: 'Population',
    short: 'Population',
    unit: 'people',
    wdi: 'SP.POP.TOTL',
    decimals: 0,
    values: { 2015: 65087000, 2016: 65606000, 2017: 65964000, 2018: 66287000, 2019: 66628000, 2020: 66740000, 2021: 66978000, 2022: 67636000, 2023: 68526000, 2024: 69281000 },
  },
  gdp: {
    label: 'GDP, current US$',
    short: 'GDP',
    unit: 'US$',
    wdi: 'NY.GDP.MKTP.CD',
    decimals: 0,
    values: { 2015: 2945579890258, 2016: 2706807606539, 2017: 2699118387873, 2018: 2897028009916, 2019: 2875710080015, 2020: 2724001478305, 2021: 3194559188893, 2022: 3181244350465, 2023: 3420796653789, 2024: 3695539513534 },
  },
  gdpReal: {
    label: 'GDP, constant 2015 US$',
    short: 'Real GDP',
    unit: 'US$',
    wdi: 'NY.GDP.MKTP.KD',
    decimals: 0,
    values: { 2015: 2945579890258, 2016: 3010574705731, 2017: 3101591068534, 2018: 3149707010748, 2019: 3189276748351, 2020: 2868821517197, 2021: 3113908148054, 2022: 3274265196937, 2023: 3283159739928, 2024: 3318626965007 },
  },
  gdpGrowth: {
    label: 'GDP growth, annual %',
    short: 'GDP growth',
    unit: '% per year',
    wdi: 'NY.GDP.MKTP.KD.ZG',
    decimals: 2,
    values: { 2015: 2.14, 2016: 2.21, 2017: 3.02, 2018: 1.55, 2019: 1.26, 2020: -10.05, 2021: 8.54, 2022: 5.15, 2023: 0.27, 2024: 1.08 },
  },
  gdpPerCapita: {
    label: 'GDP per capita, current US$',
    short: 'GDP per capita',
    unit: 'US$',
    wdi: 'NY.GDP.PCAP.CD',
    decimals: 0,
    values: { 2015: 45256, 2016: 41259, 2017: 40918, 2018: 43704, 2019: 43161, 2020: 40815, 2021: 47696, 2022: 47035, 2023: 49920, 2024: 53341 },
  },
  gdpPerCapitaPpp: {
    label: 'GDP per capita, PPP (current international $)',
    short: 'GDP per capita (PPP)',
    unit: 'international $',
    wdi: 'NY.GDP.PCAP.PP.CD',
    decimals: 0,
    values: { 2015: 42773, 2016: 44376, 2017: 46441, 2018: 47636, 2019: 50494, 2020: 48720, 2021: 51840, 2022: 60267, 2023: 60787, 2024: 62839 },
  },
  unemployment: {
    label: 'Unemployment, total (% of labour force)',
    short: 'Unemployment rate',
    unit: '% of labour force',
    wdi: 'SL.UEM.TOTL.ZS',
    decimals: 2,
    values: { 2015: 5.55, 2016: 4.91, 2017: 4.50, 2018: 4.15, 2019: 3.66, 2020: 4.47, 2021: 4.86, 2022: 3.77, 2023: 4.03, 2024: 4.36 },
  },
  youthUnemployment: {
    label: 'Unemployment, youth ages 15-24 (% of labour force ages 15-24)',
    short: 'Youth unemployment',
    unit: '% of youth labour force',
    wdi: 'SL.UEM.1524.ZS',
    decimals: 2,
    values: { 2015: 15.18, 2016: 13.21, 2017: 12.52, 2018: 11.65, 2019: 10.69, 2020: 13.37, 2021: 12.89, 2022: 10.59, 2023: 11.94, 2024: 14.32 },
  },
  employmentRatio: {
    label: 'Employment to population ratio, ages 15+ (%)',
    short: 'Employment ratio',
    unit: '% of population 15+',
    wdi: 'SL.EMP.TOTL.SP.ZS',
    decimals: 2,
    values: { 2015: 58.79, 2016: 59.34, 2017: 59.60, 2018: 60.02, 2019: 60.34, 2020: 59.77, 2021: 58.96, 2022: 59.57, 2023: 59.32, 2024: 58.87 },
  },
  inflation: {
    label: 'Inflation, consumer prices (annual %)',
    short: 'CPI inflation',
    unit: '% per year',
    wdi: 'FP.CPI.TOTL.ZG',
    decimals: 2,
    values: { 2015: 0.37, 2016: 1.01, 2017: 2.56, 2018: 2.29, 2019: 1.74, 2020: 0.99, 2021: 2.52, 2022: 7.92, 2023: 6.79, 2024: 3.27 },
  },
  exports: {
    label: 'Exports of goods and services, current US$',
    short: 'Exports',
    unit: 'US$',
    wdi: 'NE.EXP.GNFS.CD',
    decimals: 0,
    values: { 2015: 821200386072, 2016: 786640412454, 2017: 836020370556, 2018: 922834772428, 2019: 917433768894, 2020: 815801724784, 2021: 935667446175, 2022: 1083593172366, 2023: 1091653856201, 2024: 1147692057155 },
  },
  imports: {
    label: 'Imports of goods and services, current US$',
    short: 'Imports',
    unit: 'US$',
    wdi: 'NE.IMP.GNFS.CD',
    decimals: 0,
    values: { 2015: 861463440127, 2016: 833100578280, 2017: 869550502969, 2018: 957619509260, 2019: 951880342949, 2020: 795714534395, 2021: 934375952194, 2022: 1117793765633, 2023: 1131603446868, 2024: 1174549941083 },
  },
  lifeExpectancy: {
    label: 'Life expectancy at birth, total (years)',
    short: 'Life expectancy',
    unit: 'years',
    wdi: 'SP.DYN.LE00.IN',
    decimals: 2,
    values: { 2015: 80.96, 2016: 81.16, 2017: 81.26, 2018: 81.26, 2019: 81.37, 2020: 80.33, 2021: 80.65, 2022: 81.01, 2023: 81.24, 2024: 81.39 },
  },
  popYoung: {
    label: 'Population ages 0-14 (% of total population)',
    short: 'Ages 0-14',
    unit: '% of population',
    wdi: 'SP.POP.0014.TO.ZS',
    decimals: 2,
    values: { 2015: 17.88, 2016: 17.95, 2017: 18.02, 2018: 18.05, 2019: 18.02, 2020: 17.97, 2021: 17.83, 2022: 17.63, 2023: 17.41, 2024: 17.19 },
  },
  popWorking: {
    label: 'Population ages 15-64 (% of total population)',
    short: 'Ages 15-64',
    unit: '% of population',
    wdi: 'SP.POP.1564.TO.ZS',
    decimals: 2,
    values: { 2015: 64.35, 2016: 64.13, 2017: 63.91, 2018: 63.69, 2019: 63.52, 2020: 63.43, 2021: 63.45, 2022: 63.44, 2023: 63.35, 2024: 63.32 },
  },
  popOld: {
    label: 'Population ages 65 and above (% of total population)',
    short: 'Ages 65+',
    unit: '% of population',
    wdi: 'SP.POP.65UP.TO.ZS',
    decimals: 2,
    values: { 2015: 17.77, 2016: 17.92, 2017: 18.07, 2018: 18.26, 2019: 18.46, 2020: 18.61, 2021: 18.72, 2022: 18.93, 2023: 19.24, 2024: 19.50 },
  },
  servicesShare: {
    label: 'Services, value added (% of GDP)',
    short: 'Services',
    unit: '% of GDP',
    wdi: 'NV.SRV.TOTL.ZS',
    decimals: 2,
    values: { 2015: 70.47, 2016: 70.92, 2017: 70.81, 2018: 70.75, 2019: 70.98, 2020: 72.11, 2021: 72.17, 2022: 72.48, 2023: 72.42, 2024: 72.50 },
  },
  industryShare: {
    label: 'Industry (including construction), value added (% of GDP)',
    short: 'Industry',
    unit: '% of GDP',
    wdi: 'NV.IND.TOTL.ZS',
    decimals: 2,
    values: { 2015: 18.14, 2016: 17.67, 2017: 17.82, 2018: 18.00, 2019: 17.87, 2020: 17.50, 2021: 16.96, 2022: 16.82, 2023: 17.67, 2024: 17.09 },
  },
  agricultureShare: {
    label: 'Agriculture, forestry, and fishing, value added (% of GDP)',
    short: 'Agriculture',
    unit: '% of GDP',
    wdi: 'NV.AGR.TOTL.ZS',
    decimals: 2,
    values: { 2015: 0.63, 2016: 0.59, 2017: 0.61, 2018: 0.56, 2019: 0.58, 2020: 0.68, 2021: 0.70, 2022: 0.68, 2023: 0.65, 2024: 0.64 },
  },
};

// Site facts, computed from the series above so the text can never drift from
// the figures. Rendered into the pages by views.js.
const META = {
  country: 'United Kingdom',
  countryShort: 'UK',
  years: YEARS,
  latestYear: 2024,
  updated: '28 November 2026',
  sourceName: 'World Bank, World Development Indicators',
  sourceNote: 'Figures are World Bank World Development Indicators (WDI) series for the United Kingdom (GBR), accessed 28 November 2026. The WDI compiles them from the UK Office for National Statistics and other national sources; see the Sources page for every indicator code.',
};
