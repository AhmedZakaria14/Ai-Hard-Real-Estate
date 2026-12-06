const exportIdOrder = new Intl.Collator('en', { numeric: true });

export function byExportId<T extends { id: string; exportReference?: string }>(left: T, right: T) {
  return exportIdOrder.compare(left.exportReference ?? left.id, right.exportReference ?? right.id);
}

const exportPrice = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });

export function formatExportPrice(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) return exportPrice.format(value);
  if (typeof value !== 'string') return '';
  const normalized = value.trim().replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/٬/g, ',').replace(/٫/g, '.');
  const amount = normalized.replace(/\s*(?:SAR|ر\.س\.?)\s*$/i, '');
  if (!/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(amount)) return value;
  const number = Number(amount.replace(/,/g, ''));
  return Number.isFinite(number) ? exportPrice.format(number) : value;
}

const riyadhTimestamp = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
  minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

export function formatExportTimestamp(value: string): string {
  const time = new Date(value);
  return Number.isFinite(time.valueOf()) ? riyadhTimestamp.format(time) : '';
}

export function formatCsv(rows: unknown[][]): string {
  return '\uFEFF' + rows.map((row) => row.map((value) => {
    const text = String(value ?? '');
    const safe = typeof value === 'string' && (/^\s*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n');
}

export function downloadCsv(filename: string, rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob([formatCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
