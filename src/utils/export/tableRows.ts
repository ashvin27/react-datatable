import type { Column, DataRecord } from '../../types';

export interface ExportRows {
  headers: string[];
  rows: string[][];
}

/** Strip HTML tags from a string, using DOMParser when available. */
export function stripHtml(html: string): string {
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent;
  }
  return html.replace(/<[^>]*>/g, '');
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  if (value instanceof Date) return value.toISOString();
  return '';
}

function exportCell<R extends DataRecord>(record: R, column: Column<R>, index: number): string {
  if (column.exportValue) {
    return toText(column.exportValue(record, index));
  }
  if (column.cell) {
    const rendered = column.cell(record, index);
    if (typeof rendered === 'string') return stripHtml(rendered);
    if (typeof rendered === 'number') return String(rendered);
  }
  return toText(record[column.key]);
}

/**
 * Plain-text headers and rows for export. Per cell: `exportValue` → string/number `cell` output
 * (HTML stripped) → raw `record[key]` → ''. Objects (e.g. JSX) never become "[object Object]".
 */
export function buildExportRows<R extends DataRecord>(
  records: readonly R[],
  columns: readonly Column<R>[],
): ExportRows {
  return {
    headers: columns.map((column) => column.text),
    rows: records.map((record, index) =>
      columns.map((column) => exportCell(record, column, index)),
    ),
  };
}
