import { type KeyboardEvent } from 'react';
import { type Column, type DataRecord, type SortState } from '../types';
import { cx } from './cx';

export interface TableHeadProps<R extends DataRecord = DataRecord> {
  columns: Column<R>[];
  sort: SortState | false;
  className?: string;
  /** Called only for sortable columns. */
  onSort: (column: Column<R>) => void;
}

export function TableHead<R extends DataRecord = DataRecord>({
  columns,
  sort,
  className,
  onSort,
}: TableHeadProps<R>) {
  return (
    <thead className={className ?? ''}>
      <tr>
        {columns.map((column) => {
          const sortable = Boolean(column.sortable);
          const order = sortable && sort && sort.column === column.key ? sort.order : undefined;
          const classes = cx(
            sortable && 'sortable',
            order,
            column.align && `text-${column.align}`,
            column.TrOnlyClassName,
          );
          const key = column.key || column.text;
          const style = column.width != null ? { width: column.width } : undefined;

          if (!sortable) {
            return (
              <th key={key} className={classes} style={style}>
                {column.text}
              </th>
            );
          }

          const handleKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
              event.preventDefault();
              onSort(column);
            }
          };

          return (
            <th
              key={key}
              className={classes}
              style={style}
              aria-sort={order ? (order === 'asc' ? 'ascending' : 'descending') : undefined}
              tabIndex={0}
              onClick={() => {
                onSort(column);
              }}
              onKeyDown={handleKeyDown}
            >
              {column.text}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

export default TableHead;
