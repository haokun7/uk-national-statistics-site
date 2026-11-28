// StatAtlas UK — routing and controls.
//
// Plain classic scripts (no modules, no imports) so the site opens from a
// static server and straight from file:// alike. The router reads the hash,
// renders the matching view into #app, and one delegated listener on #app
// wires every control: the year-range buttons, the trade checkboxes, the
// explorer's selectors and search box, and the CSV download button.

const state = {
  range: '2015-2024',
  trade: { exports: true, imports: true },
  explorer: { indicator: 'population', from: 2015, to: 2024, query: '' },
};

const ROUTE_TITLES = {
  '/': 'Overview',
  '/population': 'Population',
  '/economy': 'Economy',
  '/labour': 'Labour market',
  '/prices': 'Prices & living standards',
  '/explorer': 'Data explorer',
  '/sources': 'Sources & methods',
};

function currentRoute() {
  const raw = location.hash.replace(/^#/, '');
  const path = raw.split('?')[0] || '/';
  return VIEWS[path] ? path : '/';
}

function readExplorerQuery() {
  const raw = location.hash.replace(/^#/, '');
  const q = raw.split('?')[1] || '';
  const params = new URLSearchParams(q);
  const id = params.get('indicator');
  if (id && SERIES[id]) state.explorer.indicator = id;
}

function render() {
  const route = currentRoute();
  if (route === '/explorer') readExplorerQuery();
  const view = VIEWS[route];
  document.getElementById('app').innerHTML = view(state);
  document.querySelectorAll('nav a').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  document.title = 'StatAtlas UK — ' + ROUTE_TITLES[route] + ' | United Kingdom National Statistics';
  window.scrollTo(0, 0);
}

function downloadCsv() {
  const ex = state.explorer;
  const s = SERIES[ex.indicator];
  const from = Math.min(ex.from, ex.to);
  const to = Math.max(ex.from, ex.to);
  let csv = 'Year,Indicator,Value,Unit,WDI code\n';
  for (let y = from; y <= to; y++) {
    csv += y + ',"' + s.label.replace(/"/g, '""') + '",' + s.values[y] + ',' + s.unit + ',' + s.wdi + '\n';
  }
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'uk-' + ex.indicator + '-' + from + '-' + to + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

// Rebuild the explorer's indicator options in place while the user types, so
// the search box never loses focus.
function refreshExplorerOptions() {
  const select = document.getElementById('ex-indicator');
  if (!select) return;
  const ids = explorerOptions(state);
  const keep = ids.indexOf(state.explorer.indicator) !== -1 ? state.explorer.indicator : ids[0];
  select.innerHTML = ids.map(function (id) {
    return '<option value="' + id + '"' + (id === keep ? ' selected' : '') + '>' + esc(SERIES[id].label) + '</option>';
  }).join('');
  state.explorer.indicator = keep;
  const fine = document.querySelector('.explorer-controls + .fine');
  if (fine) {
    fine.textContent = 'Showing ' + ids.length + ' of ' + Object.keys(SERIES).length + ' indicators'
      + (state.explorer.query ? ' matching "' + state.explorer.query + '"' : '')
      + '. Source: ' + SERIES[keep].wdi + ' — ' + META.sourceName + '.';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const app = document.getElementById('app');

  app.addEventListener('click', function (ev) {
    const rangeBtn = ev.target.closest('[data-range]');
    if (rangeBtn) {
      state.range = rangeBtn.getAttribute('data-range');
      render();
      return;
    }
    const csvBtn = ev.target.closest('[data-csv]');
    if (csvBtn) {
      downloadCsv();
    }
  });

  app.addEventListener('change', function (ev) {
    const t = ev.target;
    if (t.matches('[data-trade]')) {
      state.trade[t.getAttribute('data-trade')] = t.checked;
      render();
      return;
    }
    if (t.id === 'ex-indicator') {
      state.explorer.indicator = t.value;
      render();
      return;
    }
    if (t.id === 'ex-from') {
      state.explorer.from = Number(t.value);
      render();
      return;
    }
    if (t.id === 'ex-to') {
      state.explorer.to = Number(t.value);
      render();
    }
  });

  app.addEventListener('input', function (ev) {
    if (ev.target.id === 'ex-search') {
      state.explorer.query = ev.target.value;
      refreshExplorerOptions();
    }
  });

  window.addEventListener('hashchange', render);
  render();
});
