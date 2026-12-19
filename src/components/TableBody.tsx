import { type Column, type DataRecord } from '../types';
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
}: TableBodyProps<R>) {
  if (loading) {
    return (
      <tbody>
        <tr>
          <td colSpan={columns.length} className="asrt-td-loading" align="center">
            <div className="asrt-loading-textwrap">
              <span className="asrt-loading-text">{loadingText}</span>
            </div>
          </td>
        </tr>
      </tbody>
    );
  }

  if (records.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={columns.length} align="center">
            {noDataText}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {records.map((record) => {
        const rowIndex = rowIndexOf(record);
        return (
          <TableRow
            key={String(record[keyColumn] as unknown)}
            columns={columns}
            record={record}
            rowIndex={rowIndex}
            onClick={onRowClicked}
          />
        );
      })}
    </tbody>
  );
}

export default TableBody;
