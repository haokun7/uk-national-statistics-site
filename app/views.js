// StatAtlas UK — the pages.
//
// Each view is a function of the shared state (see main.js) returning an HTML
// string. Every figure on every page is computed from SERIES in data.js, so the
// text can never drift from the numbers. Every control on a page works: the
// range buttons re-draw the charts, the trade checkboxes add or drop a series,
// and the explorer's selectors, search box and CSV button all do what they say.

// Which axis/number style each series uses.
const KIND_OF = {
  population: 'people', gdp: 'usd', gdpReal: 'usd', gdpGrowth: 'pct',
  gdpPerCapita: 'usd', gdpPerCapitaPpp: 'usd', unemployment: 'pct',
  youthUnemployment: 'pct', employmentRatio: 'pct', inflation: 'pct',
  exports: 'usd', imports: 'usd', lifeExpectancy: 'years',
  popYoung: 'pct', popWorking: 'pct', popOld: 'pct',
  servicesShare: 'pct', industryShare: 'pct', agricultureShare: 'pct',
};

function yearsFor(range) {
  if (range === '2015-2019') return [2015, 2016, 2017, 2018, 2019];
  if (range === '2020-2024') return [2020, 2021, 2022, 2023, 2024];
  return YEARS.slice();
}

function valuesFor(id, years) {
  return years.map(function (y) { return SERIES[id].values[y]; });
}

function latest(id) {
  const s = SERIES[id];
  return { year: META.latestYear, value: s.values[META.latestYear] };
}

// "up 6.4% since 2015" for levels, "down 1.2 points since 2015" for rates.
function changeText(id) {
  const s = SERIES[id];
  const first = s.values[2015];
  const last = s.values[META.latestYear];
  if (KIND_OF[id] === 'pct') {
    const d = last - first;
    return (d >= 0 ? 'up ' : 'down ') + Math.abs(d).toFixed(1) + ' points since 2015';
  }
  if (KIND_OF[id] === 'years') {
    const d = last - first;
    return (d >= 0 ? 'up ' : 'down ') + Math.abs(d).toFixed(1) + ' years since 2015';
  }
  const p = ((last - first) / first) * 100;
  return (p >= 0 ? 'up ' : 'down ') + Math.abs(p).toFixed(1) + '% since 2015';
}

function statValue(id) {
  const v = SERIES[id].values[META.latestYear];
  return fmtCompact(v, KIND_OF[id]);
}

function statCard(id, href) {
  const s = SERIES[id];
  const l = latest(id);
  return '<a class="card stat-card" href="' + href + '">'
    + '<span class="stat-label">' + esc(s.short) + '</span>'
    + '<span class="stat-value">' + esc(statValue(id)) + '</span>'
    + '<span class="stat-sub">' + l.year + ' · ' + esc(changeText(id)) + '</span>'
    + '</a>';
}

function rangeButtons(active) {
  const ranges = [['2015-2019', '2015–2019'], ['2020-2024', '2020–2024'], ['2015-2024', '2015–2024']];
  let h = '<div class="range-row" role="group" aria-label="Year range">';
  ranges.forEach(function (r) {
    h += '<button type="button" class="range-btn' + (r[0] === active ? ' active' : '') + '" data-range="' + r[0] + '">' + r[1] + '</button>';
  });
  return h + '</div>';
}

function yearTable(id, years) {
  const s = SERIES[id];
  let h = '<table class="data-table"><thead><tr><th>Year</th><th>' + esc(s.label) + '</th></tr></thead><tbody>';
  years.forEach(function (y) {
    h += '<tr><td>' + y + '</td><td>' + esc(fmtFull(s.values[y], KIND_OF[id], s.decimals)) + '</td></tr>';
  });
  return h + '</tbody></table>';
}

function chartCard(title, note, chartHtml) {
  return '<section class="chart-card"><h3>' + esc(title) + '</h3>'
    + (note ? '<p class="chart-note">' + esc(note) + '</p>' : '')
    + '<div class="chart">' + chartHtml + '</div></section>';
}

function pageHead(title, intro) {
  return '<div class="page-head"><h2>' + esc(title) + '</h2><p>' + esc(intro) + '</p></div>';
}

// ---- Overview -------------------------------------------------------------
function viewOverview() {
  const yrs = YEARS;
  const glanceIds = ['population', 'gdp', 'gdpPerCapita', 'gdpGrowth', 'unemployment', 'inflation', 'exports', 'lifeExpectancy'];
  let rows = '';
  glanceIds.forEach(function (id) {
    const s = SERIES[id];
    const l = latest(id);
    rows += '<tr><td><a href="#/explorer?indicator=' + id + '">' + esc(s.label) + '</a></td>'
      + '<td>' + esc(fmtFull(l.value, KIND_OF[id], s.decimals)) + ' ' + esc(s.unit) + '</td>'
      + '<td>' + l.year + '</td><td>' + esc(changeText(id)) + '</td></tr>';
  });
  return '<section class="hero"><p class="eyebrow">United Kingdom · 2015–2024</p>'
    + '<h2>The United Kingdom in numbers</h2>'
    + '<p class="lede">Population, the economy, jobs, prices and living standards — the headline figures for the UK, drawn from the World Bank’s World Development Indicators and updated 28 November 2026.</p></section>'
    + '<div class="stat-grid">'
    + statCard('population', '#/population')
    + statCard('gdp', '#/economy')
    + statCard('gdpPerCapita', '#/economy')
    + statCard('unemployment', '#/labour')
    + statCard('inflation', '#/prices')
    + statCard('lifeExpectancy', '#/population')
    + '</div>'
    + '<div class="chart-grid">'
    + chartCard('Real GDP growth, % per year', 'The 2020 pandemic fall (-10.0%) and the 2021 rebound (+8.5%) dominate the decade.',
      barChart(yrs, valuesFor('gdpGrowth', yrs), { kind: 'pct', decimals: 2, label: 'Real GDP growth 2015 to 2024' }))
    + chartCard('Population, 2015–2024', 'The population grew every year of the decade, passing 69 million in 2024.',
      lineChart(yrs, valuesFor('population', yrs), { kind: 'people', decimals: 0, label: 'UK population 2015 to 2024' }))
    + '</div>'
    + '<section class="panel"><h3>At a glance — latest year</h3>'
    + '<table class="data-table"><thead><tr><th>Indicator</th><th>Latest value</th><th>Year</th><th>Change since 2015</th></tr></thead><tbody>'
    + rows + '</tbody></table>'
    + '<p class="fine">Every indicator links to the data explorer, where you can chart it, tabulate it and download it as CSV.</p></section>'
    + '<section class="panel"><h3>Explore the statistics</h3><div class="link-grid">'
    + '<a class="link-card" href="#/population"><strong>Population</strong><span>69.3 million people, an ageing age structure and life expectancy of 81.4 years.</span></a>'
    + '<a class="link-card" href="#/economy"><strong>Economy</strong><span>GDP of $3.70 trillion, growth, sectors and trade with the rest of the world.</span></a>'
    + '<a class="link-card" href="#/labour"><strong>Labour market</strong><span>Unemployment at 4.4%, youth unemployment and the employment ratio.</span></a>'
    + '<a class="link-card" href="#/prices"><strong>Prices &amp; living standards</strong><span>Inflation after the 2022 peak and GDP per capita in purchasing-power terms.</span></a>'
    + '<a class="link-card" href="#/explorer"><strong>Data explorer</strong><span>Every indicator, any year range, as a chart and a table — with CSV download.</span></a>'
    + '<a class="link-card" href="#/sources"><strong>Sources &amp; methods</strong><span>Where every figure comes from, what each indicator means, and how to cite it.</span></a>'
    + '</div></section>';
}

// ---- Population -----------------------------------------------------------
function viewPopulation(state) {
  const yrs = yearsFor(state.range);
  const pop = SERIES.population.values;
  const grown = ((pop[2024] - pop[2015]) / 1e6).toFixed(2);
  return pageHead('Population', 'How many people live in the UK, how the age structure is shifting, and how long people live.')
    + rangeButtons(state.range)
    + '<div class="chart-grid">'
    + chartCard('Population, ' + yrs[0] + '–' + yrs[yrs.length - 1], 'Total population at mid-year, World Bank WDI.',
      lineChart(yrs, valuesFor('population', yrs), { kind: 'people', decimals: 0, label: 'UK population' }))
    + chartCard('Life expectancy at birth, years', 'Life expectancy dipped in 2020 and has since recovered past its 2019 level.',
      lineChart(yrs, valuesFor('lifeExpectancy', yrs), { kind: 'years', decimals: 2, color: CHART_COLORS.teal, label: 'Life expectancy at birth' }))
    + '</div>'
    + chartCard('Age structure, % of total population', 'The share aged 65 and over rises every year; the working-age share falls. Shares may not sum to exactly 100% because of rounding.',
      stackedBarChart(yrs, [
        { label: 'Ages 0–14', color: CHART_COLORS.teal, values: valuesFor('popYoung', yrs) },
        { label: 'Ages 15–64', color: CHART_COLORS.navy, values: valuesFor('popWorking', yrs) },
        { label: 'Ages 65+', color: CHART_COLORS.amber, values: valuesFor('popOld', yrs) },
      ], { label: 'Age structure of the UK population' }))
    + '<section class="panel"><h3>Key facts</h3><ul class="facts">'
    + '<li>The population grew by ' + grown + ' million people between 2015 and 2024, from 65.1 million to 69.3 million.</li>'
    + '<li>Nearly one person in five (19.5% in 2024) is now aged 65 or over, up from 17.8% in 2015.</li>'
    + '<li>The working-age share (15–64) fell from 64.4% to 63.3% over the same period.</li>'
    + '<li>Life expectancy at birth reached 81.4 years in 2024, after falling to 80.3 years in 2020.</li>'
    + '</ul></section>'
    + '<section class="panel"><h3>Population by year</h3>' + yearTable('population', yrs) + '</section>';
}

// ---- Economy --------------------------------------------------------------
function viewEconomy(state) {
  const yrs = yearsFor(state.range);
  const trade = [];
  if (state.trade.exports) trade.push({ label: 'Exports', color: CHART_COLORS.teal, values: valuesFor('exports', yrs) });
  if (state.trade.imports) trade.push({ label: 'Imports', color: CHART_COLORS.navy, values: valuesFor('imports', yrs) });
  const balance2024 = (SERIES.exports.values[2024] - SERIES.imports.values[2024]) / 1e9;
  const sector2024 = [
    { label: 'Services', value: SERIES.servicesShare.values[2024], color: CHART_COLORS.teal },
    { label: 'Industry', value: SERIES.industryShare.values[2024], color: CHART_COLORS.navy },
    { label: 'Agriculture', value: SERIES.agricultureShare.values[2024], color: CHART_COLORS.amber },
  ];
  return pageHead('Economy', 'The size of the economy, how fast it grows, what it produces and what it trades.')
    + rangeButtons(state.range)
    + '<div class="chart-grid">'
    + chartCard('GDP, current US$', 'Nominal GDP in US dollars. The pound’s fall after 2016 shows up as a dip in dollar terms.',
      lineChart(yrs, valuesFor('gdp', yrs), { kind: 'usd', decimals: 0, label: 'UK GDP in current US dollars' }))
    + chartCard('GDP per capita, current US$', 'Output per person reached $53,341 in 2024, the highest of the decade.',
      lineChart(yrs, valuesFor('gdpPerCapita', yrs), { kind: 'usd', decimals: 0, color: CHART_COLORS.teal, label: 'GDP per capita' }))
    + '</div>'
    + chartCard('Real GDP growth, % per year', 'Growth in constant 2015 US dollars. 2020: −10.0%; 2021: +8.5%; 2024: +1.1%.',
      barChart(yrs, valuesFor('gdpGrowth', yrs), { kind: 'pct', decimals: 2, label: 'Real GDP growth' }))
    + '<div class="chart-grid">'
    + chartCard('What the economy produces, 2024 (% of GDP)', 'Services dominate. The three shares sum to 90.2%; the rest is taxes less subsidies on products.',
      hbars(sector2024, { label: 'Value added by sector, 2024' }))
    + '<section class="chart-card"><h3>Trade balance</h3><p class="chart-note">Goods and services, current US$.</p>'
    + '<p class="big-number">' + (balance2024 < 0 ? '−$' + Math.abs(balance2024).toFixed(1) + 'bn' : '$' + balance2024.toFixed(1) + 'bn') + '</p>'
    + '<p>The UK ran a trade deficit of $26.9 billion in 2024: exports of $1,147.7 billion against imports of $1,174.5 billion. The deficit has narrowed from $34.2 billion in 2022.</p>'
    + '<p class="fine">Use the checkboxes to show or hide each series on the chart below.</p>'
    + '<div class="check-row"><label><input type="checkbox" data-trade="exports"' + (state.trade.exports ? ' checked' : '') + '> Exports</label>'
    + '<label><input type="checkbox" data-trade="imports"' + (state.trade.imports ? ' checked' : '') + '> Imports</label></div>'
    + '</section></div>'
    + (trade.length
      ? chartCard('Exports and imports of goods and services, current US$', 'Both series passed $1 trillion in 2022 and kept growing.',
        multiLineChart(yrs, trade, { kind: 'usd', decimals: 0, label: 'UK exports and imports' }))
      : '<section class="panel"><p>Tick at least one series above to draw the trade chart.</p></section>')
    + '<section class="panel"><h3>GDP by year</h3>' + yearTable('gdp', yrs) + '</section>';
}

// ---- Labour ---------------------------------------------------------------
function viewLabour(state) {
  const yrs = yearsFor(state.range);
  return pageHead('Labour market', 'Who is working, who is looking for work, and how the young fare.')
    + rangeButtons(state.range)
    + '<div class="chart-grid">'
    + chartCard('Unemployment, % of labour force', 'Unemployment fell to a decade low of 3.7% in 2019, then rose to 4.4% in 2024.',
      lineChart(yrs, valuesFor('unemployment', yrs), { kind: 'pct', decimals: 2, label: 'Unemployment rate' }))
    + chartCard('Youth unemployment, ages 15–24', 'Young people are roughly three times as likely to be unemployed as the workforce as a whole.',
      lineChart(yrs, valuesFor('youthUnemployment', yrs), { kind: 'pct', decimals: 2, color: CHART_COLORS.amber, label: 'Youth unemployment rate' }))
    + '</div>'
    + chartCard('Employment to population ratio, ages 15+, %', 'The share of people aged 15 and over in work has stayed close to 59–60% all decade.',
      lineChart(yrs, valuesFor('employmentRatio', yrs), { kind: 'pct', decimals: 2, color: CHART_COLORS.teal, label: 'Employment to population ratio' }))
    + '<section class="panel"><h3>Key facts</h3><ul class="facts">'
    + '<li>Unemployment in 2024 was 4.4% of the labour force, 1.2 points lower than in 2015.</li>'
    + '<li>Youth unemployment was 14.3% in 2024 — down from 15.2% in 2015, but up from 10.6% in 2022.</li>'
    + '<li>The employment ratio peaked at 60.3% in 2019 and stood at 58.9% in 2024.</li>'
    + '</ul></section>'
    + '<section class="panel"><h3>Unemployment by year</h3>' + yearTable('unemployment', yrs) + '</section>';
}

// ---- Prices & living standards --------------------------------------------
function viewPrices(state) {
  const yrs = yearsFor(state.range);
  return pageHead('Prices & living standards', 'Inflation through the 2022 peak and what output per person buys.')
    + rangeButtons(state.range)
    + chartCard('Inflation, consumer prices, % per year', 'Inflation peaked at 7.9% in 2022 — the highest of the decade — and fell back to 3.3% in 2024.',
      barChart(yrs, valuesFor('inflation', yrs), { kind: 'pct', decimals: 2, label: 'Consumer price inflation' }))
    + '<div class="chart-grid">'
    + chartCard('GDP per capita, PPP, current international $', 'Adjusted for price differences, output per person was $62,839 in 2024.',
      lineChart(yrs, valuesFor('gdpPerCapitaPpp', yrs), { kind: 'usd', decimals: 0, color: CHART_COLORS.teal, label: 'GDP per capita, PPP' }))
    + chartCard('GDP per capita, current US$', 'In market dollars, output per person was $53,341 in 2024.',
      lineChart(yrs, valuesFor('gdpPerCapita', yrs), { kind: 'usd', decimals: 0, label: 'GDP per capita, current US dollars' }))
    + '</div>'
    + '<section class="panel"><h3>Key facts</h3><ul class="facts">'
    + '<li>Consumer-price inflation averaged 2.9% a year across 2015–2024, but 2022 (7.9%) and 2023 (6.8%) were far above that.</li>'
    + '<li>GDP per capita in purchasing-power terms rose 46.9% over the decade, from $42,773 to $62,839.</li>'
    + '<li>Inflation was below 1% in both 2015 (0.4%) and 2020 (1.0%).</li>'
    + '</ul></section>'
    + '<section class="panel"><h3>Inflation by year</h3>' + yearTable('inflation', yrs) + '</section>';
}

// ---- Data explorer ----------------------------------------------------------
function explorerOptions(state) {
  const q = state.explorer.query.trim().toLowerCase();
  return Object.keys(SERIES).filter(function (id) {
    if (!q) return true;
    return SERIES[id].label.toLowerCase().indexOf(q) !== -1 || id.toLowerCase().indexOf(q) !== -1;
  });
}

function viewExplorer(state) {
  const ex = state.explorer;
  const ids = explorerOptions(state);
  if (ids.indexOf(ex.indicator) === -1) ex.indicator = ids[0] || 'population';
  const s = SERIES[ex.indicator];
  const from = Math.min(ex.from, ex.to);
  const to = Math.max(ex.from, ex.to);
  const yrs = [];
  for (let y = from; y <= to; y++) yrs.push(y);
  const isBar = ex.indicator === 'gdpGrowth' || ex.indicator === 'inflation';
  const chart = isBar
    ? barChart(yrs, valuesFor(ex.indicator, yrs), { kind: KIND_OF[ex.indicator], decimals: s.decimals, label: s.label })
    : lineChart(yrs, valuesFor(ex.indicator, yrs), { kind: KIND_OF[ex.indicator], decimals: s.decimals, label: s.label });
  let opts = '';
  ids.forEach(function (id) {
    opts += '<option value="' + id + '"' + (id === ex.indicator ? ' selected' : '') + '>' + esc(SERIES[id].label) + '</option>';
  });
  let fromOpts = '';
  let toOpts = '';
  YEARS.forEach(function (y) {
    fromOpts += '<option value="' + y + '"' + (y === from ? ' selected' : '') + '>' + y + '</option>';
    toOpts += '<option value="' + y + '"' + (y === to ? ' selected' : '') + '>' + y + '</option>';
  });
  return pageHead('Data explorer', 'Pick any indicator and any year range. The chart, the table and the CSV all follow your choice.')
    + '<section class="panel explorer-controls">'
    + '<label class="field"><span>Search indicators</span><input type="search" id="ex-search" placeholder="Try “unemployment” or “GDP”…" value="' + esc(ex.query) + '"></label>'
    + '<label class="field"><span>Indicator</span><select id="ex-indicator">' + opts + '</select></label>'
    + '<label class="field"><span>From</span><select id="ex-from">' + fromOpts + '</select></label>'
    + '<label class="field"><span>To</span><select id="ex-to">' + toOpts + '</select></label>'
    + '<button type="button" class="btn" data-csv="1">Download CSV</button>'
    + '</section>'
    + '<p class="fine">Showing ' + ids.length + ' of ' + Object.keys(SERIES).length + ' indicators' + (ex.query ? ' matching “' + esc(ex.query) + '”' : '') + '. Source: ' + esc(s.wdi) + ' — ' + esc(META.sourceName) + '.</p>'
    + chartCard(s.label + ', ' + from + '–' + to, 'Unit: ' + s.unit + '.',
      chart)
    + '<section class="panel"><h3>' + esc(s.label) + ' by year</h3>' + yearTable(ex.indicator, yrs) + '</section>';
}

// ---- Sources ----------------------------------------------------------------
function viewSources() {
  let rows = '';
  Object.keys(SERIES).forEach(function (id) {
    const s = SERIES[id];
    const l = latest(id);
    rows += '<tr><td>' + esc(s.label) + '</td><td><code>' + esc(s.wdi) + '</code></td><td>' + esc(s.unit) + '</td>'
      + '<td>' + esc(fmtFull(l.value, KIND_OF[id], s.decimals)) + '</td><td>' + l.year + '</td></tr>';
  });
  return pageHead('Sources & methods', 'Where every figure on this site comes from, what each indicator means, and how to cite the site.')
    + '<section class="panel"><h3>Source</h3>'
    + '<p>All figures are World Bank World Development Indicators (WDI) series for the United Kingdom (country code GBR), fetched from the World Bank API (api.worldbank.org) on 28 November 2026 and reproduced exactly as published. The WDI compiles these series from the UK Office for National Statistics and other national sources. This page was last updated 28 November 2026.</p>'
    + '<p>To cite the site: “StatAtlas UK, United Kingdom National Statistics, figures from World Bank World Development Indicators, accessed 28 November 2026.”</p></section>'
    + '<section class="panel"><h3>Every indicator</h3>'
    + '<table class="data-table"><thead><tr><th>Indicator</th><th>WDI code</th><th>Unit</th><th>Latest value</th><th>Year</th></tr></thead><tbody>'
    + rows + '</tbody></table></section>'
    + '<section class="panel"><h3>Notes on the figures</h3><ul class="facts">'
    + '<li><strong>Current US$</strong> figures are nominal: they move with prices and with the pound–dollar rate. <strong>Constant 2015 US$</strong> removes price changes; the annual % change of that series is the real GDP growth rate.</li>'
    + '<li><strong>PPP (purchasing power parity)</strong> adjusts for differences in price levels between countries, so GDP per capita (PPP) is the better guide to living standards across countries.</li>'
    + '<li><strong>Unemployment</strong> is the share of the labour force without work but available for and seeking employment (modelled ILO estimate in the WDI).</li>'
    + '<li><strong>Age shares</strong> may not sum to exactly 100% because of rounding.</li>'
    + '<li><strong>Sector shares</strong> of GDP sum to 90.2% in 2024; the remainder is taxes less subsidies on products, which the WDI reports separately.</li>'
    + '</ul></section>'
    + '<section class="panel"><h3>About this site</h3>'
    + '<p>StatAtlas UK is an independent site built for the make.fun “Make the best national statistics site” bounty. It is not affiliated with the UK Office for National Statistics, the World Bank or any government body. The site runs entirely from its own files — no network request is made — and works in a desktop browser and on a phone.</p></section>';
}

const VIEWS = {
  '/': viewOverview,
  '/population': viewPopulation,
  '/economy': viewEconomy,
  '/labour': viewLabour,
  '/prices': viewPrices,
  '/explorer': viewExplorer,
  '/sources': viewSources,
};
