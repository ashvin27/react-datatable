import { useMemo } from 'react';
import type { Column, DataRecord, SortOrder, SortState } from '../types';
import { filterRecords } from '../utils/filter';
import { clampPage, pageCount, pageRange, paginate } from '../utils/paginate';
import { sortRecords } from '../utils/sort';

export interface UseTableDataOptions<R extends DataRecord> {
  records: R[];
  /** All columns, hidden ones included (they can be the sort column but are never searched). */
  columns: Column<R>[];
  /** Server-side mode: records are shown as-is and `totalRecord` drives pagination. */
  dynamic: boolean;
  totalRecord: number;
  filter: string;
  sort: SortState | false;
  pageSize: number;
  /** Requested page; clamped to 1..pages in the result. */
  pageNumber: number;
  onSort?: (column: string, records: R[], order: SortOrder) => R[];
}

export interface TableData<R extends DataRecord> {
  /** Records rendered on the current page. */
  pageRecords: R[];
  /** Sorted + filtered records (static mode) or `records` (dynamic), used for export. */
  processedRecords: R[];
  total: number;
  pages: number;
  /** The current page clamped to 1..max(pages, 1). */
  page: number;
  /** 1-based first/last record shown (0/0 when empty). */
  start: number;
  end: number;
}

function sortStatic<R extends DataRecord>(
  records: R[],
  columns: Column<R>[],
  sort: SortState | false,
  onSort: UseTableDataOptions<R>['onSort'],
): R[] {
  if (onSort && sort) {
    // Custom sorters are user code: tolerate a non-array return like the legacy component did.
    const result: unknown = onSort(sort.column, records, sort.order);
    return Array.isArray(result) ? (result as R[]) : [];
  }
  const column = sort ? columns.find((c) => c.key === sort.column) : undefined;
  return sortRecords(records, sort, column?.sortValue);
}

/** Derives the visible rows and paging numbers from records + table state. */
export function useTableData<R extends DataRecord>({
  records,
  columns,
  dynamic,
  totalRecord,
  filter,
  sort,
  pageSize,
  pageNumber,
  onSort,
}: UseTableDataOptions<R>): TableData<R> {
  const processedRecords = useMemo(() => {
    if (dynamic) return records;
    const searchable = columns.filter((column) => !column.hidden);
    return filterRecords(sortStatic(records, columns, sort, onSort), searchable, filter);
  }, [dynamic, records, columns, filter, sort, onSort]);

  return useMemo(() => {
    const total = dynamic ? totalRecord : processedRecords.length;
    const pages = pageCount(total, pageSize);
    const page = clampPage(pageNumber, pages);
    const pageRecords = dynamic ? records : paginate(processedRecords, page, pageSize);
    const { start, end } = pageRange(page, pageSize, total);
    return { pageRecords, processedRecords, total, pages, page, start, end };
  }, [dynamic, totalRecord, processedRecords, records, pageSize, pageNumber]);
}
