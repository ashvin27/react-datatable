import { type MouseEvent } from 'react';
import { type Column, type DataRecord } from '../types';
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
}

export function TableRow<R extends DataRecord = DataRecord>({
  columns,
  record,
  rowIndex,
  onClick,
}: TableRowProps<R>) {
  return (
    <tr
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
