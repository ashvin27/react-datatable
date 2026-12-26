import { type CSSProperties, type ReactNode } from 'react';
import { type Column, type DataRecord, type PerRecord } from '../types';
import { bem } from './bem';
import { useSlot } from './styling';
import { TableRow, type RowClickHandler } from './TableRow';

export interface TableBodyProps<R extends DataRecord = DataRecord> {
  columns: Column<R>[];
  /** Records for the current page (already sorted/filtered/paginated). */
  records: R[];
  /** Maps a record to its index in the original `records` array. */
  rowIndexOf: (record: R) => number;
  /** Record property used as the React key for each row. */
  keyColumn: string;
  loading: boolean;
  loadingText: string;
  noDataText: string;
  onRowClicked?: RowClickHandler<R>;
  rowClassName?: PerRecord<R, string | undefined>;
  rowStyle?: PerRecord<R, CSSProperties | undefined>;
  renderEmpty?: () => ReactNode;
  renderLoading?: () => ReactNode;
}

const b = bem('asrt-table');
const spinner = bem('asrt-spinner');

function MessageRow({
  colSpan,
  slot,
  children,
}: {
  colSpan: number;
  slot: 'empty' | 'loading';
  children: ReactNode;
}) {
  const tbody = useSlot('tbody', b('body'));
  const cell = useSlot(slot, b('cell', slot));
  return (
    <tbody className={tbody.className} style={tbody.style}>
      <tr className={b('row', 'message')}>
        <td colSpan={colSpan} className={cell.className} style={cell.style}>
          {children}
        </td>
      </tr>
    </tbody>
  );
}

export function TableBody<R extends DataRecord = DataRecord>({
  columns,
  records,
  rowIndexOf,
  keyColumn,
  loading,
  loadingText,
  noDataText,
  onRowClicked,
  rowClassName,
  rowStyle,
  renderEmpty,
  renderLoading,
}: TableBodyProps<R>) {
  const tbody = useSlot('tbody', b('body'));

  if (loading) {
    return (
      <MessageRow colSpan={columns.length} slot="loading">
        {renderLoading ? (
          renderLoading()
        ) : (
          <div className={spinner()} role="status">
            <span className={spinner('icon')} aria-hidden="true"></span>
            <span className={spinner('text')}>{loadingText}</span>
          </div>
        )}
      </MessageRow>
    );
  }

  if (records.length === 0) {
    return (
      <MessageRow colSpan={columns.length} slot="empty">
        {renderEmpty ? renderEmpty() : noDataText}
      </MessageRow>
    );
  }

  return (
    <tbody className={tbody.className} style={tbody.style}>
      {records.map((record) => {
        const rowIndex = rowIndexOf(record);
        return (
          <TableRow
            key={String(record[keyColumn] as unknown)}
            columns={columns}
            record={record}
            rowIndex={rowIndex}
            onClick={onRowClicked}
            rowClassName={rowClassName}
            rowStyle={rowStyle}
          />
        );
      })}
    </tbody>
  );
}

export default TableBody;
