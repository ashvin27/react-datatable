import { type CSSProperties, type Key, type ReactNode } from 'react';
import { resolveRowKey, type RowKey } from '../config/normalizeProps';
import { type Column, type DataRecord, type PerRecord } from '../types';
import { warnOnce } from '../utils/warn';
import { bem } from './bem';
import { useSlot } from './styling';
import { TableRow, type RowClickHandler } from './TableRow';

export interface TableBodyProps<R extends DataRecord = DataRecord> {
  columns: Column<R>[];
  /** Records for the current page (already sorted/filtered/paginated). */
  records: R[];
  /** Maps a record to its index in the original `records` array. */
  rowIndexOf: (record: R) => number;
  /** Record property or function giving each row's React key. */
  rowKey: RowKey<R>;
  loading: boolean;
  loadingText: string;
  noDataText: string;
  onRowClick?: RowClickHandler<R>;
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
  rowKey,
  loading,
  loadingText,
  noDataText,
  onRowClick,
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

  // Missing or duplicate keys fall back to unique ones so React never mixes up rows.
  const seen = new Set<Key>();
  return (
    <tbody className={tbody.className} style={tbody.style}>
      {records.map((record, position) => {
        const rowIndex = rowIndexOf(record);
        let key = resolveRowKey(rowKey, record, rowIndex);
        if (key === undefined) {
          warnOnce(
            'row-key-missing',
            `Some records have no \`${typeof rowKey === 'function' ? 'rowKey()' : rowKey}\` value; ` +
              'set the `rowKey` prop to a unique record property or a function.',
          );
          key = `__asrt_row_${String(position)}`;
        } else if (seen.has(key)) {
          warnOnce(
            'row-key-duplicate',
            `Duplicate row key "${String(key)}"; set \`rowKey\` to a unique record property or a function.`,
          );
          key = `${String(key)}__asrt_${String(position)}`;
        }
        seen.add(key);
        return (
          <TableRow
            key={key}
            columns={columns}
            record={record}
            rowIndex={rowIndex}
            onClick={onRowClick}
            rowClassName={rowClassName}
            rowStyle={rowStyle}
          />
        );
      })}
    </tbody>
  );
}

export default TableBody;
