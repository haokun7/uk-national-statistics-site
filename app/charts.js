// StatAtlas UK — small SVG chart builders.
//
// Every chart is plain inline SVG drawn from the site's own data (data.js). No
// library, no network request. Each chart scales to its container through a
// viewBox, so the same markup works on desktop and on a phone.

const CHART_COLORS = {
  navy: '#14375a',
  teal: '#0e7c7b',
  amber: '#d98e04',
  red: '#b3372f',
  grey: '#8a97a5',
  grid: '#e3e8ee',
};

// Compact number formatting for axes and labels.
function fmtCompact(value, kind) {
  if (kind === 'pct') return value.toFixed(1) + '%';
  if (kind === 'years') return value.toFixed(1) + ' yrs';
  if (kind === 'usd') {
    if (Math.abs(value) >= 1e12) return '$' + (value / 1e12).toFixed(2) + 'tn';
    if (Math.abs(value) >= 1e9) return '$' + (value / 1e9).toFixed(1) + 'bn';
    if (Math.abs(value) >= 1e6) return '$' + (value / 1e6).toFixed(1) + 'm';
    return '$' + Math.round(value).toLocaleString('en-GB');
  }
  if (kind === 'people') {
    if (Math.abs(value) >= 1e6) return (value / 1e6).toFixed(1) + 'm';
    if (Math.abs(value) >= 1e3) return (value / 1e3).toFixed(0) + 'k';
    return String(Math.round(value));
  }
  return String(value);
}

// Full formatting for tooltips and table cells.
function fmtFull(value, kind, decimals) {
  const d = decimals === undefined ? 2 : decimals;
  if (kind === 'pct' || kind === 'years') return value.toFixed(d) + (kind === 'pct' ? '%' : ' yrs');
  return Math.round(value).toLocaleString('en-GB');
}

// Pick 4-5 round axis ticks between min and max.
function axisTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const raw = span / (count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = norm < 1.5 ? mag : norm < 3.5 ? 2 * mag : norm < 7.5 ? 5 * mag : 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step * 0.001; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Shared frame: axes, gridlines and year labels for a chart over `years`.
function chartFrame(years, ticks, kind, width, height, pad) {
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const x = function (i) { return pad.left + (plotW * i) / Math.max(years.length - 1, 1); };
  const y = function (v) { return pad.top + plotH * (1 - (v - min) / (max - min)); };
  let s = '';
  ticks.forEach(function (t) {
    s += '<line x1="' + pad.left + '" y1="' + y(t).toFixed(1) + '" x2="' + (width - pad.right) + '" y2="' + y(t).toFixed(1) + '" stroke="' + CHART_COLORS.grid + '" stroke-width="1"/>';
    s += '<text x="' + (pad.left - 6) + '" y="' + (y(t) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6b7c">' + esc(fmtCompact(t, kind)) + '</text>';
  });
  years.forEach(function (yr, i) {
    if (years.length > 7 && i % 2 === 1) return;
    s += '<text x="' + x(i).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="11" fill="#5a6b7c">' + yr + '</text>';
  });
  return { svg: s, x: x, y: y, plotW: plotW, plotH: plotH };
}

// Line chart over a list of years and values.
function lineChart(years, values, opts) {
  const width = 720;
  const height = 300;
  const pad = { top: 14, right: 16, bottom: 28, left: 64 };
  const nums = values.filter(function (v) { return v !== null && v !== undefined; });
  let min = Math.min.apply(null, nums);
  let max = Math.max.apply(null, nums);
  const padAmt = (max - min) * 0.12 || 1;
  min -= padAmt; max += padAmt;
  const ticks = axisTicks(min, max, 5);
  const f = chartFrame(years, ticks, opts.kind, width, height, pad);
  const color = opts.color || CHART_COLORS.navy;
  let pts = '';
  let line = '';
  years.forEach(function (yr, i) {
    const v = values[i];
    if (v === null || v === undefined) return;
    const cx = f.x(i).toFixed(1);
    const cy = f.y(v).toFixed(1);
    line += (line === '' ? 'M' : ' L') + cx + ' ' + cy;
    pts += '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="' + color + '"><title>' + yr + ': ' + esc(fmtFull(v, opts.kind, opts.decimals)) + '</title></circle>';
  });
  const area = line + ' L' + f.x(years.length - 1).toFixed(1) + ' ' + f.y(ticks[0]).toFixed(1) + ' L' + f.x(0).toFixed(1) + ' ' + f.y(ticks[0]).toFixed(1) + ' Z';
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(opts.label || 'Line chart') + '" preserveAspectRatio="xMidYMid meet">'
    + f.svg
    + '<path d="' + area + '" fill="' + color + '" opacity="0.07"/>'
    + '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
    + pts + '</svg>';
}

// Bar chart (good for rates such as growth or inflation, including negatives).
function barChart(years, values, opts) {
  const width = 720;
  const height = 300;
  const pad = { top: 14, right: 16, bottom: 28, left: 64 };
  let min = Math.min.apply(null, values.concat([0]));
  let max = Math.max.apply(null, values.concat([0]));
  const padAmt = (max - min) * 0.1 || 1;
  min -= padAmt; max += padAmt;
  const ticks = axisTicks(min, max, 5);
  const f = chartFrame(years, ticks, opts.kind, width, height, pad);
  const slot = f.plotW / years.length;
  const bw = Math.min(34, slot * 0.62);
  let bars = '';
  years.forEach(function (yr, i) {
    const v = values[i];
    const cx = f.x(i);
    const y0 = f.y(0);
    const yv = f.y(v);
    const top = Math.min(y0, yv);
    const h = Math.abs(y0 - yv);
    const color = v < 0 ? CHART_COLORS.red : (opts.color || CHART_COLORS.teal);
    bars += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 1.5).toFixed(1) + '" rx="2" fill="' + color + '"><title>' + yr + ': ' + esc(fmtFull(v, opts.kind, opts.decimals)) + '</title></rect>';
    bars += '<text x="' + cx.toFixed(1) + '" y="' + (v < 0 ? top + h + 14 : top - 6).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#33475c">' + esc(fmtFull(v, opts.kind, opts.decimals)) + '</text>';
  });
  const zero = '<line x1="' + pad.left + '" y1="' + f.y(0).toFixed(1) + '" x2="' + (width - pad.right) + '" y2="' + f.y(0).toFixed(1) + '" stroke="#94a3b3" stroke-width="1.2"/>';
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(opts.label || 'Bar chart') + '" preserveAspectRatio="xMidYMid meet">'
    + f.svg + zero + bars + '</svg>';
}

// Two-series line chart with a legend (used for exports vs imports).
function multiLineChart(years, seriesList, opts) {
  const width = 720;
  const height = 300;
  const pad = { top: 30, right: 16, bottom: 28, left: 64 };
  const all = [];
  seriesList.forEach(function (s) { s.values.forEach(function (v) { all.push(v); }); });
  let min = Math.min.apply(null, all);
  let max = Math.max.apply(null, all);
  const padAmt = (max - min) * 0.12 || 1;
  min -= padAmt; max += padAmt;
  const ticks = axisTicks(min, max, 5);
  const f = chartFrame(years, ticks, opts.kind, width, height, pad);
  let legend = '';
  seriesList.forEach(function (s, k) {
    const lx = pad.left + k * 150;
    legend += '<rect x="' + lx + '" y="6" width="18" height="4" fill="' + s.color + '"/><text x="' + (lx + 24) + '" y="11" font-size="12" fill="#33475c">' + esc(s.label) + '</text>';
  });
  let body = '';
  seriesList.forEach(function (s) {
    let line = '';
    years.forEach(function (yr, i) {
      const v = s.values[i];
      if (v === null || v === undefined) return;
      line += (line === '' ? 'M' : ' L') + f.x(i).toFixed(1) + ' ' + f.y(v).toFixed(1);
    });
    body += '<path d="' + line + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round"/>';
    years.forEach(function (yr, i) {
      const v = s.values[i];
      body += '<circle cx="' + f.x(i).toFixed(1) + '" cy="' + f.y(v).toFixed(1) + '" r="3" fill="' + s.color + '"><title>' + yr + ' ' + esc(s.label) + ': ' + esc(fmtFull(v, opts.kind, opts.decimals)) + '</title></circle>';
    });
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(opts.label || 'Comparison chart') + '" preserveAspectRatio="xMidYMid meet">'
    + legend + f.svg + body + '</svg>';
}

// Stacked bars: groups is a list of {label, color, values[]}, one bar per year.
function stackedBarChart(years, groups, opts) {
  const width = 720;
  const height = 300;
  const pad = { top: 30, right: 16, bottom: 28, left: 64 };
  const ticks = [0, 25, 50, 75, 100];
  const f = chartFrame(years, ticks, 'pct', width, height, pad);
  let legend = '';
  groups.forEach(function (g, k) {
    const lx = pad.left + k * 150;
    legend += '<rect x="' + lx + '" y="6" width="12" height="12" fill="' + g.color + '"/><text x="' + (lx + 17) + '" y="16" font-size="12" fill="#33475c">' + esc(g.label) + '</text>';
  });
  const slot = f.plotW / years.length;
  const bw = Math.min(40, slot * 0.62);
  let bars = '';
  years.forEach(function (yr, i) {
    let acc = 0;
    groups.forEach(function (g) {
      const v = g.values[i];
      const yTop = f.y(acc + v);
      const yBot = f.y(acc);
      bars += '<rect x="' + (f.x(i) - bw / 2).toFixed(1) + '" y="' + yTop.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(yBot - yTop, 0.5).toFixed(1) + '" fill="' + g.color + '"><title>' + yr + ' ' + esc(g.label) + ': ' + v.toFixed(1) + '%</title></rect>';
      acc += v;
    });
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(opts.label || 'Stacked bar chart') + '" preserveAspectRatio="xMidYMid meet">'
    + legend + f.svg + bars + '</svg>';
}

// Horizontal bars for a single year's shares (e.g. sectors of GDP).
function hbars(items, opts) {
  const width = 720;
  const rowH = 44;
  const height = items.length * rowH + 16;
  const pad = { left: 150, right: 70, top: 8, bottom: 8 };
  const maxV = Math.max.apply(null, items.map(function (it) { return it.value; }));
  let rows = '';
  items.forEach(function (it, i) {
    const y = pad.top + i * rowH;
    const w = (width - pad.left - pad.right) * (it.value / maxV);
    rows += '<text x="' + (pad.left - 10) + '" y="' + (y + 22) + '" text-anchor="end" font-size="13" fill="#33475c">' + esc(it.label) + '</text>';
    rows += '<rect x="' + pad.left + '" y="' + (y + 8) + '" width="' + w.toFixed(1) + '" height="20" rx="3" fill="' + it.color + '"><title>' + esc(it.label) + ': ' + it.value.toFixed(1) + '%</title></rect>';
    rows += '<text x="' + (pad.left + w + 8) + '" y="' + (y + 23) + '" font-size="13" font-weight="600" fill="#14375a">' + it.value.toFixed(1) + '%</text>';
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(opts.label || 'Horizontal bar chart') + '" preserveAspectRatio="xMidYMid meet">' + rows + '</svg>';
}
