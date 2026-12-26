import { type CSSProperties, type KeyboardEvent } from 'react';
import { type Column, type DataRecord, type PerRecord, type RowClickHandler } from '../types';
import { bem } from './bem';
import { cx } from './cx';
import { mergeStyles, resolvePerRecord, useStyling } from './styling';
import { TableCell } from './TableCell';

export type { RowClickHandler };

export interface TableRowProps<R extends DataRecord = DataRecord> {
  columns: Column<R>[];
  record: R;
  /** Index of the record in the original `records` array. */
  rowIndex: number;
  onClick?: RowClickHandler<R>;
  rowClassName?: PerRecord<R, string | undefined>;
  rowStyle?: PerRecord<R, CSSProperties | undefined>;
}

const b = bem('asrt-table');

export function TableRow<R extends DataRecord = DataRecord>({
  columns,
  record,
  rowIndex,
  onClick,
  rowClassName,
  rowStyle,
}: TableRowProps<R>) {
  const { classNames, styles } = useStyling();
  const className = cx(
    b('row', { clickable: onClick }),
    resolvePerRecord(rowClassName, record, rowIndex),
    classNames.tr,
  );
  // Enter/Space on the focused row itself (not on a button inside it) activates it.
  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      onClick?.(event, record, rowIndex);
    }
  };
  return (
    // Clickable rows stay `row`s for table semantics but are focusable and keyboard-operable.
    <tr
      className={className}
      style={mergeStyles(styles.tr, resolvePerRecord(rowStyle, record, rowIndex))}
      tabIndex={onClick ? 0 : undefined}
      onClick={
        onClick
          ? (event) => {
              onClick(event, record, rowIndex);
            }
          : undefined
      }
      onKeyDown={onClick ? handleKeyDown : undefined}
    >
      {columns.map((column, index) => (
        <TableCell key={column.key || index} column={column} record={record} rowIndex={rowIndex} />
      ))}
    </tr>
  );
}

export default TableRow;
