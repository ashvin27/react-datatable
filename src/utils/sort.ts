import type { SortState } from '../types';
import { getValue } from './cellValue';

/**
 * Ascending comparator replicating lodash's internal `compareAscending`
 * (undefined/null/NaN are ordered after comparable values).
 */
function compareAscending(value: unknown, other: unknown): number {
  if (value !== other) {
    const valIsDefined = value !== undefined;
    const valIsNull = value === null;
    const valIsReflexive = value === value;
    const othIsDefined = other !== undefined;
    const othIsNull = other === null;
    const othIsReflexive = other === other;
    const a = value as number | string;
    const b = other as number | string;
    if (
      (!othIsNull && a > b) ||
      (valIsNull && othIsDefined && othIsReflexive) ||
      (!valIsDefined && othIsReflexive) ||
      !valIsReflexive
    ) {
      return 1;
    }
    if (
      (!valIsNull && a < b) ||
      (othIsNull && valIsDefined && valIsReflexive) ||
      (!othIsDefined && valIsReflexive) ||
      !othIsReflexive
    ) {
      return -1;
    }
  }
  return 0;
}

/** Sort key: numeric strings become numbers, other strings are lowercased, everything else as-is. */
function sortKey(value: unknown): unknown {
  if (typeof value === 'string') {
    const n = Number(value);
    return isNaN(n) ? value.toLowerCase() : n;
  }
  return value;
}

/**
 * Stable, non-mutating sort by `sort.column`. Any order other than 'desc' sorts ascending.
 * `accessor` supplies the compared value (default: `getValue(record, sort.column)`, which
 * understands dotted paths). Returns a shallow copy when `sort` is false or has no column.
 */
export function sortRecords<R>(
  records: readonly R[],
  sort: SortState | false,
  accessor?: (record: R) => unknown,
): R[] {
  if (!sort || !sort.column) return records.slice();
  const { column } = sort;
  const read = accessor ?? ((record: R) => getValue(record, column));
  const multiplier = sort.order === 'desc' ? -1 : 1;
  return records
    .map((item, index) => ({ item, index, criteria: sortKey(read(item)) }))
    .sort((a, b) => compareAscending(a.criteria, b.criteria) * multiplier || a.index - b.index)
    .map((entry) => entry.item);
}
