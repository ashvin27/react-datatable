import { type ReactNode } from 'react';
import { type Column, type DataRecord } from '../types';

export interface TableCellProps<R extends DataRecord = DataRecord> {
  column: Column<R>;
  record: R;
  /** Index of the record in the original `records` array. */
  rowIndex: number;
}

function renderValue(value: unknown): ReactNode {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'boolean' || typeof value === 'bigint') return String(value);
  return value as ReactNode;
}

export function TableCell<R extends DataRecord = DataRecord>({
  column,
  record,
  rowIndex,
}: TableCellProps<R>) {
  const content = column.cell
    ? column.cell(record, rowIndex)
    : renderValue(record[column.key] as unknown);
  return <td className={column.className}>{content}</td>;
}

export default TableCell;
