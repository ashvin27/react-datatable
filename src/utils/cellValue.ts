import type { Column, DataRecord } from '../types';

/** The raw value of `record[column.key]`. */
export function getCellValue<R extends DataRecord>(
  record: R,
  column: Pick<Column<R>, 'key'>,
): unknown {
  return record[column.key] as unknown;
}

/** Only null, undefined and '' count as empty; 0 and false are real values. */
export function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}
