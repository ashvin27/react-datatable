import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ReactDatatable, {
  type DatatableHandle,
  type ReactDatatableProps,
  type SortState,
} from '../index';
import { resetWarnings } from '../utils/warn';
import { columnTexts, columns, infoText, records, renderTable } from './fixtures';

describe('controlled state', () => {
  it('a controlled page only moves when the parent passes it back', () => {
    const onPageChange = vi.fn();
    const { container, rerenderTable } = renderTable({ page: 2, onPageChange });
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');

    fireEvent.click(screen.getByText('Next'));
    expect(onPageChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ previousPage: 2, page: 3 }),
    );
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');

    rerenderTable({ page: 3, onPageChange });
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
  });

  it('a controlled page beyond the data shows the last page', () => {
    const { container } = renderTable({ page: 99 });
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
  });

  it('controlled sort, search and pageSize drive the rendering', () => {
    const { container } = renderTable({
      sort: { column: 'name', order: 'desc' },
      search: 'o',
      pageSize: 3,
      config: { lengthMenu: [3, 10] },
    });
    expect(screen.getByPlaceholderText('Search in records...')).toHaveValue('o');
    expect(container.querySelector('select')).toHaveValue('3');
    expect(columnTexts(container, 0)).toEqual(['Victor', 'uniform', 'Tango']);
  });

  it('round-trips through parent state', () => {
    function Parent() {
      const [sort, setSort] = useState<SortState | false>(false);
      const [search, setSearch] = useState('');
      return (
        <>
          <output data-testid="sort">{sort ? `${sort.column} ${sort.order}` : 'none'}</output>
          <ReactDatatable
            columns={columns}
            records={records}
            sort={sort}
            onSortChange={setSort}
            search={search}
            onSearchChange={setSearch}
          />
        </>
      );
    }
    const { container } = render(<Parent />);
    const name = screen.getByText('Name', { selector: 'th' });
    fireEvent.click(name);
    fireEvent.click(name);
    expect(screen.getByTestId('sort')).toHaveTextContent('name desc');
    expect(columnTexts(container, 0)[0]).toBe('yankee');

    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'xray' },
    });
    expect(columnTexts(container, 0)).toEqual(['Xray']);
  });

  it('default* props set the initial state', () => {
    const { container } = renderTable({
      defaultPage: 2,
      defaultPageSize: 5,
      defaultSearch: 'a',
      defaultSort: { column: 'name', order: 'asc' },
      config: { lengthMenu: [5, 10] },
    });
    expect(screen.getByPlaceholderText('Search in records...')).toHaveValue('a');
    expect(container.querySelector('select')).toHaveValue('5');
    expect(infoText(container)).toMatch(/^Showing 6 to 10 of \d+ entries$/);
  });

  describe('changing a default after mount', () => {
    let warn: MockInstance<typeof console.warn>;
    beforeEach(() => {
      resetWarnings();
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });
    afterEach(() => {
      warn.mockRestore();
    });

    it('keeps the state and warns once', () => {
      const { container, rerenderTable } = renderTable({ defaultPageSize: 10 });
      rerenderTable({ defaultPageSize: 25 });
      rerenderTable({ defaultPageSize: 50 });
      expect(container.querySelector('select')).toHaveValue('10');
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0]![0])).toContain('only sets the initial state');
    });

    it('does not warn when the slice is controlled', () => {
      const { rerenderTable } = renderTable({ pageSize: 10, defaultPageSize: 10 });
      rerenderTable({ pageSize: 25, defaultPageSize: 25 });
      expect(warn).not.toHaveBeenCalled();
    });
  });
});

describe('ref (DatatableHandle)', () => {
  const setup = (props: Partial<ReactDatatableProps> = {}) => {
    const ref = createRef<DatatableHandle>();
    const onChange = vi.fn();
    const utils = render(
      <ReactDatatable
        ref={ref}
        columns={columns}
        records={records}
        onChange={onChange}
        {...props}
      />,
    );
    return { ref, onChange, ...utils };
  };

  it('getState reports the clamped state', () => {
    const { ref } = setup({ defaultPage: 99 });
    expect(ref.current!.getState()).toEqual({ search: '', page: 3, pageSize: 10, sort: false });
  });

  it('setters navigate and report onChange', () => {
    const { ref, onChange, container } = setup();
    act(() => {
      ref.current!.setPage(2);
    });
    expect(infoText(container)).toBe('Showing 11 to 20 of 25 entries');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }), {
      reason: 'page',
    });

    act(() => {
      ref.current!.setSort({ column: 'name', order: 'desc' });
    });
    // Page 2 of the descending sort.
    expect(columnTexts(container, 0)[0]).toBe('oscar');

    act(() => {
      ref.current!.setSearch('xray');
    });
    expect(columnTexts(container, 0)).toEqual(['Xray']);

    act(() => {
      ref.current!.setPageSize(25);
    });
    expect(ref.current!.getState().pageSize).toBe(25);
  });

  it('reset returns to the defaults', () => {
    const { ref, onChange, container } = setup({
      defaultPageSize: 5,
      config: { lengthMenu: [5, 10] },
    });
    act(() => {
      ref.current!.setSearch('a');
      ref.current!.setPage(2);
    });
    act(() => {
      ref.current!.reset();
    });
    expect(ref.current!.getState()).toEqual({ search: '', page: 1, pageSize: 5, sort: false });
    expect(screen.getByPlaceholderText('Search in records...')).toHaveValue('');
    expect(infoText(container)).toBe('Showing 1 to 5 of 25 entries');
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), { reason: 'reset' });
  });

  it('exportCsv exports without a visible button', async () => {
    let blob: Blob | undefined;
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: (b: Blob) => {
          blob = b;
          return 'blob:x';
        },
        revokeObjectURL: () => undefined,
      }),
    );
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const { ref, container } = setup({ defaultSearch: 'xray' });
    expect(container.querySelector('.asrt-export button')).toBeNull();
    act(() => {
      ref.current!.exportCsv();
    });
    expect((await blob!.text()).split('\r\n')[1]).toBe('"Xray","24 Main Street","16","4"');
    click.mockRestore();
    vi.unstubAllGlobals();
  });
});
