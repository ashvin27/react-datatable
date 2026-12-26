import type { Column, DataRecord } from '../types';
import { getValue } from './cellValue';

/** Searchable text for primitive values and Dates; null for nullish values and other objects. */
function searchText(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  if (value instanceof Date) return value.toString();
  return null;
}

/**
 * Case-insensitive substring match of `query` against each searchable column's value
 * (`column.searchValue(record)`, else the `key` value). Columns with `searchable: false` are
 * skipped. 0 and false are matchable values. An empty or whitespace-only query returns a copy of
 * all records.
 */
export function filterRecords<R extends DataRecord>(
  records: readonly R[],
  columns: readonly Pick<Column<R>, 'key' | 'searchable' | 'searchValue'>[],
  query: string,
): R[] {
  if (query.trim() === '') return records.slice();
  const needle = query.toLowerCase();
  const searchable = columns.filter((column) => column.searchable !== false);
  return records.filter((record) =>
    searchable.some((column) => {
      const value = column.searchValue ? column.searchValue(record) : getValue(record, column.key);
      return searchText(value)?.toLowerCase().includes(needle) ?? false;
    }),
  );
}
