import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderTable, records, columns, columnTexts, infoText, bodyRows } from './fixtures';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('quirks (current buggy behaviour, pinned)', () => {
  it('quirk: onChange receives previous (stale) values', () => {
    // BUG: expected after fix: onChange receives the NEW state (page_number 2, filter 'a', etc.)
    const onChange = vi.fn();
    const { container } = renderTable({ onChange });
    fireEvent.click(screen.getByText('Next'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page_number: 1 }));
    fireEvent.click(screen.getByText('Next'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page_number: 2 }));
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: 'a' },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ filter_value: '', page_number: 3 }),
    );
    fireEvent.change(container.querySelector('select')!, { target: { value: '25' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page_size: 10, filter_value: 'a' }),
    );
    fireEvent.click(screen.getByText('Name', { selector: 'th' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort_order: { column: 'test', order: 'asc' }, page_size: 25 }),
    );
  });

  it('quirk: a cell whose value is 0 renders empty', () => {
    // BUG: expected after fix: the rating cell for "echo" renders "0"
    const { container } = renderTable();
    const echo = bodyRows(container).find((r) => r.textContent?.includes('echo'))!;
    expect(echo.querySelectorAll('td')[3]!.textContent).toBe('');
    expect(records[4]!.rating).toBe(0);
  });

  it('quirk: a record value of 0 is not matched by the filter', () => {
    // BUG: expected after fix: filtering "0" would match a record whose only "0" is rating 0
    const { container } = renderTable({
      records: [{ id: 1, name: 'x', rating: 0 }],
      columns: [
        { key: 'name', text: 'Name' },
        { key: 'rating', text: 'Rating' },
      ],
    });
    fireEvent.change(screen.getByPlaceholderText('Search in records...'), {
      target: { value: '0' },
    });
    expect(infoText(container)).toBe('Showing 1 to 0 of 0 entries');
  });

  it('quirk: partial config.language (only filter) throws on render (other defaults lost)', () => {
    // BUG: expected after fix: language is deep-merged; missing strings fall back to defaults
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const swallow = (e: ErrorEvent) => e.preventDefault();
    window.addEventListener('error', swallow);
    try {
      expect(() => renderTable({ config: { language: { filter: 'Find...' } } })).toThrow(
        "Cannot read properties of undefined (reading 'first')",
      );
    } finally {
      window.removeEventListener('error', swallow);
    }
  });

  it('quirk: partial config.language with pagination hidden renders but loses default strings', () => {
    // BUG: expected after fix: loading/no-data/info/length-menu strings fall back to defaults
    const { container, rerenderTable } = renderTable({
      records: [],
      config: { show_pagination: false, language: { filter: 'Find...' } },
    });
    expect(screen.getByPlaceholderText('Find...')).toBeInTheDocument();
    // info/length_menu fall back via ?? in index.tsx, but no_data_text is lost
    expect(infoText(container)).toBe('Showing 1 to 0 of 0 entries');
    expect(container.querySelector('tbody td')!.textContent).toBe('');
    // length menu select disappears because language.length_menu is undefined
    expect(container.querySelector('.asrt-page-length select')).toBeNull();
    expect(container.querySelector('.asrt-page-length .input-group-text')!.textContent).toBe(
      'Show ',
    );
    rerenderTable({ loading: true });
    expect(container.querySelector('.asrt-loading-text')!.textContent).toBe('');
  });

  it("quirk: default sort column is 'test'", () => {
    // BUG: expected after fix: default sort is false (no sort) or a real column
    const onSort = vi.fn((_c: string, r: any[]) => r);
    renderTable({ onSort });
    expect(onSort).toHaveBeenCalledWith('test', records, 'asc');
    const onChange = vi.fn();
    renderTable({ onChange, config: { show_filter: false } });
    fireEvent.click(screen.getAllByText('Next')[1]!);
    expect(onChange.mock.calls[0]![0].sort_order).toEqual({ column: 'test', order: 'asc' });
  });

  it('quirk: JSX cell exports as "[object Object]" in CSV', async () => {
    // BUG: expected after fix: CSV contains the cell text (or Column.exportValue result)
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    let blob: Blob | undefined;
    const original = URL.createObjectURL;
    URL.createObjectURL = (b: Blob) => {
      blob = b;
      return 'blob:x';
    };
    try {
      const cols = [{ key: 'name', text: 'Name', cell: (r: any) => <b>{r.name}</b> }];
      renderTable({
        records: records.slice(0, 2),
        columns: cols,
        config: { button: { csv: true } },
      });
      fireEvent.click(screen.getByTitle('Export to CSV'));
      expect(await blob!.text()).toBe('"Name"\r\n[object Object]\r\n[object Object]\r\n');
    } finally {
      URL.createObjectURL = original;
    }
  });

  it('quirk: page-size change does not reset page number', () => {
    // BUG: expected after fix: changing page size resets to page 1 (or clamps to last page)
    const { container } = renderTable({ columns });
    fireEvent.click(screen.getByText('Last'));
    expect(infoText(container)).toBe('Showing 21 to 25 of 25 entries');
    fireEvent.change(container.querySelector('select')!, { target: { value: '25' } });
    expect(container.querySelector('.asrt-pagination input')).toHaveValue('3');
    expect(screen.getByText('No rows found')).toBeInTheDocument();
    expect(infoText(container)).toBe('Showing 51 to 25 of 25 entries');
    expect(columnTexts(container, 0)).toEqual(['No rows found']);
  });
});
