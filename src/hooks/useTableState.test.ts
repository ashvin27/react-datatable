import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { initTableState, tableReducer, useTableState } from './useTableState';

const base2 = { pageSize: 10, sort: false as const };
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
  it('initialises from the defaults', () => {
    const sort = { column: 'a', order: 'desc' } as const;
    const { result } = renderHook(() =>
      useTableState({ pageSize: 25, sort, search: 'q', page: 2 }),
    );
    expect(result.current.state).toEqual({
      filter: 'q',
      pageSize: 25,
      pageNumber: 2,
      sort,
      tempPage: null,
    });
  });

  it('reports the new state to the latest onChange / onPageChange', () => {
    const first = vi.fn();
    const onChange = vi.fn();
    const onPageChange = vi.fn();
    const { result, rerender } = renderHook((cb) => useTableState(base2, {}, cb), {
      initialProps: { onChange: first, onPageChange },
    });
    rerender({ onChange, onPageChange });
    act(() => {
      result.current.actions.goToPage(4, 3);
    });
    expect(first).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(
      {
        search: '',
        page: 3,
        pageSize: 10,
        sort: false,
        filter_value: '',
        page_number: 3,
        page_size: 10,
        sort_order: false,
      },
      { reason: 'page' },
    );
    expect(onPageChange).toHaveBeenLastCalledWith({
      previousPage: 1,
      page: 3,
      previous_page: 1,
      current_page: 3,
    });
    expect(result.current.state.pageNumber).toBe(3);

    act(() => {
      result.current.actions.toggleSort('name', 3);
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 3, sort: { column: 'name', order: 'asc' } }),
      { reason: 'sort' },
    );
  });

  it('same page and invalid input are no-ops that reset the page input', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useTableState(base2, {}, { onChange }));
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

  it('fires the fine-grained callbacks with the reason', () => {
    const onChange = vi.fn();
    const onSearchChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const onSortChange = vi.fn();
    const { result } = renderHook(() =>
      useTableState(base2, {}, { onChange, onSearchChange, onPageSizeChange, onSortChange }),
    );
    act(() => {
      result.current.actions.setFilter('ab');
    });
    expect(onSearchChange).toHaveBeenLastCalledWith('ab');
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), { reason: 'search' });
    act(() => {
      result.current.actions.setPageSize(50);
    });
    expect(onPageSizeChange).toHaveBeenLastCalledWith(50);
    act(() => {
      result.current.actions.setSort({ column: 'x', order: 'desc' });
    });
    expect(onSortChange).toHaveBeenLastCalledWith({ column: 'x', order: 'desc' });
    expect(onSearchChange).toHaveBeenCalledTimes(1);
  });

  it('reset goes back to the defaults and reports reason "reset"', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useTableState(base2, {}, { onChange }));
    act(() => {
      result.current.actions.setFilter('ab');
    });
    act(() => {
      result.current.actions.reset();
    });
    expect(result.current.state.filter).toBe('');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ search: '' }), {
      reason: 'reset',
    });
  });
});

describe('useTableState (controlled)', () => {
  it('reads controlled slices from props and only requests changes', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      (control) => useTableState(base2, control, { onChange }),
      {
        initialProps: { page: 2, search: 'x' },
      },
    );
    expect(result.current.state).toMatchObject({ pageNumber: 2, filter: 'x' });

    act(() => {
      result.current.actions.goToPage(3, 5);
    });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }), {
      reason: 'page',
    });
    // Not updated by the parent: still page 2.
    expect(result.current.state.pageNumber).toBe(2);

    rerender({ page: 3, search: 'x' });
    expect(result.current.state.pageNumber).toBe(3);
  });

  it('toggles a controlled sort relative to the controlled value', () => {
    const onSortChange = vi.fn();
    const { result } = renderHook(() =>
      useTableState(base2, { sort: { column: 'name', order: 'asc' } }, { onSortChange }),
    );
    act(() => {
      result.current.actions.toggleSort('name');
    });
    expect(onSortChange).toHaveBeenLastCalledWith({ column: 'name', order: 'desc' });
  });

  it('a controlled `false` sort stays unsorted', () => {
    const { result } = renderHook(() =>
      useTableState({ pageSize: 10, sort: { column: 'a', order: 'asc' } }, { sort: false }),
    );
    expect(result.current.state.sort).toBe(false);
  });
});
