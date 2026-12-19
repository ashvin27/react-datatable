import type { ExportRows } from './tableRows';

function quote(field: string): string {
  return `"${field.replace(/"/g, '""')}"`;
}

/** RFC 4180 CSV: every field quoted, inner quotes doubled, CRLF after every line (including the last). */
export function toCsv({ headers, rows }: ExportRows): string {
  return [headers, ...rows].map((line) => line.map(quote).join(',') + '\r\n').join('');
}
