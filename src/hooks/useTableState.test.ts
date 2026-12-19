import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { initTableState, tableReducer, useTableState } from './useTableState';

const base2 = { page_size: 10, sort: false as const };
const base = initTableState(base2);

describe('tableReducer', () => {
  it('filter and page size reset to page 1 and clear the page input', () => {
    const s = { ...base, pageNumber: 3, tempPage: '7' };
    expect(tableReducer(s, { type: 'filter', value: 'x' })).toMatchObject({
      filter: 'x',
      pageNumber: 1,
      tempPage: null,
    });
    expect(tableReducer(s, { type: 'pageSize', size: 25 })).toMatchObject({
      pageSize: 25,
      pageNumber: 1,
    });
  });

  it('sort starts asc on a new column and toggles on the same column', () => {
    const a = tableReducer(base, { type: 'sort', column: 'name' });
    expect(a.sort).toEqual({ column: 'name', order: 'asc' });
    const b = tableReducer(a, { type: 'sort', column: 'name' });
    expect(b.sort).toEqual({ column: 'name', order: 'desc' });
    expect(tableReducer(b, { type: 'sort', column: 'id' }).sort).toEqual({
      column: 'id',
      order: 'asc',
    });
  });

  it('goTo clamps and ignores NaN', () => {
    expect(tableReducer(base, { type: 'goTo', page: 9, pages: 3 }).pageNumber).toBe(3);
    expect(tableReducer(base, { type: 'goTo', page: 0, pages: 3 }).pageNumber).toBe(1);
    const s = { ...base, pageNumber: 2, tempPage: 'x' };
    expect(tableReducer(s, { type: 'goTo', page: NaN, pages: 3 })).toMatchObject({
      pageNumber: 2,
      tempPage: null,
    });
  });
});

describe('useTableState', () => {
  it('initialises from config', () => {
    const sort = { column: 'a', order: 'desc' } as const;
    const { result } = renderHook(() => useTableState({ page_size: 25, sort }));
    expect(result.current.state).toEqual({
      filter: '',
      pageSize: 25,
      pageNumber: 1,
      sort,
      tempPage: null,
    });
  });

  it('reports the new state to the latest onChange / onPageChange', () => {
    const first = vi.fn();
    const onChange = vi.fn();
    const onPageChange = vi.fn();
    const { result, rerender } = renderHook((cb) => useTableState(base2, cb), {
      initialProps: { onChange: first, onPageChange },
    });
    rerender({ onChange, onPageChange });
    act(() => {
      result.current.actions.goToPage(4, 3);
    });
    expect(first).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith({
      filter_value: '',
      page_number: 3,
      page_size: 10,
      sort_order: false,
    });
    expect(onPageChange).toHaveBeenLastCalledWith({ previous_page: 1, current_page: 3 });
    expect(result.current.state.pageNumber).toBe(3);

    act(() => {
      result.current.actions.toggleSort('name', 3);
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page_number: 3, sort_order: { column: 'name', order: 'asc' } }),
    );
  });

  it('same page and invalid input are no-ops that reset the page input', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useTableState(base2, { onChange }));
    act(() => {
      result.current.actions.setTempPage('zz');
    });
    expect(result.current.state.tempPage).toBe('zz');
    act(() => {
      result.current.actions.commitTempPage('zz', 3);
    });
    expect(result.current.state.tempPage).toBeNull();
    act(() => {
      result.current.actions.commitTempPage(' 1 ', 3);
    });
    expect(onChange).not.toHaveBeenCalled();
  });
});
