// charts.js — small SVG charts drawn from the household's own numbers.
// No library: a donut and a bar chart, each a pure function of its data.

import { CATEGORY_COLORS } from './data.js';
import { fmtMoney0 } from './format.js';

// Donut: one ring segment per category, with a legend beside it.
export function donutChart(parts) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  if (total <= 0) return '<p class="empty-note">No spending recorded yet.</p>';
  const size = 200;
  const radius = 80;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const rings = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const frac = p.value / total;
      const len = Math.max(frac * circ - 2, 0.5);
      const dash = len + ' ' + (circ - len);
      const rot = (offset / total) * 360 - 90;
      offset += p.value;
      return (
        '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="' +
        (CATEGORY_COLORS[p.name] || '#999') + '" stroke-width="26" stroke-dasharray="' +
        dash + '" transform="rotate(' + rot.toFixed(1) + ' 100 100)"/>'
      );
    })
    .join('');
  const legend = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const pct = Math.round((p.value / total) * 100);
      return (
        '<li><span class="swatch" style="background:' +
        (CATEGORY_COLORS[p.name] || '#999') + '"></span>' + p.name +
        ' <strong>' + fmtMoney0(p.value) + '</strong> · ' + pct + '%</li>'
      );
    })
    .join('');
  return (
    '<div class="donut-wrap">' +
    '<svg class="donut" viewBox="0 0 200 200" role="img" aria-label="Spending by category">' +
    '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="#eee7d8" stroke-width="26"/>' +
    rings +
    '<text x="100" y="96" text-anchor="middle" class="donut-total">' + fmtMoney0(total) + '</text>' +
    '<text x="100" y="118" text-anchor="middle" class="donut-label">spent in Nov</text>' +
    '</svg>' +
    '<ul class="legend">' + legend + '</ul></div>'
  );
}

// Bars: one pair of columns (income, spending) per month.
export function barChart(months) {
  const width = 560;
  const height = 220;
  const padBottom = 28;
  const padTop = 12;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1);
  const slot = width / months.length;
  const barW = Math.min(26, (slot - 16) / 2);
  let bars = '';
  months.forEach((m, i) => {
    const x = i * slot + (slot - barW * 2 - 6) / 2;
    const incomeH = ((height - padTop - padBottom) * m.income) / max;
    const spentH = ((height - padTop - padBottom) * m.spent) / max;
    const base = height - padBottom;
    bars +=
      '<rect x="' + x.toFixed(1) + '" y="' + (base - incomeH).toFixed(1) +
      '" width="' + barW + '" height="' + incomeH.toFixed(1) +
      '" rx="3" fill="#1e5c46"><title>' + m.month + ' income ' + fmtMoney0(m.income) + '</title></rect>' +
      '<rect x="' + (x + barW + 6).toFixed(1) + '" y="' + (base - spentH).toFixed(1) +
      '" width="' + barW + '" height="' + spentH.toFixed(1) +
      '" rx="3" fill="#c05a2e"><title>' + m.month + ' spending ' + fmtMoney0(m.spent) + '</title></rect>' +
      '<text x="' + (i * slot + slot / 2).toFixed(1) + '" y="' + (height - 8) +
      '" text-anchor="middle" class="bar-label">' + m.month + '</text>';
  });
  return (
    '<svg class="bars" viewBox="0 0 ' + width + ' ' + height +
    '" role="img" aria-label="Income and spending by month">' + bars + '</svg>' +
    '<p class="chart-key"><span class="key-dot" style="background:#1e5c46"></span>Income' +
    '<span class="key-dot" style="background:#c05a2e"></span>Spending</p>'
  );
}
