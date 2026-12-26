import type { Column, DataRecord } from '../types';

/**
 * `record[key]`, or, when the record has no property with that exact name and `key` contains
 * dots, the value at that path (`'author.name'` → `record.author?.name`).
 */
export function getValue(record: unknown, key: string): unknown {
  if (record === null || typeof record !== 'object') return undefined;
  const object = record as Record<string, unknown>;
  if (key in object || !key.includes('.')) return object[key];
  let value: unknown = object;
  for (const part of key.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

/** The raw value of a column for a record (see `getValue`). */
export function getCellValue<R extends DataRecord>(
  record: R,
  column: Pick<Column<R>, 'key'>,
): unknown {
  return getValue(record, column.key);
}

/** Only null, undefined and '' count as empty; 0 and false are real values. */
export function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}
