import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { Column, DataRecord } from '../types';
import { useTableData, type UseTableDataOptions } from './useTableData';

const records: DataRecord[] = [
  { id: 1, name: 'b' },
  { id: 2, name: 'a' },
  { id: 3, name: 'c' },
];
const columns: Column[] = [{ key: 'name', text: 'Name' }];

const opts = (o: Partial<UseTableDataOptions<DataRecord>> = {}) => ({
  records,
  columns,
  dynamic: false,
  totalRecord: 0,
  filter: '',
  sort: false as const,
  pageSize: 2,
  pageNumber: 1,
  ...o,
});

describe('useTableData', () => {
  it('sorts, filters and paginates in static mode', () => {
    const { result } = renderHook(() =>
      useTableData(opts({ sort: { column: 'name', order: 'asc' }, pageNumber: 2 })),
    );
    expect(result.current.processedRecords.map((r) => String(r.name))).toEqual(['a', 'b', 'c']);
    expect(result.current.pageRecords.map((r) => String(r.name))).toEqual(['c']);
    expect(result.current).toMatchObject({ total: 3, pages: 2, page: 2, start: 3, end: 3 });
  });

  it('clamps a page beyond the data', () => {
    const { result } = renderHook(() => useTableData(opts({ pageNumber: 9, filter: 'a' })));
    expect(result.current).toMatchObject({ total: 1, pages: 1, page: 1, start: 1, end: 1 });
  });

  it('uses a custom onSort only when a sort is set, tolerating a non-array result', () => {
    const onSort = vi.fn((_c: string, r: DataRecord[]) => [...r].reverse());
    const { result, rerender } = renderHook((o) => useTableData(o), {
      initialProps: opts({ onSort }),
    });
    expect(onSort).not.toHaveBeenCalled();
    rerender(opts({ onSort, sort: { column: 'name', order: 'desc' } }));
    expect(onSort).toHaveBeenCalledWith('name', records, 'desc');
    expect(result.current.processedRecords[0]!.id).toBe(3);
    const bad = (() => undefined) as unknown as UseTableDataOptions<DataRecord>['onSort'];
    rerender(opts({ onSort: bad, sort: { column: 'name', order: 'asc' } }));
    expect(result.current.total).toBe(0);
  });

  it('dynamic mode returns records as-is with total_record paging', () => {
    const { result } = renderHook(() =>
      useTableData(opts({ dynamic: true, totalRecord: 10, filter: 'zzz', pageNumber: 3 })),
    );
    expect(result.current.pageRecords).toBe(records);
    expect(result.current).toMatchObject({ total: 10, pages: 5, page: 3, start: 5, end: 6 });
  });

  it('empty data gives 0/0 range and page 1', () => {
    const { result } = renderHook(() => useTableData(opts({ records: [] })));
    expect(result.current).toMatchObject({ total: 0, pages: 0, page: 1, start: 0, end: 0 });
  });
});
