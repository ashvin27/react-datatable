import { type KeyboardEvent } from 'react';
import type { ResolvedColumn } from '../config/normalizeProps';
import { type DataRecord, type SortState } from '../types';
import { bem } from './bem';
import { cx } from './cx';
import { SortIcon } from './icons';
import { mergeStyles, useSlot, useStyling } from './styling';

export interface TableHeadProps<R extends DataRecord = DataRecord> {
  columns: ResolvedColumn<R>[];
  sort: SortState | false;
  /** Called only for sortable columns. */
  onSort: (column: ResolvedColumn<R>) => void;
}

const b = bem('asrt-table');

export function TableHead<R extends DataRecord = DataRecord>({
  columns,
  sort,
  onSort,
}: TableHeadProps<R>) {
  const { classNames, styles, icons } = useStyling();
  const thead = useSlot('thead', b('head'));
  const headerRow = useSlot('headerRow', b('head-row'));

  return (
    <thead className={thead.className} style={thead.style}>
      <tr className={headerRow.className} style={headerRow.style}>
        {columns.map((column, index) => {
          const sortable = Boolean(column.sortable);
          const order = sortable && sort && sort.column === column.key ? sort.order : undefined;
          const classes =
            cx(
              b('header-cell', [
                sortable && 'sortable',
                order && `sorted-${order}`,
                column.align && `align-${column.align}`,
              ]),
              column.headerClassName,
              classNames.th,
            ) || undefined;
          const key = column.key || index;
          const style = mergeStyles(
            styles.th,
            column.width != null ? { width: column.width } : undefined,
            column.minWidth != null ? { minWidth: column.minWidth } : undefined,
            column.headerStyle,
          );

          if (!sortable) {
            return (
              <th key={key} className={classes} style={style}>
                {column.header}
              </th>
            );
          }

          const handleKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
              event.preventDefault();
              onSort(column);
            }
          };

          let icon = icons.sortNone ?? <SortIcon />;
          if (order === 'asc') icon = icons.sortAsc ?? <SortIcon order="asc" />;
          if (order === 'desc') icon = icons.sortDesc ?? <SortIcon order="desc" />;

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
              {column.header}
              <span className={b('sort-icon')} aria-hidden="true">
                {icon}
              </span>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

export default TableHead;
