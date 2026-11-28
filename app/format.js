// format.js — money, dates and percentages, one spelling everywhere.

export function fmtMoney(n) {
  return '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function fmtMoney0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function fmtDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const month = months[Number(parts[1]) - 1] || '';
  return month + ' ' + Number(parts[2]);
}

export function fmtPct(n) {
  return Math.round(Number(n)) + '%';
}

// Escape text a household member typed, so a description can never break
// the page or run as markup.
export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
