import type { ExportRows } from './tableRows';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** An HTML table that Excel opens, with every header and cell HTML-escaped. */
export function toExcelHtml({ headers, rows }: ExportRows): string {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');
  return (
    '<html><head><meta charset="utf-8"></head><body>' +
    `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>` +
    '</body></html>'
  );
}

/** A UTF-8 Blob (with BOM) of the Excel HTML; works for any Unicode text. */
export function excelBlob(html: string): Blob {
  return new Blob(['﻿', html], { type: 'application/vnd.ms-excel' });
}
