import type { ExportRows } from './tableRows';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A bare `<table>` with every header and cell HTML-escaped (used for print and Excel). */
export function toHtmlTable({ headers, rows }: ExportRows): string {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/** An HTML document wrapping {@link toHtmlTable} that Excel opens. */
export function toExcelHtml(rows: ExportRows): string {
  return '<html><head><meta charset="utf-8"></head><body>' + toHtmlTable(rows) + '</body></html>';
}

/** A UTF-8 Blob (with BOM) of the Excel HTML; works for any Unicode text. */
export function excelBlob(html: string): Blob {
  return new Blob(['﻿', html], { type: 'application/vnd.ms-excel' });
}
