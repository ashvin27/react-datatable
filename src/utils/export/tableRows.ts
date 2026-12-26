import type { Column, DataRecord } from '../../types';
import { getValue } from '../cellValue';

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
  return toText(getValue(record, column.key));
}

/** Export header: `exportHeader`, else a string/number `header` (or legacy `text`), else `key`. */
function exportHeader<R extends DataRecord>(column: Column<R>): string {
  if (column.exportHeader !== undefined) return column.exportHeader;
  const header = column.header ?? column.text;
  if (typeof header === 'string' || typeof header === 'number') return String(header);
  return column.key;
}

/**
 * Plain-text headers and rows for export, skipping `exportable: false` columns. Per cell:
 * `exportValue` → string/number `cell` output (HTML stripped) → raw `key` value → ''.
 * Objects (e.g. JSX) never become "[object Object]".
 */
export function buildExportRows<R extends DataRecord>(
  records: readonly R[],
  columns: readonly Column<R>[],
  /** Index passed to `exportValue` / `cell` (default: position in `records`). */
  indexOf: (record: R, position: number) => number = (_record, position) => position,
): ExportRows {
  const exported = columns.filter((column) => column.exportable !== false);
  return {
    headers: exported.map(exportHeader),
    rows: records.map((record, position) => {
      const index = indexOf(record, position);
      return exported.map((column) => exportCell(record, column, index));
    }),
  };
}
