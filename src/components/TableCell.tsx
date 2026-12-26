import { type ReactNode } from 'react';
import { type Column, type DataRecord } from '../types';
import { getValue } from '../utils/cellValue';
import { bem } from './bem';
import { cx } from './cx';
import { mergeStyles, resolvePerRecord, useStyling } from './styling';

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

const b = bem('asrt-table');

export function TableCell<R extends DataRecord = DataRecord>({
  column,
  record,
  rowIndex,
}: TableCellProps<R>) {
  const { classNames, styles } = useStyling();
  const content = column.cell
    ? column.cell(record, rowIndex)
    : renderValue(getValue(record, column.key));
  const className = cx(
    b('cell', [column.align && `align-${column.align}`]),
    resolvePerRecord(column.className, record, rowIndex),
    classNames.td,
  );
  const style = mergeStyles(styles.td, resolvePerRecord(column.style, record, rowIndex));
  return (
    <td className={className} style={style}>
      {content}
    </td>
  );
}

export default TableCell;
