# StatAtlas UK — sources dossier

Country: **United Kingdom** (World Bank country code GBR).
Coverage: **2015–2024** (the latest ten complete years in the release consulted).
Accessed: **28 November 2026**, via the World Bank API (`https://api.worldbank.org/v2/country/GBR/indicator/<code>?format=json&date=2015:2024`).
Publisher of the figures: **World Bank, World Development Indicators (WDI)**. The WDI compiles
these series from the UK Office for National Statistics and other national sources.

## Series used

| Indicator (as labelled on the site) | WDI code | Unit | 2024 value |
|---|---|---|---|
| Population | SP.POP.TOTL | people | 69,281,000 |
| GDP, current US$ | NY.GDP.MKTP.CD | US$ | 3,695,539,513,534 |
| GDP, constant 2015 US$ | NY.GDP.MKTP.KD | US$ | 3,318,626,965,007 |
| GDP growth, annual % | NY.GDP.MKTP.KD.ZG | % per year | 1.08 |
| GDP per capita, current US$ | NY.GDP.PCAP.CD | US$ | 53,341 |
| GDP per capita, PPP (current international $) | NY.GDP.PCAP.PP.CD | international $ | 62,839 |
| Unemployment, total (% of labour force) | SL.UEM.TOTL.ZS | % of labour force | 4.36 |
| Unemployment, youth ages 15–24 | SL.UEM.1524.ZS | % of youth labour force | 14.32 |
| Employment to population ratio, ages 15+ | SL.EMP.TOTL.SP.ZS | % of population 15+ | 58.87 |
| Inflation, consumer prices (annual %) | FP.CPI.TOTL.ZG | % per year | 3.27 |
| Exports of goods and services, current US$ | NE.EXP.GNFS.CD | US$ | 1,147,692,057,155 |
| Imports of goods and services, current US$ | NE.IMP.GNFS.CD | US$ | 1,174,549,941,083 |
| Life expectancy at birth, total (years) | SP.DYN.LE00.IN | years | 81.39 |
| Population ages 0–14 (% of total) | SP.POP.0014.TO.ZS | % of population | 17.19 |
| Population ages 15–64 (% of total) | SP.POP.1564.TO.ZS | % of population | 63.32 |
| Population ages 65 and above (% of total) | SP.POP.65UP.TO.ZS | % of population | 19.50 |
| Services, value added (% of GDP) | NV.SRV.TOTL.ZS | % of GDP | 72.50 |
| Industry (including construction), value added (% of GDP) | NV.IND.TOTL.ZS | % of GDP | 17.09 |
| Agriculture, forestry, and fishing, value added (% of GDP) | NV.AGR.TOTL.ZS | % of GDP | 0.64 |

The full 2015–2024 values for every series are in `app/data.js`, reproduced exactly
as the API returned them (whole-dollar values rounded to the nearest dollar).

## Derived figures shown on the site

All derived figures are computed in the browser from the series above, never typed in
by hand: the 2024 trade deficit (−$26.9bn = exports − imports), population growth
since 2015 (+6.4%), the 2024 sector-share total (90.2%; the rest is taxes less
subsidies on products), and every “change since 2015” line.

## Notes

- Current-US$ figures are nominal; constant-2015-US$ figures remove price changes.
- Unemployment is the modelled ILO estimate as published in the WDI.
- Age shares may not sum to exactly 100% because of rounding.
- The site itself is original work: its design, text and charts were made for this
  entry. It is not affiliated with the UK Office for National Statistics or the
  World Bank.
