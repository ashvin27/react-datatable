import { type CSSProperties, type MouseEvent } from 'react';
import { type Column, type DataRecord, type PerRecord } from '../types';
import { bem } from './bem';
import { cx } from './cx';
import { mergeStyles, resolvePerRecord, useStyling } from './styling';
import { TableCell } from './TableCell';

export type RowClickHandler<R extends DataRecord = DataRecord> = (
  event: MouseEvent<HTMLTableRowElement>,
  record: R,
  rowIndex: number,
) => void;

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
  return (
    <tr
      className={className}
      style={mergeStyles(styles.tr, resolvePerRecord(rowStyle, record, rowIndex))}
      onClick={
        onClick
          ? (event) => {
              onClick(event, record, rowIndex);
            }
          : undefined
      }
    >
      {columns.map((column) => (
        <TableCell
          key={column.key || column.text}
          column={column}
          record={record}
          rowIndex={rowIndex}
        />
      ))}
    </tr>
  );
}

export default TableRow;
